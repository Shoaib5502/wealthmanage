# WealthWise Setup Guide — Features & Notifications

## Quick Start (2 minutes)

1. Deploy on GitHub Pages (see README)
2. Open app
3. Create account (PIN-protected, local only)
4. Dashboard auto-loads with tips

That's it! App works offline. Data stays on your device.

---

## Enable Email Notifications (5 minutes)

### Step 1: EmailJS Account
1. Go to **[emailjs.com](https://www.emailjs.com/)** → Sign Up (free)
2. Verify email
3. Go to **Dashboard** → **Email Services**
4. Click **Add Service**
5. Choose your email provider (Gmail, Outlook, etc.)
6. Authorize connection
7. **Copy Service ID** (you'll need it)

### Step 2: Get Your Keys
1. Go to **Account** → **API** (top right)
2. **Copy Public Key** (save somewhere safe)
3. Go back to **Email Services**
4. **Copy Template ID** (or create default)
5. Note your **Service ID**

### Step 3: Add to WealthWise
1. Open WealthWise
2. Go to **Settings ⚙️** → **Notifications** → **Email Setup**
3. Paste:
   - Public Key
   - Service ID
   - Template ID
4. Enter your email address
5. **Test Send** button (you'll get a test email)
6. If it works → **Save**

### Step 4: Configure Alerts
Back in **Settings → Notifications:**
- ☑️ Budget Alerts (when 80% spent)
- ☑️ Goal Milestones (when hit 25%, 50%, 75%, 100%)
- ☑️ Weekly Report (Sunday email)
- ☑️ Payment Reminders (before due date)

**Done!** You'll now get email alerts.

---

## Enable SMS Alerts (Optional - 5 minutes)

### Step 1: Twilio Account
1. Go to **[twilio.com](https://www.twilio.com/)** → Sign Up (free)
2. Get **$15 free trial credit**
3. Verify phone number (for SMS sending)
4. Go to **Console Dashboard**

### Step 2: Get Credentials
1. Find your **Account SID** (on dashboard)
2. Find **Auth Token** (click Show)
3. Go to **Phone Numbers** → **Manage Numbers**
4. Get your **Twilio phone number** (e.g., +1-234-567-8900)
5. Copy all three

### Step 3: Add to WealthWise
1. Open WealthWise
2. Settings ⚙️ → Notifications → SMS Setup
3. Paste:
   - Account SID
   - Auth Token
   - Twilio Phone (From)
4. Enter your phone (To: +1-234-567-8900)
5. **Test Send**
6. If it works → **Save**

**Note:** SMS uses free credits. Estimate ~$0.01 per SMS.

---

## Backup & Restore (Critical!)

### Auto-Backup
- ✅ Happens daily (stored in IndexedDB)
- ✅ Survives browser cache clearing
- ✅ Keeps last 30 backups
- Go to **Settings → Data → View Auto-Backups** to see them

### Manual Backup
1. Go to **Settings → Data → Export**
2. Choose format:
   - **JSON** (complete backup, for restore)
   - **CSV** (for Excel/sheets, read-only)
3. File downloads automatically
4. **Save somewhere safe** (cloud, email, etc.)

### Restore from Backup
**If you lose data:**
1. Go to **Settings → Data → Import**
2. Select your backup file (.json)
3. Click **Restore**
4. All data recovers immediately

**If browser data cleared:**
1. Go to **Settings → Data → Auto-Backups**
2. Pick a recent backup
3. Click **Restore**

---

## Recurring Transactions (Set & Forget)

### Add Recurring Bill
1. Go to **Dashboard** or **Expenses**
2. Click **Add Recurring Transaction**
3. Fill in:
   - Name: "Netflix"
   - Amount: 15
   - Category: Entertainment
   - Frequency: Monthly
   - Start Date: Today
   - Notify me: 3 days before
4. **Save**

### Add Recurring Income
1. Same as above
2. Type: **Income**
3. Name: "Salary"
4. Amount: 5000
5. Frequency: Monthly

**Smart Features:**
- Auto-applies on schedule
- Sends payment reminders
- Shows monthly projection
- Suggests unused items to disable

### View Upcoming
1. **Dashboard** → **Upcoming Recurring**
2. See what's due this month
3. Never miss a payment

### Monthly Projection
1. **Dashboard** → **Projected Spending**
2. Based on recurring items only
3. See cash flow forecast
4. Plan ahead

---

## Financial Health Score

### What It Measures
**Calculated from:**
1. **Emergency Fund** (25%) — Have 3-6 months saved?
2. **Debt Ratio** (25%) — Debt vs assets
3. **Savings Rate** (20%) — % of income saved (target: 20%)
4. **Budget Adherence** (15%) — Staying in budget?
5. **Goal Progress** (10%) — On track with goals?
6. **Consistency** (5%) — Daily check-in streak?

### Your Score
- **90-100:** 🟢 Excellent (keep it up!)
- **70-89:** 🟡 Good (room for improvement)
- **50-69:** 🟠 Fair (needs attention)
- **<50:** 🔴 Needs work (check recommendations)

### How to Improve
Go to **Dashboard → Recommendations** for personalized tips:
- Build emergency fund
- Pay down high-interest debt
- Increase savings rate
- Review subscriptions
- Boost goal funding

---

## Insights & Analytics

### Spending Patterns
**Dashboard → Insights**
- See spending by category
- Monthly trends
- Detection of unusual spikes
- Comparison to average

### Anomaly Detection
Auto-alerts if:
- Single transaction is 2x+ category average
- Monthly spending 30%+ above average
- Subscription costs exploding

### Monthly Forecast
- Based on last 12 months
- Adjusted for recurring items
- Shows confidence level
- Helps plan ahead

### Smart Recommendations
Ranked by priority:
1. **HIGH** - Emergency fund, high-interest debt
2. **MEDIUM** - Subscriptions, savings rate
3. **LOW** - Investment optimization

---

## Data Privacy Checklist

✅ **All local (device-only)**
- No servers
- No tracking
- No data sharing
- Works offline

✅ **You own your data**
- Export anytime (JSON/CSV)
- Delete anytime
- No lock-in

⚠️ **Optional integrations**
- EmailJS (for email) — runs on their servers
- Twilio (for SMS) — runs on their servers
- Your credentials stored locally only

**Never shared:** Personal data, transactions, or account info

---

## Troubleshooting

### Emails not arriving?
```
1. Check spam folder
2. Verify EmailJS key in Settings
3. Test Send → check for errors
4. Go to emailjs.com dashboard → check activity log
```

### SMS not working?
```
1. Check Twilio balance (need $$ credit)
2. Verify phone format: +1-234-567-8900
3. Check Account SID & Token
4. Try Test Send
```

### Data not saving?
```
1. Check browser storage: Settings → Data → Storage Stats
2. If >5MB, export & clear
3. Check console (F12) for errors
4. Try different browser
```

### Recurring not applying?
```
1. Check date format (YYYY-MM-DD)
2. Verify it's marked "Enabled"
3. Check "Last Applied" date
4. Manual apply: Settings → Data → Process Recurring
```

### Backup won't restore?
```
1. Ensure file is valid JSON
2. Check it's WealthWise format (has "data" key)
3. Try Chrome DevTools: F12 → Console
4. Run: await DataBackup.restoreBackup(id)
```

---

## Advanced Tips

### Export for Taxes
```javascript
// Open console (F12), run:
DataBackup.exportJSON()
// Download file, import to tax software
```

### Check Data Health
```javascript
// Open console (F12), run:
DataBackup.validateData()
// Will show any corruption
```

### See All Alerts
```javascript
// Open console (F12), run:
NotificationsService.getAlerts()
// Shows last 50 alerts with timestamps
```

### Manually Process Recurring
```javascript
// Open console (F12), run:
RecurringTransactions.processDueTransactions()
// Applies due items immediately
```

### View Raw Data
```javascript
// Open console (F12), run:
console.log(WW)
// Shows entire data object
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+S` | Save (auto-save, but this forces) |
| `Ctrl+E` | Export data |
| `Ctrl+N` | New transaction |
| `Esc` | Close modals |
| `?` | Help/Keyboard shortcuts |

---

## Performance Tips

### If App Gets Slow
1. You have too much data (>5000 transactions)
2. Export backup: **Settings → Data → Export**
3. Create new account (fresh start)
4. Import only recent 2 years

### Optimize Storage
1. **Settings → Data → Storage Stats** — See usage
2. Delete old expenses (archive first)
3. Compress with **Archive** feature (coming soon)

### Faster Backups
1. Use IndexedDB (auto) instead of localStorage
2. Export JSON only when needed
3. Keep <10MB total

---

## Common Use Cases

### "I want to share budget with spouse"
1. Export JSON
2. Remove sensitive info
3. Share file
4. They import into their account
5. Both see same data

### "I'm switching devices"
1. Export JSON on old device
2. Install app on new device
3. Import JSON
4. All data transfers instantly

### "I need tax records"
1. Export CSV (by category)
2. Filter to date range
3. Open in Excel
4. Sort & analyze

### "I want to plan for next month"
1. **Dashboard → Projected Spending**
2. Review monthly forecast
3. Add/remove goals
4. Adjust recurring items

### "My phone died, data OK?"
1. Account is PIN-protected
2. Data in IndexedDB (survives)
3. Log in again
4. Data restores automatically
5. If not: **Settings → Auto-Backups → Restore**

---

## Need More Help?

- **Check GitHub Issues** — Common problems
- **Review README.md** — Full feature list  
- **Browser Console** (F12) — Error messages
- **Test Features** — Try with sample data first

---

**Last Updated:** June 2026  
**Version:** 4.0 with Email & SMS Support
