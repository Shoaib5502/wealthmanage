// ===== INVEST PAGE =====
function renderInvestPage(container) {
  const saves = Math.round(WW.salary * 0.20);
  const investPot = Math.round(saves * 0.60);

  container.innerHTML = `
    <div class="page-header">
      <div class="page-title">Where to <span>Invest</span></div>
      <div class="page-subtitle">Smart allocation of your ${WW.fmt(investPot)}/month investment budget</div>
    </div>

    <!-- Recommended Allocation -->
    <div class="card" style="margin-bottom:24px;background:linear-gradient(135deg,rgba(124,106,247,0.1),rgba(168,85,247,0.05));border-color:rgba(124,106,247,0.25);">
      <div class="card-title">⭐ Recommended Portfolio Allocation</div>
      <div style="display:flex;gap:32px;flex-wrap:wrap;align-items:center;">
        <div id="alloc-donut"></div>
        <div style="flex:1;">
          <div class="alloc-legend">
            ${[
              { label: 'Index Funds (VOO, VT)', pct: 50, color: 'var(--accent)' },
              { label: 'Bonds / Fixed Income', pct: 20, color: 'var(--cyan)' },
              { label: 'Individual Stocks', pct: 15, color: 'var(--green)' },
              { label: 'Real Estate (REITs)', pct: 10, color: 'var(--yellow)' },
              { label: 'Crypto (BTC/ETH)', pct: 5,  color: 'var(--orange)' },
            ].map(a => `
              <div class="alloc-item">
                <div class="alloc-dot" style="background:${a.color}"></div>
                <span class="alloc-name">${a.label}</span>
                <span class="alloc-pct">${a.pct}%</span>
                <span style="font-family:var(--font-mono);font-size:12px;color:var(--text2);margin-left:8px;">${WW.fmt(Math.round(investPot * a.pct / 100))}/mo</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Investment types grid -->
    <div class="section-title">📚 Investment Types — Deep Dive</div>
    <div class="grid-3">
      ${WW.investments.map(inv => investCardHTML(inv)).join('')}
    </div>

    <!-- Investment Calculator -->
    <div class="card" style="margin-top:8px;">
      <div class="card-title">🧮 Investment Calculator</div>
      <div class="grid-2">
        <div>
          <div class="input-group">
            <label class="input-label">MONTHLY INVESTMENT</label>
            <input type="range" id="calc-monthly" min="1000" max="${Math.max(100000, investPot * 3)}" value="${investPot}" step="1000" oninput="updateCalc()" />
            <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:var(--accent);margin-top:8px;" id="calc-monthly-display">${WW.fmt(investPot)}</div>
          </div>
          <div class="input-group">
            <label class="input-label">ANNUAL RETURN RATE: <span id="calc-rate-display">8%</span></label>
            <input type="range" id="calc-rate" min="1" max="20" value="8" step="0.5" oninput="updateCalc()" />
          </div>
          <div class="input-group">
            <label class="input-label">INVESTMENT HORIZON: <span id="calc-years-display">20 years</span></label>
            <input type="range" id="calc-years" min="1" max="40" value="20" step="1" oninput="updateCalc()" />
          </div>
        </div>
        <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;gap:16px;">
          <div style="text-align:center;">
            <div style="font-size:12px;color:var(--text3);letter-spacing:0.1em;text-transform:uppercase;">Final Portfolio Value</div>
            <div style="font-family:var(--font-mono);font-size:40px;font-weight:700;color:var(--green);letter-spacing:-2px;" id="calc-result">—</div>
            <div style="font-size:13px;color:var(--text2);" id="calc-deposited">Total deposited: —</div>
            <div style="font-size:13px;color:var(--accent);" id="calc-gains">Interest earned: —</div>
          </div>
          <div id="calc-chart" style="width:100%;height:80px;"></div>
        </div>
      </div>
    </div>

    <!-- Beginner path -->
    <div class="section-title" style="margin-top:8px;">🗺️ Beginner Investment Roadmap</div>
    <div class="card">
      ${roadmapHTML()}
    </div>

    <!-- Japan specific info -->
    <div class="grid-2" style="margin-top:20px;">
      <div class="card">
        <div class="card-title">🇯🇵 Japan Investment Accounts</div>
        ${japanAccountsHTML()}
      </div>
      <div class="card">
        <div class="card-title">⚠️ Investment Risks to Know</div>
        ${risksHTML()}
      </div>
    </div>
  `;

  // Render donut
  const allocSlices = [
    { pct: 50, color: 'var(--accent)' },
    { pct: 20, color: 'var(--cyan)' },
    { pct: 15, color: 'var(--green)' },
    { pct: 10, color: 'var(--yellow)' },
    { pct: 5,  color: 'var(--orange)' },
  ];
  renderDonut('alloc-donut', allocSlices, 'Portfolio');

  updateCalc();
}

function investCardHTML(inv) {
  const riskColors = { 'Very Low': 'var(--cyan)', 'Low–Medium': 'var(--green)', 'Medium': 'var(--yellow)', 'High': 'var(--orange)', 'Very High': 'var(--red)' };
  const rc = riskColors[inv.risk] || 'var(--text2)';
  return `
    <div class="invest-card">
      <div class="invest-icon" style="background:${inv.bg};">${inv.icon}</div>
      <div class="invest-name">${inv.name}</div>
      <div class="invest-desc">${inv.desc}</div>
      <div class="invest-stats">
        <div class="invest-stat">
          <span class="invest-stat-label">Risk</span>
          <span class="invest-stat-value" style="color:${rc};">${inv.risk}</span>
        </div>
        <div class="invest-stat">
          <span class="invest-stat-label">Returns</span>
          <span class="invest-stat-value">${inv.returns}</span>
        </div>
        <div class="invest-stat">
          <span class="invest-stat-label">Horizon</span>
          <span class="invest-stat-value">${inv.horizon}</span>
        </div>
      </div>
      <details style="margin-top:14px;">
        <summary style="font-size:12px;color:var(--accent);cursor:pointer;user-select:none;">Examples & Pros/Cons</summary>
        <div style="margin-top:10px;font-size:12px;color:var(--text2);">
          <div style="margin-bottom:6px;"><strong style="color:var(--green);">✓ Pros:</strong> ${inv.pros.join(' · ')}</div>
          <div style="margin-bottom:6px;"><strong style="color:var(--red);">✗ Cons:</strong> ${inv.cons.join(' · ')}</div>
          <div><strong style="color:var(--text);">Examples:</strong> ${inv.examples.join(', ')}</div>
        </div>
      </details>
    </div>
  `;
}

function updateCalc() {
  const monthly = parseFloat(document.getElementById('calc-monthly').value);
  const rate = parseFloat(document.getElementById('calc-rate').value);
  const years = parseInt(document.getElementById('calc-years').value);

  document.getElementById('calc-monthly-display').textContent = WW.fmt(monthly);
  document.getElementById('calc-rate-display').textContent = rate + '%';
  document.getElementById('calc-years-display').textContent = years + ' years';

  const fv = futureValue(monthly, rate, years);
  const deposited = monthly * 12 * years;
  const gains = fv - deposited;

  document.getElementById('calc-result').textContent = WW.fmt(Math.round(fv));
  document.getElementById('calc-deposited').textContent = 'Total deposited: ' + WW.fmt(deposited);
  document.getElementById('calc-gains').textContent = 'Interest earned: ' + WW.fmt(Math.round(gains)) + ' (' + ((gains/deposited)*100).toFixed(0) + '% gain)';

  // Mini chart
  const container = document.getElementById('calc-chart');
  if (container) {
    const pts = Array.from({length: years + 1}, (_, i) => futureValue(monthly, rate, i));
    const max = pts[pts.length - 1];
    const dep = Array.from({length: years + 1}, (_, i) => monthly * 12 * i);
    const w = 300, h = 70;
    const pts2svg = (arr) => arr.map((v, i) => `${(i / years) * w},${h - (v / max) * h}`).join(' ');
    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;">
        <polyline points="${pts2svg(dep)}" fill="none" stroke="var(--cyan)" stroke-width="1.5" opacity="0.5" />
        <polyline points="${pts2svg(pts)}" fill="none" stroke="var(--green)" stroke-width="2" />
      </svg>
    `;
  }
}

function roadmapHTML() {
  const steps = [
    { n: 1, title: 'Build Emergency Fund First', desc: '3–6 months of expenses in a high-yield savings account. This is your safety net before ANY investing.', color: 'var(--green)' },
    { n: 2, title: 'Max Out Tax-Advantaged Accounts', desc: 'Japan: iDeCo (up to ¥23,000/month) & NISA (¥1.2M/year). USA: 401k match first, then IRA. Tax savings = free money.', color: 'var(--accent)' },
    { n: 3, title: 'Start with Index Funds', desc: 'Open an account with SBI Securities or Rakuten Securities. Buy VOO, VT, or eMAXIS Slim All Country. Set up auto-invest monthly.', color: 'var(--cyan)' },
    { n: 4, title: 'Diversify Over Time', desc: 'As portfolio grows, add bonds for stability, REITs for real estate exposure. Keep crypto under 5% max.', color: 'var(--yellow)' },
    { n: 5, title: 'Review & Rebalance Yearly', desc: 'Once a year, check allocations match your targets. Sell overweight assets, buy underweight. Stay the course.', color: 'var(--orange)' },
  ];
  return `<div style="display:flex;flex-direction:column;gap:0;">
    ${steps.map((s, i) => `
      <div style="display:flex;gap:16px;${i < steps.length - 1 ? 'padding-bottom:20px;border-left:2px solid var(--border);margin-left:19px;padding-left:28px;' : 'padding-left:28px;margin-left:19px;'}position:relative;">
        ${i === 0 ? '' : ''}
        <div style="position:absolute;left:${i < steps.length - 1 ? '-11' : '-11'}px;top:0;width:22px;height:22px;border-radius:50%;background:${s.color};display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:11px;font-weight:700;color:#000;flex-shrink:0;">${s.n}</div>
        <div>
          <div style="font-family:var(--font-display);font-size:15px;font-weight:700;margin-bottom:4px;">${s.title}</div>
          <div style="font-size:13px;color:var(--text2);line-height:1.5;">${s.desc}</div>
        </div>
      </div>
    `).join('')}
  </div>`;
}

function japanAccountsHTML() {
  const accounts = [
    { name: 'NISA (新NISA)', desc: 'Tax-free investing up to ¥1.8M/year. No tax on dividends or capital gains. Best for beginners.', badge: 'Recommended' },
    { name: 'iDeCo (確定拠出年金)', desc: 'Retirement account. Contributions are tax-deductible. Locked until age 60. Max ¥23,000/month (employees).', badge: 'Tax Saving' },
    { name: 'SBI Securities (SBI証券)', desc: 'Largest online broker in Japan. Low fees, wide fund selection, best for index funds.', badge: 'Popular' },
    { name: 'Rakuten Securities (楽天証券)', desc: 'Great for Rakuten point rewards. Good interface for beginners. Strong fund lineup.', badge: 'Beginner' },
  ];
  return accounts.map(a => `
    <div style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid var(--border);">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
        <span style="font-weight:600;font-size:14px;">${a.name}</span>
        <span class="badge badge-accent">${a.badge}</span>
      </div>
      <div style="font-size:13px;color:var(--text2);">${a.desc}</div>
    </div>
  `).join('');
}

function risksHTML() {
  const risks = [
    { icon: '📉', title: 'Market Risk', desc: 'Stocks can drop 30–50% in crashes. Stay invested — time recovers losses.' },
    { icon: '💸', title: 'Inflation Risk', desc: 'Cash in savings loses value over time. Investing is necessary to stay ahead.' },
    { icon: '🔄', title: 'Sequence Risk', desc: 'Bad returns early in retirement can devastate portfolios. Diversify as you age.' },
    { icon: '🎭', title: 'Emotional Risk', desc: 'Panic selling in crashes locks in losses. Have a written plan, stick to it.' },
    { icon: '🔍', title: 'Fraud Risk', desc: 'Crypto scams, Ponzi schemes, "guaranteed returns" — if it sounds too good, it is.' },
  ];
  return risks.map(r => `
    <div style="display:flex;gap:10px;margin-bottom:12px;">
      <span style="font-size:18px;">${r.icon}</span>
      <div>
        <div style="font-size:13px;font-weight:600;margin-bottom:2px;">${r.title}</div>
        <div style="font-size:12px;color:var(--text2);">${r.desc}</div>
      </div>
    </div>
  `).join('');
}
