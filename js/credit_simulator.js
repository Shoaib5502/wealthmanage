// ===== CREDIT SCORE SIMULATOR =====

const CreditSimulator = {
  calculateScore() {
    // Base score
    let score = 600;

    // Payment history (35%)
    const expenses = WW.expenses || [];
    const onTimePayments = expenses.filter(e => new Date(e.date) <= new Date()).length;
    const paymentScore = Math.min(35, (onTimePayments / Math.max(1, expenses.length)) * 35);
    score += paymentScore;

    // Credit utilization (30%)
    const monthlyIncome = (WW.salary || 0);
    const monthExpenses = expenses
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === new Date().getMonth();
      })
      .reduce((a, e) => a + e.amount, 0);
    
    const utilization = Math.min(30, 30 - (monthExpenses / monthlyIncome * 30));
    score += Math.max(0, utilization);

    // Account age & diversity (25%)
    const accountAge = 10; // Assume 10 years
    score += Math.min(25, accountAge);

    // Debt levels (10%)
    const totalDebt = (WW.debts || []).reduce((a, d) => a + d.balance, 0);
    const debtScore = totalDebt === 0 ? 10 : Math.max(0, 10 - (totalDebt / monthlyIncome * 10));
    score += debtScore;

    return Math.round(Math.max(300, Math.min(850, score)));
  },

  getScoreCategory(score) {
    if(score >= 800) return {cat: 'Excellent', color: 'var(--green)', tips: ['Keep up perfect payments', 'Maintain low utilization']};
    if(score >= 750) return {cat: 'Very Good', color: '#06b6d4', tips: ['Maintain current habits', 'Consider more accounts']};
    if(score >= 670) return {cat: 'Good', color: 'var(--yellow)', tips: ['Pay bills on time', 'Reduce debt']};
    if(score >= 580) return {cat: 'Fair', color: 'var(--orange)', tips: ['Prioritize on-time payments', 'Lower credit utilization']};
    return {cat: 'Poor', color: 'var(--red)', tips: ['Focus on payment history', 'Reduce outstanding debt']};
  },

  renderCreditScore() {
    const score = this.calculateScore();
    const info = this.getScoreCategory(score);

    return `
      <div style="padding:20px;">
        <h3 style="margin-bottom:20px;font-size:18px;font-weight:700;">💳 Credit Score Simulator</h3>

        <div class="card" style="text-align:center;margin-bottom:20px;background:linear-gradient(135deg,var(--bg3),var(--bg2));">
          <div style="font-size:12px;color:var(--text2);margin-bottom:12px;text-transform:uppercase;letter-spacing:0.1em;">Your Estimated Score</div>
          <div style="font-size:56px;font-weight:800;color:${info.color};margin-bottom:8px;font-family:'Space Mono',monospace;">${score}</div>
          <div style="font-size:18px;font-weight:700;color:${info.color};margin-bottom:16px;">${info.cat}</div>
          <div style="background:${info.color}40;padding:8px;border-radius:8px;font-size:12px;color:${info.color};font-weight:600;">
            ${['300-579', '580-669', '670-739', '740-799', '800-850'][Math.floor((score - 300) / 150)] || 'Out of range'}
          </div>
        </div>

        <div style="margin-bottom:20px;">
          <h4 style="margin-bottom:12px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--text2);">Score Factors</h4>
          <div class="card" style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <div>Payment History</div>
              <div style="color:var(--accent);font-weight:600;">35%</div>
            </div>
            <div style="width:100%;height:4px;background:var(--bg3);border-radius:2px;">
              <div style="width:35%;height:100%;background:var(--accent);border-radius:2px;"></div>
            </div>
          </div>
          <div class="card" style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <div>Credit Utilization</div>
              <div style="color:var(--accent);font-weight:600;">30%</div>
            </div>
            <div style="width:100%;height:4px;background:var(--bg3);border-radius:2px;">
              <div style="width:30%;height:100%;background:var(--accent);border-radius:2px;"></div>
            </div>
          </div>
          <div class="card" style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <div>Account Age & Mix</div>
              <div style="color:var(--accent);font-weight:600;">25%</div>
            </div>
            <div style="width:100%;height:4px;background:var(--bg3);border-radius:2px;">
              <div style="width:25%;height:100%;background:var(--accent);border-radius:2px;"></div>
            </div>
          </div>
          <div class="card">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <div>Debt Levels</div>
              <div style="color:var(--accent);font-weight:600;">10%</div>
            </div>
            <div style="width:100%;height:4px;background:var(--bg3);border-radius:2px;">
              <div style="width:10%;height:100%;background:var(--accent);border-radius:2px;"></div>
            </div>
          </div>
        </div>

        <div style="margin-bottom:20px;">
          <h4 style="margin-bottom:12px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--text2);">💡 Tips to Improve</h4>
          ${info.tips.map(tip => `
            <div class="card" style="margin-bottom:8px;background:var(--bg3);padding:12px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <span>✓</span>
                <span style="font-size:12px;">${tip}</span>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="card" style="background:var(--glow);font-size:12px;">
          <strong>📌 Note:</strong> This is a simulator. Real scores vary by agency & formula.
        </div>
      </div>
    `;
  }
};
