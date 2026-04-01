import { GOALS, ACTIVITY_LEVELS, MEAL_STRUCTURES } from '../data/goals.js';
import { DIET_TYPES, ALLERGENS, CUISINES } from '../data/diets.js';
import { calcFullProfile } from '../engine/nutrition.js';
import { setProfile, setAppState } from '../store.js';

const STEPS = [
  { id: 'goal', title: 'What\'s your goal?', subtitle: 'We\'ll tailor your plan to help you get there.' },
  { id: 'body', title: 'About you', subtitle: 'Used to calculate your ideal calorie target.' },
  { id: 'activity', title: 'Activity level', subtitle: 'How active are you on a typical week?' },
  { id: 'target', title: 'Target weight', subtitle: 'Optional — set a specific target and timeline.' },
  { id: 'diet', title: 'Diet & preferences', subtitle: 'Any dietary requirements or cuisine preferences?' },
  { id: 'budget', title: 'Weekly budget', subtitle: 'How much do you want to spend on groceries?' },
  { id: 'meals', title: 'Meals per day', subtitle: 'How do you like to structure your day?' }
];

let currentStep = 0;
let formData = {
  goal: 'lose_weight',
  gender: 'male',
  age: 30,
  height_cm: 170,
  weight_kg: 75,
  activity_level: 'moderate',
  target_weight_kg: null,
  target_timeline_weeks: 12,
  diet_type: 'standard',
  allergies: [],
  cuisine_preferences: ['asian', 'mediterranean'],
  weekly_budget: 80,
  currency: 'USD',
  meals_per_day: 3
};

function renderProgressDots(container) {
  const dots = container.querySelector('.onboarding__progress');
  if (!dots) return;
  dots.innerHTML = STEPS.map((_, i) => {
    let cls = 'onboarding__progress-dot';
    if (i < currentStep) cls += ' onboarding__progress-dot--done';
    else if (i === currentStep) cls += ' onboarding__progress-dot--active';
    return `<div class="${cls}"></div>`;
  }).join('');
}

function renderStepContent() {
  const step = STEPS[currentStep];
  switch (step.id) {
    case 'goal': return renderGoalStep();
    case 'body': return renderBodyStep();
    case 'activity': return renderActivityStep();
    case 'target': return renderTargetStep();
    case 'diet': return renderDietStep();
    case 'budget': return renderBudgetStep();
    case 'meals': return renderMealsStep();
    default: return '';
  }
}

function renderGoalStep() {
  return `<div class="option-grid">
    ${Object.values(GOALS).map(g => `
      <div class="option-card ${formData.goal === g.id ? 'option-card--selected' : ''}" data-value="${g.id}">
        <div class="option-card__icon">${g.icon}</div>
        <div class="option-card__title">${g.label}</div>
        <div class="option-card__desc">${g.desc}</div>
      </div>
    `).join('')}
  </div>`;
}

function renderBodyStep() {
  return `
    <div class="form-group">
      <label class="form-label">Gender</label>
      <div class="toggle-group">
        <button class="toggle-option ${formData.gender === 'male' ? 'toggle-option--active' : ''}" data-field="gender" data-value="male">Male</button>
        <button class="toggle-option ${formData.gender === 'female' ? 'toggle-option--active' : ''}" data-field="gender" data-value="female">Female</button>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Age</label>
      <input type="number" class="form-input" data-field="age" value="${formData.age}" min="16" max="80" placeholder="30">
    </div>
    <div class="form-group">
      <label class="form-label">Height (cm)</label>
      <input type="number" class="form-input" data-field="height_cm" value="${formData.height_cm}" min="120" max="230" placeholder="170">
    </div>
    <div class="form-group">
      <label class="form-label">Weight (kg)</label>
      <input type="number" class="form-input" data-field="weight_kg" value="${formData.weight_kg}" min="30" max="300" placeholder="75">
    </div>
  `;
}

function renderActivityStep() {
  return `<div style="display:flex;flex-direction:column;gap:var(--sp-3);">
    ${Object.values(ACTIVITY_LEVELS).map(a => `
      <div class="card card--interactive ${formData.activity_level === a.id ? 'card--selected' : ''}" data-value="${a.id}">
        <div class="fw-semibold text-sm">${a.label}</div>
        <div class="text-xs text-secondary">${a.desc}</div>
      </div>
    `).join('')}
  </div>`;
}

function renderTargetStep() {
  return `
    <div class="form-group">
      <label class="form-label">Target weight (kg) — leave blank to skip</label>
      <input type="number" class="form-input" data-field="target_weight_kg" value="${formData.target_weight_kg || ''}" min="30" max="300" placeholder="Optional">
    </div>
    <div class="form-group">
      <label class="form-label">Timeline (weeks)</label>
      <select class="form-input" data-field="target_timeline_weeks">
        ${[4,8,12,16,24].map(w => `<option value="${w}" ${formData.target_timeline_weeks === w ? 'selected' : ''}>${w} weeks</option>`).join('')}
      </select>
    </div>
    ${formData.target_weight_kg ? (() => {
      const delta = formData.target_weight_kg - formData.weight_kg;
      const rate = Math.abs(delta / (formData.target_timeline_weeks || 12));
      const color = rate <= 0.5 ? 'var(--success)' : rate <= 0.75 ? 'var(--warning)' : 'var(--danger)';
      return `<div class="card mt-4" style="border-left:3px solid ${color};">
        <div class="text-sm"><span class="fw-semibold">${rate.toFixed(2)} kg/week</span> ${delta < 0 ? 'loss' : 'gain'}</div>
        <div class="text-xs text-secondary mt-2">${rate <= 0.5 ? 'Safe and sustainable pace' : rate <= 0.75 ? 'Aggressive but achievable' : 'Very aggressive — consider a longer timeline'}</div>
      </div>`;
    })() : ''}
  `;
}

function renderDietStep() {
  return `
    <div class="form-group">
      <label class="form-label">Diet type</label>
      <div class="option-grid">
        ${Object.values(DIET_TYPES).map(d => `
          <div class="option-card ${formData.diet_type === d.id ? 'option-card--selected' : ''}" data-value="${d.id}" data-group="diet">
            <div class="option-card__icon">${d.icon}</div>
            <div class="option-card__title">${d.label}</div>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Allergies</label>
      <div class="chip-group">
        ${ALLERGENS.map(a => `
          <div class="chip ${formData.allergies.includes(a.id) ? 'chip--selected' : ''}" data-allergen="${a.id}">${a.label}</div>
        `).join('')}
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Cuisine preferences (select at least 2)</label>
      <div class="chip-group">
        ${CUISINES.map(c => `
          <div class="chip ${formData.cuisine_preferences.includes(c.id) ? 'chip--selected' : ''}" data-cuisine="${c.id}">${c.icon} ${c.label}</div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderBudgetStep() {
  const daily = formData.weekly_budget ? (formData.weekly_budget / 7).toFixed(2) : '0.00';
  const perMeal = formData.weekly_budget ? (formData.weekly_budget / 7 / (formData.meals_per_day || 3)).toFixed(2) : '0.00';
  return `
    <div class="form-group">
      <label class="form-label">Weekly grocery budget (${formData.currency})</label>
      <input type="number" class="form-input" data-field="weekly_budget" value="${formData.weekly_budget}" min="20" max="500" step="5" placeholder="80">
      <div class="form-hint">Typical: $50–$120/week for one person</div>
    </div>
    <div class="stats-row mt-4">
      <div class="stat-card">
        <div class="stat-card__value">$${daily}</div>
        <div class="stat-card__label">Per day</div>
      </div>
      <div class="stat-card">
        <div class="stat-card__value">$${perMeal}</div>
        <div class="stat-card__label">Per meal</div>
      </div>
    </div>
  `;
}

function renderMealsStep() {
  return `
    <div style="display:flex;flex-direction:column;gap:var(--sp-3);">
      ${[2,3,4,5].map(n => {
        const structure = MEAL_STRUCTURES[n];
        const slotLabels = structure.slots.map(s => s.replace('snack2', 'Snack').replace('snack', 'Snack').replace('breakfast', 'Breakfast').replace('lunch', 'Lunch').replace('dinner', 'Dinner'));
        return `
          <div class="card card--interactive ${formData.meals_per_day === n ? 'card--selected' : ''}" data-meals="${n}">
            <div class="fw-semibold">${n} meals per day</div>
            <div class="text-xs text-secondary mt-2">${slotLabels.join(' + ')}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function bindStepEvents(container) {
  const step = STEPS[currentStep];

  // Goal cards
  if (step.id === 'goal') {
    container.querySelectorAll('.option-card').forEach(card => {
      card.addEventListener('click', () => {
        formData.goal = card.dataset.value;
        render(container.closest('#app'));
      });
    });
  }

  // Body stats
  if (step.id === 'body') {
    container.querySelectorAll('.toggle-option').forEach(btn => {
      btn.addEventListener('click', () => {
        formData[btn.dataset.field] = btn.dataset.value;
        render(container.closest('#app'));
      });
    });
    container.querySelectorAll('.form-input').forEach(input => {
      input.addEventListener('change', () => {
        const val = parseFloat(input.value);
        if (!isNaN(val)) formData[input.dataset.field] = val;
      });
    });
  }

  // Activity
  if (step.id === 'activity') {
    container.querySelectorAll('.card--interactive').forEach(card => {
      card.addEventListener('click', () => {
        formData.activity_level = card.dataset.value;
        render(container.closest('#app'));
      });
    });
  }

  // Target
  if (step.id === 'target') {
    container.querySelectorAll('.form-input, select').forEach(input => {
      input.addEventListener('change', () => {
        const field = input.dataset.field;
        const val = input.value ? parseFloat(input.value) : null;
        formData[field] = val;
        render(container.closest('#app'));
      });
    });
  }

  // Diet
  if (step.id === 'diet') {
    container.querySelectorAll('[data-group="diet"]').forEach(card => {
      card.addEventListener('click', () => {
        formData.diet_type = card.dataset.value;
        render(container.closest('#app'));
      });
    });
    container.querySelectorAll('[data-allergen]').forEach(chip => {
      chip.addEventListener('click', () => {
        const id = chip.dataset.allergen;
        const idx = formData.allergies.indexOf(id);
        if (idx > -1) formData.allergies.splice(idx, 1);
        else formData.allergies.push(id);
        render(container.closest('#app'));
      });
    });
    container.querySelectorAll('[data-cuisine]').forEach(chip => {
      chip.addEventListener('click', () => {
        const id = chip.dataset.cuisine;
        const idx = formData.cuisine_preferences.indexOf(id);
        if (idx > -1) formData.cuisine_preferences.splice(idx, 1);
        else formData.cuisine_preferences.push(id);
        render(container.closest('#app'));
      });
    });
  }

  // Budget
  if (step.id === 'budget') {
    container.querySelectorAll('.form-input').forEach(input => {
      input.addEventListener('input', () => {
        const val = parseFloat(input.value);
        if (!isNaN(val)) {
          formData.weekly_budget = val;
          render(container.closest('#app'));
        }
      });
    });
  }

  // Meals per day
  if (step.id === 'meals') {
    container.querySelectorAll('[data-meals]').forEach(card => {
      card.addEventListener('click', () => {
        formData.meals_per_day = parseInt(card.dataset.meals);
        render(container.closest('#app'));
      });
    });
  }
}

function canProceed() {
  const step = STEPS[currentStep];
  switch (step.id) {
    case 'diet': return formData.cuisine_preferences.length >= 2;
    case 'budget': return formData.weekly_budget >= 20;
    default: return true;
  }
}

function finishOnboarding(onComplete) {
  // Calculate all derived values
  const computed = calcFullProfile(formData);
  const profile = {
    ...formData,
    ...computed,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  setProfile(profile);
  setAppState({ onboarding_complete: true, current_view: 'dashboard' });

  if (onComplete) onComplete(profile);
}

function render(app) {
  const step = STEPS[currentStep];
  app.innerHTML = `
    <div class="onboarding">
      <div class="onboarding__progress"></div>
      <div class="onboarding__content">
        <h1 class="onboarding__title">${step.title}</h1>
        <p class="onboarding__subtitle">${step.subtitle}</p>
        <div class="step-content"></div>
      </div>
      <div class="onboarding__actions">
        ${currentStep > 0 ? '<button class="btn btn--secondary" id="back-btn">Back</button>' : '<div></div>'}
        <button class="btn btn--primary btn--lg" id="next-btn" style="flex:1;" ${!canProceed() ? 'disabled' : ''}>
          ${currentStep === STEPS.length - 1 ? 'Generate My Plan' : 'Continue'}
        </button>
      </div>
    </div>
  `;

  renderProgressDots(app);
  const contentArea = app.querySelector('.step-content');
  contentArea.innerHTML = renderStepContent();
  bindStepEvents(contentArea);

  // Nav buttons
  const backBtn = app.querySelector('#back-btn');
  const nextBtn = app.querySelector('#next-btn');

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      currentStep = Math.max(0, currentStep - 1);
      render(app);
    });
  }

  nextBtn.addEventListener('click', () => {
    if (currentStep < STEPS.length - 1) {
      currentStep++;
      render(app);
    } else {
      finishOnboarding(app._onComplete);
    }
  });
}

export function renderOnboarding(app, onComplete) {
  currentStep = 0;
  app._onComplete = onComplete;
  render(app);
}
