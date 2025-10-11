// Rotas para gerenciamento de doações

const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const fakeData = require('../fake_data');
const contractService = require('../services/contract_service');
const currencyService = require('../services/currency');

// GET /api/donations - Listar todas doações
router.get('/', async (req, res) => {
  try {
    const { 
      organization_id, 
      donor_id, 
      status = 'confirmed', 
      currency,
      page = 1, 
      limit = 20,
      orderBy = 'created_at'
    } = req.query;
    
    let donations = [...fakeData.donations];
    
    // Filtros
    if (organization_id) {
      donations = donations.filter(d => d.organization_id === organization_id);
    }
    
    if (donor_id) {
      donations = donations.filter(d => d.donor_id === donor_id);
    }
    
    if (status) {
      donations = donations.filter(d => d.status === status);
    }
    
    if (currency) {
      donations = donations.filter(d => d.currency === currency.toUpperCase());
    }
    
    // Ordenação
    donations.sort((a, b) => {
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
    const paginatedDonations = donations.slice(startIndex, endIndex);
    
    // Adicionar informações do doador e organização
    const donationsWithDetails = paginatedDonations.map(donation => {
      const donor = fakeData.donors.find(d => d.id === donation.donor_id);
      const organization = fakeData.organizations.find(o => o.id === donation.organization_id);
      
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
    });
    
    res.json({
      donations: donationsWithDetails,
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

// GET /api/donations/:id - Obter doação específica
router.get('/:id', async (req, res) => {
  try {
    const donation = fakeData.donations.find(d => d.id === req.params.id);
    
    if (!donation) {
      return res.status(404).json({ error: 'Doação não encontrada' });
    }
    
    // Adicionar informações completas
    const donor = fakeData.donors.find(d => d.id === donation.donor_id);
    const organization = fakeData.organizations.find(o => o.id === donation.organization_id);
    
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
    const donor = fakeData.donors.find(d => d.wallet_address === donor_wallet_address);
    const organization = fakeData.organizations.find(o => o.wallet_address === organization_wallet_address);
    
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
    
    // Processar no contrato (mockado)
    const contractResult = await contractService.processDonation(
      donor_wallet_address,
      organization_wallet_address,
      currency === 'DOT' ? amount : amountDot,
      'DOT'
    );
    
    // Criar registro da doação
    const newDonation = {
      id: uuidv4(),
      donor_id: donor?.id || null,
      organization_id: organization.id,
      amount: amount,
      currency: currency.toUpperCase(),
      amount_brl: amountBrl,
      amount_dot: amountDot,
      message: message,
      anonymous: anonymous,
      status: 'confirmed',
      transaction_hash: contractResult.transactionHash,
      created_at: new Date(),
      updated_at: new Date()
    };
    
    // Adicionar aos dados mockados
    fakeData.donations.push(newDonation);
    
    // Atualizar saldo da organização
    const orgIndex = fakeData.organizations.findIndex(o => o.id === organization.id);
    if (orgIndex !== -1) {
      fakeData.organizations[orgIndex].balance_brl += amountBrl;
      fakeData.organizations[orgIndex].balance_dot += amountDot;
      fakeData.organizations[orgIndex].total_received_brl += amountBrl;
      fakeData.organizations[orgIndex].total_received_dot += amountDot;
      fakeData.organizations[orgIndex].updated_at = new Date();
    }
    
    // Atualizar estatísticas do doador (se existir)
    if (donor) {
      const donorIndex = fakeData.donors.findIndex(d => d.id === donor.id);
      if (donorIndex !== -1) {
        fakeData.donors[donorIndex].total_donated_brl += amountBrl;
        fakeData.donors[donorIndex].total_donated_dot += amountDot;
        fakeData.donors[donorIndex].donation_count += 1;
        fakeData.donors[donorIndex].updated_at = new Date();
      }
    }
    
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
      case '1y':
        dateFilter = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        dateFilter = null;
    }
    
    let filteredDonations = fakeData.donations;
    if (dateFilter) {
      filteredDonations = fakeData.donations.filter(d => new Date(d.created_at) >= dateFilter);
    }
    
    // Estatísticas básicas
    const totalDonations = filteredDonations.length;
    const totalBrl = filteredDonations.reduce((sum, d) => sum + d.amount_brl, 0);
    const totalDot = filteredDonations.reduce((sum, d) => sum + d.amount_dot, 0);
    const averageBrl = totalDonations > 0 ? totalBrl / totalDonations : 0;
    
    // Top organizações
    const orgDonations = {};
    filteredDonations.forEach(d => {
      if (!orgDonations[d.organization_id]) {
        orgDonations[d.organization_id] = { count: 0, total_brl: 0 };
      }
      orgDonations[d.organization_id].count++;
      orgDonations[d.organization_id].total_brl += d.amount_brl;
    });
    
    const topOrganizations = Object.entries(orgDonations)
      .sort(([,a], [,b]) => b.total_brl - a.total_brl)
      .slice(0, 5)
      .map(([orgId, stats]) => {
        const org = fakeData.organizations.find(o => o.id === orgId);
        return {
          organization: org ? { id: org.id, name: org.name, logo_url: org.logo_url } : null,
          ...stats
        };
      });
    
    // Doações por dia (últimos 30 dias)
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
        dailyDonations[date].total_brl += d.amount_brl;
      }
    });
    
    res.json({
      period,
      summary: {
        total_donations: totalDonations,
        total_amount_brl: totalBrl,
        total_amount_dot: totalDot,
        average_donation_brl: averageBrl,
        unique_donors: new Set(filteredDonations.map(d => d.donor_id).filter(Boolean)).size,
        unique_organizations: new Set(filteredDonations.map(d => d.organization_id)).size
      },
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