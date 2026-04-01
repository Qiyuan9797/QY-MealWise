import { toggleShoppingItem, uncheckAll } from '../engine/shopping.js';

export function renderShoppingList(app, shoppingList, profile, { onUpdate }) {
  const container = document.createElement('div');
  container.className = 'page';

  // Header
  container.innerHTML = `
    <div class="container">
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1>Shopping List</h1>
            <p>${shoppingList.items_checked} of ${shoppingList.items_total} items</p>
          </div>
          <button class="btn btn--ghost" id="uncheck-btn">Uncheck All</button>
        </div>
      </div>
    </div>
  `;

  // Cost summary
  const costSection = document.createElement('div');
  costSection.className = 'container mb-4';
  const pct = Math.min((shoppingList.total_cost / (profile.weekly_budget || 80)) * 100, 120);
  let barColor = 'progress-bar__fill--accent';
  if (pct > 100) barColor = 'progress-bar__fill--danger';
  else if (pct > 90) barColor = 'progress-bar__fill--warning';

  costSection.innerHTML = `
    <div class="card">
      <div class="flex justify-between mb-2">
        <span class="fw-semibold text-sm">Estimated Total</span>
        <span class="fw-bold text-md">$${shoppingList.total_cost.toFixed(2)}</span>
      </div>
      <div class="progress-bar">
        <div class="${barColor} progress-bar__fill" style="width:${Math.min(pct, 100)}%"></div>
      </div>
      <div class="text-xs text-muted mt-2">Budget: $${(profile.weekly_budget || 80).toFixed(2)}/week</div>
    </div>
  `;
  container.appendChild(costSection);

  // Progress bar
  const progressSection = document.createElement('div');
  progressSection.className = 'container mb-4';
  const checkedPct = shoppingList.items_total > 0
    ? (shoppingList.items_checked / shoppingList.items_total * 100)
    : 0;
  progressSection.innerHTML = `
    <div class="progress-bar" style="height:6px;">
      <div class="progress-bar__fill progress-bar__fill--accent" style="width:${checkedPct}%"></div>
    </div>
  `;
  container.appendChild(progressSection);

  // Categories
  const listSection = document.createElement('div');
  listSection.className = 'container';

  for (const category of shoppingList.categories) {
    const catEl = document.createElement('div');
    catEl.className = 'shopping-category';

    // Sort: unchecked first, then checked
    const sortedItems = [...category.items].sort((a, b) => (a.checked ? 1 : 0) - (b.checked ? 1 : 0));

    catEl.innerHTML = `<div class="shopping-category__header">${category.name}</div>`;

    for (const item of sortedItems) {
      const itemEl = document.createElement('div');
      itemEl.className = `shopping-item ${item.checked ? 'shopping-item--checked' : ''}`;
      itemEl.innerHTML = `
        <div class="shopping-item__checkbox">
          ${item.checked ? '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
        </div>
        <span class="shopping-item__name">${item.display_name}</span>
        <span class="shopping-item__qty">${item.display_qty}</span>
        <span class="shopping-item__cost">$${item.cost.toFixed(2)}</span>
      `;

      itemEl.addEventListener('click', () => {
        toggleShoppingItem(shoppingList, category.id, item.id);
        onUpdate(shoppingList);
        renderShoppingList(app, shoppingList, profile, { onUpdate });
      });

      catEl.appendChild(itemEl);
    }

    listSection.appendChild(catEl);
  }

  container.appendChild(listSection);

  app.innerHTML = '';
  app.appendChild(container);

  // Uncheck all
  container.querySelector('#uncheck-btn').addEventListener('click', () => {
    uncheckAll(shoppingList);
    onUpdate(shoppingList);
    renderShoppingList(app, shoppingList, profile, { onUpdate });
  });
}
