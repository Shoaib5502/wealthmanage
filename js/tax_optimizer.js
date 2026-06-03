// ===== TAX OPTIMIZATION INSIGHTS =====

const TaxOptimizer = {
  analyze() {
    if(!WW.expenses) return null;

    const expenses = WW.expenses || [];
    const thisYear = new Date().getFullYear();
    const yearExp = expenses.filter(e => new Date(e.date).getFullYear() === thisYear);

    // Deductible expense categories
    const deductibleCategories = ['Office Supplies', 'Professional Services', 'Medical', 'Charity'];
    const deductibleExp = yearExp.filter(e => deductibleCategories.includes(e.category));
    const deductibleTotal = deductibleExp.reduce((a, e) => a + e.amount, 0);

    // Tax brackets (simplified US)
    const annualIncome = (WW.salary || 0) * 12;
    const taxableIncome = Math.max(0, annualIncome - deductibleTotal);
    const estimatedTax = this.calcEstimatedTax(taxableIncome);

    return {
      annualIncome,
      deductibleTotal,
      taxableIncome,
      estimatedTax,
      potentialSavings: deductibleTotal * 0.3, // Approx 30% savings
      recommendations: this.getRecommendations(yearExp)
    };
  },

  calcEstimatedTax(income) {
    // Simplified US tax calculation (2024)
    if(income <= 11600) return income * 0.1;
    if(income <= 47150) return 1160 + (income - 11600) * 0.12;
    if(income <= 100525) return 5426 + (income - 47150) * 0.22;
    return 17168 + (income - 100525) * 0.24;
  },

  getRecommendations(expenses) {
    const recs = [];
    
    // Check for high medical expenses
    const medicalExp = expenses.filter(e => e.category === 'Medical').reduce((a,e) => a+e.amount, 0);
    if(medicalExp > 0) recs.push({title: 'Medical Deduction', desc: `Claim medical expenses as deduction: ${WW.fmt(medicalExp)}`, impact: 'High'});

    // Check for charitable giving
    const charityExp = expenses.filter(e => e.category === 'Charity').reduce((a,e) => a+e.amount, 0);
    if(charityExp > 0) recs.push({title: 'Charity Donations', desc: `Tax-deductible charitable giving: ${WW.fmt(charityExp)}`, impact: 'Medium'});

    // Check for office supplies
    const officeExp = expenses.filter(e => e.category === 'Office Supplies').reduce((a,e) => a+e.amount, 0);
    if(officeExp > 0) recs.push({title: 'Office Deductions', desc: `Business office supplies: ${WW.fmt(officeExp)}`, impact: 'Medium'});

    return recs.slice(0, 5);
  },

  renderTaxInsights() {
    const analysis = this.analyze();
    if(!analysis) return '<div style="padding:20px;color:var(--text2);">No data available</div>';

    return `
      <div style="padding:20px;">
        <h3 style="margin-bottom:20px;font-size:18px;font-weight:700;">📊 Tax Optimization</h3>

        <div class="grid-2 gap-bot">
          <div class="card">
            <div class="card-title">Annual Income</div>
            <div class="card-value" style="font-size:24px;">${WW.fmt(analysis.annualIncome)}</div>
          </div>
          <div class="card">
            <div class="card-title">Estimated Tax</div>
            <div class="card-value" style="font-size:24px;color:var(--red);">${WW.fmt(analysis.estimatedTax)}</div>
          </div>
        </div>

        <div class="grid-2 gap-bot">
          <div class="card">
            <div class="card-title">Deductible Expenses</div>
            <div class="card-value" style="font-size:24px;color:var(--green);">${WW.fmt(analysis.deductibleTotal)}</div>
            <div class="card-meta">Year to date</div>
          </div>
          <div class="card">
            <div class="card-title">Potential Tax Savings</div>
            <div class="card-value" style="font-size:24px;color:var(--accent);">${WW.fmt(analysis.potentialSavings)}</div>
            <div class="card-meta">~30% of deductions</div>
          </div>
        </div>

        ${analysis.recommendations.length > 0 ? `
          <div style="margin-top:20px;">
            <h4 style="margin-bottom:12px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--text2);">💡 Recommendations</h4>
            ${analysis.recommendations.map((r, i) => `
              <div class="card" style="margin-bottom:8px;">
                <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:6px;">
                  <div style="font-weight:600;font-size:14px;">${r.title}</div>
                  <span style="font-size:11px;padding:2px 8px;background:var(--bg3);border-radius:4px;color:${r.impact==='High' ? 'var(--green)' : 'var(--yellow)'};">${r.impact}</span>
                </div>
                <div style="font-size:12px;color:var(--text2);">${r.desc}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }
};
