// Rotas para CRUD de organizações

const express = require('express');
const router = express.Router();
const organizationsModel = require('../models/organizations.model');
const donationsModel = require('../models/donations.model');
const withdrawalsModel = require('../models/withdrawals.model');
const donorsModel = require('../models/donors.model');
const contractService = require('../services/contract_service');
const currencyService = require('../services/currency');

// GET /api/organizations - Listar todas organizações
router.get('/', async (req, res) => {
  try {
    const { category, status, search, page, limit } = req.query;

    const result = await organizationsModel.findAll({
      category,
      status,
      search,
      page,
      limit
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/organizations/:id - Obter organização específica
router.get('/:id', async (req, res) => {
  try {
    const organization = await organizationsModel.findById(req.params.id);

    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }

    // Buscar doações e saques relacionados
    const donationsResult = await donationsModel.findByOrganization(organization.id, 1, 5);
    const withdrawalsResult = await withdrawalsModel.findByOrganization(organization.id, 1, 5);

    res.json({
      ...organization,
      donations: donationsResult.pagination.totalItems,
      withdrawals: withdrawalsResult.pagination.totalItems,
      recent_donations: donationsResult.donations
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/organizations - Criar nova organização
router.post('/', async (req, res) => {
  try {
    const {
      wallet_address,
      name,
      description,
      category,
      website,
      email,
      phone,
      logo_url,
      transaction_hash,
      skip_contract
    } = req.body;

    // Validações básicas
    if (!wallet_address || !name || !email) {
      return res.status(400).json({
        error: 'Campos obrigatórios: wallet_address, name, email'
      });
    }

    // Verificar se wallet já existe
    const existingOrg = await organizationsModel.findByWallet(wallet_address);
    if (existingOrg) {
      return res.status(409).json({ error: 'Wallet address já cadastrado' });
    }

    // Conectar ao contrato
    if (!contractService.isConnected) {
      const ok = await contractService.connect();
      if (!ok) {
        return res.status(503).json({ error: 'Não foi possível conectar ao contrato para validar o registro on-chain' });
      }
    }

    // Garantir que só criaremos no banco após o registro on-chain
    let contractResult = null;
    if (transaction_hash) {
      // Verifica se a organização já está registrada on-chain; aguarda alguns segundos se necessário
      const maxAttempts = 18; // ~36s com 2s de intervalo (Pop pode demorar)
      const delay = (ms) => new Promise((r) => setTimeout(r, ms));
      let registered = false;
      let lastCheckTs = null;
      for (let i = 0; i < maxAttempts; i++) {
        try {
          registered = await contractService.isOrganizationRegistered(wallet_address);
          lastCheckTs = Date.now();
        } catch (_) {
          registered = false;
        }
        if (registered) break;
        await delay(2000);
      }

      if (!registered) {
        // Log extra para diagnóstico
        console.warn('[organizations.create] 422 ONCHAIN_NOT_REGISTERED', {
          wallet: wallet_address,
          tx: transaction_hash,
          lastCheckTs
        });
        return res.status(422).json({
          error: 'Registro on-chain da organização não confirmado ainda. Tente novamente em instantes.',
          code: 'ONCHAIN_NOT_REGISTERED'
        });
      }

      contractResult = { success: true, transactionHash: transaction_hash };
    } else {
      // Não permitimos criar no banco sem evidência de registro on-chain
      return res.status(422).json({
        error: 'É necessário fornecer transaction_hash de um registro on-chain bem-sucedido para cadastrar a organização.',
        code: 'TX_HASH_REQUIRED'
      });
    }

    // Criar organização no banco de dados
    const newOrganization = await organizationsModel.create({
      wallet_address,
      name,
      description,
      category,
      website,
      email,
      phone,
      logo_url
    });

    res.status(201).json({
      organization: newOrganization,
      contract_transaction: contractResult
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/organizations/:id - Atualizar organização
router.put('/:id', async (req, res) => {
  try {
    const organization = await organizationsModel.update(req.params.id, req.body);

    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }

    res.json({
      message: 'Organização atualizada com sucesso',
      organization
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/organizations/:id - Desativar organização
router.delete('/:id', async (req, res) => {
  try {
    const organization = await organizationsModel.delete(req.params.id);

    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }

    res.json({
      message: 'Organização desativada com sucesso',
      organization
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/organizations/:id/balance - Obter saldo da organização
router.get('/:id/balance', async (req, res) => {
  try {
    const organization = await organizationsModel.findById(req.params.id);

    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }

    // Buscar saldo do contrato (mockado)
    const contractBalance = await contractService.getOrganizationBalance(organization.wallet_address);

    res.json({
      organization_id: organization.id,
      wallet_address: organization.wallet_address,
      balance: {
        brl: organization.balance_brl,
        dot: organization.balance_dot,
        contract_balance: contractBalance
      },
      total_received: {
        brl: organization.total_received_brl,
        dot: organization.total_received_dot
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/organizations/:id/donations - Histórico de doações
router.get('/:id/donations', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const organization = await organizationsModel.findById(req.params.id);
    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }

    const result = await donationsModel.findByOrganization(organization.id, page, limit);

    // Adicionar informações do doador
    const donationsWithDonor = await Promise.all(
      result.donations.map(async (donation) => {
        let donor = null;
        if (donation.donor_id) {
          donor = await donorsModel.findById(donation.donor_id);
        }

        return {
          ...donation,
          donor: donor ? {
            id: donor.id,
            name: donation.anonymous ? 'Anônimo' : donor.name,
            avatar_url: donation.anonymous ? null : donor.avatar_url
          } : null
        };
      })
    );

    res.json({
      donations: donationsWithDonor,
      pagination: result.pagination
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/organizations/categories - Listar categorias disponíveis
router.get('/categories', (req, res) => {
  const categories = [
    { value: 'educacao', label: 'Educação', icon: '🎓' },
    { value: 'saude', label: 'Saúde', icon: '🏥' },
    { value: 'meio_ambiente', label: 'Meio Ambiente', icon: '🌱' },
    { value: 'assistencia_social', label: 'Assistência Social', icon: '🤝' },
    { value: 'cultura', label: 'Cultura', icon: '🎭' },
    { value: 'esporte', label: 'Esporte', icon: '⚽' },
    { value: 'animais', label: 'Proteção Animal', icon: '🐾' },
    { value: 'direitos_humanos', label: 'Direitos Humanos', icon: '✊' },
    { value: 'outros', label: 'Outros', icon: '🔗' }
  ];
  
  res.json({ categories });
});

module.exports = router;