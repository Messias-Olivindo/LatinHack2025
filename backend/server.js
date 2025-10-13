// Servidor principal do backend

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const contractService = require('./services/contract_service');

// Importar rotas
const organizationsRoutes = require('./routes/organizations');
const donorsRoutes = require('./routes/donors');
const donationsRoutes = require('./routes/donations');
const withdrawalsRoutes = require('./routes/withdrawals');
const currencyRoutes = require('./routes/currency');
const chainRoutes = require('./routes/chain');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Middleware de logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Middleware de tratamento de erros
const errorHandler = (err, req, res, next) => {
  console.error('Erro:', err);
  
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Erro interno do servidor',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};

// Rotas da API
app.use('/api/organizations', organizationsRoutes);
app.use('/api/donors', donorsRoutes);
app.use('/api/donations', donationsRoutes);
app.use('/api/withdrawals', withdrawalsRoutes);
app.use('/api/currency', currencyRoutes);
app.use('/api/chain', chainRoutes);

// Rota de health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    contractConnected: contractService.isConnected
  });
});

// Rota raiz
app.get('/', (req, res) => {
  res.json({
    message: 'API da Plataforma de Doações',
    version: '1.0.0',
    endpoints: {
      organizations: '/api/organizations',
      donors: '/api/donors',
      donations: '/api/donations',
      withdrawals: '/api/withdrawals',
      currency: '/api/currency',
      health: '/health'
    }
  });
});

// Middleware de tratamento de erros (deve vir por último)
app.use(errorHandler);

// Rota 404
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Rota não encontrada',
      path: req.originalUrl
    }
  });
});

// Iniciar servidor
const startServer = async () => {
  try {
    // Conectar ao serviço de contratos (mockado)
    await contractService.connect();
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
      console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Contrato conectado: ${contractService.isConnected}`);
      console.log(`📱 API disponível em: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Erro ao iniciar servidor:', error);
    process.exit(1);
  }
};

// Tratamento de sinais para graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Recebido SIGTERM, encerrando servidor...');
  await contractService.disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Recebido SIGINT, encerrando servidor...');
  await contractService.disconnect();
  process.exit(0);
});

startServer();