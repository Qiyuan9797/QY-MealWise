export const GOALS = {
  lose_weight: {
    id: 'lose_weight',
    label: 'Lose Fat',
    desc: 'Get lean and defined',
    icon: '🔥',
    calorie_adjustment: -500,
    protein_per_kg: 2.0,
    fat_pct: 0.25,
    min_calories_male: 1500,
    min_calories_female: 1200
  },
  gain_muscle: {
    id: 'gain_muscle',
    label: 'Build Muscle',
    desc: 'Gain strength and size',
    icon: '💪',
    calorie_adjustment: 300,
    protein_per_kg: 1.8,
    fat_pct: 0.25,
    min_calories_male: 1800,
    min_calories_female: 1500
  },
  maintain: {
    id: 'maintain',
    label: 'Maintain',
    desc: 'Stay where you are',
    icon: '⚖️',
    calorie_adjustment: 0,
    protein_per_kg: 1.6,
    fat_pct: 0.30,
    min_calories_male: 1500,
    min_calories_female: 1200
  },
  body_recomp: {
    id: 'body_recomp',
    label: 'Recomposition',
    desc: 'Lose fat & gain muscle',
    icon: '✨',
    calorie_adjustment: -100,
    protein_per_kg: 2.2,
    fat_pct: 0.25,
    min_calories_male: 1500,
    min_calories_female: 1200
  }
};

export const ACTIVITY_LEVELS = {
  sedentary:   { id: 'sedentary',   label: 'Sedentary',      desc: 'Desk job, little exercise',           multiplier: 1.2 },
  light:       { id: 'light',       label: 'Lightly Active',  desc: 'Light exercise 1-3 days/week',       multiplier: 1.375 },
  moderate:    { id: 'moderate',     label: 'Moderately Active', desc: 'Moderate exercise 3-5 days/week', multiplier: 1.55 },
  active:      { id: 'active',      label: 'Very Active',     desc: 'Hard exercise 6-7 days/week',        multiplier: 1.725 },
  very_active: { id: 'very_active', label: 'Extremely Active', desc: 'Athlete or physical job + training', multiplier: 1.9 }
};

export const MEAL_STRUCTURES = {
  2: { slots: ['lunch', 'dinner'], splits: { lunch: 0.45, dinner: 0.55 } },
  3: { slots: ['breakfast', 'lunch', 'dinner'], splits: { breakfast: 0.25, lunch: 0.35, dinner: 0.40 } },
  4: { slots: ['breakfast', 'lunch', 'snack', 'dinner'], splits: { breakfast: 0.25, lunch: 0.30, snack: 0.10, dinner: 0.35 } },
  5: { slots: ['breakfast', 'snack', 'lunch', 'snack2', 'dinner'], splits: { breakfast: 0.20, snack: 0.10, lunch: 0.30, snack2: 0.10, dinner: 0.30 } }
};
