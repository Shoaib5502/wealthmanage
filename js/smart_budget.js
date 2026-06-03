// ===== SMART BUDGET CATEGORIES =====

const SmartBudget = {
  defaultCategories: [
    {name: 'Food & Dining', limit: 400, emoji: '🍽️', keywords: ['restaurant', 'food', 'grocery', 'cafe', 'pizza']},
    {name: 'Transportation', limit: 300, emoji: '🚗', keywords: ['uber', 'gas', 'parking', 'transit', 'taxi']},
    {name: 'Entertainment', limit: 200, emoji: '🎬', keywords: ['movie', 'netflix', 'spotify', 'game', 'concert']},
    {name: 'Utilities', limit: 250, emoji: '💡', keywords: ['electric', 'water', 'internet', 'phone']},
    {name: 'Shopping', limit: 300, emoji: '🛍️', keywords: ['amazon', 'mall', 'clothing', 'shoes']},
    {name: 'Health', limit: 150, emoji: '⚕️', keywords: ['doctor', 'pharmacy', 'gym', 'health']},
    {name: 'Subscriptions', limit: 80, emoji: '📺', keywords: ['subscription', 'monthly', 'premium']},
  ],

  init() {
    if(!WW.budgetCategories) {
      WW.budgetCategories = this.defaultCategories.map(c => ({...c}));
      WW.saveData();
    }
  },

  autoDetectCategory(description) {
    const lower = description.toLowerCase();
    for(const cat of (WW.budgetCategories || this.defaultCategories)) {
      if(cat.keywords && cat.keywords.some(kw => lower.includes(kw))) {
        return cat.name;
      }
    }
    return 'Other';
  },

  setBudgetLimit(categoryName, limit) {
    this.init();
    const cat = WW.budgetCategories.find(c => c.name === categoryName);
    if(cat) {
      cat.limit = limit;
      WW.saveData();
    }
  },

  getCategoryUsage() {
    this.init();
    const expenses = WW.expenses || [];
    const thisMonth = expenses.filter(e => {
      const d = new Date(e.date);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    const usage = {};
    (WW.budgetCategories || []).forEach(cat => {
      const catExp = thisMonth.filter(e => e.category === cat.name);
      const spent = catExp.reduce((a, e) => a + e.amount, 0);
      usage[cat.name] = {
        limit: cat.limit,
        spent,
        percent: cat.limit > 0 ? (spent / cat.limit) * 100 : 0,
        remaining: Math.max(0, cat.limit - spent),
        status: spent > cat.limit ? 'over' : spent > cat.limit * 0.8 ? 'warning' : 'ok'
      };
    });

    return usage;
  },

  renderSmartBudget() {
    this.init();
    const usage = this.getCategoryUsage();
    const cats = WW.budgetCategories || [];

    return `
      <div style="padding:20px;">
        <h3 style="margin-bottom:20px;font-size:18px;font-weight:700;">💰 Smart Budget</h3>

        <div style="margin-bottom:20px;">
          ${cats.map(cat => {
            const u = usage[cat.name] || {limit: 0, spent: 0, percent: 0, remaining: 0, status: 'ok'};
            const barColor = u.status === 'over' ? 'var(--red)' : u.status === 'warning' ? 'var(--yellow)' : 'var(--green)';
            return `
              <div class="card" style="margin-bottom:12px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span style="font-size:18px;">${cat.emoji}</span>
                    <div>
                      <div style="font-weight:600;font-size:13px;">${cat.name}</div>
                      <div style="font-size:11px;color:var(--text2);">${WW.fmt(u.spent)} / ${WW.fmt(u.limit)}</div>
                    </div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-weight:700;font-size:13px;${u.status === 'over' ? 'color:var(--red)' : 'color:var(--text)'};">${u.percent.toFixed(0)}%</div>
                    <div style="font-size:10px;color:var(--text3);">${u.remaining > 0 ? '📈 ' + WW.fmt(u.remaining) + ' left' : '⚠️ Over budget'}</div>
                  </div>
                </div>
                <div style="width:100%;height:8px;background:var(--bg3);border-radius:4px;overflow:hidden;margin-bottom:8px;">
                  <div style="width:${Math.min(100, u.percent)}%;height:100%;background:${barColor};border-radius:4px;transition:width 0.3s;"></div>
                </div>
                <input type="number" value="${u.limit}" placeholder="Set limit" id="budget-${cat.name}" style="width:100%;padding:6px;background:var(--bg3);border:1px solid var(--border);border-radius:6px;color:var(--text);font-size:11px;" onchange="SmartBudget.setBudgetLimit('${cat.name}', parseFloat(this.value));">
              </div>
            `;
          }).join('')}
        </div>

        <div class="card" style="background:var(--glow);">
          <div style="font-size:12px;font-weight:600;margin-bottom:8px;">📊 This Month Summary</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:11px;">
            <div style="text-align:center;">
              <div style="color:var(--green);font-weight:700;">${Object.values(usage).filter(u => u.status === 'ok').length}</div>
              <div style="color:var(--text3);">On Track</div>
            </div>
            <div style="text-align:center;">
              <div style="color:var(--yellow);font-weight:700;">${Object.values(usage).filter(u => u.status === 'warning').length}</div>
              <div style="color:var(--text3);">Caution</div>
            </div>
            <div style="text-align:center;">
              <div style="color:var(--red);font-weight:700;">${Object.values(usage).filter(u => u.status === 'over').length}</div>
              <div style="color:var(--text3);">Over</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
};
