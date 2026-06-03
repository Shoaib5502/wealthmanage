// ===== INCOME TRACKING & SALARY MANAGEMENT =====

const IncomeTracker = {
  init() {
    if(!WW.incomeStreams) WW.incomeStreams = [];
  },

  addIncomeStream(data) {
    this.init();
    const stream = {
      id: Date.now(),
      name: data.name,
      amount: parseFloat(data.amount),
      frequency: data.frequency,
      startDate: data.startDate,
      status: 'active',
      category: data.category || 'Primary Job'
    };
    WW.incomeStreams.push(stream);
    WW.saveData();
    showToast(`Income added: ${data.name}`);
    return stream;
  },

  getMonthlyIncome() {
    this.init();
    let total = 0;
    WW.incomeStreams.filter(s => s.status === 'active').forEach(s => {
      if(s.frequency === 'monthly') total += s.amount;
      if(s.frequency === 'yearly') total += s.amount / 12;
      if(s.frequency === 'weekly') total += s.amount * 4.33;
      if(s.frequency === 'biweekly') total += s.amount * 26 / 12;
    });
    return total;
  },

  getAnnualIncome() {
    this.init();
    let total = 0;
    WW.incomeStreams.filter(s => s.status === 'active').forEach(s => {
      if(s.frequency === 'yearly') total += s.amount;
      if(s.frequency === 'monthly') total += s.amount * 12;
      if(s.frequency === 'weekly') total += s.amount * 52;
      if(s.frequency === 'biweekly') total += s.amount * 26;
    });
    return total;
  },

  deleteStream(id) {
    WW.incomeStreams = WW.incomeStreams.filter(s => s.id !== id);
    WW.saveData();
  },

  renderIncomePanel() {
    this.init();
    const monthly = this.getMonthlyIncome();
    const annual = this.getAnnualIncome();

    return `
      <div style="padding:20px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px;">
          <h3 style="margin:0;font-size:18px;font-weight:700;">💵 Income Streams</h3>
          <button class="btn btn-primary" style="padding:6px 12px;font-size:12px;" onclick="showAddIncomeForm()">+ Add</button>
        </div>

        <div class="grid-3 gap-bot">
          <div class="card" style="border-left:3px solid var(--green);">
            <div class="card-title">Monthly Income</div>
            <div class="card-value" style="font-size:24px;color:var(--green);">${WW.fmt(monthly)}</div>
          </div>
          <div class="card" style="border-left:3px solid var(--accent);">
            <div class="card-title">Annual Income</div>
            <div class="card-value" style="font-size:24px;color:var(--accent);">${WW.fmt(annual)}</div>
          </div>
          <div class="card" style="border-left:3px solid var(--cyan);">
            <div class="card-title">Income Streams</div>
            <div class="card-value" style="font-size:24px;color:var(--cyan);">${WW.incomeStreams.length}</div>
          </div>
        </div>

        ${WW.incomeStreams.length > 0 ? `
          <div style="margin-top:20px;">
            <h4 style="margin-bottom:12px;font-size:13px;font-weight:700;">Active Streams</h4>
            ${WW.incomeStreams.filter(s => s.status === 'active').map(s => `
              <div class="card" style="margin-bottom:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <div style="font-weight:600;font-size:14px;">${s.name}</div>
                    <div style="font-size:12px;color:var(--text2);">${s.frequency} • ${s.category}</div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-weight:700;font-size:16px;color:var(--green);">${WW.fmt(s.amount)}</div>
                    <button class="btn" style="padding:4px 8px;font-size:11px;" onclick="IncomeTracker.deleteStream(${s.id})">Delete</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : '<div style="color:var(--text2);padding:20px;text-align:center;">No income streams yet</div>'}
      </div>
    `;
  }
};

window.showAddIncomeForm = function() {
  const modal = `
    <div style="position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;" onclick="event.target===this&&this.remove()">
      <div class="card" style="width:90%;max-width:400px;padding:28px;">
        <h3 style="margin-bottom:20px;font-size:18px;font-weight:700;">Add Income Stream</h3>
        <input type="text" id="inc-name" placeholder="Job title / Source" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <input type="number" id="inc-amount" placeholder="Amount" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <select id="inc-freq" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
          <option>Monthly</option>
          <option>Biweekly</option>
          <option>Weekly</option>
          <option>Yearly</option>
        </select>
        <div style="display:flex;gap:10px;">
          <button class="btn btn-primary" style="flex:1;" onclick="IncomeTracker.addIncomeStream({name:document.getElementById('inc-name').value,amount:document.getElementById('inc-amount').value,frequency:document.getElementById('inc-freq').value.toLowerCase(),startDate:new Date().toISOString()}); event.target.closest('[onclick*=this.remove]').remove();">Add</button>
          <button class="btn" style="flex:1;" onclick="this.closest('[onclick*=this.remove]').remove();">Cancel</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modal);
};
