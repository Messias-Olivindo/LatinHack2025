// Rotas para gerenciamento de doações

const express = require('express');
const router = express.Router();
const donationsModel = require('../models/donations.model');
const donorsModel = require('../models/donors.model');
const organizationsModel = require('../models/organizations.model');
const contractService = require('../services/contract_service');
const currencyService = require('../services/currency');

// GET /api/donations - Listar todas doações
router.get('/', async (req, res) => {
  try {
    const {
      organization_id,
      donor_id,
      status,
      currency,
      page = 1,
      limit = 20,
      orderBy = 'created_at'
    } = req.query;

    const result = await donationsModel.findAll({
      organization_id,
      donor_id,
      status,
      currency,
      page,
      limit,
      orderBy
    });

    // Adicionar informações do doador e organização
    const donationsWithDetails = await Promise.all(
      result.donations.map(async (donation) => {
        let donor = null;
        let organization = null;

        if (donation.donor_id) {
          donor = await donorsModel.findById(donation.donor_id);
        }

        organization = await organizationsModel.findById(donation.organization_id);

        return {
          ...donation,
          donor: donor ? {
            id: donor.id,
            name: donation.anonymous ? 'Doador Anônimo' : donor.name,
            avatar_url: donation.anonymous ? null : donor.avatar_url
          } : null,
          organization: organization ? {
            id: organization.id,
            name: organization.name,
            logo_url: organization.logo_url
          } : null
        };
      })
    );

    res.json({
      donations: donationsWithDetails,
      pagination: result.pagination
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/donations/:id - Obter doação específica
router.get('/:id', async (req, res) => {
  try {
    const donation = await donationsModel.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ error: 'Doação não encontrada' });
    }

    // Adicionar informações completas
    let donor = null;
    if (donation.donor_id) {
      donor = await donorsModel.findById(donation.donor_id);
    }

    const organization = await organizationsModel.findById(donation.organization_id);

    res.json({
      ...donation,
      donor: donor ? {
        id: donor.id,
        name: donation.anonymous ? 'Doador Anônimo' : donor.name,
        email: donation.anonymous ? null : donor.email,
        avatar_url: donation.anonymous ? null : donor.avatar_url
      } : null,
      organization: organization ? {
        id: organization.id,
        name: organization.name,
        description: organization.description,
        logo_url: organization.logo_url,
        category: organization.category
      } : null
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/donations - Criar nova doação
router.post('/', async (req, res) => {
  try {
    const {
      donor_wallet_address,
      organization_wallet_address,
      amount,
      currency = 'BRL',
      message = '',
      anonymous = false
    } = req.body;

    // Validações
    if (!donor_wallet_address || !organization_wallet_address || !amount) {
      return res.status(400).json({
        error: 'Campos obrigatórios: donor_wallet_address, organization_wallet_address, amount'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'Valor deve ser maior que zero' });
    }

    // Buscar doador e organização
    const donor = await donorsModel.findByWallet(donor_wallet_address);
    const organization = await organizationsModel.findByWallet(organization_wallet_address);

    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }

    // Converter valores para ambas as moedas
    let amountBrl = amount;
    let amountDot = amount;

    if (currency === 'BRL') {
      amountDot = await currencyService.convertCurrency(amount, 'BRL', 'DOT');
    } else if (currency === 'DOT') {
      amountBrl = await currencyService.convertCurrency(amount, 'DOT', 'BRL');
    }

    // Se o frontend já assinou/enviou a transação on-chain, usamos o hash enviado
    let contractResult;
    if (req.body.transaction_hash) {
      contractResult = { transactionHash: req.body.transaction_hash };
    } else {
      // Caso contrário, fallback: backend assina e envia (modo legado)
      contractResult = await contractService.processDonation(
        donor_wallet_address,
        organization_wallet_address,
        currency === 'DOT' ? amount : amountDot,
        'DOT'
      );
    }

    // Criar registro da doação
    // Note: Database triggers will automatically update organization and donor balances
    const newDonation = await donationsModel.create({
      donor_id: donor?.id || null,
      organization_id: organization.id,
      amount: amount,
      currency: currency.toUpperCase(),
      amount_brl: amountBrl,
      amount_dot: amountDot,
      message: message,
      anonymous: anonymous,
      status: 'confirmed',
      transaction_hash: contractResult.transactionHash
    });

    res.status(201).json({
      message: 'Doação processada com sucesso',
      donation: newDonation,
      contract_transaction: contractResult,
      conversion_rate: {
        brl_to_dot: currency === 'BRL' ? amountDot / amountBrl : null,
        dot_to_brl: currency === 'DOT' ? amountBrl / amountDot : null
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/donations/stats/summary - Estatísticas gerais
router.get('/stats/summary', async (req, res) => {
  try {
    const { period = '30d' } = req.query;

    // Get basic stats from model
    const stats = await donationsModel.getStats(period);

    // Get all donations for the period to calculate top organizations and daily stats
    const allDonationsResult = await donationsModel.findAll({ page: 1, limit: 10000 });
    const filteredDonations = allDonationsResult.donations;

    // Top organizações
    const orgDonations = {};
    filteredDonations.forEach(d => {
      if (!orgDonations[d.organization_id]) {
        orgDonations[d.organization_id] = { count: 0, total_brl: 0 };
      }
      orgDonations[d.organization_id].count++;
      orgDonations[d.organization_id].total_brl += parseFloat(d.amount_brl);
    });

    const topOrganizationsData = Object.entries(orgDonations)
      .sort(([,a], [,b]) => b.total_brl - a.total_brl)
      .slice(0, 5);

    const topOrganizations = await Promise.all(
      topOrganizationsData.map(async ([orgId, orgStats]) => {
        const org = await organizationsModel.findById(orgId);
        return {
          organization: org ? { id: org.id, name: org.name, logo_url: org.logo_url } : null,
          ...orgStats
        };
      })
    );

    // Doações por dia (últimos 30 dias)
    const now = new Date();
    const dailyDonations = {};
    const last30Days = Array.from({length: 30}, (_, i) => {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      return date.toISOString().split('T')[0];
    }).reverse();

    last30Days.forEach(date => {
      dailyDonations[date] = { count: 0, total_brl: 0 };
    });

    filteredDonations.forEach(d => {
      const date = new Date(d.created_at).toISOString().split('T')[0];
      if (dailyDonations[date]) {
        dailyDonations[date].count++;
        dailyDonations[date].total_brl += parseFloat(d.amount_brl);
      }
    });

    res.json({
      period,
      summary: stats.summary,
      top_organizations: topOrganizations,
      daily_donations: dailyDonations
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/donations/simulate - Simular doação (para testes)
router.post('/simulate', async (req, res) => {
  try {
    const { amount, currency = 'BRL' } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valor inválido' });
    }
    
    // Converter para ambas as moedas
    let amountBrl = amount;
    let amountDot = amount;
    
    if (currency === 'BRL') {
      amountDot = await currencyService.convertCurrency(amount, 'BRL', 'DOT');
    } else {
      amountBrl = await currencyService.convertCurrency(amount, 'DOT', 'BRL');
    }
    
    // Calcular taxas estimadas (mockado)
    const estimatedGasFee = 0.001; // DOT
    const platformFee = amountBrl * 0.025; // 2.5%
    
    res.json({
      simulation: {
        input: {
          amount: amount,
          currency: currency
        },
        conversion: {
          amount_brl: amountBrl,
          amount_dot: amountDot,
          exchange_rate: currency === 'BRL' ? amountDot / amountBrl : amountBrl / amountDot
        },
        fees: {
          gas_fee_dot: estimatedGasFee,
          gas_fee_brl: await currencyService.convertCurrency(estimatedGasFee, 'DOT', 'BRL'),
          platform_fee_brl: platformFee,
          platform_fee_dot: await currencyService.convertCurrency(platformFee, 'BRL', 'DOT')
        },
        net_amount: {
          brl: amountBrl - platformFee,
          dot: amountDot - await currencyService.convertCurrency(platformFee, 'BRL', 'DOT')
        }
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;