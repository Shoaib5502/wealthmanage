// ===== MULTI-USER DATA STORE =====
// Each user gets their own localStorage namespace: ww_{username}_*
// This works on any hosted static site — no backend needed

const WW = {
  currentUser: null,  // set after login

  // ── USER MANAGEMENT ──
  getUsers() {
    return JSON.parse(localStorage.getItem('ww_users') || '{}');
  },
  userExists(name) {
    return !!this.getUsers()[name.toLowerCase()];
  },
  createUser(name, pin) {
    const users = this.getUsers();
    users[name.toLowerCase()] = { name, pin: this._hashPin(pin), created: Date.now() };
    localStorage.setItem('ww_users', JSON.stringify(users));
  },
  verifyPin(name, pin) {
    const users = this.getUsers();
    const u = users[name.toLowerCase()];
    return u && u.pin === this._hashPin(pin);
  },
  _hashPin(pin) {
    // Simple hash (not crypto, just obfuscation for UX)
    let h = 0;
    for (let c of pin) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h.toString(36);
  },
  login(name) {
    const users = this.getUsers();
    this.currentUser = users[name.toLowerCase()].name;
    localStorage.setItem('ww_current_user', this.currentUser);
    this._loadUserData();
  },
  logout() {
    localStorage.removeItem('ww_current_user');
    this.currentUser = null;
    location.reload();
  },
  getLastUser() {
    return localStorage.getItem('ww_current_user');
  },

  // ── PER-USER KEY ──
  _k(key) { return `ww_u_${this.currentUser}_${key}`; },

  _get(key, def) {
    const v = localStorage.getItem(this._k(key));
    if (!v) return def;
    try { return JSON.parse(v); } catch { return def; }
  },
  _set(key, val) { localStorage.setItem(this._k(key), JSON.stringify(val)); },

  // ── USER DATA ──
  _loadUserData() {
    const u = this.currentUser;
    this.salary        = this._get('salary', 0);
    this.currency      = this._get('currency', '¥');
    this.currencyCode  = this._get('currencyCode', 'JPY');
    this.budget        = this._get('budget', null);
    this.goals         = this._get('goals', this._defaultGoals());
    this.debts         = this._get('debts', []);
    this.subscriptions = this._get('subscriptions', this._defaultSubs());
    this.expenses      = this._get('expenses', []);
    this.assets        = this._get('assets', []);
    this.liabilities   = this._get('liabilities', []);
    this.salaryHistory = this._get('salaryHistory', []);
    this.streak        = this._get('streak', { count: 0, lastDate: null });
    this.settings      = this._get('settings', { theme: 'dark', notifications: true, currency: 'JPY' });
    this.onboarded     = this._get('onboarded', false);
    // Update streak
    this._updateStreak();
  },

  _defaultGoals() {
    return [
      { id: 1, name: 'Emergency Fund', emoji: '🛡️', target: 600000, current: 240000, color: '#22c55e', deadline: '2025-12' },
      { id: 2, name: 'Vacation Fund',  emoji: '✈️', target: 300000, current: 80000,  color: '#06b6d4', deadline: '2025-09' },
      { id: 3, name: 'Investment Fund',emoji: '📈', target: 1000000,current: 200000, color: '#a855f7', deadline: '2026-06' },
    ];
  },

  _defaultSubs() {
    return [
      { id: 1, name: 'Netflix',   icon: '🎬', cost: 1490,  period: 'monthly',  color: '#ef4444' },
      { id: 2, name: 'Spotify',   icon: '🎵', cost: 980,   period: 'monthly',  color: '#22c55e' },
      { id: 3, name: 'ChatGPT',   icon: '🤖', cost: 2400,  period: 'monthly',  color: '#06b6d4' },
    ];
  },

  _updateStreak() {
    const today = new Date().toDateString();
    if (!this.streak.lastDate) {
      this.streak = { count: 1, lastDate: today };
    } else if (this.streak.lastDate !== today) {
      const last = new Date(this.streak.lastDate);
      const diff = (new Date() - last) / (1000 * 60 * 60 * 24);
      if (diff < 2) this.streak.count += 1;
      else if (diff >= 2) this.streak.count = 1;
      this.streak.lastDate = today;
    }
    this._set('streak', this.streak);
  },

  save() {
    this._set('salary', this.salary);
    this._set('currency', this.currency);
    this._set('currencyCode', this.currencyCode);
    this._set('budget', this.budget);
    this._set('goals', this.goals);
    this._set('debts', this.debts);
    this._set('subscriptions', this.subscriptions);
    this._set('expenses', this.expenses);
    this._set('assets', this.assets);
    this._set('liabilities', this.liabilities);
    this._set('salaryHistory', this.salaryHistory);
    this._set('streak', this.streak);
    this._set('settings', this.settings);
    this._set('onboarded', this.onboarded);
  },

  // ── HEALTH SCORE (0–100) ──
  healthScore() {
    if (!this.salary) return 0;
    let score = 0;
    const s = this.salary;
    // Emergency fund (25pts)
    const efGoal = this.goals.find(g => g.name.toLowerCase().includes('emergency'));
    const efMonths = efGoal ? (efGoal.current / (s * 0.7)) : 0;
    score += Math.min(efMonths / 3, 1) * 25;
    // Savings rate (25pts)
    const saved = this.budget?.saves || (s * 0.2);
    score += Math.min((saved / s) / 0.2, 1) * 25;
    // Debt load (20pts)
    const totalDebt = this.debts.reduce((a, d) => a + d.balance, 0);
    score += totalDebt < s * 12 ? 20 : totalDebt < s * 24 ? 10 : 0;
    // Goals active (15pts)
    score += Math.min(this.goals.length / 3, 1) * 15;
    // Budget set (15pts)
    score += this.budget && this.budget.needItems?.length > 0 ? 15 : this.budget ? 8 : 0;
    return Math.round(score);
  },

  scoreLabel(n) {
    if (n >= 80) return { label: 'Excellent', color: 'var(--green)' };
    if (n >= 60) return { label: 'Good', color: 'var(--cyan)' };
    if (n >= 40) return { label: 'Fair', color: 'var(--yellow)' };
    return { label: 'Needs Work', color: 'var(--red)' };
  },

  // ── HELPERS ──
  fmt(n) {
    if (typeof n !== 'number') return this.currency + '0';
    return this.currency + Math.abs(n).toLocaleString(undefined, { maximumFractionDigits: 0 });
  },
  fmtPct(n) { return (n >= 0 ? '+' : '') + n.toFixed(2) + '%'; },

  toast(msg, type = 'success') {
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warn: '⚠️' };
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span>${icons[type] || '💬'}</span><span>${msg}</span>`;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  },

  confetti() {
    const canvas = document.getElementById('confetti-canvas');
    canvas.style.display = 'block';
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const pieces = Array.from({length: 120}, () => ({
      x: Math.random() * canvas.width, y: Math.random() * -canvas.height,
      w: 6 + Math.random() * 8, h: 4 + Math.random() * 4,
      r: Math.random() * Math.PI, speed: 2 + Math.random() * 4,
      vx: (Math.random() - 0.5) * 2, color: ['#7c6af7','#22c55e','#f59e0b','#06b6d4','#ef4444','#a855f7'][Math.floor(Math.random()*6)]
    }));
    let frames = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.color; ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
        ctx.restore();
        p.y += p.speed; p.x += p.vx; p.r += 0.05;
        if (p.y > canvas.height) p.y = -20;
      });
      frames++;
      if (frames < 180) requestAnimationFrame(draw);
      else { canvas.style.display = 'none'; ctx.clearRect(0, 0, canvas.width, canvas.height); }
    };
    requestAnimationFrame(draw);
  },

  // ── STATIC DATA ──
  tips: [
    "Save before you spend — pay yourself first.",
    "Index funds beat 90% of active managers long-term.",
    "Compound interest is the 8th wonder of the world.",
    "Emergency fund = 3–6 months of expenses. Non-negotiable.",
    "A budget isn't a cage — it's a map to freedom.",
    "Dollar-cost averaging beats timing the market every time.",
    "Automate savings. Discipline fails; systems win.",
    "Avoid lifestyle inflation when income rises.",
    "Diversify: never put all money in one asset.",
    "Review finances monthly. What gets measured gets managed.",
    "The best investment is in yourself: skills pay forever.",
    "Track every expense for 30 days — it changes everything.",
    "Living below your means is the secret the wealthy know.",
    "High-interest debt is the enemy. Eliminate it first.",
    "Every ¥1,000 saved today could be ¥10,000 in 30 years.",
  ],

  stocks: [
    { symbol:'AAPL', name:'Apple Inc.',       price:189.84,change:+1.23,pct:+0.65,sector:'Tech',   series:[170,175,178,172,180,185,188,186,190,189]},
    { symbol:'MSFT', name:'Microsoft Corp.',  price:378.91,change:-2.14,pct:-0.56,sector:'Tech',   series:[360,368,372,365,375,380,376,379,381,378]},
    { symbol:'NVDA', name:'NVIDIA Corp.',     price:875.40,change:+12.3,pct:+1.43,sector:'Tech',   series:[780,800,820,810,840,855,862,870,880,875]},
    { symbol:'GOOGL',name:'Alphabet Inc.',    price:163.51,change:+0.82,pct:+0.50,sector:'Tech',   series:[150,155,158,153,160,162,161,164,165,163]},
    { symbol:'AMZN', name:'Amazon.com',       price:186.42,change:-0.91,pct:-0.49,sector:'Consumer',series:[170,175,180,177,183,185,184,187,188,186]},
    { symbol:'7203', name:'Toyota Motor',     price:3420,  change:+45, pct:+1.34,sector:'Auto',   series:[3100,3150,3200,3180,3250,3300,3350,3380,3400,3420]},
    { symbol:'BTC',  name:'Bitcoin',          price:68240, change:+1280,pct:+1.91,sector:'Crypto', series:[55000,58000,60000,57000,62000,65000,67000,66000,69000,68240]},
    { symbol:'ETH',  name:'Ethereum',         price:3512,  change:-42, pct:-1.18,sector:'Crypto', series:[2800,2900,3000,2950,3100,3200,3300,3400,3550,3512]},
    { symbol:'VOO',  name:'Vanguard S&P 500', price:487.21,change:+2.31,pct:+0.48,sector:'ETF',   series:[450,458,462,455,470,475,480,484,486,487]},
    { symbol:'VT',   name:'Vanguard Total',   price:104.33,change:+0.44,pct:+0.42,sector:'ETF',   series:[95,97,99,96,101,102,103,104,105,104]},
  ],

  investments: [
    {id:'index',name:'Index Funds / ETFs',icon:'📊',color:'#7c6af7',bg:'rgba(124,106,247,0.1)',risk:'Medium',returns:'7–10% avg/yr',horizon:'5–30 years',desc:'Tracks entire market. Low fees. Best for most people.',pros:['Low cost','Diversified','Passive'],cons:['Market risk','No outperformance'],examples:['VOO','VT','eMAXIS Slim']},
    {id:'stocks',name:'Individual Stocks',icon:'📈',color:'#22c55e',bg:'rgba(34,197,94,0.1)',risk:'High',returns:'Variable',horizon:'1–10+ years',desc:'Buy specific company shares. High potential, high risk.',pros:['Outperformance possible','Dividends'],cons:['Research heavy','Concentration risk'],examples:['AAPL','Toyota','Sony']},
    {id:'bonds',name:'Bonds / Fixed Income',icon:'🏛️',color:'#06b6d4',bg:'rgba(6,182,212,0.1)',risk:'Low',returns:'1–5% avg/yr',horizon:'1–10 years',desc:'Lend to governments/corporations for steady interest.',pros:['Stable','Preserves capital'],cons:['Low returns','Inflation risk'],examples:['JGB','US Treasury']},
    {id:'realestate',name:'Real Estate / REITs',icon:'🏢',color:'#f59e0b',bg:'rgba(245,158,11,0.1)',risk:'Medium',returns:'4–8% avg/yr',horizon:'5–20 years',desc:'Property or REIT shares. Rental income + appreciation.',pros:['Tangible','Inflation hedge'],cons:['Illiquid','Management'],examples:['Japan REIT','Nomura RE']},
    {id:'crypto',name:'Cryptocurrency',icon:'₿',color:'#f97316',bg:'rgba(249,115,22,0.1)',risk:'Very High',returns:'Extremely variable',horizon:'1–5+ years',desc:'Digital assets. Highly speculative. Max 5% of portfolio.',pros:['High potential','24/7 market'],cons:['Extreme volatility','Scam risk'],examples:['BTC','ETH']},
    {id:'savings',name:'High-Yield Savings',icon:'🏦',color:'#a855f7',bg:'rgba(168,85,247,0.1)',risk:'None',returns:'0.1–5%',horizon:'Any',desc:'Safe, liquid. Good for emergency fund and short goals.',pros:['Zero risk','Instant access'],cons:['Inflation erodes value'],examples:['SBI Net Bank','Rakuten Bank']},
  ],

  expenseCategories: [
    {name:'Food',      icon:'🍜',color:'#f97316'},
    {name:'Transport', icon:'🚗',color:'#06b6d4'},
    {name:'Housing',   icon:'🏠',color:'#7c6af7'},
    {name:'Health',    icon:'💊',color:'#22c55e'},
    {name:'Shopping',  icon:'🛍️',color:'#a855f7'},
    {name:'Entertainment',icon:'🎮',color:'#f59e0b'},
    {name:'Education', icon:'📚',color:'#06b6d4'},
    {name:'Other',     icon:'📦',color:'#9090a8'},
  ],

  currencies: [
    {code:'JPY',symbol:'¥', name:'Japanese Yen'},
    {code:'USD',symbol:'$', name:'US Dollar'},
    {code:'EUR',symbol:'€', name:'Euro'},
    {code:'GBP',symbol:'£', name:'British Pound'},
    {code:'INR',symbol:'₹', name:'Indian Rupee'},
    {code:'CNY',symbol:'¥', name:'Chinese Yuan'},
    {code:'KRW',symbol:'₩', name:'Korean Won'},
    {code:'SGD',symbol:'S$',name:'Singapore Dollar'},
    {code:'AUD',symbol:'A$',name:'Australian Dollar'},
    {code:'CAD',symbol:'C$',name:'Canadian Dollar'},
  ],

  needCategories: ['Rent/Mortgage','Food & Groceries','Transport','Utilities','Insurance','Phone/Internet','Minimum Debt Payment'],
  wantCategories: ['Dining Out','Entertainment','Shopping','Subscriptions','Hobbies','Travel','Beauty/Personal'],
  saveCategories: ['Emergency Fund','Index Fund Investment','Retirement (iDeCo/NISA)','Goal Savings','Extra Debt Payment'],
};

// Simulate live stock movement
setInterval(() => {
  if (!WW.currentUser) return;
  WW.stocks.forEach(s => {
    const d = (Math.random() - 0.48) * s.price * 0.002;
    s.price = parseFloat((s.price + d).toFixed(2));
    s.change = parseFloat((s.change + d).toFixed(2));
    s.pct = parseFloat((s.change / (s.price - s.change) * 100).toFixed(2));
    s.series.push(s.price);
    if (s.series.length > 20) s.series.shift();
  });
  if (window._currentPage === 'stocks') renderStocksPage();
}, 5000);
