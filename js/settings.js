// ===== SETTINGS PAGE =====
function renderSettingsPage(container) {
  const score = WW.healthScore();
  const { label: sLabel, color: sColor } = WW.scoreLabel(score);

  container.innerHTML = `
    <div class="page-header">
      <div class="page-title">⚙️ <span>Settings</span></div>
      <div class="page-subtitle">Customize WealthWise to your needs</div>
    </div>

    <!-- Tabs -->
    <div class="tabs gap-bot" id="settings-tabs" style="margin-bottom:20px;">
      <button class="tab active" onclick="switchSettingsTab('profile',this)">👤 Profile</button>
      <button class="tab" onclick="switchSettingsTab('tax',this)">🧮 Tax Calc</button>
      <button class="tab" onclick="switchSettingsTab('converter',this)">💱 Currency</button>
      <button class="tab" onclick="switchSettingsTab('quiz',this)">🎓 Finance Quiz</button>
      <button class="tab" onclick="switchSettingsTab('export',this)">📤 Export</button>
      <button class="tab" onclick="switchSettingsTab('history',this)">📈 Salary History</button>
      <button class="tab" onclick="switchSettingsTab('bills',this)">📅 Bill Reminders</button>
    </div>

    <div id="settings-content"></div>
  `;

  switchSettingsTab('profile', document.querySelector('#settings-tabs .tab'));
}

function switchSettingsTab(tab, btn) {
  document.querySelectorAll('#settings-tabs .tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const content = document.getElementById('settings-content');
  const renders = {
    profile: renderProfileTab,
    tax: renderTaxTab,
    converter: renderConverterTab,
    quiz: renderQuizTab,
    export: renderExportTab,
    history: renderHistoryTab,
    bills: renderBillsTab,
  };
  if (renders[tab]) renders[tab](content);
}

// ── PROFILE TAB ──
function renderProfileTab(container) {
  const score = WW.healthScore();
  const { label: sLabel, color: sColor } = WW.scoreLabel(score);

  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-title">👤 Account</div>
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px;">
          <div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));display:flex;align-items:center;justify-content:center;font-family:'Syne',sans-serif;font-weight:800;font-size:24px;color:#fff;flex-shrink:0;">${WW.currentUser.charAt(0).toUpperCase()}</div>
          <div>
            <div style="font-family:'Syne',sans-serif;font-size:18px;font-weight:700;">${WW.currentUser}</div>
            <div style="font-size:12px;color:var(--text2);">Member since ${new Date().getFullYear()}</div>
          </div>
        </div>

        <div class="settings-section">
          <div class="settings-row">
            <div><div class="settings-label">Monthly Salary</div><div class="settings-sub">${WW.fmt(WW.salary)}/month · ${WW.currencyCode}</div></div>
            <button class="btn btn-ghost btn-sm" onclick="openSalaryModal()">Edit</button>
          </div>
          <div class="settings-row">
            <div><div class="settings-label">App Theme</div><div class="settings-sub">Currently ${document.documentElement.getAttribute('data-theme') || 'dark'} mode</div></div>
            <button class="btn btn-ghost btn-sm" onclick="toggleTheme();renderSettingsPage(document.querySelector('.page-enter'))">Toggle</button>
          </div>
          <div class="settings-row">
            <div><div class="settings-label">🔥 Daily Streak</div><div class="settings-sub">Keep opening the app!</div></div>
            <div style="font-family:'Space Mono',monospace;font-size:18px;font-weight:700;color:var(--yellow);">${WW.streak.count} days</div>
          </div>
        </div>

        <button class="btn btn-danger" style="width:100%;justify-content:center;" onclick="confirmLogout()">🚪 Sign Out</button>
      </div>

      <div>
        <!-- Health Score Detail -->
        <div class="card gap-bot">
          <div class="card-title">🏥 Financial Health Score</div>
          <div style="display:flex;align-items:center;gap:20px;margin-bottom:16px;">
            <div id="settings-score-ring"></div>
            <div>
              <div style="font-family:'Syne',sans-serif;font-size:22px;font-weight:800;color:${sColor};">${sLabel}</div>
              <div style="font-size:13px;color:var(--text2);">Score: ${score}/100</div>
            </div>
          </div>
          ${scoreFactorsHTML(score)}
        </div>

        <!-- Danger Zone -->
        <div class="card" style="border-color:rgba(239,68,68,0.3);">
          <div class="card-title" style="color:var(--red);">⚠️ Danger Zone</div>
          <div class="settings-row">
            <div><div class="settings-label">Reset All Data</div><div class="settings-sub">Permanently deletes all your financial data</div></div>
            <button class="btn btn-danger btn-sm" onclick="confirmReset()">Reset</button>
          </div>
        </div>
      </div>
    </div>
  `;

  renderScoreRing('settings-score-ring', score, sColor);
}

function scoreFactorsHTML(score) {
  const s = WW.salary || 1;
  const efGoal = WW.goals.find(g => g.name.toLowerCase().includes('emergency'));
  const efMonths = efGoal ? efGoal.current / (s * 0.7) : 0;
  const savedPct = WW.budget ? WW.budget.saves / s : 0.2;
  const debtLoad = WW.debts.reduce((a,d)=>a+d.balance,0);
  const factors = [
    { label: 'Emergency Fund', val: Math.min(efMonths / 6, 1) * 100, color: 'var(--green)' },
    { label: 'Savings Rate', val: Math.min(savedPct / 0.2, 1) * 100, color: 'var(--accent)' },
    { label: 'Debt Load', val: debtLoad < s * 12 ? 100 : debtLoad < s * 24 ? 50 : 10, color: 'var(--red)' },
    { label: 'Goals Active', val: Math.min(WW.goals.length / 3, 1) * 100, color: 'var(--cyan)' },
    { label: 'Budget Set', val: WW.budget?.needItems?.length > 0 ? 100 : WW.budget ? 50 : 0, color: 'var(--yellow)' },
  ];
  return factors.map(f => `
    <div class="score-factor">
      <span class="score-factor-label">${f.label}</span>
      <div class="score-factor-bar"><div class="score-factor-fill" style="width:${f.val}%;background:${f.color};"></div></div>
      <span class="score-factor-val" style="color:${f.color};">${Math.round(f.val)}</span>
    </div>`).join('');
}

function confirmLogout() {
  if (confirm('Sign out of WealthWise?')) WW.logout();
}

function confirmReset() {
  if (confirm('⚠️ DELETE ALL DATA? This cannot be undone!')) {
    if (confirm('Are you 100% sure? All budgets, goals, expenses will be lost.')) {
      const u = WW.currentUser;
      // Clear all user-specific keys
      Object.keys(localStorage).filter(k => k.startsWith(`ww_u_${u}_`)).forEach(k => localStorage.removeItem(k));
      WW.logout();
    }
  }
}

// ── TAX CALCULATOR TAB ──
function renderTaxTab(container) {
  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-title">🧮 Income Tax Estimator</div>
        <div class="input-group">
          <label class="input-label">COUNTRY / SYSTEM</label>
          <select class="input-field" id="tax-country" onchange="calcTax()">
            <option value="japan">Japan</option>
            <option value="us">United States</option>
            <option value="uk">United Kingdom</option>
            <option value="flat15">Flat 15% (Generic)</option>
            <option value="flat20">Flat 20% (Generic)</option>
            <option value="flat25">Flat 25% (Generic)</option>
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">ANNUAL GROSS INCOME (${WW.currency})</label>
          <input type="number" class="input-field" id="tax-income" value="${WW.salary * 12}" oninput="calcTax()" style="font-family:'Space Mono',monospace;font-size:18px;" />
        </div>
        <div class="input-group">
          <label class="input-label">FILING STATUS</label>
          <select class="input-field" id="tax-status" onchange="calcTax()">
            <option value="single">Single</option>
            <option value="married">Married / Joint</option>
          </select>
        </div>
        <div id="tax-info" style="background:var(--bg3);border-radius:10px;padding:14px;font-size:12px;color:var(--text2);margin-top:8px;"></div>
      </div>

      <div class="card">
        <div class="card-title">📊 Tax Breakdown</div>
        <div id="tax-result">
          <div style="color:var(--text3);text-align:center;padding:20px;">Fill in your income to see breakdown</div>
        </div>
      </div>
    </div>

    <!-- Tax saving tips -->
    <div class="card">
      <div class="card-title">💡 Legal Tax Reduction Strategies</div>
      <div class="grid-3">
        ${[
          { icon:'🏦', title:'iDeCo (Japan)', desc:'Up to ¥276,000/year tax deductible retirement contributions. Saves ¥27,600–¥82,800 in taxes annually.' },
          { icon:'📈', title:'NISA (Japan)', desc:'Up to ¥1.8M/year invested tax-free. No tax on dividends or capital gains. Best beginner account.' },
          { icon:'🏠', title:'Furusato Nozei', desc:'Japan hometown tax donations. Get 30%+ back in local produce + full income tax deduction.' },
          { icon:'💊', title:'Medical Deductions', desc:'Medical expenses over ¥100,000 (or 5% income) are deductible in Japan. Keep all receipts.' },
          { icon:'📚', title:'Education Credits', desc:'US: 529 plans for education. Japan: Education funding can reduce taxable income.' },
          { icon:'🔄', title:'Loss Harvesting', desc:'Sell losing investments to offset capital gains taxes. Reset cost basis. Powerful for investors.' },
        ].map(t => `
          <div style="background:var(--bg3);border-radius:12px;padding:16px;">
            <div style="font-size:24px;margin-bottom:8px;">${t.icon}</div>
            <div style="font-family:'Syne',sans-serif;font-weight:700;font-size:13px;margin-bottom:4px;">${t.title}</div>
            <div style="font-size:11px;color:var(--text2);line-height:1.5;">${t.desc}</div>
          </div>`).join('')}
      </div>
    </div>
  `;
  calcTax();
}

function calcTax() {
  const income = parseFloat(document.getElementById('tax-income')?.value) || 0;
  const country = document.getElementById('tax-country')?.value || 'japan';
  const status = document.getElementById('tax-status')?.value || 'single';
  if (!income) return;

  let taxAmount = 0, breakdown = [], info = '';

  if (country === 'japan') {
    // Japan income tax brackets (approximate, 2024)
    const brackets = [
      { up: 1950000,   rate: 0.05, deduct: 0 },
      { up: 3300000,   rate: 0.10, deduct: 97500 },
      { up: 6950000,   rate: 0.20, deduct: 427500 },
      { up: 9000000,   rate: 0.23, deduct: 636000 },
      { up: 18000000,  rate: 0.33, deduct: 1536000 },
      { up: 40000000,  rate: 0.40, deduct: 2796000 },
      { up: Infinity,  rate: 0.45, deduct: 4796000 },
    ];
    const b = brackets.find(b => income <= b.up);
    const nationalTax = income * b.rate - b.deduct;
    const localTax = income * 0.10; // resident tax ~10%
    const socialSecurity = Math.min(income * 0.15, 1200000); // ~15% capped
    taxAmount = nationalTax + localTax + socialSecurity;
    breakdown = [
      { label: 'National Income Tax', amount: nationalTax, color: 'var(--red)' },
      { label: 'Resident Tax (住民税)', amount: localTax, color: 'var(--orange)' },
      { label: 'Social Security (社保)', amount: socialSecurity, color: 'var(--yellow)' },
    ];
    info = `Japan tax: Progressive 5–45% national + 10% resident tax + ~15% social security. Rates are approximate estimates.`;
  } else if (country === 'us') {
    const brackets2024 = status === 'married'
      ? [{up:23200,r:0.10},{up:94300,r:0.12},{up:201050,r:0.22},{up:383900,r:0.24},{up:487450,r:0.32},{up:731200,r:0.35},{up:Infinity,r:0.37}]
      : [{up:11600,r:0.10},{up:47150,r:0.12},{up:100525,r:0.22},{up:191950,r:0.24},{up:243725,r:0.32},{up:609350,r:0.35},{up:Infinity,r:0.37}];
    let taxable = income - (status === 'married' ? 29200 : 14600);
    let fed = 0, prev = 0;
    brackets2024.forEach(b => {
      if (taxable > prev) { fed += (Math.min(taxable, b.up) - prev) * b.r; prev = b.up; }
    });
    const fica = Math.min(income * 0.0765, 11000);
    const state = income * 0.06;
    taxAmount = fed + fica + state;
    breakdown = [
      { label: 'Federal Income Tax', amount: fed, color: 'var(--red)' },
      { label: 'FICA (SS + Medicare)', amount: fica, color: 'var(--orange)' },
      { label: 'State Tax (avg ~6%)', amount: state, color: 'var(--yellow)' },
    ];
    info = `US tax: 2024 brackets. Standard deduction applied. State tax is average; varies by state.`;
  } else if (country === 'uk') {
    const personalAllowance = 12570;
    const taxable = Math.max(income - personalAllowance, 0);
    const basic = Math.min(taxable, 37700) * 0.20;
    const higher = Math.max(Math.min(taxable - 37700, 87440), 0) * 0.40;
    const additional = Math.max(taxable - 125140, 0) * 0.45;
    const ni = income > 12570 ? (Math.min(income, 50270) - 12570) * 0.12 + Math.max(income - 50270, 0) * 0.02 : 0;
    taxAmount = basic + higher + additional + ni;
    breakdown = [
      { label: 'Income Tax', amount: basic + higher + additional, color: 'var(--red)' },
      { label: 'National Insurance', amount: ni, color: 'var(--orange)' },
    ];
    info = `UK tax: 2024/25 rates. Personal allowance £12,570. Basic 20%, Higher 40%, Additional 45%.`;
  } else {
    const rate = country === 'flat15' ? 0.15 : country === 'flat20' ? 0.20 : 0.25;
    taxAmount = income * rate;
    breakdown = [{ label: `Flat ${Math.round(rate*100)}% Tax`, amount: taxAmount, color: 'var(--red)' }];
    info = `Flat rate estimate only.`;
  }

  const takeHome = income - taxAmount;
  const effectiveRate = (taxAmount / income * 100).toFixed(1);

  document.getElementById('tax-info').textContent = info;
  document.getElementById('tax-result').innerHTML = `
    <div style="margin-bottom:16px;">
      ${breakdown.map(b => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
          <span style="font-size:13px;">${b.label}</span>
          <span style="font-family:'Space Mono',monospace;font-weight:700;color:${b.color};">${WW.fmt(Math.round(b.amount))}</span>
        </div>`).join('')}
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
        <span style="font-size:13px;font-weight:600;">Total Tax</span>
        <span style="font-family:'Space Mono',monospace;font-weight:700;color:var(--red);">${WW.fmt(Math.round(taxAmount))}</span>
      </div>
    </div>
    <div style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.2);border-radius:12px;padding:16px;">
      <div style="font-size:12px;color:var(--text2);margin-bottom:4px;">Annual Take-Home</div>
      <div style="font-family:'Space Mono',monospace;font-size:28px;font-weight:700;color:var(--green);">${WW.fmt(Math.round(takeHome))}</div>
      <div style="font-size:12px;color:var(--text2);margin-top:4px;">Monthly: <strong style="color:var(--text);">${WW.fmt(Math.round(takeHome/12))}</strong> · Effective rate: <strong style="color:var(--red);">${effectiveRate}%</strong></div>
    </div>
  `;
}

// ── CURRENCY CONVERTER TAB ──
function renderConverterTab(container) {
  // Approximate rates vs JPY (static for offline use)
  const rates = { JPY:1, USD:0.0066, EUR:0.0061, GBP:0.0052, INR:0.55, CNY:0.048, KRW:8.9, SGD:0.0089, AUD:0.010, CAD:0.0090 };

  container.innerHTML = `
    <div class="card" style="max-width:520px;">
      <div class="card-title">💱 Currency Converter</div>
      <div style="font-size:12px;color:var(--text3);margin-bottom:16px;">📌 Rates are approximate (offline). For live rates check Google Finance.</div>

      <div class="grid-2" style="align-items:end;margin-bottom:16px;">
        <div class="input-group" style="margin-bottom:0;">
          <label class="input-label">FROM</label>
          <select class="input-field" id="conv-from" onchange="convertCurrency()">
            ${WW.currencies.map(c=>`<option value="${c.code}" ${c.code===WW.currencyCode?'selected':''}>${c.symbol} ${c.code} — ${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="input-group" style="margin-bottom:0;">
          <label class="input-label">TO</label>
          <select class="input-field" id="conv-to" onchange="convertCurrency()">
            ${WW.currencies.map(c=>`<option value="${c.code}" ${c.code==='USD'?'selected':''}>${c.symbol} ${c.code} — ${c.name}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="input-group">
        <label class="input-label">AMOUNT</label>
        <input type="number" class="input-field" id="conv-amount" value="${WW.salary}" oninput="convertCurrency()" style="font-family:'Space Mono',monospace;font-size:20px;" />
      </div>

      <div id="conv-result" style="background:var(--bg3);border-radius:12px;padding:20px;text-align:center;"></div>

      <button class="btn btn-ghost" style="width:100%;justify-content:center;margin-top:12px;" onclick="swapCurrencies()">⇅ Swap</button>
    </div>

    <!-- Quick reference table -->
    <div class="card" style="margin-top:20px;">
      <div class="card-title">Quick Reference — vs ${WW.currencyCode}</div>
      <table class="data-table">
        <thead><tr><th>Currency</th><th>Name</th><th style="text-align:right;">1 ${WW.currencyCode} =</th><th style="text-align:right;">${WW.fmt(WW.salary)} =</th></tr></thead>
        <tbody>
          ${WW.currencies.filter(c=>c.code!==WW.currencyCode).map(c=>{
            const fromRate = rates[WW.currencyCode]||1;
            const toRate = rates[c.code]||1;
            const rate = toRate / fromRate;
            return `<tr>
              <td><span style="font-family:'Space Mono',monospace;font-weight:700;">${c.code}</span></td>
              <td style="color:var(--text2);">${c.name}</td>
              <td style="text-align:right;font-family:'Space Mono',monospace;">${c.symbol}${rate.toFixed(4)}</td>
              <td style="text-align:right;font-family:'Space Mono',monospace;font-weight:700;color:var(--accent);">${c.symbol}${Math.round(WW.salary * rate).toLocaleString()}</td>
            </tr>`;}).join('')}
        </tbody>
      </table>
    </div>
  `;
  convertCurrency();
}

function convertCurrency() {
  const rates = { JPY:1, USD:0.0066, EUR:0.0061, GBP:0.0052, INR:0.55, CNY:0.048, KRW:8.9, SGD:0.0089, AUD:0.010, CAD:0.0090 };
  const from = document.getElementById('conv-from')?.value;
  const to = document.getElementById('conv-to')?.value;
  const amount = parseFloat(document.getElementById('conv-amount')?.value) || 0;
  if (!from || !to || !amount) return;
  const inJPY = amount / (rates[from] || 1);
  const result = inJPY * (rates[to] || 1);
  const toCur = WW.currencies.find(c=>c.code===to);
  const fromCur = WW.currencies.find(c=>c.code===from);
  document.getElementById('conv-result').innerHTML = `
    <div style="font-size:13px;color:var(--text2);margin-bottom:6px;">${fromCur?.symbol||''}${amount.toLocaleString()} ${from} =</div>
    <div style="font-family:'Space Mono',monospace;font-size:36px;font-weight:700;color:var(--accent);letter-spacing:-2px;">${toCur?.symbol||''}${result.toLocaleString(undefined,{maximumFractionDigits:2})}</div>
    <div style="font-size:12px;color:var(--text3);margin-top:6px;">${to}</div>
  `;
}

function swapCurrencies() {
  const f = document.getElementById('conv-from');
  const t = document.getElementById('conv-to');
  const tmp = f.value; f.value = t.value; t.value = tmp;
  convertCurrency();
}

// ── QUIZ TAB ──
const quizQuestions = [
  { q: "What is the 50/30/20 rule?", opts: ["50% tax, 30% rent, 20% food","50% needs, 30% wants, 20% savings","50% investing, 30% needs, 20% fun","50% savings, 30% investing, 20% spend"], ans: 1, exp: "The 50/30/20 rule splits take-home pay: 50% for essential needs, 30% for wants/lifestyle, 20% for savings and investments." },
  { q: "What does 'compound interest' mean?", opts: ["Interest on loans only","Earning interest on your interest","A type of government bond","Monthly banking fee"], ans: 1, exp: "Compound interest means your interest earns more interest. ¥100,000 at 8% becomes ~¥466,000 in 20 years — without adding anything!" },
  { q: "What is an index fund?", opts: ["A fund that picks the best stocks","A fund tracking a market index like S&P 500","A government savings account","A high-risk venture fund"], ans: 1, exp: "An index fund tracks a market index (like S&P 500 or Nikkei 225), owning all stocks in it. Low fees, automatic diversification — the best choice for most investors." },
  { q: "How many months of expenses should your emergency fund cover?", opts: ["1 month","2 months","3–6 months","12+ months"], ans: 2, exp: "3–6 months of expenses is the standard recommendation. This covers job loss, medical bills, or unexpected repairs without going into debt." },
  { q: "What is 'dollar-cost averaging' (DCA)?", opts: ["Buying US dollars monthly","Investing a fixed amount regularly regardless of price","Only buying when markets are low","Converting to USD before investing"], ans: 1, exp: "DCA means investing a fixed amount (e.g. ¥30,000) every month no matter what the price is. This reduces risk of investing all at once at a market peak." },
  { q: "Which type of debt should you pay off first?", opts: ["Student loans","Mortgage","Highest interest rate debt","Oldest debt"], ans: 2, exp: "Always target the highest interest rate debt first (avalanche method). Credit cards at 20%+ APR destroy wealth faster than almost any investment can grow it." },
  { q: "What is a P/E ratio?", opts: ["Personal earnings","Price-to-earnings — how much you pay per ¥1 of profit","Percentage equity","Portfolio efficiency"], ans: 1, exp: "P/E ratio = stock price ÷ annual earnings per share. A P/E of 20 means you pay ¥20 for every ¥1 of profit. Lower P/E can mean better value, higher can mean growth expectations." },
  { q: "What is 'diversification' in investing?", opts: ["Putting all money in one great stock","Spreading investments across different assets to reduce risk","Changing investments every month","Only investing in domestic stocks"], ans: 1, exp: "Diversification spreads risk across many assets, sectors, and countries. If one investment crashes, others may hold steady. 'Don't put all eggs in one basket.'" },
  { q: "What does ETF stand for?", opts: ["Electronic Transfer Fund","Exchange-Traded Fund — trades on stock exchange like a stock","Emergency Tax Form","Equity Total Fund"], ans: 1, exp: "ETF = Exchange-Traded Fund. Like mutual funds but trade on exchanges like stocks. VOO (S&P 500 ETF) and VT (Total World ETF) are popular low-cost options." },
  { q: "Which is generally better for long-term wealth building?", opts: ["Keeping money in a bank savings account","Investing in broad index funds over time","Trading stocks actively every day","Buying lottery tickets"], ans: 1, exp: "Index funds historically return ~7–10% annually long-term. Savings accounts earn 0.1–2%. Active trading underperforms for 90%+ of investors. Time + index funds = wealth." },
];

let quizState = { current: 0, score: 0, answered: false, answers: [] };

function renderQuizTab(container) {
  quizState = { current: 0, score: 0, answered: false, answers: [] };
  container.innerHTML = `<div id="quiz-area"></div>`;
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const area = document.getElementById('quiz-area');
  if (!area) return;
  if (quizState.current >= quizQuestions.length) {
    renderQuizResult(area); return;
  }
  const q = quizQuestions[quizState.current];
  const pct = ((quizState.current) / quizQuestions.length * 100).toFixed(0);
  area.innerHTML = `
    <div class="card" style="max-width:600px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <span style="font-size:12px;color:var(--text2);">Question ${quizState.current+1} of ${quizQuestions.length}</span>
        <span style="font-family:'Space Mono',monospace;font-size:12px;color:var(--accent);">Score: ${quizState.score}/${quizState.current}</span>
      </div>
      <div class="progress-bar" style="margin-bottom:20px;"><div class="progress-fill" style="width:${pct}%;background:var(--accent);"></div></div>
      <div style="font-family:'Syne',sans-serif;font-size:18px;font-weight:700;margin-bottom:20px;line-height:1.4;">${q.q}</div>
      <div style="display:flex;flex-direction:column;gap:8px;" id="quiz-opts">
        ${q.opts.map((opt,i)=>`
          <button class="quiz-opt" onclick="answerQuiz(${i})" style="text-align:left;padding:14px 16px;border:1px solid var(--border);background:var(--bg3);border-radius:12px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:14px;cursor:pointer;transition:all 0.2s;">${opt}</button>`).join('')}
      </div>
      <div id="quiz-exp" style="display:none;background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.2);border-radius:12px;padding:14px;margin-top:16px;font-size:13px;color:var(--text2);line-height:1.6;"></div>
      <button id="quiz-next" style="display:none;margin-top:14px;" class="btn btn-primary" onclick="nextQuestion()">Next Question →</button>
    </div>
  `;
}

function answerQuiz(chosen) {
  if (quizState.answered) return;
  quizState.answered = true;
  const q = quizQuestions[quizState.current];
  const correct = chosen === q.ans;
  if (correct) quizState.score++;
  quizState.answers.push({ correct, chosen });
  const opts = document.querySelectorAll('.quiz-opt');
  opts.forEach((btn, i) => {
    btn.style.cursor = 'default';
    if (i === q.ans) btn.style.cssText += ';border-color:var(--green);background:rgba(34,197,94,0.12);color:var(--green);font-weight:600;';
    else if (i === chosen && !correct) btn.style.cssText += ';border-color:var(--red);background:rgba(239,68,68,0.12);color:var(--red);';
  });
  document.getElementById('quiz-exp').style.display = 'block';
  document.getElementById('quiz-exp').innerHTML = `<strong>${correct ? '✅ Correct!' : '❌ Incorrect.'}</strong> ${q.exp}`;
  document.getElementById('quiz-next').style.display = 'inline-flex';
}

function nextQuestion() {
  quizState.current++;
  quizState.answered = false;
  renderQuizQuestion();
}

function renderQuizResult(container) {
  const s = quizState.score, t = quizQuestions.length;
  const pct = Math.round(s/t*100);
  const grade = pct >= 80 ? { label:'Financial Expert 🏆', color:'var(--green)' }
    : pct >= 60 ? { label:'Good Understanding 📈', color:'var(--cyan)' }
    : pct >= 40 ? { label:'Learning Mode 📚', color:'var(--yellow)' }
    : { label:'Keep Studying! 💪', color:'var(--orange)' };
  container.innerHTML = `
    <div class="card" style="max-width:500px;text-align:center;padding:40px;">
      <div style="font-size:56px;margin-bottom:12px;">${pct>=80?'🏆':pct>=60?'📈':pct>=40?'📚':'💪'}</div>
      <div style="font-family:'Syne',sans-serif;font-size:24px;font-weight:800;margin-bottom:4px;">${grade.label}</div>
      <div style="font-family:'Space Mono',monospace;font-size:48px;font-weight:700;color:${grade.color};margin:16px 0;">${s}/${t}</div>
      <div style="font-size:14px;color:var(--text2);margin-bottom:24px;">${pct}% correct · ${pct>=80?'Outstanding financial literacy!':pct>=60?'Solid knowledge, keep learning!':pct>=40?'Good start — keep exploring WealthWise!':'Review the tips and try again!'}</div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:13px;" onclick="renderQuizTab(document.getElementById('quiz-area').parentElement)">🔄 Retake Quiz</button>
    </div>
  `;
}

// ── EXPORT TAB ──
function renderExportTab(container) {
  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-title">📤 Export Your Data</div>
        <p style="font-size:13px;color:var(--text2);margin-bottom:20px;">Download your financial data as CSV files you can open in Excel, Google Sheets, or Numbers.</p>

        <div style="display:flex;flex-direction:column;gap:10px;">
          <button class="btn btn-ghost" style="justify-content:flex-start;gap:12px;" onclick="exportCSV('expenses')">
            <span style="font-size:20px;">💳</span><div style="text-align:left;"><div style="font-weight:600;">Expense History</div><div style="font-size:11px;color:var(--text3);">${WW.expenses.length} transactions</div></div>
          </button>
          <button class="btn btn-ghost" style="justify-content:flex-start;gap:12px;" onclick="exportCSV('goals')">
            <span style="font-size:20px;">🎯</span><div style="text-align:left;"><div style="font-weight:600;">Goals Tracker</div><div style="font-size:11px;color:var(--text3);">${WW.goals.length} goals</div></div>
          </button>
          <button class="btn btn-ghost" style="justify-content:flex-start;gap:12px;" onclick="exportCSV('budget')">
            <span style="font-size:20px;">📊</span><div style="text-align:left;"><div style="font-weight:600;">Budget Breakdown</div><div style="font-size:11px;color:var(--text3);">Needs, wants, savings</div></div>
          </button>
          <button class="btn btn-ghost" style="justify-content:flex-start;gap:12px;" onclick="exportCSV('debts')">
            <span style="font-size:20px;">🔗</span><div style="text-align:left;"><div style="font-weight:600;">Debt Tracker</div><div style="font-size:11px;color:var(--text3);">${WW.debts.length} debts</div></div>
          </button>
          <button class="btn btn-ghost" style="justify-content:flex-start;gap:12px;" onclick="exportCSV('all')">
            <span style="font-size:20px;">📦</span><div style="text-align:left;"><div style="font-weight:600;">Full Data Backup (JSON)</div><div style="font-size:11px;color:var(--text3);">All your WealthWise data</div></div>
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">🖨️ Print Financial Report</div>
        <p style="font-size:13px;color:var(--text2);margin-bottom:16px;">Generate a printable one-page summary of your finances.</p>
        <button class="btn btn-primary" style="width:100%;justify-content:center;margin-bottom:12px;" onclick="printReport()">🖨️ Print Report</button>

        <div style="background:var(--bg3);border-radius:12px;padding:16px;font-size:12px;color:var(--text2);">
          <div style="font-weight:600;color:var(--text);margin-bottom:8px;">Report includes:</div>
          <div>✓ Monthly income & budget</div>
          <div>✓ Financial health score</div>
          <div>✓ Goals progress</div>
          <div>✓ Debt summary</div>
          <div>✓ Net worth snapshot</div>
        </div>
      </div>
    </div>
  `;
}

function exportCSV(type) {
  let csv = '', filename = '';

  if (type === 'expenses') {
    csv = 'Date,Description,Category,Amount\n' + WW.expenses.map(e => `${e.date},"${e.desc}","${e.category}",${e.amount}`).join('\n');
    filename = 'wealthwise_expenses.csv';
  } else if (type === 'goals') {
    csv = 'Name,Target,Current,Progress%,Deadline\n' + WW.goals.map(g => `"${g.name}",${g.target},${g.current},${(g.current/g.target*100).toFixed(1)},${g.deadline}`).join('\n');
    filename = 'wealthwise_goals.csv';
  } else if (type === 'budget') {
    const b = WW.budget || {};
    const rows = [
      ...((b.needItems||[]).map(i => `"${i.name}","Needs",${i.amount}`)),
      ...((b.wantItems||[]).map(i => `"${i.name}","Wants",${i.amount}`)),
      ...((b.saveItems||[]).map(i => `"${i.name}","Savings",${i.amount}`)),
    ];
    csv = 'Item,Category,Amount\n' + rows.join('\n');
    filename = 'wealthwise_budget.csv';
  } else if (type === 'debts') {
    csv = 'Name,Type,Balance,OriginalBalance,APR%,MinPayment\n' + WW.debts.map(d => `"${d.name}","${d.type}",${d.balance},${d.original},${d.rate},${d.minPayment}`).join('\n');
    filename = 'wealthwise_debts.csv';
  } else if (type === 'all') {
    const data = { user: WW.currentUser, exported: new Date().toISOString(), salary: WW.salary, currency: WW.currencyCode, goals: WW.goals, debts: WW.debts, expenses: WW.expenses, assets: WW.assets, liabilities: WW.liabilities, subscriptions: WW.subscriptions };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'wealthwise_backup.json'; a.click();
    WW.toast('Full backup downloaded!'); return;
  }

  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  WW.toast('CSV downloaded!');
}

function printReport() {
  const score = WW.healthScore();
  const { label: sLabel } = WW.scoreLabel(score);
  const totalDebt = WW.debts.reduce((a,d)=>a+d.balance,0);
  const totalAssets = WW.assets.reduce((a,i)=>a+i.value,0);
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>WealthWise Report — ${WW.currentUser}</title>
  <style>body{font-family:Arial,sans-serif;max-width:800px;margin:0 auto;padding:30px;color:#111;}
  h1{font-size:24px;margin-bottom:4px;}h2{font-size:16px;border-bottom:2px solid #7c6af7;padding-bottom:6px;color:#7c6af7;margin-top:24px;}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:16px 0;}
  .box{border:1px solid #ddd;border-radius:8px;padding:14px;text-align:center;}
  .val{font-size:20px;font-weight:700;margin:4px 0;}.lbl{font-size:11px;color:#666;text-transform:uppercase;}
  table{width:100%;border-collapse:collapse;}td,th{border:1px solid #ddd;padding:8px;font-size:13px;}th{background:#f4f4f8;}
  @media print{.no-print{display:none;}}</style></head>
  <body>
  <button class="no-print" onclick="window.print()" style="padding:10px 20px;background:#7c6af7;color:white;border:none;border-radius:8px;cursor:pointer;margin-bottom:20px;">🖨️ Print</button>
  <h1>💰 WealthWise Financial Report</h1>
  <p style="color:#666;">User: <strong>${WW.currentUser}</strong> · Generated: ${new Date().toLocaleDateString()} · Currency: ${WW.currencyCode}</p>
  <h2>Financial Snapshot</h2>
  <div class="grid">
    <div class="box"><div class="lbl">Monthly Income</div><div class="val">${WW.fmt(WW.salary)}</div></div>
    <div class="box"><div class="lbl">Health Score</div><div class="val">${score}/100 — ${sLabel}</div></div>
    <div class="box"><div class="lbl">Net Worth</div><div class="val">${WW.fmt(totalAssets - totalDebt)}</div></div>
  </div>
  <h2>Budget (50/30/20)</h2>
  <div class="grid">
    <div class="box"><div class="lbl">Needs (50%)</div><div class="val">${WW.fmt(Math.round(WW.salary*0.5))}</div></div>
    <div class="box"><div class="lbl">Wants (30%)</div><div class="val">${WW.fmt(Math.round(WW.salary*0.3))}</div></div>
    <div class="box"><div class="lbl">Savings (20%)</div><div class="val">${WW.fmt(Math.round(WW.salary*0.2))}</div></div>
  </div>
  <h2>Goals Progress</h2>
  <table><tr><th>Goal</th><th>Target</th><th>Saved</th><th>Progress</th></tr>
  ${WW.goals.map(g=>`<tr><td>${g.emoji} ${g.name}</td><td>${WW.fmt(g.target)}</td><td>${WW.fmt(g.current)}</td><td>${(g.current/g.target*100).toFixed(1)}%</td></tr>`).join('')}
  </table>
  ${WW.debts.length>0?`<h2>Debts</h2><table><tr><th>Name</th><th>Balance</th><th>APR</th><th>Min Payment</th></tr>${WW.debts.map(d=>`<tr><td>${d.name}</td><td>${WW.fmt(d.balance)}</td><td>${d.rate}%</td><td>${WW.fmt(d.minPayment)}/mo</td></tr>`).join('')}</table>`:''}
  </body></html>`);
  win.document.close();
}

// ── SALARY HISTORY TAB ──
function renderHistoryTab(container) {
  container.innerHTML = `
    <div class="card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
        <div class="card-title" style="margin-bottom:0;">📈 Salary Growth History</div>
        <button class="btn btn-primary btn-sm" onclick="openAddSalaryHistory()">+ Add Entry</button>
      </div>

      ${WW.salaryHistory.length === 0 ? `
        <div style="text-align:center;padding:30px;color:var(--text3);">
          <div style="font-size:40px;margin-bottom:10px;">📊</div>
          <div>No salary history yet. Add entries to track your income growth over time.</div>
        </div>` : `
        <div id="salary-chart" style="height:120px;margin-bottom:20px;"></div>
        <table class="data-table">
          <thead><tr><th>Month</th><th style="text-align:right;">Salary</th><th style="text-align:right;">Change</th><th></th></tr></thead>
          <tbody>
            ${WW.salaryHistory.slice().reverse().map((h,i,arr)=>{
              const prev = arr[i+1];
              const change = prev ? ((h.salary - prev.salary) / prev.salary * 100) : null;
              return `<tr>
                <td style="font-family:'Space Mono',monospace;">${h.date}</td>
                <td style="text-align:right;font-family:'Space Mono',monospace;font-weight:700;">${WW.fmt(h.salary)}</td>
                <td style="text-align:right;">${change !== null ? `<span style="color:${change>=0?'var(--green)':'var(--red)'};font-family:'Space Mono',monospace;">${change>=0?'+':''}${change.toFixed(1)}%</span>` : '—'}</td>
                <td><button onclick="deleteSalaryHistory(${WW.salaryHistory.length-1-i})" style="background:none;border:none;color:var(--text3);cursor:pointer;">×</button></td>
              </tr>`;}).join('')}
          </tbody>
        </table>`}
    </div>
  `;
  if (WW.salaryHistory.length > 1) renderSalaryChart();
}

function renderSalaryChart() {
  const el = document.getElementById('salary-chart');
  if (!el) return;
  const data = WW.salaryHistory;
  const max = Math.max(...data.map(d=>d.salary));
  const min = Math.min(...data.map(d=>d.salary));
  const range = max - min || 1;
  const w = 600, h = 120;
  const pts = data.map((d,i) => `${(i/(data.length-1))*w},${h-((d.salary-min)/range)*(h-20)}`).join(' ');
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:100%;" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--accent)" stop-opacity="0.3"/><stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
    <polygon points="${pts} ${w},${h} 0,${h}" fill="url(#sg)"/>
    <polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${data.map((d,i)=>`<circle cx="${(i/(data.length-1))*w}" cy="${h-((d.salary-min)/range)*(h-20)}" r="4" fill="var(--accent)"/>`).join('')}
  </svg>`;
}

function openAddSalaryHistory() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <div class="modal-title" style="margin-bottom:0;">Add Salary Entry</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="input-group"><label class="input-label">MONTH (YYYY-MM)</label><input type="month" class="input-field" id="sh-date" value="${new Date().toISOString().slice(0,7)}" /></div>
      <div class="input-group"><label class="input-label">MONTHLY SALARY</label><input type="number" class="input-field" id="sh-salary" value="${WW.salary}" style="font-family:'Space Mono',monospace;" /></div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmAddSalaryHistory(this)">Add Entry</button>
    </div>`;
  document.body.appendChild(overlay);
}

function confirmAddSalaryHistory(btn) {
  const date = document.getElementById('sh-date').value;
  const salary = parseFloat(document.getElementById('sh-salary').value);
  if (!date||!salary) { WW.toast('Fill all fields!','error'); return; }
  WW.salaryHistory.push({ date, salary });
  WW.salaryHistory.sort((a,b)=>a.date.localeCompare(b.date));
  WW.save();
  btn.closest('.modal-overlay').remove();
  renderHistoryTab(document.getElementById('settings-content'));
  WW.toast('Salary entry added!');
}

function deleteSalaryHistory(i) {
  WW.salaryHistory.splice(i,1); WW.save();
  renderHistoryTab(document.getElementById('settings-content'));
}

// ── BILL REMINDERS TAB ──
function renderBillsTab(container) {
  const bills = WW._get('bills', []);

  container.innerHTML = `
    <div class="card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="card-title" style="margin-bottom:0;">📅 Bill Reminders</div>
          <div style="font-size:12px;color:var(--text2);margin-top:4px;">Never miss a payment again</div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="openAddBill()">+ Add Bill</button>
      </div>

      ${bills.length === 0 ? `
        <div style="text-align:center;padding:30px;color:var(--text3);">
          <div style="font-size:40px;margin-bottom:10px;">📅</div>
          <div style="margin-bottom:16px;">No bills added yet. Add recurring bills to get reminders.</div>
          <button class="btn btn-primary" onclick="openAddBill()">+ Add First Bill</button>
        </div>` : ''}

      ${bills.map((b,i) => {
        const dueDate = new Date(new Date().getFullYear(), new Date().getMonth(), b.day);
        if (dueDate < new Date()) dueDate.setMonth(dueDate.getMonth()+1);
        const daysUntil = Math.ceil((dueDate - new Date()) / (1000*60*60*24));
        const urgent = daysUntil <= 3;
        const soon = daysUntil <= 7;
        return `
          <div style="display:flex;align-items:center;gap:12px;padding:14px;border-radius:12px;margin-bottom:8px;background:${urgent?'rgba(239,68,68,0.08)':soon?'rgba(245,158,11,0.08)':'var(--bg3)'};border:1px solid ${urgent?'rgba(239,68,68,0.2)':soon?'rgba(245,158,11,0.2)':'var(--border)'};">
            <div style="font-size:28px;width:40px;text-align:center;">${b.icon}</div>
            <div style="flex:1;">
              <div style="font-weight:600;font-size:14px;">${b.name}</div>
              <div style="font-size:12px;color:var(--text2);">Due: ${b.day}${['st','nd','rd'][((b.day+90)%100-10)%10-1]||'th'} of month · ${b.period}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-family:'Space Mono',monospace;font-weight:700;">${WW.fmt(b.amount)}</div>
              <div style="font-size:11px;color:${urgent?'var(--red)':soon?'var(--yellow)':'var(--text3)'};">${urgent?'🔴 Due soon!':soon?'🟡 '+daysUntil+' days':'✅ '+daysUntil+' days'}</div>
            </div>
            <button onclick="deleteBill(${i})" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:16px;margin-left:8px;">×</button>
          </div>`;}).join('')}

      ${bills.length > 0 ? `
        <div style="border-top:1px solid var(--border);padding-top:12px;margin-top:4px;display:flex;justify-content:space-between;">
          <span style="font-size:13px;color:var(--text2);">Total monthly bills</span>
          <span style="font-family:'Space Mono',monospace;font-weight:700;color:var(--red);">${WW.fmt(bills.reduce((a,b)=>a+b.amount,0))}</span>
        </div>` : ''}
    </div>
  `;
}

function openAddBill() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <div class="modal-title" style="margin-bottom:0;">Add Bill Reminder</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="input-group"><label class="input-label">BILL NAME</label><input type="text" class="input-field" id="bill-name" placeholder="e.g. Rent, Electricity, Car Insurance" /></div>
      <div class="input-group"><label class="input-label">ICON (emoji)</label><input type="text" class="input-field" id="bill-icon" value="💳" maxlength="2" /></div>
      <div class="input-group"><label class="input-label">AMOUNT</label><input type="number" class="input-field" id="bill-amount" placeholder="e.g. 85000" style="font-family:'Space Mono',monospace;" /></div>
      <div class="input-group"><label class="input-label">DUE DAY OF MONTH (1–31)</label><input type="number" class="input-field" id="bill-day" placeholder="e.g. 25" min="1" max="31" /></div>
      <div class="input-group"><label class="input-label">FREQUENCY</label>
        <select class="input-field" id="bill-period"><option>Monthly</option><option>Quarterly</option><option>Annually</option></select>
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmAddBill(this)">Add Bill</button>
    </div>`;
  document.body.appendChild(overlay);
}

function confirmAddBill(btn) {
  const name = document.getElementById('bill-name').value.trim();
  const icon = document.getElementById('bill-icon').value || '💳';
  const amount = parseFloat(document.getElementById('bill-amount').value);
  const day = parseInt(document.getElementById('bill-day').value);
  const period = document.getElementById('bill-period').value;
  if (!name||!amount||!day||day<1||day>31) { WW.toast('Fill all fields correctly!','error'); return; }
  const bills = WW._get('bills', []);
  bills.push({ name, icon, amount, day, period });
  WW._set('bills', bills);
  btn.closest('.modal-overlay').remove();
  renderBillsTab(document.getElementById('settings-content'));
  WW.toast('Bill reminder added!');
}

function deleteBill(i) {
  const bills = WW._get('bills', []);
  bills.splice(i,1); WW._set('bills', bills);
  renderBillsTab(document.getElementById('settings-content'));
  WW.toast('Removed!');
}
