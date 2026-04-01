import { getProfile, setProfile, getPlan, setPlan, getShoppingList, setShoppingList, getAppState, setAppState } from './store.js';
import { renderOnboarding } from './views/onboarding.js';
import { renderDashboard } from './views/dashboard.js';
import { renderDayDetail, renderSwapModal } from './views/day-detail.js';
import { renderShoppingList } from './views/shopping-list.js';
import { renderSettings } from './views/settings.js';
import { renderNavBar } from './components/nav-bar.js';
import { generateWeekPlan, regenerateDay, getSwapOptions, applySwap, toggleLock } from './engine/planner.js';
import { generateShoppingList } from './engine/shopping.js';

const app = document.getElementById('app');
let currentNav = null;

function navigate(view, params = {}) {
  const appState = getAppState();
  appState.current_view = view;
  setAppState(appState);

  // Remove existing nav
  if (currentNav) { currentNav.remove(); currentNav = null; }

  const profile = getProfile();
  let plan = getPlan();
  let shoppingList = getShoppingList();

  switch (view) {
    case 'onboarding':
      renderOnboarding(app, (profile) => {
        // Generate first plan
        const plan = generateWeekPlan(profile);
        setPlan(plan);
        const list = generateShoppingList(plan);
        setShoppingList(list);
        navigate('dashboard');
      });
      return; // No nav bar during onboarding

    case 'dashboard':
      renderDashboard(app, plan, profile, {
        onDayClick: (dayIndex) => navigate('day', { dayIndex }),
        onRegenerate: () => {
          const newPlan = generateWeekPlan(profile, plan);
          setPlan(newPlan);
          const list = generateShoppingList(newPlan);
          setShoppingList(list);
          navigate('dashboard');
        }
      });
      break;

    case 'day':
      renderDayDetail(app, plan, params.dayIndex, profile, {
        onSwap: (dayIndex, slot) => {
          const options = getSwapOptions(plan, dayIndex, slot, profile);
          if (options.length === 0) {
            alert('No alternative meals available for this slot.');
            return;
          }
          renderSwapModal(app, options, (option) => {
            plan = applySwap(plan, dayIndex, slot, option);
            setPlan(plan);
            const list = generateShoppingList(plan);
            setShoppingList(list);
            navigate('day', { dayIndex });
          }, () => {});
        },
        onLock: (dayIndex, slot) => {
          plan = toggleLock(plan, dayIndex, slot);
          setPlan(plan);
          navigate('day', { dayIndex });
        },
        onRegenDay: (dayIndex) => {
          plan = regenerateDay(plan, dayIndex, profile);
          setPlan(plan);
          const list = generateShoppingList(plan);
          setShoppingList(list);
          navigate('day', { dayIndex });
        },
        onBack: () => navigate('dashboard')
      });
      break;

    case 'shopping':
      if (!shoppingList && plan) {
        shoppingList = generateShoppingList(plan);
        setShoppingList(shoppingList);
      }
      if (shoppingList) {
        renderShoppingList(app, shoppingList, profile, {
          onUpdate: (list) => setShoppingList(list)
        });
      }
      break;

    case 'settings':
      renderSettings(app, { ...profile }, {
        onSave: (updatedProfile) => {
          setProfile(updatedProfile);
          const newPlan = generateWeekPlan(updatedProfile);
          setPlan(newPlan);
          const list = generateShoppingList(newPlan);
          setShoppingList(list);
          navigate('dashboard');
        },
        onReset: () => {
          navigate('onboarding');
        }
      });
      break;
  }

  // Add nav bar for non-onboarding views
  if (view !== 'onboarding') {
    const activeTab = view === 'day' ? 'dashboard' : view;
    currentNav = renderNavBar(activeTab, (tab) => navigate(tab));
    document.body.appendChild(currentNav);
  }
}

// Initialize
function init() {
  const appState = getAppState();
  const profile = getProfile();

  if (!appState.onboarding_complete || !profile) {
    navigate('onboarding');
  } else {
    const plan = getPlan();
    if (!plan) {
      // Profile exists but no plan — generate one
      const newPlan = generateWeekPlan(profile);
      setPlan(newPlan);
      const list = generateShoppingList(newPlan);
      setShoppingList(list);
    }
    navigate('dashboard');
  }
}

init();
