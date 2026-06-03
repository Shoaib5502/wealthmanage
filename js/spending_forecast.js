// ===== SPENDING FORECASTING & PREDICTIVE ANALYTICS =====

const SpendingForecast = {
  analyze() {
    if(!WW.expenses) return null;

    const expenses = WW.expenses || [];
    const now = new Date();
    const last3Months = [];

    for(let i = 0; i < 3; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthExp = expenses.filter(e => {
        const eDate = new Date(e.date);
        return eDate.getMonth() === d.getMonth() && eDate.getFullYear() === d.getFullYear();
      });
      const total = monthExp.reduce((a, e) => a + e.amount, 0);
      last3Months.unshift({month: d.toLocaleString('en-US', {month: 'short'}), total});
    }

    const avgMonthly = last3Months.reduce((a, m) => a + m.total, 0) / last3Months.length;
    const trend = this.calculateTrend(last3Months);
    const forecast = this.generateForecast(avgMonthly, trend);

    return {
      last3Months,
      avgMonthly,
      trend,
      forecast,
      projection: this.projectAnnual(avgMonthly, trend)
    };
  },

  calculateTrend(data) {
    if(data.length < 2) return 0;
    const first = data[0].total;
    const last = data[data.length - 1].total;
    return ((last - first) / first) * 100;
  },

  generateForecast(avg, trend) {
    const factor = 1 + (trend / 100);
    return {
      nextMonth: Math.round(avg * factor),
      nextQuarter: Math.round(avg * factor * 3),
      nextYear: Math.round(avg * factor * 12)
    };
  },

  projectAnnual(avg, trend) {
    const factor = 1 + (trend / 100);
    return Math.round(avg * factor * 12);
  },

  renderForecast() {
    const analysis = this.analyze();
    if(!analysis) return '<div style="padding:20px;color:var(--text2);">Analyzing spending data...</div>';

    return `
      <div style="padding:20px;">
        <h3 style="margin-bottom:20px;font-size:18px;font-weight:700;">📈 Spending Forecast</h3>

        <div style="margin-bottom:20px;">
          <h4 style="margin-bottom:12px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--text2);">Last 3 Months</h4>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${analysis.last3Months.map(m => `
              <div class="card" style="text-align:center;">
                <div style="font-size:11px;color:var(--text2);margin-bottom:6px;">${m.month}</div>
                <div style="font-size:16px;font-weight:700;">${WW.fmt(m.total)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card" style="margin-bottom:20px;background:var(--glow);">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:12px;color:var(--text2);margin-bottom:6px;">Average Monthly</div>
              <div style="font-size:28px;font-weight:700;color:var(--accent);">${WW.fmt(analysis.avgMonthly)}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:12px;color:var(--text2);margin-bottom:6px;">Trend</div>
              <div style="font-size:20px;font-weight:700;${analysis.trend > 0 ? 'color:var(--red)' : 'color:var(--green)'};">${analysis.trend > 0 ? '↑' : '↓'} ${Math.abs(analysis.trend).toFixed(1)}%</div>
            </div>
          </div>
        </div>

        <div style="margin-bottom:20px;">
          <h4 style="margin-bottom:12px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--text2);">📊 Projected Spending</h4>
          <div class="grid-3 gap-bot">
            <div class="card">
              <div class="card-title">Next Month</div>
              <div class="card-value" style="font-size:20px;">${WW.fmt(analysis.forecast.nextMonth)}</div>
            </div>
            <div class="card">
              <div class="card-title">Next Quarter</div>
              <div class="card-value" style="font-size:20px;">${WW.fmt(analysis.forecast.nextQuarter)}</div>
            </div>
            <div class="card">
              <div class="card-title">This Year</div>
              <div class="card-value" style="font-size:20px;">${WW.fmt(analysis.projection)}</div>
            </div>
          </div>
        </div>

        <div class="card" style="background:var(--bg3);">
          <div style="font-size:12px;color:var(--text2);margin-bottom:10px;">💡 Based on ${analysis.last3Months.length} months of data</div>
          <div style="font-size:12px;color:var(--text3);">
            ${analysis.trend > 0 
              ? `Your spending is increasing by ${analysis.trend.toFixed(1)}%. Consider reviewing your budget.`
              : `Your spending is decreasing by ${Math.abs(analysis.trend).toFixed(1)}%. Great progress!`
            }
          </div>
        </div>
      </div>
    `;
  }
};
