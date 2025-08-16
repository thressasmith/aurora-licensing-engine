# Aurora Database Setup

Complete PostgreSQL database setup for the Aurora platform with all tables from the 8 UX prompts, including comprehensive monitoring, backup/restore capabilities, and connection pooling.

## 🗄️ Database Overview

The Aurora database includes all tables from the UX prompts:

### Core Entities
- **tenants** - Organizations using the platform
- **users** - Users within each tenant
- **opportunities** - Business opportunities being pursued
- **licenses** - Licenses issued to tenants

### Content Management
- **draft_versions** - Different versions of opportunity documents
- **comments** - Comments on opportunities and draft versions
- **approvals** - Approval workflow for draft versions

### Bootcamp System
- **bootcamp_participants** - Users enrolled in bootcamp programs
- **bootcamp_progress** - Daily progress tracking
- **bootcamp_tasks** - Tasks available in bootcamp programs
- **coaching_sessions** - Scheduled coaching sessions

### Smart Suggestions
- **suggestions** - AI-generated suggestions for opportunities
- **suggestion_interactions** - User interactions with suggestions

### Notifications & Community
- **notifications** - System notifications for users
- **community_posts** - Community discussion posts
- **community_comments** - Comments on community posts

### Accessibility & Mobile
- **accessibility_preferences** - User accessibility settings
- **mobile_device_preferences** - Mobile device capabilities
- **voice_command_patterns** - Voice command learning

### Audit & Compliance
- **audit_logs** - Audit trail for compliance and security
- **retention_policies** - Data retention policies

### Performance Monitoring
- **performance_metrics** - System performance monitoring data
- **performance_alerts** - Performance threshold alerts

## 🚀 Quick Start

### Prerequisites

- PostgreSQL 13+ installed and running
- Node.js 16+ (for migration runner)
- PostgreSQL client tools (`psql`, `pg_dump`)

### 1. Install Dependencies

```bash
npm install pg
```

### 2. Set Environment Variables

```bash
# Database connection
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=aurora
export DB_USER=postgres
export DB_PASSWORD=your_password

# Optional: Enable SSL for production
export DB_SSL=true
```

### 3. Run Migrations

```bash
# Run all migrations
node migrate.js

# Run migrations with seed data
node migrate.js --seed
```

### 4. Verify Setup

```bash
# Check database health
psql -h localhost -U postgres -d aurora -c "SELECT version, description FROM schema_version ORDER BY applied_at DESC;"
```

## 📁 File Structure

```
database/
├── README.md                           # This file
├── aurora_complete_schema.sql          # Complete schema (all tables)
├── migrate.js                          # Node.js migration runner
├── seed_data.sql                       # Sample data for testing
├── config/
│   └── database.js                     # Database configuration & connection pooling
├── migrations/                         # Migration files in order
│   ├── 001_initial_schema.sql         # Extensions and ENUMs
│   ├── 002_core_entities.sql          # Core tables
│   ├── 003_content_management.sql     # Content tables
│   ├── 004_bootcamp_system.sql        # Bootcamp tables
│   ├── 005_smart_suggestions.sql      # Suggestions tables
│   ├── 006_notifications_community.sql # Notifications & community
│   ├── 007_accessibility_mobile.sql   # Accessibility & mobile
│   ├── 008_audit_compliance.sql       # Audit & compliance
│   ├── 009_performance_monitoring.sql # Performance monitoring
│   ├── 010_indexes_constraints.sql    # Indexes & constraints
│   ├── 011_triggers_views.sql         # Triggers, views & functions
│   └── 012_final_setup.sql            # Permissions & finalization
└── scripts/
    ├── backup.sh                       # Database backup script
    └── restore.sh                      # Database restore script
```

## 🔄 Migration System

### Migration Runner

The `migrate.js` script provides a robust migration system:

```bash
# Run all pending migrations
node migrate.js

# Run migrations with seed data
node migrate.js --seed

# Show help
node migrate.js --help
```

### Migration Features

- **Automatic ordering** - Migrations run in numbered sequence
- **Idempotent** - Safe to run multiple times
- **Transaction safety** - Each migration runs in a transaction
- **Progress tracking** - Tracks applied migrations in `schema_version` table
- **Error handling** - Rollback on failure with detailed error reporting

### Schema Versioning

Migrations are tracked in the `schema_version` table:

```sql
SELECT version, description, applied_at 
FROM schema_version 
ORDER BY applied_at DESC;
```

## 🗃️ Connection Pooling

### Configuration

The database configuration supports multiple environments:

```javascript
const { pool, healthCheck, getPoolStats } = require('./config/database');

// Health check
const health = await healthCheck();

// Pool statistics
const stats = getPoolStats();
```

### Environment-Specific Settings

- **Development**: 10 connections, 30s timeout
- **Test**: 5 connections, 10s timeout  
- **Production**: 20+ connections, 60s timeout, SSL support

### Connection Management

```javascript
const { executeQuery, executeTransaction } = require('./config/database');

// Simple query with retry logic
const result = await executeQuery('SELECT * FROM users WHERE id = $1', [userId]);

// Transaction
await executeTransaction(async (client) => {
  await client.query('INSERT INTO users (name) VALUES ($1)', ['John']);
  await client.query('INSERT INTO audit_logs (action) VALUES ($1)', ['user_created']);
});
```

## 💾 Backup & Restore

### Automated Backups

```bash
# Create backup with compression
./scripts/backup.sh

# Custom backup settings
DB_HOST=prod.example.com BACKUP_DIR=/backups ./scripts/backup.sh

# Show backup statistics
./scripts/backup.sh --stats-only

# Clean up old backups
./scripts/backup.sh --cleanup-only
```

### Restore from Backup

```bash
# Restore from most recent backup
./scripts/restore.sh

# Restore specific backup file
./scripts/restore.sh aurora_backup_20240101_120000.sql.gz

# List available backups
./scripts/restore.sh --list
```

### Backup Features

- **Compression** - Automatic gzip compression
- **Timestamping** - Unique filenames with timestamps
- **Rotation** - Automatic cleanup of old backups
- **Verification** - Integrity checks for backup files
- **Statistics** - Backup history and size tracking

## 🔍 Database Views

### Pre-built Views

```sql
-- Active opportunities with user and tenant info
SELECT * FROM active_opportunities;

-- User dashboard with opportunity counts
SELECT * FROM user_dashboard;

-- Bootcamp progress summary
SELECT * FROM bootcamp_progress_summary;

-- Performance metrics summary (last 24 hours)
SELECT * FROM performance_metrics_summary;
```

## 📊 Performance & Monitoring

### Indexes

Comprehensive indexing strategy:

- **Primary keys** - UUID primary keys on all tables
- **Foreign keys** - Indexed for join performance
- **Search indexes** - Full-text search on content fields
- **Composite indexes** - Multi-column indexes for common queries
- **Partial indexes** - Conditional indexes for active records

### Performance Metrics

```sql
-- Monitor query performance
SELECT * FROM performance_metrics 
WHERE metric_name = 'api_response_time' 
ORDER BY recorded_at DESC;

-- Check for performance alerts
SELECT * FROM performance_alerts 
WHERE acknowledged = false 
ORDER BY severity DESC;
```

### Health Monitoring

```javascript
const { healthCheck } = require('./config/database');

// Database health status
const health = await healthCheck();
console.log('Database status:', health.status);
console.log('PostgreSQL version:', health.postgresVersion);
console.log('Connection pool:', health.poolSize);
```

## 🔐 Security & Compliance

### User Management

- **Role-based access** - Super admin, tenant admin, editor, commenter, auditor, coach
- **Multi-tenancy** - Complete data isolation between tenants
- **Soft deletes** - GDPR-compliant data retention
- **Audit logging** - Complete audit trail for compliance

### Data Protection

```sql
-- Check data classification
SELECT title, data_classification, readiness_stage 
FROM opportunities 
WHERE data_classification = 'confidential';

-- Audit trail
SELECT action, entity_type, user_id, created_at 
FROM audit_logs 
WHERE compliance_event = true 
ORDER BY created_at DESC;
```

## 🧪 Testing & Development

### Seed Data

The `seed_data.sql` file provides comprehensive test data:

- **5 sample tenants** - Different industries and sizes
- **7 sample users** - Various roles and permissions
- **7 sample opportunities** - Different stages and industries
- **Bootcamp participants** - Active and enrolled users
- **Sample suggestions** - AI-generated content suggestions
- **Performance metrics** - Simulated monitoring data

### Development Workflow

```bash
# 1. Reset database
dropdb aurora && createdb aurora

# 2. Run migrations
node migrate.js

# 3. Insert seed data
node migrate.js --seed

# 4. Test queries
psql -d aurora -f test_queries.sql

# 5. Create backup
./scripts/backup.sh
```

## 🚀 Production Deployment

### Environment Variables

```bash
# Production database
export NODE_ENV=production
export DB_HOST=aurora-cluster.cluster-xyz.us-east-1.rds.amazonaws.com
export DB_NAME=aurora_prod
export DB_USER=aurora_app
export DB_PASSWORD=secure_password_here
export DB_SSL=true

# Connection pooling
export DB_POOL_MAX=50
export DB_IDLE_TIMEOUT=60000
export DB_CONNECTION_TIMEOUT=5000
```

### SSL Configuration

```bash
# SSL certificates (if using custom CA)
export DB_SSL_CA=/path/to/ca-certificate.crt
export DB_SSL_CERT=/path/to/client-certificate.crt
export DB_SSL_KEY=/path/to/client-key.key
```

### Monitoring & Alerts

```bash
# Set up automated backups
0 2 * * * /path/to/aurora/database/scripts/backup.sh

# Monitor database health
*/5 * * * * /path/to/aurora/health_check.sh

# Performance alerts
# Configure alerts based on performance_metrics table
```

## 🔧 Maintenance

### Regular Tasks

```bash
# Daily: Check database health
node -e "require('./config/database').healthCheck().then(console.log)"

# Weekly: Create backup
./scripts/backup.sh

# Monthly: Clean up old backups
./scripts/backup.sh --cleanup-only

# Quarterly: Review and optimize indexes
psql -d aurora -c "SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read, idx_tup_fetch FROM pg_stat_user_indexes ORDER BY idx_scan DESC;"
```

### Performance Optimization

```sql
-- Analyze table statistics
ANALYZE;

-- Check index usage
SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read 
FROM pg_stat_user_indexes 
WHERE idx_scan = 0;

-- Monitor slow queries
SELECT query, calls, total_time, mean_time 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;
```

## 🆘 Troubleshooting

### Common Issues

**Connection refused**
```bash
# Check PostgreSQL service
sudo systemctl status postgresql

# Verify connection settings
psql -h localhost -U postgres -d postgres
```

**Migration failures**
```bash
# Check migration status
psql -d aurora -c "SELECT * FROM schema_version ORDER BY applied_at DESC;"

# Reset and restart
dropdb aurora && createdb aurora
node migrate.js
```

**Performance issues**
```bash
# Check connection pool
node -e "console.log(require('./config/database').getPoolStats())"

# Monitor active connections
psql -d aurora -c "SELECT count(*) as active_connections FROM pg_stat_activity WHERE state = 'active';"
```

### Logs & Debugging

```bash
# Enable PostgreSQL logging
echo "log_statement = 'all'" >> /etc/postgresql/13/main/postgresql.conf
sudo systemctl restart postgresql

# Check application logs
tail -f /var/log/aurora/app.log

# Database connection debugging
NODE_ENV=development DEBUG=pg* node migrate.js
```

## 📚 Additional Resources

### Documentation

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Node.js pg Driver](https://node-postgres.com/)
- [Aurora Platform Documentation](./README.md)

### Support

- **Issues**: Create GitHub issue with detailed error information
- **Discussions**: Use GitHub Discussions for questions and ideas
- **Contributions**: Submit pull requests for improvements

---

**Aurora Database Setup** - Enterprise-grade PostgreSQL database with comprehensive monitoring, backup/restore, and compliance features.
