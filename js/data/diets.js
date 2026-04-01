export const DIET_TYPES = {
  standard:      { id: 'standard',      label: 'No Restrictions', desc: 'Eat everything', icon: '🍽️' },
  vegetarian:    { id: 'vegetarian',    label: 'Vegetarian',      desc: 'No meat or fish', icon: '🥬' },
  vegan:         { id: 'vegan',         label: 'Vegan',           desc: 'No animal products', icon: '🌱' },
  pescatarian:   { id: 'pescatarian',   label: 'Pescatarian',     desc: 'Fish but no meat', icon: '🐟' },
  keto:          { id: 'keto',          label: 'Keto',            desc: 'Very low carb, high fat', icon: '🥑' },
  mediterranean: { id: 'mediterranean', label: 'Mediterranean',   desc: 'Olive oil, fish, whole grains', icon: '🫒' }
};

export const ALLERGENS = [
  { id: 'dairy',    label: 'Dairy' },
  { id: 'gluten',   label: 'Gluten' },
  { id: 'nuts',     label: 'Nuts' },
  { id: 'shellfish', label: 'Shellfish' },
  { id: 'soy',      label: 'Soy' },
  { id: 'eggs',     label: 'Eggs' }
];

export const CUISINES = [
  { id: 'asian',          label: 'Asian',         icon: '🥢' },
  { id: 'mediterranean',  label: 'Mediterranean', icon: '🫒' },
  { id: 'latin',          label: 'Latin American', icon: '🌮' },
  { id: 'american',       label: 'American',      icon: '🍔' },
  { id: 'indian',         label: 'Indian',        icon: '🍛' },
  { id: 'middle_eastern', label: 'Middle Eastern', icon: '🧆' },
  { id: 'japanese',       label: 'Japanese',      icon: '🍣' },
  { id: 'italian',        label: 'Italian',       icon: '🍝' }
];
