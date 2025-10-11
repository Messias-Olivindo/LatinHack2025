// Rotas para conversão de moedas e cotações

const express = require('express');
const router = express.Router();
const currencyService = require('../services/currency');

// GET /api/currency/rates - Obter taxas de conversão atuais
router.get('/rates', async (req, res) => {
  try {
    const { base = 'BRL', targets = 'USD,DOT' } = req.query;
    
    const targetCurrencies = targets.split(',').map(c => c.trim().toUpperCase());
    
    const rates = await currencyService.getMultipleRates(base.toUpperCase(), targetCurrencies);
    
    res.json({
      base_currency: base.toUpperCase(),
      timestamp: new Date().toISOString(),
      rates: rates,
      cache_expires_in: '5 minutes'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/currency/convert - Converter entre moedas
router.get('/convert', async (req, res) => {
  try {
    const { amount, from, to } = req.query;
    
    if (!amount || !from || !to) {
      return res.status(400).json({ 
        error: 'Parâmetros obrigatórios: amount, from, to' 
      });
    }
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ error: 'Valor inválido' });
    }
    
    const rate = await currencyService.getExchangeRate(from.toUpperCase(), to.toUpperCase());
    const convertedAmount = await currencyService.convertCurrency(numAmount, from.toUpperCase(), to.toUpperCase());
    
    res.json({
      conversion: {
        from: {
          currency: from.toUpperCase(),
          amount: numAmount
        },
        to: {
          currency: to.toUpperCase(),
          amount: convertedAmount
        },
        rate: rate,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/currency/convert - Converter múltiplos valores
router.post('/convert', async (req, res) => {
  try {
    const { conversions } = req.body;
    
    if (!Array.isArray(conversions)) {
      return res.status(400).json({ 
        error: 'Esperado array de conversões no formato: [{ amount, from, to }, ...]' 
      });
    }
    
    const results = [];
    
    for (const conversion of conversions) {
      const { amount, from, to } = conversion;
      
      if (!amount || !from || !to) {
        results.push({
          ...conversion,
          error: 'Parâmetros obrigatórios: amount, from, to'
        });
        continue;
      }
      
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        results.push({
          ...conversion,
          error: 'Valor inválido'
        });
        continue;
      }
      
      try {
        const rate = await currencyService.getExchangeRate(from.toUpperCase(), to.toUpperCase());
        const convertedAmount = await currencyService.convertCurrency(numAmount, from.toUpperCase(), to.toUpperCase());
        
        results.push({
          from: {
            currency: from.toUpperCase(),
            amount: numAmount
          },
          to: {
            currency: to.toUpperCase(),
            amount: convertedAmount
          },
          rate: rate
        });
      } catch (error) {
        results.push({
          ...conversion,
          error: error.message
        });
      }
    }
    
    res.json({
      conversions: results,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/currency/supported - Listar moedas suportadas
router.get('/supported', (req, res) => {
  const supportedCurrencies = [
    {
      code: 'BRL',
      name: 'Real Brasileiro',
      symbol: 'R$',
      type: 'fiat',
      flag: '🇧🇷'
    },
    {
      code: 'USD',
      name: 'Dólar Americano',
      symbol: '$',
      type: 'fiat',
      flag: '🇺🇸'
    },
    {
      code: 'EUR',
      name: 'Euro',
      symbol: '€',
      type: 'fiat',
      flag: '🇪🇺'
    },
    {
      code: 'DOT',
      name: 'Polkadot',
      symbol: 'DOT',
      type: 'crypto',
      network: 'Polkadot',
      decimals: 10
    },
    {
      code: 'KSM',
      name: 'Kusama',
      symbol: 'KSM',
      type: 'crypto',
      network: 'Kusama',
      decimals: 12
    }
  ];
  
  res.json({
    currencies: supportedCurrencies,
    total: supportedCurrencies.length
  });
});

// GET /api/currency/rates/history - Histórico de taxas (mockado)
router.get('/rates/history', async (req, res) => {
  try {
    const { from = 'BRL', to = 'DOT', period = '7d' } = req.query;
    
    let days = 7;
    switch(period) {
      case '1d': days = 1; break;
      case '7d': days = 7; break;
      case '30d': days = 30; break;
      case '90d': days = 90; break;
      default: days = 7;
    }
    
    // Gerar histórico mockado
    const history = [];
    const baseRate = await currencyService.getExchangeRate(from.toUpperCase(), to.toUpperCase());
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Simular variação de ±5% em relação à taxa base
      const variation = (Math.random() - 0.5) * 0.1; // ±5%
      const rate = baseRate * (1 + variation);
      
      history.push({
        date: date.toISOString().split('T')[0],
        rate: rate,
        timestamp: date.toISOString()
      });
    }
    
    res.json({
      pair: `${from.toUpperCase()}/${to.toUpperCase()}`,
      period: period,
      history: history,
      current_rate: baseRate,
      change_24h: {
        absolute: history.length > 1 ? history[history.length - 1].rate - history[history.length - 2].rate : 0,
        percentage: history.length > 1 ? 
          ((history[history.length - 1].rate - history[history.length - 2].rate) / history[history.length - 2].rate) * 100 : 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/currency/cache - Limpar cache de conversões
router.delete('/cache', (req, res) => {
  try {
    currencyService.clearCache();
    
    res.json({
      message: 'Cache de conversões limpo com sucesso',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/currency/calculator - Calculadora de taxas para doações
router.get('/calculator', async (req, res) => {
  try {
    const { amount, currency = 'BRL' } = req.query;
    
    if (!amount) {
      return res.status(400).json({ error: 'Parâmetro amount é obrigatório' });
    }
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ error: 'Valor inválido' });
    }
    
    // Converter para ambas as moedas principais
    let amountBrl = numAmount;
    let amountDot = numAmount;
    
    if (currency.toUpperCase() === 'BRL') {
      amountDot = await currencyService.convertCurrency(numAmount, 'BRL', 'DOT');
    } else if (currency.toUpperCase() === 'DOT') {
      amountBrl = await currencyService.convertCurrency(numAmount, 'DOT', 'BRL');
    }
    
    // Calcular taxas estimadas
    const gasFee = 0.001; // DOT
    const platformFeeRate = 0.025; // 2.5%
    const platformFeeBrl = amountBrl * platformFeeRate;
    const platformFeeDot = await currencyService.convertCurrency(platformFeeBrl, 'BRL', 'DOT');
    
    res.json({
      input: {
        amount: numAmount,
        currency: currency.toUpperCase()
      },
      breakdown: {
        gross_amount: {
          brl: amountBrl,
          dot: amountDot
        },
        fees: {
          gas: {
            dot: gasFee,
            brl: await currencyService.convertCurrency(gasFee, 'DOT', 'BRL')
          },
          platform: {
            brl: platformFeeBrl,
            dot: platformFeeDot,
            rate: `${platformFeeRate * 100}%`
          },
          total: {
            brl: platformFeeBrl + await currencyService.convertCurrency(gasFee, 'DOT', 'BRL'),
            dot: platformFeeDot + gasFee
          }
        },
        net_amount: {
          brl: amountBrl - platformFeeBrl - await currencyService.convertCurrency(gasFee, 'DOT', 'BRL'),
          dot: amountDot - platformFeeDot - gasFee
        }
      },
      rates: {
        brl_to_dot: await currencyService.getExchangeRate('BRL', 'DOT'),
        dot_to_brl: await currencyService.getExchangeRate('DOT', 'BRL')
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;