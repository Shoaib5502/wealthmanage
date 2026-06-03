// ===== APP ROUTER + AUTH =====

const pages = {
  dashboard: renderDashboardPage,
  budget: renderBudgetPage,
  expenses: renderExpensesPage,
  invest: renderInvestPage,
  stocks: renderStocksPage,
  goals: renderGoalsPage,
  debt: renderDebtPage,
  networth: renderNetWorthPage,
  subscriptions: renderSubscriptionsPage,
  emergency: renderEmergencyPage,
  settings: renderSettingsPage,
};

let currentPage = 'dashboard';
window._currentPage = 'dashboard';

// ── NAVIGATION ──
function navigateTo(page) {
  if (!pages[page]) return;
  currentPage = page;
  window._currentPage = page;
  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.page === page));
  document.querySelectorAll('.bnav-item').forEach(l => l.classList.toggle('active', l.dataset.page === page));
  const main = document.getElementById('main-content');
  main.innerHTML = '';
  const wrapper = document.createElement('div');
  wrapper.className = 'page-enter';
  main.appendChild(wrapper);
  pages[page](wrapper);
  // Close sidebar on mobile
  if (window.innerWidth <= 700) closeSidebar();
  // Update health score in sidebar
  updateSidebarScore();
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('visible');
}

// ── SIDEBAR EVENTS ──
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', e => { e.preventDefault(); navigateTo(link.dataset.page); });
});
document.querySelectorAll('.bnav-item').forEach(link => {
  link.addEventListener('click', e => { e.preventDefault(); navigateTo(link.dataset.page); });
});
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('visible');
});
document.getElementById('sidebar-overlay').addEventListener('click', closeSidebar);

// ── THEME TOGGLE ──
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  const icons = { dark: '🌙', light: '☀️' };
  document.querySelectorAll('#theme-toggle,#theme-toggle-mobile').forEach(b => b.textContent = icons[t]);
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = cur === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  if (WW.currentUser) { WW.settings.theme = next; WW.save(); }
}
document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
document.getElementById('theme-toggle-mobile').addEventListener('click', toggleTheme);

// ── SIDEBAR SCORE ──
function updateSidebarScore() {
  if (!WW.currentUser) return;
  const score = WW.healthScore();
  const { label, color } = WW.scoreLabel(score);
  document.getElementById('user-score-display').innerHTML = `Score: <span style="color:${color};">${score}/100</span>`;
}

// ── AUTH FLOW ──
function initAuth() {
  const lastUser = WW.getLastUser();
  // Check if user exists AND has valid data
  if (lastUser && WW.userExists(lastUser)) {
    // Load user data first, then show login form
    WW.currentUser = lastUser;
    WW._loadUserData();
    showLoginForm(lastUser);
  } else {
    // Clear invalid user if exists
    localStorage.removeItem('ww_current_user');
    showAuthForm();
  }
}

function showAuthForm() {
  document.getElementById('auth-form-area').innerHTML = `
    <div class="auth-tabs">
      <button class="auth-tab active" onclick="switchAuthTab('login',this)">Sign In</button>
      <button class="auth-tab" onclick="switchAuthTab('register',this)">Create Account</button>
    </div>
    <div id="auth-login">
      <div class="input-group">
        <label class="input-label">USERNAME</label>
        <input type="text" class="input-field" id="login-user" placeholder="your username" autocomplete="username" />
      </div>
      <div style="margin-bottom:12px;">
        <div class="input-label" style="margin-bottom:10px;">PIN (4 digits)</div>
        <div class="pin-dots" id="login-dots">
          <div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div>
        </div>
        <div class="pin-pad" id="login-pad" role="application" aria-label="PIN pad"></div>
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:13px;" onclick="doLogin()">Sign In →</button>
    </div>
    <div id="auth-register" style="display:none;">
      <div class="input-group">
        <label class="input-label">CHOOSE USERNAME</label>
        <input type="text" class="input-field" id="reg-user" placeholder="e.g. tanaka_hiroshi" autocomplete="username" />
      </div>
      <div style="margin-bottom:16px;">
        <div class="input-label" style="margin-bottom:10px;">SET 4-DIGIT PIN</div>
        <div class="pin-dots" id="reg-dots">
          <div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div>
        </div>
        <div class="pin-pad" id="reg-pad" role="application" aria-label="PIN pad"></div>
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:13px;" onclick="doRegister()">Create Account 🚀</button>
    </div>
  `;
  buildPinPad('login-pad', 'login-pin', 'login-dots');
  buildPinPad('reg-pad', 'reg-pin', 'reg-dots');
}

function showLoginForm(username) {
  document.getElementById('auth-form-area').innerHTML = `
    <div style="text-align:center;margin-bottom:20px;">
      <div style="font-size:40px;margin-bottom:8px;">👋</div>
      <div style="font-family:'Syne',sans-serif;font-size:18px;font-weight:700;">Welcome back, ${username}!</div>
      <div style="font-size:13px;color:var(--text2);margin-top:4px;">Enter your PIN to continue</div>
    </div>
    <div class="pin-dots" id="quick-dots">
      <div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div>
    </div>
    <div class="pin-pad" id="quick-pad" style="margin-top:12px;"></div>
    <button class="btn btn-primary" style="width:100%;justify-content:center;padding:13px;margin-top:16px;" onclick="doQuickLogin('${username}')">Unlock →</button>
    <button class="btn btn-ghost" style="width:100%;justify-content:center;margin-top:8px;" onclick="showAuthForm()">Different account</button>
  `;
  buildPinPad('quick-pad', 'quick-pin', 'quick-dots', () => doQuickLogin(username));
}

function buildPinPad(padId, pinId, dotsId, onComplete) {
  window[pinId] = '';
  const pad = document.getElementById(padId);
  const keys = ['1','2','3','4','5','6','7','8','9','⌫','0','✓'];
  pad.innerHTML = keys.map(k => `<button class="pin-key" data-key="${k}">${k}</button>`).join('');
  if (onComplete) window['__pinCb_' + pinId] = onComplete;
  
  // Attach event listeners for both click and touch
  pad.querySelectorAll('.pin-key').forEach(btn => {
    const key = btn.dataset.key;
    const handlePress = () => pinKeyPress(key, pinId, dotsId, onComplete ? window['__pinCb_' + pinId] : null);
    btn.addEventListener('click', handlePress);
    btn.addEventListener('touchend', (e) => { e.preventDefault(); handlePress(); });
  });
}

function pinKeyPress(key, pinId, dotsId, cb) {
  let pin = window[pinId] || '';
  if (key === '⌫') pin = pin.slice(0, -1);
  else if (key === '✓') { if (cb) cb(); return; }
  else if (pin.length < 4) pin += key;
  window[pinId] = pin;
  // Update dots
  const dots = document.querySelectorAll(`#${dotsId} .pin-dot`);
  dots.forEach((d, i) => d.classList.toggle('filled', i < pin.length));
  // Auto-submit at 4
  if (pin.length === 4 && cb) setTimeout(cb, 150);
}

function switchAuthTab(tab, btn) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('auth-login').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('auth-register').style.display = tab === 'register' ? 'block' : 'none';
}

function doRegister() {
  const name = document.getElementById('reg-user').value.trim();
  const pin = window['reg-pin'] || '';
  if (!name || name.length < 2) { WW.toast('Username needs 2+ chars', 'error'); return; }
  if (pin.length !== 4) { WW.toast('Enter 4-digit PIN', 'error'); return; }
  if (WW.userExists(name)) { WW.toast('Username taken!', 'error'); return; }
  WW.createUser(name, pin);
  WW.login(name);
  bootApp();
}

function doLogin() {
  const name = document.getElementById('login-user').value.trim();
  const pin = window['login-pin'] || '';
  if (!name) { WW.toast('Enter username', 'error'); return; }
  if (!WW.userExists(name)) { WW.toast('User not found', 'error'); return; }
  if (!WW.verifyPin(name, pin)) { WW.toast('Wrong PIN', 'error'); return; }
  WW.login(name);
  bootApp();
}

function doQuickLogin(username) {
  const pin = window['quick-pin'] || '';
  if (!WW.verifyPin(username, pin)) { 
    WW.toast('Wrong PIN ❌', 'error'); 
    window['quick-pin']=''; 
    document.querySelectorAll('#quick-dots .pin-dot').forEach(d=>d.classList.remove('filled'));
    // Re-focus on PIN pad for retry
    const pad = document.getElementById('quick-pad');
    if(pad) pad.querySelector('.pin-key')?.focus();
    return; 
  }
  WW.login(username);
  bootApp();
}

function bootApp() {
  // Hide auth, show app
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app-shell').style.display = 'block';
  // Apply theme
  applyTheme(WW.settings?.theme || 'dark');
  // Set user info
  document.getElementById('user-name-display').textContent = WW.currentUser;
  document.getElementById('user-avatar').textContent = WW.currentUser.charAt(0).toUpperCase();
  // Daily tip
  document.getElementById('tip-text').textContent = WW.tips[Math.floor(Math.random() * WW.tips.length)];
  // Register service worker
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  // Show salary setup if new user
  if (!WW.salary) showSalaryModal(() => {
    if (!WW.onboarded) showOnboarding(() => navigateTo('dashboard'));
    else navigateTo('dashboard');
  });
  else navigateTo('dashboard');
}

// ── SALARY MODAL ──
function showSalaryModal(cb) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-title">💰 Set Your Monthly Salary</div>
      <p style="color:var(--text2);font-size:13px;margin-bottom:20px;">Enter your take-home pay after tax. This powers your entire financial dashboard.</p>
      <div class="input-group">
        <label class="input-label">CURRENCY</label>
        <select class="input-field" id="modal-currency">
          ${WW.currencies.map(c=>`<option value="${c.code}" data-symbol="${c.symbol}" ${c.code===WW.currencyCode?'selected':''}>${c.symbol} ${c.name}</option>`).join('')}
        </select>
      </div>
      <div class="input-group">
        <label class="input-label">MONTHLY TAKE-HOME SALARY</label>
        <input type="number" class="input-field" id="modal-salary" placeholder="e.g. 350000" style="font-family:'Space Mono',monospace;font-size:20px;" />
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:13px;" id="modal-save">Start →</button>
    </div>
  `;
  document.body.appendChild(overlay);
  document.getElementById('modal-save').addEventListener('click', () => {
    const val = parseFloat(document.getElementById('modal-salary').value);
    if (!val || val <= 0) { WW.toast('Enter a valid salary!', 'error'); return; }
    const sel = document.getElementById('modal-currency');
    WW.salary = val;
    WW.currencyCode = sel.value;
    WW.currency = sel.options[sel.selectedIndex].dataset.symbol;
    WW.budget = { needs: Math.round(val*0.5), wants: Math.round(val*0.3), saves: Math.round(val*0.2), needItems:[], wantItems:[], saveItems:[] };
    WW.salaryHistory.push({ date: new Date().toISOString().slice(0,7), salary: val });
    WW.save();
    overlay.remove();
    if (cb) cb();
  });
}

function openSalaryModal() { showSalaryModal(() => navigateTo(currentPage)); }

// ── ONBOARDING WIZARD ──
function showOnboarding(cb) {
  const steps = [
    { title: "50/30/20 Rule", icon: "📊", text: "Split your salary: 50% for needs (rent, food, transport), 30% for wants (fun, eating out), 20% for savings & investments." },
    { title: "Build Emergency Fund First", icon: "🛡️", text: "Before investing, save 3–6 months of expenses. This is your safety net against job loss or unexpected costs." },
    { title: "Invest Monthly via DCA", icon: "📈", text: "Invest a fixed amount every month in index funds (VOO, VT, eMAXIS Slim). Don't try to time the market — just stay consistent." },
    { title: "Track Your Spending", icon: "💳", text: "Log expenses daily. Awareness alone can reduce spending by 15–20%. Use the Expenses page to see where money goes." },
    { title: "You're Ready!", icon: "🚀", text: "WealthWise will track your budget, goals, investments, and financial health score. Let's build your wealth together!" },
  ];
  let step = 0;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  const render = () => {
    const s = steps[step];
    overlay.innerHTML = `
      <div class="modal" style="text-align:center;max-width:380px;">
        <div class="step-dots">${steps.map((_,i)=>`<div class="step-dot${i===step?' active':''}"></div>`).join('')}</div>
        <div style="font-size:52px;margin-bottom:16px;">${s.icon}</div>
        <div style="font-family:'Syne',sans-serif;font-size:20px;font-weight:800;margin-bottom:12px;">${s.title}</div>
        <p style="font-size:14px;color:var(--text2);line-height:1.6;margin-bottom:24px;">${s.text}</p>
        <div style="display:flex;gap:10px;">
          ${step > 0 ? `<button class="btn btn-ghost" style="flex:1;justify-content:center;" onclick="ob_back()">← Back</button>` : ''}
          <button class="btn btn-primary" style="flex:1;justify-content:center;" onclick="ob_next()">
            ${step === steps.length-1 ? '🚀 Start!' : 'Next →'}
          </button>
        </div>
      </div>
    `;
  };
  window.ob_next = () => { step < steps.length-1 ? (step++, render()) : (overlay.remove(), WW.onboarded = true, WW.save(), cb && cb()); };
  window.ob_back = () => { step > 0 && (step--, render()); };
  document.body.appendChild(overlay);
  render();
}

// ── BOOT ──
initAuth();


// V6 Safety Layer
window.addEventListener('error',e=>console.error('WW Error',e.error||e.message));
const _navigateTo=navigateTo;
navigateTo=function(page){
 try{_navigateTo(page);}catch(err){console.error(err);}
}
