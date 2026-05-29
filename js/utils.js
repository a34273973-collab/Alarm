/* -------------------------------------------------------------
 * NutriPlan Utilities (utils.js)
 * Implements nutrition calculations (BMR, TDEE, Macros)
 * and the randomized filtered meal generation engine.
 * ------------------------------------------------------------- */

/**
 * Calculates BMR, TDEE, and daily Carb/Protein/Fat targets in grams.
 * Uses the Harris-Benedict Equation.
 */
window.calculateNutritionTargets = function(profile) {
  const { gender, age, weight, height, activity, goal } = profile;
  
  // 1. Calculate BMR
  let bmr = 0;
  if (gender === "male") {
    bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
  } else {
    bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
  }
  
  // 2. Apply Activity Multiplier to get TDEE
  const activityMultipliers = {
    sedentary: 1.2,     // 거의 운동 안 함
    light: 1.375,       // 가벼운 운동 (주 1-3회)
    moderate: 1.55,     // 보통 운동 (주 3-5회)
    active: 1.725,      // 적극적 운동 (주 6-7회)
    "very-active": 1.9  // 강도 높은 운동/육체 노동
  };
  
  const tdee = bmr * (activityMultipliers[activity] || 1.2);
  
  // 3. Adjust Calories according to Goal
  let targetCalories = Math.round(tdee);
  let carbPct = 50, proteinPct = 25, fatPct = 25; // Default balanced
  
  if (goal === "weight-loss") {
    targetCalories = Math.round(tdee - 500); // 500 kcal deficit
    // Higher protein to prevent muscle loss, moderate carb, low fat
    carbPct = 40;
    proteinPct = 35;
    fatPct = 25;
  } else if (goal === "muscle-gain") {
    targetCalories = Math.round(tdee + 300); // 300 kcal surplus
    // High carbs to fuel workouts, high protein, moderate fat
    carbPct = 50;
    proteinPct = 30;
    fatPct = 20;
  } else {
    // Maintain weight
    carbPct = 50;
    proteinPct = 25;
    fatPct = 25;
  }

  // Ensure calorie target doesn't drop below safety limit (1200 kcal for women, 1500 kcal for men)
  const minCals = gender === "male" ? 1500 : 1200;
  if (targetCalories < minCals) {
    targetCalories = minCals;
  }
  
  // 4. Calculate Macronutrient targets (g)
  // Carbs: 4 kcal/g, Protein: 4 kcal/g, Fat: 9 kcal/g
  const targetCarbs = Math.round((targetCalories * (carbPct / 100)) / 4);
  const targetProtein = Math.round((targetCalories * (proteinPct / 100)) / 4);
  const targetFat = Math.round((targetCalories * (fatPct / 100)) / 9);
  
  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calories: targetCalories,
    carbs: targetCarbs,
    protein: targetProtein,
    fat: targetFat
  };
}

/**
 * Filters the recipes database according to user preferences and allergies,
 * then generates a 7-day breakfast/lunch/dinner plan.
 */
window.generateWeeklyMealPlan = function(profile, recipes) {
  const { dietType, allergies } = profile;
  
  // 1. Filter out by Allergies
  let eligibleRecipes = recipes.filter(recipe => {
    // If recipe contains any allergen that user is allergic to, exclude it
    if (recipe.allergies && recipe.allergies.length > 0) {
      const hasAllergy = recipe.allergies.some(allergy => allergies.includes(allergy));
      if (hasAllergy) return false;
    }
    return true;
  });
  
  // 2. Filter by Diet Type (Vegan, Vegetarian, Low-Carb, High-Protein, Balanced)
  // If user selected vegan/vegetarian, we MUST enforce it strictly.
  // If user selected low-carb/high-protein, we prioritize it, but fall back if not enough recipes.
  if (dietType === "vegan") {
    eligibleRecipes = eligibleRecipes.filter(r => r.tags.includes("vegan"));
  } else if (dietType === "vegetarian") {
    // Vegetarians can eat vegetarian or vegan food
    eligibleRecipes = eligibleRecipes.filter(r => r.tags.includes("vegetarian") || r.tags.includes("vegan"));
  } else if (dietType === "low-carb") {
    const lowCarbList = eligibleRecipes.filter(r => r.tags.includes("low-carb"));
    // Fall back to general list if we don't have enough low-carb options
    if (lowCarbList.length >= 10) eligibleRecipes = lowCarbList;
  } else if (dietType === "high-protein") {
    const highProteinList = eligibleRecipes.filter(r => r.tags.includes("high-protein"));
    if (highProteinList.length >= 10) eligibleRecipes = highProteinList;
  }
  
  // Separator by Type
  const breakfasts = eligibleRecipes.filter(r => r.type === "breakfast");
  const lunches = eligibleRecipes.filter(r => r.type === "lunch");
  const dinners = eligibleRecipes.filter(r => r.type === "dinner");
  
  // Fallbacks: If some category is empty (e.g. extremely strict constraints), search the entire database ignoring dietType
  const getFallback = (type) => recipes.filter(r => r.type === type);
  
  const bList = breakfasts.length > 0 ? breakfasts : getFallback("breakfast");
  const lList = lunches.length > 0 ? lunches : getFallback("lunch");
  const dList = dinners.length > 0 ? dinners : getFallback("dinner");
  
  const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const plan = {};
  
  // Simple helper to shuffle an array
  const shuffle = (array) => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  
  // Shuffle pools to get variety
  let bPool = shuffle(bList);
  let lPool = shuffle(lList);
  let dPool = shuffle(dList);
  
  days.forEach((day, index) => {
    // Replenish pools if exhausted
    if (bPool.length === 0) bPool = shuffle(bList);
    if (lPool.length === 0) lPool = shuffle(lList);
    if (dPool.length === 0) dPool = shuffle(dList);
    
    plan[day] = {
      breakfast: bPool.pop(),
      lunch: lPool.pop(),
      dinner: dPool.pop()
    };
  });
  
  return plan;
}

/**
 * Returns alternative recipes of the same type that fit the user's diet
 * and do not trigger allergies, sorted by macro similarity.
 */
window.getAlternativeRecipes = function(recipe, profile, recipes, count = 3) {
  const { dietType, allergies } = profile;
  
  let eligible = recipes.filter(r => {
    if (r.id === recipe.id) return false;
    if (r.type !== recipe.type) return false;
    
    // Allergy filter
    if (r.allergies && r.allergies.length > 0) {
      const hasAllergy = r.allergies.some(a => allergies.includes(a));
      if (hasAllergy) return false;
    }
    
    // Diet preference filter
    if (dietType === "vegan" && !r.tags.includes("vegan")) return false;
    if (dietType === "vegetarian" && !r.tags.includes("vegetarian") && !r.tags.includes("vegan")) return false;
    
    return true;
  });
  
  if (eligible.length === 0) {
    // If empty under strict filters, fall back to matching only type and allergies
    eligible = recipes.filter(r => r.type === recipe.type && r.id !== recipe.id && !r.allergies.some(a => allergies.includes(a)));
  }
  
  // Sort by nutrition similarity (Euclidean distance on calories and macros)
  eligible.sort((a, b) => {
    const distA = Math.pow(a.calories - recipe.calories, 2) + Math.pow(a.protein - recipe.protein, 2);
    const distB = Math.pow(b.calories - recipe.calories, 2) + Math.pow(b.protein - recipe.protein, 2);
    return distA - distB;
  });
  
  return eligible.slice(0, count);
}
