/* -------------------------------------------------------------
 * NutriPlan Mock Recipes Database (recipes.js)
 * About 50 diverse high-quality recipes with detailed macros
 * and ingredient categorization.
 * ------------------------------------------------------------- */

window.RECIPES = [
  // BREAKFASTS
  {
    id: "b1",
    name: "아보카도 수란 토스트",
    calories: 390,
    carbs: 30,
    protein: 16,
    fat: 22,
    type: "breakfast",
    tags: ["balanced", "vegetarian"],
    allergies: ["gluten"],
    ingredients: [
      { name: "호밀식빵", amount: "1장", category: "pantry" },
      { name: "아보카도", amount: "0.5개", category: "produce" },
      { name: "계란", amount: "2개", category: "dairy" },
      { name: "올리브유", amount: "5ml", category: "pantry" }
    ]
  },
  {
    id: "b2",
    name: "바나나 베리 오트밀",
    calories: 340,
    carbs: 58,
    protein: 10,
    fat: 6,
    type: "breakfast",
    tags: ["balanced", "vegan", "vegetarian"],
    allergies: [],
    ingredients: [
      { name: "오트밀", amount: "50g", category: "pantry" },
      { name: "아몬드유", amount: "200ml", category: "dairy" },
      { name: "바나나", amount: "0.5개", category: "produce" },
      { name: "블루베리", amount: "30g", category: "produce" }
    ]
  },
  {
    id: "b3",
    name: "닭가슴살 샐러드 베이글",
    calories: 450,
    carbs: 52,
    protein: 28,
    fat: 12,
    type: "breakfast",
    tags: ["high-protein", "balanced"],
    allergies: ["gluten", "dairy"],
    ingredients: [
      { name: "베이글", amount: "1개", category: "pantry" },
      { name: "닭가슴살", amount: "100g", category: "protein" },
      { name: "로메인 상추", amount: "20g", category: "produce" },
      { name: "슬라이스 치즈", amount: "1장", category: "dairy" }
    ]
  },
  {
    id: "b4",
    name: "그릭 요거트 보울",
    calories: 280,
    carbs: 20,
    protein: 18,
    fat: 12,
    type: "breakfast",
    tags: ["low-carb", "vegetarian"],
    allergies: ["dairy", "nuts"],
    ingredients: [
      { name: "무가당 그릭요거트", amount: "150g", category: "dairy" },
      { name: "꿀", amount: "10g", category: "pantry" },
      { name: "아몬드 슬라이스", amount: "15g", category: "nuts" },
      { name: "딸기", amount: "4개", category: "produce" }
    ]
  },
  {
    id: "b5",
    name: "훈제연어 에그 스크램블",
    calories: 360,
    carbs: 4,
    protein: 26,
    fat: 28,
    type: "breakfast",
    tags: ["low-carb", "high-protein"],
    allergies: ["dairy", "seafood"],
    ingredients: [
      { name: "계란", amount: "3개", category: "dairy" },
      { name: "훈제연어", amount: "80g", category: "seafood" },
      { name: "버터", amount: "10g", category: "dairy" },
      { name: "딜", amount: "2g", category: "produce" }
    ]
  },
  {
    id: "b6",
    name: "두부 채소 버섯 볶음",
    calories: 250,
    carbs: 12,
    protein: 16,
    fat: 15,
    type: "breakfast",
    tags: ["vegan", "vegetarian", "low-carb"],
    allergies: [],
    ingredients: [
      { name: "단단한 두부", amount: "150g", category: "protein" },
      { name: "파프리카", amount: "0.5개", category: "produce" },
      { name: "느타리버섯", amount: "50g", category: "produce" },
      { name: "참기름", amount: "5ml", category: "pantry" }
    ]
  },
  {
    id: "b7",
    name: "바나나 피넛버터 쉐이크",
    calories: 420,
    carbs: 44,
    protein: 15,
    fat: 20,
    type: "breakfast",
    tags: ["balanced", "vegetarian"],
    allergies: ["dairy", "nuts"],
    ingredients: [
      { name: "우유", amount: "250ml", category: "dairy" },
      { name: "바나나", amount: "1개", category: "produce" },
      { name: "피넛버터", amount: "20g", category: "nuts" },
      { name: "단백질 파우더", amount: "15g", category: "pantry" }
    ]
  },
  {
    id: "b8",
    name: "시나몬 사과 퀴노아 포리지",
    calories: 320,
    carbs: 52,
    protein: 9,
    fat: 7,
    type: "breakfast",
    tags: ["vegan", "vegetarian", "balanced"],
    allergies: [],
    ingredients: [
      { name: "퀴노아", amount: "60g", category: "pantry" },
      { name: "코코넛밀크", amount: "150ml", category: "dairy" },
      { name: "사과", amount: "0.5개", category: "produce" },
      { name: "시나몬 가루", amount: "2g", category: "pantry" }
    ]
  },
  {
    id: "b9",
    name: "시금치 치즈 오믈렛",
    calories: 310,
    carbs: 6,
    protein: 20,
    fat: 23,
    type: "breakfast",
    tags: ["low-carb", "vegetarian"],
    allergies: ["dairy"],
    ingredients: [
      { name: "계란", amount: "2개", category: "dairy" },
      { name: "베이비 시금치", amount: "30g", category: "produce" },
      { name: "체다 치즈", amount: "20g", category: "dairy" },
      { name: "토마토", amount: "0.5개", category: "produce" }
    ]
  },
  {
    id: "b10",
    name: "고구마 닭가슴살 샐러드 보울",
    calories: 380,
    carbs: 38,
    protein: 30,
    fat: 10,
    type: "breakfast",
    tags: ["high-protein", "balanced"],
    allergies: [],
    ingredients: [
      { name: "찐 고구마", amount: "120g", category: "produce" },
      { name: "닭가슴살", amount: "100g", category: "protein" },
      { name: "믹스 채소", amount: "50g", category: "produce" },
      { name: "오리엔탈 드레싱", amount: "15ml", category: "pantry" }
    ]
  },

  // LUNCHES
  {
    id: "l1",
    name: "그릴드 닭가슴살 현미밥",
    calories: 520,
    carbs: 65,
    protein: 38,
    fat: 10,
    type: "lunch",
    tags: ["balanced", "high-protein"],
    allergies: [],
    ingredients: [
      { name: "현미밥", amount: "150g", category: "pantry" },
      { name: "닭가슴살", amount: "150g", category: "protein" },
      { name: "브로콜리", amount: "50g", category: "produce" },
      { name: "간장 소스", amount: "10ml", category: "pantry" }
    ]
  },
  {
    id: "l2",
    name: "연어 아보카도 포케 보울",
    calories: 580,
    carbs: 45,
    protein: 32,
    fat: 28,
    type: "lunch",
    tags: ["balanced"],
    allergies: ["seafood"],
    ingredients: [
      { name: "생연어 회", amount: "120g", category: "seafood" },
      { name: "아보카도", amount: "0.5개", category: "produce" },
      { name: "귀리현미밥", amount: "120g", category: "pantry" },
      { name: "오이", amount: "30g", category: "produce" },
      { name: "스파이시 마요", amount: "15g", category: "pantry" }
    ]
  },
  {
    id: "l3",
    name: "토마토 두부 곤약 파스타",
    calories: 290,
    carbs: 22,
    protein: 15,
    fat: 16,
    type: "lunch",
    tags: ["low-carb", "vegetarian", "vegan"],
    allergies: [],
    ingredients: [
      { name: "곤약 파스타면", amount: "150g", category: "pantry" },
      { name: "두부면", amount: "100g", category: "protein" },
      { name: "토마토 파스타 소스", amount: "120ml", category: "pantry" },
      { name: "양송이버섯", amount: "3개", category: "produce" }
    ]
  },
  {
    id: "l4",
    name: "쇠고기 채소 볶음밥",
    calories: 610,
    carbs: 72,
    protein: 35,
    fat: 18,
    type: "lunch",
    tags: ["balanced", "high-protein"],
    allergies: [],
    ingredients: [
      { name: "백미우둔살", amount: "130g", category: "protein" },
      { name: "현미밥", amount: "180g", category: "pantry" },
      { name: "당근/양파 혼합", amount: "40g", category: "produce" },
      { name: "계란", amount: "1개", category: "dairy" },
      { name: "식용유", amount: "10ml", category: "pantry" }
    ]
  },
  {
    id: "l5",
    name: "리코타 넛츠 샐러드 보울",
    calories: 390,
    carbs: 18,
    protein: 14,
    fat: 28,
    type: "lunch",
    tags: ["low-carb", "vegetarian"],
    allergies: ["dairy", "nuts"],
    ingredients: [
      { name: "리코타 치즈", amount: "80g", category: "dairy" },
      { name: "호두/아몬드 믹스", amount: "25g", category: "nuts" },
      { name: "혼합 샐러드 채소", amount: "100g", category: "produce" },
      { name: "발사믹 드레싱", amount: "20ml", category: "pantry" }
    ]
  },
  {
    id: "l6",
    name: "치킨 카레 덮밥",
    calories: 560,
    carbs: 75,
    protein: 32,
    fat: 14,
    type: "lunch",
    tags: ["balanced", "high-protein"],
    allergies: ["gluten"],
    ingredients: [
      { name: "닭안심살", amount: "120g", category: "protein" },
      { name: "카레가루", amount: "30g", category: "pantry" },
      { name: "감자", amount: "1개", category: "produce" },
      { name: "당근", amount: "0.5개", category: "produce" },
      { name: "쌀밥", amount: "150g", category: "pantry" }
    ]
  },
  {
    id: "l7",
    name: "비건 후무스 샌드위치",
    calories: 410,
    carbs: 48,
    protein: 15,
    fat: 18,
    type: "lunch",
    tags: ["vegan", "vegetarian", "balanced"],
    allergies: ["gluten"],
    ingredients: [
      { name: "호밀빵", amount: "2장", category: "pantry" },
      { name: "병아리콩 후무스", amount: "60g", category: "protein" },
      { name: "오이", amount: "0.5개", category: "produce" },
      { name: "토마토슬라이스", amount: "2장", category: "produce" },
      { name: "적양파", amount: "10g", category: "produce" }
    ]
  },
  {
    id: "l8",
    name: "불고기 쌈밥 정식",
    calories: 650,
    carbs: 68,
    protein: 42,
    fat: 22,
    type: "lunch",
    tags: ["high-protein", "balanced"],
    allergies: [],
    ingredients: [
      { name: "소불고기용 설도", amount: "150g", category: "protein" },
      { name: "현미밥", amount: "150g", category: "pantry" },
      { name: "모둠 쌈채소(상추, 깻잎)", amount: "80g", category: "produce" },
      { name: "쌈장", amount: "20g", category: "pantry" }
    ]
  },
  {
    id: "l9",
    name: "쉬림프 갈릭 퀴노아 샐러드",
    calories: 360,
    carbs: 28,
    protein: 24,
    fat: 16,
    type: "lunch",
    tags: ["balanced", "low-carb"],
    allergies: ["seafood"],
    ingredients: [
      { name: "새우", amount: "100g", category: "seafood" },
      { name: "퀴노아", amount: "80g", category: "pantry" },
      { name: "마늘", amount: "5쪽", category: "produce" },
      { name: "방울토마토", amount: "6개", category: "produce" },
      { name: "올리브 오일", amount: "10ml", category: "pantry" }
    ]
  },
  {
    id: "l10",
    name: "곤약 닭가슴살 볶음우동",
    calories: 330,
    carbs: 34,
    protein: 28,
    fat: 9,
    type: "lunch",
    tags: ["low-carb", "high-protein"],
    allergies: ["gluten"],
    ingredients: [
      { name: "실곤약면", amount: "180g", category: "pantry" },
      { name: "닭가슴살 슬라이스", amount: "120g", category: "protein" },
      { name: "양배추", amount: "80g", category: "produce" },
      { name: "굴소스", amount: "15ml", category: "pantry" }
    ]
  },
  {
    id: "l11",
    name: "참치 아보카도 랩",
    calories: 420,
    carbs: 26,
    protein: 28,
    fat: 23,
    type: "lunch",
    tags: ["balanced", "low-carb"],
    allergies: ["seafood", "gluten"],
    ingredients: [
      { name: "캔참치(기름 제거)", amount: "100g", category: "seafood" },
      { name: "아보카도", amount: "0.5개", category: "produce" },
      { name: "통밀 또띠아", amount: "1장", category: "pantry" },
      { name: "그릭요거트", amount: "30g", category: "dairy" }
    ]
  },
  {
    id: "l12",
    name: "비건 칠리 병아리콩 보울",
    calories: 480,
    carbs: 68,
    protein: 20,
    fat: 14,
    type: "lunch",
    tags: ["vegan", "vegetarian", "balanced"],
    allergies: [],
    ingredients: [
      { name: "병아리콩캔", amount: "150g", category: "protein" },
      { name: "칠리 파우더 소스", amount: "50ml", category: "pantry" },
      { name: "구운 콜리플라워 라이스", amount: "150g", category: "produce" },
      { name: "나초칩", amount: "20g", category: "pantry" }
    ]
  },
  {
    id: "l13",
    name: "수비드 돼지안심 현미도시락",
    calories: 490,
    carbs: 48,
    protein: 36,
    fat: 16,
    type: "lunch",
    tags: ["high-protein", "balanced"],
    allergies: [],
    ingredients: [
      { name: "돼지안심", amount: "140g", category: "protein" },
      { name: "귀리현미밥", amount: "150g", category: "pantry" },
      { name: "아스파라거스", amount: "4개", category: "produce" },
      { name: "허브솔트", amount: "2g", category: "pantry" }
    ]
  },
  {
    id: "l14",
    name: "마파두부 덮밥 (저칼로리)",
    calories: 440,
    carbs: 58,
    protein: 22,
    fat: 14,
    type: "lunch",
    tags: ["vegetarian", "balanced"],
    allergies: [],
    ingredients: [
      { name: "연두부", amount: "200g", category: "protein" },
      { name: "마파 소스", amount: "40ml", category: "pantry" },
      { name: "대파/다진양파", amount: "30g", category: "produce" },
      { name: "현미곤약밥", amount: "150g", category: "pantry" }
    ]
  },
  {
    id: "l15",
    name: "해산물 토마토 스튜",
    calories: 310,
    carbs: 24,
    protein: 28,
    fat: 11,
    type: "lunch",
    tags: ["balanced", "low-carb"],
    allergies: ["seafood"],
    ingredients: [
      { name: "모둠해물(오징어, 새우, 조개)", amount: "150g", category: "seafood" },
      { name: "홀토마토캔", amount: "200g", category: "pantry" },
      { name: "양파", amount: "0.5개", category: "produce" },
      { name: "파슬리", amount: "2g", category: "produce" }
    ]
  },

  // DINNERS
  {
    id: "d1",
    name: "연어 스테이크와 아스파라거스",
    calories: 540,
    carbs: 10,
    protein: 36,
    fat: 40,
    type: "dinner",
    tags: ["low-carb", "high-protein"],
    allergies: ["seafood"],
    ingredients: [
      { name: "생연어 필레", amount: "180g", category: "seafood" },
      { name: "아스파라거스", amount: "5개", category: "produce" },
      { name: "레몬즙", amount: "10ml", category: "produce" },
      { name: "버터", amount: "10g", category: "dairy" }
    ]
  },
  {
    id: "d2",
    name: "쇠고기 스테이크와 더운 야채",
    calories: 630,
    carbs: 12,
    protein: 44,
    fat: 45,
    type: "dinner",
    tags: ["low-carb", "high-protein"],
    allergies: ["dairy"],
    ingredients: [
      { name: "소고기 채끝살", amount: "200g", category: "protein" },
      { name: "미니 새송이버섯", amount: "40g", category: "produce" },
      { name: "방울토마토", amount: "4개", category: "produce" },
      { name: "올리브유", amount: "15ml", category: "pantry" }
    ]
  },
  {
    id: "d3",
    name: "두부 버섯 전골 (비건)",
    calories: 320,
    carbs: 25,
    protein: 20,
    fat: 15,
    type: "dinner",
    tags: ["vegan", "vegetarian", "low-carb"],
    allergies: [],
    ingredients: [
      { name: "단단한 부침두부", amount: "200g", category: "protein" },
      { name: "모둠버섯(표고, 팽이)", amount: "100g", category: "produce" },
      { name: "알배추", amount: "80g", category: "produce" },
      { name: "국간장/들기름 육수", amount: "30ml", category: "pantry" }
    ]
  },
  {
    id: "d4",
    name: "닭안심 구이와 구운 단호박",
    calories: 420,
    carbs: 38,
    protein: 34,
    fat: 14,
    type: "dinner",
    tags: ["balanced", "high-protein"],
    allergies: [],
    ingredients: [
      { name: "닭안심살", amount: "150g", category: "protein" },
      { name: "단호박", amount: "150g", category: "produce" },
      { name: "베이비 채소 믹스", amount: "40g", category: "produce" },
      { name: "요거트 발사믹 소스", amount: "15ml", category: "dairy" }
    ]
  },
  {
    id: "d5",
    name: "오징어 미나리 초무침 & 귀리밥",
    calories: 460,
    carbs: 62,
    protein: 30,
    fat: 10,
    type: "dinner",
    tags: ["balanced"],
    allergies: ["seafood"],
    ingredients: [
      { name: "오징어", amount: "150g", category: "seafood" },
      { name: "미나리", amount: "50g", category: "produce" },
      { name: "초고추장 소스", amount: "20ml", category: "pantry" },
      { name: "귀리밥", amount: "150g", category: "pantry" }
    ]
  },
  {
    id: "d6",
    name: "구운 템페와 단호박 현미밥",
    calories: 470,
    carbs: 55,
    protein: 22,
    fat: 18,
    type: "dinner",
    tags: ["vegan", "vegetarian", "balanced"],
    allergies: [],
    ingredients: [
      { name: "템페(Tempeh)", amount: "100g", category: "protein" },
      { name: "현미밥", amount: "130g", category: "pantry" },
      { name: "단호박 큐브", amount: "50g", category: "produce" },
      { name: "아몬드 슬라이스", amount: "10g", category: "nuts" }
    ]
  },
  {
    id: "d7",
    name: "이탈리안 닭가슴살 미트볼 파스타",
    calories: 590,
    carbs: 68,
    protein: 36,
    fat: 19,
    type: "dinner",
    tags: ["balanced", "high-protein"],
    allergies: ["gluten", "dairy"],
    ingredients: [
      { name: "통밀 스파게티면", amount: "80g", category: "pantry" },
      { name: "닭가슴살 미트볼", amount: "120g", category: "protein" },
      { name: "토마토 마리나라 소스", amount: "120ml", category: "pantry" },
      { name: "파마산 치즈가루", amount: "10g", category: "dairy" }
    ]
  },
  {
    id: "d8",
    name: "돼지목살 오븐구이와 허브 샐러드",
    calories: 580,
    carbs: 8,
    protein: 38,
    fat: 42,
    type: "dinner",
    tags: ["low-carb", "high-protein"],
    allergies: [],
    ingredients: [
      { name: "돼지 목심", amount: "180g", category: "protein" },
      { name: "로즈마리/마늘", amount: "10g", category: "produce" },
      { name: "적겨자채/치커리 샐러드", amount: "50g", category: "produce" },
      { name: "올리브 오일 드레싱", amount: "10ml", category: "pantry" }
    ]
  },
  {
    id: "d9",
    name: "렌틸콩 야채 카레 스튜",
    calories: 380,
    carbs: 58,
    protein: 18,
    fat: 8,
    type: "dinner",
    tags: ["vegan", "vegetarian", "balanced"],
    allergies: [],
    ingredients: [
      { name: "브라운 렌틸콩", amount: "80g", category: "protein" },
      { name: "토마토/당근/양파", amount: "100g", category: "produce" },
      { name: "카레 향신료", amount: "15g", category: "pantry" },
      { name: "구운 또띠아", amount: "1장", category: "pantry" }
    ]
  },
  {
    id: "d10",
    name: "황태 두부 들깨탕 & 현미곤약밥",
    calories: 390,
    carbs: 42,
    protein: 28,
    fat: 12,
    type: "dinner",
    tags: ["balanced"],
    allergies: ["seafood"],
    ingredients: [
      { name: "황태채", amount: "40g", category: "seafood" },
      { name: "두부", amount: "120g", category: "protein" },
      { name: "들깨가루", amount: "15g", category: "pantry" },
      { name: "현미곤약밥", amount: "120g", category: "pantry" }
    ]
  },
  {
    id: "d11",
    name: "멕시칸 비프 타코 플레이트",
    calories: 610,
    carbs: 48,
    protein: 36,
    fat: 28,
    type: "dinner",
    tags: ["balanced", "high-protein"],
    allergies: ["gluten", "dairy"],
    ingredients: [
      { name: "소고기 다짐육", amount: "120g", category: "protein" },
      { name: "타코 쉘", amount: "2개", category: "pantry" },
      { name: "사워크림", amount: "30g", category: "dairy" },
      { name: "살사 소스", amount: "30g", category: "pantry" },
      { name: "양상추/토마토 믹스", amount: "40g", category: "produce" }
    ]
  },
  {
    id: "d12",
    name: "닭다리살 저탄수 야채구이",
    calories: 520,
    carbs: 14,
    protein: 32,
    fat: 36,
    type: "dinner",
    tags: ["low-carb", "high-protein"],
    allergies: [],
    ingredients: [
      { name: "닭정육(닭다리살)", amount: "180g", category: "protein" },
      { name: "주키니 호박", amount: "60g", category: "produce" },
      { name: "가지", amount: "60g", category: "produce" },
      { name: "올리브 오일", amount: "15ml", category: "pantry" }
    ]
  },
  {
    id: "d13",
    name: "비건 캐슈너트 바질 파스타",
    calories: 490,
    carbs: 58,
    protein: 14,
    fat: 22,
    type: "dinner",
    tags: ["vegan", "vegetarian"],
    allergies: ["gluten", "nuts"],
    ingredients: [
      { name: "글루텐프리 펜네면", amount: "70g", category: "pantry" },
      { name: "캐슈너트 바질 페스토", amount: "40g", category: "nuts" },
      { name: "체리 토마토", amount: "5개", category: "produce" },
      { name: "루꼴라", amount: "15g", category: "produce" }
    ]
  },
  {
    id: "d14",
    name: "삼겹살 야채말이 구이",
    calories: 640,
    carbs: 6,
    protein: 28,
    fat: 56,
    type: "dinner",
    tags: ["low-carb"],
    allergies: [],
    ingredients: [
      { name: "돼지 대패삼겹살", amount: "150g", category: "protein" },
      { name: "팽이버섯", amount: "40g", category: "produce" },
      { name: "부추", amount: "30g", category: "produce" },
      { name: "와사비 간장", amount: "10ml", category: "pantry" }
    ]
  },
  {
    id: "d15",
    name: "참치 샐러드 보울 & 고구마",
    calories: 410,
    carbs: 32,
    protein: 28,
    fat: 16,
    type: "dinner",
    tags: ["balanced"],
    allergies: ["seafood"],
    ingredients: [
      { name: "참치 타다끼", amount: "120g", category: "seafood" },
      { name: "찐 고구마", amount: "100g", category: "produce" },
      { name: "믹스 채소", amount: "80g", category: "produce" },
      { name: "참깨 드레싱", amount: "15ml", category: "pantry" }
    ]
  }
];
