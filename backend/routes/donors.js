// Rotas para CRUD de doadores

const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const fakeData = require('../fake_data');

// GET /api/donors - Listar todos doadores
router.get('/', async (req, res) => {
  try {
    const { search, page = 1, limit = 10, orderBy = 'created_at' } = req.query;
    
    let donors = [...fakeData.donors];
    
    // Filtro de busca
    if (search) {
      const searchLower = search.toLowerCase();
      donors = donors.filter(donor => 
        donor.name.toLowerCase().includes(searchLower) ||
        donor.email.toLowerCase().includes(searchLower) ||
        donor.wallet_address.toLowerCase().includes(searchLower)
      );
    }
    
    // Ordenação
    donors.sort((a, b) => {
      switch(orderBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'total_donated':
          return b.total_donated_brl - a.total_donated_brl;
        case 'donation_count':
          return b.donation_count - a.donation_count;
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });
    
    // Paginação
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedDonors = donors.slice(startIndex, endIndex);
    
    res.json({
      donors: paginatedDonors,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(donors.length / limit),
        totalItems: donors.length,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/donors/:id - Obter doador específico
router.get('/:id', async (req, res) => {
  try {
    const donor = fakeData.donors.find(d => d.id === req.params.id);
    
    if (!donor) {
      return res.status(404).json({ error: 'Doador não encontrado' });
    }
    
    // Buscar doações relacionadas
    const donations = fakeData.donations.filter(d => d.donor_id === donor.id);
    const recentDonations = donations
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 10);
    
    // Adicionar informações das organizações nas doações
    const donationsWithOrgs = recentDonations.map(donation => {
      const organization = fakeData.organizations.find(o => o.id === donation.organization_id);
      return {
        ...donation,
        organization: organization ? {
          id: organization.id,
          name: organization.name,
          logo_url: organization.logo_url
        } : null
      };
    });
    
    res.json({
      ...donor,
      recent_donations: donationsWithOrgs,
      donations_count: donations.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/donors/wallet/:walletAddress - Buscar doador por wallet
router.get('/wallet/:walletAddress', async (req, res) => {
  try {
    const donor = fakeData.donors.find(d => d.wallet_address === req.params.walletAddress);
    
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
      avatar_url
    } = req.body;
    
    // Validações básicas
    if (!wallet_address || !name) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios: wallet_address, name' 
      });
    }
    
    // Verificar se wallet já existe
    const existingDonor = fakeData.donors.find(d => d.wallet_address === wallet_address);
    if (existingDonor) {
      return res.status(409).json({ error: 'Wallet address já cadastrado' });
    }
    
    const newDonor = {
      id: uuidv4(),
      wallet_address,
      name,
      email: email || '',
      phone: phone || '',
      avatar_url: avatar_url || '',
      total_donated_brl: 0,
      total_donated_dot: 0,
      donation_count: 0,
      created_at: new Date(),
      updated_at: new Date()
    };
    
    // Adicionar aos dados mockados
    fakeData.donors.push(newDonor);
    
    res.status(201).json({
      message: 'Doador criado com sucesso',
      donor: newDonor
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/donors/:id - Atualizar doador
router.put('/:id', async (req, res) => {
  try {
    const donorIndex = fakeData.donors.findIndex(d => d.id === req.params.id);
    
    if (donorIndex === -1) {
      return res.status(404).json({ error: 'Doador não encontrado' });
    }
    
    const updatedFields = { ...req.body, updated_at: new Date() };
    delete updatedFields.id;
    delete updatedFields.created_at;
    delete updatedFields.total_donated_brl;
    delete updatedFields.total_donated_dot;
    delete updatedFields.donation_count;
    
    fakeData.donors[donorIndex] = {
      ...fakeData.donors[donorIndex],
      ...updatedFields
    };
    
    res.json({
      message: 'Doador atualizado com sucesso',
      donor: fakeData.donors[donorIndex]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/donors/:id/donations - Histórico de doações do doador
router.get('/:id/donations', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const donor = fakeData.donors.find(d => d.id === req.params.id);
    if (!donor) {
      return res.status(404).json({ error: 'Doador não encontrado' });
    }
    
    const donations = fakeData.donations
      .filter(d => d.donor_id === donor.id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedDonations = donations.slice(startIndex, endIndex);
    
    // Adicionar informações da organização
    const donationsWithOrg = paginatedDonations.map(donation => {
      const organization = fakeData.organizations.find(o => o.id === donation.organization_id);
      return {
        ...donation,
        organization: organization ? {
          id: organization.id,
          name: organization.name,
          logo_url: organization.logo_url,
          category: organization.category
        } : null
      };
    });
    
    res.json({
      donations: donationsWithOrg,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(donations.length / limit),
        totalItems: donations.length,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/donors/:id/stats - Estatísticas do doador
router.get('/:id/stats', async (req, res) => {
  try {
    const donor = fakeData.donors.find(d => d.id === req.params.id);
    if (!donor) {
      return res.status(404).json({ error: 'Doador não encontrado' });
    }
    
    const donations = fakeData.donations.filter(d => d.donor_id === donor.id);
    
    // Estatísticas por categoria
    const categoryStats = {};
    donations.forEach(donation => {
      const org = fakeData.organizations.find(o => o.id === donation.organization_id);
      if (org) {
        if (!categoryStats[org.category]) {
          categoryStats[org.category] = {
            count: 0,
            total_brl: 0,
            total_dot: 0
          };
        }
        categoryStats[org.category].count++;
        categoryStats[org.category].total_brl += donation.amount_brl;
        categoryStats[org.category].total_dot += donation.amount_dot;
      }
    });
    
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
      monthlyStats[month].total_brl += donation.amount_brl;
      monthlyStats[month].total_dot += donation.amount_dot;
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