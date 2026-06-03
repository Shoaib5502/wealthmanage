// ===== FEATURE 5: ENHANCED BACKUP & EXPORT MANAGER =====
// Advanced backup, restore, and export to CSV, JSON, PDF with version control

const BackupManager = {
  backups: [],
  autoBackupEnabled: true,
  autoBackupInterval: 24 * 3600 * 1000, // Daily

  init() {
    this.loadBackups();
    this.setupAutoBackup();
    this.cleanOldBackups();
  },

  // Create manual backup
  createBackup(label = '') {
    const backup = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      label: label || `Backup ${new Date().toLocaleDateString()}`,
      size: 0,
      hash: this.generateHash(),
      data: {
        salary: WW.salary,
        currency: WW.currency,
        currencyCode: WW.currencyCode,
        budget: WW.budget,
        goals: JSON.parse(JSON.stringify(WW.goals || [])),
        debts: JSON.parse(JSON.stringify(WW.debts || [])),
        subscriptions: JSON.parse(JSON.stringify(WW.subscriptions || [])),
        expenses: JSON.parse(JSON.stringify(WW.expenses || [])),
        assets: JSON.parse(JSON.stringify(WW.assets || [])),
        liabilities: JSON.parse(JSON.stringify(WW.liabilities || [])),
        settings: JSON.parse(JSON.stringify(WW.settings || {}))
      }
    };

    const json = JSON.stringify(backup.data);
    backup.size = new Blob([json]).size;
    this.backups.unshift(backup);
    this.saveBackups();
    
    return backup;
  },

  // Restore from backup
  restoreBackup(backupId) {
    const backup = this.backups.find(b => b.id === backupId);
    if (!backup) return {success: false, error: 'Backup not found'};

    try {
      Object.keys(backup.data).forEach(key => {
        WW[key] = JSON.parse(JSON.stringify(backup.data[key]));
      });
      WW.save();
      
      return {
        success: true,
        restored: backup.label,
        timestamp: backup.timestamp
      };
    } catch(e) {
      return {success: false, error: e.message};
    }
  },

  // Auto backup
  setupAutoBackup() {
    if (!this.autoBackupEnabled) return;
    
    setInterval(() => {
      const lastBackup = this.backups[0];
      const shouldBackup = !lastBackup || (Date.now() - new Date(lastBackup.timestamp)) > this.autoBackupInterval;
      
      if (shouldBackup) {
        this.createBackup(`Auto - ${new Date().toLocaleDateString()}`);
      }
    }, this.autoBackupInterval);
  },

  // Export to JSON
  exportJSON() {
    const data = {
      exportDate: new Date().toISOString(),
      user: WW.currentUser,
      version: '1.0',
      data: {
        salary: WW.salary,
        currency: WW.currency,
        currencyCode: WW.currencyCode,
        budget: WW.budget,
        goals: WW.goals || [],
        debts: WW.debts || [],
        subscriptions: WW.subscriptions || [],
        expenses: WW.expenses || [],
        assets: WW.assets || [],
        liabilities: WW.liabilities || [],
        settings: WW.settings || {}
      }
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
    this.downloadFile(blob, `wealthwise_export_${Date.now()}.json`);
    
    return data;
  },

  // Export to CSV
  exportCSV() {
    let csv = 'WealthWise Export - ' + new Date().toLocaleDateString() + '\n\n';

    // Expenses
    csv += 'EXPENSES\n';
    csv += 'Date,Description,Category,Amount,Currency\n';
    (WW.expenses || []).forEach(e => {
      csv += `"${new Date(e.date).toLocaleDateString()}","${e.description || ''}","${e.category || 'Other'}",${e.amount},"${WW.currency}"\n`;
    });

    // Goals
    csv += '\nGOALS\n';
    csv += 'Name,Target,Current,Progress (%),Deadline\n';
    (WW.goals || []).forEach(g => {
      const progress = Math.round((g.current / g.target) * 100);
      csv += `"${g.name}",${g.target},${g.current},${progress},"${g.deadline || ''}"\n`;
    });

    // Debts
    csv += '\nDEBTS\n';
    csv += 'Name,Amount,Interest Rate (%),Min Payment,Due Date\n';
    (WW.debts || []).forEach(d => {
      csv += `"${d.name}",${d.amount},${d.interestRate || 0},${d.minPayment || 0},"${d.dueDate || ''}"\n`;
    });

    // Subscriptions
    csv += '\nSUBSCRIPTIONS\n';
    csv += 'Name,Cost,Period,Active\n';
    (WW.subscriptions || []).forEach(s => {
      csv += `"${s.name}",${s.cost},"${s.period || 'monthly'}","${s.active !== false ? 'Yes' : 'No'}"\n`;
    });

    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    this.downloadFile(blob, `wealthwise_expenses_${Date.now()}.csv`);
    
    return csv;
  },

  // Export to HTML (for viewing/printing)
  exportHTML() {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WealthWise Report - ${new Date().toLocaleDateString()}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
    h1 { color: #7c6af7; }
    h2 { color: #a855f7; margin-top: 30px; border-bottom: 2px solid #7c6af7; padding-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background-color: #f0f0f0; font-weight: bold; }
    .summary { background: #f9f9f9; padding: 15px; border-radius: 8px; margin: 15px 0; }
    .metric { display: inline-block; margin-right: 30px; }
    .metric-label { font-size: 12px; color: #666; }
    .metric-value { font-size: 24px; font-weight: bold; color: #7c6af7; }
  </style>
</head>
<body>
  <h1>💰 WealthWise Financial Report</h1>
  <p>Generated: ${new Date().toLocaleString()}</p>
  
  <div class="summary">
    <div class="metric">
      <div class="metric-label">Total Expenses</div>
      <div class="metric-value">¥${(WW.expenses || []).reduce((a,b) => a + b.amount, 0).toLocaleString()}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Budget</div>
      <div class="metric-value">¥${(WW.budget || 0).toLocaleString()}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Goals</div>
      <div class="metric-value">${(WW.goals || []).length}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Debts</div>
      <div class="metric-value">¥${(WW.debts || []).reduce((a,b) => a + b.amount, 0).toLocaleString()}</div>
    </div>
  </div>

  <h2>Recent Expenses</h2>
  <table>
    <tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr>
    ${(WW.expenses || []).slice(0, 20).map(e => 
      `<tr><td>${new Date(e.date).toLocaleDateString()}</td><td>${e.description || '-'}</td><td>${e.category || 'Other'}</td><td>¥${e.amount.toLocaleString()}</td></tr>`
    ).join('')}
  </table>

  <h2>Financial Goals</h2>
  <table>
    <tr><th>Goal</th><th>Target</th><th>Current</th><th>Progress</th><th>Deadline</th></tr>
    ${(WW.goals || []).map(g => {
      const pct = Math.round((g.current / g.target) * 100);
      return `<tr><td>${g.name}</td><td>¥${g.target.toLocaleString()}</td><td>¥${g.current.toLocaleString()}</td><td>${pct}%</td><td>${g.deadline || '-'}</td></tr>`;
    }).join('')}
  </table>

  <h2>Active Debts</h2>
  <table>
    <tr><th>Creditor</th><th>Amount</th><th>Interest %</th><th>Min Payment</th></tr>
    ${(WW.debts || []).map(d => 
      `<tr><td>${d.name}</td><td>¥${d.amount.toLocaleString()}</td><td>${d.interestRate || 0}%</td><td>¥${d.minPayment || 0}</td></tr>`
    ).join('')}
  </table>

  <hr style="margin-top: 40px;">
  <p style="color: #999; font-size: 12px;">This report was generated by WealthWise</p>
</body>
</html>
    `;

    const blob = new Blob([html], {type: 'text/html;charset=utf-8;'});
    this.downloadFile(blob, `wealthwise_report_${Date.now()}.html`);
    
    return html;
  },

  // Helper: Download file
  downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  // Helper: Generate hash
  generateHash() {
    return Math.random().toString(36).substring(2, 15);
  },

  // Get all backups
  getBackups() {
    return this.backups.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  // Delete backup
  deleteBackup(backupId) {
    this.backups = this.backups.filter(b => b.id !== backupId);
    this.saveBackups();
  },

  // Clean old backups (keep only last 30)
  cleanOldBackups() {
    if (this.backups.length > 30) {
      this.backups = this.backups.slice(0, 30);
      this.saveBackups();
    }
  },

  // Storage
  saveBackups() {
    try {
      localStorage.setItem(`ww_u_${WW.currentUser}_backups`, JSON.stringify(this.backups.map(b => ({
        ...b,
        data: undefined // Don't store full data in backups list
      }))));
    } catch(e) {
      console.warn('Failed to save backups:', e);
    }
  },

  loadBackups() {
    try {
      const saved = localStorage.getItem(`ww_u_${WW.currentUser}_backups`);
      if (saved) this.backups = JSON.parse(saved);
    } catch(e) {
      console.warn('Failed to load backups:', e);
    }
  }
};

// Initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => BackupManager.init());
} else {
  BackupManager.init();
}

window.BackupManager = BackupManager;
