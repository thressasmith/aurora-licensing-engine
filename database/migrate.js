#!/usr/bin/env node

/**
 * Aurora Database Migration Runner
 * Executes all migration files in proper order
 */

const { Pool } = require('pg');
const fs = require('fs').promises;
const path = require('path');

// Database configuration
const config = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'aurora',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

// Migration files in order
const migrations = [
  '001_initial_schema.sql',
  '002_core_entities.sql',
  '003_content_management.sql',
  '004_bootcamp_system.sql',
  '005_smart_suggestions.sql',
  '006_notifications_community.sql',
  '007_accessibility_mobile.sql',
  '008_audit_compliance.sql',
  '009_performance_monitoring.sql',
  '010_indexes_constraints.sql',
  '011_triggers_views.sql',
  '012_final_setup.sql'
];

class MigrationRunner {
  constructor() {
    this.pool = new Pool(config);
    this.migrationsDir = path.join(__dirname, 'migrations');
  }

  async connect() {
    try {
      const client = await this.pool.connect();
      console.log('✅ Connected to PostgreSQL database');
      client.release();
    } catch (error) {
      console.error('❌ Failed to connect to database:', error.message);
      throw error;
    }
  }

  async createDatabase() {
    try {
      // Connect to postgres database to create aurora database
      const postgresPool = new Pool({
        ...config,
        database: 'postgres'
      });

      const client = await postgresPool.connect();
      
      // Check if aurora database exists
      const result = await client.query(
        "SELECT 1 FROM pg_database WHERE datname = $1",
        [config.database]
      );

      if (result.rows.length === 0) {
        console.log(`📁 Creating database: ${config.database}`);
        await client.query(`CREATE DATABASE ${config.database}`);
        console.log(`✅ Database ${config.database} created successfully`);
      } else {
        console.log(`✅ Database ${config.database} already exists`);
      }

      client.release();
      await postgresPool.end();
    } catch (error) {
      console.error('❌ Failed to create database:', error.message);
      throw error;
    }
  }

  async getAppliedMigrations() {
    try {
      const client = await this.pool.connect();
      
      // Check if schema_version table exists
      const tableExists = await client.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'schema_version'
        );
      `);

      if (!tableExists.rows[0].exists) {
        client.release();
        return new Set();
      }

      const result = await client.query('SELECT version FROM schema_version ORDER BY applied_at');
      client.release();
      
      return new Set(result.rows.map(row => row.version));
    } catch (error) {
      console.error('❌ Failed to get applied migrations:', error.message);
      return new Set();
    }
  }

  async runMigration(filename) {
    try {
      const filePath = path.join(this.migrationsDir, filename);
      const sql = await fs.readFile(filePath, 'utf8');
      
      console.log(`🔄 Running migration: ${filename}`);
      
      const client = await this.pool.connect();
      await client.query('BEGIN');
      
      try {
        await client.query(sql);
        await client.query('COMMIT');
        console.log(`✅ Migration ${filename} completed successfully`);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error(`❌ Migration ${filename} failed:`, error.message);
      throw error;
    }
  }

  async runMigrations() {
    try {
      const appliedMigrations = await this.getAppliedMigrations();
      
      for (const migration of migrations) {
        const version = migration.replace('.sql', '').split('_')[0];
        
        if (!appliedMigrations.has(version)) {
          await this.runMigration(migration);
        } else {
          console.log(`⏭️  Migration ${migration} already applied (version ${version})`);
        }
      }
      
      console.log('🎉 All migrations completed successfully!');
    } catch (error) {
      console.error('❌ Migration process failed:', error.message);
      process.exit(1);
    }
  }

  async insertSeedData() {
    try {
      console.log('🌱 Inserting seed data...');
      
      const seedDataPath = path.join(__dirname, 'seed_data.sql');
      const sql = await fs.readFile(seedDataPath, 'utf8');
      
      const client = await this.pool.connect();
      await client.query(sql);
      client.release();
      
      console.log('✅ Seed data inserted successfully!');
    } catch (error) {
      console.error('❌ Failed to insert seed data:', error.message);
      // Don't exit on seed data failure
    }
  }

  async close() {
    await this.pool.end();
  }

  async run() {
    try {
      await this.connect();
      await this.createDatabase();
      await this.runMigrations();
      
      if (process.argv.includes('--seed')) {
        await this.insertSeedData();
      }
      
      console.log('\n🚀 Aurora database setup completed successfully!');
      console.log('📊 Database is ready for use');
      
    } catch (error) {
      console.error('❌ Setup failed:', error.message);
      process.exit(1);
    } finally {
      await this.close();
    }
  }
}

// CLI interface
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
Aurora Database Migration Runner

Usage:
  node migrate.js [options]

Options:
  --seed          Insert sample data after migrations
  --help, -h      Show this help message

Environment Variables:
  DB_HOST         Database host (default: localhost)
  DB_PORT         Database port (default: 5432)
  DB_NAME         Database name (default: aurora)
  DB_USER         Database user (default: postgres)
  DB_PASSWORD     Database password (default: postgres)
  DB_SSL          Enable SSL (default: false)

Examples:
  node migrate.js                    # Run migrations only
  node migrate.js --seed            # Run migrations and insert seed data
  DB_HOST=prod.example.com node migrate.js  # Use custom host
    `);
    return;
  }

  const runner = new MigrationRunner();
  await runner.run();
}

// Run if called directly
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Unhandled error:', error);
    process.exit(1);
  });
}

module.exports = MigrationRunner;
