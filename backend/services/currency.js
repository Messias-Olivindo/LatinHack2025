// Serviço para conversão de moedas usando API externa

const axios = require('axios');

class CurrencyService {
  constructor() {
    this.baseUrl = process.env.COINGECKO_API_URL || 'https://api.coingecko.com/api/v3';
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutos
  }

  // Obter taxa de conversão entre duas moedas
  async getExchangeRate(fromCurrency, toCurrency) {
    const cacheKey = `${fromCurrency}_${toCurrency}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.rate;
    }

    try {
      // Mockado para desenvolvimento - substitua pela API real quando necessário
      const mockRates = {
        'usd_brl': 5.20,
        'brl_usd': 0.19,
        'dot_usd': 4.50,
        'usd_dot': 0.22,
        'dot_brl': 23.40,
        'brl_dot': 0.043
      };

      const rate = mockRates[`${fromCurrency.toLowerCase()}_${toCurrency.toLowerCase()}`] || 1;
      
      this.cache.set(cacheKey, {
        rate,
        timestamp: Date.now()
      });

      return rate;
    } catch (error) {
      console.error('Erro ao obter taxa de conversão:', error);
      return 1; // Taxa padrão em caso de erro
    }
  }

  // Converter valor entre moedas
  async convertCurrency(amount, fromCurrency, toCurrency) {
    if (fromCurrency === toCurrency) {
      return amount;
    }

    const rate = await this.getExchangeRate(fromCurrency, toCurrency);
    return amount * rate;
  }

  // Obter taxas de múltiplas moedas
  async getMultipleRates(baseCurrency, targetCurrencies) {
    const rates = {};
    
    for (const target of targetCurrencies) {
      rates[target] = await this.getExchangeRate(baseCurrency, target);
    }

    return rates;
  }

  // Limpar cache
  clearCache() {
    this.cache.clear();
  }
}

module.exports = new CurrencyService();