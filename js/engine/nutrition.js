import { GOALS, ACTIVITY_LEVELS, MEAL_STRUCTURES } from '../data/goals.js';

// Mifflin-St Jeor BMR
export function calcBMR(weight_kg, height_cm, age, gender) {
  const base = (10 * weight_kg) + (6.25 * height_cm) - (5 * age);
  return gender === 'male' ? base + 5 : base - 161;
}

export function calcTDEE(bmr, activity_level) {
  const level = ACTIVITY_LEVELS[activity_level];
  return Math.round(bmr * (level ? level.multiplier : 1.2));
}

export function calcDailyCalories(tdee, goal, gender, target_weight_kg, weight_kg, timeline_weeks) {
  const goalDef = GOALS[goal];
  let calories;

  if (target_weight_kg && timeline_weeks) {
    const delta = target_weight_kg - weight_kg;
    const weekly_rate = delta / timeline_weeks;
    const daily_adj = (weekly_rate * 7700) / 7;
    calories = Math.round(tdee + daily_adj);
  } else {
    calories = Math.round(tdee + goalDef.calorie_adjustment);
  }

  const min = gender === 'male' ? goalDef.min_calories_male : goalDef.min_calories_female;
  return Math.max(calories, min);
}

export function calcMacros(daily_calories, weight_kg, goal) {
  const goalDef = GOALS[goal];

  // Keto override
  const isKeto = false; // handled by diet type in profile

  const protein_g = Math.round(goalDef.protein_per_kg * weight_kg);
  const protein_cals = protein_g * 4;

  const fat_cals = Math.round(daily_calories * goalDef.fat_pct);
  const fat_g = Math.round(fat_cals / 9);

  const carb_cals = daily_calories - protein_cals - fat_cals;
  const carb_g = Math.max(Math.round(carb_cals / 4), 30);

  return { protein_g, fat_g, carb_g };
}

export function calcMacrosForKeto(daily_calories, weight_kg) {
  const carb_g = 25;
  const carb_cals = carb_g * 4;
  const fat_cals = Math.round(daily_calories * 0.65);
  const fat_g = Math.round(fat_cals / 9);
  const protein_cals = daily_calories - carb_cals - fat_cals;
  const protein_g = Math.round(protein_cals / 4);
  return { protein_g, fat_g, carb_g };
}

export function calcFullProfile(data) {
  const bmr = calcBMR(data.weight_kg, data.height_cm, data.age, data.gender);
  const tdee = calcTDEE(bmr, data.activity_level);
  const daily_calories = calcDailyCalories(
    tdee, data.goal, data.gender,
    data.target_weight_kg, data.weight_kg, data.target_timeline_weeks
  );

  const macros = data.diet_type === 'keto'
    ? calcMacrosForKeto(daily_calories, data.weight_kg)
    : calcMacros(daily_calories, data.weight_kg, data.goal);

  const structure = MEAL_STRUCTURES[data.meals_per_day || 3];
  const meal_calorie_splits = {};
  for (const [slot, pct] of Object.entries(structure.splits)) {
    meal_calorie_splits[slot] = Math.round(daily_calories * pct);
  }

  const daily_budget = data.weekly_budget ? +(data.weekly_budget / 7).toFixed(2) : 0;

  return {
    bmr: Math.round(bmr),
    tdee,
    daily_calories,
    macros,
    meal_calorie_splits,
    daily_budget,
    meal_structure: structure.slots
  };
}

// Meal-level calculations
export function scaleMealNutrition(recipe, scale) {
  return {
    calories: Math.round(recipe.calories * scale),
    protein_g: +(recipe.protein_g * scale).toFixed(1),
    fat_g: +(recipe.fat_g * scale).toFixed(1),
    carb_g: +(recipe.carb_g * scale).toFixed(1),
    cost: +(recipe.cost_estimate * scale).toFixed(2)
  };
}

// Day-level aggregation
export function calcDayTotals(meals) {
  const totals = { calories: 0, protein_g: 0, fat_g: 0, carb_g: 0, cost: 0 };
  for (const meal of Object.values(meals)) {
    if (!meal) continue;
    totals.calories += meal.calories || 0;
    totals.protein_g += meal.protein_g || 0;
    totals.fat_g += meal.fat_g || 0;
    totals.carb_g += meal.carb_g || 0;
    totals.cost += meal.cost || 0;
  }
  totals.protein_g = +totals.protein_g.toFixed(1);
  totals.fat_g = +totals.fat_g.toFixed(1);
  totals.carb_g = +totals.carb_g.toFixed(1);
  totals.cost = +totals.cost.toFixed(2);
  return totals;
}

// Week-level aggregation
export function calcWeekTotals(days) {
  const totals = { calories: 0, protein_g: 0, fat_g: 0, carb_g: 0, cost: 0 };
  for (const day of days) {
    totals.calories += day.totals.calories;
    totals.protein_g += day.totals.protein_g;
    totals.fat_g += day.totals.fat_g;
    totals.carb_g += day.totals.carb_g;
    totals.cost += day.totals.cost;
  }
  totals.cost = +totals.cost.toFixed(2);
  return totals;
}

// Percentage of target
export function pctOfTarget(actual, target) {
  if (!target) return 0;
  return Math.round((actual / target) * 100);
}

// Status color based on percentage of target
export function targetStatus(actual, target) {
  const pct = actual / target;
  if (pct >= 0.92 && pct <= 1.08) return 'success';
  if (pct >= 0.80 && pct <= 1.20) return 'warning';
  return 'danger';
}
