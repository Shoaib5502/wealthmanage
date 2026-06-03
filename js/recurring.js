// ===== RECURRING TRANSACTIONS MODULE =====
// Auto-add recurring expenses (subscriptions, bills) and income

const RecurringTransactions = {
  // ── RECURRING TEMPLATE ──
  defaultRecurring() {
    return {
      id: Date.now(),
      name: '',
      amount: 0,
      type: 'expense', // or 'income'
      category: 'Other',
      frequency: 'monthly', // daily, weekly, biweekly, monthly, yearly
      startDate: new Date().toISOString().split('T')[0],
      endDate: null, // null = ongoing
      nextDueDate: new Date().toISOString().split('T')[0],
      lastApplied: null,
      enabled: true,
      description: '',
      icon: '💸',
      daysBeforeNotify: 3, // notify 3 days before
    };
  },

  // ── CREATE RECURRING ──
  addRecurring(transaction) {
    if (!WW.recurring) WW.recurring = [];
    
    const recurring = {
      ...this.defaultRecurring(),
      ...transaction,
      id: Date.now(),
    };

    WW.recurring.push(recurring);
    WW._set('recurring', WW.recurring);

    return recurring;
  },

  // ── GET ALL RECURRING ──
  getRecurring() {
    return WW.recurring || [];
  },

  // ── UPDATE RECURRING ──
  updateRecurring(id, updates) {
    const idx = WW.recurring.findIndex(r => r.id === id);
    if (idx === -1) return null;

    WW.recurring[idx] = { ...WW.recurring[idx], ...updates };
    WW._set('recurring', WW.recurring);
    return WW.recurring[idx];
  },

  // ── DELETE RECURRING ──
  deleteRecurring(id) {
    const idx = WW.recurring.findIndex(r => r.id === id);
    if (idx === -1) return false;

    WW.recurring.splice(idx, 1);
    WW._set('recurring', WW.recurring);
    return true;
  },

  // ── PROCESS DUE RECURRING ──
  processDueTransactions() {
    if (!WW.recurring) return { applied: 0, failed: 0 };

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    let applied = 0;
    let failed = 0;

    WW.recurring.forEach(rec => {
      if (!rec.enabled) return;
      if (rec.endDate && todayStr > rec.endDate) return; // expired
      if (rec.lastApplied === todayStr) return; // already applied today

      const nextDue = new Date(rec.nextDueDate);
      
      if (today >= nextDue) {
        try {
          // Add transaction
          if (rec.type === 'expense') {
            WW.expenses.push({
              id: Date.now(),
              date: Date.now(),
              category: rec.category,
              amount: rec.amount,
              description: `${rec.name} (recurring)`,
              payment_method: 'auto',
              tags: ['recurring', rec.id.toString()],
              isRecurring: rec.id,
            });
          } else if (rec.type === 'income') {
            // Add as special income entry
            const incomeData = JSON.parse(localStorage.getItem('ww_recurring_income') || '[]');
            incomeData.push({
              date: Date.now(),
              amount: rec.amount,
              source: rec.name,
              isRecurring: rec.id,
            });
            localStorage.setItem('ww_recurring_income', JSON.stringify(incomeData));
          }

          // Update next due date
          rec.lastApplied = todayStr;
          rec.nextDueDate = this.calculateNextDate(rec.nextDueDate, rec.frequency);

          applied++;
        } catch (err) {
          console.error('Failed to apply recurring:', err);
          failed++;
        }
      }
    });

    // Save updates
    if (applied > 0 || failed > 0) {
      WW._set('recurring', WW.recurring);
      WW._set('expenses', WW.expenses);

      // Notify user
      if (applied > 0) {
        NotificationsService?.sendNotifications(
          `✅ Applied ${applied} recurring transactions`,
          'recurring-applied',
          { applied, failed }
        );
      }
    }

    return { applied, failed };
  },

  // ── CALCULATE NEXT DATE ──
  calculateNextDate(currentDate, frequency) {
    const date = new Date(currentDate);

    switch (frequency) {
      case 'daily':
        date.setDate(date.getDate() + 1);
        break;
      case 'weekly':
        date.setDate(date.getDate() + 7);
        break;
      case 'biweekly':
        date.setDate(date.getDate() + 14);
        break;
      case 'monthly':
        date.setMonth(date.getMonth() + 1);
        break;
      case 'quarterly':
        date.setMonth(date.getMonth() + 3);
        break;
      case 'yearly':
        date.setFullYear(date.getFullYear() + 1);
        break;
    }

    return date.toISOString().split('T')[0];
  },

  // ── UPCOMING TRANSACTIONS ──
  getUpcoming(days = 30) {
    const today = new Date();
    const futureDate = new Date(today.getTime() + days * 24 * 60 * 60 * 1000);

    return WW.recurring
      .filter(r => r.enabled && r.nextDueDate)
      .filter(r => {
        const due = new Date(r.nextDueDate);
        return due >= today && due <= futureDate;
      })
      .sort((a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate));
  },

  // ── PAYMENT REMINDERS ──
  checkPaymentReminders() {
    const today = new Date().toISOString().split('T')[0];
    const reminders = JSON.parse(localStorage.getItem('ww_recurring_reminders') || '{}');

    this.getUpcoming(7).forEach(rec => {
      const daysUntil = Math.ceil((new Date(rec.nextDueDate) - new Date()) / (1000 * 60 * 60 * 24));

      if (daysUntil > 0 && daysUntil <= rec.daysBeforeNotify && !reminders[rec.id]) {
        NotificationsService?.sendNotifications(
          `📅 Upcoming: ${rec.name} - ${rec.amount} in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}`,
          'recurring-reminder',
          rec
        );
        reminders[rec.id] = today;
      }
    });

    localStorage.setItem('ww_recurring_reminders', JSON.stringify(reminders));
  },

  // ── PROJECTED SPENDING ──
  getMonthlyProjection() {
    const monthlyRecurring = this.getRecurring()
      .filter(r => r.enabled && r.type === 'expense')
      .map(r => {
        const multiplier = {
          'daily': 30,
          'weekly': 4.33,
          'biweekly': 2.15,
          'monthly': 1,
          'quarterly': 0.25,
          'yearly': 1/12,
        }[r.frequency] || 1;

        return {
          ...r,
          monthlyAmount: r.amount * multiplier,
        };
      });

    const total = monthlyRecurring.reduce((sum, r) => sum + r.monthlyAmount, 0);

    return {
      items: monthlyRecurring,
      total: total.toFixed(2),
      count: monthlyRecurring.length,
    };
  },

  // ── SCHEDULED MONTHLY INCOME ──
  getMonthlyIncome() {
    const monthlyIncome = this.getRecurring()
      .filter(r => r.enabled && r.type === 'income')
      .map(r => {
        const multiplier = {
          'daily': 30,
          'weekly': 4.33,
          'biweekly': 2.15,
          'monthly': 1,
          'quarterly': 0.25,
          'yearly': 1/12,
        }[r.frequency] || 1;

        return {
          ...r,
          monthlyAmount: r.amount * multiplier,
        };
      });

    const total = monthlyIncome.reduce((sum, r) => sum + r.monthlyAmount, 0);

    return {
      items: monthlyIncome,
      total: total.toFixed(2),
      count: monthlyIncome.length,
    };
  },

  // ── CATEGORY BREAKDOWN ──
  getRecurringByCategory() {
    const breakdown = {};

    this.getRecurring()
      .filter(r => r.enabled && r.type === 'expense')
      .forEach(r => {
        if (!breakdown[r.category]) {
          breakdown[r.category] = { count: 0, amount: 0 };
        }
        breakdown[r.category].count++;
        breakdown[r.category].amount += r.amount;
      });

    return breakdown;
  },

  // ── SMART SUGGESTIONS ──
  getSuggestions() {
    const suggestions = [];
    const recurring = this.getRecurring();

    // Unused recurring
    const unused = recurring.filter(r => {
      const lastApplied = r.lastApplied ? new Date(r.lastApplied) : new Date(r.startDate);
      const monthsAgo = (Date.now() - lastApplied) / (1000 * 60 * 60 * 24 * 30);
      return monthsAgo > 3;
    });

    if (unused.length > 0) {
      suggestions.push({
        type: 'unused',
        message: `You have ${unused.length} recurring transaction(s) that haven't been applied in 3+ months. Consider disabling them.`,
        items: unused,
      });
    }

    // High frequency items
    const highFreq = recurring.filter(r => r.enabled && r.frequency === 'daily');
    if (highFreq.length > 0) {
      const monthlyTotal = highFreq.reduce((sum, r) => sum + (r.amount * 30), 0);
      suggestions.push({
        type: 'high-frequency',
        message: `Daily recurring items cost ${monthlyTotal.toFixed(2)}/month. Review if all are necessary.`,
        items: highFreq,
      });
    }

    return suggestions;
  },
};

// Initialize if needed
if (!WW.recurring) WW.recurring = [];
