// State management with localStorage persistence
const STORAGE_KEYS = {
  USER_PROFILE: 'mp_user_profile',
  CURRENT_PLAN: 'mp_current_plan',
  SHOPPING_LIST: 'mp_shopping_list',
  APP_STATE: 'mp_app_state'
};

const subscribers = new Map();

function getState(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setState(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('localStorage write failed:', e.message);
  }
  // Notify subscribers
  const subs = subscribers.get(key) || [];
  subs.forEach(fn => fn(value));
}

function subscribe(key, callback) {
  if (!subscribers.has(key)) subscribers.set(key, []);
  subscribers.get(key).push(callback);
  return () => {
    const subs = subscribers.get(key);
    const idx = subs.indexOf(callback);
    if (idx > -1) subs.splice(idx, 1);
  };
}

function clearAll() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}

function getProfile() {
  return getState(STORAGE_KEYS.USER_PROFILE);
}

function setProfile(profile) {
  profile.updated_at = new Date().toISOString();
  setState(STORAGE_KEYS.USER_PROFILE, profile);
}

function getPlan() {
  return getState(STORAGE_KEYS.CURRENT_PLAN);
}

function setPlan(plan) {
  setState(STORAGE_KEYS.CURRENT_PLAN, plan);
}

function getShoppingList() {
  return getState(STORAGE_KEYS.SHOPPING_LIST);
}

function setShoppingList(list) {
  setState(STORAGE_KEYS.SHOPPING_LIST, list);
}

function getAppState() {
  return getState(STORAGE_KEYS.APP_STATE) || {
    onboarding_complete: false,
    current_view: 'onboarding'
  };
}

function setAppState(state) {
  setState(STORAGE_KEYS.APP_STATE, state);
}

export {
  STORAGE_KEYS,
  getState, setState, subscribe, clearAll,
  getProfile, setProfile,
  getPlan, setPlan,
  getShoppingList, setShoppingList,
  getAppState, setAppState
};
