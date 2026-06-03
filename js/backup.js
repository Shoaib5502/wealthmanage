// ===== DATA BACKUP & EXPORT MODULE =====
// Export to CSV/JSON, auto-backup, import data

const DataBackup = {
  // ── EXPORT TO JSON ──
  exportJSON() {
    const userData = {
      exported: new Date().toISOString(),
      user: WW.currentUser,
      data: {
        salary: WW.salary,
        currency: WW.currency,
        currencyCode: WW.currencyCode,
        budget: WW.budget,
        goals: WW.goals,
        debts: WW.debts,
        subscriptions: WW.subscriptions,
        expenses: WW.expenses,
        assets: WW.assets,
        liabilities: WW.liabilities,
        salaryHistory: WW.salaryHistory,
        streak: WW.streak,
        settings: WW.settings,
      },
    };

    const blob = new Blob([JSON.stringify(userData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wealthwise_backup_${WW.currentUser}_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    return userData;
  },

  // ── EXPORT TO CSV ──
  exportCSV() {
    const csvs = [];

    // Expenses CSV
    csvs.push(this.arrayToCSV('Expenses', WW.expenses, [
      'date', 'category', 'amount', 'description', 'payment_method', 'tags'
    ]));

    // Goals CSV
    csvs.push(this.arrayToCSV('Goals', WW.goals, [
      'name', 'emoji', 'target', 'current', 'deadline', 'color'
    ]));

    // Debts CSV
    csvs.push(this.arrayToCSV('Debts', WW.debts, [
      'name', 'amount', 'interest', 'minimum', 'nextPayment', 'status'
    ]));

    // Subscriptions CSV
    csvs.push(this.arrayToCSV('Subscriptions', WW.subscriptions, [
      'name', 'cost', 'billingCycle', 'nextBilling', 'status'
    ]));

    // Assets CSV
    csvs.push(this.arrayToCSV('Assets', WW.assets, [
      'name', 'type', 'value', 'lastUpdated'
    ]));

    const blob = new Blob([csvs.join('\n\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wealthwise_data_${WW.currentUser}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },

  // ── ARRAY TO CSV ──
  arrayToCSV(title, array, columns) {
    let csv = title + '\n';
    csv += columns.join(',') + '\n';

    array.forEach(row => {
      csv += columns.map(col => {
        let val = row[col];
        if (typeof val === 'object') val = JSON.stringify(val);
        if (typeof val === 'string' && val.includes(',')) val = `"${val}"`;
        return val || '';
      }).join(',') + '\n';
    });

    return csv;
  },

  // ── IMPORT JSON ──
  async importJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);

          // Validate structure
          if (!data.data || !data.user) {
            throw new Error('Invalid WealthWise backup format');
          }

          // Merge data (preserve existing, add new)
          Object.assign(WW, data.data);

          // Save to localStorage
          WW._saveAllData();

          resolve({
            success: true,
            message: `Imported backup from ${data.exported}`,
            itemsImported: Object.keys(data.data).length,
          });
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  },

  // ── AUTO-BACKUP (daily) ──
  scheduleAutoBackup() {
    const lastBackup = parseInt(localStorage.getItem('ww_last_backup') || 0);
    const dayMs = 24 * 60 * 60 * 1000;

    if (Date.now() - lastBackup > dayMs) {
      this.createAutoBackup();
      localStorage.setItem('ww_last_backup', Date.now());
    }
  },

  // ── CREATE AUTO-BACKUP (stored in IndexedDB) ──
  async createAutoBackup() {
    const backup = {
      timestamp: Date.now(),
      user: WW.currentUser,
      data: {
        salary: WW.salary,
        budget: WW.budget,
        goals: WW.goals,
        debts: WW.debts,
        expenses: WW.expenses,
        assets: WW.assets,
        subscriptions: WW.subscriptions,
      },
    };

    try {
      const db = await this.openIndexedDB();
      const tx = db.transaction(['backups'], 'readwrite');
      const store = tx.objectStore('backups');

      // Keep last 30 backups
      const allBackups = await new Promise((resolve, reject) => {
        store.getAll().onsuccess = (e) => resolve(e.target.result);
      });

      if (allBackups.length >= 30) {
        const oldest = allBackups.sort((a, b) => a.timestamp - b.timestamp)[0];
        await new Promise((resolve) => {
          store.delete(oldest.id).onsuccess = resolve;
        });
      }

      await new Promise((resolve, reject) => {
        store.add(backup).onsuccess = resolve;
        store.add(backup).onerror = reject;
      });

      console.log('Auto-backup created');
    } catch (err) {
      console.error('Auto-backup failed:', err);
    }
  },

  // ── INDEXEDDB SUPPORT ──
  openIndexedDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('WealthWiseDB', 1);

      req.onerror = () => reject(req.error);
      req.onsuccess = () => resolve(req.result);

      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('backups')) {
          db.createObjectStore('backups', { keyPath: 'id', autoIncrement: true });
        }
      };
    });
  },

  // ── GET AUTO-BACKUPS ──
  async getAutoBackups() {
    try {
      const db = await this.openIndexedDB();
      const tx = db.transaction(['backups'], 'readonly');
      const store = tx.objectStore('backups');

      return new Promise((resolve, reject) => {
        store.getAll().onsuccess = (e) => {
          resolve(e.target.result.sort((a, b) => b.timestamp - a.timestamp));
        };
        store.getAll().onerror = reject;
      });
    } catch (err) {
      console.error('Failed to get backups:', err);
      return [];
    }
  },

  // ── RESTORE FROM AUTO-BACKUP ──
  async restoreBackup(backupId) {
    try {
      const db = await this.openIndexedDB();
      const tx = db.transaction(['backups'], 'readonly');
      const store = tx.objectStore('backups');

      const backup = await new Promise((resolve, reject) => {
        store.get(backupId).onsuccess = (e) => resolve(e.target.result);
        store.get(backupId).onerror = reject;
      });

      if (backup) {
        Object.assign(WW, backup.data);
        WW._saveAllData();
        return { success: true, message: 'Backup restored successfully' };
      }
    } catch (err) {
      console.error('Restore failed:', err);
      return { success: false, error: err.message };
    }
  },

  // ── CLOUD BACKUP (optional: Google Drive, Dropbox, OneDrive) ──
  async uploadToCloud(provider) {
    const backup = this.exportJSON();
    
    const msg = `Cloud backup support coming soon for ${provider}. \n
      For now: Export JSON manually and upload to Google Drive/Dropbox.`;
    
    alert(msg);
    console.log('Backup ready for cloud:', backup);
  },

  // ── SYNC ACROSS DEVICES ──
  generateSyncCode() {
    const code = Math.random().toString(36).substr(2, 8).toUpperCase();
    localStorage.setItem('ww_sync_code', code);
    localStorage.setItem('ww_sync_code_time', Date.now());
    return code;
  },

  verifySyncCode(code) {
    const stored = localStorage.getItem('ww_sync_code');
    const time = parseInt(localStorage.getItem('ww_sync_code_time') || 0);
    const expiry = 10 * 60 * 1000; // 10 min

    return stored === code && Date.now() - time < expiry;
  },

  // ── DATA INTEGRITY CHECK ──
  validateData() {
    const issues = [];

    if (!WW.expenses || !Array.isArray(WW.expenses)) issues.push('Expenses data corrupted');
    if (!WW.goals || !Array.isArray(WW.goals)) issues.push('Goals data corrupted');
    if (!WW.debts || !Array.isArray(WW.debts)) issues.push('Debts data corrupted');

    return {
      valid: issues.length === 0,
      issues,
      totalRecords: (WW.expenses?.length || 0) + (WW.goals?.length || 0) + (WW.debts?.length || 0),
    };
  },

  // ── SIZE STATS ──
  getStorageStats() {
    const keys = Object.keys(localStorage);
    let size = 0;
    keys.forEach(key => {
      size += localStorage.getItem(key).length;
    });

    return {
      usedMB: (size / (1024 * 1024)).toFixed(2),
      items: keys.length,
      limitMB: 5, // Most browsers: 5-10MB
    };
  },
};

// Add save method to WW if not exists
if (!WW._saveAllData) {
  WW._saveAllData = function() {
    this._set('salary', this.salary);
    this._set('currency', this.currency);
    this._set('currencyCode', this.currencyCode);
    this._set('budget', this.budget);
    this._set('goals', this.goals);
    this._set('debts', this.debts);
    this._set('subscriptions', this.subscriptions);
    this._set('expenses', this.expenses);
    this._set('assets', this.assets);
    this._set('liabilities', this.liabilities);
  };
}
