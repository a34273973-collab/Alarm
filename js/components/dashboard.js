/* -------------------------------------------------------------
 * NutriPlan Dashboard Component (dashboard.js)
 * Visualizes targets using Chart.js, renders water tracker
 * and summarizes daily meal schedule.
 * ------------------------------------------------------------- */

window.DashboardComponent = class DashboardComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  // Clear charts when leaving this view
  destroy() {
    if (window.myDoughnutChart) {
      window.myDoughnutChart.destroy();
      window.myDoughnutChart = null;
    }
    if (window.myBarChart) {
      window.myBarChart.destroy();
      window.myBarChart = null;
    }
  }

  render() {
    const { userProfile, nutritionTargets, mealPlan, currentDay, waterGlasses } = store.state;
    
    if (!userProfile || !nutritionTargets) {
      this.container.innerHTML = `
        <div class="glass-panel text-center" style="padding: 60px 40px; text-align: center;">
          <h3 style="margin-bottom: 12px; font-family: var(--font-title); font-size: 22px;">식단 계획 데이터가 없습니다</h3>
          <p style="color: var(--text-muted); margin-bottom: 24px;">먼저 내 영양 설정을 통해 맞춤 목표 칼로리와 타겟 영양 성분을 생성해 주세요.</p>
          <button class="btn-primary" id="dashboard-onboarding-btn">영양 설정 시작하기</button>
        </div>
      `;
      document.getElementById("dashboard-onboarding-btn").addEventListener("click", () => {
        const tabEvent = new CustomEvent("changeTab", { detail: "onboarding-reopen" });
        window.dispatchEvent(tabEvent);
      });
      return;
    }

    // Calculate planned nutrition for the focused day
    const dayMeals = mealPlan ? mealPlan[currentDay] : null;
    let plannedCal = 0, plannedCarb = 0, plannedProtein = 0, plannedFat = 0;
    
    if (dayMeals) {
      ["breakfast", "lunch", "dinner"].forEach(type => {
        const meal = dayMeals[type];
        if (meal) {
          plannedCal += meal.calories || 0;
          plannedCarb += meal.carbs || 0;
          plannedProtein += meal.protein || 0;
          plannedFat += meal.fat || 0;
        }
      });
    }

    // Korean labels for days
    const dayLabels = {
      mon: "월요일", tue: "화요일", wed: "수요일", thu: "목요일", fri: "금요일", sat: "토요일", sun: "일요일"
    };

    // Calculate percentage calorie achievement
    const calPercentage = Math.min(100, Math.round((plannedCal / nutritionTargets.calories) * 100));

    // Dynamic Feedback Banner Message
    let feedbackHeadline = "";
    let feedbackDesc = "";
    if (userProfile.goal === "weight-loss") {
      feedbackHeadline = `체중 감량을 위한 최적화 식단 진행 중입니다.`;
      feedbackDesc = `오늘 계획된 총 칼로리는 ${plannedCal} kcal입니다. 목표 칼로리(${nutritionTargets.calories} kcal) 이하로 잘 조절하여 건강한 체지방 연소를 유도합니다.`;
    } else if (userProfile.goal === "muscle-gain") {
      feedbackHeadline = `근육 성장(벌크업)을 유도하는 중입니다.`;
      feedbackDesc = `충분한 탄수화물과 고단백 식단(${plannedProtein}g)이 에너지를 보충하여 근육 합성을 극대화하도록 돕고 있습니다.`;
    } else {
      feedbackHeadline = `신체 유지를 위한 균형잡힌 일상이 지속 중입니다.`;
      feedbackDesc = `탄/단/지 5:2.5:2.5 비율에 근접한 영양이 안정적인 대사 활동과 생리 기능을 보조합니다.`;
    }

    this.container.innerHTML = `
      <!-- Daily Status Feedback -->
      <div class="nutrition-status-banner">
        <div class="banner-icon">
          <i data-lucide="sparkles"></i>
        </div>
        <div class="banner-text">
          <h4>${feedbackHeadline}</h4>
          <p>${feedbackDesc}</p>
        </div>
      </div>

      <!-- Quick Metrics Grid -->
      <div class="summary-cards-container">
        <div class="metric-card">
          <div class="metric-icon-box" style="background: var(--primary-light); color: var(--primary);">
            <i data-lucide="target"></i>
          </div>
          <div class="metric-details">
            <span class="metric-title">일일 권장 칼로리</span>
            <span class="metric-value">${nutritionTargets.calories} kcal</span>
          </div>
        </div>
        
        <div class="metric-card">
          <div class="metric-icon-box" style="background: rgba(255,180,100,0.15); color: var(--fat-color);">
            <i data-lucide="pie-chart"></i>
          </div>
          <div class="metric-details">
            <span class="metric-title">${dayLabels[currentDay]} 계획 칼로리</span>
            <span class="metric-value">${plannedCal} kcal</span>
          </div>
        </div>
        
        <div class="metric-card">
          <div class="metric-icon-box" style="background: rgba(100,200,255,0.15); color: var(--carb-color);">
            <i data-lucide="trending-up"></i>
          </div>
          <div class="metric-details">
            <span class="metric-title">칼로리 충족도</span>
            <span class="metric-value">${calPercentage}%</span>
          </div>
        </div>
      </div>

      <!-- Dashboard Primary Contents -->
      <div class="dashboard-grid">
        <!-- Left Side: Visual Charts -->
        <div class="glass-panel" style="display: flex; flex-direction: column; gap: 24px;">
          <div class="chart-header">
            <h3>일일 영양 분석 요약</h3>
            <span style="font-size: 13px; color: var(--text-muted);">* ${dayLabels[currentDay]} 기준 통계</span>
          </div>
          
          <div class="dashboard-charts">
            <div class="chart-panel-box">
              <canvas id="macroDoughnutChart"></canvas>
            </div>
            <div class="chart-panel-box">
              <canvas id="macroCompareChart"></canvas>
            </div>
          </div>
        </div>

        <!-- Right Side: Interaction Widgets (Water Tracker + Today's Meals) -->
        <div style="display: flex; flex-direction: column; gap: 32px;">
          
          <!-- Water Tracker -->
          <div class="glass-panel">
            <div class="water-tracker">
              <div class="water-stats">
                <h3 style="font-family: var(--font-title); font-size: 18px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                  <i data-lucide="droplet" style="color: var(--water-color);"></i> 수분 섭취 추적기
                </h3>
                <span class="water-amount" id="water-text">${waterGlasses * 250} ml</span>
              </div>
              <p style="font-size: 12px; color: var(--text-muted); margin-top: -12px;">일일 권장 수분 섭취량: 2,000ml (총 8잔)</p>
              
              <div class="water-cups-grid" id="water-grid">
                ${this.generateWaterGrid(waterGlasses)}
              </div>
            </div>
          </div>

          <!-- Today's Meals Quickview -->
          <div class="glass-panel today-meals-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <h3>${dayLabels[currentDay]} 식단</h3>
              <button class="icon-btn-text" id="dash-go-planner-btn">
                <span>플래너 편집</span> <i data-lucide="arrow-right"></i>
              </button>
            </div>
            
            <!-- Weekday quick switcher -->
            <div style="display: flex; gap: 6px; margin-bottom: 16px; border-bottom: 1px solid var(--border); padding-bottom: 12px; overflow-x: auto;">
              ${["mon", "tue", "wed", "thu", "fri", "sat", "sun"].map(day => `
                <button class="day-dot-btn ${day === currentDay ? "active" : ""}" data-day="${day}" 
                        style="flex: 1; padding: 6px 4px; font-size: 12px; border: none; border-radius: 8px; 
                               background: ${day === currentDay ? "var(--primary)" : "rgba(255,255,255,0.4)"}; 
                               color: ${day === currentDay ? "white" : "var(--text-muted)"}; 
                               font-weight: ${day === currentDay ? "600" : "500"}; cursor: pointer; transition: all 0.2s;">
                  ${day === "mon" ? "월" : day === "tue" ? "화" : day === "wed" ? "수" : day === "thu" ? "목" : day === "fri" ? "금" : day === "sat" ? "토" : "일"}
                </button>
              `).join("")}
            </div>

            <div class="today-meals-list">
              ${this.generateMealRow("breakfast", "아침", dayMeals?.breakfast)}
              ${this.generateMealRow("lunch", "점심", dayMeals?.lunch)}
              ${this.generateMealRow("dinner", "저녁", dayMeals?.dinner)}
            </div>
          </div>

        </div>
      </div>
    `;

    lucide.createIcons();
    this.initCharts(nutritionTargets, plannedCarb, plannedProtein, plannedFat);
    this.bindEvents();
  }

  // Generates html cells for water tracker
  generateWaterGrid(currentGlasses) {
    let cells = "";
    for (let i = 1; i <= 8; i++) {
      const isFilled = i <= currentGlasses;
      cells += `
        <div class="water-cup ${isFilled ? "filled" : ""}" data-cup="${i}">
          <i data-lucide="${isFilled ? "glass-water" : "droplet"}"></i>
        </div>
      `;
    }
    return cells;
  }

  // Generates quick view table row
  generateMealRow(type, label, meal) {
    if (!meal) {
      return `
        <div class="today-meal-row">
          <span class="today-meal-type">${label}</span>
          <span class="today-meal-name" style="color: var(--text-muted); font-style: italic;">식단 정보 없음</span>
          <span class="today-meal-cals">- kcal</span>
        </div>
      `;
    }
    return `
      <div class="today-meal-row" style="cursor: pointer;" data-meal-row="${meal.id}" data-meal-type="${type}">
        <span class="today-meal-type">${label}</span>
        <span class="today-meal-name">${meal.name}</span>
        <span class="today-meal-cals">${meal.calories} kcal</span>
      </div>
    `;
  }

  // Event bindings
  bindEvents() {
    // Water tracker click handler
    const cups = this.container.querySelectorAll(".water-cup[data-cup]");
    cups.forEach(cup => {
      cup.addEventListener("click", () => {
        const index = parseInt(cup.getAttribute("data-cup"), 10);
        // Toggle cup behavior
        if (store.state.waterGlasses === index) {
          store.setWater(index - 1);
        } else {
          store.setWater(index);
        }
      });
    });

    // Weekday Quick Switcher
    const dayBtns = this.container.querySelectorAll(".day-dot-btn[data-day]");
    dayBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const targetDay = btn.getAttribute("data-day");
        store.setCurrentDay(targetDay);
      });
    });

    // Link to Planner view
    document.getElementById("dash-go-planner-btn").addEventListener("click", () => {
      store.setActiveTab("planner");
    });

    // Clicking today's meal row opens detail modal (reusing logic or launching it)
    const mealRows = this.container.querySelectorAll(".today-meal-row[data-meal-row]");
    mealRows.forEach(row => {
      row.addEventListener("click", () => {
        const mealId = row.getAttribute("data-meal-row");
        const mealType = row.getAttribute("data-meal-type");
        const detailEvent = new CustomEvent("showRecipeDetail", { 
          detail: { recipeId: mealId, day: store.state.currentDay, type: mealType } 
        });
        window.dispatchEvent(detailEvent);
      });
    });
  }

  // Initialize Chart.js
  initCharts(targets, plannedCarb, plannedProtein, plannedFat) {
    this.destroy(); // Safely clean up old chart references

    // 1. Doughnut Chart: Planned Macro Ratio (Caloric weight)
    const carbCals = plannedCarb * 4;
    const proteinCals = plannedProtein * 4;
    const fatCals = plannedFat * 9;
    const totalMacroCals = carbCals + proteinCals + fatCals || 1; // Prevent NaN

    const ctxDoughnut = document.getElementById("macroDoughnutChart");
    if (ctxDoughnut) {
      window.myDoughnutChart = new Chart(ctxDoughnut, {
        type: "doughnut",
        data: {
          labels: ["탄수화물 (Carbs)", "단백질 (Protein)", "지방 (Fat)"],
          datasets: [{
            data: [
              Math.round((carbCals / totalMacroCals) * 100),
              Math.round((proteinCals / totalMacroCals) * 100),
              Math.round((fatCals / totalMacroCals) * 100)
            ],
            backgroundColor: ["#3ca1e6", "#ec7474", "#e8af37"],
            borderWidth: 2,
            borderColor: "white"
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                boxWidth: 12,
                font: { family: "Inter", size: 12 }
              }
            },
            title: {
              display: true,
              text: "오늘의 계획 영양 칼로리 비율 (%)",
              font: { family: "Outfit", size: 14, weight: "bold" }
            }
          },
          cutout: "60%"
        }
      });
    }

    // 2. Bar Chart: Recommended Targets vs Planned Intake (g)
    const ctxBar = document.getElementById("macroCompareChart");
    if (ctxBar) {
      window.myBarChart = new Chart(ctxBar, {
        type: "bar",
        data: {
          labels: ["탄수화물", "단백질", "지방"],
          datasets: [
            {
              label: "목표 섭취량 (g)",
              data: [targets.carbs, targets.protein, targets.fat],
              backgroundColor: "rgba(142, 170, 150, 0.4)",
              borderColor: "rgba(142, 170, 150, 0.8)",
              borderWidth: 1.5,
              borderRadius: 4
            },
            {
              label: "계획 섭취량 (g)",
              data: [plannedCarb, plannedProtein, plannedFat],
              backgroundColor: ["#3ca1e6", "#ec7474", "#e8af37"],
              borderRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                boxWidth: 12,
                font: { family: "Inter", size: 12 }
              }
            },
            title: {
              display: true,
              text: "권장 영양목표 vs 식단 계획 비교 (g)",
              font: { family: "Outfit", size: 14, weight: "bold" }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { font: { family: "Inter" } }
            },
            x: {
              ticks: { font: { family: "Inter", weight: "bold" } }
            }
          }
        }
      });
    }
  }
}
