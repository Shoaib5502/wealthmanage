// ===== GOALS PAGE =====
function renderGoalsPage(container) {
  const totalTarget = WW.goals.reduce((a, g) => a + g.target, 0);
  const totalSaved = WW.goals.reduce((a, g) => a + g.current, 0);

  container.innerHTML = `
    <div class="page-header">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="page-title">Financial <span>Goals</span></div>
          <div class="page-subtitle">Track progress toward what matters most</div>
        </div>
        <button class="btn btn-primary" onclick="openAddGoal()">+ New Goal</button>
      </div>
    </div>

    <!-- Summary -->
    <div class="grid-3" style="margin-bottom:24px;">
      <div class="card">
        <div class="card-title">Total Goals</div>
        <div class="card-value" style="color:var(--accent);">${WW.goals.length}</div>
        <div class="card-meta">Active financial goals</div>
      </div>
      <div class="card">
        <div class="card-title">Total Saved</div>
        <div class="card-value" style="color:var(--green);">${WW.fmt(totalSaved)}</div>
        <div class="card-meta">Across all goals</div>
      </div>
      <div class="card">
        <div class="card-title">Total Target</div>
        <div class="card-value" style="color:var(--cyan);">${WW.fmt(totalTarget)}</div>
        <div class="card-meta">${((totalSaved / totalTarget) * 100).toFixed(0)}% achieved overall</div>
      </div>
    </div>

    <!-- Overall progress -->
    <div class="card" style="margin-bottom:24px;">
      <div class="card-title">Overall Progress</div>
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px;">
        <span>${WW.fmt(totalSaved)} saved</span>
        <span style="color:var(--text2);">${WW.fmt(totalTarget)} target</span>
      </div>
      <div style="height:12px;background:var(--bg3);border-radius:100px;overflow:hidden;">
        <div style="height:100%;width:${Math.min((totalSaved/totalTarget)*100,100)}%;background:linear-gradient(90deg,var(--accent),var(--green));border-radius:100px;transition:width 1s;"></div>
      </div>
      <div style="font-size:12px;color:var(--text3);margin-top:6px;">${((totalSaved/totalTarget)*100).toFixed(1)}% of total target reached</div>
    </div>

    <!-- Goals grid -->
    <div class="grid-3">
      ${WW.goals.map((g, i) => goalCardHTML(g, i)).join('')}
    </div>

    <!-- Goal tips -->
    <div class="section-title" style="margin-top:8px;">🎯 Smart Goal Strategies</div>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">SMART Goals Framework</div>
        ${smartGoalsHTML()}
      </div>
      <div class="card">
        <div class="card-title">Priority Order for Goals</div>
        ${priorityHTML()}
      </div>
    </div>
  `;
}

function goalCardHTML(g, idx) {
  const pct = Math.min((g.current / g.target) * 100, 100);
  const remaining = g.target - g.current;
  const monthly = Math.round(WW.salary * 0.2);
  const monthsLeft = remaining > 0 ? Math.ceil(remaining / (monthly / WW.goals.length)) : 0;

  return `
    <div class="goal-card">
      <span class="goal-emoji">${g.emoji}</span>
      <div class="goal-name">${g.name}</div>
      <div style="font-size:12px;color:var(--text3);margin-bottom:10px;">Target: ${g.deadline}</div>
      <div class="goal-amounts">
        <span><span class="goal-current">${WW.fmt(g.current)}</span> saved</span>
        <span>${WW.fmt(g.target)} goal</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${pct}%;background:${g.color};"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:12px;color:var(--text3);">
        <span>${pct.toFixed(1)}% complete</span>
        <span>${monthsLeft > 0 ? '~' + monthsLeft + ' months left' : '✅ Complete!'}</span>
      </div>
      <div style="display:flex;gap:8px;margin-top:14px;">
        <button class="btn btn-ghost" style="flex:1;justify-content:center;font-size:12px;padding:7px;" onclick="addToGoal(${idx})">+ Add Funds</button>
        <button class="btn btn-ghost" style="padding:7px 12px;font-size:12px;" onclick="deleteGoal(${idx})">🗑</button>
      </div>
    </div>
  `;
}

function openAddGoal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
        <div class="modal-title" style="margin-bottom:0;">Add New Goal</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="input-group">
        <label class="input-label">GOAL NAME</label>
        <input type="text" class="input-field" id="goal-name" placeholder="e.g. New Car, House Down Payment..." />
      </div>
      <div class="input-group">
        <label class="input-label">EMOJI ICON</label>
        <input type="text" class="input-field" id="goal-emoji" placeholder="🏠" maxlength="2" value="🎯" />
      </div>
      <div class="input-group">
        <label class="input-label">TARGET AMOUNT</label>
        <input type="number" class="input-field" id="goal-target" placeholder="e.g. 500000" style="font-family:var(--font-mono);" />
      </div>
      <div class="input-group">
        <label class="input-label">ALREADY SAVED</label>
        <input type="number" class="input-field" id="goal-current" placeholder="0" style="font-family:var(--font-mono);" />
      </div>
      <div class="input-group">
        <label class="input-label">TARGET DATE</label>
        <input type="month" class="input-field" id="goal-deadline" />
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmAddGoal(this)">Create Goal</button>
    </div>
  `;
  document.body.appendChild(overlay);
}

function confirmAddGoal(btn) {
  const name = document.getElementById('goal-name').value;
  const emoji = document.getElementById('goal-emoji').value || '🎯';
  const target = parseFloat(document.getElementById('goal-target').value);
  const current = parseFloat(document.getElementById('goal-current').value) || 0;
  const deadline = document.getElementById('goal-deadline').value || '2026-12';

  if (!name || !target || target <= 0) { WW.toast('Fill all required fields!', 'error'); return; }

  const colors = ['#7c6af7', '#22c55e', '#06b6d4', '#f59e0b', '#f97316', '#a855f7'];
  WW.goals.push({
    id: Date.now(),
    name, emoji, target, current,
    color: colors[WW.goals.length % colors.length],
    deadline,
  });
  WW.save();
  btn.closest('.modal-overlay').remove();
  navigateTo('goals');
  WW.toast(`Goal "${name}" created!`);
}

function addToGoal(idx) {
  const g = WW.goals[idx];
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
        <div class="modal-title" style="margin-bottom:0;">${g.emoji} Add to ${g.name}</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div style="background:var(--bg3);border-radius:12px;padding:16px;margin-bottom:20px;">
        <div style="font-size:13px;color:var(--text2);">Current progress</div>
        <div style="font-family:var(--font-mono);font-size:22px;font-weight:700;">${WW.fmt(g.current)} / ${WW.fmt(g.target)}</div>
        <div class="progress-bar" style="margin-top:8px;"><div class="progress-fill" style="width:${(g.current/g.target*100).toFixed(0)}%;background:${g.color};"></div></div>
      </div>
      <div class="input-group">
        <label class="input-label">AMOUNT TO ADD</label>
        <input type="number" class="input-field" id="add-goal-amount" placeholder="e.g. 10000" style="font-family:var(--font-mono);" />
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmAddToGoal(${idx}, this)">Add Funds ✓</button>
    </div>
  `;
  document.body.appendChild(overlay);
}

function confirmAddToGoal(idx, btn) {
  const amount = parseFloat(document.getElementById('add-goal-amount').value);
  if (!amount || amount <= 0) { WW.toast('Enter a valid amount!', 'error'); return; }
  WW.goals[idx].current = Math.min(WW.goals[idx].current + amount, WW.goals[idx].target);
  WW.save();
  btn.closest('.modal-overlay').remove();
  navigateTo('goals');
  WW.toast(`Added ${WW.fmt(amount)} to ${WW.goals[idx].name}!`);
}

function deleteGoal(idx) {
  if (confirm('Delete this goal?')) {
    WW.goals.splice(idx, 1);
    WW.save();
    navigateTo('goals');
    WW.toast('Goal deleted.');
  }
}

function smartGoalsHTML() {
  const items = [
    { letter: 'S', word: 'Specific', desc: 'Not "save money" but "save ¥500k for emergency fund"' },
    { letter: 'M', word: 'Measurable', desc: 'Track exact amount saved each month' },
    { letter: 'A', word: 'Achievable', desc: 'Based on your actual savings rate, not fantasy' },
    { letter: 'R', word: 'Relevant', desc: 'Aligned with your life priorities and values' },
    { letter: 'T', word: 'Time-bound', desc: 'Has a specific deadline — creates urgency' },
  ];
  return items.map(i => `
    <div style="display:flex;gap:10px;margin-bottom:10px;align-items:flex-start;">
      <span style="font-family:var(--font-mono);font-weight:700;color:var(--accent);font-size:16px;min-width:24px;">${i.letter}</span>
      <div>
        <div style="font-size:13px;font-weight:600;">${i.word}</div>
        <div style="font-size:12px;color:var(--text2);">${i.desc}</div>
      </div>
    </div>
  `).join('');
}

function priorityHTML() {
  const items = [
    { n: 1, label: 'Emergency Fund (3–6 months)', color: 'var(--green)' },
    { n: 2, label: 'High-Interest Debt Payoff', color: 'var(--red)' },
    { n: 3, label: 'Retirement (iDeCo/NISA)', color: 'var(--accent)' },
    { n: 4, label: 'Short-term Goals (< 2 years)', color: 'var(--cyan)' },
    { n: 5, label: 'Medium Goals (2–5 years)', color: 'var(--yellow)' },
    { n: 6, label: 'Long-term Goals (5+ years)', color: 'var(--orange)' },
  ];
  return items.map(i => `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
      <span style="font-family:var(--font-mono);font-size:13px;font-weight:700;color:${i.color};min-width:20px;">${i.n}.</span>
      <span style="font-size:13px;">${i.label}</span>
    </div>
  `).join('');
}
