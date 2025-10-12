// Serviço para interação com smart contracts

const fs = require('fs');
const path = require('path');
const organizationsModel = require('../models/organizations.model');
const donationsModel = require('../models/donations.model');
const donorsModel = require('../models/donors.model');
const currencyService = require('./currency');
const { ApiPromise, WsProvider } = require('@polkadot/api');
const { ContractPromise } = require('@polkadot/api-contract');
const { Keyring } = require('@polkadot/keyring');
const { cryptoWaitReady } = require('@polkadot/util-crypto');

class ContractService {
  constructor() {
    this.isConnected = false;
    this.contractAddress = null;
    this.contract = null;
    this.api = null;
  }

  // Conecta com a blockchain Polkadot Paseo
  async connect() {
    const endpoint = process.env.PASEO_WS_ENDPOINT;
    const address = process.env.CONTRACT_ADDRESS;
    const abiRelative = process.env.CONTRACT_ABI_PATH;

    if (!endpoint) {
      console.error('PASEO_WS_ENDPOINT não definido no .env');
      return false;
    }
    if (!address) {
      console.error('CONTRACT_ADDRESS não definido no .env');
      return false;
    }
    if (!abiRelative) {
      console.error('CONTRACT_ABI_PATH não definido no .env');
      return false;
    }

    const wsProvider = new WsProvider(endpoint); // URL da rede
    try {
      this.api = await ApiPromise.create({ provider: wsProvider });
      this.contractAddress = address;

      // Carrega ABI do contrato: tenta relativo ao cwd (ex.: backend) e fallback para __dirname
      let abiPath = path.resolve(process.cwd(), abiRelative);
      if (!fs.existsSync(abiPath)) {
        abiPath = path.resolve(__dirname, abiRelative);
      }
      if (!fs.existsSync(abiPath)) {
        throw new Error(`Arquivo de ABI não encontrado em: ${abiRelative} (cwd: ${process.cwd()})`);
      }
      const abiJson = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
      this.contract = new ContractPromise(this.api, abiJson, this.contractAddress);

      this.isConnected = true;
      console.log('Conectado ao contrato:', this.contractAddress, 'na rede', endpoint);
      return true;
    } catch (error) {
      console.error('Erro ao conectar à rede Polkadot:', error);
      this.isConnected = false;
      this.contract = null;
      return false;
    }
  }

  // Registro real de organização via contrato Ink!
  async registerOrganization(walletAddress, name) {
    if (!this.isConnected || !this.api || !this.contract) {
      throw new Error('Contrato não conectado');
    }
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      throw new Error('Nome da organização inválido');
    }

    // Assinante do backend (necessário para enviar a tx). Em produção, ideal assinar no cliente.
    const seed = process.env.PASEO_SENDER_SEED; // ex.: //Alice ou uma seed sr25519
    if (!seed) {
      throw new Error('Seed do remetente não configurada. Defina PASEO_SENDER_SEED no .env');
    }

    await cryptoWaitReady();
    const keyring = new Keyring({ type: 'sr25519' });
    const signer = keyring.createFromUri(seed);

    if (walletAddress && typeof walletAddress === 'string') {
      // Opcional: alerta se a wallet passada não bate com a do assinante configurado
      if (walletAddress !== signer.address) {
        console.warn('Aviso: walletAddress fornecido difere do endereço do assinante configurado. Usando a conta do backend para assinar.');
      }
    }

    console.log(`Registrando organização no contrato: ${name}`);
    console.log(`Assinante: ${signer.address}`);

    // 1) Simula para obter o gas necessário
    const { gasRequired, storageDeposit, result, output } = await this.contract.query.register_organization(
      signer.address,
      { value: 0, gasLimit: -1 },
      name
    );

    if (result.isErr) {
      const err = result.asErr?.toString?.() || JSON.stringify(result.toHuman?.());
      throw new Error(`Falha na simulação da chamada: ${err}`);
    }

    // Alguns nodes retornam WeightV2 em gasRequired; podemos aplicar um multiplicador de segurança
    const gasLimit = gasRequired.muln ? gasRequired.muln(2) : gasRequired; // duplica como margem

    const storageDepositLimit = storageDeposit && storageDeposit.isCharge
      ? storageDeposit.asCharge
      : null;

    return await new Promise(async (resolve, reject) => {
      try {
        const tx = this.contract.tx.register_organization(
          { value: 0, gasLimit, storageDepositLimit },
          name
        );

        const unsub = await tx.signAndSend(signer, async (statusData) => {
          const { status, dispatchError, events } = statusData;

          if (dispatchError) {
            let message = dispatchError.toString();
            if (dispatchError.isModule) {
              const decoded = this.api.registry.findMetaError(dispatchError.asModule);
              message = `${decoded.section}.${decoded.name}: ${decoded.docs?.join(' ')}`;
            }
            unsub && unsub();
            return reject(new Error(`Erro na execução da transação: ${message}`));
          }

          if (status.isInBlock || status.isFinalized) {
            const blockHash = status.isInBlock ? status.asInBlock : status.asFinalized;
            let blockNumber = null;
            try {
              const header = await this.api.rpc.chain.getHeader(blockHash);
              blockNumber = header.number.toNumber();
            } catch (_) { /* ignora erro ao obter número do bloco */ }

            const txHash = tx.hash.toHex();

            // Procura evento de registro (opcional)
            const hasRegisteredEvent = Array.isArray(events) && events.some(({ event }) => {
              const section = event?.section || '';
              const method = event?.method || '';
              return section.toLowerCase().includes('contracts') || method === 'OrganizationRegistered';
            });

            unsub && unsub();
            return resolve({
              success: true,
              transactionHash: txHash,
              blockHash: blockHash.toHex ? blockHash.toHex() : String(blockHash),
              blockNumber: blockNumber,
              gasEstimated: gasLimit?.toString?.() || String(gasLimit),
              registeredEvent: hasRegisteredEvent
            });
          }
        });
      } catch (e) {
        return reject(e);
      }
    });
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