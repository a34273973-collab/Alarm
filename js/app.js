/* -------------------------------------------------------------
 * NutriPlan Main Application Controller (app.js)
 * Coordinates tabs, binds global UI actions, listens to
 * StateStore updates and triggers component redraws.
 * ------------------------------------------------------------- */

class App {
  constructor() {
    this.appContainer = document.getElementById("app-container");
    
    // Instantiate sub-components
    this.onboarding = new OnboardingComponent("onboarding-container");
    this.dashboard = new DashboardComponent("view-content");
    this.planner = new PlannerComponent("view-content");
    this.grocery = new GroceryComponent("view-content");
    this.alarms = new AlarmsComponent("view-content");

    // Map tabs to rendering managers
    this.views = {
      dashboard: this.dashboard,
      planner: this.planner,
      grocery: this.grocery,
      alarms: this.alarms
    };

    this.lastCheckedMinute = null;
    this.triggeredToday = {};
  }

  // Launch application
  init() {
    // Subscribe to state changes for automatic UI updates
    store.subscribe((state) => this.handleStateChange(state));

    // Bind sidebar navigation and top buttons
    this.bindNavigation();
    
    // Bind global custom events (for cross-component tabs/modals)
    this.bindGlobalEvents();

    // Check if onboarding needs to be launched immediately
    if (!store.state.userProfile) {
      this.appContainer.classList.add("hidden");
      this.onboarding.open();
    } else {
      this.appContainer.classList.remove("hidden");
      this.renderCurrentView();
    }

    // Start background alarm scheduler
    this.startScheduler();

    lucide.createIcons();
  }

  // Reacts to state store mutations
  handleStateChange(state) {
    // Update top header and sidebar avatar card
    this.updateGlobalHeader(state);

    if (!state.userProfile) {
      // Profile cleared -> hide layout and show onboarding modal
      this.appContainer.classList.add("hidden");
      this.onboarding.open();
    } else {
      // Ensure app container layout is visible
      this.appContainer.classList.remove("hidden");
      this.renderCurrentView();
    }
  }

  // Update navbar/avatar details
  updateGlobalHeader(state) {
    const nameEl = document.getElementById("profile-name");
    const goalEl = document.getElementById("profile-goal");
    const avatarEl = document.getElementById("avatar-icon");
    const targetCalEl = document.getElementById("header-cal");

    if (state.userProfile) {
      nameEl.textContent = state.userProfile.name || "사용자";
      
      const goalsLabels = {
        "weight-loss": "체중 감량 📉",
        "muscle-gain": "근육 성장 💪",
        "maintain": "체중 유지 ⚖️"
      };
      goalEl.textContent = goalsLabels[state.userProfile.goal] || "목표 설정 완료";
      
      const avatars = {
        "weight-loss": "🥗",
        "muscle-gain": "🍗",
        "maintain": "🥑"
      };
      avatarEl.textContent = avatars[state.userProfile.goal] || "🔥";
    } else {
      nameEl.textContent = "사용자";
      goalEl.textContent = "목표 설정 필요";
      avatarEl.textContent = "🔥";
    }

    if (state.nutritionTargets) {
      targetCalEl.textContent = state.nutritionTargets.calories.toLocaleString();
    } else {
      targetCalEl.textContent = "0";
    }
  }

  // Render currently active view based on tab state
  renderCurrentView() {
    const activeTab = store.state.activeTab;
    const viewTitle = document.getElementById("view-title");
    
    // Sidebar highlight sync
    const navItems = document.querySelectorAll(".sidebar-nav .nav-item[data-tab]");
    navItems.forEach(item => {
      const tab = item.getAttribute("data-tab");
      if (tab === activeTab) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Custom titles
    const titles = {
      dashboard: "대시보드",
      planner: "주간 식단 플래너",
      grocery: "쇼핑 리스트 & 냉장고 재고",
      alarms: "알림 & 요리용 키친 타이머"
    };
    
    if (viewTitle) {
      viewTitle.textContent = titles[activeTab] || "대시보드";
    }

    // Call render on current active component
    const viewComponent = this.views[activeTab];
    if (viewComponent) {
      // If rendering different view, ensure chart instances are cleaned up
      if (activeTab !== "dashboard") {
        this.dashboard.destroy();
      }
      viewComponent.render();
    }
  }

  // Binds sidebar link actions
  bindNavigation() {
    const navButtons = document.querySelectorAll(".sidebar-nav .nav-item");
    navButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        
        if (tab === "onboarding-reopen") {
          // Open onboarding directly over dashboard
          this.onboarding.open();
        } else if (tab) {
          store.setActiveTab(tab);
        }
      });
    });

    // Reset data button
    const resetBtn = document.getElementById("reset-data-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (confirm("모든 프로필 설정, 주간 식단표 및 장바구니 데이터를 초기화하시겠습니까?")) {
          // Clean charts first
          this.dashboard.destroy();
          store.reset();
        }
      });
    }
  }

  // Bind custom cross-component events
  bindGlobalEvents() {
    // Tab switching event
    window.addEventListener("changeTab", (e) => {
      const tab = e.detail;
      if (tab === "onboarding-reopen") {
        this.onboarding.open();
      } else {
        store.setActiveTab(tab);
      }
    });

    // Show recipe modal detail trigger
    window.addEventListener("showRecipeDetail", (e) => {
      const { recipeId } = e.detail;
      this.planner.showRecipeModal(recipeId);
    });
  }

  // Start background scheduler interval
  startScheduler() {
    // Bind in-app dismiss event
    const dismissBtn = document.getElementById("alarm-ring-dismiss-btn");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        const overlay = document.getElementById("alarm-ringing-overlay");
        if (overlay) {
          overlay.classList.add("hidden");
        }
      });
    }

    setInterval(() => {
      this.checkTimer();
      this.checkAlarms();
    }, 1000);
  }

  // Handle countdown kitchen timer
  checkTimer() {
    const { activeTimer } = store.state;
    if (!activeTimer || !activeTimer.running) return;

    const timeLeft = activeTimer.timeLeft - 1;
    if (timeLeft <= 0) {
      // Timer finished!
      store.updateTimer({ running: false, timeLeft: 0 });
      this.triggerAlarm("키친 타이머 종료", `설정하신 '${activeTimer.preset || "사용자 지정"}' 타이머가 종료되었습니다!`);
      
      // Update view if alarms tab is open
      if (store.state.activeTab === "alarms") {
        this.alarms.render();
      }
    } else {
      // Just update timeLeft silently
      store.state.activeTimer.timeLeft = timeLeft;
      localStorage.setItem("nutriplan_activetimer", JSON.stringify(store.state.activeTimer));
      
      // If we are looking at the alarms tab, update clock display dynamically
      if (store.state.activeTab === "alarms") {
        this.alarms.updateUiTimerText();
      }
    }
  }

  // Check meal and water alarms
  checkAlarms() {
    const { alarmSettings, userProfile, mealPlan } = store.state;
    if (!userProfile || !alarmSettings) return;

    const now = new Date();
    const currentHourMin = now.toTimeString().substring(0, 5); // "HH:MM"
    const todayStr = now.toDateString(); // E.g., "Fri May 29 2026"

    // Prevent multiple triggers in the same minute
    if (currentHourMin === this.lastCheckedMinute) return;
    this.lastCheckedMinute = currentHourMin;

    const todayEnglish = this.alarms.getTodayEnglish();
    const todayPlan = mealPlan ? mealPlan[todayEnglish] : null;

    // 1. Check Meal Alarms
    const mealTypes = [
      { id: "breakfast", label: "아침 식사", menu: todayPlan?.breakfast?.name },
      { id: "lunch", label: "점심 식사", menu: todayPlan?.lunch?.name },
      { id: "dinner", label: "저녁 식사", menu: todayPlan?.dinner?.name }
    ];

    mealTypes.forEach(meal => {
      const config = alarmSettings.meals[meal.id];
      const triggerKey = `${todayStr}-${meal.id}`;
      
      if (config && config.enabled && config.time === currentHourMin) {
        if (!this.triggeredToday[triggerKey]) {
          this.triggeredToday[triggerKey] = true;
          const menuName = meal.menu || "지정된 식단 없음";
          this.triggerAlarm(`${meal.label} 알람`, `오늘의 메뉴: ${menuName}`);
        }
      }
    });

    // 2. Check Water Hydration Alarms
    const water = alarmSettings.water;
    if (water && water.enabled) {
      const currentHour = now.getHours();
      const currentMin = now.getMinutes();

      // Trigger reminder at 00 minute of matching interval hours
      const startHour = parseInt(water.startTime.split(":")[0], 10) || 9;
      const endHour = parseInt(water.endTime.split(":")[0], 10) || 21;

      if (currentMin === 0 && currentHour >= startHour && currentHour <= endHour) {
        if ((currentHour - startHour) % water.intervalHours === 0) {
          const triggerKey = `${todayStr}-water-${currentHour}`;
          if (!this.triggeredToday[triggerKey]) {
            this.triggeredToday[triggerKey] = true;
            this.triggerAlarm("수분 섭취 리마인더", "건강을 위해 물 한 잔을 시원하게 드셔보세요!");
          }
        }
      }
    }
  }

  // Trigger sound, overlay, and desktop notification
  triggerAlarm(title, message) {
    // 1. Play synthesis chime
    AlarmSound.playChime();

    // 2. Show in-app overlay
    const overlay = document.getElementById("alarm-ringing-overlay");
    const overlayTitle = document.getElementById("alarm-ring-title");
    const overlayMsg = document.getElementById("alarm-ring-message");

    if (overlay && overlayTitle && overlayMsg) {
      overlayTitle.textContent = title;
      overlayMsg.textContent = message;
      overlay.classList.remove("hidden");
    }

    // 3. Show System Notification (if permission granted and notifications enabled)
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(title, {
          body: message
        });
      } catch (e) {
        console.error("Desktop notification failed to display:", e);
      }
    }
  }
}

// Instantiate and start app on page load
document.addEventListener("DOMContentLoaded", () => {
  const app = new App();
  app.init();
});
