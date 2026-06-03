// ===== INVESTMENT PORTFOLIO ANALYTICS =====

const PortfolioAnalytics = {
  init() {
    if(!WW.portfolio) WW.portfolio = [];
  },

  addInvestment(name, symbol, shares, buyPrice, currentPrice, type) {
    this.init();
    const inv = {
      id: Date.now(),
      name,
      symbol,
      shares,
      buyPrice,
      currentPrice,
      type,
      totalInvested: shares * buyPrice,
      currentValue: shares * currentPrice,
      gain: (shares * currentPrice) - (shares * buyPrice),
      gainPercent: (((shares * currentPrice) - (shares * buyPrice)) / (shares * buyPrice)) * 100,
      addedAt: new Date().toISOString()
    };
    WW.portfolio.push(inv);
    WW.saveData();
    return inv;
  },

  updatePrice(invId, newPrice) {
    const inv = WW.portfolio.find(i => i.id === invId);
    if(inv) {
      inv.currentPrice = newPrice;
      inv.currentValue = inv.shares * newPrice;
      inv.gain = inv.currentValue - inv.totalInvested;
      inv.gainPercent = (inv.gain / inv.totalInvested) * 100;
      WW.saveData();
    }
  },

  getStats() {
    this.init();
    const port = WW.portfolio || [];
    const totalInvested = port.reduce((a, i) => a + i.totalInvested, 0);
    const totalValue = port.reduce((a, i) => a + i.currentValue, 0);
    const totalGain = totalValue - totalInvested;
    const gainPercent = totalInvested > 0 ? (totalGain / totalInvested) * 100 : 0;

    return {
      totalInvested,
      totalValue,
      totalGain,
      gainPercent,
      count: port.length,
      byType: this.getByType(port)
    };
  },

  getByType(port) {
    const types = {};
    port.forEach(i => {
      if(!types[i.type]) types[i.type] = {value: 0, count: 0};
      types[i.type].value += i.currentValue;
      types[i.type].count++;
    });
    return types;
  },

  renderPortfolio() {
    this.init();
    const stats = this.getStats();
    const port = WW.portfolio || [];

    return `
      <div style="padding:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
          <h3 style="margin:0;font-size:18px;font-weight:700;">📊 Portfolio</h3>
          <button class="btn btn-primary" style="padding:6px 12px;font-size:12px;" onclick="showAddInvestmentForm()">+ Add</button>
        </div>

        <div class="grid-2 gap-bot">
          <div class="card">
            <div class="card-title">Total Invested</div>
            <div class="card-value" style="font-size:20px;">${WW.fmt(stats.totalInvested)}</div>
          </div>
          <div class="card">
            <div class="card-title">Current Value</div>
            <div class="card-value" style="font-size:20px;${stats.totalGain >= 0 ? 'color:var(--green)' : 'color:var(--red)'};">${WW.fmt(stats.totalValue)}</div>
          </div>
        </div>

        <div class="card" style="background:var(--glow);margin-bottom:20px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:12px;color:var(--text2);margin-bottom:4px;">Total Gain/Loss</div>
              <div style="font-size:24px;font-weight:700;${stats.totalGain >= 0 ? 'color:var(--green)' : 'color:var(--red)'};">${stats.totalGain >= 0 ? '+' : ''}${WW.fmt(stats.totalGain)}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:12px;color:var(--text2);margin-bottom:4px;">Return %</div>
              <div style="font-size:20px;font-weight:700;${stats.gainPercent >= 0 ? 'color:var(--green)' : 'color:var(--red)'};">${stats.gainPercent >= 0 ? '+' : ''}${stats.gainPercent.toFixed(2)}%</div>
            </div>
          </div>
        </div>

        ${port.length > 0 ? `
          <div style="margin-bottom:20px;">
            <h4 style="margin-bottom:12px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--text2);">Holdings (${port.length})</h4>
            ${port.map(inv => `
              <div class="card" style="margin-bottom:8px;">
                <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:8px;">
                  <div>
                    <div style="font-weight:600;font-size:14px;">${inv.name}</div>
                    <div style="font-size:11px;color:var(--text2);">${inv.symbol} • ${inv.shares} shares</div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-weight:700;font-size:14px;${inv.gain >= 0 ? 'color:var(--green)' : 'color:var(--red)'};">${inv.gain >= 0 ? '+' : ''}${WW.fmt(inv.gain)}</div>
                    <div style="font-size:11px;${inv.gainPercent >= 0 ? 'color:var(--green)' : 'color:var(--red)'};">${inv.gainPercent >= 0 ? '+' : ''}${inv.gainPercent.toFixed(1)}%</div>
                  </div>
                </div>
                <input type="number" placeholder="New price" id="price-${inv.id}" style="width:100%;padding:6px;background:var(--bg3);border:1px solid var(--border);border-radius:6px;color:var(--text);font-size:11px;margin-bottom:6px;">
                <button class="btn" style="width:100%;padding:6px;font-size:10px;" onclick="PortfolioAnalytics.updatePrice(${inv.id}, parseFloat(document.getElementById('price-${inv.id}').value)); document.getElementById('price-${inv.id}').value='';">Update Price</button>
              </div>
            `).join('')}
          </div>
        ` : `
          <div style="text-align:center;color:var(--text2);padding:40px 20px;">
            <div style="font-size:32px;margin-bottom:10px;">📈</div>
            <div>No investments tracked</div>
          </div>
        `}
      </div>
    `;
  }
};

window.showAddInvestmentForm = function() {
  const modal = `
    <div style="position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;" onclick="event.target===this&&this.remove()">
      <div class="card" style="width:90%;max-width:400px;padding:28px;">
        <h3 style="margin-bottom:20px;font-size:18px;font-weight:700;">Add Investment</h3>
        <input type="text" id="inv-name" placeholder="Company name" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <input type="text" id="inv-symbol" placeholder="Symbol (e.g., AAPL)" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <input type="number" id="inv-shares" placeholder="Shares" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <input type="number" id="inv-buy" placeholder="Buy price" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <input type="number" id="inv-current" placeholder="Current price" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <select id="inv-type" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
          <option>Stock</option>
          <option>ETF</option>
          <option>Crypto</option>
          <option>Bond</option>
          <option>Other</option>
        </select>
        <div style="display:flex;gap:10px;">
          <button class="btn btn-primary" style="flex:1;" onclick="PortfolioAnalytics.addInvestment(document.getElementById('inv-name').value, document.getElementById('inv-symbol').value, parseFloat(document.getElementById('inv-shares').value), parseFloat(document.getElementById('inv-buy').value), parseFloat(document.getElementById('inv-current').value), document.getElementById('inv-type').value); event.target.closest('[onclick*=this.remove]').remove();">Add</button>
          <button class="btn" style="flex:1;" onclick="this.closest('[onclick*=this.remove]').remove();">Cancel</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modal);
};
