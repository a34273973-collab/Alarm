/* -------------------------------------------------------------
 * NutriPlan State Manager (state.js)
 * Implements a reactive State Store that persists data to
 * LocalStorage and notifies UI listeners of updates.
 * Includes grocery list aggregation utility.
 * ------------------------------------------------------------- */

class StateStore {
  constructor() {
    this.listeners = [];
    
    // Load persisted state or initialize with defaults
    this.state = {
      userProfile: null,
      nutritionTargets: null,
      mealPlan: null,
      fridgeIngredients: [],
      groceryChecked: {},
      waterGlasses: 0,
      currentDay: "mon", // Selected day for dashboard details
      activeTab: "dashboard",
      alarmSettings: {
        meals: {
          breakfast: { enabled: true, time: "08:00" },
          lunch: { enabled: true, time: "12:30" },
          dinner: { enabled: true, time: "19:00" }
        },
        water: {
          enabled: false,
          intervalHours: 2,
          startTime: "09:00",
          endTime: "21:00"
        },
        soundEnabled: true,
        notificationsEnabled: false
      },
      activeTimer: {
        duration: 0,
        timeLeft: 0,
        running: false,
        preset: null
      }
    };
    
    this.loadFromStorage();
  }

  // Save current state to localStorage
  saveToStorage() {
    try {
      localStorage.setItem("nutriplan_profile", JSON.stringify(this.state.userProfile));
      localStorage.setItem("nutriplan_targets", JSON.stringify(this.state.nutritionTargets));
      localStorage.setItem("nutriplan_mealplan", JSON.stringify(this.state.mealPlan));
      localStorage.setItem("nutriplan_fridge", JSON.stringify(this.state.fridgeIngredients));
      localStorage.setItem("nutriplan_grocerychecked", JSON.stringify(this.state.groceryChecked));
      localStorage.setItem("nutriplan_water", this.state.waterGlasses.toString());
      localStorage.setItem("nutriplan_currentday", this.state.currentDay);
      localStorage.setItem("nutriplan_activetab", this.state.activeTab);
      localStorage.setItem("nutriplan_alarmsettings", JSON.stringify(this.state.alarmSettings));
      localStorage.setItem("nutriplan_activetimer", JSON.stringify(this.state.activeTimer));
    } catch (e) {
      console.error("LocalStorage write failed:", e);
    }
  }

  // Load state from localStorage
  loadFromStorage() {
    try {
      const profile = localStorage.getItem("nutriplan_profile");
      const targets = localStorage.getItem("nutriplan_targets");
      const mealPlan = localStorage.getItem("nutriplan_mealplan");
      const fridge = localStorage.getItem("nutriplan_fridge");
      const checked = localStorage.getItem("nutriplan_grocerychecked");
      const water = localStorage.getItem("nutriplan_water");
      const day = localStorage.getItem("nutriplan_currentday");
      const tab = localStorage.getItem("nutriplan_activetab");
      const alarms = localStorage.getItem("nutriplan_alarmsettings");
      const timer = localStorage.getItem("nutriplan_activetimer");

      if (profile) this.state.userProfile = JSON.parse(profile);
      if (targets) this.state.nutritionTargets = JSON.parse(targets);
      if (mealPlan) this.state.mealPlan = JSON.parse(mealPlan);
      if (fridge) this.state.fridgeIngredients = JSON.parse(fridge);
      if (checked) this.state.groceryChecked = JSON.parse(checked);
      if (water) this.state.waterGlasses = parseInt(water, 10) || 0;
      if (day) this.state.currentDay = day;
      if (tab) this.state.activeTab = tab;
      if (alarms) this.state.alarmSettings = JSON.parse(alarms);
      if (timer) this.state.activeTimer = JSON.parse(timer);
    } catch (e) {
      console.error("LocalStorage read failed, initializing clean state:", e);
    }
  }

  // Register rendering callback
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Notify all listeners to trigger UI re-renders
  notify() {
    this.listeners.forEach(listener => listener(this.state));
  }

  // Set active sidebar navigation tab
  setActiveTab(tab) {
    this.state.activeTab = tab;
    this.saveToStorage();
    this.notify();
  }

  // Set day focus for dashboard details
  setCurrentDay(day) {
    this.state.currentDay = day;
    this.saveToStorage();
    this.notify();
  }

  // Save profile, compute targets, and generate initial meal plan
  saveProfile(profileData) {
    this.state.userProfile = profileData;
    this.state.nutritionTargets = calculateNutritionTargets(profileData);
    
    // Automatically generate weekly meal plan upon profile saving
    this.generateNewPlan();
    
    this.saveToStorage();
    this.notify();
  }

  // Generate a brand new weekly meal plan
  generateNewPlan() {
    if (!this.state.userProfile) return;
    this.state.mealPlan = generateWeeklyMealPlan(this.state.userProfile, RECIPES);
    this.state.groceryChecked = {}; // Reset checked list
    this.state.waterGlasses = 0; // Reset water intake
    this.saveToStorage();
    this.notify();
  }

  // Swap a specific meal slot in the weekly schedule
  swapMeal(day, mealType, newRecipe) {
    if (!this.state.mealPlan || !this.state.mealPlan[day]) return;
    this.state.mealPlan[day][mealType] = newRecipe;
    this.saveToStorage();
    this.notify();
  }

  // Add item to Refrigerator Inventory
  addFridgeIngredient(name) {
    const trimmed = name.trim();
    if (!trimmed) return;
    
    // Prevent duplicate items
    if (!this.state.fridgeIngredients.includes(trimmed)) {
      this.state.fridgeIngredients.push(trimmed);
      this.saveToStorage();
      this.notify();
    }
  }

  // Remove item from Refrigerator Inventory
  removeFridgeIngredient(name) {
    this.state.fridgeIngredients = this.state.fridgeIngredients.filter(item => item !== name);
    this.saveToStorage();
    this.notify();
  }

  // Toggle checklist checkbox state for grocery shopping list
  toggleGroceryCheck(ingredientName) {
    this.state.groceryChecked[ingredientName] = !this.state.groceryChecked[ingredientName];
    this.saveToStorage();
    this.notify();
  }

  // Increase water logger count
  incrementWater() {
    if (this.state.waterGlasses < 12) {
      this.state.waterGlasses += 1;
      this.saveToStorage();
      this.notify();
    }
  }

  // Decrease water logger count
  decrementWater() {
    if (this.state.waterGlasses > 0) {
      this.state.waterGlasses -= 1;
      this.saveToStorage();
      this.notify();
    }
  }

  setWater(count) {
    this.state.waterGlasses = Math.max(0, Math.min(12, count));
    this.saveToStorage();
    this.notify();
  }

  // Reset entire application data
  reset() {
    this.state.userProfile = null;
    this.state.nutritionTargets = null;
    this.state.mealPlan = null;
    this.state.fridgeIngredients = [];
    this.state.groceryChecked = {};
    this.state.waterGlasses = 0;
    this.state.currentDay = "mon";
    this.state.activeTab = "dashboard";
    this.state.alarmSettings = {
      meals: {
        breakfast: { enabled: true, time: "08:00" },
        lunch: { enabled: true, time: "12:30" },
        dinner: { enabled: true, time: "19:00" }
      },
      water: {
        enabled: false,
        intervalHours: 2,
        startTime: "09:00",
        endTime: "21:00"
      },
      soundEnabled: true,
      notificationsEnabled: false
    };
    this.state.activeTimer = {
      duration: 0,
      timeLeft: 0,
      running: false,
      preset: null
    };
    
    localStorage.removeItem("nutriplan_profile");
    localStorage.removeItem("nutriplan_targets");
    localStorage.removeItem("nutriplan_mealplan");
    localStorage.removeItem("nutriplan_fridge");
    localStorage.removeItem("nutriplan_grocerychecked");
    localStorage.removeItem("nutriplan_water");
    localStorage.removeItem("nutriplan_currentday");
    localStorage.removeItem("nutriplan_activetab");
    localStorage.removeItem("nutriplan_alarmsettings");
    localStorage.removeItem("nutriplan_activetimer");
    
    this.notify();
  }

  updateAlarmSettings(settings) {
    this.state.alarmSettings = { ...this.state.alarmSettings, ...settings };
    this.saveToStorage();
    this.notify();
  }

  updateTimer(timerData) {
    this.state.activeTimer = { ...this.state.activeTimer, ...timerData };
    this.saveToStorage();
    this.notify();
  }

  // Generates aggregated grocery list grouped and combined
  getAggregatedGroceryList() {
    if (!this.state.mealPlan) return [];
    
    const rawItems = {};
    
    // Iterate over 7 days
    Object.values(this.state.mealPlan).forEach(dayMeals => {
      // Iterate breakfast, lunch, dinner
      Object.values(dayMeals).forEach(recipe => {
        if (!recipe || !recipe.ingredients) return;
        recipe.ingredients.forEach(ing => {
          const key = ing.name.trim();
          if (!rawItems[key]) {
            rawItems[key] = {
              name: ing.name,
              category: ing.category,
              amounts: []
            };
          }
          rawItems[key].amounts.push(ing.amount);
        });
      });
    });

    // Parse and group
    return Object.values(rawItems).map(item => {
      const combinedAmount = this.combineIngredientAmounts(item.amounts);
      return {
        name: item.name,
        category: item.category,
        amount: combinedAmount,
        checked: !!this.state.groceryChecked[item.name]
      };
    });
  }

  // Helper parser to combine string values with same units (e.g. "100g", "150g" -> "250g")
  combineIngredientAmounts(amounts) {
    const units = {};
    const textAmounts = [];

    amounts.forEach(amt => {
      // Match number and unit, e.g. "150g", "0.5개", "3쪽"
      const match = amt.match(/^([\d.]+)\s*([a-zA-Zㄱ-ㅎㅏ-ㅣ가-힣]*)$/);
      if (match) {
        const val = parseFloat(match[1]);
        const unit = match[2] || "개";
        units[unit] = (units[unit] || 0) + val;
      } else {
        // Fallback for non-numeric quantities like "약간", "적당량"
        if (!textAmounts.includes(amt)) {
          textAmounts.push(amt);
        }
      }
    });

    const combinedList = [];
    Object.entries(units).forEach(([unit, val]) => {
      const rounded = Math.round(val * 100) / 100;
      combinedList.push(`${rounded}${unit}`);
    });

    return [...combinedList, ...textAmounts].join(" + ");
  }
}

window.store = new StateStore();
