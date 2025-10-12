#!/usr/bin/env node

/**
 * Database Reset Script
 *
 * This script resets the database by:
 * 1. Dropping all tables, functions, and triggers
 * 2. Running all migrations again
 * 3. Running seed data
 *
 * ⚠️ WARNING: This will DELETE ALL DATA in the database!
 *
 * Usage:
 *   node backend/scripts/reset-database.js
 */

const fs = require('fs').promises;
const path = require('path');
const readline = require('readline');
const { supabase } = require('../services/database');

const MIGRATIONS_DIR = path.join(__dirname, '../supabase/migrations');
const SEEDS_DIR = path.join(__dirname, '../supabase/seeds');

function askQuestion(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function dropAllTables() {
  console.log('\n🗑️  Dropping all tables, functions, and triggers...');

  try {
    // Drop tables in reverse order of dependencies
    const dropStatements = [
      'DROP TABLE IF EXISTS withdrawals CASCADE;',
      'DROP TABLE IF EXISTS donations CASCADE;',
      'DROP TABLE IF EXISTS donors CASCADE;',
      'DROP TABLE IF EXISTS organizations CASCADE;',
      'DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;',
      'DROP FUNCTION IF EXISTS update_organization_balance_after_donation() CASCADE;',
      'DROP FUNCTION IF EXISTS update_donor_stats_after_donation() CASCADE;'
    ];

    for (const statement of dropStatements) {
      const { error } = await supabase.rpc('exec_sql', { sql_query: statement });

      if (error) {
        console.log(`   ℹ️  ${statement.substring(0, 50)}... (may not exist)`);
      } else {
        console.log(`   ✅ Dropped: ${statement.substring(0, 50)}...`);
      }
    }

    console.log('✅ All tables and functions dropped successfully');
  } catch (error) {
    console.error('❌ Error dropping tables:', error.message);
    throw error;
  }
}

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
          console.error(`❌ Error in ${description}:`, error.message);
          throw error;
        }
      }
    }

    console.log(`✅ ${description} completed`);
  } catch (error) {
    console.error(`❌ Failed to run ${description}:`, error.message);
    throw error;
  }
}

async function resetDatabase() {
  console.log('\n⚠️  ========================================');
  console.log('⚠️  DATABASE RESET - WARNING!');
  console.log('⚠️  ========================================\n');
  console.log('This will DELETE ALL DATA in your database!\n');
  console.log('The following will be removed:');
  console.log('  - All organizations');
  console.log('  - All donors');
  console.log('  - All donations');
  console.log('  - All withdrawals');
  console.log('  - All database tables, functions, and triggers\n');

  const answer = await askQuestion('Are you sure you want to continue? (yes/no): ');

  if (answer.toLowerCase() !== 'yes') {
    console.log('\n❌ Database reset cancelled.\n');
    process.exit(0);
  }

  const confirmAnswer = await askQuestion('\nType "RESET" to confirm: ');

  if (confirmAnswer !== 'RESET') {
    console.log('\n❌ Database reset cancelled.\n');
    process.exit(0);
  }

  console.log('\n🚀 Starting database reset...');

  try {
    // Step 1: Drop all tables
    await dropAllTables();

    // Step 2: Run migrations
    console.log('\n📦 Step 2: Running migrations...');

    const migrations = [
      { file: '001_create_tables.sql', desc: 'Creating database tables' },
      { file: '002_create_indexes.sql', desc: 'Creating indexes' },
      { file: '003_create_functions.sql', desc: 'Creating functions and triggers' }
    ];

    for (const migration of migrations) {
      const filePath = path.join(MIGRATIONS_DIR, migration.file);
      await runSQLFile(filePath, migration.desc);
    }

    // Step 3: Run seeds
    console.log('\n📦 Step 3: Running seed data...');

    const seeds = [
      { file: '001_seed_data.sql', desc: 'Inserting initial data' }
    ];

    for (const seed of seeds) {
      const filePath = path.join(SEEDS_DIR, seed.file);
      await runSQLFile(filePath, seed.desc);
    }

    console.log('\n✅ Database reset completed successfully!\n');
    console.log('📊 Database has been reset and reinitialized.');
    console.log('   Tables: organizations, donors, donations, withdrawals');
    console.log('   Indexes: Created for optimal performance');
    console.log('   Triggers: Auto-update timestamps and balances');
    console.log('   Seed data: 3 organizations, 3 donors, 3 donations, 2 withdrawals\n');

  } catch (error) {
    console.error('\n❌ Database reset failed:', error.message);
    console.error('\nPlease check your Supabase connection and try again.\n');
    process.exit(1);
  }
}

// Run reset
resetDatabase();
