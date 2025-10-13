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
    this.chainDecimals = 12; // default Substrate decimals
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

      // guarda decimals/tokens para conversões
      const decs = this.api.registry.chainDecimals;
      if (Array.isArray(decs) && decs.length > 0) {
        this.chainDecimals = decs[0];
      }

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

  // Converte valor em DOT (string|number) para planck (u128) BigInt
  amountToPlanck(amount) {
    const decimals = Number(this.chainDecimals || 12);
    const [intPart, fracPartRaw = ''] = String(amount).split('.');
    const fracPart = (fracPartRaw + '0'.repeat(decimals)).slice(0, decimals);
    const str = `${intPart}${fracPart}`.replace(/^0+/, '') || '0';
    return BigInt(str);
  }

  // Converte planck (u128) BigInt para string em DOT com casas decimais da chain
  planckToDecimalString(planckBigInt) {
    const decimals = Number(this.chainDecimals || 12);
    const s = planckBigInt.toString();
    if (s.length <= decimals) {
      return `0.${'0'.repeat(decimals - s.length)}${s}`.replace(/\.0+$/, '.0');
    }
    const intPart = s.slice(0, s.length - decimals);
    const fracPart = s.slice(s.length - decimals).replace(/0+$/, '');
    return fracPart ? `${intPart}.${fracPart}` : intPart;
  }

  // Utilitário para extrair ou lançar erro de resultado de chamada de contrato
  ensureOkResult(result, context = 'contract call') {
    if (result?.isOk) return;
    if (result?.isErr) {
      const err = result.asErr?.toString?.() || JSON.stringify(result.toHuman?.());
      throw new Error(`${context} falhou: ${err}`);
    }
    // fallback
    throw new Error(`${context} retornou estado inesperado`);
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
      // Para este contrato, apenas a própria conta pode se registrar (caller == organização)
      if (walletAddress !== signer.address) {
        throw new Error(
          'Para registrar a organização on-chain, a transação deve ser assinada pela própria conta da organização. ' +
          'Use a assinatura no frontend com a conta correta (extensão Polkadot) ou envie transaction_hash no corpo.'
        );
      }
    }

    console.log(`Registrando organização no contrato: ${name}`);
    console.log(`Assinante: ${signer.address}`);

    // 1) Simula para obter o gas necessário
    const registerQuery = this.contract.query.registerOrganization || this.contract.query.register_organization;
    if (typeof registerQuery !== 'function') {
      throw new Error('Método registerOrganization não encontrado no contrato (verifique ABI)');
    }

    const { gasRequired, storageDeposit, result /*, output */ } = await registerQuery(
      signer.address,
      { value: 0, gasLimit: -1 },
      name
    );

    this.ensureOkResult(result, 'Simulação register_organization');

    // Alguns nodes retornam WeightV2 em gasRequired; podemos aplicar um multiplicador de segurança
    const gasLimit = gasRequired.muln ? gasRequired.muln(2) : gasRequired; // duplica como margem

    const storageDepositLimit = storageDeposit && storageDeposit.isCharge
      ? storageDeposit.asCharge
      : null;

    return await new Promise(async (resolve, reject) => {
      try {
        const registerTx = this.contract.tx.registerOrganization || this.contract.tx.register_organization;
        if (typeof registerTx !== 'function') {
          throw new Error('Método tx.registerOrganization não encontrado no contrato (verifique ABI)');
        }
        const tx = registerTx({ value: 0, gasLimit, storageDepositLimit }, name);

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
    if (!this.isConnected || !this.api || !this.contract) {
      throw new Error('Contrato não conectado');
    }

    console.log(`Processando doação on-chain de ${amount} ${currency}`);
    console.log(`De (request): ${fromAddress} Para: ${toAddress}`);

    // Converte para DOT se necessário (contrato espera Balance do token nativo)
    let amountInDot = amount;
    if (currency === 'BRL') {
      amountInDot = await currencyService.convertCurrency(amount, 'BRL', 'DOT');
    }

    // Assinatura com a conta backend (observação: doador real deveria assinar no cliente)
    const seed = process.env.PASEO_SENDER_SEED;
    if (!seed) throw new Error('Seed do remetente não configurada. Defina PASEO_SENDER_SEED no .env');
    await cryptoWaitReady();
    const keyring = new Keyring({ type: 'sr25519' });
    const signer = keyring.createFromUri(seed);
    if (fromAddress && fromAddress !== signer.address) {
      console.warn('Aviso: doador fornecido difere do assinante do backend. A transação será assinada pelo backend.');
    }

    // Estima gás via query (mensagem opcional None)
    const value = this.amountToPlanck(amountInDot);
    const optNone = null; // Option<String>::None

    const { gasRequired, storageDeposit, result /*, output */ } = await this.contract.query.donate(
      signer.address,
      { value, gasLimit: -1 },
      toAddress,
      optNone
    );

    this.ensureOkResult(result, 'Simulação donate');

    const gasLimit = gasRequired.muln ? gasRequired.muln(2) : gasRequired; // margem
    const storageDepositLimit = storageDeposit && storageDeposit.isCharge ? storageDeposit.asCharge : null;

    return await new Promise(async (resolve, reject) => {
      try {
        const tx = this.contract.tx.donate({ value, gasLimit, storageDepositLimit }, toAddress, optNone);
        const unsub = await tx.signAndSend(signer, async (statusData) => {
          const { status, dispatchError, events } = statusData;

          if (dispatchError) {
            let message = dispatchError.toString();
            if (dispatchError.isModule) {
              const decoded = this.api.registry.findMetaError(dispatchError.asModule);
              message = `${decoded.section}.${decoded.name}: ${decoded.docs?.join(' ')}`;
            }
            unsub && unsub();
            return reject(new Error(`Erro na execução da transação donate: ${message}`));
          }

          if (status.isInBlock || status.isFinalized) {
            const blockHash = status.isInBlock ? status.asInBlock : status.asFinalized;
            let blockNumber = null;
            try {
              const header = await this.api.rpc.chain.getHeader(blockHash);
              blockNumber = header.number.toNumber();
            } catch (_) {}

            const txHash = tx.hash.toHex();

            unsub && unsub();
            return resolve({
              success: true,
              transactionHash: txHash,
              blockHash: blockHash.toHex ? blockHash.toHex() : String(blockHash),
              blockNumber: blockNumber,
              gasEstimated: gasLimit?.toString?.() || String(gasLimit),
              amountInDot
            });
          }
        });
      } catch (e) {
        return reject(e);
      }
    });
  }

  // Simula saque do contrato
  async processWithdrawal(organizationAddress, amount, currency) {
    if (!this.isConnected || !this.api || !this.contract) {
      throw new Error('Contrato não conectado');
    }

    console.log(`Processando saque on-chain de ${amount} ${currency}`);
    console.log(`Organização (request): ${organizationAddress}`);

    // Converte para DOT se necessário
    let amountInDot = amount;
    if (currency === 'BRL') {
      amountInDot = await currencyService.convertCurrency(amount, 'BRL', 'DOT');
    }

    const seed = process.env.PASEO_SENDER_SEED;
    if (!seed) throw new Error('Seed do remetente não configurada. Defina PASEO_SENDER_SEED no .env');
    await cryptoWaitReady();
    const keyring = new Keyring({ type: 'sr25519' });
    const signer = keyring.createFromUri(seed);
    if (organizationAddress && organizationAddress !== signer.address) {
      console.warn('Aviso: organização fornecida difere do assinante do backend. O saque usará a conta do backend.');
    }

    const amountPlanck = this.amountToPlanck(amountInDot);

    const { gasRequired, storageDeposit, result /*, output */ } = await this.contract.query.withdraw(
      signer.address,
      { value: 0, gasLimit: -1 },
      amountPlanck
    );
    this.ensureOkResult(result, 'Simulação withdraw');

    const gasLimit = gasRequired.muln ? gasRequired.muln(2) : gasRequired;
    const storageDepositLimit = storageDeposit && storageDeposit.isCharge ? storageDeposit.asCharge : null;

    return await new Promise(async (resolve, reject) => {
      try {
        const tx = this.contract.tx.withdraw({ value: 0, gasLimit, storageDepositLimit }, amountPlanck);
        const unsub = await tx.signAndSend(signer, async (statusData) => {
          const { status, dispatchError } = statusData;
          if (dispatchError) {
            let message = dispatchError.toString();
            if (dispatchError.isModule) {
              const decoded = this.api.registry.findMetaError(dispatchError.asModule);
              message = `${decoded.section}.${decoded.name}: ${decoded.docs?.join(' ')}`;
            }
            unsub && unsub();
            return reject(new Error(`Erro na execução da transação withdraw: ${message}`));
          }

          if (status.isInBlock || status.isFinalized) {
            const blockHash = status.isInBlock ? status.asInBlock : status.asFinalized;
            let blockNumber = null;
            try {
              const header = await this.api.rpc.chain.getHeader(blockHash);
              blockNumber = header.number.toNumber();
            } catch (_) {}
            const txHash = tx.hash.toHex();
            unsub && unsub();
            return resolve({
              success: true,
              transactionHash: txHash,
              blockHash: blockHash.toHex ? blockHash.toHex() : String(blockHash),
              blockNumber,
              gasEstimated: gasLimit?.toString?.() || String(gasLimit),
              amountInDot
            });
          }
        });
      } catch (e) {
        return reject(e);
      }
    });
  }

  // Consulta saldo da organização no contrato
  async getOrganizationBalance(organizationAddress) {
    if (!this.isConnected || !this.api || !this.contract) {
      throw new Error('Contrato não conectado');
    }

    // Usa o signer do backend para executar query
    const seed = process.env.PASEO_SENDER_SEED;
    if (!seed) throw new Error('Seed do remetente não configurada. Defina PASEO_SENDER_SEED no .env');
    await cryptoWaitReady();
    const keyring = new Keyring({ type: 'sr25519' });
    const signer = keyring.createFromUri(seed);

    const getBalanceQuery = this.contract.query.getBalance || this.contract.query.get_balance;
    if (typeof getBalanceQuery !== 'function') {
      throw new Error('Método getBalance não encontrado no contrato (verifique ABI)');
    }
    const { result, output } = await getBalanceQuery(signer.address, { value: 0, gasLimit: -1 }, organizationAddress);
    this.ensureOkResult(result, 'Query get_balance');

    // output é Result<Balance, _> conforme ABI; extraímos número
    const out = output?.toJSON?.();
    // Estrutura: { ok: <balance string> } ou similar dependendo do codec
    let balancePlanck = 0n;
    if (out && typeof out === 'object' && 'ok' in out) {
      const val = out.ok;
      balancePlanck = BigInt(val);
    } else {
      // fallback: tenta toString
      balancePlanck = BigInt(output?.toString?.() || '0');
    }

    return {
      balanceDot: parseFloat(this.planckToDecimalString(balancePlanck)),
      balanceBrl: await currencyService.convertCurrency(parseFloat(this.planckToDecimalString(balancePlanck)), 'DOT', 'BRL')
    };
  }

  // Verifica se organização está registrada no contrato
  async isOrganizationRegistered(organizationAddress) {
    if (!this.isConnected || !this.api || !this.contract) {
      throw new Error('Contrato não conectado');
    }

    const seed = process.env.PASEO_SENDER_SEED;
    if (!seed) throw new Error('Seed do remetente não configurada. Defina PASEO_SENDER_SEED no .env');
    await cryptoWaitReady();
    const keyring = new Keyring({ type: 'sr25519' });
    const signer = keyring.createFromUri(seed);

    const isRegisteredQuery = this.contract.query.isOrganizationRegistered || this.contract.query.is_organization_registered;
    if (typeof isRegisteredQuery !== 'function') {
      throw new Error('Método isOrganizationRegistered não encontrado no contrato (verifique ABI)');
    }
    const { result, output } = await isRegisteredQuery(signer.address, { value: 0, gasLimit: -1 }, organizationAddress);
    this.ensureOkResult(result, 'Query is_organization_registered');

    const out = output?.toJSON?.();
    if (out && typeof out === 'object' && 'ok' in out) {
      return Boolean(out.ok);
    }
    return Boolean(output?.toHuman?.());
  }

  // Lista todas organizações registradas
  async listRegisteredOrganizations() {
    if (!this.isConnected || !this.api || !this.contract) {
      throw new Error('Contrato não conectado');
    }

    const seed = process.env.PASEO_SENDER_SEED;
    if (!seed) throw new Error('Seed do remetente não configurada. Defina PASEO_SENDER_SEED no .env');
    await cryptoWaitReady();
    const keyring = new Keyring({ type: 'sr25519' });
    const signer = keyring.createFromUri(seed);

    // Preferimos listar aprovadas
    const listApprovedQuery = this.contract.query.listApprovedOrganizations || this.contract.query.list_approved_organizations;
    if (typeof listApprovedQuery !== 'function') {
      throw new Error('Método listApprovedOrganizations não encontrado no contrato (verifique ABI)');
    }
    const { result, output } = await listApprovedQuery(signer.address, { value: 0, gasLimit: -1 });
    this.ensureOkResult(result, 'Query list_approved_organizations');

    const out = output?.toHuman?.();
    let addresses = [];
    if (out && out.Ok) {
      addresses = out.Ok; // geralmente já em formato SS58
    }

    // Opcionalmente enriquece com dados do banco se existir
    const enriched = await Promise.all(addresses.map(async (addr) => {
      const org = await organizationsModel.findByWallet(addr).catch(() => null);
      return {
        address: addr,
        name: org?.name || null,
        registeredAt: org?.created_at || null
      };
    }));

    return enriched;
  }

  // Obtém histórico de doações do contrato
  async getDonationHistory(organizationAddress, limit = 50) {
    if (!this.isConnected || !this.api || !this.contract) {
      throw new Error('Contrato não conectado');
    }

    const seed = process.env.PASEO_SENDER_SEED;
    if (!seed) throw new Error('Seed do remetente não configurada. Defina PASEO_SENDER_SEED no .env');
    await cryptoWaitReady();
    const keyring = new Keyring({ type: 'sr25519' });
    const signer = keyring.createFromUri(seed);

    const getDonationHistoryQuery = this.contract.query.getDonationHistory || this.contract.query.get_donation_history;
    if (typeof getDonationHistoryQuery !== 'function') {
      throw new Error('Método getDonationHistory não encontrado no contrato (verifique ABI)');
    }
    const { result, output } = await getDonationHistoryQuery(
      signer.address,
      { value: 0, gasLimit: -1 },
      organizationAddress
    );
    this.ensureOkResult(result, 'Query get_donation_history');

    const out = output?.toHuman?.();
    let items = [];
    if (out && out.Ok) {
      const opt = out.Ok; // Option
      if (opt && opt.Some) {
        items = opt.Some; // vetor de DonationData em formato human
      }
    }

    // Normaliza para o formato esperado pelo frontend
    const donationHistory = items.slice(-limit).map((d) => ({
      from: d.from,
      amount: parseFloat(this.planckToDecimalString(BigInt((d.amount || '0').replace(/,/g, '')))),
      timestamp: Number(d.timestamp) || Date.now(),
      transactionHash: null
    }));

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