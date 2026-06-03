# WealthWise API Reference

## 📦 Module Overview

### Core Modules
- `data.js` — Multi-user data management (localStorage)
- `app.js` — Router & authentication
- `dashboard.js` — Home page & overview

### Feature Modules (NEW in v4)
- `notifications.js` — Email, SMS, browser alerts
- `backup.js` — Export/import, auto-backup to IndexedDB
- `recurring.js` — Recurring transactions & automation
- `insights.js` — Analytics, health score, recommendations

### Page Modules
- `budget.js` — Budget management
- `invest.js` — Investment tracking
- `stocks.js` — Market data
- `goals.js` — Goal planning
- `emergency.js` — Emergency fund
- `extras.js` — Extra modules
- `settings.js` — Settings & config

---

## 🔔 Notifications API

### Usage
```javascript
// Send notification to all channels
await NotificationsService.sendNotifications(
  "Hello user!",
  "budget-alert",
  { category: "Food", spent: 550, limit: 500 }
);
```

### Available Types
```javascript
'budget-alert'      // Budget exceeded
'goal-milestone'    // Goal hit 25/50/75/100%
'market-alert'      // Stock price target hit
'weekly-report'     // Weekly summary
'payment-reminder'  // Bill due soon
'debt-payment'      // Debt-related
'recurring-applied' // Recurring transaction applied
'general'           // Generic notification
```

### Config
```javascript
NotificationsService.config = {
  emailEnabled: true,
  smsEnabled: false,
  userEmail: 'you@example.com',
  userPhone: '+1-234-567-8900',
  budgetAlerts: true,
  goalMilestones: true,
  marketAlerts: true,
  weeklyReport: true,
};
```

### Methods
```javascript
// Check budget & auto-alert
NotificationsService.checkBudgetAlert(
  "Food", 
  550,   // spent
  500    // budgeted
);

// Goal milestone check
NotificationsService.goalMilestoneAlert("Emergency Fund", 50); // 50%

// Stock alert
NotificationsService.marketPriceAlert("AAPL", 150, 140, "fall");

// Weekly digest
NotificationsService.sendWeeklyReport(WW.currentUser);

// Payment reminders
NotificationsService.checkPaymentReminders();

// Request permission
NotificationsService.requestPermission();

// Get alerts
NotificationsService.getAlerts(); // Array of last 50

// Clear alerts
NotificationsService.clearAlerts();
```

---

## 💾 Backup API

### Methods
```javascript
// Export to JSON
const backup = DataBackup.exportJSON();
// Downloads file: wealthwise_backup_[user]_[date].json

// Export to CSV
DataBackup.exportCSV();
// Downloads: wealthwise_data_[user]_[date].csv

// Import from file
const result = await DataBackup.importJSON(file);
// { success: true, message: "...", itemsImported: 12 }

// Get auto-backups
const backups = await DataBackup.getAutoBackups();
// Array of {id, timestamp, user, data}

// Restore from auto-backup
const result = await DataBackup.restoreBackup(backupId);
// { success: true, message: "..." }

// Create manual auto-backup
await DataBackup.createAutoBackup();

// Validate data integrity
const check = DataBackup.validateData();
// { valid: true, issues: [], totalRecords: 1234 }

// Check storage usage
const stats = DataBackup.getStorageStats();
// { usedMB: "2.34", items: 567, limitMB: 5 }
```

### Open IndexedDB
```javascript
const db = await DataBackup.openIndexedDB();
// Returns open database connection
```

### Cloud Upload (Coming Soon)
```javascript
// Upload to cloud storage
await DataBackup.uploadToCloud('google-drive');
await DataBackup.uploadToCloud('dropbox');
```

### Device Sync
```javascript
// Generate sync code (10 min expiry)
const code = DataBackup.generateSyncCode();

// Verify code on another device
const valid = DataBackup.verifySyncCode(code);
```

---

## 🔄 Recurring Transactions API

### Data Structure
```javascript
{
  id: 1622505600000,
  name: "Netflix",
  amount: 15,
  type: "expense",           // or 'income'
  category: "Entertainment",
  frequency: "monthly",       // daily, weekly, biweekly, monthly, quarterly, yearly
  startDate: "2026-06-01",
  endDate: null,             // null = ongoing
  nextDueDate: "2026-07-01",
  lastApplied: "2026-06-01",
  enabled: true,
  description: "Monthly subscription",
  icon: "🎬",
  daysBeforeNotify: 3,
}
```

### Methods
```javascript
// Add recurring
const rec = RecurringTransactions.addRecurring({
  name: "Netflix",
  amount: 15,
  type: "expense",
  category: "Entertainment",
  frequency: "monthly",
});

// Get all
const all = RecurringTransactions.getRecurring();

// Update
RecurringTransactions.updateRecurring(id, {
  amount: 16,
  enabled: false,
});

// Delete
RecurringTransactions.deleteRecurring(id);

// Process due items
const result = RecurringTransactions.processDueTransactions();
// { applied: 3, failed: 0 }

// Get upcoming (next 30 days)
const upcoming = RecurringTransactions.getUpcoming(30);

// Check payment reminders
RecurringTransactions.checkPaymentReminders();

// Monthly projection
const proj = RecurringTransactions.getMonthlyProjection();
// { items: [...], total: "1234.56", count: 8 }

// Monthly income
const income = RecurringTransactions.getMonthlyIncome();

// By category
const byCategory = RecurringTransactions.getRecurringByCategory();

// Smart suggestions
const suggestions = RecurringTransactions.getSuggestions();
```

### Auto-Processing
Runs on app load. Applies due items automatically.
```javascript
// Manual trigger
RecurringTransactions.processDueTransactions();
```

---

## 📊 Insights API

### Health Score (0-100)
```javascript
const score = FinancialInsights.calculateHealthScore();
// Based on: Emergency fund, debt, savings rate, budget, goals, streak
```

### Spending Patterns
```javascript
const patterns = FinancialInsights.getSpendingPatterns();
/* {
  byCategory: {
    "Food": { count: 24, total: 1200, avg: "50.00" },
    ...
  },
  byMonth: { "2026-05": { count: 45, total: 3500 }, ... },
  byDay: {...},
  averageDaily: "150.00",
  trend: "up|down|stable"
} */
```

### Anomaly Detection
```javascript
const anomalies = FinancialInsights.detectAnomalies();
/* [
  {
    type: "high-spending|month-spike",
    amount: 200,
    expected: 50,
    date: "2026-05-15",
    description: "2x average spending"
  },
  ...
] */
```

### Forecast
```javascript
const forecast = FinancialInsights.forecastNextMonth();
/* {
  baselineForecast: "3500.00",
  withRecurring: "4200.00",
  trend: "up|down|stable",
  confidence: 85
} */
```

### Recommendations
```javascript
const recs = FinancialInsights.getRecommendations();
/* [
  {
    priority: "high|medium|low",
    category: "Safety|Debt|Spending|Savings|Growth|Goals",
    title: "Build Emergency Fund",
    description: "...",
    action: "Set goal of...",
    impact: "Peace of mind"
  },
  ...
] */
```

### Financial Metrics
```javascript
const netWorth = FinancialInsights.calculateNetWorth();
// Assets - Liabilities - Debt

const savingsRate = FinancialInsights.calculateSavingsRate();
// Percentage of income saved

const monthlyAvg = FinancialInsights.getAverageMonthlySpending();
// Average monthly spending

const budgetAdherence = FinancialInsights.getBudgetAdherence();
// % of categories under budget

const timeline = FinancialInsights.getWealthTimeline();
// Array of {month, wealth, spending}
```

---

## 🔐 Data API (Core)

### User Management
```javascript
WW.getUsers();           // Get all users
WW.userExists(name);     // Check if user exists
WW.createUser(name, pin); // Create new user
WW.verifyPin(name, pin); // Verify login
WW.login(name);          // Login user
WW.logout();             // Logout & reload
WW.getLastUser();        // Get previous user
```

### Data Access
```javascript
WW.salary;               // User's salary
WW.currency;            // Currency symbol
WW.currencyCode;        // Currency code (JPY, USD, etc)
WW.budget;              // Budget by category
WW.goals;               // Goals array
WW.debts;               // Debts array
WW.subscriptions;       // Subscriptions array
WW.expenses;            // Expenses array
WW.assets;              // Assets array
WW.liabilities;         // Liabilities array
WW.streak;              // Check-in streak
WW.settings;            // User settings
```

### Save Methods
```javascript
WW._set(key, value);    // Save single value
WW._saveAllData();      // Save all (NEW in v4)
```

---

## 🎮 Usage Examples

### Example 1: Check Budget & Send Alert
```javascript
const spent = WW.expenses
  .filter(e => e.category === 'Food' && isThisMonth(e.date))
  .reduce((sum, e) => sum + e.amount, 0);

const budget = WW.budget['Food'];

if (spent >= budget * 0.8) {
  NotificationsService.checkBudgetAlert('Food', spent, budget);
}
```

### Example 2: Create Automated Savings Plan
```javascript
// Add recurring transfer
RecurringTransactions.addRecurring({
  name: "Auto-Save to Emergency",
  amount: 500,
  type: "expense",
  category: "Savings",
  frequency: "monthly",
  daysBeforeNotify: 1,
});

// Process it
RecurringTransactions.processDueTransactions();

// Check progress
const goal = WW.goals.find(g => g.name === 'Emergency Fund');
console.log(`Progress: ${goal.current} / ${goal.target}`);
```

### Example 3: Export & Backup Data
```javascript
// Backup now
const backup = DataBackup.exportJSON();

// Schedule restore
setTimeout(async () => {
  const file = new File([JSON.stringify(backup)], "backup.json");
  const result = await DataBackup.importJSON(file);
  console.log(result.message);
}, 60000);
```

### Example 4: Get Financial Recommendations
```javascript
const score = FinancialInsights.calculateHealthScore();
const recs = FinancialInsights.getRecommendations();

console.log(`Your health score: ${score}/100`);
recs.forEach(rec => {
  if (rec.priority === 'high') {
    NotificationsService.sendNotifications(
      rec.title,
      'recommendation',
      rec
    );
  }
});
```

### Example 5: Monthly Financial Report
```javascript
const patterns = FinancialInsights.getSpendingPatterns();
const forecast = FinancialInsights.forecastNextMonth();
const recurring = RecurringTransactions.getMonthlyProjection();

const report = {
  thisMonth: {
    spent: Object.values(patterns.byMonth).pop().total,
    byCategory: patterns.byCategory,
    trend: patterns.trend,
  },
  nextMonth: {
    forecast: forecast.baselineForecast,
    recurring: recurring.total,
    confidence: forecast.confidence,
  },
};

console.log(report);
```

---

## 🧪 Testing

### Console Tests
```javascript
// Test notifications
NotificationsService.sendNotifications("Test", "general", {});

// Test backup
const backup = DataBackup.exportJSON();
console.log(backup);

// Test recurring
const result = RecurringTransactions.processDueTransactions();
console.log(`Applied: ${result.applied}, Failed: ${result.failed}`);

// Test insights
const score = FinancialInsights.calculateHealthScore();
console.log(`Health Score: ${score}`);
```

### Data Validation
```javascript
// Check data integrity
const validation = DataBackup.validateData();
console.log(validation);

// Check storage
const stats = DataBackup.getStorageStats();
console.log(`Using ${stats.usedMB}MB of ${stats.limitMB}MB`);

// List all keys
console.log(Object.keys(localStorage).length, 'items in storage');
```

---

## 🚀 Performance Tips

### Do's
- ✅ Use recurring for bills (faster than manual)
- ✅ Export backups regularly
- ✅ Enable alerts (no CPU impact)
- ✅ Process insights monthly

### Don'ts
- ❌ Don't log 100 transactions per day
- ❌ Don't keep >50,000 items (archive old)
- ❌ Don't run insights on 10-year dataset
- ❌ Don't make 1000 backups (it handles this auto)

### Optimization
```javascript
// Archive old expenses
const old = WW.expenses.filter(e => e.date < "2024-01-01");
const backup = { expenses: old }; // Save separately
WW.expenses = WW.expenses.filter(e => e.date >= "2024-01-01");
WW._saveAllData();
```

---

## 🔄 Workflow Integration

### CMS Integration (Planned)
Future support for syncing with:
- Google Sheets
- Excel Online
- Notion
- Airtable

### API Integration (Coming)
Build on WealthWise data with:
```javascript
// In v5+: REST API
fetch('/api/expenses', { method: 'GET' });
fetch('/api/goals', { method: 'POST', body: goalData });
```

---

**API Reference Version:** 4.0  
**Last Updated:** June 2026
