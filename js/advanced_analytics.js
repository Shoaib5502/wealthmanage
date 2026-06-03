// ===== FEATURE 1: ADVANCED ANALYTICS DASHBOARD =====
// Real-time spending analysis, trends, predictions, and smart insights

const AdvancedAnalytics = {
  // Calculate spending trends
  getSpendingTrend(days = 30) {
    if (!WW.expenses || !WW.expenses.length) return [];
    const now = new Date();
    const data = {};
    
    for (let i = 0; i < days; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      data[key] = 0;
    }
    
    WW.expenses.forEach(exp => {
      const key = new Date(exp.date).toISOString().split('T')[0];
      if (key in data) data[key] += exp.amount;
    });
    
    return Object.entries(data).reverse().map(([date, amount]) => ({
      date: new Date(date).toLocaleDateString('en-US', {month:'short',day:'numeric'}),
      amount: parseFloat(amount.toFixed(2))
    }));
  },

  // Detect spending anomalies
  detectAnomalies() {
    if (!WW.expenses || WW.expenses.length < 5) return [];
    
    const amounts = WW.expenses
      .filter(e => Date.now() - new Date(e.date) < 90*24*3600*1000)
      .map(e => e.amount)
      .sort((a,b) => a-b);
    
    if (amounts.length < 3) return [];
    
    const q1 = amounts[Math.floor(amounts.length * 0.25)];
    const q3 = amounts[Math.floor(amounts.length * 0.75)];
    const iqr = q3 - q1;
    const upper = q3 + 1.5 * iqr;
    
    return WW.expenses.filter(e => e.amount > upper).map(e => ({
      ...e,
      type: 'high',
      message: `Unusual: ¥${e.amount.toLocaleString()} - Higher than typical`
    }));
  },

  // Category breakdown
  getCategoryBreakdown() {
    if (!WW.expenses || !WW.expenses.length) return [];
    
    const categories = {};
    WW.expenses.forEach(exp => {
      const cat = exp.category || 'Other';
      if (!categories[cat]) categories[cat] = {name:cat, total:0, count:0};
      categories[cat].total += exp.amount;
      categories[cat].count += 1;
    });
    
    return Object.values(categories)
      .sort((a,b) => b.total - a.total)
      .slice(0, 10);
  },

  // Monthly comparison
  getMonthlyComparison() {
    if (!WW.expenses || !WW.expenses.length) return [];
    
    const months = {};
    const now = new Date();
    
    for (let i = 0; i < 12; i++) {
      const d = new Date(now);
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      months[key] = 0;
    }
    
    WW.expenses.forEach(exp => {
      const d = new Date(exp.date);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      if (key in months) months[key] += exp.amount;
    });
    
    return Object.entries(months)
      .reverse()
      .map(([month, amount]) => ({
        month: new Date(month + '-01').toLocaleDateString('en-US', {month:'short'}),
        amount: parseFloat(amount.toFixed(2))
      }));
  },

  // Spending forecast
  forecastSpending(daysAhead = 30) {
    const trend = this.getSpendingTrend(30);
    if (trend.length < 7) return null;
    
    const recent = trend.slice(-7).map(t => t.amount);
    const avg = recent.reduce((a,b) => a+b, 0) / recent.length;
    const variance = recent.reduce((a,b) => a + Math.pow(b - avg, 2), 0) / recent.length;
    const stdDev = Math.sqrt(variance);
    
    return {
      avgDaily: parseFloat(avg.toFixed(2)),
      forecastTotal: parseFloat((avg * daysAhead).toFixed(2)),
      confidence: Math.min(95, 50 + (recent.length * 5)),
      stdDev: parseFloat(stdDev.toFixed(2))
    };
  },

  // Get recommendations
  getRecommendations() {
    const recs = [];
    
    // High spending alert
    const forecast = this.getForcastSpending();
    if (forecast && forecast.avgDaily > (WW.salary / 30)) {
      recs.push({
        icon: '⚠️',
        title: 'High Daily Spending',
        desc: `You\'re spending ¥${forecast.avgDaily.toLocaleString()}/day. Budget warning.`,
        action: 'Review'
      });
    }
    
    // Category insight
    const topCat = this.getCategoryBreakdown()[0];
    if (topCat && topCat.total > (WW.salary * 0.3)) {
      recs.push({
        icon: '📊',
        title: 'Largest Expense Category',
        desc: `${topCat.name}: ¥${topCat.total.toLocaleString()} (${topCat.count} transactions)`,
        action: 'Optimize'
      });
    }
    
    // Goal progress
    const goals = WW.goals || [];
    const onTrack = goals.filter(g => g.current >= (g.target * (Date.now() - g.startDate) / (new Date(g.deadline) - g.startDate)));
    if (onTrack.length < goals.length) {
      recs.push({
        icon: '🎯',
        title: 'Goal Progress',
        desc: `${onTrack.length}/${goals.length} goals on track`,
        action: 'Check'
      });
    }
    
    // Saving opportunity
    const trend = this.getSpendingTrend(30);
    const avg = trend.reduce((a,b) => a + b.amount, 0) / trend.length;
    const min = Math.min(...trend.map(t => t.amount));
    const potential = avg - min;
    if (potential > 0) {
      recs.push({
        icon: '💰',
        title: 'Saving Opportunity',
        desc: `Potential to save ¥${potential.toLocaleString()}/day`,
        action: 'Save'
      });
    }
    
    return recs.slice(0, 5);
  },

  // Export analytics report
  generateReport() {
    return {
      generated: new Date().toISOString(),
      period: '30 days',
      summary: {
        totalSpent: WW.expenses.reduce((a,b) => a + b.amount, 0),
        transactionCount: WW.expenses.length,
        avgTransaction: WW.expenses.length ? WW.expenses.reduce((a,b) => a + b.amount, 0) / WW.expenses.length : 0
      },
      trend: this.getSpendingTrend(30),
      categories: this.getCategoryBreakdown(),
      forecast: this.forecastSpending(30),
      anomalies: this.detectAnomalies(),
      recommendations: this.getRecommendations(),
      monthlyComparison: this.getMonthlyComparison()
    };
  }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', function() {
  // Make available globally
  window.AdvancedAnalytics = AdvancedAnalytics;
});
