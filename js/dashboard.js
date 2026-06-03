// ===== DASHBOARD =====
function renderDashboardPage(container) {
  const s = WW.salary;
  const needs = Math.round(s*0.50), wants = Math.round(s*0.30), saves = Math.round(s*0.20);
  const totalSaved = WW.goals.reduce((a,g)=>a+g.current,0);
  const score = WW.healthScore();
  const {label:scoreLabel, color:scoreColor} = WW.scoreLabel(score);
  const totalDebt = WW.debts.reduce((a,d)=>a+d.balance,0);
  const monthlyExpenses = WW.expenses.filter(e=>{const d=new Date(e.date);const n=new Date();return d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear();}).reduce((a,e)=>a+e.amount,0);

  container.innerHTML = `
    <div class="page-header">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="page-title">Hi, <span>${WW.currentUser}</span> 👋</div>
          <div class="page-subtitle">${getGreeting()} — Here's your financial snapshot</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          ${WW.streak.count > 1 ? `<div class="streak-badge"><span class="streak-fire">🔥</span><div><div class="streak-count">${WW.streak.count}</div><div class="streak-text">day streak</div></div></div>` : ''}
          <button class="btn btn-ghost btn-sm" onclick="openSalaryModal()">⚙️ Salary</button>
        </div>
      </div>
    </div>

    <!-- KPI Cards with animated numbers -->
    <div class="grid-4">
      <div class="card" style="border-top:2px solid var(--accent);">
        <div class="card-title">Monthly Income</div>
        <div class="card-value" style="color:var(--accent);" data-count="${s}">${WW.fmt(s)}</div>
        <div class="card-meta">Take-home pay</div>
      </div>
      <div class="card" style="border-top:2px solid var(--green);">
        <div class="card-title">This Month Spent</div>
        <div class="card-value" style="color:${monthlyExpenses>wants?'var(--red)':'var(--green)'};" data-count="${monthlyExpenses}">${WW.fmt(monthlyExpenses)}</div>
        <div class="card-meta">${monthlyExpenses>0?Math.round(monthlyExpenses/s*100)+'% of income':'No expenses logged'}</div>
      </div>
      <div class="card" style="border-top:2px solid var(--cyan);">
        <div class="card-title">Total Saved</div>
        <div class="card-value" style="color:var(--cyan);">${WW.fmt(totalSaved)}</div>
        <div class="card-meta">Across ${WW.goals.length} goals</div>
      </div>
      <div class="card" style="border-top:2px solid var(--red);">
        <div class="card-title">Total Debt</div>
        <div class="card-value" style="color:${totalDebt>0?'var(--red)':'var(--green)'};">${totalDebt > 0 ? WW.fmt(totalDebt) : 'Debt Free!'}</div>
        <div class="card-meta">${WW.debts.length} debt account${WW.debts.length!==1?'s':''}</div>
      </div>
    </div>

    <!-- Health Score + 50/30/20 -->
    <div class="grid-2-1 gap-bot">
      <div class="card">
        <div class="card-title">50 / 30 / 20 Budget Rule</div>
        ${budgetRuleHTML(needs, wants, saves, s)}
      </div>
      <div class="card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;">
        <div class="card-title" style="text-align:center;">Financial Health Score</div>
        <div class="score-ring" id="dash-score-ring"></div>
        <div style="text-align:center;">
          <span class="badge" style="background:${scoreColor}22;color:${scoreColor};">${scoreLabel}</span>
          <div style="font-size:11px;color:var(--text3);margin-top:6px;">Based on 5 factors</div>
        </div>
      </div>
    </div>

    <!-- Savings split + Quick markets -->
    <div class="grid-2 gap-bot">
      <div class="card">
        <div class="card-title">💰 Your ${WW.fmt(saves)}/month Savings Breakdown</div>
        ${savingsSplitHTML(saves)}
      </div>
      <div class="card">
        <div class="card-title"><span class="live-dot"></span>Market Snapshot</div>
        ${WW.stocks.slice(0,5).map(s=>`
          <div class="ticker-row">
            <span class="ticker-symbol">${s.symbol}</span>
            <span class="ticker-name">${s.name}</span>
            <span class="ticker-price">${s.price.toLocaleString()}</span>
            <span class="ticker-change" style="color:${s.pct>=0?'var(--green)':'var(--red)'};">${WW.fmtPct(s.pct)}</span>
          </div>`).join('')}
        <button class="btn btn-ghost btn-sm" style="width:100%;justify-content:center;margin-top:10px;" onclick="navigateTo('stocks')">Full Markets →</button>
      </div>
    </div>

    <!-- Goals summary -->
    ${WW.goals.length > 0 ? `
    <div class="section-title">🎯 Goals Progress</div>
    <div class="grid-3 gap-bot">
      ${WW.goals.slice(0,3).map(g=>{const p=Math.min(g.current/g.target*100,100);return`
        <div class="card" style="cursor:pointer;" onclick="navigateTo('goals')">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
            <span style="font-size:22px;">${g.emoji}</span>
            <span style="font-family:'Syne',sans-serif;font-weight:700;font-size:14px;">${g.name}</span>
          </div>
          <div style="font-family:'Space Mono',monospace;font-size:18px;font-weight:700;margin-bottom:6px;">${WW.fmt(g.current)}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${p}%;background:${g.color};"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-top:4px;">
            <span>${p.toFixed(0)}%</span><span>${WW.fmt(g.target)}</span>
          </div>
        </div>`}).join('')}
    </div>` : ''}

    <!-- Subscriptions drain -->
    ${WW.subscriptions.length > 0 ? `
    <div class="card gap-bot" style="border-left:3px solid var(--red);">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <div class="card-title" style="margin-bottom:0;">🔄 Monthly Subscription Drain</div>
        <span style="font-family:'Space Mono',monospace;font-size:16px;font-weight:700;color:var(--red);">${WW.fmt(WW.subscriptions.reduce((a,s)=>a+s.cost,0))}/mo</span>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${WW.subscriptions.map(s=>`<span class="cat-chip" style="background:${s.color}22;color:${s.color};border-color:${s.color}44;">${s.icon} ${s.name} ${WW.fmt(s.cost)}</span>`).join('')}
      </div>
    </div>` : ''}

    <!-- Compound interest teaser -->
    <div class="card" style="background:linear-gradient(135deg,rgba(124,106,247,0.1),rgba(168,85,247,0.05));border-color:rgba(124,106,247,0.2);">
      <div class="card-title">⚡ Power of Compounding — Invest ${WW.fmt(saves)}/month</div>
      <div style="display:flex;gap:24px;flex-wrap:wrap;align-items:flex-end;">
        <div>
          <div style="font-size:12px;color:var(--text2);margin-bottom:3px;">After 20 years at 8% annual return:</div>
          <div style="font-family:'Space Mono',monospace;font-size:32px;font-weight:700;color:var(--accent);">${WW.fmt(Math.round(fv(saves,8,20)))}</div>
          <div style="font-size:11px;color:var(--text3);">vs ${WW.fmt(saves*12*20)} in savings account</div>
        </div>
        <div id="compound-chart" style="flex:1;min-width:180px;height:70px;"></div>
      </div>
    </div>

    <!-- Golden Rules -->
    <div class="section-title" style="margin-top:20px;">💡 Golden Money Rules</div>
    <div class="grid-3">
      ${goldenRulesHTML()}
    </div>
  `;

  renderScoreRing('dash-score-ring', score, scoreColor);
  renderCompoundChart('compound-chart', saves);
  animateNumbers(container);
}

function getGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function budgetRuleHTML(needs, wants, saves, salary) {
  const items = [
    { label:'Needs (50%) — Essentials', val:needs, color:'var(--cyan)', pct:50, detail:'Rent, food, transport, utilities' },
    { label:'Wants (30%) — Lifestyle', val:wants, color:'var(--yellow)', pct:30, detail:'Dining, entertainment, hobbies' },
    { label:'Save/Invest (20%) — Future', val:saves, color:'var(--green)', pct:20, detail:'Emergency, investments, goals' },
  ];
  return items.map(it=>`
    <div style="margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;">
        <span style="display:flex;align-items:center;gap:6px;"><span style="color:${it.color};">●</span>${it.label}</span>
        <span style="font-family:'Space Mono',monospace;font-weight:700;">${WW.fmt(it.val)}</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${it.pct}%;background:${it.color};"></div></div>
      <div style="font-size:11px;color:var(--text3);margin-top:3px;">${it.detail}</div>
    </div>`).join('');
}

function savingsSplitHTML(saves) {
  const items = [
    { label:'Emergency Fund (top priority)', pct:40, color:'var(--green)' },
    { label:'Index Fund (long-term)', pct:35, color:'var(--accent)' },
    { label:'Retirement (iDeCo/NISA)', pct:15, color:'var(--cyan)' },
    { label:'Short-term Goals', pct:10, color:'var(--yellow)' },
  ];
  return items.map(it=>`
    <div style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
        <span>${it.label}</span>
        <span style="font-family:'Space Mono',monospace;font-weight:700;">${WW.fmt(Math.round(saves*it.pct/100))}</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${it.pct}%;background:${it.color};"></div></div>
    </div>`).join('');
}

function goldenRulesHTML() {
  const rules = [
    {n:'01',t:'Pay Yourself First',d:'Transfer savings before spending anything. Automate it — systems beat discipline.'},
    {n:'02',t:'Emergency Fund = Priority #1',d:'3–6 months expenses saved before any investing. Prevents debt spirals.'},
    {n:'03',t:'Kill High-Interest Debt',d:'Credit card at 20% APR? That\'s a guaranteed −20% investment. Kill it first.'},
    {n:'04',t:'Invest Early, Stay Consistent',d:'Time in market > timing the market. Even ¥5,000/month becomes ¥7M in 30 years at 8%.'},
    {n:'05',t:'Keep Fees Razor Low',d:'1% extra fee = 30% less wealth over 30 years. Index funds (0.03%) beat active funds.'},
    {n:'06',t:'Diversify Globally',d:'Never concentrate in one stock, sector, or country. VT = 9,000 global companies in one fund.'},
  ];
  return rules.map(r=>`
    <div class="rule-card">
      <div class="rule-number">${r.n}</div>
      <div><div class="rule-title">${r.t}</div><div class="rule-desc">${r.d}</div></div>
    </div>`).join('');
}

function fv(monthly, rate, years) {
  const r = rate/100/12, n = years*12;
  return monthly*((Math.pow(1+r,n)-1)/r)*(1+r);
}

function renderScoreRing(id, score, color) {
  const el = document.getElementById(id);
  if (!el) return;
  const r = 44, cx = 60, cy = 60, sw = 10;
  const circ = 2*Math.PI*r;
  const fill = circ * score / 100;
  el.innerHTML = `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--bg3)" stroke-width="${sw}"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-dasharray="${fill} ${circ-fill}" stroke-dashoffset="${circ*0.25}" stroke-linecap="round" transform="rotate(-90 ${cx} ${cy})"/>
    </svg>
    <div class="score-center">
      <div class="score-number" style="color:${color};">${score}</div>
      <div class="score-label">/ 100</div>
    </div>
  `;
}

function renderCompoundChart(id, monthly) {
  const el = document.getElementById(id);
  if (!el) return;
  const yrs = [5,10,15,20,25,30];
  const vals = yrs.map(y => fv(monthly,8,y));
  const max = vals[vals.length-1];
  el.innerHTML = `<div class="bar-chart" style="height:70px;">${yrs.map((y,i)=>`
    <div class="bar-wrap">
      <div class="bar" style="height:${(vals[i]/max)*70}px;background:linear-gradient(180deg,var(--accent),var(--accent2));opacity:${0.4+i*0.12};"></div>
      <div class="bar-label">${y}y</div>
    </div>`).join('')}</div>`;
}

function animateNumbers(container) {
  container.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    if (!target) return;
    let current = 0;
    const step = target / 30;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = WW.currency + Math.round(current).toLocaleString();
      if (current >= target) clearInterval(timer);
    }, 30);
  });
}
