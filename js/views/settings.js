import { GOALS, ACTIVITY_LEVELS } from '../data/goals.js';
import { DIET_TYPES, ALLERGENS, CUISINES } from '../data/diets.js';
import { calcFullProfile } from '../engine/nutrition.js';
import { clearAll } from '../store.js';

export function renderSettings(app, profile, { onSave, onReset }) {
  const container = document.createElement('div');
  container.className = 'page';

  container.innerHTML = `
    <div class="container">
      <div class="page-header">
        <h1>Settings</h1>
        <p>Adjust your goals and preferences</p>
      </div>

      <!-- Body & Goals -->
      <div class="card mb-4">
        <h3 class="fw-semibold text-sm mb-3" style="text-transform:uppercase;letter-spacing:0.05em;color:var(--text-secondary);">Body & Goals</h3>
        <div class="form-group">
          <label class="form-label">Goal</label>
          <select class="form-input" data-field="goal">
            ${Object.values(GOALS).map(g => `<option value="${g.id}" ${profile.goal === g.id ? 'selected' : ''}>${g.label}</option>`).join('')}
          </select>
        </div>
        <div class="flex gap-3">
          <div class="form-group" style="flex:1">
            <label class="form-label">Weight (kg)</label>
            <input type="number" class="form-input" data-field="weight_kg" value="${profile.weight_kg}" min="30" max="300">
          </div>
          <div class="form-group" style="flex:1">
            <label class="form-label">Age</label>
            <input type="number" class="form-input" data-field="age" value="${profile.age}" min="16" max="80">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Activity Level</label>
          <select class="form-input" data-field="activity_level">
            ${Object.values(ACTIVITY_LEVELS).map(a => `<option value="${a.id}" ${profile.activity_level === a.id ? 'selected' : ''}>${a.label}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Diet & Preferences -->
      <div class="card mb-4">
        <h3 class="fw-semibold text-sm mb-3" style="text-transform:uppercase;letter-spacing:0.05em;color:var(--text-secondary);">Diet & Preferences</h3>
        <div class="form-group">
          <label class="form-label">Diet Type</label>
          <select class="form-input" data-field="diet_type">
            ${Object.values(DIET_TYPES).map(d => `<option value="${d.id}" ${profile.diet_type === d.id ? 'selected' : ''}>${d.label}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Allergies</label>
          <div class="chip-group" id="allergy-chips">
            ${ALLERGENS.map(a => `<div class="chip ${profile.allergies.includes(a.id) ? 'chip--selected' : ''}" data-allergen="${a.id}">${a.label}</div>`).join('')}
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Cuisines</label>
          <div class="chip-group" id="cuisine-chips">
            ${CUISINES.map(c => `<div class="chip ${profile.cuisine_preferences.includes(c.id) ? 'chip--selected' : ''}" data-cuisine="${c.id}">${c.icon} ${c.label}</div>`).join('')}
          </div>
        </div>
      </div>

      <!-- Budget -->
      <div class="card mb-4">
        <h3 class="fw-semibold text-sm mb-3" style="text-transform:uppercase;letter-spacing:0.05em;color:var(--text-secondary);">Budget</h3>
        <div class="form-group">
          <label class="form-label">Weekly Budget ($)</label>
          <input type="number" class="form-input" data-field="weekly_budget" value="${profile.weekly_budget}" min="20" max="500" step="5">
        </div>
      </div>

      <!-- Meal Structure -->
      <div class="card mb-4">
        <h3 class="fw-semibold text-sm mb-3" style="text-transform:uppercase;letter-spacing:0.05em;color:var(--text-secondary);">Meal Structure</h3>
        <div class="form-group">
          <label class="form-label">Meals Per Day</label>
          <select class="form-input" data-field="meals_per_day">
            ${[2,3,4,5].map(n => `<option value="${n}" ${profile.meals_per_day === n ? 'selected' : ''}>${n} meals</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Calculated targets display -->
      <div class="card mb-4" id="targets-display">
        <h3 class="fw-semibold text-sm mb-3" style="text-transform:uppercase;letter-spacing:0.05em;color:var(--text-secondary);">Your Targets</h3>
        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-card__value">${profile.daily_calories}</div>
            <div class="stat-card__label">kcal/day</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__value">${profile.macros.protein_g}g</div>
            <div class="stat-card__label">Protein</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__value">${profile.macros.carb_g}g</div>
            <div class="stat-card__label">Carbs</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__value">${profile.macros.fat_g}g</div>
            <div class="stat-card__label">Fat</div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <button class="btn btn--primary btn--full btn--lg mb-3" id="save-btn">Save & Regenerate Plan</button>
      <button class="btn btn--danger btn--full" id="reset-btn">Reset All Data</button>
    </div>
  `;

  app.innerHTML = '';
  app.appendChild(container);

  // Allergy chips
  container.querySelectorAll('[data-allergen]').forEach(chip => {
    chip.addEventListener('click', () => {
      const id = chip.dataset.allergen;
      const idx = profile.allergies.indexOf(id);
      if (idx > -1) profile.allergies.splice(idx, 1);
      else profile.allergies.push(id);
      chip.classList.toggle('chip--selected');
    });
  });

  // Cuisine chips
  container.querySelectorAll('[data-cuisine]').forEach(chip => {
    chip.addEventListener('click', () => {
      const id = chip.dataset.cuisine;
      const idx = profile.cuisine_preferences.indexOf(id);
      if (idx > -1) profile.cuisine_preferences.splice(idx, 1);
      else profile.cuisine_preferences.push(id);
      chip.classList.toggle('chip--selected');
    });
  });

  // Save
  container.querySelector('#save-btn').addEventListener('click', () => {
    // Read all form inputs
    container.querySelectorAll('.form-input').forEach(input => {
      const field = input.dataset.field;
      if (!field) return;
      if (input.type === 'number') {
        profile[field] = parseFloat(input.value);
      } else if (input.tagName === 'SELECT') {
        const val = input.value;
        profile[field] = field === 'meals_per_day' ? parseInt(val) : val;
      }
    });

    // Recalculate derived values
    const computed = calcFullProfile(profile);
    Object.assign(profile, computed);
    profile.updated_at = new Date().toISOString();

    if (confirm('Save settings and regenerate your meal plan?')) {
      onSave(profile);
    }
  });

  // Reset
  container.querySelector('#reset-btn').addEventListener('click', () => {
    if (confirm('This will delete all your data and start fresh. Are you sure?')) {
      clearAll();
      onReset();
    }
  });
}
