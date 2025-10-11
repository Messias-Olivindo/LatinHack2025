// Rotas para gerenciamento de saques

const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const fakeData = require('../fake_data');
const contractService = require('../services/contract_service');
const currencyService = require('../services/currency');

// GET /api/withdrawals - Listar todos saques
router.get('/', async (req, res) => {
  try {
    const { 
      organization_id, 
      status, 
      page = 1, 
      limit = 20,
      orderBy = 'created_at'
    } = req.query;
    
    let withdrawals = [...fakeData.withdrawals];
    
    // Filtros
    if (organization_id) {
      withdrawals = withdrawals.filter(w => w.organization_id === organization_id);
    }
    
    if (status) {
      withdrawals = withdrawals.filter(w => w.status === status);
    }
    
    // Ordenação
    withdrawals.sort((a, b) => {
      switch(orderBy) {
        case 'amount':
          return b.amount_brl - a.amount_brl;
        case 'created_at':
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });
    
    // Paginação
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedWithdrawals = withdrawals.slice(startIndex, endIndex);
    
    // Adicionar informações da organização
    const withdrawalsWithDetails = paginatedWithdrawals.map(withdrawal => {
      const organization = fakeData.organizations.find(o => o.id === withdrawal.organization_id);
      
      return {
        ...withdrawal,
        organization: organization ? {
          id: organization.id,
          name: organization.name,
          logo_url: organization.logo_url
        } : null
      };
    });
    
    res.json({
      withdrawals: withdrawalsWithDetails,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(withdrawals.length / limit),
        totalItems: withdrawals.length,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/withdrawals/:id - Obter saque específico
router.get('/:id', async (req, res) => {
  try {
    const withdrawal = fakeData.withdrawals.find(w => w.id === req.params.id);
    
    if (!withdrawal) {
      return res.status(404).json({ error: 'Saque não encontrado' });
    }
    
    // Adicionar informações da organização
    const organization = fakeData.organizations.find(o => o.id === withdrawal.organization_id);
    
    res.json({
      ...withdrawal,
      organization: organization ? {
        id: organization.id,
        name: organization.name,
        email: organization.email,
        logo_url: organization.logo_url,
        wallet_address: organization.wallet_address
      } : null
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/withdrawals - Criar nova solicitação de saque
router.post('/', async (req, res) => {
  try {
    const {
      organization_wallet_address,
      amount,
      currency = 'BRL',
      bank_account_info
    } = req.body;
    
    // Validações
    if (!organization_wallet_address || !amount || !bank_account_info) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios: organization_wallet_address, amount, bank_account_info' 
      });
    }
    
    if (amount <= 0) {
      return res.status(400).json({ error: 'Valor deve ser maior que zero' });
    }
    
    // Buscar organização
    const organization = fakeData.organizations.find(o => o.wallet_address === organization_wallet_address);
    
    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }
    
    // Converter valores
    let amountBrl = amount;
    let amountDot = amount;
    
    if (currency === 'BRL') {
      amountDot = await currencyService.convertCurrency(amount, 'BRL', 'DOT');
    } else if (currency === 'DOT') {
      amountBrl = await currencyService.convertCurrency(amount, 'DOT', 'BRL');
    }
    
    // Verificar saldo disponível
    const availableBalance = currency === 'BRL' ? organization.balance_brl : organization.balance_dot;
    
    if (amount > availableBalance) {
      return res.status(400).json({ 
        error: `Saldo insuficiente. Disponível: ${availableBalance} ${currency}` 
      });
    }
    
    // Processar no contrato (mockado)
    const contractResult = await contractService.processWithdrawal(
      organization_wallet_address,
      amountDot,
      'DOT'
    );
    
    // Criar registro do saque
    const newWithdrawal = {
      id: uuidv4(),
      organization_id: organization.id,
      amount: amount,
      currency: currency.toUpperCase(),
      amount_brl: amountBrl,
      amount_dot: amountDot,
      bank_account: bank_account_info.masked_account || '**** **** **** ****',
      bank_details: {
        bank_name: bank_account_info.bank_name,
        account_type: bank_account_info.account_type,
        agency: bank_account_info.agency,
        account: bank_account_info.account
      },
      status: 'pending',
      transaction_hash: contractResult.transactionHash,
      estimated_completion: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 dias
      created_at: new Date(),
      updated_at: new Date()
    };
    
    // Adicionar aos dados mockados
    fakeData.withdrawals.push(newWithdrawal);
    
    // Atualizar saldo da organização
    const orgIndex = fakeData.organizations.findIndex(o => o.id === organization.id);
    if (orgIndex !== -1) {
      if (currency === 'BRL') {
        fakeData.organizations[orgIndex].balance_brl -= amount;
      } else {
        fakeData.organizations[orgIndex].balance_dot -= amount;
      }
      fakeData.organizations[orgIndex].updated_at = new Date();
    }
    
    res.status(201).json({
      message: 'Solicitação de saque criada com sucesso',
      withdrawal: newWithdrawal,
      contract_transaction: contractResult,
      estimated_completion: newWithdrawal.estimated_completion
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/withdrawals/:id/status - Atualizar status do saque (admin)
router.put('/:id/status', async (req, res) => {
  try {
    const { status, rejection_reason } = req.body;
    
    const validStatuses = ['pending', 'processing', 'completed', 'rejected', 'cancelled'];
    
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: `Status inválido. Valores aceitos: ${validStatuses.join(', ')}` 
      });
    }
    
    const withdrawalIndex = fakeData.withdrawals.findIndex(w => w.id === req.params.id);
    
    if (withdrawalIndex === -1) {
      return res.status(404).json({ error: 'Saque não encontrado' });
    }
    
    const withdrawal = fakeData.withdrawals[withdrawalIndex];
    
    // Se rejeitado, devolver saldo para organização
    if (status === 'rejected' && withdrawal.status === 'pending') {
      const orgIndex = fakeData.organizations.findIndex(o => o.id === withdrawal.organization_id);
      if (orgIndex !== -1) {
        fakeData.organizations[orgIndex].balance_brl += withdrawal.amount_brl;
        fakeData.organizations[orgIndex].balance_dot += withdrawal.amount_dot;
        fakeData.organizations[orgIndex].updated_at = new Date();
      }
    }
    
    // Atualizar status
    fakeData.withdrawals[withdrawalIndex] = {
      ...withdrawal,
      status,
      rejection_reason: status === 'rejected' ? rejection_reason : null,
      completed_at: status === 'completed' ? new Date() : null,
      updated_at: new Date()
    };
    
    res.json({
      message: `Status do saque atualizado para: ${status}`,
      withdrawal: fakeData.withdrawals[withdrawalIndex]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/withdrawals/organization/:organizationId - Saques de uma organização
router.get('/organization/:organizationId', async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const organization = fakeData.organizations.find(o => o.id === req.params.organizationId);
    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }
    
    let withdrawals = fakeData.withdrawals.filter(w => w.organization_id === req.params.organizationId);
    
    if (status) {
      withdrawals = withdrawals.filter(w => w.status === status);
    }
    
    withdrawals.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    // Paginação
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedWithdrawals = withdrawals.slice(startIndex, endIndex);
    
    res.json({
      withdrawals: paginatedWithdrawals,
      organization: {
        id: organization.id,
        name: organization.name,
        current_balance: {
          brl: organization.balance_brl,
          dot: organization.balance_dot
        }
      },
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(withdrawals.length / limit),
        totalItems: withdrawals.length,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/withdrawals/stats/summary - Estatísticas de saques
router.get('/stats/summary', async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    let dateFilter;
    const now = new Date();
    
    switch(period) {
      case '7d':
        dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        dateFilter = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        dateFilter = null;
    }
    
    let filteredWithdrawals = fakeData.withdrawals;
    if (dateFilter) {
      filteredWithdrawals = fakeData.withdrawals.filter(w => new Date(w.created_at) >= dateFilter);
    }
    
    // Estatísticas por status
    const statusStats = {};
    filteredWithdrawals.forEach(w => {
      if (!statusStats[w.status]) {
        statusStats[w.status] = { count: 0, total_brl: 0, total_dot: 0 };
      }
      statusStats[w.status].count++;
      statusStats[w.status].total_brl += w.amount_brl;
      statusStats[w.status].total_dot += w.amount_dot;
    });
    
    const totalWithdrawals = filteredWithdrawals.length;
    const totalBrl = filteredWithdrawals.reduce((sum, w) => sum + w.amount_brl, 0);
    const totalDot = filteredWithdrawals.reduce((sum, w) => sum + w.amount_dot, 0);
    
    // Tempo médio de processamento
    const completedWithdrawals = filteredWithdrawals.filter(w => w.status === 'completed' && w.completed_at);
    const avgProcessingTime = completedWithdrawals.length > 0 
      ? completedWithdrawals.reduce((sum, w) => {
          return sum + (new Date(w.completed_at) - new Date(w.created_at));
        }, 0) / completedWithdrawals.length
      : 0;
    
    res.json({
      period,
      summary: {
        total_withdrawals: totalWithdrawals,
        total_amount_brl: totalBrl,
        total_amount_dot: totalDot,
        average_withdrawal_brl: totalWithdrawals > 0 ? totalBrl / totalWithdrawals : 0,
        average_processing_time_hours: Math.round(avgProcessingTime / (1000 * 60 * 60))
      },
      by_status: statusStats,
      completion_rate: totalWithdrawals > 0 ? 
        (statusStats.completed?.count || 0) / totalWithdrawals * 100 : 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/withdrawals/:id/cancel - Cancelar saque
router.post('/:id/cancel', async (req, res) => {
  try {
    const withdrawalIndex = fakeData.withdrawals.findIndex(w => w.id === req.params.id);
    
    if (withdrawalIndex === -1) {
      return res.status(404).json({ error: 'Saque não encontrado' });
    }
    
    const withdrawal = fakeData.withdrawals[withdrawalIndex];
    
    if (!['pending', 'processing'].includes(withdrawal.status)) {
      return res.status(400).json({ 
        error: 'Saque não pode ser cancelado neste status' 
      });
    }
    
    // Devolver saldo para organização
    const orgIndex = fakeData.organizations.findIndex(o => o.id === withdrawal.organization_id);
    if (orgIndex !== -1) {
      fakeData.organizations[orgIndex].balance_brl += withdrawal.amount_brl;
      fakeData.organizations[orgIndex].balance_dot += withdrawal.amount_dot;
      fakeData.organizations[orgIndex].updated_at = new Date();
    }
    
    // Atualizar status
    fakeData.withdrawals[withdrawalIndex] = {
      ...withdrawal,
      status: 'cancelled',
      cancelled_at: new Date(),
      updated_at: new Date()
    };
    
    res.json({
      message: 'Saque cancelado com sucesso',
      withdrawal: fakeData.withdrawals[withdrawalIndex]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;