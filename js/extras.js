// ===== EXTRAS: Expenses, Debt, Net Worth, Subscriptions =====

// ── EXPENSES PAGE ──
function renderExpensesPage(container) {
  const allExp = WW.expenses;
  const now = new Date();
  const thisMonth = allExp.filter(e => {const d=new Date(e.date);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();});
  const monthTotal = thisMonth.reduce((a,e)=>a+e.amount,0);

  // Category totals
  const catTotals = {};
  WW.expenseCategories.forEach(c => { catTotals[c.name] = thisMonth.filter(e=>e.category===c.name).reduce((a,e)=>a+e.amount,0); });
  const maxCat = Math.max(...Object.values(catTotals), 1);

  container.innerHTML = `
    <div class="page-header">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="page-title">Expense <span>Tracker</span></div>
          <div class="page-subtitle">This month: ${WW.fmt(monthTotal)} of ${WW.fmt(WW.salary)} income</div>
        </div>
        <button class="btn btn-primary" onclick="openAddExpense()">+ Log Expense</button>
      </div>
    </div>

    <div class="grid-4 gap-bot">
      <div class="card" style="border-top:2px solid var(--red);">
        <div class="card-title">This Month</div>
        <div class="card-value" style="color:var(--red);">${WW.fmt(monthTotal)}</div>
        <div class="card-meta">${(monthTotal/WW.salary*100).toFixed(1)}% of income</div>
      </div>
      <div class="card">
        <div class="card-title">Biggest Category</div>
        <div class="card-value" style="font-size:20px;">${getBiggestCat(catTotals)}</div>
        <div class="card-meta">${WW.fmt(Math.max(...Object.values(catTotals)))}</div>
      </div>
      <div class="card">
        <div class="card-title">Transactions</div>
        <div class="card-value" style="font-size:28px;">${thisMonth.length}</div>
        <div class="card-meta">This month</div>
      </div>
      <div class="card">
        <div class="card-title">Daily Average</div>
        <div class="card-value" style="font-size:22px;">${WW.fmt(Math.round(monthTotal/now.getDate()))}</div>
        <div class="card-meta">Per day this month</div>
      </div>
    </div>

    <div class="grid-2 gap-bot">
      <!-- Spending by category -->
      <div class="card">
        <div class="card-title">Spending by Category</div>
        ${WW.expenseCategories.map(c=>{const val=catTotals[c.name]||0;return`
          <div style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
              <span>${c.icon} ${c.name}</span>
              <span style="font-family:'Space Mono',monospace;font-weight:700;color:${c.color};">${WW.fmt(val)}</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${(val/maxCat)*100}%;background:${c.color};"></div></div>
          </div>`}).join('')}
      </div>

      <!-- Spending pie (SVG) -->
      <div class="card">
        <div class="card-title">Spending Breakdown</div>
        <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;">
          <div id="spending-pie"></div>
          <div class="pie-legend" style="flex:1;">
            ${WW.expenseCategories.filter(c=>(catTotals[c.name]||0)>0).map(c=>`
              <div class="pie-item">
                <div class="pie-dot" style="background:${c.color};"></div>
                <span class="pie-name">${c.icon} ${c.name}</span>
                <span class="pie-val">${WW.fmt(catTotals[c.name]||0)}</span>
              </div>`).join('')}
            ${Object.values(catTotals).every(v=>v===0)?'<div style="color:var(--text3);font-size:13px;">No expenses this month</div>':''}
          </div>
        </div>
      </div>
    </div>

    <!-- Expense list -->
    <div class="card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:8px;">
        <div class="card-title" style="margin-bottom:0;">Recent Transactions</div>
        <div class="tabs" id="exp-tabs">
          <button class="tab active" onclick="filterExp('month',this)">This Month</button>
          <button class="tab" onclick="filterExp('all',this)">All Time</button>
        </div>
      </div>
      <div id="exp-list">${expListHTML(thisMonth)}</div>
    </div>
  `;

  renderSpendingPie('spending-pie', catTotals, monthTotal);
}

function getBiggestCat(cats) {
  let max = 0, name = 'None';
  Object.entries(cats).forEach(([k,v]) => { if (v > max) { max = v; name = k; }});
  const cat = WW.expenseCategories.find(c=>c.name===name);
  return cat ? cat.icon + ' ' + name : 'None';
}

function expListHTML(expenses) {
  if (!expenses.length) return '<div style="color:var(--text3);text-align:center;padding:20px;font-size:14px;">No expenses yet. Click + Log Expense to start.</div>';
  return `<table class="data-table">
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th style="text-align:right;">Amount</th><th></th></tr></thead>
    <tbody>${expenses.slice().reverse().map((e,i)=>{
      const cat = WW.expenseCategories.find(c=>c.name===e.category)||{icon:'📦',color:'#9090a8'};
      return`<tr>
        <td style="color:var(--text2);font-size:12px;">${e.date}</td>
        <td style="font-weight:500;">${e.desc}</td>
        <td><span class="badge" style="background:${cat.color}22;color:${cat.color};">${cat.icon} ${e.category}</span></td>
        <td style="text-align:right;font-family:'Space Mono',monospace;font-weight:700;color:var(--red);">${WW.fmt(e.amount)}</td>
        <td><button onclick="deleteExpense(${WW.expenses.indexOf(e)})" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:15px;">×</button></td>
      </tr>`;}).join('')}
    </tbody>
  </table>`;
}

function filterExp(filter, btn) {
  document.querySelectorAll('#exp-tabs .tab').forEach(t=>t.classList.remove('active'));
  btn.classList.add('active');
  const now = new Date();
  const list = filter === 'month'
    ? WW.expenses.filter(e=>{const d=new Date(e.date);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();})
    : WW.expenses;
  document.getElementById('exp-list').innerHTML = expListHTML(list);
}

function openAddExpense() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <div class="modal-title" style="margin-bottom:0;">Log Expense</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="input-group">
        <label class="input-label">DESCRIPTION</label>
        <input type="text" class="input-field" id="exp-desc" placeholder="e.g. Lunch at ramen shop" />
      </div>
      <div class="input-group">
        <label class="input-label">AMOUNT</label>
        <input type="number" class="input-field" id="exp-amount" placeholder="e.g. 1200" style="font-family:'Space Mono',monospace;" />
      </div>
      <div class="input-group">
        <label class="input-label">CATEGORY</label>
        <select class="input-field" id="exp-cat">
          ${WW.expenseCategories.map(c=>`<option>${c.icon} ${c.name}</option>`).join('')}
        </select>
      </div>
      <div class="input-group">
        <label class="input-label">DATE</label>
        <input type="date" class="input-field" id="exp-date" value="${new Date().toISOString().slice(0,10)}" />
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmAddExpense(this)">Add Expense</button>
    </div>
  `;
  document.body.appendChild(overlay);
}

function confirmAddExpense(btn) {
  const desc = document.getElementById('exp-desc').value.trim();
  const amount = parseFloat(document.getElementById('exp-amount').value);
  const catFull = document.getElementById('exp-cat').value;
  const cat = catFull.replace(/^[^\s]+\s/, ''); // strip emoji
  const date = document.getElementById('exp-date').value;
  if (!desc || !amount || amount <= 0) { WW.toast('Fill all fields!', 'error'); return; }
  WW.expenses.push({ desc, amount, category: cat, date });
  WW.save();
  btn.closest('.modal-overlay').remove();
  navigateTo('expenses');
  WW.toast('Expense logged!');
}

function deleteExpense(idx) {
  WW.expenses.splice(idx, 1);
  WW.save();
  navigateTo('expenses');
}

function renderSpendingPie(id, catTotals, total) {
  const el = document.getElementById(id);
  if (!el || !total) { if(el) el.innerHTML='<div style="width:110px;height:110px;border-radius:50%;background:var(--bg3);display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--text3);">No data</div>'; return; }
  const cats = WW.expenseCategories.filter(c=>(catTotals[c.name]||0)>0);
  const r=44, cx=55, cy=55, sw=18;
  const circ = 2*Math.PI*r;
  let offset = 0;
  let circles = '';
  cats.forEach(c => {
    const pct = catTotals[c.name]/total;
    const len = circ*pct;
    circles += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.color}" stroke-width="${sw}" stroke-dasharray="${len} ${circ-len}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" opacity="0.85"/>`;
    offset += len;
  });
  el.innerHTML = `<svg viewBox="0 0 110 110" width="110" height="110" xmlns="http://www.w3.org/2000/svg">${circles}</svg>`;
}

// ── DEBT PAGE ──
function renderDebtPage(container) {
  const totalDebt = WW.debts.reduce((a,d)=>a+d.balance,0);
  const totalMonthly = WW.debts.reduce((a,d)=>a+d.minPayment,0);

  container.innerHTML = `
    <div class="page-header">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="page-title">Debt <span>Crusher</span></div>
          <div class="page-subtitle">Track and eliminate your debts systematically</div>
        </div>
        <button class="btn btn-primary" onclick="openAddDebt()">+ Add Debt</button>
      </div>
    </div>

    <div class="grid-3 gap-bot">
      <div class="card" style="border-top:2px solid var(--red);">
        <div class="card-title">Total Debt</div>
        <div class="card-value" style="color:${totalDebt>0?'var(--red)':'var(--green)'};">${totalDebt>0?WW.fmt(totalDebt):'Debt Free! 🎉'}</div>
        <div class="card-meta">${WW.debts.length} accounts</div>
      </div>
      <div class="card">
        <div class="card-title">Monthly Min Payments</div>
        <div class="card-value" style="color:var(--yellow);">${WW.fmt(totalMonthly)}</div>
        <div class="card-meta">${(totalMonthly/WW.salary*100).toFixed(1)}% of income</div>
      </div>
      <div class="card">
        <div class="card-title">Debt-to-Income Ratio</div>
        <div class="card-value" style="color:${totalDebt/WW.salary<12?'var(--green)':'var(--red)'};">${WW.salary>0?(totalDebt/WW.salary).toFixed(1)+'x':'—'}</div>
        <div class="card-meta">${totalDebt/WW.salary<12?'Healthy (<12x)':'High (aim <12x)'}</div>
      </div>
    </div>

    ${WW.debts.length === 0 ? `
      <div class="card" style="text-align:center;padding:40px;">
        <div style="font-size:48px;margin-bottom:12px;">🎉</div>
        <div style="font-family:'Syne',sans-serif;font-size:20px;font-weight:700;margin-bottom:8px;">No Debts!</div>
        <div style="color:var(--text2);font-size:14px;">If you have loans or credit cards, add them to track payoff progress.</div>
        <button class="btn btn-primary" style="margin-top:16px;" onclick="openAddDebt()">+ Add Debt</button>
      </div>` : WW.debts.map((d,i)=>debtCardHTML(d,i)).join('')}

    <!-- Debt strategies -->
    <div class="section-title" style="margin-top:20px;">⚡ Payoff Strategies</div>
    <div class="grid-2">
      <div class="card">
        <div class="card-title" style="color:var(--accent);">❄️ Avalanche Method (Optimal)</div>
        <p style="font-size:13px;color:var(--text2);margin-bottom:12px;">Pay minimums on all debts. Put all extra money on the HIGHEST interest rate debt first. Mathematically fastest & cheapest.</p>
        <span class="badge badge-green">Saves Most Money</span>
      </div>
      <div class="card">
        <div class="card-title" style="color:var(--yellow);">⚡ Snowball Method (Motivating)</div>
        <p style="font-size:13px;color:var(--text2);margin-bottom:12px;">Pay minimums on all debts. Put extra money on the SMALLEST balance first. Quick wins keep you motivated.</p>
        <span class="badge badge-yellow">Best Psychology</span>
      </div>
    </div>
  `;
}

function debtCardHTML(d, i) {
  const monthsLeft = d.minPayment > 0 ? Math.ceil(d.balance / d.minPayment) : 999;
  const totalInterest = d.balance * (d.rate/100) * (monthsLeft/12);
  return `
    <div class="debt-card">
      <div class="debt-header">
        <div>
          <div class="debt-name">${d.name}</div>
          <div style="font-size:12px;color:var(--text2);">${d.type} · Min. ${WW.fmt(d.minPayment)}/mo</div>
        </div>
        <div style="text-align:right;">
          <div style="font-family:'Space Mono',monospace;font-size:20px;font-weight:700;color:var(--red);">${WW.fmt(d.balance)}</div>
          <div class="debt-rate">${d.rate}% APR</div>
        </div>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${Math.min(((d.original-d.balance)/d.original)*100,100)}%;background:var(--green);"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-top:4px;">
        <span>${d.balance<d.original?((d.original-d.balance)/d.original*100).toFixed(0)+'% paid off':'0% paid off'}</span>
        <span>~${monthsLeft < 999 ? monthsLeft + ' months left' : '—'}</span>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;">
        <button class="btn btn-ghost btn-sm" onclick="makeDebtPayment(${i})">💳 Pay</button>
        <button class="btn btn-ghost btn-sm" onclick="deleteDebt(${i})">🗑 Remove</button>
      </div>
    </div>`;
}

function openAddDebt() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <div class="modal-title" style="margin-bottom:0;">Add Debt</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="input-group"><label class="input-label">DEBT NAME</label><input type="text" class="input-field" id="d-name" placeholder="e.g. Credit Card, Student Loan" /></div>
      <div class="input-group"><label class="input-label">TYPE</label><select class="input-field" id="d-type"><option>Credit Card</option><option>Student Loan</option><option>Car Loan</option><option>Personal Loan</option><option>Mortgage</option><option>Other</option></select></div>
      <div class="input-group"><label class="input-label">CURRENT BALANCE</label><input type="number" class="input-field" id="d-balance" placeholder="e.g. 200000" style="font-family:'Space Mono',monospace;" /></div>
      <div class="input-group"><label class="input-label">INTEREST RATE (% APR)</label><input type="number" class="input-field" id="d-rate" placeholder="e.g. 18" step="0.1" /></div>
      <div class="input-group"><label class="input-label">MIN MONTHLY PAYMENT</label><input type="number" class="input-field" id="d-payment" placeholder="e.g. 5000" /></div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmAddDebt(this)">Add Debt</button>
    </div>`;
  document.body.appendChild(overlay);
}

function confirmAddDebt(btn) {
  const name = document.getElementById('d-name').value.trim();
  const balance = parseFloat(document.getElementById('d-balance').value);
  const rate = parseFloat(document.getElementById('d-rate').value);
  const payment = parseFloat(document.getElementById('d-payment').value);
  const type = document.getElementById('d-type').value;
  if (!name||!balance||!rate) { WW.toast('Fill all fields!','error'); return; }
  WW.debts.push({ name, type, balance, original: balance, rate, minPayment: payment||Math.round(balance*0.02) });
  WW.save();
  btn.closest('.modal-overlay').remove();
  navigateTo('debt');
  WW.toast('Debt added!');
}

function makeDebtPayment(i) {
  const d = WW.debts[i];
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-title">💳 Pay ${d.name}</div>
      <div style="background:var(--bg3);border-radius:12px;padding:14px;margin-bottom:16px;">
        <div style="font-size:12px;color:var(--text3);">Remaining balance</div>
        <div style="font-family:'Space Mono',monospace;font-size:22px;font-weight:700;color:var(--red);">${WW.fmt(d.balance)}</div>
      </div>
      <div class="input-group"><label class="input-label">PAYMENT AMOUNT</label><input type="number" class="input-field" id="pay-amount" value="${d.minPayment}" style="font-family:'Space Mono',monospace;" /></div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmDebtPayment(${i},this)">Make Payment ✓</button>
    </div>`;
  document.body.appendChild(overlay);
}

function confirmDebtPayment(i, btn) {
  const amount = parseFloat(document.getElementById('pay-amount').value);
  if (!amount||amount<=0) { WW.toast('Enter amount','error'); return; }
  WW.debts[i].balance = Math.max(WW.debts[i].balance - amount, 0);
  if (WW.debts[i].balance === 0) {
    WW.toast(`🎉 ${WW.debts[i].name} PAID OFF!`);
    WW.confetti();
  } else {
    WW.toast(`Paid ${WW.fmt(amount)} on ${WW.debts[i].name}`);
  }
  WW.save();
  btn.closest('.modal-overlay').remove();
  navigateTo('debt');
}

function deleteDebt(i) {
  if (confirm('Remove this debt?')) { WW.debts.splice(i,1); WW.save(); navigateTo('debt'); }
}

// ── NET WORTH PAGE ──
function renderNetWorthPage(container) {
  const totalAssets = WW.assets.reduce((a,i)=>a+i.value,0);
  const totalLiab = WW.liabilities.reduce((a,i)=>a+i.value,0) + WW.debts.reduce((a,d)=>a+d.balance,0);
  const netWorth = totalAssets - totalLiab;

  container.innerHTML = `
    <div class="page-header">
      <div class="page-title">Net <span>Worth</span></div>
      <div class="page-subtitle">Assets − Liabilities = Your True Wealth</div>
    </div>

    <!-- Net worth hero -->
    <div class="card gap-bot" style="text-align:center;padding:36px;background:linear-gradient(135deg,rgba(124,106,247,0.12),rgba(34,197,94,0.08));border-color:rgba(124,106,247,0.25);">
      <div style="font-size:13px;color:var(--text2);letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;">Total Net Worth</div>
      <div style="font-family:'Space Mono',monospace;font-size:48px;font-weight:700;letter-spacing:-3px;color:${netWorth>=0?'var(--green)':'var(--red)'};">${netWorth>=0?'+':''}${WW.fmt(Math.abs(netWorth))}</div>
      <div style="display:flex;justify-content:center;gap:24px;margin-top:16px;flex-wrap:wrap;">
        <div class="stat-pill"><strong style="color:var(--green);">${WW.fmt(totalAssets)}</strong> Total Assets</div>
        <div class="stat-pill"><strong style="color:var(--red);">${WW.fmt(totalLiab)}</strong> Total Liabilities</div>
      </div>
    </div>

    <div class="grid-2">
      <!-- Assets -->
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div class="card-title" style="margin-bottom:0;color:var(--green);">📈 ASSETS</div>
          <button class="btn btn-ghost btn-sm" onclick="openAddNWItem('asset')">+ Add</button>
        </div>
        ${WW.assets.length===0?'<div style="color:var(--text3);font-size:13px;text-align:center;padding:16px;">No assets yet. Add savings, investments, property...</div>':''}
        ${WW.assets.map((a,i)=>`
          <div class="nw-item">
            <div><div style="font-size:14px;font-weight:500;">${a.name}</div><div style="font-size:11px;color:var(--text3);">${a.type}</div></div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="font-family:'Space Mono',monospace;font-weight:700;color:var(--green);">${WW.fmt(a.value)}</span>
              <button onclick="deleteNWItem('asset',${i})" style="background:none;border:none;color:var(--text3);cursor:pointer;">×</button>
            </div>
          </div>`).join('')}
        <div style="border-top:2px solid var(--green);padding-top:10px;margin-top:4px;display:flex;justify-content:space-between;">
          <span style="font-size:13px;font-weight:600;">Total Assets</span>
          <span style="font-family:'Space Mono',monospace;font-weight:700;color:var(--green);">${WW.fmt(totalAssets)}</span>
        </div>
      </div>

      <!-- Liabilities -->
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div class="card-title" style="margin-bottom:0;color:var(--red);">📉 LIABILITIES</div>
          <button class="btn btn-ghost btn-sm" onclick="openAddNWItem('liability')">+ Add</button>
        </div>
        ${WW.debts.map(d=>`
          <div class="nw-item">
            <div><div style="font-size:14px;font-weight:500;">${d.name}</div><div style="font-size:11px;color:var(--text3);">${d.type} · ${d.rate}% APR</div></div>
            <span style="font-family:'Space Mono',monospace;font-weight:700;color:var(--red);">${WW.fmt(d.balance)}</span>
          </div>`).join('')}
        ${WW.liabilities.map((l,i)=>`
          <div class="nw-item">
            <div><div style="font-size:14px;font-weight:500;">${l.name}</div><div style="font-size:11px;color:var(--text3);">${l.type}</div></div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="font-family:'Space Mono',monospace;font-weight:700;color:var(--red);">${WW.fmt(l.value)}</span>
              <button onclick="deleteNWItem('liability',${i})" style="background:none;border:none;color:var(--text3);cursor:pointer;">×</button>
            </div>
          </div>`).join('')}
        ${(WW.debts.length+WW.liabilities.length)===0?'<div style="color:var(--text3);font-size:13px;text-align:center;padding:16px;">No liabilities! 🎉</div>':''}
        <div style="border-top:2px solid var(--red);padding-top:10px;margin-top:4px;display:flex;justify-content:space-between;">
          <span style="font-size:13px;font-weight:600;">Total Liabilities</span>
          <span style="font-family:'Space Mono',monospace;font-weight:700;color:var(--red);">${WW.fmt(totalLiab)}</span>
        </div>
      </div>
    </div>

    <!-- Net worth milestones -->
    <div class="section-title" style="margin-top:8px;">🏆 Net Worth Milestones</div>
    <div class="grid-4">
      ${[100000,500000,1000000,5000000].map(m=>`
        <div class="card" style="${netWorth>=m?'border-color:var(--green);background:rgba(34,197,94,0.05);':''}">
          <div style="font-size:24px;margin-bottom:6px;">${netWorth>=m?'✅':'🔒'}</div>
          <div style="font-family:'Space Mono',monospace;font-size:15px;font-weight:700;color:${netWorth>=m?'var(--green)':'var(--text3)'};">${WW.fmt(m)}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px;">${netWorth>=m?'Achieved!':'Target'}</div>
        </div>`).join('')}
    </div>
  `;
}

function openAddNWItem(type) {
  const isAsset = type === 'asset';
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <div class="modal-title" style="margin-bottom:0;">Add ${isAsset?'Asset':'Liability'}</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="input-group"><label class="input-label">NAME</label><input type="text" class="input-field" id="nw-name" placeholder="${isAsset?'e.g. NISA Portfolio':'e.g. Car Loan'}" /></div>
      <div class="input-group"><label class="input-label">TYPE</label>
        <select class="input-field" id="nw-type">
          ${isAsset
            ? ['Savings','Investment Portfolio','Property','Vehicle','Business','Other'].map(t=>`<option>${t}</option>`).join('')
            : ['Loan','Credit Card','Mortgage','Other'].map(t=>`<option>${t}</option>`).join('')}
        </select>
      </div>
      <div class="input-group"><label class="input-label">VALUE</label><input type="number" class="input-field" id="nw-value" placeholder="e.g. 500000" style="font-family:'Space Mono',monospace;" /></div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmAddNWItem('${type}',this)">Add ${isAsset?'Asset':'Liability'}</button>
    </div>`;
  document.body.appendChild(overlay);
}

function confirmAddNWItem(type, btn) {
  const name = document.getElementById('nw-name').value.trim();
  const t = document.getElementById('nw-type').value;
  const value = parseFloat(document.getElementById('nw-value').value);
  if (!name||!value) { WW.toast('Fill all fields!','error'); return; }
  (type === 'asset' ? WW.assets : WW.liabilities).push({ name, type: t, value });
  WW.save();
  btn.closest('.modal-overlay').remove();
  navigateTo('networth');
  WW.toast(`${type==='asset'?'Asset':'Liability'} added!`);
}

function deleteNWItem(type, i) {
  (type==='asset'?WW.assets:WW.liabilities).splice(i,1);
  WW.save(); navigateTo('networth');
}

// ── SUBSCRIPTIONS PAGE ──
function renderSubscriptionsPage(container) {
  const totalMonthly = WW.subscriptions.reduce((a,s)=>a+s.cost,0);
  const totalYearly = totalMonthly * 12;

  container.innerHTML = `
    <div class="page-header">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="page-title">Subscription <span>Tracker</span></div>
          <div class="page-subtitle">The silent wealth drain — ${WW.fmt(totalYearly)}/year in subscriptions</div>
        </div>
        <button class="btn btn-primary" onclick="openAddSub()">+ Add Subscription</button>
      </div>
    </div>

    <div class="grid-3 gap-bot">
      <div class="card" style="border-top:2px solid var(--red);">
        <div class="card-title">Monthly Total</div>
        <div class="card-value" style="color:var(--red);">${WW.fmt(totalMonthly)}</div>
        <div class="card-meta">${(totalMonthly/WW.salary*100).toFixed(1)}% of income</div>
      </div>
      <div class="card" style="border-top:2px solid var(--yellow);">
        <div class="card-title">Yearly Total</div>
        <div class="card-value" style="color:var(--yellow);">${WW.fmt(totalYearly)}</div>
        <div class="card-meta">What you could invest instead</div>
      </div>
      <div class="card">
        <div class="card-title">Active Subscriptions</div>
        <div class="card-value">${WW.subscriptions.length}</div>
        <div class="card-meta">${WW.subscriptions.length > 5 ? '⚠️ Consider auditing' : 'Reasonable count'}</div>
      </div>
    </div>

    <div class="card gap-bot">
      <div class="card-title">All Subscriptions</div>
      ${WW.subscriptions.length===0?'<div style="color:var(--text3);text-align:center;padding:20px;">No subscriptions. Add ones you pay for.</div>':''}
      ${WW.subscriptions.map((s,i)=>`
        <div class="sub-item">
          <div class="sub-icon" style="background:${s.color}22;">${s.icon}</div>
          <div style="flex:1;">
            <div class="sub-name">${s.name}</div>
            <div class="sub-period" style="color:var(--text3);">${s.period}</div>
          </div>
          <div style="text-align:right;">
            <div class="sub-cost" style="color:${s.color};">${WW.fmt(s.cost)}</div>
            <div class="sub-period">/month</div>
          </div>
          <button onclick="deleteSub(${i})" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:18px;margin-left:8px;">×</button>
        </div>`).join('')}
      ${totalMonthly > 0 ? `
        <div style="border-top:2px solid var(--border2);padding-top:12px;margin-top:4px;display:flex;justify-content:space-between;">
          <span style="font-weight:600;">Total Monthly</span>
          <span style="font-family:'Space Mono',monospace;font-weight:700;color:var(--red);">${WW.fmt(totalMonthly)}</span>
        </div>` : ''}
    </div>

    <!-- Opportunity cost -->
    <div class="card" style="background:linear-gradient(135deg,rgba(124,106,247,0.08),transparent);border-color:rgba(124,106,247,0.2);">
      <div class="card-title">💡 Opportunity Cost of Subscriptions</div>
      <p style="font-size:13px;color:var(--text2);margin-bottom:14px;">If you invested your ${WW.fmt(totalMonthly)}/month subscription cost instead:</p>
      <div class="grid-3">
        ${[5,10,20].map(y=>`
          <div style="background:var(--bg3);border-radius:10px;padding:14px;text-align:center;">
            <div style="font-size:12px;color:var(--text3);">${y} years</div>
            <div style="font-family:'Space Mono',monospace;font-size:18px;font-weight:700;color:var(--accent);">${WW.fmt(Math.round(fvCalc(totalMonthly,8,y)))}</div>
          </div>`).join('')}
      </div>
    </div>
  `;
}

function fvCalc(m,r,y){const rate=r/100/12,n=y*12;return m*((Math.pow(1+rate,n)-1)/rate)*(1+rate);}

function openAddSub() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <div class="modal-title" style="margin-bottom:0;">Add Subscription</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="input-group"><label class="input-label">SERVICE NAME</label><input type="text" class="input-field" id="sub-name" placeholder="e.g. Netflix, Gym, Adobe" /></div>
      <div class="input-group"><label class="input-label">ICON (emoji)</label><input type="text" class="input-field" id="sub-icon" value="📱" maxlength="2" /></div>
      <div class="input-group"><label class="input-label">MONTHLY COST</label><input type="number" class="input-field" id="sub-cost" placeholder="e.g. 1490" style="font-family:'Space Mono',monospace;" /></div>
      <div class="input-group"><label class="input-label">COLOR (hex)</label><input type="color" class="input-field" id="sub-color" value="#7c6af7" style="height:44px;padding:6px;" /></div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmAddSub(this)">Add Subscription</button>
    </div>`;
  document.body.appendChild(overlay);
}

function confirmAddSub(btn) {
  const name = document.getElementById('sub-name').value.trim();
  const icon = document.getElementById('sub-icon').value || '📱';
  const cost = parseFloat(document.getElementById('sub-cost').value);
  const color = document.getElementById('sub-color').value;
  if (!name||!cost) { WW.toast('Fill all fields!','error'); return; }
  WW.subscriptions.push({ id: Date.now(), name, icon, cost, period:'monthly', color });
  WW.save();
  btn.closest('.modal-overlay').remove();
  navigateTo('subscriptions');
  WW.toast('Subscription added!');
}

function deleteSub(i) {
  WW.subscriptions.splice(i,1); WW.save(); navigateTo('subscriptions');
  WW.toast('Removed!');
}

// ===== PORTFOLIO TRACKER =====
// Accessed from Markets page

function renderPortfolioSection(container) {
  const portfolio = WW._get('portfolio', []);
  const total = portfolio.reduce((a,h) => {
    const stock = WW.stocks.find(s => s.symbol === h.symbol);
    return a + (stock ? stock.price * h.shares : h.buyPrice * h.shares);
  }, 0);
  const totalCost = portfolio.reduce((a,h) => a + h.buyPrice * h.shares, 0);
  const gain = total - totalCost;

  container.innerHTML = `
    <div class="card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="card-title" style="margin-bottom:0;">💼 My Portfolio</div>
          ${total > 0 ? `<div style="font-family:'Space Mono',monospace;font-size:20px;font-weight:700;color:${gain>=0?'var(--green)':'var(--red)'};margin-top:4px;">${WW.fmt(Math.round(total))} <span style="font-size:13px;color:${gain>=0?'var(--green)':'var(--red)'};">(${gain>=0?'+':''}${WW.fmt(Math.round(gain))} / ${totalCost>0?(gain/totalCost*100).toFixed(1):'0'}%)</span></div>` : ''}
        </div>
        <button class="btn btn-ghost btn-sm" onclick="openAddHolding()">+ Add Holding</button>
      </div>

      ${portfolio.length === 0 ? `
        <div style="text-align:center;padding:24px;color:var(--text3);font-size:13px;">
          Track your stock holdings. Add positions to see live P&L.
        </div>` : `
        <table class="data-table">
          <thead><tr><th>Symbol</th><th>Shares</th><th>Avg Buy</th><th style="text-align:right;">Current</th><th style="text-align:right;">Value</th><th style="text-align:right;">P&L</th><th></th></tr></thead>
          <tbody>
            ${portfolio.map((h,i) => {
              const stock = WW.stocks.find(s => s.symbol === h.symbol);
              const curr = stock ? stock.price : h.buyPrice;
              const value = curr * h.shares;
              const cost = h.buyPrice * h.shares;
              const pl = value - cost;
              const plPct = (pl/cost*100).toFixed(1);
              return `<tr>
                <td style="font-family:'Space Mono',monospace;font-weight:700;">${h.symbol}</td>
                <td>${h.shares}</td>
                <td style="font-family:'Space Mono',monospace;">${h.symbol.includes('7')||h.symbol==='BTC'||h.symbol==='ETH'?'¥':'$'}${h.buyPrice.toLocaleString()}</td>
                <td style="text-align:right;font-family:'Space Mono',monospace;">${curr.toLocaleString()}</td>
                <td style="text-align:right;font-family:'Space Mono',monospace;font-weight:700;">${WW.fmt(Math.round(value))}</td>
                <td style="text-align:right;font-family:'Space Mono',monospace;font-size:12px;color:${pl>=0?'var(--green)':'var(--red)'};">${pl>=0?'+':''}${WW.fmt(Math.round(pl))}<br><span style="font-size:10px;">${plPct}%</span></td>
                <td><button onclick="deleteHolding(${i})" style="background:none;border:none;color:var(--text3);cursor:pointer;">×</button></td>
              </tr>`;}).join('')}
          </tbody>
        </table>`}
    </div>
  `;
}

function openAddHolding() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <div class="modal-title" style="margin-bottom:0;">Add Portfolio Holding</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="input-group">
        <label class="input-label">STOCK SYMBOL</label>
        <select class="input-field" id="hold-symbol">
          ${WW.stocks.map(s=>`<option value="${s.symbol}">${s.symbol} — ${s.name}</option>`).join('')}
          <option value="__custom">Custom symbol...</option>
        </select>
      </div>
      <div id="hold-custom-wrap" style="display:none;">
        <div class="input-group"><label class="input-label">CUSTOM SYMBOL</label><input type="text" class="input-field" id="hold-custom" placeholder="e.g. TSLA" style="text-transform:uppercase;" /></div>
      </div>
      <div class="input-group"><label class="input-label">NUMBER OF SHARES</label><input type="number" class="input-field" id="hold-shares" placeholder="e.g. 10" step="0.001" style="font-family:'Space Mono',monospace;" /></div>
      <div class="input-group"><label class="input-label">AVERAGE BUY PRICE</label><input type="number" class="input-field" id="hold-price" placeholder="e.g. 450" style="font-family:'Space Mono',monospace;" /></div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmAddHolding(this)">Add Holding</button>
    </div>`;
  document.body.appendChild(overlay);
  document.getElementById('hold-symbol').addEventListener('change', function() {
    document.getElementById('hold-custom-wrap').style.display = this.value === '__custom' ? 'block' : 'none';
    const stock = WW.stocks.find(s => s.symbol === this.value);
    if (stock) document.getElementById('hold-price').value = stock.price;
  });
}

function confirmAddHolding(btn) {
  const selVal = document.getElementById('hold-symbol').value;
  const symbol = selVal === '__custom' ? document.getElementById('hold-custom').value.toUpperCase().trim() : selVal;
  const shares = parseFloat(document.getElementById('hold-shares').value);
  const buyPrice = parseFloat(document.getElementById('hold-price').value);
  if (!symbol||!shares||!buyPrice) { WW.toast('Fill all fields!','error'); return; }
  const portfolio = WW._get('portfolio', []);
  portfolio.push({ symbol, shares, buyPrice });
  WW._set('portfolio', portfolio);
  btn.closest('.modal-overlay').remove();
  navigateTo('stocks');
  WW.toast(`${symbol} added to portfolio!`);
}

function deleteHolding(i) {
  const portfolio = WW._get('portfolio', []);
  portfolio.splice(i,1); WW._set('portfolio', portfolio);
  navigateTo('stocks');
}

// ===== ALERTS / NOTIFICATIONS PANEL =====
function getAlerts() {
  const alerts = [];
  if (!WW.currentUser) return alerts;

  const s = WW.salary;

  // Emergency fund check
  const efGoal = WW.goals.find(g => g.name.toLowerCase().includes('emergency'));
  if (!efGoal || efGoal.current < s * 3) {
    alerts.push({ type:'warn', icon:'🛡️', title:'Emergency Fund Low', msg:`You need ${WW.fmt(s*3)} (3 months). Currently: ${efGoal ? WW.fmt(efGoal.current) : WW.fmt(0)}`, action:'emergency' });
  }

  // High interest debt
  const highDebt = WW.debts.filter(d => d.rate >= 15);
  if (highDebt.length > 0) {
    alerts.push({ type:'error', icon:'💳', title:'High-Interest Debt Alert', msg:`${highDebt.map(d=>d.name).join(', ')} has ${highDebt[0].rate}% APR. Pay this off before investing!`, action:'debt' });
  }

  // Goals almost reached
  WW.goals.forEach(g => {
    const pct = g.current / g.target;
    if (pct >= 0.9 && pct < 1) alerts.push({ type:'success', icon:g.emoji, title:`${g.name} Almost Done!`, msg:`You're ${(pct*100).toFixed(0)}% there — only ${WW.fmt(g.target-g.current)} more to go!`, action:'goals' });
  });

  // Overdue goals
  WW.goals.forEach(g => {
    if (g.deadline && new Date(g.deadline) < new Date() && g.current < g.target) {
      alerts.push({ type:'warn', icon:'⏰', title:`${g.name} Overdue`, msg:`Target date was ${g.deadline}. ${WW.fmt(g.target-g.current)} still remaining.`, action:'goals' });
    }
  });

  // Bills due soon
  const bills = WW._get('bills', []);
  bills.forEach(b => {
    const dueDate = new Date(new Date().getFullYear(), new Date().getMonth(), b.day);
    if (dueDate < new Date()) dueDate.setMonth(dueDate.getMonth()+1);
    const days = Math.ceil((dueDate - new Date()) / (1000*60*60*24));
    if (days <= 5) alerts.push({ type:'warn', icon:b.icon, title:`${b.name} Due in ${days} day${days!==1?'s':''}`, msg:`${WW.fmt(b.amount)} due on the ${b.day}th`, action:'settings' });
  });

  // Subscription cost check
  const subTotal = WW.subscriptions.reduce((a,s)=>a+s.cost,0);
  if (subTotal > s * 0.05) {
    alerts.push({ type:'info', icon:'🔄', title:'Subscriptions are 5%+ of income', msg:`You spend ${WW.fmt(subTotal)}/month on subscriptions. Consider auditing.`, action:'subscriptions' });
  }

  // No budget items
  if (WW.budget && (!WW.budget.needItems || WW.budget.needItems.length === 0)) {
    alerts.push({ type:'info', icon:'📊', title:'Budget Not Detailed', msg:'Add specific items to your budget for better tracking.', action:'budget' });
  }

  return alerts;
}

function showAlertsPanel() {
  const alerts = getAlerts();
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal" style="max-width:500px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <div class="modal-title" style="margin-bottom:0;">🔔 Smart Alerts (${alerts.length})</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      ${alerts.length === 0 ? `
        <div style="text-align:center;padding:30px;">
          <div style="font-size:48px;margin-bottom:12px;">✅</div>
          <div style="font-family:'Syne',sans-serif;font-size:18px;font-weight:700;margin-bottom:6px;">All Clear!</div>
          <div style="color:var(--text2);font-size:13px;">No alerts. Your finances look healthy!</div>
        </div>` :
        alerts.map(a => `
          <div style="display:flex;gap:12px;padding:14px;border-radius:12px;margin-bottom:8px;background:${a.type==='error'?'rgba(239,68,68,0.08)':a.type==='warn'?'rgba(245,158,11,0.08)':a.type==='success'?'rgba(34,197,94,0.08)':'rgba(6,182,212,0.08)'};border:1px solid ${a.type==='error'?'rgba(239,68,68,0.2)':a.type==='warn'?'rgba(245,158,11,0.2)':a.type==='success'?'rgba(34,197,94,0.2)':'rgba(6,182,212,0.2)'};">
            <span style="font-size:24px;">${a.icon}</span>
            <div style="flex:1;">
              <div style="font-weight:600;font-size:13px;margin-bottom:3px;">${a.title}</div>
              <div style="font-size:12px;color:var(--text2);">${a.msg}</div>
            </div>
            <button class="btn btn-ghost btn-sm" onclick="this.closest('.modal-overlay').remove();navigateTo('${a.action}')">Go →</button>
          </div>`).join('')}
    </div>
  `;
  document.body.appendChild(overlay);
}
