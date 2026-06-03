// ===== STOCKS / MARKETS PAGE =====
function renderStocksPage(container) {
  const root = container || document.querySelector('.page-enter');
  if (!root) return;
  if (!container) { updateTickerRows(); return; }

  root.innerHTML = `
    <div class="page-header">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="page-title">Market <span>Watch</span></div>
          <div class="page-subtitle"><span class="live-dot"></span>Prices update every 5s (simulated real-time)</div>
        </div>
        <div class="tabs" id="market-tabs">
          <button class="tab active" onclick="filterStocks('all',this)">All</button>
          <button class="tab" onclick="filterStocks('Tech',this)">Tech</button>
          <button class="tab" onclick="filterStocks('ETF',this)">ETFs</button>
          <button class="tab" onclick="filterStocks('Crypto',this)">Crypto</button>
          <button class="tab" onclick="filterStocks('Auto',this)">Japan</button>
        </div>
      </div>
    </div>

    <!-- Market indices -->
    <div class="grid-4 gap-bot">
      <div class="card"><div class="card-title">S&P 500</div><div class="card-value" style="font-size:20px;">5,341</div><div style="color:var(--green);font-size:12px;font-family:'Space Mono',monospace;">+0.48% today</div></div>
      <div class="card"><div class="card-title">NIKKEI 225</div><div class="card-value" style="font-size:20px;">38,426</div><div style="color:var(--green);font-size:12px;font-family:'Space Mono',monospace;">+1.12% today</div></div>
      <div class="card"><div class="card-title">NASDAQ</div><div class="card-value" style="font-size:20px;">16,742</div><div style="color:var(--green);font-size:12px;font-family:'Space Mono',monospace;">+0.91% today</div></div>
      <div class="card"><div class="card-title">USD/JPY</div><div class="card-value" style="font-size:20px;">154.38</div><div style="color:var(--red);font-size:12px;font-family:'Space Mono',monospace;">−0.22% today</div></div>
    </div>

    <!-- Live Stocks Table -->
    <div class="card gap-bot">
      <div class="card-title"><span class="live-dot"></span>Live Securities</div>
      <div style="overflow-x:auto;">
        <table class="data-table" style="min-width:500px;">
          <thead>
            <tr>
              <th>Symbol</th><th>Name</th><th>Sector</th>
              <th style="text-align:right;">Price</th>
              <th style="text-align:right;">Change</th>
              <th style="text-align:right;">%</th>
              <th style="text-align:right;">7d Trend</th>
            </tr>
          </thead>
          <tbody id="stocks-table-body">${stockRowsHTML('all')}</tbody>
        </table>
      </div>
    </div>

    <!-- Portfolio Tracker -->
    <div id="portfolio-section" class="gap-bot"></div>

    <!-- DCA Explainer -->
    <div class="card gap-bot" style="background:linear-gradient(135deg,rgba(34,197,94,0.08),transparent);border-color:rgba(34,197,94,0.2);">
      <div class="card-title">💡 Dollar-Cost Averaging — The Smart Strategy</div>
      <div class="grid-2">
        <div>
          <p style="font-size:13px;color:var(--text2);margin-bottom:12px;line-height:1.6;">Invest a fixed amount every month regardless of price. Automatically buys more shares when cheap, fewer when expensive. Removes emotion — the #1 investor mistake.</p>
          <div style="font-size:13px;">
            <div style="margin-bottom:5px;color:var(--text2);">✅ Eliminates market timing risk</div>
            <div style="margin-bottom:5px;color:var(--text2);">✅ Buys more shares when prices dip</div>
            <div style="margin-bottom:5px;color:var(--text2);">✅ Works with any amount (even ¥5,000)</div>
            <div style="color:var(--text2);">✅ Set-and-forget — fully automatable</div>
          </div>
        </div>
        <div id="dca-chart-container"></div>
      </div>
    </div>

    <!-- Top picks for beginners -->
    <div class="section-title">🏆 Best for Long-Term Investors</div>
    <div class="grid-3">
      ${topPickCard('VOO','Vanguard S&P 500','Tracks 500 largest US companies. 0.03% fee. The single best investment for most people worldwide.','var(--accent)','★★★★★','Beginner Pick')}
      ${topPickCard('VT','Vanguard Total World','Instant global diversification — US + International + Emerging. 9,000 companies in one fund.','var(--cyan)','★★★★★','Best Diversified')}
      ${topPickCard('eMAXIS Slim','All Country (Japan)','The Japanese version of VT. Perfect for NISA accounts. Available at SBI & Rakuten Securities.','var(--green)','★★★★★','Japan #1 Pick')}
    </div>
  `;

  renderPortfolioSection(document.getElementById('portfolio-section'));
  renderDCAChart('dca-chart-container');
}

function stockRowsHTML(filter) {
  const list = filter === 'all' ? WW.stocks : WW.stocks.filter(s => s.sector === filter);
  return list.map(s => {
    const pos = s.pct >= 0;
    const col = pos ? 'var(--green)' : 'var(--red)';
    const isBig = s.symbol === 'BTC' || s.symbol === 'ETH';
    const priceStr = (isBig || s.symbol.match(/^[A-Z]+$/) ? '$' : '¥') + s.price.toLocaleString();
    return `<tr data-sector="${s.sector}">
      <td><span style="font-family:'Space Mono',monospace;font-weight:700;">${s.symbol}</span></td>
      <td style="color:var(--text2);font-size:12px;">${s.name}</td>
      <td><span class="badge badge-accent" style="font-size:9px;">${s.sector}</span></td>
      <td style="text-align:right;font-family:'Space Mono',monospace;font-weight:700;" class="price-${s.symbol.replace(/\./g,'_')}">${priceStr}</td>
      <td style="text-align:right;font-family:'Space Mono',monospace;font-size:11px;color:${col};" class="change-${s.symbol.replace(/\./g,'_')}">${pos?'+':''}${s.change.toFixed(2)}</td>
      <td style="text-align:right;font-family:'Space Mono',monospace;font-size:11px;color:${col};" class="pct-${s.symbol.replace(/\./g,'_')}">${WW.fmtPct(s.pct)}</td>
      <td style="text-align:right;" class="chart-${s.symbol.replace(/\./g,'_')}">${sparkline(s.series, col)}</td>
    </tr>`;}).join('');
}

function sparkline(series, color) {
  if (!series||series.length<2) return '';
  const mn = Math.min(...series), mx = Math.max(...series), rng = mx-mn||1;
  const w=80, h=28;
  const pts = series.map((v,i) => `${(i/(series.length-1))*w},${h-((v-mn)/rng)*h}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function updateTickerRows() {
  WW.stocks.forEach(s => {
    const pos = s.pct >= 0;
    const col = pos ? 'var(--green)' : 'var(--red)';
    const cls = s.symbol.replace(/\./g,'_');
    const isBig = s.symbol === 'BTC' || s.symbol === 'ETH';
    const priceStr = (isBig || s.symbol.match(/^[A-Z]+$/) ? '$' : '¥') + s.price.toLocaleString();
    const p = document.querySelector('.price-'+cls);
    const c = document.querySelector('.change-'+cls);
    const pc = document.querySelector('.pct-'+cls);
    const ch = document.querySelector('.chart-'+cls);
    if (p) { p.textContent = priceStr; p.style.color = 'var(--text)'; }
    if (c) { c.textContent = (pos?'+':'')+s.change.toFixed(2); c.style.color = col; }
    if (pc) { pc.textContent = WW.fmtPct(s.pct); pc.style.color = col; }
    if (ch) ch.innerHTML = sparkline(s.series, col);
  });
}

function filterStocks(filter, btn) {
  document.querySelectorAll('#market-tabs .tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('stocks-table-body').innerHTML = stockRowsHTML(filter);
}

function topPickCard(sym, name, desc, color, stars, badge) {
  return `<div class="card" style="border-top:2px solid ${color};">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
      <span style="font-family:'Space Mono',monospace;font-size:16px;font-weight:700;color:${color};">${sym}</span>
      <span class="badge badge-accent" style="font-size:9px;">${badge}</span>
    </div>
    <div style="font-weight:600;font-size:13px;margin-bottom:5px;">${name}</div>
    <div style="font-size:12px;color:var(--text2);line-height:1.5;margin-bottom:10px;">${desc}</div>
    <div style="color:${color};font-size:13px;">${stars}</div>
  </div>`;
}

function renderDCAChart(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const months = 24, monthly = 50000;
  const prices = Array.from({length:months}, (_,i) => 100 + 20*Math.sin(i*0.8) + i*1.5);
  const units = prices.map(p => monthly/p);
  const cumUnits = units.reduce((acc,u,i) => [...acc, (acc[i-1]||0)+u], []);
  const vals = cumUnits.map((u,i) => u*prices[i]);
  const maxV = Math.max(...vals);
  const w=300, h=80;
  const toSVG = arr => arr.map((v,i) => `${(i/(arr.length-1))*w},${h-(v/maxV)*h}`).join(' ');
  const lumpStart = (monthly*months/prices[0]);
  const lumpVals = prices.map(p => lumpStart*p);
  el.innerHTML = `<div>
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:80px;" xmlns="http://www.w3.org/2000/svg">
      <polyline points="${toSVG(lumpVals)}" fill="none" stroke="var(--text3)" stroke-width="1.5" stroke-dasharray="4"/>
      <polyline points="${toSVG(vals)}" fill="none" stroke="var(--green)" stroke-width="2.5"/>
    </svg>
    <div style="display:flex;gap:16px;font-size:11px;color:var(--text2);margin-top:6px;">
      <span style="color:var(--green);">— DCA Monthly</span>
      <span style="color:var(--text3);">- - Lump Sum</span>
    </div>
  </div>`;
}
