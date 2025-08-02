// 实时汇率服务
export class ExchangeRateService {
  constructor() {
    this.rates = {
      'USD_MXN': 20.0, // 默认汇率
      'MXN_USD': 0.05
    };
    this.lastUpdate = null;
  }

  // 获取固定汇率 (1 USD = 20 MXN)
  async getExchangeRate(from = 'USD', to = 'MXN') {
    // 固定汇率：1 USD = 20 MXN
    if (from === 'USD' && to === 'MXN') {
      console.log('使用固定汇率: 1 USD = 20 MXN');
      return 20.0;
    }
    if (from === 'MXN' && to === 'USD') {
      console.log('使用固定汇率: 1 MXN = 0.05 USD');
      return 0.05;
    }
    
    // 返回默认汇率
    return this.rates[`${from}_${to}`] || 20.0;
  }

  // USD转MXN
  async usdToMxn(usdAmount) {
    const rate = await this.getExchangeRate('USD', 'MXN');
    return usdAmount * rate;
  }

  // MXN转USD  
  async mxnToUsd(mxnAmount) {
    const rate = await this.getExchangeRate('MXN', 'USD');
    return mxnAmount * rate;
  }

  // 格式化墨西哥比索
  formatMXN(amount) {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  // 格式化美元
  formatUSD(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
}

export const exchangeService = new ExchangeRateService();