import { RECIPES } from '../data/meals.js';

const CATEGORY_ORDER = [
  'vegetables', 'fruits', 'protein', 'dairy', 'grains', 'legumes',
  'condiments', 'oils', 'spices', 'nuts_seeds', 'other'
];

const CATEGORY_LABELS = {
  vegetables: 'Produce - Vegetables',
  fruits: 'Produce - Fruits',
  protein: 'Meat & Protein',
  dairy: 'Dairy & Eggs',
  grains: 'Grains & Bread',
  legumes: 'Legumes & Beans',
  condiments: 'Condiments & Sauces',
  oils: 'Oils & Vinegars',
  spices: 'Spices & Seasonings',
  nuts_seeds: 'Nuts & Seeds',
  other: 'Other'
};

// Normalize ingredient names to combine duplicates
const SYNONYMS = {
  'chicken breasts': 'chicken breast',
  'boneless skinless chicken breast': 'chicken breast',
  'extra virgin olive oil': 'olive oil',
  'evoo': 'olive oil',
  'garlic cloves': 'garlic',
  'minced garlic': 'garlic',
  'fresh ginger': 'ginger',
  'ginger root': 'ginger',
  'ground black pepper': 'black pepper',
  'pepper': 'black pepper',
  'sea salt': 'salt',
  'kosher salt': 'salt',
  'green onions': 'scallions',
  'spring onions': 'scallions'
};

function normalizeName(name) {
  const lower = name.toLowerCase().trim();
  return SYNONYMS[lower] || lower;
}

function displayName(name) {
  const n = normalizeName(name);
  return n.charAt(0).toUpperCase() + n.slice(1);
}

// Convert quantities to base units for aggregation
const WEIGHT_TO_G = { kg: 1000, oz: 28.35, lb: 453.6, g: 1 };
const VOLUME_TO_ML = { l: 1000, cup: 237, tbsp: 14.8, tsp: 4.93, ml: 1 };

function toBaseUnit(qty, unit) {
  if (WEIGHT_TO_G[unit]) return { qty: qty * WEIGHT_TO_G[unit], unit: 'g' };
  if (VOLUME_TO_ML[unit]) return { qty: qty * VOLUME_TO_ML[unit], unit: 'ml' };
  return { qty, unit }; // count or unknown
}

function toDisplayQty(qty, unit) {
  if (unit === 'g') {
    if (qty >= 1000) return `${(qty / 1000).toFixed(1)} kg`;
    return `${Math.round(qty)} g`;
  }
  if (unit === 'ml') {
    if (qty >= 1000) return `${(qty / 1000).toFixed(1)} L`;
    return `${Math.round(qty)} ml`;
  }
  if (unit === 'count') {
    return qty <= 1 ? '1' : `${Math.round(qty)}`;
  }
  return `${Math.round(qty)} ${unit}`;
}

export function generateShoppingList(plan) {
  const ingredientMap = {};

  for (const day of plan.days) {
    for (const [slot, meal] of Object.entries(day.meals)) {
      if (!meal) continue;
      const recipe = RECIPES.find(r => r.id === meal.recipe_id);
      if (!recipe) continue;

      const scale = meal.scale_factor || 1;

      for (const ing of recipe.ingredients) {
        const key = normalizeName(ing.name);
        const base = toBaseUnit(ing.qty * scale, ing.unit);
        const costScaled = (ing.cost || 0) * scale;

        if (ingredientMap[key]) {
          const existing = ingredientMap[key];
          if (existing.base_unit === base.unit) {
            existing.qty += base.qty;
          } else {
            existing.qty += base.qty; // best effort
          }
          existing.cost += costScaled;
          existing.sources.push({ day: day.day_name, slot, recipe: recipe.name });
        } else {
          ingredientMap[key] = {
            id: key,
            display_name: displayName(ing.name),
            qty: base.qty,
            base_unit: base.unit,
            category: ing.category || 'other',
            cost: costScaled,
            checked: false,
            sources: [{ day: day.day_name, slot, recipe: recipe.name }]
          };
        }
      }
    }
  }

  // Group by category
  const categories = [];
  for (const cat of CATEGORY_ORDER) {
    const items = Object.values(ingredientMap)
      .filter(i => i.category === cat)
      .sort((a, b) => a.display_name.localeCompare(b.display_name))
      .map(item => ({
        ...item,
        display_qty: toDisplayQty(item.qty, item.base_unit),
        cost: +item.cost.toFixed(2)
      }));

    if (items.length > 0) {
      categories.push({
        id: cat,
        name: CATEGORY_LABELS[cat] || cat,
        items
      });
    }
  }

  const allItems = categories.flatMap(c => c.items);
  const totalCost = +allItems.reduce((s, i) => s + i.cost, 0).toFixed(2);

  return {
    plan_id: plan.id,
    generated_at: new Date().toISOString(),
    categories,
    total_cost: totalCost,
    items_total: allItems.length,
    items_checked: 0
  };
}

// Toggle check on a shopping item
export function toggleShoppingItem(shoppingList, categoryId, itemId) {
  for (const cat of shoppingList.categories) {
    if (cat.id === categoryId) {
      const item = cat.items.find(i => i.id === itemId);
      if (item) {
        item.checked = !item.checked;
        // Recount
        const allItems = shoppingList.categories.flatMap(c => c.items);
        shoppingList.items_checked = allItems.filter(i => i.checked).length;
      }
      break;
    }
  }
  return shoppingList;
}

// Uncheck all items
export function uncheckAll(shoppingList) {
  for (const cat of shoppingList.categories) {
    for (const item of cat.items) {
      item.checked = false;
    }
  }
  shoppingList.items_checked = 0;
  return shoppingList;
}
