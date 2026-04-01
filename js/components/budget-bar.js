export function renderBudgetBar(spent, budget, { label = 'Weekly Budget' } = {}) {
  const pct = Math.min((spent / (budget || 1)) * 100, 120);
  let colorClass = 'progress-bar__fill--accent';
  let statusText = 'On track';

  if (pct > 100) {
    colorClass = 'progress-bar__fill--danger';
    statusText = 'Over budget';
  } else if (pct > 90) {
    colorClass = 'progress-bar__fill--warning';
    statusText = 'Almost at limit';
  }

  const container = document.createElement('div');
  container.className = 'budget-bar';
  container.innerHTML = `
    <div class="budget-bar__header">
      <span class="budget-bar__label">${label}</span>
      <span class="budget-bar__amount">$${spent.toFixed(2)} / $${budget.toFixed(2)}</span>
    </div>
    <div class="progress-bar">
      <div class="${colorClass} progress-bar__fill" style="width:${Math.min(pct, 100)}%"></div>
    </div>
    <div style="display:flex;justify-content:space-between;margin-top:4px;">
      <span style="font-size:var(--fs-xs);color:var(--text-muted);">${statusText}</span>
      <span style="font-size:var(--fs-xs);color:var(--text-muted);">$${Math.max(0, budget - spent).toFixed(2)} remaining</span>
    </div>
  `;

  return container;
}
