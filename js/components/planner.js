/* -------------------------------------------------------------
 * NutriPlan Meal Planner Component (planner.js)
 * Implements the 7-day scheduler with native drag-and-drop
 * and recipe inspection / smart replacement modals.
 * ------------------------------------------------------------- */

window.PlannerComponent = class PlannerComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.draggedCardInfo = null; // Stores info of the card currently dragging
  }

  render() {
    const { userProfile, mealPlan } = store.state;
    
    if (!userProfile || !mealPlan) {
      this.container.innerHTML = `
        <div class="glass-panel text-center" style="padding: 60px 40px; text-align: center;">
          <h3 style="margin-bottom: 12px; font-family: var(--font-title); font-size: 22px;">식단 계획 데이터가 없습니다</h3>
          <p style="color: var(--text-muted); margin-bottom: 24px;">먼저 내 영양 설정을 통해 맞춤 식단을 자동 생성해 주세요.</p>
          <button class="btn-primary" id="planner-onboarding-btn">영양 설정 시작하기</button>
        </div>
      `;
      document.getElementById("planner-onboarding-btn").addEventListener("click", () => {
        const tabEvent = new CustomEvent("changeTab", { detail: "onboarding-reopen" });
        window.dispatchEvent(tabEvent);
      });
      return;
    }

    const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    const dayNames = { mon: "월", tue: "화", wed: "수", thu: "목", fri: "금", sat: "토", sun: "일" };
    const mealLabels = { breakfast: "아침", lunch: "점심", dinner: "저녁" };

    // Build the grid layout HTML
    let gridHtml = "";
    
    days.forEach(day => {
      // Calculate total calories for this day
      let dayCals = 0;
      ["breakfast", "lunch", "dinner"].forEach(type => {
        const meal = mealPlan[day][type];
        if (meal) dayCals += meal.calories;
      });

      // Construct columns
      gridHtml += `
        <div class="day-column" data-day="${day}">
          <div class="day-header">
            <span class="day-title">${dayNames[day]}요일</span>
            <div class="day-sub">${dayCals} kcal</div>
          </div>
          
          <div class="meals-slots">
            ${["breakfast", "lunch", "dinner"].map(type => {
              const meal = mealPlan[day][type];
              return `
                <div class="meal-slot" data-day="${day}" data-slot-type="${type}">
                  <span class="slot-label">${mealLabels[type]}</span>
                  ${this.generateCardHtml(day, type, meal)}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    });

    this.container.innerHTML = `
      <div class="planner-controls">
        <h2>주간 권장 식단 일정</h2>
        <div style="display: flex; gap: 12px;">
          <button class="btn-secondary" id="regenerate-plan-btn" style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="shuffle"></i> 식단 전체 재생성
          </button>
        </div>
      </div>
      
      <div class="grid-7day">
        ${gridHtml}
      </div>

      <!-- Appended details/recommendations modals will render globally via document overlays -->
    `;

    lucide.createIcons();
    this.bindEvents();
  }

  // Generates HTML string for a meal card
  generateCardHtml(day, type, meal) {
    if (!meal) {
      return `
        <div class="meal-card empty" style="border: 2px dashed var(--border); background: transparent; justify-content: center; align-items: center;">
          <span style="color: var(--text-muted); font-size: 11px;">식단 없음</span>
        </div>
      `;
    }
    
    // Diet Tag selection for badge
    let badgeText = "Balanced";
    if (meal.tags.includes("vegan")) badgeText = "비건 🌱";
    else if (meal.tags.includes("vegetarian")) badgeText = "채식 🥗";
    else if (meal.tags.includes("low-carb")) badgeText = "저탄수 🥑";
    else if (meal.tags.includes("high-protein")) badgeText = "고단백 💪";

    return `
      <div class="meal-card" draggable="true" data-day="${day}" data-type="${type}" data-recipe-id="${meal.id}">
        <!-- Hover actions -->
        <div class="meal-card-actions">
          <button class="card-action-btn view-detail-btn" title="상세 레시피 보기">
            <i data-lucide="eye" style="width: 12px; height: 12px;"></i>
          </button>
          <button class="card-action-btn replace-meal-btn" title="대체 식단 추천">
            <i data-lucide="refresh-cw" style="width: 12px; height: 12px;"></i>
          </button>
        </div>
        
        <span class="meal-title-card">${meal.name}</span>
        <div class="meal-meta-card">
          <span>${meal.calories} kcal</span>
          <span style="color: var(--primary); font-weight: 600;">${badgeText}</span>
        </div>
      </div>
    `;
  }

  bindEvents() {
    // 1. Regenerate weekly plan
    document.getElementById("regenerate-plan-btn").addEventListener("click", () => {
      if (confirm("현재 작성된 식단을 모두 초기화하고 영양 가이드에 맞춰 새로운 주간 식단을 생성하시겠습니까?")) {
        store.generateNewPlan();
      }
    });

    // 2. Drag and Drop events
    const cards = this.container.querySelectorAll(".meal-card[draggable='true']");
    cards.forEach(card => {
      card.addEventListener("dragstart", (e) => {
        card.classList.add("dragging");
        this.draggedCardInfo = {
          day: card.getAttribute("data-day"),
          type: card.getAttribute("data-type")
        };
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", ""); // Required for Firefox drag support
      });

      card.addEventListener("dragend", () => {
        card.classList.remove("dragging");
        this.draggedCardInfo = null;
        
        // Clear all dragover styles just in case
        const slots = this.container.querySelectorAll(".meal-slot");
        slots.forEach(s => s.classList.remove("drag-over"));
      });
    });

    const slots = this.container.querySelectorAll(".meal-slot");
    slots.forEach(slot => {
      slot.addEventListener("dragover", (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        slot.classList.add("drag-over");
      });

      slot.addEventListener("dragleave", () => {
        slot.classList.remove("drag-over");
      });

      slot.addEventListener("drop", (e) => {
        e.preventDefault();
        slot.classList.remove("drag-over");
        
        if (!this.draggedCardInfo) return;
        
        const srcDay = this.draggedCardInfo.day;
        const srcType = this.draggedCardInfo.type;
        const destDay = slot.getAttribute("data-day");
        const destType = slot.getAttribute("data-slot-type");
        
        // Prevent dropping onto itself
        if (srcDay === destDay && srcType === destType) return;
        
        // Swap values in state
        const srcMeal = store.state.mealPlan[srcDay][srcType];
        const destMeal = store.state.mealPlan[destDay][destType];
        
        store.swapMeal(srcDay, srcType, destMeal);
        store.swapMeal(destDay, destType, srcMeal);
      });
    });

    // 3. Card click view detail (Eye icon)
    const viewBtns = this.container.querySelectorAll(".view-detail-btn");
    viewBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation(); // Avoid triggering parent clicks
        const card = btn.closest(".meal-card");
        const recipeId = card.getAttribute("data-recipe-id");
        this.showRecipeModal(recipeId);
      });
    });

    // 4. Card click alternative swap (Refresh icon)
    const replaceBtns = this.container.querySelectorAll(".replace-meal-btn");
    replaceBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const card = btn.closest(".meal-card");
        const day = card.getAttribute("data-day");
        const type = card.getAttribute("data-type");
        const recipeId = card.getAttribute("data-recipe-id");
        this.showAlternativeModal(day, type, recipeId);
      });
    });
  }

  // Renders a pop-up modal showing recipe details
  showRecipeModal(recipeId) {
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe) return;

    // Create Modal container
    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    
    // Generate ingredients bullet list
    const ingredientsHtml = recipe.ingredients.map(ing => `
      <li>${ing.name} - <span style="font-weight: 500;">${ing.amount}</span></li>
    `).join("");

    const categoryLabels = {
      produce: "채소/과일", protein: "정육/단백질", dairy: "유제품", seafood: "해산물", nuts: "견과류", pantry: "양념/기타"
    };

    modal.innerHTML = `
      <div class="recipe-modal-card">
        <button class="close-modal-btn" id="close-recipe-modal-btn">
          <i data-lucide="x" style="width: 20px; height: 20px;"></i>
        </button>
        
        <div class="recipe-modal-header">
          <span class="recipe-modal-title">${recipe.name}</span>
          <div class="recipe-modal-meta">
            <span>식사 종류: ${recipe.type === "breakfast" ? "아침" : recipe.type === "lunch" ? "점심" : "저녁"}</span>
            <span>•</span>
            <span style="color: var(--primary); font-weight: 600;">칼로리: ${recipe.calories} kcal</span>
          </div>
        </div>

        <div class="recipe-nutrition-grid">
          <div class="nut-box">
            <span class="nut-val" style="color: var(--carb-color);">${recipe.carbs}g</span>
            <span class="nut-lbl">탄수화물</span>
          </div>
          <div class="nut-box">
            <span class="nut-val" style="color: var(--protein-color);">${recipe.protein}g</span>
            <span class="nut-lbl">단백질</span>
          </div>
          <div class="nut-box">
            <span class="nut-val" style="color: var(--fat-color);">${recipe.fat}g</span>
            <span class="nut-lbl">지방</span>
          </div>
          <div class="nut-box">
            <span class="nut-val">${recipe.calories}</span>
            <span class="nut-lbl">총 칼로리</span>
          </div>
        </div>

        <h4 class="recipe-section-title">필요 식재료 목록</h4>
        <ul class="recipe-ingredients-list">
          ${ingredientsHtml}
        </ul>
        
        <div style="margin-top: 24px; text-align: right;">
          <button class="btn-primary" id="recipe-modal-ok-btn" style="padding: 10px 20px; font-size: 14px;">확인</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    lucide.createIcons({ attrs: { class: 'lucide-custom' } });

    // Bind Close events
    const closeModal = () => {
      modal.remove();
    };

    document.getElementById("close-recipe-modal-btn").addEventListener("click", closeModal);
    document.getElementById("recipe-modal-ok-btn").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  // Renders a pop-up modal showing alternative meal recommendations
  showAlternativeModal(day, type, recipeId) {
    const activeRecipe = RECIPES.find(r => r.id === recipeId);
    if (!activeRecipe) return;

    // Get recommendations
    const alternatives = getAlternativeRecipes(activeRecipe, store.state.userProfile, RECIPES, 4);

    const modal = document.createElement("div");
    modal.className = "modal-overlay";

    let alternativesHtml = "";
    if (alternatives.length === 0) {
      alternativesHtml = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">적합한 대체 추천 식단이 없습니다.</p>`;
    } else {
      alternativesHtml = alternatives.map(r => `
        <div class="swap-option-row" data-swap-id="${r.id}">
          <div class="swap-opt-info">
            <span class="swap-opt-name">${r.name}</span>
            <span class="swap-opt-nutrition">
              ${r.calories} kcal | 탄수화물 ${r.carbs}g | 단백질 ${r.protein}g | 지방 ${r.fat}g
            </span>
          </div>
          <button class="btn-secondary" style="padding: 6px 12px; font-size: 12px; border-radius: 6px;">선택</button>
        </div>
      `).join("");
    }

    modal.innerHTML = `
      <div class="recipe-modal-card" style="width: 480px;">
        <button class="close-modal-btn" id="close-swap-modal-btn">
          <i data-lucide="x" style="width: 20px; height: 20px;"></i>
        </button>
        
        <div class="recipe-modal-header">
          <span class="recipe-modal-title">AI 맞춤 대체 식단 추천</span>
          <p style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">
            원래 계획: <strong>${activeRecipe.name}</strong> (${activeRecipe.calories} kcal)
          </p>
        </div>

        <div style="margin-bottom: 16px; font-weight: 500; font-size: 14px;">현재 영양소 비율에 적합한 다른 요리들입니다:</div>
        
        <div class="swap-options-list">
          ${alternativesHtml}
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    lucide.createIcons();

    // Bind Close
    const closeModal = () => modal.remove();
    document.getElementById("close-swap-modal-btn").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    // Swap row click actions
    const rows = modal.querySelectorAll(".swap-option-row[data-swap-id]");
    rows.forEach(row => {
      row.addEventListener("click", () => {
        const swapId = row.getAttribute("data-swap-id");
        const targetRecipe = RECIPES.find(r => r.id === swapId);
        
        // Update in state store
        store.swapMeal(day, type, targetRecipe);
        closeModal();
      });
    });
  }
}
