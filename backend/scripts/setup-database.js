#!/usr/bin/env node

/**
 * Database Setup Script
 * 1) Executa migrations (tabelas, índices, funções/triggers)
 * 2) Executa seeds
 */

require('dotenv').config();
const fs = require('fs').promises;
const path = require('path');
const { Client } = require('pg');
// cliente admin (service_role)
const { supabaseAdmin: supabase } = require('../services/database');

const MIGRATIONS_DIR = path.join(__dirname, '../supabase/migrations');
const SEEDS_DIR = path.join(__dirname, '../supabase/seeds');

// Splitter robusto: respeita strings, comentários e blocos $tag$...$tag$
function splitSQLStatements(sql) {
  const statements = [];
  let current = '';
  let i = 0;
  let inSingle = false;    // '
  let inDouble = false;    // "
  let inLineComment = false; // --
  let inBlockComment = false; // /* */
  let dollarTag = null;    // $$ ou $tag$

  const startsDollar = (s, pos) => {
    if (s[pos] !== '$') return null;
    let j = pos + 1;
    while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++;
    if (j < s.length && s[j] === '$') return s.slice(pos, j + 1);
    return null;
  };

  while (i < sql.length) {
    const ch = sql[i];
    const next = i + 1 < sql.length ? sql[i + 1] : '';

    if (inLineComment) {
      current += ch;
      if (ch === '\n') inLineComment = false;
      i++; continue;
    }
    if (inBlockComment) {
      current += ch;
      if (ch === '*' && next === '/') {
        current += next; i += 2; inBlockComment = false; continue;
      }
      i++; continue;
    }

    if (!inSingle && !inDouble && !dollarTag) {
      // comentários
      if (ch === '-' && next === '-') { current += ch + next; i += 2; inLineComment = true; continue; }
      if (ch === '/' && next === '*') { current += ch + next; i += 2; inBlockComment = true; continue; }

      // bloco $tag$
      const dt = startsDollar(sql, i);
      if (dt) { dollarTag = dt; current += dt; i += dt.length; continue; }

      // strings
      if (ch === '\'') { inSingle = true; current += ch; i++; continue; }
      if (ch === '"')  { inDouble = true; current += ch; i++; continue; }

      // fim de instrução
      if (ch === ';') {
        const trimmed = current.trim();
        if (trimmed.length > 0) statements.push(trimmed);
        current = '';
        i++; continue;
      }

      current += ch; i++; continue;
    }

    if (dollarTag) {
      if (sql.startsWith(dollarTag, i)) {
        current += dollarTag;
        i += dollarTag.length;
        dollarTag = null;
        continue;
      }
      current += ch; i++; continue;
    }

    if (inSingle) {
      current += ch;
      if (ch === '\'' && sql[i - 1] !== '\\') {
        // trata '' (escape por duplicação)
        if (sql[i + 1] === '\'') { current += '\''; i += 2; continue; }
        inSingle = false;
      }
      i++; continue;
    }

    if (inDouble) {
      current += ch;
      if (ch === '"' && sql[i - 1] !== '\\') inDouble = false;
      i++; continue;
    }
  }

  const tail = current.trim();
  if (tail.length > 0) statements.push(tail);

  return statements.filter(s => s && s.trim().length > 0);
}

// Conexão direta com Postgres (opcional, se SUPABASE_DB_URL estiver válido)
const DB_URL = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
let pgClient = null;

async function getPgClient() {
  if (!DB_URL) return null;
  if (!pgClient) {
    try {
      pgClient = new Client({ connectionString: DB_URL, ssl: { rejectUnauthorized: false } });
      await pgClient.connect();
      await pgClient.query('set search_path = public');
    } catch (e) {
      console.warn(`⚠️  Falha ao conectar via PG (${e.code || e.name}: ${e.message}). Usando fallback RPC.`);
      pgClient = null;
      return null;
    }
  }
  return pgClient;
}

async function runSQLFile(filePath, description) {
  console.log(`\n📄 Running: ${description}...`);
  try {
    let sql = await fs.readFile(filePath, 'utf-8');
    sql = sql.replace(/^\uFEFF/, ''); // remove BOM

    // Tenta executar o arquivo inteiro via PG
    const client = await getPgClient();
    if (client) {
      try {
        await client.query(sql);
        console.log(`✅ ${description} completed`);
        return;
      } catch (e) {
        console.warn(`⚠️  Execução via PG falhou (${e.code || e.name}: ${e.message}). Fallback para RPC.`);
      }
    }

    // Fallback: RPC + split
    const statements = splitSQLStatements(sql);
    console.log(`➡️  ${statements.length} instruções encontradas em ${path.basename(filePath)}`);

    if (statements.length === 0) {
      console.error('❌ Nenhuma instrução SQL detectada. Conteúdo (início):\n', sql.slice(0, 400));
      throw new Error('Arquivo SQL sem instruções executáveis (verifique comentários/BOM/split).');
    }

    for (const statement of statements) {
      const { error } = await supabase.rpc('exec_sql', { sql_query: statement });
      if (error) {
        console.error('❌ SQL que falhou:\n', statement.slice(0, 800), statement.length > 800 ? '... [truncado]' : '');
        throw error;
      }
    }
    console.log(`✅ ${description} completed`);
  } catch (error) {
    console.error(`❌ Failed to run ${description}:`, error.message);
    throw error;
  }
}

// Fecha o client PG ao sair
process.on('exit', async () => {
  if (pgClient) { try { await pgClient.end(); } catch {} }
});

async function checkIfTablesExist() {
  try {
    const { error } = await supabase.from('organizations').select('id').limit(1);
    return !error; // se não erro, já existe
  } catch { return false; }
}

async function setupDatabase() {
  console.log('🚀 Starting database setup...\n');
  try {
    const tablesExist = await checkIfTablesExist();
    if (tablesExist) {
      console.log('⚠️  Tabelas já existem. Para resetar, crie um script de reset conforme necessário.');
      process.exit(0);
    }

    console.log('📦 Step 1: Running migrations...');
    const migrations = [
      { file: '001_create_tables.sql', desc: 'Creating database tables' },
      { file: '002_create_indexes.sql', desc: 'Creating indexes' },
      { file: '003_create_functions.sql', desc: 'Creating functions and triggers' },
    ];
    for (const m of migrations) {
      await runSQLFile(path.join(MIGRATIONS_DIR, m.file), m.desc);
    }

    console.log('\n📦 Step 2: Running seed data...');
    const seeds = [{ file: '001_seed_data.sql', desc: 'Inserting initial data' }];
    for (const s of seeds) {
      await runSQLFile(path.join(SEEDS_DIR, s.file), s.desc);
    }

    console.log('\n✅ Database setup completed successfully!\n');
  } catch (error) {
    console.error('\n❌ Database setup failed:', error.message);
    console.error('\nPlease check your Supabase connection and try again.\n');
    process.exit(1);
  }
}

setupDatabase();
