/* -------------------------------------------------------------
 * NutriPlan Onboarding Component (onboarding.js)
 * Implements the step-by-step onboarding wizard.
 * ------------------------------------------------------------- */

window.OnboardingComponent = class OnboardingComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentStep = 1;
    this.totalSteps = 4;
    
    // Internal wizard state
    this.formData = {
      goal: "weight-loss",
      gender: "male",
      age: 28,
      height: 175,
      weight: 70,
      activity: "moderate",
      dietType: "balanced",
      allergies: [],
      name: "맛있는 하루"
    };
  }

  // Open the onboarding wizard
  open() {
    this.currentStep = 1;
    this.container.classList.remove("hidden");
    
    // If user profile already exists, pre-fill formData
    if (store.state.userProfile) {
      this.formData = { ...store.state.userProfile };
    }
    
    this.render();
  }

  // Close the onboarding wizard
  close() {
    this.container.classList.add("hidden");
  }

  // Update specific form fields
  updateField(key, value) {
    this.formData[key] = value;
  }

  // Toggle checklist values (allergies)
  toggleAllergy(allergy) {
    const idx = this.formData.allergies.indexOf(allergy);
    if (idx > -1) {
      this.formData.allergies.splice(idx, 1);
    } else {
      this.formData.allergies.push(allergy);
    }
  }

  // Advance to next step
  nextStep() {
    if (this.currentStep === 2) {
      // Validate step 2 inputs
      const age = parseInt(document.getElementById("ob-age").value, 10);
      const height = parseFloat(document.getElementById("ob-height").value);
      const weight = parseFloat(document.getElementById("ob-weight").value);
      const name = document.getElementById("ob-name").value.trim();

      if (!age || age < 1 || age > 120 || !height || height < 50 || height > 280 || !weight || weight < 10 || weight > 500) {
        alert("올바른 신체 데이터를 입력해 주세요.");
        return;
      }
      
      this.formData.age = age;
      this.formData.height = height;
      this.formData.weight = weight;
      this.formData.name = name || "사용자";
    }

    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
      this.render();
    } else {
      // Submit wizard
      store.saveProfile(this.formData);
      this.close();
    }
  }

  // Return to previous step
  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.render();
    }
  }

  render() {
    // Generate step indicators
    let dots = "";
    for (let i = 1; i <= this.totalSteps; i++) {
      dots += `<div class="step-dot ${i === this.currentStep ? "active" : ""}"></div>`;
    }

    // Render Wizard Layout
    this.container.innerHTML = `
      <div class="onboarding-card">
        <div class="step-indicator">
          ${dots}
        </div>
        
        <!-- Step 1: Health Goal Selection -->
        <div class="survey-step ${this.currentStep === 1 ? "active" : ""}">
          <h2>건강 목표를 선택해 주세요</h2>
          <p class="sub-desc">목표에 따라 최적의 칼로리와 영양 성분 배율이 결정됩니다.</p>
          <div class="options-vertical">
            <div class="option-box ${this.formData.goal === "weight-loss" ? "selected" : ""}" data-goal="weight-loss">
              <input type="radio" name="goal" value="weight-loss" ${this.formData.goal === "weight-loss" ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">체중 감량 (Weight Loss)</span>
                <span class="option-desc">체지방을 줄이고 가벼운 몸을 만들고 싶습니다 (-500 kcal Deficit)</span>
              </div>
            </div>
            <div class="option-box ${this.formData.goal === "maintain" ? "selected" : ""}" data-goal="maintain">
              <input type="radio" name="goal" value="maintain" ${this.formData.goal === "maintain" ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">체중 유지 (Maintain)</span>
                <span class="option-desc">현재 체중을 지키며 활력을 잃지 않는 건강한 균형 식단을 원합니다</span>
              </div>
            </div>
            <div class="option-box ${this.formData.goal === "muscle-gain" ? "selected" : ""}" data-goal="muscle-gain">
              <input type="radio" name="goal" value="muscle-gain" ${this.formData.goal === "muscle-gain" ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">근육 성장 및 벌크업 (Muscle Gain)</span>
                <span class="option-desc">충분한 영양 공급으로 근매스 향상을 이루고 싶습니다 (+300 kcal Surplus)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Physical Metrics -->
        <div class="survey-step ${this.currentStep === 2 ? "active" : ""}">
          <h2>신체 정보를 입력해 주세요</h2>
          <p class="sub-desc">이 소중한 정보를 통해 맞춤 일일 TDEE(대사량)를 산정합니다.</p>
          
          <div class="form-group" style="margin-bottom: 8px;">
            <label>닉네임 / 성함</label>
            <input type="text" id="ob-name" class="input-text" value="${this.formData.name}" placeholder="홍길동">
          </div>

          <div class="input-row">
            <div class="form-group">
              <label>성별</label>
              <select id="ob-gender" class="input-select">
                <option value="male" ${this.formData.gender === "male" ? "selected" : ""}>남성</option>
                <option value="female" ${this.formData.gender === "female" ? "selected" : ""}>여성</option>
              </select>
            </div>
            <div class="form-group">
              <label>나이 (세)</label>
              <input type="number" id="ob-age" class="input-text" value="${this.formData.age}" min="1" max="120">
            </div>
          </div>

          <div class="input-row">
            <div class="form-group">
              <label>신장 (cm)</label>
              <input type="number" id="ob-height" class="input-text" value="${this.formData.height}" min="50" max="280">
            </div>
            <div class="form-group">
              <label>현재 체중 (kg)</label>
              <input type="number" id="ob-weight" class="input-text" value="${this.formData.weight}" min="10" max="500">
            </div>
          </div>

          <div class="form-group">
            <label>평소 활동량 수준</label>
            <select id="ob-activity" class="input-select">
              <option value="sedentary" ${this.formData.activity === "sedentary" ? "selected" : ""}>앉아서 일하는 습관 (운동 없음)</option>
              <option value="light" ${this.formData.activity === "light" ? "selected" : ""}>가벼운 활동 (주 1~3일 가벼운 운동)</option>
              <option value="moderate" ${this.formData.activity === "moderate" ? "selected" : ""}>활동적 수준 (주 3~5일 보통 운동)</option>
              <option value="active" ${this.formData.activity === "active" ? "selected" : ""}>매우 활동적 (주 6~7일 고강도 운동)</option>
              <option value="very-active" ${this.formData.activity === "very-active" ? "selected" : ""}>선수급/격렬한 운동 및 육체 노동</option>
            </select>
          </div>
        </div>

        <!-- Step 3: Diet Preference -->
        <div class="survey-step ${this.currentStep === 3 ? "active" : ""}">
          <h2>원하시는 식사 스타일을 결정하세요</h2>
          <p class="sub-desc">특정 건강 스타일이나 취향에 기반한 자동 생성에 도움이 됩니다.</p>
          
          <div class="options-vertical">
            <div class="option-box ${this.formData.dietType === "balanced" ? "selected" : ""}" data-diet="balanced">
              <input type="radio" name="dietType" value="balanced" ${this.formData.dietType === "balanced" ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">일반 건강식 (Balanced)</span>
                <span class="option-desc">탄수화물, 단백질, 지방을 조화롭게 배분한 기본 식단</span>
              </div>
            </div>
            <div class="option-box ${this.formData.dietType === "low-carb" ? "selected" : ""}" data-diet="low-carb">
              <input type="radio" name="dietType" value="low-carb" ${this.formData.dietType === "low-carb" ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">저탄수화물 및 키토식 (Low Carb)</span>
                <span class="option-desc">지방 소모를 유도하는 건강한 단백질/지방 중심 식단</span>
              </div>
            </div>
            <div class="option-box ${this.formData.dietType === "high-protein" ? "selected" : ""}" data-diet="high-protein">
              <input type="radio" name="dietType" value="high-protein" ${this.formData.dietType === "high-protein" ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">고단백 중심식 (High Protein)</span>
                <span class="option-desc">닭가슴살, 육류, 콩류 중심의 근성장 및 벌크업 극대화 식단</span>
              </div>
            </div>
            <div class="option-box ${this.formData.dietType === "vegetarian" ? "selected" : ""}" data-diet="vegetarian">
              <input type="radio" name="dietType" value="vegetarian" ${this.formData.dietType === "vegetarian" ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">락토 오보 채식 (Vegetarian)</span>
                <span class="option-desc">육류와 생선을 배제하고 계란, 유제품, 식물성 재료 중심 식단</span>
              </div>
            </div>
            <div class="option-box ${this.formData.dietType === "vegan" ? "selected" : ""}" data-diet="vegan">
              <input type="radio" name="dietType" value="vegan" ${this.formData.dietType === "vegan" ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">순수 비건식 (Vegan)</span>
                <span class="option-desc">유제품, 계란 등 동물성 추출물을 일절 배제한 100% 식물성 식단</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 4: Allergens / Exclusions -->
        <div class="survey-step ${this.currentStep === 4 ? "active" : ""}">
          <h2>알러지 또는 피해야 할 재료가 있습니까?</h2>
          <p class="sub-desc">아래의 재료가 들어간 식단과 레시피는 주간 추천에서 철저히 배제됩니다.</p>
          
          <div class="options-grid-2col">
            <div class="option-box ${this.formData.allergies.includes("gluten") ? "selected" : ""}" data-allergy="gluten">
              <input type="checkbox" name="allergies" value="gluten" ${this.formData.allergies.includes("gluten") ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">밀가루 (Gluten)</span>
              </div>
            </div>
            <div class="option-box ${this.formData.allergies.includes("dairy") ? "selected" : ""}" data-allergy="dairy">
              <input type="checkbox" name="allergies" value="dairy" ${this.formData.allergies.includes("dairy") ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">유제품 (Dairy)</span>
              </div>
            </div>
            <div class="option-box ${this.formData.allergies.includes("nuts") ? "selected" : ""}" data-allergy="nuts">
              <input type="checkbox" name="allergies" value="nuts" ${this.formData.allergies.includes("nuts") ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">견과류 (Nuts)</span>
              </div>
            </div>
            <div class="option-box ${this.formData.allergies.includes("seafood") ? "selected" : ""}" data-allergy="seafood">
              <input type="checkbox" name="allergies" value="seafood" ${this.formData.allergies.includes("seafood") ? "checked" : ""}>
              <div class="option-label-wrapper">
                <span class="option-title">해산물 (Seafood)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Navigation Buttons -->
        <div class="step-actions">
          <button class="btn-secondary" id="ob-prev" style="visibility: ${this.currentStep === 1 ? "hidden" : "visible"}">이전</button>
          <button class="btn-primary" id="ob-next">${this.currentStep === this.totalSteps ? "맞춤 식단 생성하기" : "다음 단계"}</button>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    // Step 1: Goal click handler
    if (this.currentStep === 1) {
      const boxes = this.container.querySelectorAll(".option-box[data-goal]");
      boxes.forEach(box => {
        box.addEventListener("click", () => {
          const val = box.getAttribute("data-goal");
          this.updateField("goal", val);
          this.render(); // Redraw selection status
        });
      });
    }

    // Step 2: Form changes
    if (this.currentStep === 2) {
      document.getElementById("ob-gender").addEventListener("change", (e) => {
        this.updateField("gender", e.target.value);
      });
      document.getElementById("ob-activity").addEventListener("change", (e) => {
        this.updateField("activity", e.target.value);
      });
    }

    // Step 3: Diet Preference click handler
    if (this.currentStep === 3) {
      const boxes = this.container.querySelectorAll(".option-box[data-diet]");
      boxes.forEach(box => {
        box.addEventListener("click", () => {
          const val = box.getAttribute("data-diet");
          this.updateField("dietType", val);
          this.render();
        });
      });
    }

    // Step 4: Allergy click handler
    if (this.currentStep === 4) {
      const boxes = this.container.querySelectorAll(".option-box[data-allergy]");
      boxes.forEach(box => {
        box.addEventListener("click", () => {
          const val = box.getAttribute("data-allergy");
          this.toggleAllergy(val);
          this.render();
        });
      });
    }

    // Navigation buttons
    document.getElementById("ob-prev").addEventListener("click", () => this.prevStep());
    document.getElementById("ob-next").addEventListener("click", () => this.nextStep());
  }
}
