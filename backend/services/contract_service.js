// Serviço para interação com smart contracts (mockado até o contrato estar pronto)

const fakeData = require('../fake_data');
const currencyService = require('./currency');

class ContractService {
  constructor() {
    this.isConnected = false;
    this.contractAddress = null;
  }

  // Simula conexão com a blockchain
  async connect() {
    // Mockado - no futuro será substituído pela conexão real com Polkadot
    console.log('Conectando à rede Polkadot Paseo...');
    
    setTimeout(() => {
      this.isConnected = true;
      this.contractAddress = '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty';
      console.log('Conectado ao contrato:', this.contractAddress);
    }, 1000);

    return true;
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

    const txHash = `0x${Math.random().toString(16).substr(2, 40)}`;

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

    // Mockado - busca do fake_data
    const org = fakeData.organizations.find(o => o.wallet_address === organizationAddress);
    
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

    // Mockado
    const org = fakeData.organizations.find(o => o.wallet_address === organizationAddress);
    return !!org;
  }

  // Lista todas organizações registradas
  async listRegisteredOrganizations() {
    if (!this.isConnected) {
      throw new Error('Contrato não conectado');
    }

    // Mockado
    return fakeData.organizations.map(org => ({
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

    // Mockado
    const org = fakeData.organizations.find(o => o.wallet_address === organizationAddress);
    if (!org) return [];

    const donations = fakeData.donations
      .filter(d => d.organization_id === org.id)
      .slice(0, limit);

    return donations.map(donation => ({
      from: fakeData.donors.find(d => d.id === donation.donor_id)?.wallet_address,
      amount: donation.amount_dot,
      timestamp: donation.created_at.getTime(),
      transactionHash: donation.transaction_hash
    }));
  }

  // Desconecta do contrato
  async disconnect() {
    this.isConnected = false;
    this.contractAddress = null;
    console.log('Desconectado do contrato');
  }
}

module.exports = new ContractService();