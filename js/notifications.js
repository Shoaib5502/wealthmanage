// ===== NOTIFICATIONS MODULE =====
// Email & SMS alerts via EmailJS + Browser Notifications + Twilio SMS

const NotificationsService = {
  // Config (user sets in settings)
  config: {
    emailEnabled: false,
    smsEnabled: false,
    userEmail: '',
    userPhone: '', // format: +1234567890
    budgetAlerts: true,
    goalMilestones: true,
    marketAlerts: true,
    weeklyReport: true,
  },

  // Initialize EmailJS (free tier: emailjs.com)
  async initEmailJS() {
    // Replace with user's own EmailJS public key from settings
    const publicKey = localStorage.getItem('ww_emailjs_key') || 'YOUR_PUBLIC_KEY';
    if (publicKey !== 'YOUR_PUBLIC_KEY') {
      emailjs.init(publicKey);
    }
  },

  // Initialize Twilio (free tier available)
  getTwilioConfig() {
    return {
      accountSid: localStorage.getItem('ww_twilio_sid') || '',
      authToken: localStorage.getItem('ww_twilio_token') || '',
      fromPhone: localStorage.getItem('ww_twilio_phone') || '',
    };
  },

  // ── BUDGET ALERT ──
  async checkBudgetAlert(category, spent, budgeted) {
    if (!this.config.budgetAlerts) return;

    const percentage = (spent / budgeted) * 100;
    if (percentage >= 80) {
      const msg = `⚠️ Budget Alert: ${category} is at ${percentage.toFixed(0)}% (${spent} / ${budgeted})`;
      await this.sendNotifications(msg, 'budget-alert', { category, percentage, spent, budgeted });
    }
  },

  // ── GOAL MILESTONE ──
  async goalMilestoneAlert(goalName, percentage) {
    if (!this.config.goalMilestones) return;

    const milestones = [25, 50, 75, 100];
    if (milestones.includes(Math.floor(percentage))) {
      const msg = `🎉 Goal Progress: ${goalName} is ${percentage.toFixed(0)}% complete!`;
      await this.sendNotifications(msg, 'goal-milestone', { goalName, percentage });
    }
  },

  // ── MARKET ALERT ──
  async marketPriceAlert(symbol, currentPrice, targetPrice, type) {
    // type: 'rise' or 'fall'
    if (!this.config.marketAlerts) return;

    const msg = type === 'rise'
      ? `📈 ${symbol} reached target: $${currentPrice} (↑ from $${targetPrice})`
      : `📉 ${symbol} dropped to: $${currentPrice} (↓ to $${targetPrice})`;
    
    await this.sendNotifications(msg, 'market-alert', { symbol, currentPrice, targetPrice, type });
  },

  // ── WEEKLY DIGEST ──
  async sendWeeklyReport(user) {
    if (!this.config.weeklyReport || !WW.expenses) return;

    const week = this.getWeekStats();
    const msg = `📊 Weekly Report: Spent ${week.total} | Top: ${week.topCategory} | Goals: ${week.goalProgress}% avg`;
    await this.sendNotifications(msg, 'weekly-report', week);
  },

  // ── UNIVERSAL SEND ──
  async sendNotifications(message, type, data = {}) {
    // 1. Browser Notification (instant)
    this.sendBrowserNotification(message, type, data);

    // 2. Email
    if (this.config.emailEnabled && this.config.userEmail) {
      await this.sendEmail(message, type, data);
    }

    // 3. SMS
    if (this.config.smsEnabled && this.config.userPhone) {
      await this.sendSMS(message, type, data);
    }

    // 4. In-app Alert
    this.addInAppAlert(message, type);
  },

  // ── BROWSER NOTIFICATION ──
  sendBrowserNotification(message, type, data) {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const icon = {
      'budget-alert': '⚠️',
      'goal-milestone': '🎉',
      'market-alert': '📈',
      'weekly-report': '📊',
      'payment-reminder': '💳',
      'debt-payment': '🔗',
      'general': 'ℹ️',
    }[type] || 'ℹ️';

    new Notification(`WealthWise ${icon}`, {
      body: message,
      icon: '/icon-192.png',
      tag: `ww-${type}-${Date.now()}`,
      badge: '/icon-192.png',
      vibrate: [200, 100, 200],
      requireInteraction: false,
    });
  },

  // ── EMAIL VIA EMAILJS ──
  async sendEmail(message, type, data) {
    try {
      await this.initEmailJS();
      
      const templateParams = {
        to_email: this.config.userEmail,
        subject: `WealthWise Alert: ${type.replace('-', ' ').toUpperCase()}`,
        message: message,
        user_name: WW.currentUser,
        timestamp: new Date().toLocaleString(),
        details: JSON.stringify(data, null, 2),
      };

      await emailjs.send(
        localStorage.getItem('ww_emailjs_service') || 'SERVICE_ID',
        localStorage.getItem('ww_emailjs_template') || 'TEMPLATE_ID',
        templateParams
      );

      console.log('Email sent:', message);
    } catch (err) {
      console.error('Email send failed:', err);
    }
  },

  // ── SMS VIA TWILIO ──
  async sendSMS(message, type, data) {
    try {
      const config = this.getTwilioConfig();
      if (!config.accountSid) return;

      // Use Twilio REST API via proxy (CORS-friendly)
      const response = await fetch('https://api.twilio.com/2010-04-01/Accounts/' + config.accountSid + '/Messages.json', {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(config.accountSid + ':' + config.authToken),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          From: config.fromPhone,
          To: this.config.userPhone,
          Body: `WealthWise: ${message.slice(0, 140)}`, // SMS limit
        }),
      });

      if (response.ok) {
        console.log('SMS sent:', message);
      } else {
        console.error('SMS failed:', await response.text());
      }
    } catch (err) {
      console.error('SMS send failed:', err);
    }
  },

  // ── IN-APP ALERTS ──
  addInAppAlert(message, type) {
    const alerts = JSON.parse(localStorage.getItem('ww_alerts') || '[]');
    alerts.unshift({
      id: Date.now(),
      message,
      type,
      timestamp: Date.now(),
      read: false,
    });
    // Keep last 50
    alerts.splice(50);
    localStorage.setItem('ww_alerts', JSON.stringify(alerts));
  },

  getAlerts() {
    return JSON.parse(localStorage.getItem('ww_alerts') || '[]');
  },

  markAlertRead(id) {
    const alerts = this.getAlerts();
    const alert = alerts.find(a => a.id === id);
    if (alert) alert.read = true;
    localStorage.setItem('ww_alerts', JSON.stringify(alerts));
  },

  clearAlerts() {
    localStorage.removeItem('ww_alerts');
  },

  // ── HELPERS ──
  getWeekStats() {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const weekExpenses = WW.expenses.filter(e => e.date >= weekAgo);

    const byCategory = {};
    let total = 0;
    weekExpenses.forEach(e => {
      total += e.amount;
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    });

    const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
    const goalProgress = WW.goals.reduce((a, g) => a + ((g.current / g.target) * 100), 0) / (WW.goals.length || 1);

    return {
      total: total.toFixed(0),
      topCategory: topCategory ? topCategory[0] : 'N/A',
      goalProgress: goalProgress.toFixed(0),
      days: 7,
    };
  },

  requestPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  },

  // ── SCHEDULE WEEKLY REPORT ──
  scheduleWeeklyReport() {
    const lastReport = localStorage.getItem('ww_last_report') || 0;
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

    if (Date.now() - parseInt(lastReport) > 7 * 24 * 60 * 60 * 1000) {
      this.sendWeeklyReport(WW.currentUser);
      localStorage.setItem('ww_last_report', Date.now());
    }
  },

  // ── SCHEDULE PAYMENT REMINDERS ──
  checkPaymentReminders() {
    const today = new Date().toISOString().split('T')[0];
    const reminders = JSON.parse(localStorage.getItem('ww_payment_reminders') || '{}');

    WW.debts?.forEach(debt => {
      if (debt.nextPayment === today && !reminders[debt.id]) {
        this.sendNotifications(
          `💳 Payment due today: ${debt.name} (${debt.minimum})`,
          'payment-reminder',
          debt
        );
        reminders[debt.id] = true;
      }
    });

    localStorage.setItem('ww_payment_reminders', JSON.stringify(reminders));
  },
};

// Request notification permission on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => NotificationsService.requestPermission());
} else {
  NotificationsService.requestPermission();
}
