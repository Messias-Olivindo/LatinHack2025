// Serviço para interação com smart contracts

const organizationsModel = require('../models/organizations.model');
const donationsModel = require('../models/donations.model');
const donorsModel = require('../models/donors.model');
const currencyService = require('./currency');
const { ApiPromise, WsProvider } = require('@polkadot/api');

class ContractService {
  constructor() {
    this.isConnected = false;
    this.contractAddress = null;
  }

  // Conecta com a blockchain Polkadot Paseo
  async connect() {
    const wsProvider = new WsProvider(process.env.PASEO_WS_ENDPOINT); // URL da rede
    try {
      this.api = await ApiPromise.create({ provider: wsProvider });
      this.isConnected = true;
      // O endereço do contrato deve ser configurado conforme o deployment real
      this.contractAddress = process.env.CONTRACT_ADDRESS;
      console.log('Conectado ao contrato:', this.contractAddress, 'na rede', process.env.PASEO_WS_ENDPOINT);
      return true;
    } catch (error) {
      console.error('Erro ao conectar à rede Polkadot:', error);
      this.isConnected = false;
      return false;
    }
  }

  // Simula registro de organização no contrato
  async registerOrganization(walletAddress, name) {
    if (!this.isConnected) {
      throw new Error('Contrato não conectado');
    }

    // Mockado - simula transação na blockchain
    const txHash = `0x${Math.random().toString(16).substr(2, 40)}`;
    
    console.log(`Registrando organização: ${name}`);
    console.log(`Wallet: ${walletAddress}`);
    console.log(`TX Hash: ${txHash}`);

    // Simula delay da transação
    await new Promise(resolve => setTimeout(resolve, 2000));

    return {
      success: true,
      transactionHash: txHash,
      blockNumber: Math.floor(Math.random() * 1000000),
      gasUsed: '125000'
    };
  }

  // Simula doação no contrato
  async processDonation(fromAddress, toAddress, amount, currency) {
    if (!this.isConnected) {
      throw new Error('Contrato não conectado');
    }

    console.log(`Processando doação de ${amount} ${currency}`);
    console.log(`De: ${fromAddress} Para: ${toAddress}`);

    // Converte para DOT se necessário (o contrato trabalha em DOT)
    let amountInDot = amount;
    if (currency === 'BRL') {
      amountInDot = await currencyService.convertCurrency(amount, 'BRL', 'DOT');
    }

    const txHash = `0x${Math.random().toString(16).substr(2, 40)}`;

    // Simula delay da transação
    await new Promise(resolve => setTimeout(resolve, 3000));

    return {
      success: true,
      transactionHash: txHash,
      blockNumber: Math.floor(Math.random() * 1000000),
      gasUsed: '85000',
      amountInDot: amountInDot
    };
  }

  // Simula saque do contrato
  async processWithdrawal(organizationAddress, amount, currency) {
    if (!this.isConnected) {
      throw new Error('Contrato não conectado');
    }

    console.log(`Processando saque de ${amount} ${currency}`);
    console.log(`Organização: ${organizationAddress}`);

    // Converte para DOT se necessário
    let amountInDot = amount;
    if (currency === 'BRL') {
      amountInDot = await currencyService.convertCurrency(amount, 'BRL', 'DOT');
    }

    const txHash = `0x${Math.random().toString(16).slice(2, 42)}`;

    // Simula delay da transação
    await new Promise(resolve => setTimeout(resolve, 4000));

    return {
      success: true,
      transactionHash: txHash,
      blockNumber: Math.floor(Math.random() * 1000000),
      gasUsed: '95000',
      amountInDot: amountInDot
    };
  }

  // Consulta saldo da organização no contrato
  async getOrganizationBalance(organizationAddress) {
    if (!this.isConnected) {
      throw new Error('Contrato não conectado');
    }

    // Buscar organização do banco de dados
    const org = await organizationsModel.findByWallet(organizationAddress);

    if (!org) {
      return {
        balanceDot: 0,
        balanceBrl: 0
      };
    }

    return {
      balanceDot: org.balance_dot,
      balanceBrl: org.balance_brl
    };
  }

  // Verifica se organização está registrada no contrato
  async isOrganizationRegistered(organizationAddress) {
    if (!this.isConnected) {
      throw new Error('Contrato não conectado');
    }

    // Buscar organização do banco de dados
    const org = await organizationsModel.findByWallet(organizationAddress);
    return !!org;
  }

  // Lista todas organizações registradas
  async listRegisteredOrganizations() {
    if (!this.isConnected) {
      throw new Error('Contrato não conectado');
    }

    // Buscar organizações do banco de dados
    const result = await organizationsModel.findAll({ status: 'active', limit: 1000 });

    return result.organizations.map(org => ({
      address: org.wallet_address,
      name: org.name,
      registeredAt: org.created_at
    }));
  }

  // Obtém histórico de doações do contrato
  async getDonationHistory(organizationAddress, limit = 50) {
    if (!this.isConnected) {
      throw new Error('Contrato não conectado');
    }

    // Buscar organização do banco de dados
    const org = await organizationsModel.findByWallet(organizationAddress);
    if (!org) return [];

    // Buscar doações da organização
    const result = await donationsModel.findByOrganization(org.id, 1, limit);
    const donations = result.donations;

    // Mapear doações com informações dos doadores
    const donationHistory = await Promise.all(
      donations.map(async (donation) => {
        let donorWallet = null;

        if (donation.donor_id) {
          const donor = await donorsModel.findById(donation.donor_id);
          donorWallet = donor?.wallet_address;
        }

        return {
          from: donorWallet,
          amount: donation.amount_dot,
          timestamp: new Date(donation.created_at).getTime(),
          transactionHash: donation.transaction_hash
        };
      })
    );

    return donationHistory;
  }

  // Desconecta do contrato
  async disconnect() {
    this.isConnected = false;
    this.contractAddress = null;
    console.log('Desconectado do contrato');
  }
}

module.exports = new ContractService();