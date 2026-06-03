// ===== FINANCIAL HEALTH DASHBOARD =====

const FinancialHealth = {
  calculateHealthScore() {
    let score = 50; // Base score

    // 1. Income stability (10 points)
    const salary = WW.salary || 0;
    if(salary > 0) score += 10;

    // 2. Emergency fund (15 points)
    const emergencyFund = (WW.emergency || {}).target || 0;
    const emergencySaved = (WW.emergency || {}).current || 0;
    const emergencyPercent = emergencyFund > 0 ? emergencySaved / emergencyFund : 0;
    score += emergencyPercent * 15;

    // 3. Savings rate (15 points)
    const monthlyIncome = salary;
    const monthlyExp = (WW.expenses || [])
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === new Date().getMonth();
      })
      .reduce((a, e) => a + e.amount, 0);
    const savingsRate = monthlyIncome > 0 ? ((monthlyIncome - monthlyExp) / monthlyIncome) : 0;
    score += Math.min(15, Math.max(0, savingsRate * 30));

    // 4. Debt management (20 points)
    const totalDebt = (WW.debts || []).reduce((a, d) => a + d.balance, 0);
    const debtToIncome = monthlyIncome > 0 ? totalDebt / monthlyIncome : 999;
    if(debtToIncome <= 2) score += 20;
    else if(debtToIncome <= 4) score += 10;
    else if(debtToIncome <= 6) score += 5;

    // 5. Budget adherence (15 points)
    const budgetUsage = this.getBudgetAdherence();
    score += budgetUsage * 15;

    // 6. Goals progress (15 points)
    const goals = WW.savingsGoals || [];
    const completedGoals = goals.filter(g => g.reached).length;
    const goalPercent = goals.length > 0 ? completedGoals / goals.length : 0;
    score += goalPercent * 15;

    return Math.round(Math.min(100, Math.max(0, score)));
  },

  getBudgetAdherence() {
    const budgetUsage = SmartBudget?.getCategoryUsage?.() || {};
    const total = Object.values(budgetUsage).length;
    if(total === 0) return 0.5;
    const onTrack = Object.values(budgetUsage).filter(u => u.status === 'ok').length;
    return onTrack / total;
  },

  getHealthStatus(score) {
    if(score >= 80) return {status: 'Excellent', color: 'var(--green)', icon: '🌟'};
    if(score >= 70) return {status: 'Good', color: 'var(--cyan)', icon: '✅'};
    if(score >= 60) return {status: 'Fair', color: 'var(--yellow)', icon: '⚠️'};
    if(score >= 50) return {status: 'Poor', color: 'var(--orange)', icon: '😟'};
    return {status: 'Critical', color: 'var(--red)', icon: '🔴'};
  },

  getMetrics() {
    const metrics = [];

    // Monthly savings
    const monthlyIncome = WW.salary || 0;
    const monthlyExp = (WW.expenses || [])
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === new Date().getMonth();
      })
      .reduce((a, e) => a + e.amount, 0);
    const monthlySavings = monthlyIncome - monthlyExp;
    metrics.push({label: 'Monthly Savings', value: WW.fmt(monthlySavings), icon: '💵', status: monthlySavings > 0 ? 'good' : 'bad'});

    // Net worth
    const assets = (WW.emergency?.current || 0) + (WW.savingsGoals || []).reduce((a, g) => a + g.current, 0);
    const liabilities = (WW.debts || []).reduce((a, d) => a + d.balance, 0);
    const netWorth = assets - liabilities;
    metrics.push({label: 'Net Worth', value: WW.fmt(netWorth), icon: '💎', status: netWorth > 0 ? 'good' : 'bad'});

    // Debt to income
    const debtToIncome = monthlyIncome > 0 ? (liabilities / monthlyIncome).toFixed(1) : 0;
    metrics.push({label: 'Debt-to-Income', value: debtToIncome + 'x', icon: '📊', status: debtToIncome <= 3 ? 'good' : 'bad'});

    // Emergency fund
    const emergencyPercent = (WW.emergency?.current || 0) / (WW.emergency?.target || 1);
    metrics.push({label: 'Emergency Fund', value: (emergencyPercent * 100).toFixed(0) + '%', icon: '🛡️', status: emergencyPercent >= 1 ? 'good' : 'warning'});

    return metrics;
  },

  renderHealthDashboard() {
    const healthScore = this.calculateHealthScore();
    const health = this.getHealthStatus(healthScore);
    const metrics = this.getMetrics();

    return `
      <div style="padding:20px;">
        <h3 style="margin-bottom:20px;font-size:18px;font-weight:700;">🏥 Financial Health</h3>

        <div class="card" style="text-align:center;margin-bottom:20px;background:linear-gradient(135deg,var(--bg3),var(--bg2));">
          <div style="font-size:12px;color:var(--text2);margin-bottom:12px;text-transform:uppercase;letter-spacing:0.1em;">Health Score</div>
          <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:12px;">
            <div style="font-size:48px;">${health.icon}</div>
            <div>
              <div style="font-size:56px;font-weight:800;color:${health.color};font-family:'Space Mono',monospace;">${healthScore}</div>
              <div style="font-size:16px;font-weight:700;color:${health.color};">${health.status}</div>
            </div>
          </div>
          <div style="width:100%;height:8px;background:var(--bg);border-radius:4px;margin-bottom:12px;">
            <div style="width:${healthScore}%;height:100%;background:linear-gradient(90deg,var(--green),var(--yellow),var(--red));border-radius:4px;"></div>
          </div>
        </div>

        <div style="margin-bottom:20px;">
          <h4 style="margin-bottom:12px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--text2);">Key Metrics</h4>
          <div class="grid-2 gap-bot">
            ${metrics.map(m => `
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:8px;">
                  <div style="font-size:12px;color:var(--text2);">${m.label}</div>
                  <span style="font-size:16px;">${m.icon}</span>
                </div>
                <div style="font-size:18px;font-weight:700;color:${m.status === 'good' ? 'var(--green)' : m.status === 'warning' ? 'var(--yellow)' : 'var(--red)'};">${m.value}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div style="margin-bottom:20px;">
          <h4 style="margin-bottom:12px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--text2);">💡 Recommendations</h4>
          ${healthScore >= 80 ? `
            <div class="card" style="background:var(--glow);">
              <div style="font-size:13px;font-weight:600;margin-bottom:6px;">✨ Excellent progress!</div>
              <div style="font-size:12px;color:var(--text2);">Keep maintaining your healthy financial habits. Consider diversifying investments.</div>
            </div>
          ` : healthScore >= 70 ? `
            <div class="card" style="background:var(--glow);">
              <div style="font-size:13px;font-weight:600;margin-bottom:6px;">📈 Good foundation</div>
              <div style="font-size:12px;color:var(--text2);">Build your emergency fund to 6 months of expenses. Review your budget.</div>
            </div>
          ` : healthScore >= 60 ? `
            <div class="card" style="background:var(--glow);">
              <div style="font-size:13px;font-weight:600;margin-bottom:6px;">⚠️ Room for improvement</div>
              <div style="font-size:12px;color:var(--text2);">Focus on reducing debt and increasing savings rate. Set achievable goals.</div>
            </div>
          ` : `
            <div class="card" style="background:var(--glow);">
              <div style="font-size:13px;font-weight:600;margin-bottom:6px;">🔴 Action needed</div>
              <div style="font-size:12px;color:var(--text2);">Create an emergency fund. Make a plan to reduce debt. Start with small goals.</div>
            </div>
          `}
        </div>
      </div>
    `;
  }
};
