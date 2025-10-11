// Rotas para CRUD de organizações

const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const fakeData = require('../fake_data');
const contractService = require('../services/contract_service');
const currencyService = require('../services/currency');

// GET /api/organizations - Listar todas organizações
router.get('/', async (req, res) => {
  try {
    const { category, status, search, page = 1, limit = 10 } = req.query;
    
    let organizations = [...fakeData.organizations];
    
    // Filtros
    if (category) {
      organizations = organizations.filter(org => org.category === category);
    }
    
    if (status) {
      organizations = organizations.filter(org => org.status === status);
    }
    
    if (search) {
      const searchLower = search.toLowerCase();
      organizations = organizations.filter(org => 
        org.name.toLowerCase().includes(searchLower) ||
        org.description.toLowerCase().includes(searchLower)
      );
    }
    
    // Paginação
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedOrgs = organizations.slice(startIndex, endIndex);
    
    res.json({
      organizations: paginatedOrgs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(organizations.length / limit),
        totalItems: organizations.length,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/organizations/:id - Obter organização específica
router.get('/:id', async (req, res) => {
  try {
    const organization = fakeData.organizations.find(org => org.id === req.params.id);
    
    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }
    
    // Buscar doações relacionadas
    const donations = fakeData.donations.filter(d => d.organization_id === organization.id);
    const withdrawals = fakeData.withdrawals.filter(w => w.organization_id === organization.id);
    
    res.json({
      ...organization,
      donations: donations.length,
      withdrawals: withdrawals.length,
      recent_donations: donations.slice(0, 5)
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
      logo_url
    } = req.body;
    
    // Validações básicas
    if (!wallet_address || !name || !email) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios: wallet_address, name, email' 
      });
    }
    
    // Verificar se wallet já existe
    const existingOrg = fakeData.organizations.find(org => org.wallet_address === wallet_address);
    if (existingOrg) {
      return res.status(409).json({ error: 'Wallet address já cadastrado' });
    }
    
    // Registrar no contrato (mockado)
    const contractResult = await contractService.registerOrganization(wallet_address, name);
    
    const newOrganization = {
      id: uuidv4(),
      wallet_address,
      name,
      description: description || '',
      category: category || 'outros',
      website: website || '',
      email,
      phone: phone || '',
      logo_url: logo_url || '',
      status: 'active',
      balance_brl: 0,
      balance_dot: 0,
      total_received_brl: 0,
      total_received_dot: 0,
      created_at: new Date(),
      updated_at: new Date()
    };
    
    // Adicionar aos dados mockados
    fakeData.organizations.push(newOrganization);
    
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
    const organizationIndex = fakeData.organizations.findIndex(org => org.id === req.params.id);
    
    if (organizationIndex === -1) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }
    
    const updatedFields = { ...req.body, updated_at: new Date() };
    delete updatedFields.id;
    delete updatedFields.created_at;
    delete updatedFields.balance_brl;
    delete updatedFields.balance_dot;
    
    fakeData.organizations[organizationIndex] = {
      ...fakeData.organizations[organizationIndex],
      ...updatedFields
    };
    
    res.json({
      message: 'Organização atualizada com sucesso',
      organization: fakeData.organizations[organizationIndex]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/organizations/:id - Desativar organização
router.delete('/:id', async (req, res) => {
  try {
    const organizationIndex = fakeData.organizations.findIndex(org => org.id === req.params.id);
    
    if (organizationIndex === -1) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }
    
    // Não remove fisicamente, apenas desativa
    fakeData.organizations[organizationIndex].status = 'inactive';
    fakeData.organizations[organizationIndex].updated_at = new Date();
    
    res.json({
      message: 'Organização desativada com sucesso',
      organization: fakeData.organizations[organizationIndex]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/organizations/:id/balance - Obter saldo da organização
router.get('/:id/balance', async (req, res) => {
  try {
    const organization = fakeData.organizations.find(org => org.id === req.params.id);
    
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
    
    const organization = fakeData.organizations.find(org => org.id === req.params.id);
    if (!organization) {
      return res.status(404).json({ error: 'Organização não encontrada' });
    }
    
    const donations = fakeData.donations
      .filter(d => d.organization_id === organization.id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedDonations = donations.slice(startIndex, endIndex);
    
    // Adicionar informações do doador
    const donationsWithDonor = paginatedDonations.map(donation => {
      const donor = fakeData.donors.find(d => d.id === donation.donor_id);
      return {
        ...donation,
        donor: donor ? {
          id: donor.id,
          name: donation.anonymous ? 'Anônimo' : donor.name,
          avatar_url: donation.anonymous ? null : donor.avatar_url
        } : null
      };
    });
    
    res.json({
      donations: donationsWithDonor,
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

// GET /api/organizations/categories - Listar categorias disponíveis
router.get('/meta/categories', (req, res) => {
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