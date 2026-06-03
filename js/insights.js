// ===== FINANCIAL INSIGHTS & ANALYTICS MODULE =====
// AI-like recommendations, health score, spending patterns, forecasts

const FinancialInsights = {
  // ── FINANCIAL HEALTH SCORE (0-100) ──
  calculateHealthScore() {
    let score = 50; // base score

    // 1. Emergency Fund (25 points)
    const emergencyFund = WW.goals?.find(g => g.name.toLowerCase().includes('emergency'));
    if (emergencyFund) {
      const fundRatio = emergencyFund.current / emergencyFund.target;
      score += Math.min(25, fundRatio * 25);
    }

    // 2. Debt Ratio (25 points)
    const totalDebt = WW.debts?.reduce((sum, d) => sum + d.amount, 0) || 0;
    const netWorth = this.calculateNetWorth();
    if (netWorth > 0) {
      const debtRatio = totalDebt / netWorth;
      score += Math.max(0, 25 - (debtRatio * 25)); // lower debt = higher score
    }

    // 3. Savings Rate (20 points)
    const savingsRate = this.calculateSavingsRate();
    score += Math.min(20, (savingsRate / 20) * 20); // aim for 20% savings

    // 4. Budget Adherence (15 points)
    const budgetRatio = this.getBudgetAdherence();
    score += Math.min(15, budgetRatio * 15);

    // 5. Goal Progress (10 points)
    const goalProgress = WW.goals?.reduce((sum, g) => sum + (g.current / g.target), 0) || 0;
    const avgProgress = WW.goals?.length ? goalProgress / WW.goals.length : 0;
    score += Math.min(10, avgProgress * 10);

    // 6. Streak Bonus (5 points)
    if (WW.streak?.count >= 7) score += 5;

    return Math.max(0, Math.min(100, Math.round(score)));
  },

  // ── SPENDING PATTERNS ──
  getSpendingPatterns() {
    const patterns = {
      byCategory: {},
      byMonth: {},
      byDay: {},
      averageDaily: 0,
      trend: 'stable', // up, down, stable
    };

    // By category
    WW.expenses?.forEach(exp => {
      if (!patterns.byCategory[exp.category]) {
        patterns.byCategory[exp.category] = { count: 0, total: 0, avg: 0 };
      }
      patterns.byCategory[exp.category].count++;
      patterns.byCategory[exp.category].total += exp.amount;
    });

    Object.keys(patterns.byCategory).forEach(cat => {
      patterns.byCategory[cat].avg = (patterns.byCategory[cat].total / patterns.byCategory[cat].count).toFixed(2);
    });

    // By month
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = month.toISOString().substring(0, 7);
      patterns.byMonth[monthStr] = { count: 0, total: 0 };
    }

    WW.expenses?.forEach(exp => {
      const date = new Date(exp.date);
      const monthStr = date.toISOString().substring(0, 7);
      if (patterns.byMonth[monthStr]) {
        patterns.byMonth[monthStr].count++;
        patterns.byMonth[monthStr].total += exp.amount;
      }
    });

    // Trend detection
    const months = Object.values(patterns.byMonth).filter(m => m.total > 0);
    if (months.length >= 2) {
      const recent = months.slice(-3).reduce((sum, m) => sum + m.total, 0) / 3;
      const previous = months.slice(-6, -3).reduce((sum, m) => sum + m.total, 0) / 3;
      if (recent > previous * 1.1) patterns.trend = 'up';
      else if (recent < previous * 0.9) patterns.trend = 'down';
    }

    // Average daily
    const daysWithExpenses = WW.expenses?.length || 0;
    const totalSpent = WW.expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;
    patterns.averageDaily = (totalSpent / Math.max(daysWithExpenses, 1)).toFixed(2);

    return patterns;
  },

  // ── ANOMALY DETECTION ──
  detectAnomalies() {
    const patterns = this.getSpendingPatterns();
    const anomalies = [];

    // Unusually high spending in a category
    Object.entries(patterns.byCategory).forEach(([cat, data]) => {
      if (data.avg > 0) {
        WW.expenses?.forEach(exp => {
          if (exp.category === cat && exp.amount > data.avg * 2) {
            anomalies.push({
              type: 'high-spending',
              category: cat,
              amount: exp.amount,
              expected: data.avg,
              date: new Date(exp.date).toLocaleDateString(),
              description: `${exp.description} (${(exp.amount / data.avg).toFixed(1)}x avg)`,
            });
          }
        });
      }
    });

    // Spending spike this month vs average
    const months = Object.entries(patterns.byMonth).filter(([k, v]) => v.total > 0);
    if (months.length > 1) {
      const thisMonth = months[months.length - 1][1].total;
      const avgMonth = months.slice(0, -1).reduce((sum, [k, v]) => sum + v.total, 0) / (months.length - 1);
      
      if (thisMonth > avgMonth * 1.3) {
        anomalies.push({
          type: 'month-spike',
          thisMonth: thisMonth.toFixed(2),
          average: avgMonth.toFixed(2),
          increase: ((thisMonth / avgMonth - 1) * 100).toFixed(0),
          description: `This month is ${((thisMonth / avgMonth - 1) * 100).toFixed(0)}% higher than average`,
        });
      }
    }

    return anomalies;
  },

  // ── SPENDING FORECAST ──
  forecastNextMonth() {
    const patterns = this.getSpendingPatterns();
    const months = Object.values(patterns.byMonth).filter(m => m.total > 0);

    // Simple moving average
    const avg = months.reduce((sum, m) => sum + m.total, 0) / months.length;
    const lastMonth = months[months.length - 1].total;

    // Weighted average (last month has more weight)
    const forecast = (avg * 0.6 + lastMonth * 0.4);

    // Add recurring transactions
    const recurring = RecurringTransactions?.getMonthlyProjection();
    const recurringTotal = parseFloat(recurring?.total || 0);

    return {
      baselineForecast: forecast.toFixed(2),
      withRecurring: (forecast + recurringTotal).toFixed(2),
      trend: patterns.trend,
      confidence: Math.min(95, 50 + (months.length * 5)), // %
    };
  },

  // ── SMART RECOMMENDATIONS ──
  getRecommendations() {
    const recs = [];

    // 1. Emergency Fund
    const ef = WW.goals?.find(g => g.name.toLowerCase().includes('emergency'));
    if (!ef || ef.current < ef.target * 0.5) {
      recs.push({
        priority: 'high',
        category: 'Safety',
        title: '🛡️ Build Emergency Fund',
        description: 'You should have 3-6 months of expenses saved. Current: ' + (ef?.current || 0),
        action: 'Set goal of ' + (this.getAverageMonthlySpending() * 6).toFixed(0),
        impact: 'Peace of mind + Financial stability',
      });
    }

    // 2. Reduce High-Interest Debt
    const highInterestDebt = WW.debts?.filter(d => d.interest > 10) || [];
    if (highInterestDebt.length > 0) {
      const totalHI = highInterestDebt.reduce((sum, d) => sum + d.amount, 0);
      recs.push({
        priority: 'high',
        category: 'Debt',
        title: '⚠️ High-Interest Debt Alert',
        description: `${highInterestDebt.length} debts with >10% interest totaling ${totalHI.toFixed(2)}`,
        action: 'Prioritize paying down these debts',
        impact: `Potential savings: ${(totalHI * 0.1).toFixed(2)}/year`,
      });
    }

    // 3. Subscription Audit
    const subs = WW.subscriptions?.filter(s => s.status === 'active') || [];
    if (subs.length > 10) {
      const subTotal = subs.reduce((sum, s) => sum + s.cost, 0);
      recs.push({
        priority: 'medium',
        category: 'Spending',
        title: '📡 Review Subscriptions',
        description: `You have ${subs.length} active subscriptions costing ${subTotal.toFixed(2)}/month`,
        action: 'Cancel unused ones',
        impact: `Potential savings: ${(subTotal * 0.2).toFixed(2)}-${(subTotal * 0.4).toFixed(2)}/month`,
      });
    }

    // 4. Increase Savings Rate
    const savingsRate = this.calculateSavingsRate();
    if (savingsRate < 15) {
      recs.push({
        priority: 'medium',
        category: 'Savings',
        title: '📈 Boost Savings Rate',
        description: `Current savings rate: ${savingsRate.toFixed(1)}% (target: 20%)`,
        action: 'Identify & cut unnecessary expenses',
        impact: 'Build wealth faster',
      });
    }

    // 5. Investment Opportunity
    const netWorth = this.calculateNetWorth();
    const invested = WW.assets?.reduce((sum, a) => sum + (a.type === 'investment' ? a.value : 0), 0) || 0;
    if (netWorth > 100000 && invested < netWorth * 0.3) {
      recs.push({
        priority: 'low',
        category: 'Growth',
        title: '📊 Diversify Investments',
        description: `Only ${((invested / netWorth) * 100).toFixed(0)}% of net worth is invested`,
        action: 'Consider index funds, ETFs for long-term growth',
        impact: 'Potential 7-10% annual returns',
      });
    }

    // 6. Goal Progress Check
    const stuckGoals = WW.goals?.filter(g => {
      const daysLeft = (new Date(g.deadline) - Date.now()) / (1000 * 60 * 60 * 24);
      const progressNeeded = (g.target - g.current) / Math.max(daysLeft, 1);
      const avgProgress = g.current / ((Date.now() - new Date(g.created || 0)) / (1000 * 60 * 60 * 24));
      return avgProgress < progressNeeded * 0.7 && daysLeft < 90;
    }) || [];

    if (stuckGoals.length > 0) {
      recs.push({
        priority: 'high',
        category: 'Goals',
        title: '🎯 Goals Off Track',
        description: `${stuckGoals.length} goal(s) need acceleration`,
        action: `Increase funding to: ${stuckGoals.map(g => g.name).join(', ')}`,
        impact: 'Stay on track with your goals',
      });
    }

    return recs.sort((a, b) => {
      const priorityMap = { high: 0, medium: 1, low: 2 };
      return priorityMap[a.priority] - priorityMap[b.priority];
    });
  },

  // ── NET WORTH CALCULATION ──
  calculateNetWorth() {
    const assets = WW.assets?.reduce((sum, a) => sum + a.value, 0) || 0;
    const liabilities = WW.liabilities?.reduce((sum, l) => sum + l.value, 0) || 0;
    const debt = WW.debts?.reduce((sum, d) => sum + d.amount, 0) || 0;

    return assets - liabilities - debt;
  },

  // ── SAVINGS RATE ──
  calculateSavingsRate() {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const monthStr = lastMonth.toISOString().substring(0, 7);

    const monthlyIncome = WW.salary || 0;
    const monthlyExpenses = WW.expenses
      ?.filter(e => new Date(e.date).toISOString().substring(0, 7) === monthStr)
      .reduce((sum, e) => sum + e.amount, 0) || 0;

    if (monthlyIncome === 0) return 0;
    return ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100;
  },

  // ── AVERAGE MONTHLY SPENDING ──
  getAverageMonthlySpending() {
    const months = {};
    WW.expenses?.forEach(exp => {
      const month = new Date(exp.date).toISOString().substring(0, 7);
      months[month] = (months[month] || 0) + exp.amount;
    });

    const values = Object.values(months).filter(v => v > 0);
    return values.length > 0 ? values.reduce((a, b) => a + b) / values.length : 0;
  },

  // ── BUDGET ADHERENCE ──
  getBudgetAdherence() {
    if (!WW.budget) return 0;

    let adheringCategories = 0;
    let totalCategories = 0;

    Object.entries(WW.budget).forEach(([cat, budgeted]) => {
      const thisMonth = new Date();
      const monthStr = thisMonth.toISOString().substring(0, 7);
      const spent = WW.expenses
        ?.filter(e => e.category === cat && new Date(e.date).toISOString().substring(0, 7) === monthStr)
        .reduce((sum, e) => sum + e.amount, 0) || 0;

      if (spent <= budgeted) adheringCategories++;
      totalCategories++;
    });

    return totalCategories > 0 ? adheringCategories / totalCategories : 0;
  },

  // ── WEALTH TIMELINE ──
  getWealthTimeline() {
    const timeline = [];
    const months = {};

    WW.expenses?.forEach(exp => {
      const month = new Date(exp.date).toISOString().substring(0, 7);
      months[month] = (months[month] || 0) + exp.amount;
    });

    let cumulativeWealth = WW.salary || 0;
    Object.entries(months).sort().forEach(([month, spent]) => {
      cumulativeWealth -= spent;
      timeline.push({
        month,
        wealth: cumulativeWealth,
        spending: spent,
      });
    });

    return timeline;
  },
};
