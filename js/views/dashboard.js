import { renderMacroRing, renderMiniRing, renderMacroBreakdown } from '../components/macro-ring.js';
import { renderBudgetBar } from '../components/budget-bar.js';
import { pctOfTarget } from '../engine/nutrition.js';

export function renderDashboard(app, plan, profile, { onDayClick, onRegenerate }) {
  const container = document.createElement('div');
  container.className = 'page';

  // Header
  const header = document.createElement('div');
  header.className = 'page-header container';
  header.innerHTML = `
    <div class="flex justify-between items-center">
      <div>
        <h1>Your Week</h1>
        <p>Week of ${formatDateShort(plan.start_date)}</p>
      </div>
      <button class="btn btn--secondary" id="regen-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
        New Plan
      </button>
    </div>
  `;
  container.appendChild(header);

  // Weekly summary stats
  const stats = document.createElement('div');
  stats.className = 'container';
  const avgCal = Math.round(plan.week_totals.calories / 7);
  const avgProtein = Math.round(plan.week_totals.protein_g / 7);

  stats.innerHTML = `<div class="stats-row mb-4">
    <div class="stat-card">
      <div class="stat-card__value">${avgCal}</div>
      <div class="stat-card__label">Avg kcal/day</div>
    </div>
    <div class="stat-card">
      <div class="stat-card__value">${avgProtein}g</div>
      <div class="stat-card__label">Avg protein/day</div>
    </div>
    <div class="stat-card">
      <div class="stat-card__value">$${plan.week_totals.cost.toFixed(0)}</div>
      <div class="stat-card__label">Total cost</div>
    </div>
  </div>`;
  container.appendChild(stats);

  // Budget bar
  const budgetContainer = document.createElement('div');
  budgetContainer.className = 'container mb-4';
  budgetContainer.appendChild(renderBudgetBar(plan.week_totals.cost, profile.weekly_budget));
  container.appendChild(budgetContainer);

  // Day cards scroll
  const scrollContainer = document.createElement('div');
  scrollContainer.className = 'container';
  const scroll = document.createElement('div');
  scroll.className = 'week-scroll';

  const today = new Date().toISOString().split('T')[0];

  for (const day of plan.days) {
    const card = document.createElement('div');
    card.className = `day-card ${day.date === today ? 'day-card--today' : ''}`;
    card.dataset.dayIndex = day.day_index;

    const calPct = pctOfTarget(day.totals.calories, profile.daily_calories);

    card.innerHTML = `
      <div class="day-card__header">
        <span class="day-card__name">${day.day_name}</span>
        <span class="day-card__date">${formatDateShort(day.date)}</span>
      </div>
      <div class="flex items-center gap-3">
        <div class="ring-container"></div>
        <div>
          <div class="day-card__calories">${day.totals.calories}</div>
          <div class="day-card__target">of ${profile.daily_calories} kcal</div>
          <div class="macro-bars">
            <div class="macro-bar"><span class="macro-bar__dot macro-bar__dot--protein"></span>${Math.round(day.totals.protein_g)}P</div>
            <div class="macro-bar"><span class="macro-bar__dot macro-bar__dot--carbs"></span>${Math.round(day.totals.carb_g)}C</div>
            <div class="macro-bar"><span class="macro-bar__dot macro-bar__dot--fat"></span>${Math.round(day.totals.fat_g)}F</div>
          </div>
        </div>
      </div>
      <div class="day-card__cost">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
        $${day.totals.cost.toFixed(2)}
      </div>
    `;

    // Insert mini ring
    const ringSlot = card.querySelector('.ring-container');
    ringSlot.appendChild(renderMiniRing(day.totals.calories, profile.daily_calories));

    card.addEventListener('click', () => onDayClick(day.day_index));
    scroll.appendChild(card);
  }

  scrollContainer.appendChild(scroll);
  container.appendChild(scrollContainer);

  // Bind regen
  container.querySelector('#regen-btn').addEventListener('click', () => {
    if (confirm('Generate a new meal plan? Locked meals will be kept.')) {
      onRegenerate();
    }
  });

  app.innerHTML = '';
  app.appendChild(container);
}

function formatDateShort(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
