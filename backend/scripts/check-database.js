#!/usr/bin/env node

/**
 * Database Check Script
 *
 * Verifica se o banco de dados está configurado corretamente
 *
 * Usage:
 *   node backend/scripts/check-database.js
 */

require('dotenv').config();
const { supabase } = require('../services/database');

async function checkTables() {
  const tables = ['organizations', 'donors', 'donations', 'withdrawals'];
  const results = {};

  console.log('📊 Verificando tabelas...\n');

  for (const table of tables) {
    try {
      const { data, error, count } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });

      if (error) {
        results[table] = { exists: false, error: error.message };
        console.log(`❌ ${table}: NÃO EXISTE - ${error.message}`);
      } else {
        results[table] = { exists: true, count: count || 0 };
        console.log(`✅ ${table}: EXISTE (${count || 0} registros)`);
      }
    } catch (error) {
      results[table] = { exists: false, error: error.message };
      console.log(`❌ ${table}: ERRO - ${error.message}`);
    }
  }

  return results;
}

async function checkConnection() {
  console.log('🔌 Verificando conexão com Supabase...\n');

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.log('❌ ERRO: Variáveis de ambiente não configuradas!');
    console.log('\nVerifique seu arquivo .env:');
    console.log('  SUPABASE_URL=' + (supabaseUrl ? '✅ OK' : '❌ FALTANDO'));
    console.log('  SUPABASE_KEY=' + (supabaseKey ? '✅ OK' : '❌ FALTANDO'));
    console.log('\nExemplo de .env:');
    console.log('  SUPABASE_URL=https://seu-projeto.supabase.co');
    console.log('  SUPABASE_ANON_KEY=sua_anon_key_aqui\n');
    return false;
  }

  console.log('✅ Variáveis de ambiente configuradas');
  console.log(`   URL: ${supabaseUrl}`);
  console.log(`   KEY: ${supabaseKey.substring(0, 20)}...\n`);

  return true;
}

async function checkDatabase() {
  console.log('🚀 Verificação do Banco de Dados - Supabase\n');
  console.log('='.repeat(50) + '\n');

  // 1. Verificar conexão
  const hasConnection = await checkConnection();
  if (!hasConnection) {
    process.exit(1);
  }

  // 2. Verificar tabelas
  const tableResults = await checkTables();

  // 3. Análise dos resultados
  console.log('\n' + '='.repeat(50));
  console.log('📋 RESUMO\n');

  const allTablesExist = Object.values(tableResults).every(r => r.exists);

  if (allTablesExist) {
    console.log('✅ TUDO OK! Banco de dados configurado corretamente.\n');

    const totalRecords = Object.values(tableResults).reduce((sum, r) => sum + (r.count || 0), 0);

    if (totalRecords === 0) {
      console.log('⚠️  AVISO: Não há dados nas tabelas.');
      console.log('   Execute o seed para adicionar dados iniciais:');
      console.log('   - Copie o conteúdo de: backend/supabase/seeds/001_seed_data.sql');
      console.log('   - Cole no SQL Editor do Supabase Dashboard');
      console.log('   - Execute a query\n');
    } else {
      console.log(`📊 Total de registros: ${totalRecords}\n`);
    }

    console.log('🎯 Próximo passo: Inicie o servidor');
    console.log('   npm start\n');

  } else {
    console.log('❌ ERRO: Algumas tabelas não foram encontradas!\n');
    console.log('📝 Para corrigir:');
    console.log('   1. Abra o Supabase Dashboard: https://app.supabase.com');
    console.log('   2. Vá em SQL Editor');
    console.log('   3. Execute os arquivos SQL na ordem:\n');
    console.log('      a) backend/supabase/migrations/001_create_tables.sql');
    console.log('      b) backend/supabase/migrations/002_create_indexes.sql');
    console.log('      c) backend/supabase/migrations/003_create_functions.sql');
    console.log('      d) backend/supabase/seeds/001_seed_data.sql (opcional)\n');
    console.log('   📖 Veja o guia completo em: backend/SETUP_MANUAL.md\n');

    process.exit(1);
  }
}

// Executar verificação
checkDatabase().catch(error => {
  console.error('\n❌ Erro durante verificação:', error.message);
  console.error('\n💡 Dica: Verifique se o Supabase está acessível e suas credenciais estão corretas.\n');
  process.exit(1);
});
