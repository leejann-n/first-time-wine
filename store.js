/* 가게에서 살 수 있는 것들. [이름표, 이름, 값, 한마디] */
(function () {
  const DECO = {
    shelf: [
      "진열장",
      [
        ["oak", "참나무 진열장", 0, "처음부터 함께한 따뜻한 나무색"],
        ["walnut", "호두나무 진열장", 40000, "짙고 차분한 서재 같은 느낌"],
        ["white", "새하얀 진열장", 60000, "라벨 색이 제일 잘 보여요"],
        ["rose", "장밋빛 진열장", 90000, "로제 와인 한 잔 같은 색"],
        ["green", "초록 앤티크 진열장", 90000, "금빛 테두리를 두른 오래된 멋"],
      ],
    ],
    counter: [
      "카운터",
      [
        ["wood", "원목 카운터", 0, "태호 손님이 칭찬한 참나무"],
        ["marble", "흰 대리석", 50000, "잔을 내려놓는 소리부터 달라요"],
        ["terrazzo", "테라조", 50000, "알록달록 돌 조각이 콕콕"],
        ["tile", "초록 타일", 70000, "유럽 골목 바에 온 기분"],
        ["black", "금빛 검은 대리석", 90000, "금이 번개처럼 지나가요"],
      ],
    ],
    view: [
      "창밖",
      [
        ["alley", "비 오는 골목", 0, "네온이 젖은 길에 번져요"],
        ["snow", "눈 오는 골목", 60000, "눈사람이 가게를 지켜 줘요. 진짜 눈이 내려요"],
        ["sakura", "벚꽃 핀 밤길", 80000, "꽃잎이 창가로 흩날려요"],
        ["river", "한강 야경", 100000, "다리 불빛이 물 위에 길게 늘어져요"],
        ["star", "별 쏟아지는 포도밭", 100000, "도시에서는 못 보는 은하수"],
      ],
    ],
    light: [
      "조명",
      [
        ["warm", "전구색", 0, "누구나 좋아 보이는 빛"],
        ["candle", "촛불색", 30000, "은은하고 조금 비밀스러운 밤"],
        ["moon", "달빛색", 40000, "맑고 차분한 푸른빛"],
        ["neon", "네온 핑크", 70000, "새벽까지 놀고 싶은 색"],
      ],
    ],
    props: [
      "소품",
      [
        ["clock", "열두시 반 시계", 25000, "언제나 열두시 반을 가리켜요"],
        ["plant", "몬스테라 화분", 30000, "물은 일주일에 한 번. 와인은 주지 마세요"],
        ["globe", "스노볼", 35000, "안에 작은 와인가게가 있어요"],
        ["photos", "단골 사진", 40000, "제일 친한 단골 세 명의 사진이 걸려요"],
        ["lp", "턴테이블", 80000, "가게에 재즈가 흘러요. 소리를 켜 보세요"],
      ],
    ],
    cat: [
      "고양이",
      [
        ["none", "그냥 고양이", 0, "있는 그대로 완벽해요"],
        ["bow", "빨간 나비넥타이", 15000, "영업부장 고양이"],
        ["glasses", "금테 안경", 15000, "라벨을 읽는 척해요"],
        ["beret", "빨간 베레모", 20000, "파리에서 왔냐고들 물어요"],
        ["chef", "요리사 모자", 25000, "요리는 못해요"],
        ["crown", "왕관", 100000, "사실 이 가게 주인은 고양이예요"],
      ],
    ],
  };
  const GEAR = [
    [
      "loupe",
      "돋보기",
      50000,
      "라벨 탐정에서 사진이 더 넓게 보이고, 틀려도 점수를 덜 잃어요",
      '<circle cx="42" cy="42" r="25" fill="#dff0ff" stroke="#15131c" stroke-width="5"/><path d="M60 60L84 84" stroke="#a8663d" stroke-width="12" stroke-linecap="round"/><path d="M30 36a14 14 0 0112-10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
    ],
    [
      "pad",
      "주문 받는 수첩",
      60000,
      "단체 주문을 외울 시간이 6초 늘어요",
      '<rect x="24" y="14" width="52" height="72" rx="6" fill="#fff" stroke="#15131c" stroke-width="4"/><rect x="24" y="14" width="52" height="14" fill="#d72f52" stroke="#15131c" stroke-width="4"/><path d="M34 42h32M34 54h32M34 66h20" stroke="#9aa5ba" stroke-width="4"/><path d="M60 78L84 50" stroke="#ffb648" stroke-width="8" stroke-linecap="round"/>',
    ],
    [
      "bell",
      "택시 부르는 종",
      60000,
      "막차 손님이 10초 더 기다려 줘요",
      '<path d="M20 66a30 30 0 0160 0z" fill="#ffc95e" stroke="#15131c" stroke-width="4"/><rect x="14" y="66" width="72" height="11" rx="5" fill="#7a4a30" stroke="#15131c" stroke-width="4"/><circle cx="50" cy="31" r="6" fill="#d72f52" stroke="#15131c" stroke-width="4"/><path d="M34 56a18 18 0 0110-12" stroke="#fff3cf" stroke-width="5" fill="none" stroke-linecap="round"/>',
    ],
    [
      "glass",
      "크리스털 잔",
      70000,
      "따르기에서 점선이 늘 보이고, 조금 빗나가도 만점이에요",
      '<path d="M30 12h40q8 38-20 42Q22 50 30 12z" fill="#eaf4ff" stroke="#15131c" stroke-width="4"/><path d="M28 32h44q0 20-22 22Q28 52 28 32z" fill="#8e1f3c"/><path d="M50 54v28M34 86h32" stroke="#15131c" stroke-width="5" stroke-linecap="round"/><path d="M80 14l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffd166"/>',
    ],
    [
      "fridge",
      "와인 냉장고",
      80000,
      "온도 맞추기에서 정답이 있을 만한 구간을 알려 줘요",
      '<rect x="24" y="8" width="52" height="84" rx="6" fill="#39415c" stroke="#15131c" stroke-width="4"/><rect x="31" y="22" width="38" height="62" rx="3" fill="#bfe3ff"/><path d="M31 42h38M31 62h38" stroke="#15131c" stroke-width="3"/><circle cx="40" cy="35" r="5" fill="#8e1f3c"/><circle cx="52" cy="35" r="5" fill="#2f7a55"/><circle cx="60" cy="55" r="5" fill="#8e1f3c"/><circle cx="42" cy="55" r="5" fill="#e9cf83"/><circle cx="50" cy="76" r="5" fill="#2f7a55"/><path d="M34 15h12" stroke="#7fe0ac" stroke-width="4"/>',
    ],
    [
      "tap",
      "시음 기계",
      90000,
      "이 잔은 누구?에서 단서 세 개를 보고 시작해요",
      '<rect x="22" y="14" width="56" height="34" rx="7" fill="#c7cfe0" stroke="#15131c" stroke-width="4"/><path d="M36 48v10M50 48v10M64 48v10" stroke="#15131c" stroke-width="6"/><circle cx="36" cy="30" r="6" fill="#8e1f3c"/><circle cx="50" cy="30" r="6" fill="#e9cf83"/><circle cx="64" cy="30" r="6" fill="#ef9a86"/><path d="M41 64h18q2 15-9 16-11-1-9-16z" fill="#8e1f3c" stroke="#15131c" stroke-width="3"/><path d="M50 80v8M42 90h16" stroke="#15131c" stroke-width="4"/>',
    ],
    [
      "deal",
      "도매상 계약서",
      110000,
      "밤마다 받는 공짜 상자에 와인이 두 병 더 들어 있어요",
      '<path d="M16 40l34-16 34 16v38L50 92 16 78z" fill="#d39a5c" stroke="#15131c" stroke-width="4" stroke-linejoin="round"/><path d="M16 40l34 14 34-14M50 54v38" stroke="#15131c" stroke-width="4" fill="none"/><path d="M42 8h16v12l6 10H36l6-10z" fill="#2f5d42" stroke="#15131c" stroke-width="3"/>',
    ],
    [
      "bar",
      "시음대",
      150000,
      "소문이 나서 밤마다 손님이 한 명 더 와요",
      '<rect x="12" y="46" width="76" height="12" rx="4" fill="#d9ab74" stroke="#15131c" stroke-width="4"/><path d="M22 58v32M78 58v32M22 76h56" stroke="#15131c" stroke-width="5"/><path d="M26 22h13q1 12-6 13-8-1-7-13zM61 22h13q1 12-6 13-8-1-7-13z" fill="#e9cf83" stroke="#15131c" stroke-width="3"/><path d="M33 35v10M68 35v10" stroke="#15131c" stroke-width="3"/><rect x="45" y="12" width="10" height="33" rx="3" fill="#2f5d42" stroke="#15131c" stroke-width="3"/>',
    ],
  ];
  const LOC = [
    ["골목 가게", 0, "처음 문을 연 곳. 빗소리가 제일 잘 들려요", "월세 30,000원", 30000],
    ["2층 와인바", 400000, "벽돌 벽과 벨벳 커튼, 넓은 창", "손님 1명 더, 번 돈 20% 더. 월세 70,000원", 70000],
    [
      "지하 셀러",
      1000000,
      "돌벽 아치 아래 오크통이 잠든 곳",
      "손님 2명 더, 번 돈 50% 더. 월세 120,000원",
      120000,
    ],
  ];
  window.STORE = {
    DECO,
    GEAR,
    LOC,
    TABS: [...Object.entries(DECO).map(([k, v]) => [k, v[0]]), ["gear", "장비"], ["loc", "가게 넓히기"]],
  };
})();
