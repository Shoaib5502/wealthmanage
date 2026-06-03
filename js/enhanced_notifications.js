// ===== FEATURE 2: ENHANCED SMART NOTIFICATIONS & ALERTS =====
// Intelligent notifications for spending patterns, budget warnings, and financial insights

const SmartNotifications = {
  alerts: [],
  settings: {
    enabled: true,
    budgetWarning: 0.8,  // Alert at 80% of budget
    anomalyDetection: true,
    dailyDigest: true,
    criticalOnly: false
  },

  init() {
    this.loadSettings();
    this.checkAlerts();
    setInterval(() => this.checkAlerts(), 60000); // Check every minute
  },

  loadSettings() {
    const saved = localStorage.getItem('ww_notify_settings');
    if (saved) {
      try {
        this.settings = JSON.parse(saved);
      } catch(e) {}
    }
  },

  saveSettings() {
    localStorage.setItem('ww_notify_settings', JSON.stringify(this.settings));
  },

  // Create alert
  createAlert(type, title, message, icon = '📢', priority = 'normal', actionUrl = null) {
    const alert = {
      id: Date.now(),
      type,
      title,
      message,
      icon,
      priority,
      actionUrl,
      timestamp: new Date(),
      read: false
    };
    
    this.alerts.unshift(alert);
    this.saveAlerts();
    
    // Browser notification if permitted
    if (Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="80" font-size="80" fill="%237c6af7">' + icon + '</text></svg>'
      });
    }
    
    return alert;
  },

  checkAlerts() {
    if (!this.settings.enabled || !WW.currentUser) return;

    // Budget warning
    if (WW.budget) {
      const spent = WW.getTotalSpent();
      const threshold = WW.budget * this.settings.budgetWarning;
      if (spent > threshold && !this.hasRecentAlert('budget_warning')) {
        const remaining = WW.budget - spent;
        const pct = Math.round((spent / WW.budget) * 100);
        this.createAlert(
          'budget',
          '⚠️ Budget Warning',
          `You've spent ¥${spent.toLocaleString()} (${pct}%). ¥${remaining.toLocaleString()} remaining.`,
          '📊',
          'high',
          '#budget'
        );
      }
    }

    // Anomaly detection
    if (this.settings.anomalyDetection && WW.expenses && WW.expenses.length > 0) {
      const lastExp = WW.expenses[WW.expenses.length - 1];
      const avgAmount = WW.expenses.reduce((a,b) => a + b.amount, 0) / WW.expenses.length;
      
      if (lastExp.amount > avgAmount * 2 && !this.hasRecentAlert('anomaly_' + lastExp.id)) {
        this.createAlert(
          'anomaly',
          '🚨 Unusual Spending',
          `${lastExp.description || 'Transaction'} (¥${lastExp.amount.toLocaleString()}) is higher than usual.`,
          '🚨',
          'high'
        );
      }
    }

    // Goal progress
    if (WW.goals && Array.isArray(WW.goals)) {
      WW.goals.forEach(goal => {
        const progress = (goal.current / goal.target) * 100;
        if (progress === 50 && !this.hasRecentAlert('goal_50_' + goal.id)) {
          this.createAlert(
            'goal',
            '🎯 Goal Milestone',
            `${goal.name} is 50% complete! ¥${goal.current.toLocaleString()} / ¥${goal.target.toLocaleString()}`,
            '🎯',
            'normal'
          );
        } else if (progress === 100 && !this.hasRecentAlert('goal_100_' + goal.id)) {
          this.createAlert(
            'goal',
            '🎉 Goal Achieved!',
            `Congrats! You reached ${goal.name}!`,
            '🎉',
            'high'
          );
        }
      });
    }

    // Bill reminders (if enabled in bill_reminders.js)
    if (window.BillReminders && window.BillReminders.getDueBills) {
      const due = window.BillReminders.getDueBills();
      due.forEach(bill => {
        if (!this.hasRecentAlert('bill_' + bill.id)) {
          this.createAlert(
            'bill',
            '💳 Bill Reminder',
            `${bill.name} due in ${bill.daysUntilDue} day(s)`,
            '💳',
            'high'
          );
        }
      });
    }

    // Streak reminder
    if (WW.streak && WW.streak.count > 0 && Math.random() < 0.1 && !this.hasRecentAlert('streak')) {
      this.createAlert(
        'streak',
        '🔥 Keep Your Streak!',
        `You have a ${WW.streak.count}-day streak! Log your expenses to keep it going.`,
        '🔥',
        'normal'
      );
    }
  },

  hasRecentAlert(key) {
    const oneHourAgo = Date.now() - 3600000;
    return this.alerts.some(a => 
      a.id.toString().includes(key) || (a.type === key && a.timestamp > oneHourAgo)
    );
  },

  getAlerts(type = null, unreadOnly = false) {
    let filtered = this.alerts;
    if (type) filtered = filtered.filter(a => a.type === type);
    if (unreadOnly) filtered = filtered.filter(a => !a.read);
    return filtered;
  },

  markAsRead(id) {
    const alert = this.alerts.find(a => a.id === id);
    if (alert) {
      alert.read = true;
      this.saveAlerts();
    }
  },

  markAllAsRead() {
    this.alerts.forEach(a => a.read = true);
    this.saveAlerts();
  },

  deleteAlert(id) {
    this.alerts = this.alerts.filter(a => a.id !== id);
    this.saveAlerts();
  },

  clearOldAlerts(daysOld = 30) {
    const cutoff = Date.now() - (daysOld * 24 * 3600 * 1000);
    this.alerts = this.alerts.filter(a => new Date(a.timestamp) > cutoff);
    this.saveAlerts();
  },

  saveAlerts() {
    try {
      localStorage.setItem(`ww_u_${WW.currentUser}_alerts`, JSON.stringify(this.alerts.slice(0, 100)));
    } catch(e) {
      console.warn('Failed to save alerts:', e);
    }
  },

  loadAlerts() {
    try {
      const saved = localStorage.getItem(`ww_u_${WW.currentUser}_alerts`);
      if (saved) this.alerts = JSON.parse(saved);
    } catch(e) {
      console.warn('Failed to load alerts:', e);
    }
  },

  requestPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  },

  getUnreadCount() {
    return this.alerts.filter(a => !a.read).length;
  },

  // Get alert summary for dashboard
  getAlertSummary() {
    return {
      total: this.alerts.length,
      unread: this.getUnreadCount(),
      critical: this.alerts.filter(a => a.priority === 'high').length,
      byType: {
        budget: this.getAlerts('budget').length,
        anomaly: this.getAlerts('anomaly').length,
        goal: this.getAlerts('goal').length,
        bill: this.getAlerts('bill').length,
        other: this.getAlerts().filter(a => !['budget','anomaly','goal','bill'].includes(a.type)).length
      }
    };
  }
};

// Initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => SmartNotifications.init());
} else {
  SmartNotifications.init();
}

// Make available globally
window.SmartNotifications = SmartNotifications;
