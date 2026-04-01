import { RECIPES } from '../data/meals.js';
import { scaleMealNutrition, calcDayTotals, calcWeekTotals } from './nutrition.js';

function getMonday() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const mon = new Date(d.setDate(diff));
  mon.setHours(0, 0, 0, 0);
  return mon;
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Filter recipes by profile constraints
function filterEligible(profile) {
  return RECIPES.filter(r => {
    // Diet type match
    if (!r.diet_tags.includes(profile.diet_type)) return false;
    // Allergen exclusion
    if (profile.allergies && profile.allergies.length > 0) {
      if (r.allergens.some(a => profile.allergies.includes(a))) return false;
    }
    // Cuisine preference
    if (profile.cuisine_preferences && profile.cuisine_preferences.length > 0) {
      if (!profile.cuisine_preferences.includes(r.cuisine)) return false;
    }
    return true;
  });
}

// Score a candidate recipe for a specific slot
function scoreMeal(recipe, targetCals, slotBudget, profile, usageCount, dayIndex, dayMealIds, recentCuisines) {
  let score = 0;

  // Calorie fit (0-30)
  const calDiffPct = Math.abs(recipe.calories - targetCals) / targetCals;
  score += Math.max(0, 30 - calDiffPct * 100);

  // Protein fit (0-20)
  const scale = targetCals / recipe.calories;
  const scaledProtein = recipe.protein_g * scale;
  const targetProteinForSlot = profile.macros.protein_g * (targetCals / profile.daily_calories);
  const proteinDiffPct = Math.abs(scaledProtein - targetProteinForSlot) / (targetProteinForSlot || 1);
  score += Math.max(0, 20 - proteinDiffPct * 80);

  // Budget fit (0-20)
  const scaledCost = recipe.cost_estimate * scale;
  if (scaledCost <= slotBudget) {
    score += 20;
  } else {
    const overPct = (scaledCost - slotBudget) / (slotBudget || 1);
    score += Math.max(0, 20 - overPct * 60);
  }

  // Variety (0-15)
  const used = usageCount[recipe.id] || 0;
  if (used === 0) score += 15;
  else if (used === 1) score += 8;
  else if (used === 2) score += 2;

  // Same-day duplicate penalty
  if (dayMealIds.includes(recipe.id)) score -= 20;

  // Recent cuisine repetition penalty
  const sameCuisineRecent = (recentCuisines || []).filter(c => c === recipe.cuisine).length;
  score -= sameCuisineRecent * 5;

  // Prep time bonus for breakfast/snacks (0-5)
  if (recipe.prep_time_min <= 15) score += 5;
  else if (recipe.prep_time_min <= 30) score += 3;

  return Math.max(0, Math.min(100, score));
}

// Weighted random pick from top candidates
function weightedPick(scored, topN = 5) {
  const top = scored.slice(0, topN);
  if (top.length === 0) return null;
  if (top.length === 1) return top[0];

  const weights = [0.35, 0.25, 0.20, 0.12, 0.08];
  const totalW = weights.slice(0, top.length).reduce((a, b) => a + b, 0);
  let r = Math.random() * totalW;

  for (let i = 0; i < top.length; i++) {
    r -= weights[i] || 0.05;
    if (r <= 0) return top[i];
  }
  return top[0];
}

// Generate a full 7-day meal plan
export function generateWeekPlan(profile, existingPlan = null) {
  const eligible = filterEligible(profile);
  const monday = getMonday();
  const usageCount = {};
  let budgetRemaining = profile.weekly_budget || 80;

  const days = [];

  for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
    const date = addDays(monday, dayIdx);
    const slots = profile.meal_structure || ['breakfast', 'lunch', 'dinner'];
    const meals = {};
    const dayMealIds = [];
    const daysRemaining = 7 - dayIdx;
    let dayBudget = budgetRemaining / daysRemaining * 1.02;

    for (const slot of slots) {
      // Check for locked meals from existing plan
      if (existingPlan) {
        const existingDay = existingPlan.days[dayIdx];
        if (existingDay && existingDay.meals[slot] && existingDay.meals[slot].locked) {
          meals[slot] = { ...existingDay.meals[slot] };
          dayMealIds.push(meals[slot].recipe_id);
          dayBudget -= meals[slot].cost || 0;
          budgetRemaining -= meals[slot].cost || 0;
          continue;
        }
      }

      const slotKey = slot.replace('2', ''); // snack2 -> snack
      const targetCals = profile.meal_calorie_splits[slot] || profile.meal_calorie_splits[slotKey] || 300;
      const remainingSlots = slots.length - Object.keys(meals).length;
      const slotBudget = dayBudget / Math.max(remainingSlots, 1);

      // Get recent cuisines for variety check
      const recentCuisines = [];
      for (let prev = Math.max(0, dayIdx - 2); prev < dayIdx; prev++) {
        if (days[prev]) {
          Object.values(days[prev].meals).forEach(m => {
            if (m && m.cuisine) recentCuisines.push(m.cuisine);
          });
        }
      }

      // Filter candidates for this slot
      const mealType = slotKey === 'snack' ? 'snack' : slot;
      const candidates = eligible.filter(r => r.meal_types.includes(mealType));

      if (candidates.length === 0) continue;

      // Score all candidates
      const scored = candidates.map(r => ({
        recipe: r,
        score: scoreMeal(r, targetCals, slotBudget, profile, usageCount, dayIdx, dayMealIds, recentCuisines)
      }));

      scored.sort((a, b) => b.score - a.score);

      const pick = weightedPick(scored);
      if (!pick) continue;

      const recipe = pick.recipe;
      let scale = targetCals / recipe.calories;
      scale = Math.max(0.7, Math.min(1.5, scale));

      const nutrition = scaleMealNutrition(recipe, scale);

      meals[slot] = {
        slot,
        recipe_id: recipe.id,
        recipe_name: recipe.name,
        cuisine: recipe.cuisine,
        scale_factor: +scale.toFixed(2),
        locked: false,
        ...nutrition,
        prep_time_min: recipe.prep_time_min,
        meal_type_icon: slotKey
      };

      dayMealIds.push(recipe.id);
      usageCount[recipe.id] = (usageCount[recipe.id] || 0) + 1;
      dayBudget -= nutrition.cost;
      budgetRemaining -= nutrition.cost;
    }

    const totals = calcDayTotals(meals);

    days.push({
      date: formatDate(date),
      day_name: DAY_NAMES[dayIdx],
      day_index: dayIdx,
      meals,
      totals
    });
  }

  const week_totals = calcWeekTotals(days);

  return {
    id: `plan_${formatDate(monday)}`,
    generated_at: new Date().toISOString(),
    start_date: formatDate(monday),
    days,
    week_totals
  };
}

// Regenerate a single day
export function regenerateDay(plan, dayIndex, profile) {
  const eligible = filterEligible(profile);
  const usageCount = {};

  // Count usage from other days
  plan.days.forEach((day, idx) => {
    if (idx === dayIndex) return;
    Object.values(day.meals).forEach(m => {
      if (m) usageCount[m.recipe_id] = (usageCount[m.recipe_id] || 0) + 1;
    });
  });

  // Budget from other days
  let otherCost = 0;
  plan.days.forEach((day, idx) => {
    if (idx === dayIndex) return;
    otherCost += day.totals.cost;
  });
  const dayBudget = ((profile.weekly_budget || 80) - otherCost);

  const slots = profile.meal_structure || ['breakfast', 'lunch', 'dinner'];
  const meals = {};
  const dayMealIds = [];
  let remainingBudget = dayBudget;

  for (const slot of slots) {
    const existingMeal = plan.days[dayIndex].meals[slot];
    if (existingMeal && existingMeal.locked) {
      meals[slot] = { ...existingMeal };
      dayMealIds.push(existingMeal.recipe_id);
      remainingBudget -= existingMeal.cost || 0;
      continue;
    }

    const slotKey = slot.replace('2', '');
    const targetCals = profile.meal_calorie_splits[slot] || profile.meal_calorie_splits[slotKey] || 300;
    const remainingSlots = slots.length - Object.keys(meals).length;
    const slotBudget = remainingBudget / Math.max(remainingSlots, 1);
    const mealType = slotKey === 'snack' ? 'snack' : slot;

    const candidates = eligible.filter(r => r.meal_types.includes(mealType));
    if (candidates.length === 0) continue;

    const scored = candidates.map(r => ({
      recipe: r,
      score: scoreMeal(r, targetCals, slotBudget, profile, usageCount, plan.days[dayIndex].day_index, dayMealIds, [])
    }));
    scored.sort((a, b) => b.score - a.score);

    const pick = weightedPick(scored);
    if (!pick) continue;

    const recipe = pick.recipe;
    let scale = Math.max(0.7, Math.min(1.5, targetCals / recipe.calories));
    const nutrition = scaleMealNutrition(recipe, scale);

    meals[slot] = {
      slot,
      recipe_id: recipe.id,
      recipe_name: recipe.name,
      cuisine: recipe.cuisine,
      scale_factor: +scale.toFixed(2),
      locked: false,
      ...nutrition,
      prep_time_min: recipe.prep_time_min,
      meal_type_icon: slotKey
    };

    dayMealIds.push(recipe.id);
    usageCount[recipe.id] = (usageCount[recipe.id] || 0) + 1;
    remainingBudget -= nutrition.cost;
  }

  plan.days[dayIndex].meals = meals;
  plan.days[dayIndex].totals = calcDayTotals(meals);
  plan.week_totals = calcWeekTotals(plan.days);

  return plan;
}

// Swap a single meal, returns top 3 alternatives
export function getSwapOptions(plan, dayIndex, slot, profile) {
  const eligible = filterEligible(profile);
  const currentMeal = plan.days[dayIndex].meals[slot];
  if (!currentMeal) return [];

  const slotKey = slot.replace('2', '');
  const mealType = slotKey === 'snack' ? 'snack' : slot;
  const targetCals = profile.meal_calorie_splits[slot] || profile.meal_calorie_splits[slotKey] || 300;

  // Day cost without this meal
  const dayCostWithout = plan.days[dayIndex].totals.cost - (currentMeal.cost || 0);
  const slotBudget = (profile.daily_budget || 12) - dayCostWithout;

  const usageCount = {};
  plan.days.forEach(day => {
    Object.values(day.meals).forEach(m => {
      if (m) usageCount[m.recipe_id] = (usageCount[m.recipe_id] || 0) + 1;
    });
  });

  const dayMealIds = Object.values(plan.days[dayIndex].meals)
    .filter(m => m && m.slot !== slot)
    .map(m => m.recipe_id);

  const candidates = eligible.filter(r =>
    r.id !== currentMeal.recipe_id && r.meal_types.includes(mealType)
  );

  const scored = candidates.map(r => ({
    recipe: r,
    score: scoreMeal(r, targetCals, slotBudget, profile, usageCount, dayIndex, dayMealIds, [])
  }));

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map(s => {
    const scale = Math.max(0.7, Math.min(1.5, targetCals / s.recipe.calories));
    const nutrition = scaleMealNutrition(s.recipe, scale);
    return {
      recipe_id: s.recipe.id,
      recipe_name: s.recipe.name,
      cuisine: s.recipe.cuisine,
      scale_factor: +scale.toFixed(2),
      ...nutrition,
      prep_time_min: s.recipe.prep_time_min,
      score: s.score
    };
  });
}

// Apply a swap
export function applySwap(plan, dayIndex, slot, option) {
  plan.days[dayIndex].meals[slot] = {
    slot,
    recipe_id: option.recipe_id,
    recipe_name: option.recipe_name,
    cuisine: option.cuisine,
    scale_factor: option.scale_factor,
    locked: false,
    calories: option.calories,
    protein_g: option.protein_g,
    fat_g: option.fat_g,
    carb_g: option.carb_g,
    cost: option.cost,
    prep_time_min: option.prep_time_min,
    meal_type_icon: slot.replace('2', '')
  };

  plan.days[dayIndex].totals = calcDayTotals(plan.days[dayIndex].meals);
  plan.week_totals = calcWeekTotals(plan.days);
  return plan;
}

// Toggle lock on a meal
export function toggleLock(plan, dayIndex, slot) {
  const meal = plan.days[dayIndex].meals[slot];
  if (meal) meal.locked = !meal.locked;
  return plan;
}

// Get recipe by ID
export function getRecipe(id) {
  return RECIPES.find(r => r.id === id);
}
