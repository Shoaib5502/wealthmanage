// ===== BILL REMINDERS & ALERTS =====

const BillReminders = {
  init() {
    if(!WW.reminders) WW.reminders = [];
  },

  addReminder(data) {
    this.init();
    const reminder = {
      id: Date.now(),
      name: data.name,
      amount: data.amount,
      dueDate: data.dueDate,
      frequency: data.frequency,
      category: data.category,
      status: 'pending',
      createdAt: new Date().toISOString(),
      notified: false
    };
    WW.reminders.push(reminder);
    WW.saveData();
    showToast(`Reminder added: ${data.name}`);
    return reminder;
  },

  getUpcoming() {
    this.init();
    const today = new Date();
    return WW.reminders.filter(r => {
      const dueDate = new Date(r.dueDate);
      const daysUntil = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
      return daysUntil >= 0 && daysUntil <= 7;
    });
  },

  getOverdue() {
    this.init();
    const today = new Date();
    return WW.reminders.filter(r => {
      const dueDate = new Date(r.dueDate);
      return dueDate < today && r.status === 'pending';
    });
  },

  markPaid(id) {
    const reminder = WW.reminders.find(r => r.id === id);
    if(reminder) {
      reminder.status = 'paid';
      reminder.paidDate = new Date().toISOString();
      WW.saveData();
      showToast('Reminder marked as paid');
    }
  },

  deleteReminder(id) {
    WW.reminders = WW.reminders.filter(r => r.id !== id);
    WW.saveData();
  },

  renderRemindersPanel() {
    this.init();
    const upcoming = this.getUpcoming();
    const overdue = this.getOverdue();

    return `
      <div style="padding:20px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px;">
          <h3 style="margin:0;font-size:18px;font-weight:700;">Bill Reminders</h3>
          <button class="btn btn-primary" style="padding:6px 12px;font-size:12px;" onclick="showBillReminderForm()">+ Add</button>
        </div>

        ${overdue.length > 0 ? `
          <div style="margin-bottom:20px;">
            <div style="color:var(--red);font-weight:600;margin-bottom:10px;font-size:12px;text-transform:uppercase;">⚠️ OVERDUE (${overdue.length})</div>
            ${overdue.map(r => `
              <div class="card" style="margin-bottom:8px;border-left:3px solid var(--red);">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <div style="font-weight:600;font-size:14px;">${r.name}</div>
                    <div style="font-size:12px;color:var(--text2);">Due: ${new Date(r.dueDate).toLocaleDateString()}</div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-weight:700;font-size:16px;color:var(--red);">${WW.fmt(r.amount)}</div>
                    <button class="btn" style="padding:4px 8px;font-size:11px;" onclick="BillReminders.markPaid(${r.id})">Pay</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${upcoming.length > 0 ? `
          <div>
            <div style="color:var(--yellow);font-weight:600;margin-bottom:10px;font-size:12px;text-transform:uppercase;">📅 UPCOMING (${upcoming.length})</div>
            ${upcoming.map(r => `
              <div class="card" style="margin-bottom:8px;border-left:3px solid var(--yellow);">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <div style="font-weight:600;font-size:14px;">${r.name}</div>
                    <div style="font-size:12px;color:var(--text2);">Due: ${new Date(r.dueDate).toLocaleDateString()}</div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-weight:700;font-size:16px;">${WW.fmt(r.amount)}</div>
                    <button class="btn" style="padding:4px 8px;font-size:11px;" onclick="BillReminders.markPaid(${r.id})">✓ Done</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${upcoming.length === 0 && overdue.length === 0 ? `
          <div style="text-align:center;color:var(--text2);padding:40px 20px;">
            <div style="font-size:32px;margin-bottom:10px;">✨</div>
            <div>No upcoming reminders</div>
          </div>
        ` : ''}
      </div>
    `;
  }
};

window.showBillReminderForm = function() {
  const modal = `
    <div style="position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;" onclick="event.target===this&&this.remove()">
      <div class="card" style="width:90%;max-width:400px;padding:28px;">
        <h3 style="margin-bottom:20px;font-size:18px;font-weight:700;">Add Bill Reminder</h3>
        <input type="text" id="rem-name" placeholder="Bill name (e.g., Electric)" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <input type="number" id="rem-amount" placeholder="Amount" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <input type="date" id="rem-date" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <div style="display:flex;gap:10px;">
          <button class="btn btn-primary" style="flex:1;" onclick="BillReminders.addReminder({name:document.getElementById('rem-name').value,amount:parseFloat(document.getElementById('rem-amount').value),dueDate:document.getElementById('rem-date').value,frequency:'monthly',category:'Bills'}); event.target.closest('[onclick*=this.remove]').remove();">Add</button>
          <button class="btn" style="flex:1;" onclick="this.closest('[onclick*=this.remove]').remove();">Cancel</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modal);
};
