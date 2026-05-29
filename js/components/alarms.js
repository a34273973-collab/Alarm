/* -------------------------------------------------------------
 * NutriPlan Alarms & Cooking Timer Component (alarms.js)
 * Implements meal alarms, water reminder settings, and a 
 * premium kitchen timer with Web Audio API chime.
 * ------------------------------------------------------------- */

// Synthesize pure chime sounds on-the-fly without needing audio files
window.AlarmSound = class AlarmSound {
  static playChime() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      // E5 Note (Chime 1)
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, audioCtx.currentTime); // E5
      gain1.gain.setValueAtTime(0.25, audioCtx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);
      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);

      // A5 Note (Chime 2, delayed 150ms)
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880.00, audioCtx.currentTime + 0.15); // A5
      gain2.gain.setValueAtTime(0, audioCtx.currentTime);
      gain2.gain.setValueAtTime(0.25, audioCtx.currentTime + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);

      osc1.start(audioCtx.currentTime);
      osc1.stop(audioCtx.currentTime + 1.2);

      osc2.start(audioCtx.currentTime + 0.15);
      osc2.stop(audioCtx.currentTime + 1.5);
    } catch (e) {
      console.warn("Web Audio API not allowed or supported yet:", e);
    }
  }
};

window.AlarmsComponent = class AlarmsComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.timerInterval = null;
  }

  // Clear running local loops when leaving
  destroy() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  render() {
    const { userProfile, mealPlan, alarmSettings, activeTimer } = store.state;

    if (!userProfile) {
      this.container.innerHTML = `
        <div class="glass-panel text-center" style="padding: 60px 40px; text-align: center;">
          <h3 style="margin-bottom: 12px; font-family: var(--font-title); font-size: 22px;">식단 계획 데이터가 없습니다</h3>
          <p style="color: var(--text-muted); margin-bottom: 24px;">알람 기능을 사용하려면 먼저 영양 설정을 진행해 주세요.</p>
          <button class="btn-primary" id="alarms-onboarding-btn">영양 설정 시작하기</button>
        </div>
      `;
      document.getElementById("alarms-onboarding-btn").addEventListener("click", () => {
        const tabEvent = new CustomEvent("changeTab", { detail: "onboarding-reopen" });
        window.dispatchEvent(tabEvent);
      });
      return;
    }

    // Determine current day's meals to show in alarms desc
    const daysKor = { mon: "월", tue: "화", wed: "수", thu: "목", fri: "금", sat: "토", sun: "일" };
    const todayEnglish = this.getTodayEnglish();
    const todayPlan = mealPlan ? mealPlan[todayEnglish] : null;

    const breakfastName = todayPlan?.breakfast?.name || "지정된 식단 없음";
    const lunchName = todayPlan?.lunch?.name || "지정된 식단 없음";
    const dinnerName = todayPlan?.dinner?.name || "지정된 식단 없음";

    // Format remaining time for kitchen timer display
    const minutes = Math.floor(activeTimer.timeLeft / 60);
    const seconds = activeTimer.timeLeft % 60;
    const timeString = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    // Notification Permission Status Text & Actions
    let notificationBtnHTML = "";
    if (!("Notification" in window)) {
      notificationBtnHTML = `<span style="font-size: 13px; color: var(--protein-color); font-weight: 500;">알림 미지원 브라우저</span>`;
    } else if (Notification.permission === "granted") {
      notificationBtnHTML = `<span style="font-size: 13px; color: var(--primary); font-weight: 600; display: inline-flex; align-items: center; gap: 4px;"><i data-lucide="check-circle-2" style="width: 16px; height: 16px;"></i> 데스크톱 알림 활성화됨</span>`;
    } else if (Notification.permission === "denied") {
      notificationBtnHTML = `<span style="font-size: 13px; color: var(--protein-color); font-weight: 500;">알림 권한 차단됨 (설정 변경 필요)</span>`;
    } else {
      notificationBtnHTML = `
        <button id="enable-notifications-btn" class="btn-secondary" style="padding: 6px 12px; font-size: 13px; border-radius: var(--radius-sm);">
          데스크톱 알림 권한 허용
        </button>
      `;
    }

    this.container.innerHTML = `
      <div class="alarms-layout">
        
        <!-- Left Side: Alarms List -->
        <div style="display: flex; flex-direction: column; gap: 24px;">
          
          <!-- System Notifications Settings Panel -->
          <div class="glass-panel" style="display: flex; justify-content: space-between; align-items: center; padding: 20px 24px;">
            <div>
              <h4 style="font-weight: 600; font-size: 15px; color: var(--text-dark);">시스템 데스크톱 알림</h4>
              <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Windows 알림 센터와 연동되어 백그라운드 팝업이 전송됩니다.</p>
            </div>
            <div style="display: flex; align-items: center; gap: 16px;">
              ${notificationBtnHTML}
            </div>
          </div>

          <!-- Meals & Water Reminders List -->
          <div class="glass-panel">
            <h3 class="alarm-section-title">
              <i data-lucide="bell" style="color: var(--primary);"></i> 식단 및 수분 섭취 알람
            </h3>
            
            <div class="alarm-list">
              <!-- Breakfast Alarm Card -->
              <div class="alarm-card-item">
                <div class="alarm-info-box">
                  <div class="alarm-icon-wrapper" style="background: rgba(100, 200, 255, 0.15); color: var(--carb-color);">
                    <i data-lucide="coffee"></i>
                  </div>
                  <div class="alarm-meta-info">
                    <span class="alarm-name">아침 식단 알람</span>
                    <span class="alarm-desc">오늘의 메뉴: <strong>${breakfastName}</strong></span>
                  </div>
                </div>
                <div class="alarm-control-box">
                  <input type="time" class="alarm-time-input" data-alarm-type="breakfast" value="${alarmSettings.meals.breakfast.time}">
                  <label class="switch-control">
                    <input type="checkbox" data-alarm-toggle="breakfast" ${alarmSettings.meals.breakfast.enabled ? "checked" : ""}>
                    <span class="slider-switch"></span>
                  </label>
                </div>
              </div>

              <!-- Lunch Alarm Card -->
              <div class="alarm-card-item">
                <div class="alarm-info-box">
                  <div class="alarm-icon-wrapper" style="background: rgba(255, 180, 100, 0.15); color: var(--fat-color);">
                    <i data-lucide="sun"></i>
                  </div>
                  <div class="alarm-meta-info">
                    <span class="alarm-name">점심 식단 알람</span>
                    <span class="alarm-desc">오늘의 메뉴: <strong>${lunchName}</strong></span>
                  </div>
                </div>
                <div class="alarm-control-box">
                  <input type="time" class="alarm-time-input" data-alarm-type="lunch" value="${alarmSettings.meals.lunch.time}">
                  <label class="switch-control">
                    <input type="checkbox" data-alarm-toggle="lunch" ${alarmSettings.meals.lunch.enabled ? "checked" : ""}>
                    <span class="slider-switch"></span>
                  </label>
                </div>
              </div>

              <!-- Dinner Alarm Card -->
              <div class="alarm-card-item">
                <div class="alarm-info-box">
                  <div class="alarm-icon-wrapper" style="background: rgba(236, 116, 116, 0.15); color: var(--protein-color);">
                    <i data-lucide="moon"></i>
                  </div>
                  <div class="alarm-meta-info">
                    <span class="alarm-name">저녁 식단 알람</span>
                    <span class="alarm-desc">오늘의 메뉴: <strong>${dinnerName}</strong></span>
                  </div>
                </div>
                <div class="alarm-control-box">
                  <input type="time" class="alarm-time-input" data-alarm-type="dinner" value="${alarmSettings.meals.dinner.time}">
                  <label class="switch-control">
                    <input type="checkbox" data-alarm-toggle="dinner" ${alarmSettings.meals.dinner.enabled ? "checked" : ""}>
                    <span class="slider-switch"></span>
                  </label>
                </div>
              </div>

              <!-- Water Hydration Alarm Card -->
              <div class="alarm-card-item">
                <div class="alarm-info-box">
                  <div class="alarm-icon-wrapper" style="background: rgba(43, 153, 226, 0.15); color: var(--water-color);">
                    <i data-lucide="droplet"></i>
                  </div>
                  <div class="alarm-meta-info">
                    <span class="alarm-name">수분 섭취 권장 알림</span>
                    <span class="alarm-desc">주기적으로 물 마실 시간을 리마인드합니다.</span>
                  </div>
                </div>
                <div class="alarm-control-box">
                  <select class="input-select" id="water-alarm-interval" style="padding: 6px 10px; width: 100px; font-size: 13px; font-weight: 500;" ${!alarmSettings.water.enabled ? "disabled" : ""}>
                    <option value="1" ${alarmSettings.water.intervalHours == 1 ? "selected" : ""}>1시간</option>
                    <option value="2" ${alarmSettings.water.intervalHours == 2 ? "selected" : ""}>2시간</option>
                    <option value="3" ${alarmSettings.water.intervalHours == 3 ? "selected" : ""}>3시간</option>
                  </select>
                  <label class="switch-control">
                    <input type="checkbox" id="water-alarm-toggle" ${alarmSettings.water.enabled ? "checked" : ""}>
                    <span class="slider-switch"></span>
                  </label>
                </div>
              </div>
            </div>
            
            <!-- Sound Test Action -->
            <div style="margin-top: 24px; border-top: 1px dashed var(--border); padding-top: 18px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 13px; color: var(--text-muted);">알람 볼륨 및 오디오 출력이 정상 동작하는지 들려줍니다.</span>
              <button id="sound-test-btn" class="icon-btn-text" style="color: var(--primary); font-weight: 600;">
                <i data-lucide="volume-2"></i> <span>알람 벨소리 테스트</span>
              </button>
            </div>

          </div>
        </div>

        <!-- Right Side: Kitchen Timer -->
        <div class="glass-panel timer-widget">
          <h3 class="alarm-section-title" style="margin-bottom: 24px; align-self: flex-start; width: 100%;">
            <i data-lucide="timer" style="color: var(--primary);"></i> 요리용 키친 타이머
          </h3>

          <!-- Visual Display Circle -->
          <div class="timer-display-circle ${activeTimer.running ? "running" : ""}">
            <span class="timer-digital-clock" id="timer-clock">${timeString}</span>
            <span class="timer-preset-label" id="timer-preset-title">${activeTimer.preset || "사용자 지정"}</span>
          </div>

          <!-- Custom Time Inputs (Visible only when timer is stopped) -->
          <div class="timer-custom-inputs" id="timer-inputs-wrapper" style="display: ${activeTimer.running ? "none" : "flex"};">
            <input type="number" id="timer-input-min" class="timer-input-num" min="0" max="99" value="${minutes}" placeholder="00">
            <span style="font-weight: 700; color: var(--text-muted);">분</span>
            <input type="number" id="timer-input-sec" class="timer-input-num" min="0" max="59" value="${seconds}" placeholder="00">
            <span style="font-weight: 700; color: var(--text-muted);">초</span>
          </div>

          <!-- Timer Actions Grid -->
          <div class="timer-btn-grid">
            <button id="timer-start-btn" class="btn-primary" style="display: flex; align-items: center; justify-content: center; gap: 8px;">
              <i data-lucide="${activeTimer.running ? "pause" : "play"}"></i>
              <span>${activeTimer.running ? "일시 정지" : "타이머 시작"}</span>
            </button>
            <button id="timer-reset-btn" class="btn-secondary" style="display: flex; align-items: center; justify-content: center; gap: 8px;">
              <i data-lucide="rotate-ccw"></i>
              <span>재설정</span>
            </button>
          </div>

          <!-- Presets Section -->
          <div class="timer-presets">
            <h4>요리 시간 프리셋</h4>
            <div class="preset-chips-container">
              <button class="preset-chip ${activeTimer.preset === '반숙 계란' ? 'active' : ''}" data-minutes="6" data-name="반숙 계란">
                🍳 반숙 계란 (6분)
              </button>
              <button class="preset-chip ${activeTimer.preset === '채소 데치기' ? 'active' : ''}" data-minutes="5" data-name="채소 데치기">
                🥦 채소 데치기 (5분)
              </button>
              <button class="preset-chip ${activeTimer.preset === '닭가슴살 요리' ? 'active' : ''}" data-minutes="20" data-name="닭가슴살 요리">
                🍗 닭가슴살 요리 (20분)
              </button>
              <button class="preset-chip ${activeTimer.preset === '현미밥 취사' ? 'active' : ''}" data-minutes="15" data-name="현미밥 취사">
                🍚 현미밥 취사 (15분)
              </button>
              <button class="preset-chip ${activeTimer.preset === '물 끓이기' ? 'active' : ''}" data-minutes="3" data-name="물 끓이기">
                🥛 물 끓이기 (3분)
              </button>
            </div>
          </div>

        </div>

      </div>
    `;

    lucide.createIcons();
    this.bindEvents();

    // Start a local sync check for UI text updating (if running)
    this.destroy();
    if (activeTimer.running) {
      this.timerInterval = setInterval(() => this.updateUiTimerText(), 1000);
    }
  }

  // Update UI clock text dynamically every second without re-rendering everything
  updateUiTimerText() {
    const { activeTimer } = store.state;
    if (!activeTimer.running) {
      this.destroy();
      return;
    }
    const minutes = Math.floor(activeTimer.timeLeft / 60);
    const seconds = activeTimer.timeLeft % 60;
    const timeString = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    const clockEl = document.getElementById("timer-clock");
    if (clockEl) {
      clockEl.textContent = timeString;
    }
  }

  // Bind interaction event listeners
  bindEvents() {
    // 1. Enable Desktop Notifications
    const enableNotifBtn = document.getElementById("enable-notifications-btn");
    if (enableNotifBtn) {
      enableNotifBtn.addEventListener("click", () => {
        if ("Notification" in window) {
          Notification.requestPermission().then(permission => {
            store.updateAlarmSettings({ notificationsEnabled: permission === "granted" });
            this.render(); // Redraw panel to show success badge
          });
        }
      });
    }

    // 2. Alarm Time Inputs Change
    const timeInputs = this.container.querySelectorAll(".alarm-time-input");
    timeInputs.forEach(input => {
      input.addEventListener("change", () => {
        const type = input.getAttribute("data-alarm-type");
        const newTime = input.value;
        
        const mealsSettings = { ...store.state.alarmSettings.meals };
        if (mealsSettings[type]) {
          mealsSettings[type].time = newTime;
          store.updateAlarmSettings({ meals: mealsSettings });
        }
      });
    });

    // 3. Alarm Checkbox Toggles
    const toggles = this.container.querySelectorAll("[data-alarm-toggle]");
    toggles.forEach(toggle => {
      toggle.addEventListener("change", () => {
        const type = toggle.getAttribute("data-alarm-toggle");
        const enabled = toggle.checked;

        const mealsSettings = { ...store.state.alarmSettings.meals };
        if (mealsSettings[type]) {
          mealsSettings[type].enabled = enabled;
          store.updateAlarmSettings({ meals: mealsSettings });
        }
      });
    });

    // 4. Water Alarm Settings
    const waterToggle = document.getElementById("water-alarm-toggle");
    if (waterToggle) {
      waterToggle.addEventListener("change", () => {
        const enabled = waterToggle.checked;
        const select = document.getElementById("water-alarm-interval");
        if (select) {
          select.disabled = !enabled;
        }
        
        const waterSettings = { ...store.state.alarmSettings.water, enabled };
        store.updateAlarmSettings({ water: waterSettings });
      });
    }

    const waterInterval = document.getElementById("water-alarm-interval");
    if (waterInterval) {
      waterInterval.addEventListener("change", () => {
        const intervalHours = parseInt(waterInterval.value, 10);
        const waterSettings = { ...store.state.alarmSettings.water, intervalHours };
        store.updateAlarmSettings({ water: waterSettings });
      });
    }

    // 5. Play Sound Test
    const soundBtn = document.getElementById("sound-test-btn");
    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        AlarmSound.playChime();
      });
    }

    // 6. Timer Start / Pause
    const startBtn = document.getElementById("timer-start-btn");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        const { activeTimer } = store.state;
        if (activeTimer.running) {
          // Pause Timer
          store.updateTimer({ running: false });
          this.render();
        } else {
          // Start Timer (Calculate timeLeft from inputs if not set)
          let timeLeft = activeTimer.timeLeft;
          let duration = activeTimer.duration;
          
          if (timeLeft <= 0) {
            const minEl = document.getElementById("timer-input-min");
            const secEl = document.getElementById("timer-input-sec");
            const m = parseInt(minEl?.value, 10) || 0;
            const s = parseInt(secEl?.value, 10) || 0;
            timeLeft = m * 60 + s;
            duration = timeLeft;
          }

          if (timeLeft <= 0) {
            alert("타이머 시간을 설정해 주세요.");
            return;
          }

          store.updateTimer({ duration, timeLeft, running: true });
          this.render();
        }
      });
    }

    // 7. Timer Reset
    const resetBtn = document.getElementById("timer-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        store.updateTimer({
          duration: 0,
          timeLeft: 0,
          running: false,
          preset: null
        });
        this.render();
      });
    }

    // 8. Custom Timer Inputs Manual Typing
    const minInput = document.getElementById("timer-input-min");
    const secInput = document.getElementById("timer-input-sec");
    const handleManualTimer = () => {
      const m = parseInt(minInput?.value, 10) || 0;
      const s = parseInt(secInput?.value, 10) || 0;
      const timeLeft = m * 60 + s;
      store.updateTimer({
        duration: timeLeft,
        timeLeft: timeLeft,
        preset: "사용자 지정"
      });
    };
    
    if (minInput) minInput.addEventListener("input", handleManualTimer);
    if (secInput) secInput.addEventListener("input", handleManualTimer);

    // 9. Presets Click
    const presets = this.container.querySelectorAll(".preset-chip[data-minutes]");
    presets.forEach(chip => {
      chip.addEventListener("click", () => {
        const minutes = parseInt(chip.getAttribute("data-minutes"), 10);
        const name = chip.getAttribute("data-name");
        
        store.updateTimer({
          duration: minutes * 60,
          timeLeft: minutes * 60,
          running: false,
          preset: name
        });
        this.render();
      });
    });
  }

  // Helpers to fetch current day mapping
  getTodayEnglish() {
    const dayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday, etc.
    const mapping = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    return mapping[dayIndex];
  }
};
