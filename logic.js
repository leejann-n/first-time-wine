/* 손님 만들기와 채점. 화면과 분리된 순수 규칙이라 따로 시험할 수 있다. */
(function (root) {
  const PRICE = [0, 18000, 28000, 48000, 89000, 150000];
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* 조건 한 개: k 항목, lo~hi 범위, w 벌점(한 칸당), bad 어긋났을 때 할 말, good 맞았을 때 할 말 */
  const c = (k, lo, hi, w, bad, good) => ({ k, lo, hi, w, bad, good });
  const FOODS = {
    회: {
      t: ["회"],
      n: [
        c("tannin", 0, 0, 22, "떫은맛이 날생선과 만나 비릿하게 느껴졌어요", "떫지 않아서 회 맛을 안 가려요"),
        c("acid", 4, 5, 14, "새콤함이 부족해 밋밋했어요", "새콤함이 레몬즙처럼 회를 살려 줘요"),
        c("sweet", 1, 2, 14, "단맛이 회와 따로 놀아요", ""),
      ],
      tip: "회에는 떫지 않고 새콤한 화이트나 스파클링이 편해요. 레드의 타닌은 날생선을 비릿하게 느끼게 할 수 있어요.",
    },
    굴: {
      t: ["굴"],
      n: [
        c("tannin", 0, 0, 22, "떫은맛이 굴의 비린 맛을 키웠어요", ""),
        c("acid", 4, 5, 16, "새콤함이 모자라요", "레몬을 뿌린 듯 새콤해요"),
        c("sweet", 1, 1, 12, "굴에는 단맛이 어색해요", ""),
      ],
      tip: "굴에는 레몬처럼 새콤하고 달지 않은 와인. 샤블리, 뮈스카데, 브뤼 샴페인이 단골 짝이에요.",
    },
    참치회: {
      t: ["참치", "초밥"],
      n: [
        c("tannin", 0, 2, 18, "너무 떫어서 참치 기름과 부딪혀요", "떫은맛이 순해서 참치 기름과 잘 어울려요"),
        c("acid", 4, 5, 12, "조금 더 새콤해야 깔끔해요", ""),
        c("sweet", 1, 2, 12, "단맛이 겉돌아요", ""),
      ],
      tip: "붉은 생선인 참치는 가벼운 피노 누아 같은 레드도 어울려요. 떫지만 않으면요.",
    },
    초밥: {
      t: ["초밥", "회"],
      n: [
        c("tannin", 0, 1, 20, "떫은맛이 밥의 단맛을 눌러요", ""),
        c("acid", 4, 5, 12, "새콤함이 부족해요", "초밥의 식초와 새콤함이 맞아요"),
      ],
      tip: "초밥에는 새콤한 화이트나 브뤼 스파클링. 살짝 단 리슬링도 간장과 잘 어울려요.",
    },
    "소고기 구이": {
      t: ["소고기"],
      n: [
        c("body", 4, 5, 14, "고기 맛에 와인이 묻혔어요", "묵직해서 고기에 안 밀려요"),
        c("tannin", 3, 5, 14, "떫은맛이 약해 기름을 못 잡아요", "타닌이 고기 기름을 씻어 줘요"),
        c("sweet", 1, 2, 12, "단맛이 겉돌아요", ""),
      ],
      tip: "기름진 소고기에는 묵직하고 떫은 레드. 타닌이 단백질, 지방과 만나면 부드럽게 느껴져요.",
    },
    삼겹살: {
      t: ["삼겹살"],
      n: [
        c("acid", 3, 5, 10, "기름을 씻어 줄 새콤함이 모자라요", "새콤함이 느끼함을 잡아 줘요"),
        c("sweet", 1, 2, 10, "", ""),
        c("body", 3, 5, 8, "삼겹살에는 조금 가벼워요", ""),
      ],
      tip: "삼겹살에는 후추 향이 나는 론 레드나 새콤한 바르베라, 드라이 람브루스코가 좋아요.",
    },
    양고기: {
      t: ["양고기"],
      n: [
        c("body", 4, 5, 14, "양고기 향에 묻혔어요", "진한 향이 양고기와 맞아요"),
        c("tannin", 3, 5, 12, "조금 더 단단한 레드가 필요해요", ""),
      ],
      tip: "향이 센 양고기에는 시라나 보르도처럼 진하고 단단한 레드가 어울려요.",
    },
    족발: {
      t: ["족발"],
      n: [
        c("acid", 4, 5, 12, "새콤함이 부족해 느끼해요", "새콤해서 족발이 술술 들어가요"),
        c("tannin", 0, 3, 12, "떫은맛이 너무 세요", ""),
      ],
      tip: "족발에는 새콤하고 덜 떫은 와인. 보졸레, 람브루스코 세코, 드라이 리슬링을 떠올리세요.",
    },
    양념치킨: {
      t: ["양념치킨", "매운음식"],
      n: [
        c("sweet", 2, 4, 14, "매콤달콤한 양념에 와인이 써졌어요", "살짝 달아서 양념과 친해요"),
        c("tannin", 0, 2, 14, "매운맛과 떫은맛이 만나 더 따가워요", ""),
        c("abv", 0, 12, 5, "도수가 높으면 매운맛이 세져요", ""),
      ],
      tip: "매콤달콤한 음식에는 살짝 달고 도수 낮은 와인. 떫거나 도수가 높으면 더 맵게 느껴져요.",
    },
    후라이드치킨: {
      t: ["치킨", "튀김"],
      n: [
        c("acid", 4, 5, 12, "튀김 기름을 씻을 새콤함이 모자라요", "새콤함이 튀김을 개운하게 해 줘요"),
        c("tannin", 0, 2, 14, "튀김에는 떫은맛이 텁텁해요", ""),
        c("sweet", 1, 3, 8, "", ""),
      ],
      tip: "튀김에는 거품과 신맛! 카바나 크레망 같은 스파클링이 기름을 씻어 줘요.",
    },
    떡볶이: {
      t: ["매운음식", "양념치킨"],
      n: [
        c("sweet", 2, 4, 16, "달지 않아서 매운맛이 더 세졌어요", "살짝 단맛이 매운맛을 달래 줘요"),
        c("tannin", 0, 1, 16, "매운맛에 떫은맛까지 겹쳤어요", ""),
        c("abv", 0, 12.5, 5, "도수가 높아 더 매워요", ""),
      ],
      tip: "떡볶이처럼 매운 음식에는 살짝 단 리슬링이나 로제 당주가 좋아요.",
    },
    갈비찜: {
      t: ["갈비"],
      n: [
        c("body", 4, 5, 12, "달큰한 양념에 와인이 밀렸어요", "진한 과일 맛이 간장 양념과 맞아요"),
        c("tannin", 2, 4, 10, "", ""),
      ],
      tip: "달큰한 간장 양념에는 과일 맛이 진한 레드. 말벡, 쉬라즈, 진판델, 카르메네르가 좋아요.",
    },
    제육볶음: {
      t: ["제육", "갈비"],
      n: [c("tannin", 0, 3, 14, "매운 양념에 떫은맛이 세요", ""), c("body", 3, 5, 8, "", "")],
      tip: "제육에는 과일 맛 진하고 덜 떫은 레드. 카르메네르나 데일리 쉬라즈를 권해 보세요.",
    },
    "토마토 파스타": {
      t: ["파스타", "피자"],
      n: [
        c("acid", 4, 5, 14, "토마토 신맛에 와인이 싱거워졌어요", "새콤함이 토마토와 딱 맞아요"),
        c("sweet", 1, 2, 10, "단맛이 어색해요", ""),
      ],
      tip: "새콤한 토마토에는 새콤한 와인. 산지오베제(키안티)와 바르베라가 정석이에요.",
    },
    "크림 파스타": {
      t: ["크림파스타"],
      n: [
        c("tannin", 0, 1, 16, "크림에 떫은맛이 텁텁해요", ""),
        c("body", 4, 5, 14, "크림의 무게에 와인이 묻혀요", "도톰한 질감이 크림과 어울려요"),
        c("sweet", 1, 2, 8, "", ""),
      ],
      tip: "크림에는 버터 향 나는 도톰한 샤르도네나 비오니에가 어울려요.",
    },
    피자: {
      t: ["피자"],
      n: [
        c("acid", 3, 5, 10, "새콤함이 모자라요", "새콤함이 치즈를 개운하게 해요"),
        c("tannin", 0, 4, 10, "", ""),
      ],
      tip: "피자에는 너무 비싸지 않은 새콤한 이탈리아 레드가 최고예요.",
    },
    해물파전: {
      t: ["전", "튀김", "해물"],
      n: [
        c("tannin", 0, 3, 12, "해물에 떫은맛이 거슬려요", ""),
        c("acid", 4, 5, 12, "부침 기름을 씻을 새콤함이 모자라요", "새콤해서 전이 안 느끼해요"),
        c("sweet", 1, 2, 8, "", ""),
      ],
      tip: "전에는 진한 로제나 오렌지 와인, 스파클링이 막걸리 못지않아요.",
    },
    "비빔밥과 나물": {
      t: ["나물", "샐러드"],
      n: [
        c("tannin", 0, 2, 14, "나물 향이 떫은맛에 묻혔어요", ""),
        c("body", 1, 3, 10, "나물에는 너무 무거워요", "가벼워서 나물 향이 살아요"),
      ],
      tip: "나물처럼 풀 향 나는 음식에는 그뤼너 벨트리너나 소비뇽 블랑처럼 산뜻한 화이트.",
    },
    "치즈 플래터": {
      t: ["치즈"],
      n: [c("acid", 3, 5, 8, "", "")],
      tip: "치즈는 종류마다 달라요. 짭짤한 블루 치즈에는 달콤한 소테른이나 포트가 유명한 짝이에요.",
    },
    "버섯 요리": {
      t: ["버섯"],
      n: [c("body", 2, 5, 8, "", ""), c("sweet", 1, 2, 12, "단맛이 버섯 향을 가려요", "")],
      tip: "버섯의 흙내음은 피노 누아나 네비올로와 비슷한 결이에요.",
    },
    탕수육: {
      t: ["중식", "매운음식"],
      n: [
        c("sweet", 2, 4, 12, "새콤달콤한 소스에 와인이 써졌어요", "살짝 단맛이 소스와 맞아요"),
        c("tannin", 0, 2, 14, "소스와 떫은맛이 부딪혀요", ""),
      ],
      tip: "새콤달콤한 중식에는 향이 화려한 게뷔르츠트라미너나 살짝 단 리슬링.",
    },
    랍스터: {
      t: ["랍스터"],
      n: [
        c("tannin", 0, 0, 18, "떫은맛이 갑각류와 안 맞아요", ""),
        c("body", 3, 5, 14, "랍스터에 비해 가벼워요", "풍성한 질감이 랍스터와 맞아요"),
      ],
      tip: "버터 바른 랍스터에는 뫼르소 같은 풍만한 화이트나 빈티지 샴페인.",
    },
    "초콜릿 케이크": {
      t: ["초콜릿", "디저트"],
      n: [
        c(
          "sweet",
          4,
          5,
          18,
          "케이크가 더 달아서 와인이 시게 느껴져요",
          "와인이 케이크만큼 달아서 균형이 맞아요",
        ),
      ],
      tip: "디저트 와인은 디저트보다 달아야 해요. 초콜릿에는 바니울스나 루비 포트가 딱이에요.",
    },
    오리구이: {
      t: ["오리"],
      n: [
        c("acid", 3, 5, 12, "오리 기름을 씻을 새콤함이 모자라요", "새콤함이 오리 기름을 산뜻하게 해 줘요"),
        c("sweet", 1, 2, 10, "단맛이 겉돌아요", ""),
        c("tannin", 1, 4, 8, "", ""),
      ],
      tip: "오리에는 피노 누아가 유명한 짝이에요. 붉은 과일 향과 신맛이 기름을 가볍게 해 줘요.",
    },
    고등어구이: {
      t: ["생선구이", "해물"],
      n: [
        c("tannin", 0, 1, 18, "떫은맛이 생선 비린 맛을 키웠어요", "떫지 않아서 생선이 고소해요"),
        c("acid", 4, 5, 12, "새콤함이 모자라요", "레몬을 짠 듯 개운해요"),
        c("sweet", 1, 2, 10, "단맛이 어색해요", ""),
      ],
      tip: "구운 생선에는 알바리뇨나 베르멘티노처럼 새콤하고 짭짤한 화이트가 어울려요.",
    },
    샐러드: {
      t: ["샐러드", "나물"],
      n: [
        c("tannin", 0, 1, 16, "채소에 떫은맛이 쓰게 느껴져요", ""),
        c("acid", 4, 5, 12, "드레싱 신맛에 와인이 싱거워졌어요", "드레싱과 새콤함이 맞아요"),
        c("body", 1, 3, 10, "샐러드에는 너무 무거워요", "가벼워서 채소 향이 살아요"),
      ],
      tip: "드레싱이 새콤한 샐러드에는 와인도 새콤해야 해요. 소비뇽 블랑이 대표 선수예요.",
    },
    곱창: {
      t: ["삼겹살", "소고기"],
      n: [
        c("body", 3, 5, 12, "곱창 기름에 와인이 밀렸어요", "진해서 곱창에 안 밀려요"),
        c("acid", 3, 5, 12, "느끼함을 잡을 새콤함이 모자라요", "새콤함이 느끼함을 씻어 줘요"),
        c("sweet", 1, 2, 10, "단맛이 겉돌아요", ""),
      ],
      tip: "곱창처럼 기름진 내장에는 후추 향 나는 론 레드나 시라를 떠올리세요.",
    },
    마라탕: {
      t: ["매운음식", "중식"],
      n: [
        c("sweet", 2, 4, 15, "달지 않아서 얼얼함이 더 세졌어요", "살짝 단맛이 얼얼함을 달래 줘요"),
        c("tannin", 0, 1, 16, "얼얼한데 떫기까지 해요", ""),
        c("abv", 0, 12.5, 5, "도수가 높아 더 매워요", ""),
      ],
      tip: "얼얼한 마라에는 향이 화려하고 살짝 단 화이트. 차갑게 마시면 더 좋아요.",
    },
    조개찜: {
      t: ["해물", "굴"],
      n: [
        c("tannin", 0, 0, 20, "떫은맛이 조개와 만나 쇠맛이 나요", ""),
        c("acid", 4, 5, 14, "새콤함이 모자라요", "새콤함이 조개 국물과 딱이에요"),
        c("sweet", 1, 2, 10, "단맛이 겉돌아요", ""),
      ],
      tip: "조개에는 바닷가 산지의 새콤한 화이트. 뮈스카데, 알바리뇨, 피노 그리지오를 기억하세요.",
    },
    "과일 타르트": {
      t: ["과일", "디저트"],
      n: [
        c("sweet", 3, 5, 18, "타르트가 더 달아서 와인이 시어졌어요", "와인도 달콤해서 과일과 이어져요"),
        c("tannin", 0, 1, 14, "떫은맛이 과일과 부딪혀요", ""),
      ],
      tip: "과일 디저트에는 모스카토 다스티나 아이스와인처럼 과일 향 나는 단 와인.",
    },
  };
  const TASTES = {
    no_tannin: {
      say: ["떫은 건 싫어요. 입이 마르는 느낌이 별로더라고요.", "전에 떫은 거 샀다가 다 못 마셨어요."],
      n: [c("tannin", 0, 2, 18, "떫은 건 싫다고 했는데 입이 바짝 말라요", "안 떫어서 좋아요")],
      tip: "떫은맛이 싫은 분께는 화이트, 스파클링, 가메나 피노 누아 같은 순한 레드.",
    },
    no_acid: {
      say: ["신 건 잘 못 마셔요.", "식초 같은 신맛은 빼 주세요."],
      n: [c("acid", 1, 3, 16, "제 입에는 너무 시네요", "시지 않고 둥글어서 좋아요")],
      tip: "신맛이 싫다면 카르메네르, 비오니에, 따뜻한 지역의 샤르도네와 레드.",
    },
    sweet: {
      say: ["달달한 게 좋아요. 술 쓴맛은 싫고요.", "포도주스처럼 달콤한 거 있을까요?"],
      n: [
        c("sweet", 3, 5, 18, "달달한 걸 원했는데 하나도 안 달아요", "딱 원하던 달콤함이에요"),
        c("tannin", 0, 2, 10, "", ""),
      ],
      tip: "진짜 단맛을 원하면 모스카토 다스티, 람브루스코 아마빌레, 리슬링 슈패트레제.",
    },
    fake_sweet: {
      say: [
        "달달한 거요. 아, 근데 진짜 단 건 싫어요. 과일 향 나는 정도?",
        "달콤하다는 느낌은 좋은데 설탕 단맛은 싫어요.",
      ],
      n: [
        c("sweet", 1, 2, 16, "이건 진짜로 달잖아요", "달지 않은데 과일 향이 달콤해요"),
        c("tannin", 0, 3, 12, "생각보다 떫어요", ""),
        c("acid", 1, 4, 8, "", ""),
      ],
      tip: "'달달한데 안 단 거'는 과일 향이 진한 와인이에요. 프리미티보, 가르나차, 쉬라즈를 떠올리세요.",
    },
    heavy: {
      say: ["묵직하고 진한 거 좋아해요.", "가벼운 건 물 같아서요. 꽉 찬 거로요."],
      n: [c("body", 4, 5, 16, "물처럼 가벼워요", "꽉 찬 느낌, 이거예요")],
      tip: "묵직함은 바디. 도수가 높고 햇볕이 많은 산지일수록 대체로 진해요.",
    },
    light: {
      say: ["가볍고 산뜻한 게 좋아요.", "무거운 건 두 잔째부터 힘들더라고요."],
      n: [c("body", 1, 3, 16, "두 잔 마시기엔 너무 무거워요", "가벼워서 술술 넘어가요")],
      tip: "산뜻한 걸 원하면 바디가 낮고 산도가 높은 와인. 서늘한 산지가 힌트예요.",
    },
    bubbles: {
      say: ["거품 있는 게 좋아요. 톡톡 터지는 거.", "기분 내게 스파클링이면 좋겠어요."],
      n: [
        { k: "type", is: ["스파클링"], w: 45, bad: "거품이 없잖아요!", good: "거품이 기분을 확 살려 줘요" },
      ],
      tip: "거품이 있는 와인: 샴페인, 크레망, 카바, 프로세코. 달기는 라벨의 Brut, Demi-Sec으로 알 수 있어요.",
    },
    red_only: {
      say: ["와인은 역시 레드죠.", "화이트는 왠지 안 끌려요. 레드로요."],
      n: [{ k: "type", is: ["레드"], w: 45, bad: "레드를 원했는데요…", good: "역시 레드네요" }],
      tip: "레드도 폭이 넓어요. 피노 누아처럼 맑은 것부터 타나처럼 까만 것까지.",
    },
    white_only: {
      say: ["화이트로 주세요. 차갑게 마실 거예요.", "레드 마시면 머리가 아픈 것 같아서 화이트로요."],
      n: [
        {
          k: "type",
          is: ["화이트", "오렌지"],
          w: 45,
          bad: "화이트로 달라고 했는데…",
          good: "차갑게 해서 마실게요",
        },
      ],
      tip: "화이트는 새콤한 쪽(소비뇽 블랑, 샤블리)과 도톰한 쪽(오크 샤르도네)으로 나눠 물어보면 쉬워요.",
    },
    low_abv: {
      say: ["술이 약해서 도수 낮은 거요.", "내일 일찍 일어나야 해서 약한 거로요."],
      n: [c("abv", 0, 11, 9, "술이 약하다고 했는데 도수가 높아요", "도수가 낮아서 부담 없어요")],
      tip: "도수는 라벨에 % vol로 적혀 있어요. 모스카토(5~6%), 독일 카비넷(8~9%), 비뉴 베르드(9~11%)가 낮은 편.",
    },
    any: {
      say: ["취향은… 사실 잘 모르겠어요. 무난한 거요.", "딱히 가리는 건 없어요."],
      n: [c("sweet", 1, 3, 8, "", ""), c("tannin", 0, 4, 8, "처음부터 이렇게 떫은 건 좀…", "")],
      tip: "취향을 모를 때는 너무 달거나 떫은 극단을 피하는 게 안전해요.",
    },
  };
  const BUDGET = {
    1: { say: ["만 원대면 좋겠어요.", "월급날 전이라 만 원대로요."], lo: 1, hi: 1 },
    2: { say: ["2~3만 원 정도요.", "3만 원은 안 넘었으면 해요."], lo: 1, hi: 2 },
    3: { say: ["5만 원 안팎이요.", "5만 원 정도까지는 괜찮아요."], lo: 2, hi: 3 },
    4: { say: ["10만 원 전후로 생각해요.", "좀 써도 돼요. 10만 원 정도?"], lo: 3, hi: 4 },
    5: { say: ["가격은 상관없어요. 좋은 거로요.", "오늘만큼은 아끼지 않을래요."], lo: 4, hi: 5 },
  };
  const price = (b) => [
    {
      k: "price",
      lo: BUDGET[b].lo,
      hi: BUDGET[b].hi,
      w: 20,
      wl: b >= 4 ? 16 : 4,
      bad: "예산을 넘었어요",
      badl: "조금 더 좋은 걸 바랐어요",
      good: "",
    },
  ];
  const gift = (g) =>
    c("gift", g, 3, 20, "받는 분이 알아볼 만한 이름은 아니네요", "이름값이 있어서 선물하기 좋아요");
  const EXP = {
    new: ["와인은 거의 처음이에요.", "마트에서 몇 번 사 본 게 다예요."],
    mid: ["가끔 마셔요. 이름은 잘 못 외워요.", "한 달에 한두 병 정도요."],
    pro: ["와인 모임을 5년째 하고 있어요.", "웬만한 건 다 마셔 봤어요."],
  };
  const EASY = c("tannin", 0, 3, 10, "초보에게는 너무 떫어요", "처음 마시는 사람도 편해요");
  const FR = { 프랑스: 1, 이탈리아: 1 };
  const NOT = (ty, w, bad, good = "") => ({
    k: "type",
    not: Object.fromEntries(ty.map((t) => [t, 1])),
    w,
    bad,
    good,
  });
  const EXTRA = {
    with: {
      hint: ["같이 마실 사람이 좀 신경 쓰여요.", "저만 마시는 게 아니라서요."],
      a: [
        {
          say: "한 명이 술이 약해요. 반 잔이면 얼굴이 빨개져요.",
          n: [c("abv", 0, 12, 11, "술 약한 분이 한 모금 만에 빨개졌어요", "술 약한 분도 부담 없어요")],
          tip: "술 약한 사람이 있으면 12도 이하. 라벨의 % vol만 봐도 절반은 성공이에요.",
        },
        {
          say: "와인을 꽤 아는 분이 와요. 라벨부터 볼걸요.",
          n: [c("gift", 2, 3, 18, "아는 분이 라벨을 보고 갸우뚱했어요", "라벨을 보자마자 알아보셨어요")],
          tip: "와인을 아는 손님에게는 산지가 분명한 이름이 이야깃거리가 돼요.",
        },
        {
          say: "어른이 한 분 계신데 떫은 건 못 드세요.",
          n: [c("tannin", 0, 2, 16, "어른께서 떫다고 잔을 내려놓으셨어요", "어른도 편하게 드셨어요")],
          tip: "여럿이 마실 때는 제일 까다로운 한 사람에게 맞추는 게 안전해요.",
        },
        {
          say: "다들 와인이 처음이에요. 제가 고른 게 첫 와인이 되는 거죠.",
          n: [
            c("tannin", 0, 3, 14, "처음 마시는 친구들이 떫다고 놀랐어요", "처음 마신 친구들도 좋아했어요"),
            c("acid", 1, 4, 8, "처음인데 너무 시대요", ""),
          ],
          tip: "첫 와인은 덜 떫고 덜 신 쪽이 좋아요. 첫인상이 오래 가거든요.",
        },
      ],
    },
    avoid: {
      hint: ["아, 피하고 싶은 게 하나 있긴 해요.", "아무거나는 안 돼요, 사실."],
      a: [
        {
          say: "소파가 하얀색이라 빨간 건 흘릴까 봐 무서워요.",
          n: [NOT(["레드", "주정강화"], 40, "소파에 빨간 자국이 생겼어요…", "흘려도 티가 안 나겠어요")],
          tip: "색이 걱정이면 화이트나 스파클링. 레드 얼룩은 빨리 찬물로 두드려야 해요.",
        },
        {
          say: "거품 있는 건 속이 더부룩해서 싫어요.",
          n: [NOT(["스파클링"], 40, "거품은 싫다고 했는데…", "거품이 없어서 편해요")],
          tip: "프리잔테, 스푸만테, 크레망은 모두 거품이 있다는 뜻이에요.",
        },
        {
          say: "13도 넘는 건 다음 날 힘들어요.",
          n: [c("abv", 0, 13, 14, "13도를 넘겨서 다음 날이 걱정이에요", "도수가 딱 좋아요")],
          tip: "더운 산지 레드는 14도를 넘는 일이 많아요. 낮은 도수는 서늘한 산지에서 찾으세요.",
        },
        {
          say: "신 걸 마시면 속이 쓰려요.",
          n: [c("acid", 1, 3, 16, "새콤해서 속이 쓰리대요", "시지 않아서 속이 편해요")],
          tip: "신맛이 부담이면 따뜻한 산지의 둥근 와인을 골라요.",
        },
        {
          say: "단술은 머리가 띵해서 못 마셔요.",
          n: [c("sweet", 1, 2, 18, "달아서 한 모금 마시고 내려놨어요", "안 달아서 좋아요")],
          tip: "라벨의 Dry, Sec, Brut는 안 단 쪽이에요. 단, 샴페인의 Extra Dry는 Brut보다 살짝 달아요.",
        },
      ],
    },
    when: {
      hint: ["마시는 때가 좀 특이해요.", "바로 따서 다 마실 건 아니고요."],
      a: [
        {
          say: "냉장고가 없는 데라 차갑게는 못 마셔요.",
          n: [
            {
              k: "type",
              is: ["레드", "주정강화"],
              w: 40,
              bad: "미지근하게 마시니 맛이 퍼졌어요",
              good: "차갑게 안 해도 맛있어요",
            },
          ],
          tip: "화이트와 스파클링은 차갑게, 레드는 서늘한 실온이 기본이에요.",
        },
        {
          say: "얼음 통에 담가 아주 차갑게 마실 거예요.",
          n: [c("tannin", 0, 1, 18, "차가워지니 떫은맛이 더 세졌어요", "차갑게 하니까 더 상쾌해요")],
          tip: "차가울수록 떫은맛이 도드라져요. 차갑게 마실 거면 타닌이 낮은 와인으로.",
        },
        {
          say: "사흘쯤 나눠 마실 거예요.",
          n: [NOT(["스파클링"], 40, "다음 날 거품이 다 빠졌어요", "이튿날에도 맛이 괜찮았어요")],
          tip: "딴 스파클링은 하루면 김이 빠져요. 나눠 마실 거면 거품 없는 와인이 나아요.",
        },
        {
          say: "사실 몇 년 묵혔다가 열어 보려고요.",
          n: [
            c("tannin", 3, 5, 13, "묵히기에는 뼈대가 약해요", "단단해서 묵힐 맛이 나요"),
            c("price", 3, 5, 12, "오래 두기에는 가벼운 와인이에요", ""),
          ],
          tip: "오래 묵힐 와인은 타닌이나 산도 같은 뼈대가 단단해야 해요. 대부분의 와인은 바로 마시는 게 맛있어요.",
        },
      ],
    },
  };
  const PLAIN = {
    with: {
      gift: ["제가 마실 건 아니고 선물이에요."],
      solo: ["혼자요. 오늘은 혼자가 좋아요."],
      _: ["늘 보는 사이라 편해요.", "둘이서요. 까다로운 사람은 없어요."],
    },
    avoid: { _: ["딱히 없어요.", "못 마시는 건 없어요."] },
    when: { gift: ["그건 받는 분 마음이죠."], _: ["오늘 바로 딸 거예요.", "집에 가자마자요."] },
  };
  const FAV = {
    no_tannin: "보졸레라는 게 맛있었어요. 포도 향 나고 순했어요.",
    no_acid: "칠레 카르메네르요. 둥글둥글해서 좋았어요.",
    sweet: "모스카토요! 그건 한 병 다 마셨어요.",
    fake_sweet: "이탈리아 프리미티보요. 잼 같은 향인데 안 달더라고요.",
    heavy: "아르헨티나 말벡이요. 까맣고 진했어요.",
    light: "뉴질랜드 소비뇽 블랑이 산뜻하고 좋았어요.",
    bubbles: "카바요. 펑 하고 따는 게 신났어요.",
    red_only: "이름은 모르는데 레드였어요. 레드만 마셔요.",
    white_only: "차갑게 마신 리슬링이 기억나요.",
    low_abv: "포르투갈 비뉴 베르드요. 9도쯤이라 편했어요.",
    any: "기억나는 게 없어요. 그냥 다 와인 맛이던데요.",
    any2: "여행 가서 마신 포트 와인이 좋았어요.",
  };
  /* 상황: who 어울리는 인물, food 후보, taste 후보, bud 예산 후보, n 추가 조건, told 처음부터 말한 것 */
  const S = [
    {
      id: "prof",
      g: "gift",
      who: ["minji", "hyunwoo", "jiwon"],
      l: ["60대 교수님께 선물할 건데 뭐가 좋을까요? 취향은 모르고 남자분이에요."],
      taste: ["any"],
      bud: [3, 4],
      n: [gift(3)],
      exp: "new",
      tip: "취향을 모르는 어른 선물은 이름값 있고 극단적이지 않은 와인. 메독, 생테밀리옹, 샴페인이 무난해요.",
    },
    {
      id: "sashimi",
      who: ["gwangsu", "hyunwoo", "eunbi", "yongsik"],
      l: ["회랑 먹을 건데 무슨 와인이 좋을까요?"],
      food: ["회"],
      told: ["food"],
      taste: ["any", "light", "white_only"],
      bud: [2, 3],
    },
    {
      id: "beef",
      who: ["taeho", "gwangsu", "jiwon"],
      l: ["소고기랑 먹을 건데 가성비 와인 추천해 주세요."],
      food: ["소고기 구이"],
      told: ["food"],
      taste: ["any", "heavy", "red_only"],
      bud: [1, 2],
    },
    {
      id: "party",
      who: ["harin", "doyun", "eunbi"],
      two: 1,
      l: ["홈파티를 하는데요, 술 좋아하는 사람이랑 잘 못하는 사람이 섞여 있어요. 두 병 추천해 주세요."],
      bud: [2],
      exp: "mid",
    },
    {
      id: "inlaw",
      g: "gift",
      who: ["hyunwoo", "doyun", "taeho"],
      l: [
        "내일 여자 친구 부모님을 처음 뵙는데요… 빈손으로 갈 수는 없어서요.",
        "장인어른 생신이라서요. 센스 있다는 소리 듣고 싶어요.",
      ],
      taste: ["any", "red_only"],
      bud: [3, 4],
      n: [gift(2)],
      exp: "new",
    },
    {
      id: "boss",
      g: "gift",
      who: ["hyunwoo", "yuna", "kisuk"],
      l: [
        "팀장님이 승진하셨어요. 팀에서 돈을 모았는데 뭐가 좋을까요?",
        "거래처에 보낼 선물이에요. 받는 분이 와인을 좀 아신대요.",
      ],
      taste: ["any"],
      bud: [4, 5],
      n: [gift(3)],
      exp: "mid",
    },
    {
      id: "anniv",
      who: ["kisuk", "seoyeon", "marco"],
      l: ["오늘 결혼기념일이에요. 집에서 {food} 해 먹기로 했어요."],
      food: ["소고기 구이", "크림 파스타", "랍스터", "버섯 요리"],
      told: ["food"],
      taste: ["any", "bubbles", "heavy"],
      bud: [4, 5],
      n: [gift(2)],
    },
    {
      id: "propose",
      who: ["taeho", "doyun", "hyunwoo"],
      l: ["저 오늘 프러포즈해요. 손 떨리는 거 보이시죠? 제일 멋있는 거로 주세요."],
      taste: ["bubbles"],
      bud: [4, 5],
      n: [gift(3)],
      told: ["budget0"],
      exp: "new",
      tip: "축하 자리에는 샴페인. Brut라고 적혀 있으면 안 단 쪽이에요.",
    },
    {
      id: "date",
      who: ["jiwon", "doyun", "minji", "taeho"],
      l: ["소개팅한 분을 집에 초대했어요. {food} 할 건데, 너무 힘준 티는 안 나면서 괜찮은 거 없을까요?"],
      food: ["토마토 파스타", "크림 파스타", "피자", "소고기 구이"],
      told: ["food"],
      taste: ["any", "no_tannin", "light"],
      bud: [2, 3],
    },
    {
      id: "house",
      who: ["eunbi", "harin", "minji"],
      l: ["친구 집들이에 가요. 배달로 {food} 시킨대요."],
      food: ["족발", "후라이드치킨", "양념치킨", "피자", "탕수육"],
      told: ["food"],
      taste: ["any", "low_abv", "sweet", "light"],
      bud: [1, 2, 3],
    },
    {
      id: "solo",
      g: "solo",
      who: ["yuna", "minji", "doyun", "kisuk"],
      l: [
        "오늘 진짜 힘들었거든요. 혼자 {food}에 한잔하려고요.",
        "야근 끝났어요. {food} 사 가는 길인데 같이 마실 거 있을까요?",
      ],
      food: ["떡볶이", "후라이드치킨", "초밥", "제육볶음", "치즈 플래터"],
      told: ["food"],
      taste: ["any", "low_abv", "light", "fake_sweet"],
      bud: [1, 2],
    },
    {
      id: "quit",
      who: ["yuna", "jiwon", "hyunwoo"],
      l: ["저 오늘 퇴사했어요! 축하해 주세요. 뭐 마실까요?"],
      taste: ["bubbles", "sweet", "heavy"],
      bud: [3, 4],
      exp: "mid",
    },
    {
      id: "newbie",
      who: ["doyun", "harin", "minji"],
      l: ["와인은 처음인데요, 뭐부터 마셔야 해요?", "술은 소주밖에 몰라요. 와인 입문하고 싶어요."],
      taste: ["sweet", "fake_sweet", "no_tannin", "low_abv"],
      bud: [1, 2],
      n: [EASY],
      told: ["exp"],
      exp: "new",
    },
    {
      id: "juice",
      who: ["soonja"],
      l: ["아유, 나는 와인 그런 거 몰라. 옛날에 담근 포도주처럼 달큰한 거 있어요?"],
      taste: ["sweet"],
      bud: [1, 2],
      told: ["taste"],
      exp: "new",
      tip: "담금주 같은 단 레드를 찾는다면 람브루스코 아마빌레나 브라케토를 권해 보세요.",
    },
    {
      id: "grandkid",
      who: ["soonja", "yongsik"],
      l: ["손주가 결혼할 사람을 데려온다네. {food} 할 건데 상에 올릴 거 하나 골라 줘요."],
      food: ["갈비찜", "비빔밥과 나물", "해물파전"],
      told: ["food"],
      taste: ["any", "no_tannin", "sweet"],
      bud: [2, 3],
    },
    {
      id: "rain",
      who: ["yongsik", "eunbi", "gwangsu"],
      l: ["비도 오고, 전 부쳐 먹으려고요. 막걸리 말고 와인은 안 되나?"],
      food: ["해물파전"],
      told: ["food"],
      taste: ["any", "light", "bubbles"],
      bud: [1, 2],
    },
    {
      id: "camp",
      who: ["gwangsu", "taeho", "harin"],
      l: ["캠핑 가서 {food} 구워 먹으려고요. 불멍하면서 마실 거로요."],
      food: ["삼겹살", "소고기 구이", "양고기"],
      told: ["food"],
      taste: ["heavy", "any", "red_only"],
      bud: [1, 2, 3],
    },
    {
      id: "fan",
      who: ["marco", "kisuk", "yuna"],
      l: ["와인 모임에 가져갈 건데, 다들 프랑스랑 이탈리아는 지겹대요. 깜짝 놀랄 만한 거 있어요?"],
      taste: ["any", "heavy"],
      bud: [2, 3, 4],
      n: [
        {
          k: "country",
          not: FR,
          w: 45,
          bad: "프랑스, 이탈리아 말고라고 했는데…",
          good: "이 나라 와인은 모임에서 처음이에요",
        },
      ],
      told: ["exp"],
      exp: "pro",
      tip: "조지아, 그리스, 헝가리, 오스트리아, 우루과이. 덜 알려진 산지는 이야깃거리가 많아요.",
    },
    {
      id: "trip",
      who: ["seoyeon", "eunbi", "marco", "soonja"],
      l: ["작년에 {country} 여행에서 마신 와인이 자꾸 생각나요. 비슷한 거 있을까요?"],
      ct: ["스페인", "포르투갈", "이탈리아", "프랑스", "독일", "호주", "칠레"],
      taste: ["any", "light", "heavy", "white_only", "red_only"],
      bud: [2, 3],
    },
    {
      id: "forgot",
      who: ["gwangsu", "soonja", "yongsik"],
      l: ["지난번에 마신 게 맛있었는데… 이름이, 샤… 샤 뭐였지? 하얀 거였어요."],
      taste: ["white_only"],
      bud: [2, 3, 4],
      n: [
        {
          k: "grape",
          has: ["샤르도네"],
          w: 35,
          bad: "이 맛이 아니었던 것 같은데…",
          good: "맞아요, 이거예요! 샤르도네!",
        },
      ],
      told: ["taste"],
      tip: "'샤'로 시작하는 흰 와인이면 샤르도네나 샤블리. 샤블리도 샤르도네 품종으로 만들어요.",
    },
    {
      id: "scold",
      who: ["kisuk", "gwangsu", "hyunwoo"],
      l: ["지난번에 사 간 와인이 너무 떫다고 아내한테 혼났어요. 이번엔 꼭 성공해야 해요. 메뉴는 {food}예요."],
      food: ["크림 파스타", "초밥", "피자", "버섯 요리", "참치회"],
      told: ["food", "taste"],
      taste: ["no_tannin"],
      bud: [2, 3],
    },
    {
      id: "dry",
      who: ["yuna", "kisuk", "seoyeon"],
      l: ["드라이한 거로 주세요. {food}랑 마실 거예요."],
      food: ["굴", "토마토 파스타", "치즈 플래터", "양고기", "초밥"],
      told: ["food"],
      taste: ["any", "light", "heavy"],
      bud: [3, 4],
      n: [c("sweet", 1, 1, 22, "드라이하다는 건 안 달다는 뜻이에요. 이건 달아요", "달지 않고 깔끔해요")],
      exp: "mid",
      tip: "드라이(dry)는 '안 달다'는 뜻이에요. 떫다는 뜻이 아니에요.",
    },
    {
      id: "chef",
      who: ["marco"],
      l: ["제가 식당을 하는데요, 오늘 {food} 메뉴에 붙일 와인이 필요해요."],
      food: ["버섯 요리", "양고기", "랍스터", "크림 파스타", "참치회", "토마토 파스타"],
      told: ["food", "exp"],
      taste: ["any"],
      bud: [3, 4],
      exp: "pro",
    },
    {
      id: "dessert",
      who: ["harin", "minji", "seoyeon"],
      l: ["친구 생일이라 {food} 샀거든요. 케이크랑 마실 와인이요!"],
      food: ["초콜릿 케이크", "과일 타르트"],
      told: ["food"],
      taste: ["sweet", "any2"],
      bud: [2, 3],
    },
    {
      id: "breakup",
      who: ["eunbi", "jiwon", "seoyeon"],
      l: ["친구가 헤어졌대요. 오늘은 밤새 들어 줄 생각이에요. {food} 시켜 놓고요."],
      food: ["양념치킨", "피자", "떡볶이", "족발"],
      told: ["food"],
      taste: ["sweet", "any", "low_abv", "fake_sweet"],
      bud: [1, 2],
    },
    {
      id: "photo",
      who: ["harin", "seoyeon", "minji"],
      l: ["사진 찍으면 예쁜 와인 있을까요? 연말 모임 테이블에 올릴 거예요."],
      taste: ["any", "sweet", "light"],
      bud: [2, 3, 4],
      n: [
        {
          k: "type",
          is: ["로제", "스파클링", "오렌지"],
          w: 35,
          bad: "맛은 있는데 사진이 좀 평범해요",
          good: "색이랑 거품이 사진에 너무 예뻐요",
        },
      ],
      tip: "눈이 즐거운 와인: 로제, 스파클링, 오렌지 와인. 투명한 잔에 따르면 더 예뻐요.",
    },
    {
      id: "brunch",
      who: ["seoyeon", "jiwon", "harin"],
      l: ["주말 브런치 모임이에요. 샐러드에 {food} 낼 거예요."],
      food: ["비빔밥과 나물", "후라이드치킨", "크림 파스타"],
      told: ["food"],
      taste: ["light", "bubbles", "low_abv"],
      bud: [2, 3],
      swap: { "비빔밥과 나물": "나물 샐러드" },
    },
    {
      id: "book",
      g: "solo",
      who: ["yongsik", "kisuk", "yuna"],
      l: ["자기 전에 책 읽으면서 아주 조금씩 마실 거요. 한 병으로 한 달은 두고 마시고 싶은데."],
      taste: ["any2"],
      bud: [3, 4],
      n: [
        {
          k: "type",
          is: ["주정강화"],
          w: 45,
          bad: "이건 며칠이면 맛이 변할 텐데…",
          good: "도수가 높아서 오래 두고 조금씩 마실 수 있어요",
        },
      ],
      told: ["exp"],
      exp: "mid",
      tip: "오래 두고 조금씩 마시려면 주정강화 와인. 마데이라와 올로로소 셰리, 토니 포트가 잘 버텨요.",
    },
    {
      id: "rival",
      who: ["yuna", "marco"],
      l: ["와인 좀 안다는 친구한테 지고 싶지 않아요. {food} 먹기로 했어요."],
      food: ["소고기 구이", "양고기", "버섯 요리", "랍스터", "굴"],
      told: ["food"],
      taste: ["any", "heavy"],
      bud: [4, 5],
      n: [gift(3)],
      exp: "pro",
    },
    {
      id: "parents",
      who: ["minji", "jiwon", "doyun"],
      l: ["첫 월급 받았어요! 부모님이랑 {food} 먹기로 했는데, 와인은 잘 모르세요."],
      food: ["소고기 구이", "갈비찜", "회", "탕수육"],
      told: ["food"],
      taste: ["any", "no_tannin", "sweet"],
      bud: [2, 3],
      n: [EASY],
    },
    {
      id: "tired",
      who: ["gwangsu", "taeho"],
      l: ["산 타고 내려왔더니 목이 타요. {food}랑 시원하게 마실 거!"],
      food: ["해물파전", "족발", "후라이드치킨"],
      told: ["food"],
      taste: ["light", "bubbles", "white_only"],
      bud: [1, 2],
    },
    {
      id: "moving",
      who: ["taeho", "doyun", "harin"],
      l: ["오늘 이사했어요. 짐 사이에 앉아서 {food} 먹을 거예요. 컵도 종이컵이에요."],
      food: ["탕수육", "족발", "피자"],
      told: ["food"],
      taste: ["any", "light", "low_abv"],
      bud: [1, 2],
    },
    {
      id: "pass",
      who: ["minji", "doyun"],
      l: ["논문 통과됐어요! 3년 걸렸어요. 오늘은 저한테 상 주려고요.", "시험 붙었어요! 지금 손이 막 떨려요."],
      taste: ["bubbles", "sweet", "fake_sweet"],
      bud: [3, 4],
      exp: "mid",
    },
    {
      id: "fail",
      who: ["minji", "harin", "doyun"],
      g: "solo",
      l: ["오늘 발표 완전히 망쳤어요. {food}나 먹고 잘래요."],
      food: ["떡볶이", "마라탕", "초콜릿 케이크"],
      told: ["food"],
      taste: ["sweet", "low_abv", "fake_sweet"],
      bud: [1, 2],
    },
    {
      id: "hike",
      who: ["gwangsu", "yongsik"],
      l: ["산악회 뒤풀이인데 내가 쏘기로 했어요. {food} 집이고, 다들 소주파야."],
      food: ["곱창", "오리구이", "삼겹살"],
      told: ["food"],
      taste: ["heavy", "red_only", "any"],
      bud: [2, 3],
    },
    {
      id: "daughter",
      who: ["gwangsu", "kisuk", "yongsik"],
      l: ["딸이 석 달 만에 집에 와요. 요즘 애들은 뭘 마시나? {food} 해 놓을 건데."],
      food: ["갈비찜", "고등어구이", "해물파전"],
      told: ["food"],
      taste: ["light", "bubbles", "sweet"],
      bud: [2, 3],
    },
    {
      id: "fishing",
      who: ["gwangsu", "taeho"],
      l: ["오늘 낚시에서 대박 났어요. 바로 {food} 할 거예요!"],
      food: ["회", "고등어구이", "조개찜"],
      told: ["food"],
      taste: ["any", "light", "white_only"],
      bud: [2, 3],
    },
    {
      id: "client",
      who: ["harin", "yuna", "hyunwoo"],
      g: "gift",
      l: ["큰 프로젝트가 끝나서 고마운 클라이언트께 드리려고요. 센스 있어 보였으면 해요."],
      taste: ["any", "bubbles"],
      bud: [3, 4],
      n: [gift(2)],
      exp: "mid",
    },
    {
      id: "opening",
      who: ["taeho", "marco", "seoyeon"],
      g: "gift",
      l: ["친구가 가게를 열었어요. 개업 축하로 줄 건데, 펑 터뜨릴 수 있으면 좋겠어요."],
      taste: ["bubbles"],
      bud: [2, 3, 4],
      told: ["taste"],
      exp: "new",
      tip: "샴페인은 샹파뉴 지방에서 만든 것만. 크레망과 카바는 비슷한 방식인데 훨씬 싸요.",
    },
    {
      id: "bench",
      who: ["taeho", "gwangsu"],
      g: "solo",
      l: ["몇 달 매달린 식탁을 오늘 납품했어요. 혼자 조용히 한잔하려고요."],
      taste: ["heavy", "red_only", "fake_sweet"],
      bud: [2, 3, 4],
    },
    {
      id: "picnic",
      who: ["harin", "seoyeon", "eunbi"],
      l: ["내일 비 그치면 한강 가려고요. {food} 싸 갈 거예요."],
      food: ["샐러드", "후라이드치킨", "초밥"],
      told: ["food"],
      taste: ["light", "bubbles", "low_abv"],
      bud: [1, 2],
    },
    {
      id: "vegan",
      who: ["harin", "jiwon", "seoyeon"],
      l: ["채식하는 친구가 놀러 와요. {food} 차릴 건데 뭐가 어울려요?"],
      food: ["샐러드", "버섯 요리", "비빔밥과 나물"],
      told: ["food"],
      taste: ["any", "light", "no_tannin"],
      bud: [2, 3],
    },
    {
      id: "exroom",
      who: ["minji", "harin", "yuna"],
      l: ["룸메이트랑 싸웠는데 화해하려고요. 걔가 {food} 좋아해요."],
      food: ["마라탕", "크림 파스타", "양념치킨", "초콜릿 케이크"],
      told: ["food"],
      taste: ["sweet", "any", "fake_sweet"],
      bud: [1, 2],
    },
    {
      id: "movie",
      who: ["minji", "jiwon", "doyun"],
      g: "solo",
      l: ["새벽에 영화 한 편 보려고요. {food}랑 마실 가벼운 거요."],
      food: ["치즈 플래터", "피자", "후라이드치킨"],
      told: ["food"],
      taste: ["light", "any", "low_abv"],
      bud: [1, 2],
    },
    {
      id: "advisor",
      who: ["minji", "doyun"],
      g: "gift",
      l: ["지도 교수님 퇴임식이에요. 연구실에서 돈을 모았어요."],
      taste: ["any"],
      bud: [4, 5],
      n: [gift(3)],
      exp: "new",
      tip: "함께 준비한 큰 선물이면 이름만 대도 아는 산지가 좋아요. 바롤로, 샤블리 그랑 크뤼, 샴페인처럼요.",
    },
    {
      id: "steak1",
      who: ["taeho", "jiwon", "hyunwoo"],
      l: ["{food}를 처음 구워 봐요. 유튜브 열 번 봤어요. 와인도 제대로 갖추고 싶어요."],
      food: ["소고기 구이", "양고기", "오리구이"],
      told: ["food"],
      taste: ["any", "heavy", "no_tannin"],
      bud: [2, 3],
    },
    {
      id: "old",
      who: ["yongsik", "kisuk", "soonja"],
      l: ["사십 년 된 친구가 온다네. {food} 놓고 옛날얘기 할 거요."],
      food: ["족발", "오리구이", "곱창"],
      told: ["food"],
      taste: ["any", "heavy", "no_tannin"],
      bud: [2, 3],
    },
    {
      id: "grape",
      who: ["marco", "yuna", "kisuk", "taeho"],
      l: ["카베르네는 이제 질렸어요. 안 마셔 본 레드 있을까요?"],
      taste: ["red_only"],
      told: ["taste"],
      bud: [2, 3, 4],
      n: [
        { k: "grape", hasnt: ["카베르네"], w: 40, bad: "이거 카베르네잖아요", good: "이 품종은 처음이에요" },
      ],
      exp: "mid",
      tip: "카베르네가 지겨우면 템프라니요, 산지오베제, 시라, 네비올로로 넘어가 보세요.",
    },
    {
      id: "island",
      who: ["eunbi", "harin", "gwangsu", "seoyeon"],
      l: ["다음 달에 바닷가로 가요. 기분 먼저 내고 싶어요. {food} 사 놨어요."],
      food: ["조개찜", "랍스터", "초밥"],
      told: ["food"],
      taste: ["light", "bubbles", "white_only"],
      bud: [2, 3, 4],
    },
    {
      id: "cold",
      who: ["harin", "minji", "eunbi"],
      l: ["밖에 너무 춥죠. {food} 배달시키고 이불 속에서 마실 거예요."],
      food: ["마라탕", "탕수육", "갈비찜"],
      told: ["food"],
      taste: ["any", "sweet", "fake_sweet"],
      bud: [1, 2],
    },
    {
      id: "cook",
      who: ["taeho", "marco", "soonja"],
      l: ["요리하면서 반은 붓고 반은 마실 거예요. 메뉴는 {food}."],
      food: ["토마토 파스타", "버섯 요리", "갈비찜"],
      told: ["food"],
      taste: ["red_only", "any"],
      bud: [1, 2],
      n: [
        {
          k: "price",
          lo: 1,
          hi: 2,
          w: 20,
          bad: "냄비에 붓기에는 아까워요",
          good: "부담 없이 냄비에도 부었어요",
        },
      ],
      tip: "요리에 넣을 와인은 비쌀 필요가 없어요. 그냥 마셔도 괜찮은 정도면 충분해요.",
    },
    {
      id: "blind",
      who: ["yuna", "marco", "kisuk", "gwangsu"],
      l: ["동호회에서 눈 가리고 나라 맞히기를 한대요. {country} 와인으로 한 병 가져가야 해요."],
      ct: ["스페인", "독일", "호주", "포르투갈", "미국", "칠레"],
      taste: ["any", "heavy", "light"],
      bud: [2, 3],
      exp: "pro",
    },
    {
      id: "doctor",
      who: ["gwangsu", "kisuk", "soonja"],
      l: ["요즘 술을 줄이는 중이에요. {food}에 딱 한 잔만 할 건데."],
      food: ["고등어구이", "비빔밥과 나물", "회"],
      told: ["food"],
      taste: ["low_abv", "light"],
      bud: [1, 2],
    },
    {
      id: "wedding",
      who: ["harin", "taeho", "seoyeon"],
      l: ["친구 결혼식 뒤풀이를 제가 준비해요. {food}가 나오고, 건배할 와인이 필요해요."],
      food: ["후라이드치킨", "피자", "초밥"],
      told: ["food"],
      taste: ["bubbles"],
      bud: [2, 3],
    },
    {
      id: "late",
      who: ["minji", "gwangsu", "taeho", "harin"],
      l: ["죄송해요, 막차 놓쳤어요. 온 김에 한 병 살게요. 집에 {food} 있어요."],
      food: ["피자", "치즈 플래터", "족발", "양념치킨"],
      told: ["food"],
      taste: ["any", "no_tannin", "light", "heavy"],
      bud: [1, 2, 3],
    },
  ];
  TASTES.any2 = {
    say: ["단 것도 좋고, 진한 것도 괜찮아요.", "디저트처럼 마시는 것도 좋아해요."],
    n: [],
    tip: "",
  };
  const P1 = [
    c("sweet", 3, 5, 18, "술 못하는 친구들이 쓰다고 하네요", "달콤해서 술 약한 친구들이 좋아해요"),
    c("abv", 0, 11, 9, "술 약한 친구들에게는 도수가 높아요", ""),
    c("tannin", 0, 2, 14, "", ""),
  ];
  const P2 = [
    c("sweet", 1, 2, 18, "술 좋아하는 친구들에게는 너무 달아요", "안 달아서 술 좋아하는 친구들이 반겨요"),
    c("body", 3, 5, 14, "애주가들에게는 심심해요", ""),
    c("abv", 12.5, 99, 9, "도수가 약해서 싱겁대요", ""),
  ];
  function viol(n, w) {
    if (n.is) return n.is.includes(w[n.k]) ? 0 : n.w;
    if (n.not) return n.not[w[n.k]] ? n.w : 0;
    if (n.eq) return w[n.k] === n.eq ? 0 : n.w;
    if (n.hasnt) return n.hasnt.some((g) => w[n.k].includes(g)) ? n.w : 0;
    if (n.has) return n.has.some((g) => w[n.k].includes(g)) ? 0 : n.w;
    const v = w[n.k];
    if (v < n.lo) return (n.lo - v) * (n.wl ?? n.w);
    if (v > n.hi) return (v - n.hi) * n.w;
    return 0;
  }
  function score(needs, w) {
    let s = 100;
    const bad = [],
      good = [];
    for (const n of needs) {
      const v = viol(n, w);
      if (v > 0) {
        s -= v;
        bad.push([v, (n.k === "price" && w.price < n.lo ? n.badl : n.bad) || ""]);
      } else if (n.good) good.push(n.good);
    }
    bad.sort((a, b) => b[0] - a[0]);
    return { s: Math.max(0, Math.round(s)), bad: bad.map((b) => b[1]).filter(Boolean), good };
  }
  const foodNeed = (f) => [
    { k: "food", has: FOODS[f].t, w: 22, bad: `${f}${jo(f, "과", "와")} 딱 붙는 느낌은 아니에요`, good: "" },
    ...FOODS[f].n,
  ];
  function jo(s, a, b) {
    const k = s.charCodeAt(s.length - 1) - 0xac00;
    return k >= 0 && k < 11172 && k % 28 ? a : b;
  }
  function fill(l, food, ct, sw) {
    const f = (sw && sw[food]) || food || "";
    let o = l.replace("{country}", ct || "");
    return o.replace(
      /\{food\}(이랑|랑|에|예요|을|를)?/g,
      (m, p) =>
        f +
        (p === "랑" || p === "이랑" ? jo(f, "이랑", "랑") : p === "예요" ? jo(f, "이에요", "예요") : p || ""),
    );
  }
  function make(r, s, opt = {}) {
    const food = opt.food || (s.food && pick(r, s.food)),
      taste = opt.taste || (s.taste && pick(r, s.taste)),
      bud = opt.bud || pick(r, s.bud),
      ct = s.ct && pick(r, s.ct),
      told = new Set(s.told || []);
    const T = taste && TASTES[taste];
    /* 숨은 사정 하나: 첫날 밤과 두 병 손님에게는 없다 */
    const dims =
        s.two || NOX[s.id]
          ? []
          : s.g === "gift"
            ? ["avoid"]
            : s.g === "solo"
              ? ["avoid", "when"]
              : ["with", "avoid", "when"],
      xd = !opt.plain && dims.length && r() < (opt.xp ?? 0.7) ? pick(r, dims) : null,
      xt = xd && pick(r, EXTRA[xd].a);
    const base = [
      ...(xt ? xt.n : []),
      ...(food ? foodNeed(food) : []),
      ...(T ? T.n : []),
      ...price(bud),
      ...(s.n || []),
    ];
    if (ct)
      base.push({
        k: "country",
        eq: ct,
        w: 45,
        bad: `${ct} 와인이 그리웠던 건데…`,
        good: `그 여행이 바로 떠올라요`,
      });
    const mv = new Map();
    for (const n of base) {
      const key = n.k + (n.is || n.not || n.eq || n.has || n.hasnt ? "x" + JSON.stringify(n) : "");
      const o = mv.get(key);
      if (o && n.lo !== undefined) {
        const lo = Math.max(o.lo, n.lo),
          hi = Math.min(o.hi, n.hi);
        if (lo > hi) return null;
        mv.set(key, {
          ...(n.w > o.w ? n : o),
          lo,
          hi,
          w: Math.max(o.w, n.w),
          good: n.good || o.good,
          bad: n.bad || o.bad,
        });
      } else mv.set(key, n);
    }
    const needs = [...mv.values()],
      exp = s.exp || pick(r, ["new", "mid", "mid"]);
    const a = {
      taste: T
        ? pick(r, T.say)
        : s.two
          ? "반반이에요. 한 병은 달달하고 순한 거, 한 병은 제대로 된 거요."
          : "무난한 거요.",
      food: food
        ? `${(s.swap && s.swap[food]) || food}${jo(food, "이요", "요")}.`
        : s.two
          ? "피자랑 치킨을 시킬 거예요."
          : s.id === "book"
            ? "안주 없이요. 책이 안주죠."
            : pick(r, ["음식은 아직 안 정했어요.", "따로 음식은 없어요. 와인만요."]),
      budget: pick(r, BUDGET[bud].say),
      exp: pick(r, EXP[exp]),
      fav: FAV[taste] || "달달한 거 한 번, 진한 거 한 번이요.",
    };
    for (const d of ["with", "avoid", "when"])
      a[d] =
        xd === d
          ? xt.say
          : s.two && d === "with"
            ? "친구 여섯 명이요. 절반은 술을 못해요."
            : pick(r, PLAIN[d][s.g] || PLAIN[d]._);
    return {
      id: s.id,
      who: opt.who || pick(r, s.who),
      line: fill(pick(r, s.l), food, ct, s.swap) + (xd ? " " + pick(r, EXTRA[xd].hint) : ""),
      x: xd,
      xtip: xt ? xt.tip : "",
      needs: s.two ? null : needs,
      two: !!s.two,
      parts: s.two
        ? [
            [...P1, ...price(bud)],
            [...P2, ...price(bud)],
          ]
        : null,
      ans: a,
      told: [...told].filter((t) => t !== "budget0"),
      food,
      taste,
      bud,
      ct,
      tip:
        s.tip ||
        (food && FOODS[food].tip) ||
        (T && T.tip) ||
        "술 약한 사람에게는 달고 도수 낮은 것, 애주가에게는 안 달고 바디 있는 것.",
    };
  }
  function solvable(cu, stock) {
    const ok = (n) => stock.filter((w) => score(n, w).s >= 85).length;
    return cu.two ? ok(cu.parts[0]) >= 1 && ok(cu.parts[1]) >= 2 : ok(cu.needs) >= 2;
  }
  const byId = Object.fromEntries(S.map((s) => [s.id, s]));
  const NOX = { propose: 1, forgot: 1, photo: 1, fan: 1, grape: 1, opening: 1 };
  const FIRST = [
    ["prof", "minji"],
    ["sashimi", "gwangsu"],
    ["beef", "taeho"],
    ["party", "harin"],
  ];
  /* 밤마다 다른 일 */
  const EV = [null, null, null, "press", "dark", "fest", "rush"];
  const event = (n) => (n < 3 ? null : EV[((n - 3) % 5) + 3] || null);
  function night(n, stock, seed, avail, skip = [], ev = event(n), plus = 0) {
    const r = rng(seed * 131 + n * 7919),
      out = [],
      av = avail || [...new Set(S.flatMap((s) => s.who))];
    const size = Math.min(
        8,
        plus * (n > 1) + (n === 1 ? 4 : Math.min(6, 4 + Math.floor(n / 3))) + (ev === "fest" ? 2 : 0),
      ),
      many = av.length >= size;
    const add = (s, who) => {
      const w = who ? [who] : s.who.filter((x) => av.includes(x) && !(many && out.some((o) => o.who === x)));
      if (!w.length || w[0] === undefined || (who && !av.includes(who))) return false;
      for (let t = 0; t < 40; t++) {
        const cu = make(r, s, { who: pick(r, w), plain: n === 1, xp: n === 2 ? 0.5 : 0.75 });
        if (cu && solvable(cu, stock) && !out.some((o) => o.id === cu.id)) {
          out.push(cu);
          return true;
        }
      }
      return false;
    };
    if (n === 1) FIRST.forEach(([i, w]) => add(byId[i], w));
    const bag = [...S];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    for (const s of bag) {
      if (out.length >= size) break;
      if (!skip.includes(s.id)) add(s);
    }
    for (const s of bag) {
      if (out.length >= size) break;
      add(s);
    }
    /* 같은 손님이 연달아 오지 않게 */ for (let i = 1; i < out.length; i++)
      if (out[i].who === out[i - 1].who) {
        const j = out.findIndex((o, k) => k > i && o.who !== out[i - 1].who);
        if (j > 0) [out[i], out[j]] = [out[j], out[i]];
      }
    return out;
  }
  /* 세 접시에 세 병 */
  const MENU = [
    ["굴", "소고기 구이", "과일 타르트"],
    ["샐러드", "양고기", "초콜릿 케이크"],
    ["회", "갈비찜", "과일 타르트"],
    ["조개찜", "오리구이", "초콜릿 케이크"],
    ["초밥", "토마토 파스타", "과일 타르트"],
    ["후라이드치킨", "피자", "초콜릿 케이크"],
    ["해물파전", "곱창", "과일 타르트"],
    ["랍스터", "버섯 요리", "초콜릿 케이크"],
  ];
  function course(r, stock, who) {
    for (let t = 0; t < 30; t++) {
      const m = pick(r, MENU),
        parts = m.map((f) => [
          ...foodNeed(f),
          { k: "price", lo: 1, hi: 4, w: 20, bad: "한 병에 너무 비싸요", good: "" },
        ]);
      if (!parts.every((p) => stock.some((w) => score(p, w).s >= 80))) continue;
      return {
        id: "course",
        who,
        line: `오늘은 집에서 코스 요리를 해요. ${m[0]} 먼저, 다음은 ${m[1]}, 마지막은 ${m[2]}. 접시마다 한 병씩 세 병 골라 주세요!`,
        x: null,
        xtip: "",
        needs: null,
        two: true,
        parts,
        pl: m.map((f, i) => `${["첫", "둘째", "셋째"][i]} 접시, ${f}`),
        ans: {
          taste: "음식에 맞추고 싶어요. 제 취향은 나중에요.",
          food: "세 접시요.",
          budget: "한 병에 10만 원은 안 넘게요.",
          exp: "코스에 맞춰 보는 건 처음이에요.",
          fav: "식당에서 접시마다 바뀌는 게 멋있었어요.",
          with: "친구 셋이요. 다들 잘 먹어요.",
          avoid: "순서대로 점점 진해지면 좋겠어요.",
          when: "오늘 저녁에 바로요.",
        },
        told: ["food"],
        taste: null,
        food: null,
        bud: 3,
        ct: null,
        tip: "코스는 가벼운 것에서 묵직한 것으로, 안 단 것에서 단 것으로. 디저트에는 디저트보다 단 와인을 내요.",
      };
    }
    return null;
  }
  /* 메뉴가 바뀐 같은 손님 */
  function twist(r, cu, stock) {
    const s = byId[cu.id];
    if (!s || !s.food || s.food.length < 2 || s.swap || cu.two || cu.x) return null;
    for (const f of s.food.filter((f) => f !== cu.food))
      for (let t = 0; t < 6; t++) {
        const n = make(r, s, { who: cu.who, food: f, taste: cu.taste, bud: cu.bud, plain: true });
        if (n && solvable(n, stock)) {
          const best = stock.filter((w) => score(cu.needs, w).s >= 85),
            still = best.filter((w) => score(n.needs, w).s >= 85);
          if (still.length < best.length * 0.6) return n;
        }
      }
    return null;
  }
  function combos() {
    let n = 0;
    for (const s of S)
      n += s.two
        ? 1
        : (s.food?.length || 1) *
          (s.taste?.length || 1) *
          (s.bud?.length || 1) *
          (s.ct?.length || 1) *
          (s.two || NOX[s.id] ? 1 : 1 + (s.g === "gift" ? 5 : s.g === "solo" ? 9 : 13));
    return n;
  }
  root.WN = {
    S,
    FOODS,
    TASTES,
    PRICE,
    score,
    make,
    night,
    solvable,
    combos,
    rng,
    jo,
    byId,
    event,
    course,
    twist,
  };
})(typeof window !== "undefined" ? window : globalThis);
