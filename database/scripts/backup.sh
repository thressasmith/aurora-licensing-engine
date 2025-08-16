#!/bin/bash

# Aurora Database Backup Script
# Creates compressed backups with timestamping and rotation

set -e

# Configuration
DB_NAME="${DB_NAME:-aurora}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-postgres}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
COMPRESS="${COMPRESS:-true}"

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

# Check if pg_dump is available
check_pg_dump() {
    if ! command -v pg_dump &> /dev/null; then
        log_error "pg_dump command not found. Please install PostgreSQL client tools."
        exit 1
    fi
}

# Create backup directory if it doesn't exist
create_backup_dir() {
    if [ ! -d "$BACKUP_DIR" ]; then
        log_info "Creating backup directory: $BACKUP_DIR"
        mkdir -p "$BACKUP_DIR"
    fi
}

# Generate backup filename with timestamp
generate_backup_filename() {
    local timestamp=$(date +"%Y%m%d_%H%M%S")
    local filename="aurora_backup_${timestamp}.sql"
    
    if [ "$COMPRESS" = "true" ]; then
        filename="${filename}.gz"
    fi
    
    echo "$filename"
}

# Perform database backup
perform_backup() {
    local backup_file="$BACKUP_DIR/$(generate_backup_filename)"
    local start_time=$(date +%s)
    
    log_info "Starting backup of database: $DB_NAME"
    log_info "Backup file: $backup_file"
    
    # Build pg_dump command
    local pg_dump_cmd="pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME"
    
    # Add additional options
    pg_dump_cmd="$pg_dump_cmd --verbose --no-password --clean --create --if-exists"
    
    # Add compression if enabled
    if [ "$COMPRESS" = "true" ]; then
        pg_dump_cmd="$pg_dump_cmd | gzip > $backup_file"
    else
        pg_dump_cmd="$pg_dump_cmd > $backup_file"
    fi
    
    # Execute backup
    if eval $pg_dump_cmd; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        
        # Get file size
        local file_size=$(du -h "$backup_file" | cut -f1)
        
        log_success "Backup completed successfully in ${duration}s"
        log_info "Backup size: $file_size"
        log_info "Backup location: $backup_file"
        
        # Verify backup file
        verify_backup "$backup_file"
        
    else
        log_error "Backup failed!"
        exit 1
    fi
}

# Verify backup file integrity
verify_backup() {
    local backup_file="$1"
    
    log_info "Verifying backup file integrity..."
    
    if [ "$COMPRESS" = "true" ]; then
        # Check if gzipped file is valid
        if gzip -t "$backup_file" 2>/dev/null; then
            log_success "Backup file verification passed (compressed)"
        else
            log_error "Backup file verification failed (compressed)"
            exit 1
        fi
    else
        # Check if SQL file is valid
        if head -n 1 "$backup_file" | grep -q "PostgreSQL database dump"; then
            log_success "Backup file verification passed (SQL)"
        else
            log_error "Backup file verification failed (SQL)"
            exit 1
        fi
    fi
}

# Clean up old backups
cleanup_old_backups() {
    log_info "Cleaning up backups older than $RETENTION_DAYS days..."
    
    local deleted_count=0
    local current_time=$(date +%s)
    local retention_seconds=$((RETENTION_DAYS * 24 * 60 * 60))
    
    for backup_file in "$BACKUP_DIR"/aurora_backup_*.sql*; do
        if [ -f "$backup_file" ]; then
            local file_time=$(stat -c %Y "$backup_file" 2>/dev/null || stat -f %m "$backup_file" 2>/dev/null)
            local age=$((current_time - file_time))
            
            if [ $age -gt $retention_seconds ]; then
                log_info "Removing old backup: $(basename "$backup_file")"
                rm "$backup_file"
                ((deleted_count++))
            fi
        fi
    done
    
    if [ $deleted_count -gt 0 ]; then
        log_success "Cleaned up $deleted_count old backup(s)"
    else
        log_info "No old backups to clean up"
    fi
}

# Show backup statistics
show_backup_stats() {
    log_info "Backup directory: $BACKUP_DIR"
    
    local total_backups=$(find "$BACKUP_DIR" -name "aurora_backup_*.sql*" -type f | wc -l)
    local total_size=$(du -sh "$BACKUP_DIR" 2>/dev/null | cut -f1 || echo "0")
    
    log_info "Total backups: $total_backups"
    log_info "Total size: $total_size"
    
    if [ $total_backups -gt 0 ]; then
        log_info "Recent backups:"
        find "$BACKUP_DIR" -name "aurora_backup_*.sql*" -type f -printf "%T@ %p\n" | \
            sort -nr | head -5 | while read timestamp filepath; do
            local date_str=$(date -d "@$timestamp" '+%Y-%m-%d %H:%M:%S')
            local size=$(du -h "$filepath" | cut -f1)
            echo "  $date_str - $(basename "$filepath") ($size)"
        done
    fi
}

# Main backup function
main() {
    log_info "Aurora Database Backup Script"
    log_info "Database: $DB_NAME@$DB_HOST:$DB_PORT"
    log_info "Backup directory: $BACKUP_DIR"
    log_info "Retention: $RETENTION_DAYS days"
    log_info "Compression: $COMPRESS"
    echo
    
    # Check prerequisites
    check_pg_dump
    
    # Create backup directory
    create_backup_dir
    
    # Perform backup
    perform_backup
    
    # Clean up old backups
    cleanup_old_backups
    
    # Show statistics
    echo
    show_backup_stats
    
    log_success "Backup process completed successfully!"
}

# Handle command line arguments
case "${1:-}" in
    --help|-h)
        echo "Aurora Database Backup Script"
        echo
        echo "Usage: $0 [options]"
        echo
        echo "Options:"
        echo "  --help, -h          Show this help message"
        echo "  --verify-only       Only verify existing backups"
        echo "  --cleanup-only      Only clean up old backups"
        echo "  --stats-only        Only show backup statistics"
        echo
        echo "Environment Variables:"
        echo "  DB_NAME             Database name (default: aurora)"
        echo "  DB_HOST             Database host (default: localhost)"
        echo "  DB_PORT             Database port (default: 5432)"
        echo "  DB_USER             Database user (default: postgres)"
        echo "  BACKUP_DIR          Backup directory (default: ./backups)"
        echo "  RETENTION_DAYS      Days to keep backups (default: 30)"
        echo "  COMPRESS            Enable compression (default: true)"
        echo
        echo "Examples:"
        echo "  $0                    # Run full backup"
        echo "  $0 --verify-only      # Verify existing backups"
        echo "  $0 --cleanup-only     # Clean up old backups"
        echo "  DB_HOST=prod.example.com $0  # Use custom host"
        exit 0
        ;;
    --verify-only)
        create_backup_dir
        for backup_file in "$BACKUP_DIR"/aurora_backup_*.sql*; do
            if [ -f "$backup_file" ]; then
                verify_backup "$backup_file"
            fi
        done
        exit 0
        ;;
    --cleanup-only)
        create_backup_dir
        cleanup_old_backups
        exit 0
        ;;
    --stats-only)
        create_backup_dir
        show_backup_stats
        exit 0
        ;;
    "")
        main
        ;;
    *)
        log_error "Unknown option: $1"
        echo "Use --help for usage information"
        exit 1
        ;;
esac
