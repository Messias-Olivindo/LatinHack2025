const express = require('express');
const router = express.Router();
const contractService = require('../services/contract_service');

// GET /api/chain/status - Informações sobre a rede e o contrato configurado
router.get('/status', async (req, res) => {
  try {
    if (!contractService.isConnected) {
      const ok = await contractService.connect();
      if (!ok) {
        return res.status(503).json({ error: 'Não foi possível conectar à rede' });
      }
    }

    const api = contractService.api;
    const [chain, nodeName, nodeVersion] = await Promise.all([
      api.rpc.system.chain(),
      api.rpc.system.name(),
      api.rpc.system.version(),
    ]);

    let contractInfo = null;
    try {
      const info = await api.query.contracts?.contractInfoOf?.(contractService.contractAddress);
      contractInfo = info?.toHuman?.() || info?.toString?.() || null;
    } catch (e) {
      contractInfo = { error: e?.message || String(e) };
    }

    res.json({
      chain: chain.toString(),
      nodeName: nodeName.toString(),
      nodeVersion: nodeVersion.toString(),
      decimals: api.registry.chainDecimals,
      tokens: api.registry.chainTokens,
      contractAddress: contractService.contractAddress,
      contractInfo,
      connected: contractService.isConnected,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/chain/registered/:address - Diagnóstico do formato retornado por is_organization_registered
router.get('/registered/:address', async (req, res) => {
  try {
    if (!contractService.isConnected) {
      const ok = await contractService.connect();
      if (!ok) {
        return res.status(503).json({ error: 'Não foi possível conectar à rede' });
      }
    }

    const api = contractService.api;
    const contract = contractService.contract;
    const address = req.params.address;
    const callers = [address, contractService.contractAddress];

    const q = contract.query.isOrganizationRegistered || contract.query.is_organization_registered;
    if (typeof q !== 'function') {
      return res.status(400).json({ error: 'Método is_organization_registered não encontrado no ABI' });
    }

    const results = [];
    const buildWeightV2 = (ref, proof) => {
      try { return contractService.api.registry.createType('WeightV2', { refTime: ref, proofSize: proof }); } catch { return -1; }
    };
    const gasAttempts = [
      buildWeightV2('1000000000000000', '16777216'),
      buildWeightV2('2000000000000000', '33554432'),
      -1,
    ];
    for (const caller of callers) {
      try {
        let chosen = null;
        for (const gas of gasAttempts) {
          try {
            const res = await q(caller, { value: 0, gasLimit: gas }, address);
            if (res?.result?.isOk) { chosen = res; break; }
            chosen = res; // guarda último
          } catch (e) {
            chosen = { error: e?.message || String(e) };
          }
        }
        const { result, output } = chosen || {};
        const item = {
          caller,
          result: {
            isOk: !!result?.isOk,
            isErr: !!result?.isErr,
            toString: result?.toString?.(),
            human: result?.toHuman?.(),
          },
          output: {
            json: output?.toJSON?.(),
            human: output?.toHuman?.(),
            text: output?.toString?.()
          }
        };
        results.push(item);
      } catch (e) {
        results.push({ caller, error: e?.message || String(e) });
      }
    }

    // Fallback extra: get_organization_data
    let orgData = null;
    try {
      const qData = contract.query.getOrganizationData || contract.query.get_organization_data;
      if (typeof qData === 'function') {
        let chosen = null;
        for (const gas of gasAttempts) {
          try {
            const res = await qData(address, { value: 0, gasLimit: gas }, address);
            if (res?.result?.isOk) { chosen = res; break; }
            chosen = res;
          } catch (e) { chosen = { error: e?.message || String(e) }; }
        }
        if (chosen?.result || chosen?.output) {
          orgData = {
            result: { isOk: !!chosen.result?.isOk, isErr: !!chosen.result?.isErr, human: chosen.result?.toHuman?.() },
            output: { human: chosen.output?.toHuman?.(), json: chosen.output?.toJSON?.(), text: chosen.output?.toString?.() }
          };
        } else {
          orgData = chosen;
        }
      }
    } catch (e) {
      orgData = { error: e?.message || String(e) };
    }

    // Lista organizações e verifica presença
    let listInfo = null;
    try {
      const listQ = contract.query.listOrganizations || contract.query.list_organizations;
      if (typeof listQ === 'function') {
        let chosen = null;
        for (const gas of gasAttempts) {
          try {
            const res = await listQ(contractService.contractAddress, { value: 0, gasLimit: gas });
            if (res?.result?.isOk) { chosen = res; break; }
            chosen = res;
          } catch (e) { chosen = { error: e?.message || String(e) }; }
        }
        if (chosen?.output) {
          const human = chosen.output?.toHuman?.();
          const addrs = (human && human.Ok && Array.isArray(human.Ok)) ? human.Ok : [];
          listInfo = {
            count: Array.isArray(addrs) ? addrs.length : null,
            contains: Array.isArray(addrs) ? addrs.includes(address) : null,
            sample: Array.isArray(addrs) ? addrs.slice(0, 10) : null,
            resultOk: !!chosen.result?.isOk
          };
        } else {
          listInfo = chosen;
        }
      }
    } catch (e) {
      listInfo = { error: e?.message || String(e) };
    }

    res.json({ address, results, orgData, listInfo });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
