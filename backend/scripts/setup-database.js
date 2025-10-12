#!/usr/bin/env node

/**
 * Database Setup Script
 *
 * This script sets up the database by:
 * 1. Running all migrations (create tables, indexes, functions/triggers)
 * 2. Running seed data
 *
 * Usage:
 *   node backend/scripts/setup-database.js
 */

const fs = require('fs').promises;
const path = require('path');
const { supabase } = require('../services/database');

const MIGRATIONS_DIR = path.join(__dirname, '../supabase/migrations');
const SEEDS_DIR = path.join(__dirname, '../supabase/seeds');

async function runSQLFile(filePath, description) {
  console.log(`\n📄 Running: ${description}...`);

  try {
    const sql = await fs.readFile(filePath, 'utf-8');

    // Split by semicolons but be careful with function definitions
    const statements = sql
      .split(/;\s*$/gm)
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (const statement of statements) {
      if (statement) {
        const { error } = await supabase.rpc('exec_sql', { sql_query: statement });

        if (error) {
          // Try direct query if RPC fails
          const { error: queryError } = await supabase.from('_direct').select(statement);

          if (queryError) {
            console.error(`❌ Error in ${description}:`, error.message || queryError.message);
            throw error || queryError;
          }
        }
      }
    }

    console.log(`✅ ${description} completed`);
  } catch (error) {
    console.error(`❌ Failed to run ${description}:`, error.message);
    throw error;
  }
}

async function executeSQLDirectly(sql, description) {
  console.log(`\n📄 Executing: ${description}...`);

  try {
    // For Supabase, we need to use the SQL editor or direct execution
    // This is a simplified version - in production you might use Supabase CLI
    const { error } = await supabase.rpc('exec_sql', { sql_query: sql });

    if (error) {
      console.error(`❌ Error in ${description}:`, error.message);
      throw error;
    }

    console.log(`✅ ${description} completed`);
  } catch (error) {
    console.error(`❌ Failed to execute ${description}:`, error.message);
    throw error;
  }
}

async function checkIfTablesExist() {
  try {
    const { data, error } = await supabase
      .from('organizations')
      .select('id')
      .limit(1);

    return !error;
  } catch {
    return false;
  }
}

async function setupDatabase() {
  console.log('🚀 Starting database setup...\n');

  try {
    // Check if tables already exist
    const tablesExist = await checkIfTablesExist();

    if (tablesExist) {
      console.log('⚠️  Database tables already exist!');
      console.log('   If you want to reset the database, run:');
      console.log('   node backend/scripts/reset-database.js');
      console.log('\n❌ Setup aborted.\n');
      process.exit(1);
    }

    // Step 1: Run migrations
    console.log('📦 Step 1: Running migrations...');

    const migrations = [
      { file: '001_create_tables.sql', desc: 'Creating database tables' },
      { file: '002_create_indexes.sql', desc: 'Creating indexes' },
      { file: '003_create_functions.sql', desc: 'Creating functions and triggers' }
    ];

    for (const migration of migrations) {
      const filePath = path.join(MIGRATIONS_DIR, migration.file);
      await runSQLFile(filePath, migration.desc);
    }

    // Step 2: Run seeds
    console.log('\n📦 Step 2: Running seed data...');

    const seeds = [
      { file: '001_seed_data.sql', desc: 'Inserting initial data' }
    ];

    for (const seed of seeds) {
      const filePath = path.join(SEEDS_DIR, seed.file);
      await runSQLFile(filePath, seed.desc);
    }

    console.log('\n✅ Database setup completed successfully!\n');
    console.log('📊 Database is ready to use.');
    console.log('   Tables: organizations, donors, donations, withdrawals');
    console.log('   Indexes: Created for optimal performance');
    console.log('   Triggers: Auto-update timestamps and balances');
    console.log('   Seed data: 3 organizations, 3 donors, 3 donations, 2 withdrawals\n');

  } catch (error) {
    console.error('\n❌ Database setup failed:', error.message);
    console.error('\nPlease check your Supabase connection and try again.\n');
    process.exit(1);
  }
}

// Run setup
setupDatabase();
