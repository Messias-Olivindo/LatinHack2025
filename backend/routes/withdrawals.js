// Rotas para gerenciamento de saques

const express = require('express');
const router = express.Router();
const withdrawalsModel = require('../models/withdrawals.model');
const organizationsModel = require('../models/organizations.model');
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

    const result = await withdrawalsModel.findAll({
      organization_id,
      status,
      page,
      limit,
      orderBy
    });

    // Adicionar informações da organização
    const withdrawalsWithDetails = await Promise.all(
      result.withdrawals.map(async (withdrawal) => {
        const organization = await organizationsModel.findById(withdrawal.organization_id);

        return {
          ...withdrawal,
          organization: organization ? {
            id: organization.id,
            name: organization.name,
            logo_url: organization.logo_url
          } : null
        };
      })
    );

    res.json({
      withdrawals: withdrawalsWithDetails,
      pagination: result.pagination
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/withdrawals/:id - Obter saque específico
router.get('/:id', async (req, res) => {
  try {
    const withdrawal = await withdrawalsModel.findById(req.params.id);

    if (!withdrawal) {
      return res.status(404).json({ error: 'Saque não encontrado' });
    }

    // Adicionar informações da organização
    const organization = await organizationsModel.findById(withdrawal.organization_id);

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
    const organization = await organizationsModel.findByWallet(organization_wallet_address);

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
    const newWithdrawal = await withdrawalsModel.create({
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
      transaction_hash: contractResult.transactionHash,
      estimated_completion: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) // 2 dias
    });

    // Atualizar saldo da organização (deduzir o valor do saque)
    await organizationsModel.updateBalance(organization.id, {
      balance_brl: parseFloat(organization.balance_brl) - parseFloat(amountBrl),
      balance_dot: parseFloat(organization.balance_dot) - parseFloat(amountDot)
    });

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

    const withdrawal = await withdrawalsModel.findById(req.params.id);

    if (!withdrawal) {
      return res.status(404).json({ error: 'Saque não encontrado' });
    }

    // Se rejeitado, devolver saldo para organização
    if (status === 'rejected' && withdrawal.status === 'pending') {
      const organization = await organizationsModel.findById(withdrawal.organization_id);
      if (organization) {
        await organizationsModel.updateBalance(organization.id, {
          balance_brl: parseFloat(organization.balance_brl) + parseFloat(withdrawal.amount_brl),
          balance_dot: parseFloat(organization.balance_dot) + parseFloat(withdrawal.amount_dot)
        });
      }
    }

    // Atualizar status
    const updatedWithdrawal = await withdrawalsModel.updateStatus(req.params.id, status, {
      rejection_reason: status === 'rejected' ? rejection_reason : null
    });

    res.json({
      message: `Status do saque atualizado para: ${status}`,
      withdrawal: updatedWithdrawal
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/withdrawals/organization/:organizationId - Saques de uma organização
router.get('/organization/:organizationId', async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const organization = await organizationsModel.findById(req.params.organizationId);
    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }

    const result = await withdrawalsModel.findByOrganization(
      req.params.organizationId,
      page,
      limit,
      status
    );

    res.json({
      withdrawals: result.withdrawals,
      organization: {
        id: organization.id,
        name: organization.name,
        current_balance: {
          brl: organization.balance_brl,
          dot: organization.balance_dot
        }
      },
      pagination: result.pagination
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/withdrawals/stats/summary - Estatísticas de saques
router.get('/stats/summary', async (req, res) => {
  try {
    const { period = '30d' } = req.query;

    const stats = await withdrawalsModel.getStats(period);

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/withdrawals/:id/cancel - Cancelar saque
router.post('/:id/cancel', async (req, res) => {
  try {
    const withdrawal = await withdrawalsModel.findById(req.params.id);

    if (!withdrawal) {
      return res.status(404).json({ error: 'Saque não encontrado' });
    }

    if (!['pending', 'processing'].includes(withdrawal.status)) {
      return res.status(400).json({
        error: 'Saque não pode ser cancelado neste status'
      });
    }

    // Devolver saldo para organização
    const organization = await organizationsModel.findById(withdrawal.organization_id);
    if (organization) {
      await organizationsModel.updateBalance(organization.id, {
        balance_brl: parseFloat(organization.balance_brl) + parseFloat(withdrawal.amount_brl),
        balance_dot: parseFloat(organization.balance_dot) + parseFloat(withdrawal.amount_dot)
      });
    }

    // Atualizar status para cancelado
    const cancelledWithdrawal = await withdrawalsModel.cancel(req.params.id);

    res.json({
      message: 'Saque cancelado com sucesso',
      withdrawal: cancelledWithdrawal
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;