// ===== MULTI-CURRENCY SUPPORT =====

const CurrencyManager = {
  supported: [
    {code: 'USD', symbol: '$', name: 'US Dollar'},
    {code: 'EUR', symbol: '€', name: 'Euro'},
    {code: 'GBP', symbol: '£', name: 'British Pound'},
    {code: 'JPY', symbol: '¥', name: 'Japanese Yen'},
    {code: 'INR', symbol: '₹', name: 'Indian Rupee'},
    {code: 'AUD', symbol: 'A$', name: 'Australian Dollar'},
    {code: 'CAD', symbol: 'C$', name: 'Canadian Dollar'},
    {code: 'CHF', symbol: 'CHF', name: 'Swiss Franc'},
    {code: 'CNY', symbol: '¥', name: 'Chinese Yuan'},
    {code: 'SEK', symbol: 'kr', name: 'Swedish Krona'},
  ],

  getCurrentCurrency() {
    return localStorage.getItem('ww-currency') || 'USD';
  },

  getCurrentSymbol() {
    const code = this.getCurrentCurrency();
    const curr = this.supported.find(c => c.code === code);
    return curr ? curr.symbol : '$';
  },

  setCurrency(code) {
    localStorage.setItem('ww-currency', code);
    location.reload();
  },

  convertAmount(amount, fromCode, toCode, rate = 1) {
    if(fromCode === toCode) return amount;
    return amount * rate;
  },

  renderCurrencySelector() {
    const current = this.getCurrentCurrency();
    return `
      <div class="currency-selector">
        <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:8px;">Currency</label>
        <select id="currency-select" onchange="CurrencyManager.setCurrency(this.value)" 
                style="width:100%;padding:8px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
          ${this.supported.map(c => `<option value="${c.code}" ${c.code===current ? 'selected' : ''}>${c.code} - ${c.symbol}</option>`).join('')}
        </select>
      </div>
    `;
  }
};

// Update WW format function to use selected currency
const originalFmt = WW?.fmt;
if(WW) {
  WW.fmt = function(val, withSym = true) {
    const num = Math.round(val * 100) / 100;
    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
    
    if(!withSym) return formatted;
    return CurrencyManager.getCurrentSymbol() + formatted;
  };
}
