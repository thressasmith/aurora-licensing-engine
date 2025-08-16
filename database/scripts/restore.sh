#!/bin/bash

# Aurora Database Restore Script
# Safely restores database from backup files with validation

set -e

# Configuration
DB_NAME="${DB_NAME:-aurora}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-postgres}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
TEMP_DIR="${TEMP_DIR:-./temp_restore}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if psql is available
check_psql() {
    if ! command -v psql &> /dev/null; then
        log_error "psql command not found. Please install PostgreSQL client tools."
        exit 1
    fi
}

# Check if gunzip is available
check_gunzip() {
    if ! command -v gunzip &> /dev/null; then
        log_error "gunzip command not found. Please install gzip."
        exit 1
    fi
}

# Test database connection
test_connection() {
    log_info "Testing database connection..."
    
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "SELECT 1;" >/dev/null 2>&1; then
        log_success "Database connection successful"
    else
        log_error "Cannot connect to database. Please check your connection settings."
        exit 1
    fi
}

# List available backups
list_backups() {
    log_info "Available backups in $BACKUP_DIR:"
    
    local backup_count=0
    for backup_file in "$BACKUP_DIR"/aurora_backup_*.sql*; do
        if [ -f "$backup_file" ]; then
            local filename=$(basename "$backup_file")
            local size=$(du -h "$backup_file" | cut -f1)
            local date_str=$(stat -c %y "$backup_file" 2>/dev/null || stat -f %Sm "$backup_file" 2>/dev/null)
            
            echo "  $filename ($size) - $date_str"
            ((backup_count++))
        fi
    done
    
    if [ $backup_count -eq 0 ]; then
        log_warning "No backup files found in $BACKUP_DIR"
        exit 1
    fi
    
    echo
}

# Select backup file
select_backup() {
    local backup_file="$1"
    
    if [ -z "$backup_file" ]; then
        # Find the most recent backup
        backup_file=$(find "$BACKUP_DIR" -name "aurora_backup_*.sql*" -type f -printf "%T@ %p\n" | \
            sort -nr | head -1 | cut -d' ' -f2-)
        
        if [ -z "$backup_file" ]; then
            log_error "No backup files found"
            exit 1
        fi
    fi
    
    # Validate backup file exists
    if [ ! -f "$backup_file" ]; then
        log_error "Backup file not found: $backup_file"
        exit 1
    fi
    
    echo "$backup_file"
}

# Verify backup file integrity
verify_backup_file() {
    local backup_file="$1"
    
    log_info "Verifying backup file: $backup_file"
    
    if [[ "$backup_file" == *.gz ]]; then
        # Compressed backup
        if gzip -t "$backup_file" 2>/dev/null; then
            log_success "Compressed backup file verification passed"
        else
            log_error "Compressed backup file verification failed"
            exit 1
        fi
    else
        # Uncompressed backup
        if head -n 1 "$backup_file" | grep -q "PostgreSQL database dump"; then
            log_success "SQL backup file verification passed"
        else
            log_error "SQL backup file verification failed"
            exit 1
        fi
    fi
}

# Create temporary directory
create_temp_dir() {
    if [ -d "$TEMP_DIR" ]; then
        log_warning "Removing existing temporary directory: $TEMP_DIR"
        rm -rf "$TEMP_DIR"
    fi
    
    mkdir -p "$TEMP_DIR"
    log_info "Created temporary directory: $TEMP_DIR"
}

# Extract backup if compressed
extract_backup() {
    local backup_file="$1"
    local extracted_file="$TEMP_DIR/restore.sql"
    
    if [[ "$backup_file" == *.gz ]]; then
        log_info "Extracting compressed backup..."
        gunzip -c "$backup_file" > "$extracted_file"
        log_success "Backup extracted to: $extracted_file"
    else
        log_info "Copying uncompressed backup..."
        cp "$backup_file" "$extracted_file"
        log_success "Backup copied to: $extracted_file"
    fi
    
    echo "$extracted_file"
}

# Check if database exists
check_database_exists() {
    local db_exists=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -t -c \
        "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME';" 2>/dev/null | tr -d ' ')
    
    if [ "$db_exists" = "1" ]; then
        return 0
    else
        return 1
    fi
}

# Drop existing database
drop_database() {
    log_warning "Dropping existing database: $DB_NAME"
    
    # Terminate active connections
    psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c \
        "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$DB_NAME';" >/dev/null 2>&1 || true
    
    # Drop database
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS $DB_NAME;" >/dev/null 2>&1; then
        log_success "Database dropped successfully"
    else
        log_error "Failed to drop database"
        exit 1
    fi
}

# Create new database
create_database() {
    log_info "Creating new database: $DB_NAME"
    
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "CREATE DATABASE $DB_NAME;" >/dev/null 2>&1; then
        log_success "Database created successfully"
    else
        log_error "Failed to create database"
        exit 1
    fi
}

# Restore database from backup
restore_database() {
    local sql_file="$1"
    local start_time=$(date +%s)
    
    log_info "Starting database restore..."
    log_info "SQL file: $sql_file"
    
    # Perform restore
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$sql_file" >/dev/null 2>&1; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        
        log_success "Database restore completed successfully in ${duration}s"
    else
        log_error "Database restore failed!"
        exit 1
    fi
}

# Verify restore
verify_restore() {
    log_info "Verifying database restore..."
    
    # Check if key tables exist
    local tables=("tenants" "users" "opportunities" "schema_version")
    local missing_tables=()
    
    for table in "${tables[@]}"; do
        local exists=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c \
            "SELECT 1 FROM information_schema.tables WHERE table_name = '$table';" 2>/dev/null | tr -d ' ')
        
        if [ "$exists" != "1" ]; then
            missing_tables+=("$table")
        fi
    done
    
    if [ ${#missing_tables[@]} -eq 0 ]; then
        log_success "Database restore verification passed"
    else
        log_error "Database restore verification failed. Missing tables: ${missing_tables[*]}"
        exit 1
    fi
    
    # Check schema version
    local version=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c \
        "SELECT version FROM schema_version ORDER BY applied_at DESC LIMIT 1;" 2>/dev/null | tr -d ' ')
    
    if [ -n "$version" ]; then
        log_info "Current schema version: $version"
    else
        log_warning "Could not determine schema version"
    fi
}

# Clean up temporary files
cleanup_temp() {
    if [ -d "$TEMP_DIR" ]; then
        log_info "Cleaning up temporary files..."
        rm -rf "$TEMP_DIR"
        log_success "Temporary files cleaned up"
    fi
}

# Main restore function
main() {
    local backup_file="$1"
    
    log_info "Aurora Database Restore Script"
    log_info "Database: $DB_NAME@$DB_HOST:$DB_PORT"
    log_info "Backup directory: $BACKUP_DIR"
    echo
    
    # Check prerequisites
    check_psql
    check_gunzip
    
    # Test connection
    test_connection
    
    # List available backups
    list_backups
    
    # Select backup file
    backup_file=$(select_backup "$backup_file")
    log_info "Selected backup: $backup_file"
    
    # Verify backup file
    verify_backup_file "$backup_file"
    
    # Confirm restore
    echo
    log_warning "This will completely replace the existing database: $DB_NAME"
    read -p "Are you sure you want to continue? (yes/no): " confirm
    
    if [ "$confirm" != "yes" ]; then
        log_info "Restore cancelled by user"
        exit 0
    fi
    
    # Create temporary directory
    create_temp_dir
    
    # Extract backup
    local sql_file
    sql_file=$(extract_backup "$backup_file")
    
    # Check if database exists
    if check_database_exists; then
        drop_database
    fi
    
    # Create new database
    create_database
    
    # Restore database
    restore_database "$sql_file"
    
    # Verify restore
    verify_restore
    
    # Clean up
    cleanup_temp
    
    echo
    log_success "Database restore completed successfully!"
    log_info "Database: $DB_NAME is now available"
}

# Handle command line arguments
case "${1:-}" in
    --help|-h)
        echo "Aurora Database Restore Script"
        echo
        echo "Usage: $0 [backup_file] [options]"
        echo
        echo "Arguments:"
        echo "  backup_file          Specific backup file to restore (optional)"
        echo
        echo "Options:"
        echo "  --help, -h          Show this help message"
        echo "  --list              List available backups"
        echo
        echo "Environment Variables:"
        echo "  DB_NAME             Database name (default: aurora)"
        echo "  DB_HOST             Database host (default: localhost)"
        echo "  DB_PORT             Database port (default: 5432)"
        echo "  DB_USER             Database user (default: postgres)"
        echo "  BACKUP_DIR          Backup directory (default: ./backups)"
        echo "  TEMP_DIR            Temporary directory (default: ./temp_restore)"
        echo
        echo "Examples:"
        echo "  $0                    # Restore from most recent backup"
        echo "  $0 aurora_backup_20240101_120000.sql.gz  # Restore specific backup"
        echo "  $0 --list             # List available backups"
        echo "  DB_HOST=prod.example.com $0  # Use custom host"
        exit 0
        ;;
    --list)
        BACKUP_DIR="${BACKUP_DIR:-./backups}"
        list_backups
        exit 0
        ;;
    "")
        main
        ;;
    *)
        if [[ "$1" == --* ]]; then
            log_error "Unknown option: $1"
            echo "Use --help for usage information"
            exit 1
        else
            main "$1"
        fi
        ;;
esac
