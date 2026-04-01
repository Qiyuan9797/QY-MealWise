import { renderMealCard } from '../components/meal-card.js';
import { renderMacroRing, renderMacroBreakdown } from '../components/macro-ring.js';
import { renderBudgetBar } from '../components/budget-bar.js';
import { pctOfTarget } from '../engine/nutrition.js';

export function renderDayDetail(app, plan, dayIndex, profile, { onSwap, onLock, onRegenDay, onBack }) {
  const day = plan.days[dayIndex];
  if (!day) return;

  const container = document.createElement('div');
  container.className = 'page';

  // Header with back button
  const header = document.createElement('div');
  header.className = 'container';
  header.innerHTML = `
    <div class="page-header">
      <div class="flex items-center gap-3">
        <button class="icon-btn" id="back-btn">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div>
          <h1>${day.day_name}</h1>
          <p>${formatDate(day.date)}</p>
        </div>
      </div>
    </div>
  `;
  container.appendChild(header);

  // Macro ring + breakdown
  const nutritionSection = document.createElement('div');
  nutritionSection.className = 'container mb-4';
  const nutritionCard = document.createElement('div');
  nutritionCard.className = 'card';
  nutritionCard.style.cssText = 'display:flex;gap:var(--sp-5);align-items:center;flex-wrap:wrap;';

  // Big ring
  const ring = renderMacroRing(day.totals.calories, profile.daily_calories, {
    size: 120,
    strokeWidth: 10,
    label: 'kcal'
  });
  nutritionCard.appendChild(ring);

  // Macro bars
  const bars = renderMacroBreakdown(
    day.totals.protein_g,
    day.totals.carb_g,
    day.totals.fat_g,
    profile.macros
  );
  bars.style.flex = '1';
  bars.style.minWidth = '180px';
  nutritionCard.appendChild(bars);

  nutritionSection.appendChild(nutritionCard);
  container.appendChild(nutritionSection);

  // Day budget
  const budgetSection = document.createElement('div');
  budgetSection.className = 'container mb-4';
  budgetSection.appendChild(renderBudgetBar(day.totals.cost, profile.daily_budget, { label: 'Day Budget' }));
  container.appendChild(budgetSection);

  // Meal cards
  const mealsSection = document.createElement('div');
  mealsSection.className = 'container';
  mealsSection.innerHTML = '<div class="flex justify-between items-center mb-3"><h2 class="fw-semibold text-md">Meals</h2><button class="btn btn--ghost btn--sm" id="regen-day-btn">Regenerate Day</button></div>';

  const mealsList = document.createElement('div');
  mealsList.style.cssText = 'display:flex;flex-direction:column;gap:var(--sp-3);';

  const slots = profile.meal_structure || ['breakfast', 'lunch', 'dinner'];
  for (const slot of slots) {
    const meal = day.meals[slot];
    if (meal) {
      const card = renderMealCard(meal, {
        onSwap: () => onSwap(dayIndex, slot),
        onLock: () => onLock(dayIndex, slot)
      });
      mealsList.appendChild(card);
    }
  }

  mealsSection.appendChild(mealsList);
  container.appendChild(mealsSection);

  // Bind events
  app.innerHTML = '';
  app.appendChild(container);

  app.querySelector('#back-btn').addEventListener('click', onBack);
  app.querySelector('#regen-day-btn').addEventListener('click', () => {
    if (confirm(`Regenerate all unlocked meals for ${day.day_name}?`)) {
      onRegenDay(dayIndex);
    }
  });
}

// Swap modal - shows 3 alternatives
export function renderSwapModal(app, options, onSelect, onClose) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const sheet = document.createElement('div');
  sheet.className = 'modal-sheet';
  sheet.innerHTML = `
    <div class="modal-sheet__handle"></div>
    <div class="modal-sheet__title">Choose a replacement</div>
    <div class="swap-options" style="display:flex;flex-direction:column;gap:var(--sp-3);"></div>
    <button class="btn btn--secondary btn--full mt-4" id="cancel-swap">Cancel</button>
  `;

  const optionsContainer = sheet.querySelector('.swap-options');
  for (const opt of options) {
    const card = document.createElement('div');
    card.className = 'card card--interactive';
    card.innerHTML = `
      <div class="fw-semibold text-sm mb-2">${opt.recipe_name}</div>
      <div class="flex justify-between text-xs text-secondary">
        <span>${opt.calories} kcal</span>
        <div class="macro-bars">
          <div class="macro-bar"><span class="macro-bar__dot macro-bar__dot--protein"></span>${Math.round(opt.protein_g)}P</div>
          <div class="macro-bar"><span class="macro-bar__dot macro-bar__dot--carbs"></span>${Math.round(opt.carb_g)}C</div>
          <div class="macro-bar"><span class="macro-bar__dot macro-bar__dot--fat"></span>${Math.round(opt.fat_g)}F</div>
        </div>
        <span>$${opt.cost.toFixed(2)}</span>
      </div>
    `;
    card.addEventListener('click', () => {
      onSelect(opt);
      overlay.remove();
    });
    optionsContainer.appendChild(card);
  }

  overlay.appendChild(sheet);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) { overlay.remove(); onClose(); }
  });
  sheet.querySelector('#cancel-swap').addEventListener('click', () => {
    overlay.remove();
    onClose();
  });

  app.appendChild(overlay);
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}
