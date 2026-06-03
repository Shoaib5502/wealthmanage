// ===== BUDGET PAGE =====
function renderBudgetPage(container) {
  const s = WW.salary;
  const budget = WW.budget || { needs: Math.round(s*0.5), wants: Math.round(s*0.3), saves: Math.round(s*0.2), needItems: [], wantItems: [], saveItems: [] };

  const totalNeeds = budget.needItems.reduce((a, i) => a + i.amount, 0);
  const totalWants = budget.wantItems.reduce((a, i) => a + i.amount, 0);
  const totalSaves = budget.saveItems.reduce((a, i) => a + i.amount, 0);
  const totalAllocated = totalNeeds + totalWants + totalSaves;
  const remaining = s - totalAllocated;

  container.innerHTML = `
    <div class="page-header">
      <div class="page-title">Budget <span>Planner</span></div>
      <div class="page-subtitle">50/30/20 rule — track every yen of ${WW.fmt(s)}</div>
    </div>

    <!-- Budget summary cards -->
    <div class="grid-3" style="margin-bottom:24px;">
      <div class="card" style="border-top:3px solid var(--cyan);">
        <div class="card-title">Needs (50% target)</div>
        <div class="card-value" style="color:${totalNeeds > budget.needs ? 'var(--red)' : 'var(--cyan)'};">${WW.fmt(totalNeeds)}</div>
        <div class="progress-bar" style="margin:8px 0;"><div class="progress-fill" style="width:${Math.min((totalNeeds/budget.needs)*100,100)}%;background:${totalNeeds > budget.needs ? 'var(--red)' : 'var(--cyan)'};"></div></div>
        <div class="card-meta">${WW.fmt(Math.max(budget.needs - totalNeeds, 0))} remaining of ${WW.fmt(budget.needs)}</div>
      </div>
      <div class="card" style="border-top:3px solid var(--yellow);">
        <div class="card-title">Wants (30% target)</div>
        <div class="card-value" style="color:${totalWants > budget.wants ? 'var(--red)' : 'var(--yellow)'};">${WW.fmt(totalWants)}</div>
        <div class="progress-bar" style="margin:8px 0;"><div class="progress-fill" style="width:${Math.min((totalWants/budget.wants)*100,100)}%;background:${totalWants > budget.wants ? 'var(--red)' : 'var(--yellow)'};"></div></div>
        <div class="card-meta">${WW.fmt(Math.max(budget.wants - totalWants, 0))} remaining of ${WW.fmt(budget.wants)}</div>
      </div>
      <div class="card" style="border-top:3px solid var(--green);">
        <div class="card-title">Savings (20% target)</div>
        <div class="card-value" style="color:${totalSaves < budget.saves ? 'var(--yellow)' : 'var(--green)'};">${WW.fmt(totalSaves)}</div>
        <div class="progress-bar" style="margin:8px 0;"><div class="progress-fill" style="width:${Math.min((totalSaves/budget.saves)*100,100)}%;background:var(--green);"></div></div>
        <div class="card-meta">Target: ${WW.fmt(budget.saves)} / ${(totalSaves/s*100).toFixed(1)}% of income</div>
      </div>
    </div>

    <!-- Remaining banner -->
    <div class="card" style="margin-bottom:24px;background:${Math.abs(remaining) < s*0.01 ? 'rgba(34,197,94,0.08)' : remaining < 0 ? 'rgba(239,68,68,0.08)' : 'rgba(245,158,11,0.08)'};border-color:${remaining < 0 ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)'};">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div>
          <div style="font-size:13px;color:var(--text2);margin-bottom:4px;">
            ${remaining < 0 ? '⚠️ Over budget by' : remaining === 0 ? '✅ Perfectly balanced!' : '💰 Unallocated:'}
          </div>
          <div style="font-family:var(--font-mono);font-size:28px;font-weight:700;color:${remaining < 0 ? 'var(--red)' : 'var(--green)'};">${WW.fmt(Math.abs(remaining))}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:13px;color:var(--text2);">Total allocated</div>
          <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;">${WW.fmt(totalAllocated)} / ${WW.fmt(s)}</div>
        </div>
      </div>
    </div>

    <!-- Budget sections -->
    <div class="grid-3">
      ${budgetSectionHTML('needs', '🏠 Needs', 'var(--cyan)', budget, WW.needCategories)}
      ${budgetSectionHTML('wants', '🎯 Wants', 'var(--yellow)', budget, WW.wantCategories)}
      ${budgetSectionHTML('saves', '💹 Savings', 'var(--green)', budget, WW.saveCategories)}
    </div>

    <!-- Spending chart -->
    <div class="card">
      <div class="card-title">Budget Visualization</div>
      <div id="budget-visual"></div>
    </div>

    <!-- Budget templates -->
    <div class="section-title" style="margin-top:8px;">📋 Quick Budget Templates</div>
    <div class="grid-3">
      ${templateHTML('Minimalist', 55, 25, 20, 'Strip wants, maximize savings')}
      ${templateHTML('Balanced (50/30/20)', 50, 30, 20, 'The classic personal finance rule')}
      ${templateHTML('Growth Mode', 40, 20, 40, 'Aggressive saving for wealth building')}
    </div>
  `;

  renderBudgetVisual(budget, totalNeeds, totalWants, totalSaves);
}

function budgetSectionHTML(type, title, color, budget, cats) {
  const items = budget[type + 'Items'] || [];
  return `
    <div class="card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
        <div class="card-title" style="margin-bottom:0;">${title}</div>
        <button class="btn btn-ghost" style="padding:6px 12px;font-size:12px;" onclick="addBudgetItem('${type}')">+ Add</button>
      </div>
      <div id="budget-items-${type}">
        ${items.length === 0 ? `<div style="color:var(--text3);font-size:13px;text-align:center;padding:16px;">No items yet. Click + Add to start.</div>` : ''}
        ${items.map((item, i) => `
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
            <span style="font-size:13px;flex:1;">${item.name}</span>
            <span style="font-family:var(--font-mono);font-size:13px;font-weight:700;">${WW.fmt(item.amount)}</span>
            <button onclick="removeBudgetItem('${type}',${i})" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:16px;line-height:1;padding:2px;">×</button>
          </div>
        `).join('')}
      </div>
      <div style="border-top:1px solid var(--border);padding-top:10px;margin-top:4px;display:flex;justify-content:space-between;">
        <span style="font-size:12px;color:var(--text3);">Total</span>
        <span style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:${color};">${WW.fmt(items.reduce((a,i)=>a+i.amount,0))}</span>
      </div>
    </div>
  `;
}

function addBudgetItem(type) {
  const cats = type === 'needs' ? WW.needCategories : type === 'wants' ? WW.wantCategories : WW.saveCategories;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
        <div class="modal-title" style="margin-bottom:0;">Add ${type.charAt(0).toUpperCase()+type.slice(1)} Item</div>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="input-group">
        <label class="input-label">CATEGORY</label>
        <select class="input-field" id="add-cat">
          ${cats.map(c => `<option>${c}</option>`).join('')}
          <option value="__custom">Custom...</option>
        </select>
      </div>
      <div class="input-group" id="custom-wrap" style="display:none;">
        <label class="input-label">CUSTOM NAME</label>
        <input type="text" class="input-field" id="add-custom" placeholder="Enter name..." />
      </div>
      <div class="input-group">
        <label class="input-label">AMOUNT (${WW.currencyCode})</label>
        <input type="number" class="input-field" id="add-amount" placeholder="e.g. 50000" style="font-family:var(--font-mono);" />
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:12px;" onclick="confirmAddBudgetItem('${type}', this)">Add Item</button>
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById('add-cat').addEventListener('change', function() {
    document.getElementById('custom-wrap').style.display = this.value === '__custom' ? 'block' : 'none';
  });
}

function confirmAddBudgetItem(type, btn) {
  const catEl = document.getElementById('add-cat');
  const name = catEl.value === '__custom' ? document.getElementById('add-custom').value : catEl.value;
  const amount = parseFloat(document.getElementById('add-amount').value);
  if (!name || !amount || amount <= 0) { WW.toast('Fill all fields!', 'error'); return; }
  if (!WW.budget[type + 'Items']) WW.budget[type + 'Items'] = [];
  WW.budget[type + 'Items'].push({ name, amount });
  WW.save();
  btn.closest('.modal-overlay').remove();
  navigateTo('budget');
  WW.toast(`Added ${name} to ${type}!`);
}

function removeBudgetItem(type, idx) {
  WW.budget[type + 'Items'].splice(idx, 1);
  WW.save();
  navigateTo('budget');
}

function templateHTML(name, needsPct, wantsPct, savesPct, desc) {
  return `
    <div class="card" style="cursor:pointer;" onclick="applyTemplate(${needsPct},${wantsPct},${savesPct})">
      <div style="font-family:var(--font-display);font-size:15px;font-weight:700;margin-bottom:4px;">${name}</div>
      <div style="font-size:12px;color:var(--text2);margin-bottom:14px;">${desc}</div>
      <div style="display:flex;gap:8px;">
        <span class="badge badge-cyan">${needsPct}% Needs</span>
        <span class="badge badge-yellow">${wantsPct}% Wants</span>
        <span class="badge badge-green">${savesPct}% Save</span>
      </div>
    </div>
  `;
}

function applyTemplate(n, w, s) {
  WW.budget.needs = Math.round(WW.salary * n / 100);
  WW.budget.wants = Math.round(WW.salary * w / 100);
  WW.budget.saves = Math.round(WW.salary * s / 100);
  WW.save();
  navigateTo('budget');
  WW.toast('Template applied!');
}

function renderBudgetVisual(budget, totalNeeds, totalWants, totalSaves) {
  const container = document.getElementById('budget-visual');
  if (!container) return;
  const s = WW.salary;
  const data = [
    { label: 'Needs', target: budget.needs, actual: totalNeeds, color: 'var(--cyan)' },
    { label: 'Wants', target: budget.wants, actual: totalWants, color: 'var(--yellow)' },
    { label: 'Savings', target: budget.saves, actual: totalSaves, color: 'var(--green)' },
  ];
  const max = s;
  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:16px;">
      ${data.map(d => `
        <div>
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
            <span style="font-weight:600;">${d.label}</span>
            <span style="color:var(--text2);">Actual: <strong style="color:var(--text);font-family:var(--font-mono);">${WW.fmt(d.actual)}</strong> / Target: ${WW.fmt(d.target)}</span>
          </div>
          <div style="position:relative;height:24px;background:var(--bg3);border-radius:6px;overflow:hidden;">
            <div style="position:absolute;height:100%;width:${(d.target/max)*100}%;background:${d.color};opacity:0.2;border-radius:6px;"></div>
            <div style="position:absolute;height:100%;width:${Math.min((d.actual/max)*100,100)}%;background:${d.color};border-radius:6px;transition:width 0.8s;"></div>
            ${d.actual > d.target ? `<div style="position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:10px;font-weight:700;color:var(--red);">OVER</div>` : ''}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}
