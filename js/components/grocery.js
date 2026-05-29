/* -------------------------------------------------------------
 * NutriPlan Grocery & Fridge Component (grocery.js)
 * Implements aggregated shopping list grouped by aisle,
 * refrigerator stock inventory, and a smart meal matching engine
 * to prioritize using remaining ingredients.
 * ------------------------------------------------------------- */

window.GroceryComponent = class GroceryComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  render() {
    const { userProfile, fridgeIngredients } = store.state;

    if (!userProfile) {
      this.container.innerHTML = `
        <div class="glass-panel text-center" style="padding: 60px 40px; text-align: center;">
          <h3 style="margin-bottom: 12px; font-family: var(--font-title); font-size: 22px;">식단 계획 데이터가 없습니다</h3>
          <p style="color: var(--text-muted); margin-bottom: 24px;">먼저 내 영양 설정을 통해 주간 식단을 자동 생성해 주세요.</p>
          <button class="btn-primary" id="grocery-onboarding-btn">영양 설정 시작하기</button>
        </div>
      `;
      document.getElementById("grocery-onboarding-btn").addEventListener("click", () => {
        const tabEvent = new CustomEvent("changeTab", { detail: "onboarding-reopen" });
        window.dispatchEvent(tabEvent);
      });
      return;
    }

    // Get aggregated grocery items
    const groceryList = store.getAggregatedGroceryList();
    
    // Calculate progress
    const totalItems = groceryList.length;
    const checkedItems = groceryList.filter(item => item.checked).length;
    const progressPercent = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

    // Group items by category
    const categories = {
      produce: [],
      protein: [],
      dairy: [],
      seafood: [],
      nuts: [],
      pantry: []
    };

    const categoryNames = {
      produce: "채소 & 과일 (Produce)",
      protein: "육류 & 단백질 (Protein)",
      dairy: "유제품 & 계란 (Dairy)",
      seafood: "수산물 (Seafood)",
      nuts: "견과류 (Nuts)",
      pantry: "가공식품 & 양념 (Pantry)"
    };

    groceryList.forEach(item => {
      const cat = item.category || "pantry";
      if (categories[cat]) {
        categories[cat].push(item);
      } else {
        categories["pantry"].push(item);
      }
    });

    // Render grocery lists
    let groceryListHtml = "";
    Object.entries(categories).forEach(([catKey, items]) => {
      if (items.length === 0) return;
      
      const itemsHtml = items.map(item => `
        <label class="check-item ${item.checked ? "checked" : ""}">
          <input type="checkbox" data-ingredient-name="${item.name}" ${item.checked ? "checked" : ""}>
          <span class="check-text"><strong>${item.name}</strong> <span style="color: var(--text-muted); font-size: 13px;">(${item.amount})</span></span>
        </label>
      `).join("");

      groceryListHtml += `
        <div class="category-group">
          <span class="category-title-badge">${categoryNames[catKey]}</span>
          <div class="checklist-container">
            ${itemsHtml}
          </div>
        </div>
      `;
    });

    if (totalItems === 0) {
      groceryListHtml = `
        <p style="color: var(--text-muted); text-align: center; padding: 40px 0;">
          계획된 식단이 없습니다. 식단 플래너에서 메뉴를 추가해 주세요.
        </p>
      `;
    }

    // Smart Fridge Matches
    const fridgeMatches = this.findSmartFridgeMatches(fridgeIngredients);
    let matchesHtml = "";
    
    if (fridgeIngredients.length === 0) {
      matchesHtml = `
        <p style="font-size: 13px; color: var(--text-muted); text-align: center; padding: 20px 0; border: 1.5px dashed var(--border); border-radius: 8px;">
          냉장고에 보유 중인 식재료를 등록하시면 소모 추천 요리가 여기에 제안됩니다!
        </p>
      `;
    } else if (fridgeMatches.length === 0) {
      matchesHtml = `
        <p style="font-size: 13px; color: var(--text-muted); text-align: center; padding: 20px 0;">
          냉장고 속 재료를 소모할 수 있는 매칭 레시피를 찾지 못했습니다.
        </p>
      `;
    } else {
      matchesHtml = fridgeMatches.map(match => `
        <div class="today-meal-row fridge-match-row" data-match-recipe-id="${match.recipe.id}" style="cursor: pointer; display: flex; align-items: center; justify-content: space-between; padding: 12px 16px;">
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <span style="font-weight: 600; font-size: 14px; color: var(--text-dark);">${match.recipe.name}</span>
            <span style="font-size: 11px; color: var(--primary); font-weight: 500;">
              일치 재료: ${match.matchedIngredients.join(", ")}
            </span>
          </div>
          <span style="font-size: 12px; font-weight: 600; background: var(--primary-light); color: var(--primary); padding: 4px 8px; border-radius: 20px; white-space: nowrap;">
            ${match.matchCount}개 재료 소모
          </span>
        </div>
      `).join("");
    }

    this.container.innerHTML = `
      <div class="grocery-layout">
        
        <!-- Left Side: Interactive Shopping Checklist -->
        <div class="glass-panel grocery-list-panel">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <h3><i data-lucide="shopping-bag" style="color: var(--primary);"></i> 코너별 쇼핑 리스트</h3>
            <span style="font-size: 13px; font-weight: 600; color: var(--primary);">${checkedItems} / ${totalItems} 완료</span>
          </div>
          
          <!-- Progress bar -->
          <div style="width: 100%; height: 6px; background: rgba(142,170,150,0.15); border-radius: 3px; margin-bottom: 24px; overflow: hidden; position: relative;">
            <div style="width: ${progressPercent}%; height: 100%; background: var(--primary); transition: width 0.3s ease;"></div>
          </div>

          <div class="grocery-categories">
            ${groceryListHtml}
          </div>
        </div>

        <!-- Right Side: Refrigerator Inventory + Match Cook -->
        <div style="display: flex; flex-direction: column; gap: 32px;">
          
          <!-- Fridge Inventory -->
          <div class="glass-panel fridge-panel">
            <h3><i data-lucide="refrigerator" style="color: var(--primary);"></i> 우리 집 냉장고 보관 재료</h3>
            <p style="font-size: 12px; color: var(--text-muted); margin-top: -12px; margin-bottom: 16px;">보유 중인 재료를 추가하여 보관 상태를 추적해 보세요.</p>
            
            <div class="fridge-form">
              <input type="text" id="fridge-input" class="input-text" placeholder="예: 아보카도, 닭가슴살, 계란" maxlength="15">
              <button class="btn-primary" id="add-fridge-item-btn" style="padding: 10px 18px; font-size: 14px; border-radius: 8px;">추가</button>
            </div>
            
            <div class="tag-list-container" id="fridge-tags-container">
              ${fridgeIngredients.map(item => `
                <div class="ingredient-tag">
                  <span>${item}</span>
                  <button class="tag-remove-btn" data-item-name="${item}">
                    <i data-lucide="x" style="width: 12px; height: 12px;"></i>
                  </button>
                </div>
              `).join("")}
            </div>
          </div>

          <!-- Refrigerator Match Recommendation -->
          <div class="glass-panel">
            <h3 style="margin-bottom: 8px;"><i data-lucide="utensils-cross" style="color: var(--fat-color);"></i> 냉장고 소모 요리 제안</h3>
            <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;">냉장고 재료를 많이 소모할 수 있는 우선 순위 추천 요리 목록입니다.</p>
            
            <div style="display: flex; flex-direction: column; gap: 12px;">
              ${matchesHtml}
            </div>
          </div>

        </div>

      </div>
    `;

    lucide.createIcons();
    this.bindEvents();
  }

  // Searches our recipe database to match ingredients that overlap with user's fridge inventory
  findSmartFridgeMatches(fridgeItems) {
    if (fridgeItems.length === 0) return [];
    
    const matches = [];
    
    RECIPES.forEach(recipe => {
      const matchedIngredients = [];
      
      recipe.ingredients.forEach(ing => {
        // Simple substring matching (e.g. "닭가슴살 슬라이스" contains "닭가슴살")
        const match = fridgeItems.find(fridgeItem => {
          const itemNorm = fridgeItem.toLowerCase().replace(/\s+/g, "");
          const ingNorm = ing.name.toLowerCase().replace(/\s+/g, "");
          return ingNorm.includes(itemNorm) || itemNorm.includes(ingNorm);
        });
        
        if (match) {
          matchedIngredients.push(ing.name);
        }
      });
      
      if (matchedIngredients.length > 0) {
        matches.push({
          recipe,
          matchedIngredients,
          matchCount: matchedIngredients.length
        });
      }
    });

    // Sort by matches count descending
    matches.sort((a, b) => b.matchCount - a.matchCount);
    return matches.slice(0, 3); // Top 3 matching recipes
  }

  bindEvents() {
    // 1. Checklist change handler
    const checkboxes = this.container.querySelectorAll(".check-item input[type='checkbox']");
    checkboxes.forEach(box => {
      box.addEventListener("change", () => {
        const name = box.getAttribute("data-ingredient-name");
        store.toggleGroceryCheck(name);
      });
    });

    // 2. Fridge item input addition
    const addBtn = document.getElementById("add-fridge-item-btn");
    const input = document.getElementById("fridge-input");
    
    const addItem = () => {
      const val = input.value.trim();
      if (val) {
        store.addFridgeIngredient(val);
        input.value = "";
      }
    };

    if (addBtn && input) {
      addBtn.addEventListener("click", addItem);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addItem();
        }
      });
    }

    // 3. Fridge item delete handler
    const removeBtns = this.container.querySelectorAll(".tag-remove-btn");
    removeBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-item-name");
        store.removeFridgeIngredient(name);
      });
    });

    // 4. Fridge match item clicks opens detail modal
    const matchRows = this.container.querySelectorAll(".fridge-match-row");
    matchRows.forEach(row => {
      row.addEventListener("click", () => {
        const recipeId = row.getAttribute("data-match-recipe-id");
        // Reuse detail modal launcher trigger via window custom events
        const detailEvent = new CustomEvent("showRecipeDetail", { 
          detail: { recipeId, day: store.state.currentDay, type: "custom" } 
        });
        window.dispatchEvent(detailEvent);
      });
    });
  }
}
