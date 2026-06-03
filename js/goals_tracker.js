// ===== FEATURE 3: ENHANCED FINANCIAL GOALS TRACKER =====
// Advanced goal tracking with milestones, automation, and visualization

const GoalsTracker = {
  milestones: {},

  init() {
    this.loadMilestones();
    this.updateAllGoals();
  },

  createGoal(goal) {
    if (!goal.id) goal.id = Date.now();
    if (!goal.startDate) goal.startDate = Date.now();
    if (!goal.history) goal.history = [{date: Date.now(), amount: goal.current || 0}];
    
    WW.goals = WW.goals || [];
    const existing = WW.goals.findIndex(g => g.id === goal.id);
    if (existing >= 0) {
      WW.goals[existing] = goal;
    } else {
      WW.goals.push(goal);
    }
    WW.save();
    this.checkMilestones(goal);
    return goal;
  },

  updateGoal(goalId, amount) {
    const goal = WW.goals?.find(g => g.id === goalId);
    if (!goal) return;

    const oldAmount = goal.current || 0;
    goal.current = Math.min(amount, goal.target); // Cap at target
    
    if (!goal.history) goal.history = [];
    goal.history.push({date: Date.now(), amount: goal.current});
    
    // Keep only last 365 days of history
    goal.history = goal.history.filter(h => Date.now() - h.date < 365*24*3600*1000);
    
    WW.save();
    this.checkMilestones(goal);
    
    return {old: oldAmount, new: goal.current, change: goal.current - oldAmount};
  },

  addToGoal(goalId, amount) {
    const goal = WW.goals?.find(g => g.id === goalId);
    if (!goal) return;
    return this.updateGoal(goalId, (goal.current || 0) + amount);
  },

  deleteGoal(goalId) {
    WW.goals = (WW.goals || []).filter(g => g.id !== goalId);
    WW.save();
  },

  getGoalProgress(goalId) {
    const goal = WW.goals?.find(g => g.id === goalId);
    if (!goal) return 0;
    return Math.round((goal.current / goal.target) * 100);
  },

  getGoalStats(goalId) {
    const goal = WW.goals?.find(g => g.id === goalId);
    if (!goal) return null;

    const history = goal.history || [];
    if (history.length < 2) {
      return {
        progress: this.getGoalProgress(goalId),
        daysLeft: goal.deadline ? Math.max(0, Math.ceil((new Date(goal.deadline) - Date.now()) / (24*3600*1000))) : null,
        ratePerDay: 0,
        onTrack: true,
        estimatedCompletion: goal.deadline
      };
    }

    const recent = history.slice(-30); // Last 30 history entries
    const firstDate = new Date(recent[0].date);
    const lastDate = new Date(recent[recent.length - 1].date);
    const daysElapsed = Math.max(1, (lastDate - firstDate) / (24*3600*1000));
    const amountProgress = recent[recent.length - 1].amount - recent[0].amount;
    const ratePerDay = amountProgress / daysElapsed;
    
    const remaining = goal.target - goal.current;
    const daysNeeded = ratePerDay > 0 ? Math.ceil(remaining / ratePerDay) : null;
    const deadline = goal.deadline ? new Date(goal.deadline) : null;
    
    let onTrack = true;
    if (deadline && daysNeeded) {
      const daysUntilDeadline = (deadline - Date.now()) / (24*3600*1000);
      onTrack = daysNeeded <= daysUntilDeadline;
    }

    return {
      progress: this.getGoalProgress(goalId),
      current: goal.current,
      target: goal.target,
      remaining: remaining,
      ratePerDay: parseFloat(ratePerDay.toFixed(2)),
      daysLeft: deadline ? Math.max(0, Math.ceil((deadline - Date.now()) / (24*3600*1000))) : null,
      daysNeeded: daysNeeded ? Math.max(1, daysNeeded) : null,
      onTrack: onTrack,
      estimatedCompletion: daysNeeded ? new Date(Date.now() + daysNeeded * 24 * 3600 * 1000) : null
    };
  },

  checkMilestones(goal) {
    if (!goal) return;
    
    const milestones = [25, 50, 75, 100];
    const progress = this.getGoalProgress(goal.id);
    
    milestones.forEach(m => {
      const key = `goal_${goal.id}_${m}`;
      if (progress >= m && !this.milestones[key]) {
        this.milestones[key] = Date.now();
        this.saveMilestones();
        
        // Trigger notification
        if (window.SmartNotifications) {
          const icon = progress === 100 ? '🎉' : '🎯';
          SmartNotifications.createAlert(
            'goal_milestone',
            icon + ' Goal Milestone Reached!',
            `${goal.name} is ${progress}% complete!`,
            icon,
            'high'
          );
        }
      }
    });
  },

  updateAllGoals() {
    if (!WW.goals) return;
    WW.goals.forEach(goal => this.checkMilestones(goal));
  },

  loadMilestones() {
    try {
      const saved = localStorage.getItem(`ww_u_${WW.currentUser}_milestones`);
      if (saved) this.milestones = JSON.parse(saved);
    } catch(e) {}
  },

  saveMilestones() {
    localStorage.setItem(`ww_u_${WW.currentUser}_milestones`, JSON.stringify(this.milestones));
  },

  // Get goals sorted by completion chance
  getGoalsByPriority() {
    if (!WW.goals) return [];
    
    return WW.goals
      .map(goal => ({
        ...goal,
        stats: this.getGoalStats(goal.id),
        priority: goal.stats?.onTrack ? 'normal' : 'urgent'
      }))
      .sort((a, b) => {
        // Urgent first, then by days left, then by progress
        if (a.priority !== b.priority) return a.priority === 'urgent' ? -1 : 1;
        const aDays = a.stats?.daysLeft ?? Infinity;
        const bDays = b.stats?.daysLeft ?? Infinity;
        if (aDays !== bDays) return aDays - bDays;
        return b.stats?.progress - a.stats?.progress;
      });
  },

  // Get goal recommendations
  getRecommendations() {
    const recs = [];
    if (!WW.goals) return recs;

    WW.goals.forEach(goal => {
      const stats = this.getGoalStats(goal.id);
      if (!stats) return;

      if (!stats.onTrack && stats.daysLeft > 0) {
        const needPerDay = stats.remaining / stats.daysLeft;
        recs.push({
          goalId: goal.id,
          type: 'pace',
          message: `To reach "${goal.name}" by deadline, add ¥${needPerDay.toLocaleString()}/day`,
          severity: 'high'
        });
      }

      if (stats.ratePerDay === 0 && stats.daysLeft && stats.daysLeft < 30) {
        recs.push({
          goalId: goal.id,
          type: 'stalled',
          message: `"${goal.name}" has no progress. ${stats.daysLeft} days until deadline!`,
          severity: 'critical'
        });
      }

      if (stats.progress === 100) {
        recs.push({
          goalId: goal.id,
          type: 'completed',
          message: `"${goal.name}" is complete! Consider setting a new goal.`,
          severity: 'normal'
        });
      }
    });

    return recs.sort((a, b) => {
      const severityMap = {critical: 0, high: 1, normal: 2};
      return severityMap[a.severity] - severityMap[b.severity];
    });
  },

  // Generate goal report
  generateReport() {
    const goals = WW.goals || [];
    const completed = goals.filter(g => g.current >= g.target).length;
    const onTrack = goals.filter(g => {
      const stats = this.getGoalStats(g.id);
      return stats?.onTrack;
    }).length;

    return {
      totalGoals: goals.length,
      completed: completed,
      onTrack: onTrack,
      atRisk: goals.length - completed - onTrack,
      totalProgress: goals.length > 0 ? 
        Math.round(goals.reduce((a,b) => a + this.getGoalProgress(b.id), 0) / goals.length) : 0,
      goals: goals.map(g => ({
        ...g,
        progress: this.getGoalProgress(g.id),
        stats: this.getGoalStats(g.id)
      }))
    };
  }
};

// Initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => GoalsTracker.init());
} else {
  GoalsTracker.init();
}

window.GoalsTracker = GoalsTracker;
