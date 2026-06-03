// ===== EMERGENCY FUND PAGE =====
function renderEmergencyPage(container) {
  const monthlyExpenses = Math.round(WW.salary * 0.7); // assume 70% expenses
  const target3 = monthlyExpenses * 3;
  const target6 = monthlyExpenses * 6;
  const efGoal = WW.goals.find(g => g.name.toLowerCase().includes('emergency')) || { current: 0, target: target3 };
  const current = efGoal.current;
  const pct3 = Math.min((current / target3) * 100, 100);
  const pct6 = Math.min((current / target6) * 100, 100);

  const level = current >= target6 ? 'excellent' : current >= target3 ? 'good' : current >= monthlyExpenses ? 'building' : 'critical';
  const levelColors = { excellent: 'var(--green)', good: 'var(--cyan)', building: 'var(--yellow)', critical: 'var(--red)' };
  const levelLabels = { excellent: '🛡️ Excellent — Fully Protected', good: '✅ Good — 3 Months Covered', building: '📈 Building — Keep Going!', critical: '⚠️ Critical — Priority #1' };

  container.innerHTML = `
    <div class="page-header">
      <div class="page-title">Emergency <span>Fund</span></div>
      <div class="page-subtitle">Your financial safety net — first priority before investing</div>
    </div>

    <!-- Status card -->
    <div class="card" style="margin-bottom:24px;border-color:${levelColors[level]};background:linear-gradient(135deg,rgba(0,0,0,0.3),rgba(0,0,0,0.1));">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:20px;">
        <div>
          <div style="font-size:13px;color:var(--text2);margin-bottom:4px;">Current Status</div>
          <div style="font-family:var(--font-display);font-size:22px;font-weight:800;color:${levelColors[level]};">${levelLabels[level]}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-family:var(--font-mono);font-size:36px;font-weight:700;color:${levelColors[level]};">${WW.fmt(current)}</div>
          <div style="font-size:13px;color:var(--text2);">saved so far</div>
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
          <span>3-Month Target: ${WW.fmt(target3)}</span>
          <span style="color:${levelColors[level]};">${pct3.toFixed(0)}%</span>
        </div>
        <div class="emergency-meter"><div class="emergency-fill" style="width:${pct3}%;"></div></div>
      </div>

      <div>
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
          <span>6-Month Target: ${WW.fmt(target6)}</span>
          <span style="color:${levelColors[level]};">${pct6.toFixed(0)}%</span>
        </div>
        <div class="emergency-meter"><div class="emergency-fill" style="width:${pct6}%;"></div></div>
      </div>
    </div>

    <!-- How much needed calculator -->
    <div class="grid-2" style="margin-bottom:24px;">
      <div class="card">
        <div class="card-title">Calculate Your Target</div>
        <div class="input-group">
          <label class="input-label">MONTHLY EXPENSES</label>
          <input type="number" class="input-field" id="ef-expenses" value="${monthlyExpenses}" oninput="updateEFCalc()" style="font-family:var(--font-mono);" />
        </div>
        <div class="input-group">
          <label class="input-label">MONTHS COVERAGE GOAL</label>
          <select class="input-field" id="ef-months" onchange="updateEFCalc()">
            <option value="3">3 months (standard)</option>
            <option value="6" selected>6 months (recommended)</option>
            <option value="9">9 months (aggressive)</option>
            <option value="12">12 months (max security)</option>
          </select>
        </div>
        <div style="background:var(--bg3);border-radius:12px;padding:16px;margin-top:8px;">
          <div style="font-size:12px;color:var(--text3);margin-bottom:4px;">YOUR TARGET</div>
          <div style="font-family:var(--font-mono);font-size:28px;font-weight:700;color:var(--green);" id="ef-target-display">${WW.fmt(target6)}</div>
          <div style="font-size:12px;color:var(--text3);margin-top:4px;" id="ef-monthly-needed">
            ${WW.fmt(Math.max(target6 - current, 0))} more needed
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Time to Reach Goal</div>
        <div id="ef-timeline"></div>
      </div>
    </div>

    <!-- What to keep it in -->
    <div class="section-title">🏦 Where to Keep Your Emergency Fund</div>
    <div class="grid-3">
      ${efAccountHTML('High-Yield Savings', '🏦', 'var(--green)', 'Best choice. Easy access, some interest. SBI Net Bank (0.2%), Rakuten Bank, or US HYS (4–5%).', '★★★★★', 'Top Pick')}
      ${efAccountHTML('Money Market Fund', '📊', 'var(--cyan)', 'Slightly higher returns than savings. Still very liquid. Available via most brokers.', '★★★★☆', 'Good Option')}
      ${efAccountHTML('Short-term Bond ETF', '🏛️', 'var(--yellow)', 'For larger emergency funds (6+ months). Keep 3-month portion liquid, rest here.', '★★★☆☆', 'Advanced')}
      ${efAccountHTML('Under Your Mattress', '😰', 'var(--red)', 'Loses value to inflation. No interest. Risk of theft/fire. AVOID for large amounts.', '★☆☆☆☆', 'Avoid')}
      ${efAccountHTML('Checking Account', '💳', 'var(--yellow)', 'Acceptable for 1-month buffer. Zero interest. But instant access. OK for first month only.', '★★☆☆☆', 'Acceptable')}
      ${efAccountHTML('Investments / Stocks', '📈', 'var(--red)', 'NEVER. Market might crash exactly when you need the money. Emergency fund must be stable.', '★☆☆☆☆', 'Never!')}
    </div>

    <!-- Update EF balance -->
    <div class="card" style="margin-top:8px;">
      <div class="card-title">Update Emergency Fund Balance</div>
      <div style="display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;">
        <div style="flex:1;min-width:200px;">
          <div class="input-label">CURRENT BALANCE</div>
          <input type="number" class="input-field" id="ef-balance-input" value="${current}" style="font-family:var(--font-mono);font-size:18px;" />
        </div>
        <button class="btn btn-primary" onclick="updateEFBalance()">Update Balance</button>
      </div>
    </div>

    <!-- Rules -->
    <div class="section-title" style="margin-top:20px;">📜 Emergency Fund Rules</div>
    <div class="grid-2">
      <div>
        ${efRuleHTML('✅', 'Build this BEFORE investing', 'Having an emergency fund prevents you from selling investments at a loss during bad times.', 'var(--green)')}
        ${efRuleHTML('✅', 'Keep it completely separate', 'Use a different bank from your daily account so you\'re not tempted to dip into it.', 'var(--green)')}
        ${efRuleHTML('✅', 'Replenish immediately after use', 'If you use any of it, make recovering the fund your #1 financial priority.', 'var(--cyan)')}
      </div>
      <div>
        ${efRuleHTML('❌', 'Do NOT invest it', 'Stocks, crypto, or anything volatile is completely wrong for emergency funds.', 'var(--red)')}
        ${efRuleHTML('❌', 'Do NOT use it for planned expenses', 'This is for true emergencies — job loss, medical, urgent repairs. Not vacations.', 'var(--red)')}
        ${efRuleHTML('❌', 'Do NOT stop once you hit 3 months', 'Build to 6 months. More is better. 12 months if you have variable income.', 'var(--yellow)')}
      </div>
    </div>
  `;

  updateEFCalc();
}

function efAccountHTML(name, icon, color, desc, stars, badge) {
  return `
    <div class="card" style="border-top:2px solid ${color};">
      <div style="font-size:28px;margin-bottom:10px;">${icon}</div>
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
        <span style="font-weight:600;font-size:14px;">${name}</span>
        <span class="badge" style="background:${color}22;color:${color};font-size:9px;">${badge}</span>
      </div>
      <div style="font-size:12px;color:var(--text2);line-height:1.5;margin-bottom:8px;">${desc}</div>
      <div style="font-size:13px;">${stars}</div>
    </div>
  `;
}

function efRuleHTML(icon, title, desc, color) {
  return `
    <div style="display:flex;gap:10px;margin-bottom:14px;align-items:flex-start;">
      <span style="font-size:16px;">${icon}</span>
      <div>
        <div style="font-size:13px;font-weight:600;color:${color};margin-bottom:2px;">${title}</div>
        <div style="font-size:12px;color:var(--text2);line-height:1.5;">${desc}</div>
      </div>
    </div>
  `;
}

function updateEFCalc() {
  const expenses = parseFloat(document.getElementById('ef-expenses')?.value) || WW.salary * 0.7;
  const months = parseInt(document.getElementById('ef-months')?.value) || 6;
  const target = expenses * months;
  const efGoal = WW.goals.find(g => g.name.toLowerCase().includes('emergency')) || { current: 0 };
  const current = efGoal.current;
  const remaining = Math.max(target - current, 0);
  const monthlySave = Math.round(WW.salary * 0.2 * 0.4); // 40% of savings pot
  const monthsToGoal = monthlySave > 0 ? Math.ceil(remaining / monthlySave) : 99;

  const el = document.getElementById('ef-target-display');
  const el2 = document.getElementById('ef-monthly-needed');
  if (el) el.textContent = WW.fmt(target);
  if (el2) el2.textContent = WW.fmt(remaining) + ' more needed';

  // Timeline
  const timeline = document.getElementById('ef-timeline');
  if (timeline) {
    timeline.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div style="background:var(--bg3);border-radius:10px;padding:14px;">
          <div style="font-size:12px;color:var(--text3);">Monthly savings toward EF</div>
          <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:var(--accent);">${WW.fmt(monthlySave)}/month</div>
        </div>
        <div style="background:var(--bg3);border-radius:10px;padding:14px;">
          <div style="font-size:12px;color:var(--text3);">Time to reach ${months}-month target</div>
          <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:var(--green);">${monthsToGoal <= 0 ? '✅ Done!' : monthsToGoal + ' months'}</div>
          ${monthsToGoal > 0 && monthsToGoal < 999 ? `<div style="font-size:11px;color:var(--text3);margin-top:2px;">~${Math.ceil(monthsToGoal/12 * 10)/10} years</div>` : ''}
        </div>
        <div style="background:var(--bg3);border-radius:10px;padding:14px;">
          <div style="font-size:12px;color:var(--text3);">Remaining to save</div>
          <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:${remaining <= 0 ? 'var(--green)' : 'var(--yellow)'};">${remaining <= 0 ? '✅ Fully funded!' : WW.fmt(remaining)}</div>
        </div>
      </div>
    `;
  }
}

function updateEFBalance() {
  const val = parseFloat(document.getElementById('ef-balance-input').value);
  if (isNaN(val) || val < 0) { WW.toast('Enter valid balance!', 'error'); return; }
  const idx = WW.goals.findIndex(g => g.name.toLowerCase().includes('emergency'));
  if (idx >= 0) {
    WW.goals[idx].current = val;
  } else {
    const monthlyExpenses = WW.salary * 0.7;
    WW.goals.unshift({ id: Date.now(), name: 'Emergency Fund', emoji: '🛡️', target: monthlyExpenses * 6, current: val, color: '#22c55e', deadline: '2026-12' });
  }
  WW.save();
  navigateTo('emergency');
  WW.toast('Emergency fund updated!');
}
