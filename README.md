# WealthWise v4 — Personal Finance OS 🚀

Your data-first, privacy-first personal finance app. **Zero backend, everything stays on your device.**

**[✨ 5 New Features](#-5-new-features)**  |  **[🚀 Deploy on GitHub](#-deploy-on-github-pages)**  |  **[📧 Email Alerts](#-email-notifications)**  |  **[🔒 Data Privacy](#data-privacy)**

---

## ✨ 5 New Features

### 1. **📧 Multi-Channel Notifications**
- **Email alerts** via EmailJS (free tier)
- **SMS alerts** via Twilio (optional)  
- **Browser push notifications** (instant)
- **In-app alert panel** with history

**Alerts for:**
- Budget overspend (80%+ of limit)
- Goal milestones (25%, 50%, 75%, 100%)
- Stock price targets
- Payment reminders
- Weekly digest reports

### 2. **💾 Smart Data Backup**
- **Auto-daily backup** to IndexedDB (survives app deletion)
- **Manual export** to JSON (restore anytime)
- **CSV export** by category (expenses, goals, debts, assets)
- **Restore from backup** with 1-click
- **Data integrity check** to detect corruption

### 3. **🔄 Recurring Transactions**
- Auto-add recurring bills, subscriptions, and income
- Support for: daily, weekly, biweekly, monthly, quarterly, yearly
- **Payment reminders** (configurable days before)
- **Projected monthly spending** from recurring items
- Smart detection of unused recurring transactions

### 4. **📊 Financial Insights & Analytics**
- **Health Score** (0-100) based on 6 factors:
  - Emergency fund status
  - Debt-to-wealth ratio
  - Savings rate
  - Budget adherence
  - Goal progress
  - Consistency streak
- **Spending pattern analysis** (by category, month, day)
- **Anomaly detection** (unusual transactions)
- **Next month forecast** with confidence level
- **Smart recommendations** (priority-ranked)

### 5. **🎯 Advanced Analytics Dashboard**
- **Wealth timeline** chart
- **Category breakdown** with trends
- **Goal progress tracker**
- **Budget vs actual** comparison
- **Savings rate monitoring**
- **Net worth trends**

---

## 🚀 Deploy on GitHub Pages

### Prerequisites
- GitHub account (free)
- This repo

### Steps

1. **Fork or Clone**
   ```bash
   git clone https://github.com/yourusername/WealthWise.git
   cd WealthWise
   ```

2. **Create GitHub Pages branch**
   ```bash
   git checkout -b gh-pages
   git push origin gh-pages
   ```

3. **Enable GitHub Pages in Settings**
   - Go to repo Settings → Pages
   - Source: `gh-pages` branch
   - Save
   - Your site: `https://yourusername.github.io/WealthWise/`

4. **Access Your App**
   ```
   https://yourusername.github.io/WealthWise/
   ```

✅ **Your personal finance app is now live!**

---

## 📧 Email Notifications Setup

### Option A: EmailJS (Easiest - Free Tier)

1. **Sign up** at [emailjs.com](https://www.emailjs.com/)
2. **Create email service** (Gmail, Outlook, etc.)
3. **Get credentials:**
   - Public Key
   - Service ID
   - Template ID

4. **Add to WealthWise Settings:**
   - Open Settings → Notifications → Email Setup
   - Paste your keys
   - Test send

### Option B: Twilio SMS (Optional)

1. **Sign up** at [twilio.com](https://www.twilio.com/)
2. **Get free trial credits** ($15)
3. **Get credentials:**
   - Account SID
   - Auth Token
   - Your Twilio phone number

4. **Add to Settings → SMS Setup**

---

## 🔒 Data Privacy

✅ **All data stays on YOUR device**
- No backend servers
- No data harvesting
- No tracking
- Works fully offline (PWA)

**Data is stored in:**
- `localStorage` (auto-synced between sessions)
- `IndexedDB` (backups)

**You own your data.** Export anytime as JSON/CSV.

---

## 📱 Features Matrix

| Feature | Status | New in v4? |
|---------|--------|-----------|
| Budget Tracking | ✅ | — |
| Expense Logging | ✅ | — |
| Investment Tracking | ✅ | — |
| Goal Planning | ✅ | — |
| Debt Management | ✅ | — |
| Stock Markets | ✅ | — |
| Multi-user Support | ✅ | — |
| Dark Mode | ✅ | — |
| **Email Alerts** | ✅ | **NEW** |
| **SMS Alerts** | ✅ | **NEW** |
| **Auto Backup** | ✅ | **NEW** |
| **Recurring Bills** | ✅ | **NEW** |
| **Financial Health Score** | ✅ | **NEW** |

---

## ⚙️ Settings & Configuration

### Notifications
- [ ] Email Alerts
- [ ] SMS Alerts
- [ ] Budget Alerts
- [ ] Goal Milestones
- [ ] Weekly Digest
- [ ] Payment Reminders

### Data
- Export JSON
- Export CSV
- View Backups
- Check Storage Used
- Validate Data Integrity

### Recurring Transactions
- Add/edit/delete recurring
- View upcoming (next 30 days)
- Monthly projection
- Category breakdown

### Insights
- View health score
- Spending patterns
- Anomalies
- Recommendations
- Forecast
- Timeline

---

## 🛠️ Development

### Project Structure
```
wealthwise/
├── index.html              # Main app
├── manifest.json           # PWA config
├── sw.js                   # Service worker (offline)
├── css/
│   └── main.css           # All styles
├── js/
│   ├── data.js            # Data management
│   ├── app.js             # Router & auth
│   ├── notifications.js   # NEW: Alerts ⭐
│   ├── backup.js          # NEW: Backup/export ⭐
│   ├── recurring.js       # NEW: Recurring txns ⭐
│   ├── insights.js        # NEW: Analytics ⭐
│   ├── dashboard.js       # Home page
│   ├── budget.js          # Budget module
│   ├── expenses.js        # Expense tracking
│   └── ... (more modules)
└── icons/                 # App icons
```

### Install for Development
```bash
# No build step needed! Pure HTML/CSS/JS
# Just serve with any HTTP server:

python3 -m http.server 8000
# or
npx serve

# Visit: http://localhost:8000/wealthwise/
```

### Add Your Own Features

#### 1. Create a new module
```javascript
// js/myfeature.js
const MyFeature = {
  doSomething() {
    // Your code
  },
};
```

#### 2. Add to index.html
```html
<script src="js/myfeature.js"></script>
```

#### 3. Use in app
```javascript
MyFeature.doSomething();
```

---

## 🐛 Troubleshooting

### Data not persisting?
- Check browser localStorage limit (usually 5-10MB)
- Try exporting backup before clearing browser data
- Use `DataBackup.getStorageStats()` in console

### Notifications not working?
- Grant browser notification permission
- Check EmailJS credentials in settings
- Test with `NotificationsService.sendEmail(...)`

### Offline not working?
- Service worker needs HTTPS (except localhost)
- Check Network tab → Service Workers
- Clear cache & reload

### Import failing?
- Ensure JSON is from WealthWise export
- Check file encoding (UTF-8)
- Try with smaller file first

---

## 📊 Data Export Examples

### Export for Taxes
```javascript
DataBackup.exportCSV() // All expenses by category
// Download & open in Excel
// Filter by date range
// Group by category
```

### Backup Before Major Change
```javascript
const backup = DataBackup.exportJSON()
// Save the file
// Make changes
// Restore if needed
```

### Share Budget Data (Anonymized)
```javascript
const data = DataBackup.exportJSON()
// Remove personal info
// Share insights with partner
```

---

## 🌐 Browser Support

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✅ | Full support |
| Firefox | ✅ | Full support |
| Safari | ✅ | Full support (iOS 11+) |
| Edge | ✅ | Full support |
| IE 11 | ❌ | Not supported |

---

## 📜 License

MIT License — Do whatever you want with this code!

See `LICENSE` file for details.

---

## 🤝 Contributing

Contributions welcome!

1. Fork the repo
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -am 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

---

## 💡 Tips & Tricks

### Set Up Smart Alerts
1. Go to Settings → Notifications
2. Connect EmailJS (2 min setup)
3. Enable budget alerts (80% of limit)
4. Add goal milestones
5. Get weekly digest email

### Automate Your Finances
1. Add recurring transactions (salary, bills, subscriptions)
2. Let app auto-apply on schedule
3. Never miss a payment date
4. See projected monthly spending

### Monitor Your Health Score
- Target: 70+ (healthy)
- 50-70: Room for improvement
- <50: Needs attention
- Check dashboardfor detailed breakdown

### Build Emergency Fund
1. Create "Emergency Fund" goal
2. Set target (6 months expenses)
3. Check progress in Dashboard
4. Get alerts at 25%, 50%, 75%, 100%

---

## 🚀 Roadmap

- [ ] Mobile app (React Native)
- [ ] Multi-device sync (via encrypted cloud)
- [ ] AI recommendations
- [ ] Tax report generation
- [ ] Bill split (shared expenses)
- [ ] Investment portfolio optimizer
- [ ] Cashback tracker
- [ ] Real estate tracking

---

## 📞 Support

**Need help?**
- Check GitHub Issues
- Review Troubleshooting section above
- Check browser console for errors (`F12`)

---

**Made with ❤️ for your financial freedom**

Version: 4.0 (with 5 new features)  
Last updated: June 2026
