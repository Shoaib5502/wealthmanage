// ===== SAVINGS GOALS TRACKER =====

const SavingsGoals = {
  init() {
    if(!WW.savingsGoals) WW.savingsGoals = [];
  },

  addGoal(name, target, deadline, category) {
    this.init();
    const goal = {
      id: Date.now(),
      name,
      target,
      current: 0,
      deadline,
      category,
      createdAt: new Date().toISOString(),
      reached: false
    };
    WW.savingsGoals.push(goal);
    WW.saveData();
    return goal;
  },

  addToGoal(goalId, amount) {
    const goal = WW.savingsGoals.find(g => g.id === goalId);
    if(goal) {
      goal.current += amount;
      if(goal.current >= goal.target) {
        goal.reached = true;
        showToast(`🎉 Goal "${goal.name}" reached!`);
      }
      WW.saveData();
    }
  },

  getProgress(goal) {
    return Math.min(100, (goal.current / goal.target) * 100);
  },

  getTimeRemaining(deadline) {
    const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  },

  renderGoals() {
    this.init();
    const goals = WW.savingsGoals || [];
    const active = goals.filter(g => !g.reached);
    const completed = goals.filter(g => g.reached);

    return `
      <div style="padding:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
          <h3 style="margin:0;font-size:18px;font-weight:700;">🎯 Savings Goals</h3>
          <button class="btn btn-primary" style="padding:6px 12px;font-size:12px;" onclick="showAddGoalForm()">+ Add Goal</button>
        </div>

        ${active.length > 0 ? `
          <div style="margin-bottom:20px;">
            <div style="font-size:12px;font-weight:600;color:var(--text2);margin-bottom:12px;text-transform:uppercase;">ACTIVE (${active.length})</div>
            ${active.map(g => {
              const prog = this.getProgress(g);
              const daysLeft = this.getTimeRemaining(g.deadline);
              return `
                <div class="card" style="margin-bottom:12px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <div style="font-weight:600;font-size:14px;">${g.name}</div>
                    <div style="font-size:11px;color:var(--accent);font-weight:600;">${prog.toFixed(0)}%</div>
                  </div>
                  <div style="width:100%;height:6px;background:var(--bg3);border-radius:3px;margin-bottom:8px;overflow:hidden;">
                    <div style="width:${prog}%;height:100%;background:linear-gradient(90deg,var(--accent),var(--accent2));border-radius:3px;"></div>
                  </div>
                  <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                    <div style="font-size:12px;color:var(--text2);">${WW.fmt(g.current)} / ${WW.fmt(g.target)}</div>
                    <div style="font-size:11px;color:var(--text3);">${daysLeft} days left</div>
                  </div>
                  <input type="number" placeholder="Add amount" id="goal-add-${g.id}" style="width:100%;padding:6px;background:var(--bg3);border:1px solid var(--border);border-radius:6px;color:var(--text);font-size:12px;margin-bottom:6px;">
                  <button class="btn" style="width:100%;padding:6px;font-size:11px;" onclick="SavingsGoals.addToGoal(${g.id}, parseFloat(document.getElementById('goal-add-${g.id}').value || 0)); document.getElementById('goal-add-${g.id}').value='';">Add to Goal</button>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}

        ${completed.length > 0 ? `
          <div>
            <div style="font-size:12px;font-weight:600;color:var(--green);margin-bottom:12px;text-transform:uppercase;">✅ COMPLETED (${completed.length})</div>
            ${completed.map(g => `
              <div class="card" style="margin-bottom:8px;border-left:3px solid var(--green);opacity:0.7;">
                <div style="display:flex;justify-content:space-between;">
                  <div style="font-weight:600;">${g.name}</div>
                  <div style="color:var(--green);font-weight:700;">${WW.fmt(g.target)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${active.length === 0 && completed.length === 0 ? `
          <div style="text-align:center;color:var(--text2);padding:40px 20px;">
            <div style="font-size:40px;margin-bottom:10px;">🎯</div>
            <div>No savings goals yet</div>
            <button class="btn btn-primary" style="margin-top:16px;" onclick="showAddGoalForm()">Create First Goal</button>
          </div>
        ` : ''}
      </div>
    `;
  }
};

window.showAddGoalForm = function() {
  const modal = `
    <div style="position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;" onclick="event.target===this&&this.remove()">
      <div class="card" style="width:90%;max-width:400px;padding:28px;">
        <h3 style="margin-bottom:20px;font-size:18px;font-weight:700;">New Savings Goal</h3>
        <input type="text" id="goal-name" placeholder="Goal name (e.g., Vacation)" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <input type="number" id="goal-target" placeholder="Target amount" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <input type="date" id="goal-deadline" style="width:100%;padding:10px;margin-bottom:12px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;">
        <div style="display:flex;gap:10px;">
          <button class="btn btn-primary" style="flex:1;" onclick="SavingsGoals.addGoal(document.getElementById('goal-name').value, parseFloat(document.getElementById('goal-target').value), document.getElementById('goal-deadline').value, 'Savings'); event.target.closest('[onclick*=this.remove]').remove();">Add</button>
          <button class="btn" style="flex:1;" onclick="this.closest('[onclick*=this.remove]').remove();">Cancel</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modal);
};
