// Rotas para CRUD de doadores

const express = require('express');
const router = express.Router();
const donorsModel = require('../models/donors.model');
const donationsModel = require('../models/donations.model');
const organizationsModel = require('../models/organizations.model');

// GET /api/donors - Listar todos doadores
router.get('/', async (req, res) => {
  try {
    const { search, page = 1, limit = 10, orderBy = 'created_at' } = req.query;

    const result = await donorsModel.findAll({
      search,
      page,
      limit,
      orderBy
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/donors/:id - Obter doador específico
router.get('/:id', async (req, res) => {
  try {
    const donor = await donorsModel.findById(req.params.id);

    if (!donor) {
      return res.status(404).json({ error: 'Doador não encontrado' });
    }

    // Buscar doações relacionadas (primeiras 10)
    const donationsResult = await donationsModel.findByDonor(donor.id, 1, 10);

    // Adicionar informações das organizações nas doações
    const donationsWithOrgs = await Promise.all(
      donationsResult.donations.map(async (donation) => {
        const organization = await organizationsModel.findById(donation.organization_id);
        return {
          ...donation,
          organization: organization ? {
            id: organization.id,
            name: organization.name,
            logo_url: organization.logo_url
          } : null
        };
      })
    );

    res.json({
      ...donor,
      recent_donations: donationsWithOrgs,
      donations_count: donationsResult.pagination.totalItems
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/donors/wallet/:walletAddress - Buscar doador por wallet
router.get('/wallet/:walletAddress', async (req, res) => {
  try {
    const donor = await donorsModel.findByWallet(req.params.walletAddress);

    if (!donor) {
      return res.status(404).json({ error: 'Doador não encontrado' });
    }

    res.json(donor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/donors - Criar novo doador
router.post('/', async (req, res) => {
  try {
    const {
      wallet_address,
      name,
      email,
      phone,
      avatar_url,
      anonymous_by_default
    } = req.body;

    // Validações básicas
    if (!wallet_address || !name) {
      return res.status(400).json({
        error: 'Campos obrigatórios: wallet_address, name'
      });
    }

    // Verificar se wallet já existe
    const existingDonor = await donorsModel.findByWallet(wallet_address);
    if (existingDonor) {
      return res.status(409).json({ error: 'Wallet address já cadastrado' });
    }

    const newDonor = await donorsModel.create({
      wallet_address,
      name,
      email,
      phone,
      avatar_url,
      anonymous_by_default
    });

    res.status(201).json({
      donor: newDonor
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/donors/:id - Atualizar doador
router.put('/:id', async (req, res) => {
  try {
    const donor = await donorsModel.update(req.params.id, req.body);

    if (!donor) {
      return res.status(404).json({ error: 'Doador não encontrado' });
    }

    res.json({
      message: 'Doador atualizado com sucesso',
      donor
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/donors/:id/donations - Histórico de doações do doador
router.get('/:id/donations', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const donor = await donorsModel.findById(req.params.id);
    if (!donor) {
      return res.status(404).json({ error: 'Doador não encontrado' });
    }

    const result = await donationsModel.findByDonor(donor.id, page, limit);

    // Adicionar informações da organização
    const donationsWithOrg = await Promise.all(
      result.donations.map(async (donation) => {
        const organization = await organizationsModel.findById(donation.organization_id);
        return {
          ...donation,
          organization: organization ? {
            id: organization.id,
            name: organization.name,
            logo_url: organization.logo_url,
            category: organization.category
          } : null
        };
      })
    );

    res.json({
      donations: donationsWithOrg,
      pagination: result.pagination
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/donors/:id/stats - Estatísticas do doador
router.get('/:id/stats', async (req, res) => {
  try {
    const donor = await donorsModel.findById(req.params.id);
    if (!donor) {
      return res.status(404).json({ error: 'Doador não encontrado' });
    }

    // Buscar todas as doações do doador (sem paginação para estatísticas)
    const allDonationsResult = await donationsModel.findByDonor(donor.id, 1, 10000);
    const donations = allDonationsResult.donations;

    // Estatísticas por categoria
    const categoryStats = {};
    for (const donation of donations) {
      const org = await organizationsModel.findById(donation.organization_id);
      if (org) {
        if (!categoryStats[org.category]) {
          categoryStats[org.category] = {
            count: 0,
            total_brl: 0,
            total_dot: 0
          };
        }
        categoryStats[org.category].count++;
        categoryStats[org.category].total_brl += parseFloat(donation.amount_brl);
        categoryStats[org.category].total_dot += parseFloat(donation.amount_dot);
      }
    }

    // Estatísticas por mês
    const monthlyStats = {};
    donations.forEach(donation => {
      const month = new Date(donation.created_at).toISOString().slice(0, 7); // YYYY-MM
      if (!monthlyStats[month]) {
        monthlyStats[month] = {
          count: 0,
          total_brl: 0,
          total_dot: 0
        };
      }
      monthlyStats[month].count++;
      monthlyStats[month].total_brl += parseFloat(donation.amount_brl);
      monthlyStats[month].total_dot += parseFloat(donation.amount_dot);
    });

    res.json({
      donor_id: donor.id,
      summary: {
        total_donations: donations.length,
        total_donated_brl: donor.total_donated_brl,
        total_donated_dot: donor.total_donated_dot,
        average_donation_brl: donations.length > 0 ? donor.total_donated_brl / donations.length : 0,
        first_donation: donations.length > 0 ? Math.min(...donations.map(d => new Date(d.created_at))) : null,
        last_donation: donations.length > 0 ? Math.max(...donations.map(d => new Date(d.created_at))) : null
      },
      by_category: categoryStats,
      by_month: monthlyStats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;