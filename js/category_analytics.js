// ===== FEATURE 4: EXPENSE CATEGORIES ANALYTICS =====
// Deep dive into spending by category with trends, comparisons, and optimization tips

const CategoryAnalytics = {
  defaultCategories: [
    { name: 'Food & Dining', icon: '🍔', color: '#f97316' },
    { name: 'Transportation', icon: '🚗', color: '#06b6d4' },
    { name: 'Shopping', icon: '🛍️', color: '#ec4899' },
    { name: 'Entertainment', icon: '🎬', color: '#f59e0b' },
    { name: 'Bills & Utilities', icon: '💡', color: '#22c55e' },
    { name: 'Health & Fitness', icon: '⚕️', color: '#ef4444' },
    { name: 'Education', icon: '📚', color: '#8b5cf6' },
    { name: 'Travel', icon: '✈️', color: '#06b6d4' },
    { name: 'Subscriptions', icon: '🔄', color: '#a855f7' },
    { name: 'Other', icon: '📌', color: '#6366f1' }
  ],

  // Get or create category
  getCategory(name) {
    return this.defaultCategories.find(c => c.name.toLowerCase() === name.toLowerCase()) ||
           { name, icon: '📌', color: '#6366f1' };
  },

  // Get all categories with spending
  getAllCategories() {
    const categories = {};
    
    // Initialize all default categories
    this.defaultCategories.forEach(cat => {
      categories[cat.name] = {
        ...cat,
        total: 0,
        count: 0,
        percentage: 0,
        avg: 0,
        trend: []
      };
    });

    // Add actual spending
    if (WW.expenses && Array.isArray(WW.expenses)) {
      WW.expenses.forEach(exp => {
        const cat = exp.category || 'Other';
        if (!categories[cat]) {
          const catInfo = this.getCategory(cat);
          categories[cat] = {
            ...catInfo,
            name: cat,
            total: 0,
            count: 0,
            percentage: 0,
            avg: 0,
            trend: []
          };
        }
        categories[cat].total += exp.amount;
        categories[cat].count += 1;
      });
    }

    // Calculate percentages and averages
    const totalSpent = Object.values(categories).reduce((a,b) => a + b.total, 0);
    Object.values(categories).forEach(cat => {
      cat.percentage = totalSpent > 0 ? Math.round((cat.total / totalSpent) * 100) : 0;
      cat.avg = cat.count > 0 ? Math.round(cat.total / cat.count) : 0;
    });

    return Object.values(categories).sort((a,b) => b.total - a.total);
  },

  // Get category trend
  getCategoryTrend(categoryName, days = 30) {
    if (!WW.expenses || !Array.isArray(WW.expenses)) return [];

    const now = new Date();
    const data = {};

    for (let i = 0; i < days; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      data[key] = 0;
    }

    WW.expenses
      .filter(e => (e.category || 'Other').toLowerCase() === categoryName.toLowerCase())
      .forEach(exp => {
        const key = new Date(exp.date).toISOString().split('T')[0];
        if (key in data) data[key] += exp.amount;
      });

    return Object.entries(data)
      .reverse()
      .map(([date, amount]) => ({
        date: new Date(date).toLocaleDateString('en-US', {month:'short',day:'numeric'}),
        amount: parseFloat(amount.toFixed(2))
      }));
  },

  // Compare spending between categories
  compareTwoCategories(cat1, cat2, days = 30) {
    const now = new Date();
    const cutoff = now.getTime() - (days * 24 * 3600 * 1000);

    const expenses1 = (WW.expenses || [])
      .filter(e => (e.category || 'Other').toLowerCase() === cat1.toLowerCase() && new Date(e.date) > cutoff)
      .reduce((a,b) => a + b.amount, 0);

    const expenses2 = (WW.expenses || [])
      .filter(e => (e.category || 'Other').toLowerCase() === cat2.toLowerCase() && new Date(e.date) > cutoff)
      .reduce((a,b) => a + b.amount, 0);

    return {
      category1: { name: cat1, total: expenses1, percentage: 0 },
      category2: { name: cat2, total: expenses2, percentage: 0 },
      difference: Math.abs(expenses1 - expenses2),
      higher: expenses1 > expenses2 ? cat1 : cat2,
      ratio: expenses1 > 0 && expenses2 > 0 ? (Math.max(expenses1, expenses2) / Math.min(expenses1, expenses2)).toFixed(2) : 'N/A'
    };
  },

  // Get top transactions in category
  getTopTransactions(categoryName, limit = 10) {
    return (WW.expenses || [])
      .filter(e => (e.category || 'Other').toLowerCase() === categoryName.toLowerCase())
      .sort((a,b) => b.amount - a.amount)
      .slice(0, limit)
      .map(e => ({
        ...e,
        date: new Date(e.date).toLocaleDateString(),
        formatted: `¥${e.amount.toLocaleString()} - ${e.description || 'Unnamed'}`
      }));
  },

  // Detect wasteful spending
  detectWaste(categoryName) {
    const trans = this.getTopTransactions(categoryName, 100);
    if (trans.length < 3) return [];

    const amounts = trans.map(t => t.amount);
    const avg = amounts.reduce((a,b) => a+b, 0) / amounts.length;
    const stdDev = Math.sqrt(amounts.reduce((a,b) => a + Math.pow(b-avg,2), 0) / amounts.length);

    return trans
      .filter(t => t.amount > avg + stdDev)
      .slice(0, 5)
      .map(t => ({
        amount: t.amount,
        description: t.description,
        date: t.date,
        exceedsAvg: Math.round(((t.amount / avg) - 1) * 100),
        tip: `This transaction is ${Math.round(((t.amount / avg) - 1) * 100)}% above your average for this category`
      }));
  },

  // Get optimization recommendations
  getOptimizations() {
    const recs = [];
    const cats = this.getAllCategories();
    const totalSpent = cats.reduce((a,b) => a + b.total, 0);

    // Check high-spending categories
    cats.forEach(cat => {
      if (cat.percentage > 25 && cat.count > 0) {
        recs.push({
          category: cat.name,
          icon: cat.icon,
          issue: `High spending in ${cat.name}`,
          message: `${cat.percentage}% of budget (¥${cat.total.toLocaleString()}). Average per transaction: ¥${cat.avg.toLocaleString()}`,
          tip: `Look for duplicates or recurring charges you could reduce`,
          priority: cat.percentage > 35 ? 'high' : 'normal',
          potential: Math.round(cat.total * 0.1) // 10% savings potential
        });
      }

      // Check for variable spending
      const trend = this.getCategoryTrend(cat.name, 30);
      if (trend.length > 7) {
        const amounts = trend.map(t => t.amount);
        const variance = amounts.reduce((a,b) => a + Math.pow(b - (amounts.reduce((x,y) => x+y, 0) / amounts.length), 2), 0) / amounts.length;
        const cvCoeff = Math.sqrt(variance) / (amounts.reduce((a,b) => a+b, 0) / amounts.length);
        
        if (cvCoeff > 0.5 && cat.total > totalSpent * 0.1) {
          recs.push({
            category: cat.name,
            icon: cat.icon,
            issue: `Inconsistent spending in ${cat.name}`,
            message: `Varies significantly day to day. High variance = ¥${Math.round(Math.sqrt(variance)).toLocaleString()}`,
            tip: `Try to maintain more consistent daily spending`,
            priority: 'normal',
            potential: Math.round(Math.sqrt(variance) * 10)
          });
        }
      }
    });

    return recs.sort((a,b) => {
      const pMap = {high: 0, normal: 1, low: 2};
      return pMap[a.priority] - pMap[b.priority];
    }).slice(0, 5);
  },

  // Compare to previous period
  compareMonths(months = 2) {
    const now = new Date();
    const periods = [];

    for (let i = 0; i < months; i++) {
      const d = new Date(now);
      d.setMonth(d.getMonth() - i);
      const year = d.getFullYear();
      const month = d.getMonth();
      
      const startOfMonth = new Date(year, month, 1);
      const endOfMonth = new Date(year, month + 1, 1);

      const monthExpenses = (WW.expenses || [])
        .filter(e => {
          const eDate = new Date(e.date);
          return eDate >= startOfMonth && eDate < endOfMonth;
        })
        .reduce((a,b) => a + b.amount, 0);

      periods.push({
        month: d.toLocaleDateString('en-US', {month:'short', year:'numeric'}),
        total: monthExpenses,
        categories: this.getAllCategories().filter(c => c.total > 0)
      });
    }

    return periods.reverse();
  },

  // Export category report
  generateReport(categoryName) {
    const cats = this.getAllCategories();
    const cat = cats.find(c => c.name === categoryName);
    
    if (!cat) return null;

    return {
      category: categoryName,
      icon: cat.icon,
      color: cat.color,
      summary: {
        total: cat.total,
        count: cat.count,
        average: cat.avg,
        percentage: cat.percentage
      },
      trend: this.getCategoryTrend(categoryName, 30),
      topTransactions: this.getTopTransactions(categoryName, 10),
      wasteDetection: this.detectWaste(categoryName),
      monthComparison: this.compareMonths(3),
      generated: new Date().toISOString()
    };
  }
};

window.CategoryAnalytics = CategoryAnalytics;
