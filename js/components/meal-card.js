const SLOT_ICONS = {
  breakfast: '☀️',
  lunch: '🌿',
  dinner: '🌙',
  snack: '🍎'
};

const SLOT_LABELS = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
  snack2: 'Snack'
};

export function renderMealCard(meal, { onSwap, onLock } = {}) {
  if (!meal) return '';

  const slotKey = meal.meal_type_icon || meal.slot.replace('2', '');
  const icon = SLOT_ICONS[slotKey] || '🍽️';
  const label = SLOT_LABELS[meal.slot] || meal.slot;

  const card = document.createElement('div');
  card.className = 'meal-card';
  card.innerHTML = `
    <div class="meal-card__icon meal-card__icon--${slotKey}">
      ${icon}
    </div>
    <div class="meal-card__body">
      <div class="meal-card__slot text-xs text-muted fw-medium" style="text-transform:uppercase;letter-spacing:0.05em;margin-bottom:2px">${label}</div>
      <div class="meal-card__name">${meal.recipe_name}</div>
      <div class="meal-card__meta">
        <span>${meal.calories} kcal</span>
        <div class="macro-bars">
          <div class="macro-bar"><span class="macro-bar__dot macro-bar__dot--protein"></span>${Math.round(meal.protein_g)}P</div>
          <div class="macro-bar"><span class="macro-bar__dot macro-bar__dot--carbs"></span>${Math.round(meal.carb_g)}C</div>
          <div class="macro-bar"><span class="macro-bar__dot macro-bar__dot--fat"></span>${Math.round(meal.fat_g)}F</div>
        </div>
        <span>$${meal.cost.toFixed(2)}</span>
      </div>
    </div>
    <div class="meal-card__actions">
      <button class="icon-btn swap-btn" title="Swap meal">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>
      </button>
      <button class="icon-btn lock-btn ${meal.locked ? 'text-accent' : ''}" title="${meal.locked ? 'Unlock' : 'Lock'} meal">
        ${meal.locked
          ? '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>'
          : '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 019.9-1"/></svg>'
        }
      </button>
    </div>
  `;

  if (onSwap) {
    card.querySelector('.swap-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      onSwap(meal.slot);
    });
  }

  if (onLock) {
    card.querySelector('.lock-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      onLock(meal.slot);
    });
  }

  return card;
}
