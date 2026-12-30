{
  const $ = (i) => document.getElementById(i),
    G = window.WN,
    el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    };
  const won = (n) => Math.round(n).toLocaleString("ko-KR") + "원",
    calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const P = {
    minji: ["민지", "대학원생"],
    hyunwoo: ["현우", "회사원"],
    soonja: ["순자", "동네 어르신"],
    yongsik: ["용식", "은퇴한 선생님"],
    seoyeon: ["서연", "꽃집 주인"],
    taeho: ["태호", "목수"],
    jiwon: ["지원", "개발자"],
    marco: ["마르코", "식당 주방장"],
    gwangsu: ["광수", "등산 동호회장"],
    yuna: ["유나", "변호사"],
    doyun: ["도윤", "대학 조교"],
    harin: ["하린", "디자이너"],
    kisuk: ["기석", "부장님"],
    eunbi: ["은비", "사진작가"],
  };
  const ART = [
    "minji",
    "gwangsu",
    "taeho",
    "harin",
    "hyunwoo",
    "soonja",
    "yongsik",
    "seoyeon",
    "jiwon",
    "marco",
    "yuna",
    "doyun",
    "kisuk",
    "eunbi",
  ]; /* 그림이 준비된 손님. 새 손님 그림(이름_calm/happy/sad.webp)을 넣으면 여기에 추가 */
  const TY = ["레드", "화이트", "스파클링", "로제", "오렌지", "디저트", "주정강화"],
    Q = {
      taste: ["취향", `어떤 맛을 좋아하세요?`],
      food: ["음식", "뭐랑 드실 거예요?"],
      budget: ["예산", "예산은 어느 정도세요?"],
      exp: ["경험", "와인 자주 드세요?"],
      with: ["누구와", "누구와 드세요?"],
      avoid: ["피할 것", "피하고 싶은 게 있으세요?"],
      when: ["마실 때", "언제 어떻게 드실 거예요?"],
      fav: ["좋았던 와인", "맛있었던 와인 있으세요?"],
    };
  /* 레벨: 점수가 그대로 경험치. 오를 때마다 능력 하나를 고르고 새 손님이 온다 */
  const need = (l) => 50 * (l - 1) * (l + 2);
  const lvl = () => {
    let l = 1;
    while (S.rep >= need(l + 1)) l++;
    return l;
  };
  const PK = {
    ask: ["한마디 더", "손님마다 질문을 한 번 더 할 수 있어요", 2],
    half: ["직감", "밤마다 한 번, 안 맞는 와인을 흐리게 지워 줘요", 3],
    taste: ["미리 보기", "밤마다 한 번, 이 와인을 건네면 어떤 반응일지 미리 봐요", 3],
    ear: ["눈치", "손님에게 숨은 사정이 있으면 물어볼 질문이 반짝여요", 1],
    tip: ["장사 수완", "번 돈이 15% 늘어요", 4],
    disc: ["단골 도매상", "와인을 10% 싸게 들여와요", 3],
    offer: ["넓은 거래처", "밤마다 새 와인을 3병 더 보여 줘요", 2],
    xp: ["배우는 자세", "경험치를 10% 더 얻어요", 3],
    candle: ["촛불의 달인", "정전이 된 밤에도 맛 메모가 보여요", 1],
  };
  const pk = (k) => S.pk[k] || 0;
  const asksMax = () => (ev === "rush" ? 1 : 2) + pk("ask");
  const COME = [
    "hyunwoo",
    "soonja",
    "jiwon",
    "yongsik",
    "seoyeon",
    "marco",
    "doyun",
    "yuna",
    "kisuk",
    "eunbi",
  ];
  const crowd = () => [...ART.slice(0, 4), ...COME.slice(0, Math.max(0, lvl() - 1) * 2)];
  const comeAt = (k) => (COME.includes(k) ? Math.floor(COME.indexOf(k) / 2) + 2 : 1);
  /* 다섯 번째 밤마다 소믈리에 시험. 합격하면 배지와 함께 가게가 달라진다 */
  const EX = [
    [60, "새싹 배지", "가게에 고양이가 살기 시작했어요", "🌱"],
    [68, "브론즈 배지", "천장에 전구를 달았어요", "🥉"],
    [74, "실버 배지", "카운터에 꽃이 놓였어요", "🥈"],
    [80, "골드 배지", "창가에 네온 간판을 켰어요", "🥇"],
    [85, "마스터 소믈리에", "카운터에 트로피가 놓였어요", "🏆"],
  ];
  const exam = () => EX[Math.min(S.ch, 4)];
  const starOf = (a) => (a >= 85 ? 3 : a >= 70 ? 2 : a >= 50 ? 1 : 0),
    grade = (s) => (s >= 95 ? "S" : s >= 85 ? "A" : s >= 70 ? "B" : s >= 50 ? "C" : "D");
  const starEl = (n, c = "") => {
    const d = el("div", "stars " + c);
    d.setAttribute("role", "img");
    d.setAttribute("aria-label", `별 3개 중 ${n}개`);
    for (let i = 0; i < 3; i++) {
      const x = el("i", i < n ? "on" : "", "★");
      x.style.animationDelay = 0.25 + i * 0.28 + "s";
      d.append(x);
    }
    return d;
  };
  /* 업적 */
  const AC = [
    ["perfect", "완벽한 한 병", "손님에게 100점 받기", (c) => c.s === 100],
    ["str3", "물 흐르듯", "3명 연속 85점 넘기기", () => streak >= 3],
    ["str6", "오늘은 내가 신", "6명 연속 85점 넘기기", () => streak >= 6],
    ["two", "두 병도 거뜬", "두 병 손님에게 90점 받기", (c) => c.two && c.s >= 90],
    ["find1", "귀가 밝은 주인", "숨은 사정 처음 알아내기", () => S.fnd >= 1],
    ["find10", "마음을 읽는 주인", "숨은 사정 10번 알아내기", () => S.fnd >= 10],
    ["reg1", "첫 단골", "단골 한 명 만들기", () => Object.keys(S.reg).length >= 1],
    ["reg7", "북적북적", "단골 7명 만들기", () => Object.keys(S.reg).length >= 7],
    ["reg14", "모두의 가게", "단골 14명 만들기", () => Object.keys(S.reg).length >= 14],
    [
      "story",
      "마지막 이야기",
      "한 손님의 이야기를 끝까지 듣기",
      () => Object.values(S.reg).some((n) => n >= 5),
    ],
    ["own50", "작은 셀러", "와인 80종 모으기", () => S.own.length >= 80],
    ["own100", "진열장이 모자라", "와인 150종 모으기", () => S.own.length >= 150],
    ["own200", "도매상도 놀란", "와인 300종 모으기", () => S.own.length >= 300],
    ["tips25", "공부하는 주인", "배운 것 25개 모으기", () => S.tips.length >= 25],
    ["nat8", "세계 여행", "8개 나라 와인 팔기", () => new Set(S.sold.map((i) => W[i].country)).size >= 8],
    ["typ", "골고루", "와인 7종류를 모두 팔아 보기", () => new Set(S.sold.map((i) => W[i].type)).size >= 7],
    ["earn", "부자 될 준비", "모두 합쳐 100만 원 벌기", () => S.earn >= 1e6],
    ["s3", "별이 쏟아지는 밤", "별 3개로 밤 마치기", () => S.s3 >= 1],
    ["s35", "별자리", "별 3개 밤 5번", () => S.s3 >= 5],
    ["dark3", "어둠 속의 소믈리에", "정전된 밤에 별 2개 넘기기", () => S.dk >= 1],
    ["ex1", "합격입니다", "소믈리에 시험 처음 합격하기", () => S.ch >= 1],
    ["one", "한 번에 합격", "두 번째 시험부터 한 번에 붙기", () => S.first >= 1],
    ["ex5", "마스터", "마스터 소믈리에 되기", () => S.ch >= 5],
    ["m6", "별일 다 있네", "특별한 손님 6종류 만나기", () => Object.keys(S.sm).length >= 6],
    ["m12", "산전수전 다 겪은 주인", "특별한 손님 12종류 모두 만나기", () => Object.keys(S.sm).length >= 12],
    ["pour", "한 방울도 안 흘려요", "따르기에서 95점 넘기기", () => S.mb.pour >= 95],
    ["ox", "걸어 다니는 와인 사전", "아는 척 대결 전부 맞히기", () => S.mb.ox >= 100],
    ["duel", "길 건너도 인정", "어느 쪽이 더? 다섯 판 다 이기기", () => S.mb.duel >= 100],
    ["blind", "혀에 도서관", "단서 두 개로 와인 맞히기", () => S.mb.blind >= 100],
    ["memo", "메모는 필요 없어요", "단체 주문 전부 외우기", () => S.mb.memo >= 100],
    ["chat", "말동무", "손님과 잡담 10번 하기", () => Object.values(S.bond).reduce((a, b) => a + b, 0) >= 10],
    ["deco1", "우리 가게 새 단장", "가게 물건 처음 사기", () => S.hv.length >= 1],
    ["deco10", "인테리어 잡지에 나올 가게", "꾸미기 물건 10개 모으기", () => S.hv.length >= 10],
    ["gearall", "장비가 반이다", "장비 8개 모두 갖추기", () => S.gear.length >= 8],
    ["loc1", "2층으로", "2층 와인바 열기", () => S.ln >= 1],
    ["loc2", "지하의 비밀", "지하 셀러 열기", () => S.ln >= 2],
    ["rent3", "믿음직한 세입자", "월세 세 번 제때 내기", () => S.paid >= 3],
    ["ban3", "고양이의 조언", "반이에게 와인 세 번 추천받기", () => S.ask >= 3],
    ["tst", "나를 아는 사람", "와인 취향 테스트 해 보기", () => !!S.tst],
    ["stu5", "예습하는 주인", "와인 교실 도장 5개 모으기", () => Object.keys(S.stu).length >= 5],
    ["stu30", "교실 반장", "와인 교실 도장 30개 모으기", () => Object.keys(S.stu).length >= 30],
    ["stm9", "척척박사", "섞어 풀기에서 9개 넘게 맞히기", () => S.stm >= 9],
    ["own1000", "없는 게 없는 가게", "와인 1,000종 모으기", () => S.own.length >= 1000],
    ["own500", "와인 박물관", "와인 500종 모으기", () => S.own.length >= 500],
  ];
  const toast = (a, b) => {
    const t = el("div", "toast");
    t.append(el("i", "", "★"), el("div", "", ""));
    t.lastChild.append(el("small", "", a), el("b", "", b));
    $("toasts").append(t);
    setTimeout(() => t.classList.add("out"), 3600);
    setTimeout(() => t.remove(), 4200);
  };
  const achieve = (c = {}) => {
    let n = 0;
    for (const [k, t, , f] of AC)
      if (!S.ach[k] && f(c)) {
        S.ach[k] = S.night;
        S.cash += 5000;
        const d = n++;
        setTimeout(
          () => {
            toast("업적 달성, 5,000원", t);
            sfx.coin();
          },
          350 + d * 700,
        );
      }
    if (n) hud();
  };
  /* 오늘의 목표 */
  const GOALS = [
    ["평균 75점 넘기기", (l) => l.reduce((a, x) => a + x.s, 0) / l.length >= 75, 1],
    ["85점 넘는 손님 2명", (l) => l.filter((x) => x.s >= 85).length >= 2],
    ["스파클링 한 병 팔기", (l) => l.some((x) => x.ty.includes("스파클링"))],
    ["서로 다른 나라 와인 3병 팔기", (l) => new Set(l.flatMap((x) => x.ct)).size >= 3],
    ["숨은 사정 알아내기", (l) => l.some((x) => x.found)],
    ["특별한 손님에게 85점 받기", (l) => l.some((x) => x.mode && x.s >= 85)],
    ["0점대 손님 없이 끝내기", (l) => l.every((x) => x.s >= 10), 1],
    ["화이트 한 병 팔기", (l) => l.some((x) => x.ty.includes("화이트"))],
    ["90점 넘는 손님 연속 2명", (l) => l.some((x, i) => i && x.s >= 90 && l[i - 1].s >= 90)],
  ];
  const goal = () => (S.night === 1 ? GOALS[1] : GOALS[(S.seed + S.night * 3) % GOALS.length]);
  /* 단골 이야기: 마음에 든 횟수가 1, 3, 5번이 되면 열린다 */
  const STORY = {
    minji: [
      "교수님은 와인 라벨을 한참 읽으셨대요. 그러고는 처음으로 논문 얘기가 아닌 얘기를 하셨다고, 민지가 웃었어요.",
      "사실 민지는 비 오는 날에만 연구실을 일찍 나와요. 빗소리가 핑계가 되어 준대요.",
      "민지가 논문 감사의 말에 한 줄을 넣었어요. '새벽 열두시 반의 와인가게에게.'",
    ],
    gwangsu: [
      "광수는 산 정상에서 와인을 딴 적이 있대요. 오프너를 두고 가서 등산 스틱으로 코르크를 밀어 넣었다고요.",
      "등산 동호회는 아내와 함께 만든 거래요. 이제는 광수 혼자 회장이에요. 배낭에는 늘 잔이 두 개 들어 있어요.",
      "오늘은 잔 하나를 가게에 두고 갔어요. '다음에 올 사람 쓰라고요. 이제 하나면 돼요.'",
    ],
    taeho: [
      "태호가 우리 가게 카운터를 쓱 만져 보더니 말했어요. '참나무네요. 잘 말린 거예요.'",
      "와인 통도 참나무로 만든다는 말에 태호의 눈이 커졌어요. 그날부터 와인을 '나무 맛'으로 외우기 시작했어요.",
      "태호가 진열장 한 칸을 새로 짜 왔어요. 뒷면에 작게 새겨져 있어요. '첫 단골 태호가.'",
    ],
    harin: [
      "하린은 와인을 맛보다 라벨로 기억해요. '그 초록색에 금박 있던 거요!'",
      "홈파티는 사실 혼자 상경한 친구들을 위한 거래요. 명절마다 열어서 벌써 6년째예요.",
      "하린이 우리 가게 간판을 그려 왔어요. 시곗바늘이 열두시 반을 가리키는 와인잔이에요.",
    ],
    hyunwoo: [
      "현우는 회식에서 늘 마지막까지 남는 사람이에요. '제가 원래 잘 못 일어나서요.' 사실은 다들 택시 타는 걸 보고 가는 거예요.",
      "현우의 사원증 뒤에는 증명사진이 하나 더 있어요. 밴드 하던 시절이래요. 머리가 어깨까지 와요.",
      "오늘은 넥타이를 풀고 왔어요. 다음 달에 작은 공연을 한대요. '사장님 자리는 맨 앞이에요.'",
    ],
    soonja: [
      "순자 할머니는 해마다 포도주를 담갔대요. 설탕을 얼마나 넣었냐고 물으니 '눈대중으로 많이'라고 하셨어요.",
      "담금주는 할아버지가 좋아하셨대요. 달다고 투덜대면서 꼭 한 잔 더 달라고 하셨다고요.",
      "마지막 남은 담금주 한 병을 들고 오셨어요. '이 집 진열장에 한 자리 줘요.'",
    ],
    yongsik: [
      "용식 선생님은 35년 동안 국어를 가르쳤어요. 라벨의 오타를 꼭 찾아내세요.",
      "제자들이 와인을 자꾸 선물하는데 맛을 몰라 미안했대요. 그래서 일흔에 와인을 배우기로 하셨어요.",
      "선생님이 와인 노트에 빨간 펜으로 적어 주셨어요. '참 잘했어요.'",
    ],
    seoyeon: [
      "서연은 꽃 이름으로 향을 말해요. 이 와인은 작약, 저 와인은 시든 장미래요.",
      "꽃집은 새벽 시장에 가야 해서 밤잠이 짧아요. 우리 가게는 출근길에 있는 셈이에요.",
      "카운터에 작은 화분이 생겼어요. 쪽지에는 '물은 일주일에 한 번, 와인은 주지 마세요.'",
    ],
    jiwon: [
      "지원은 마신 와인을 표로 정리해요. 열이 스물세 개예요. '떫음'이 소수점 둘째 자리까지 있어요.",
      "표에는 '누구랑'이라는 칸도 있어요. 처음에는 전부 '혼자'였는데, 요즘은 이름이 늘고 있어요.",
      "지원이 우리 가게 전용 칸을 만들었어요. 점수 칸에는 숫자 대신 '또 가기'라고 적혀 있어요.",
    ],
    marco: [
      "마르코는 스물여덟에 한국에 왔어요. 일 년만 있으려고 했대요. 벌써 17년 전이에요.",
      "고향 집에는 포도밭이 있었대요. 비 오는 날이면 할머니가 창밖을 보며 한숨을 쉬었다고요. 포도는 비를 싫어하거든요.",
      "마르코가 봉투를 하나 내밀었어요. 할머니의 토마토소스 비법이에요. '와인 반 컵, 나머지 반은 요리사가.'",
    ],
    yuna: [
      "유나는 말이 짧아요. 맛있으면 '음', 아주 맛있으면 '으음'이에요.",
      "법정에서 지고 온 날에는 제일 비싼 걸 사요. 이긴 날에는 의뢰인이 웃은 걸로 됐다며 싼 걸 사고요.",
      "유나가 처음으로 길게 말했어요. '여기 오면 이기고 지는 생각을 안 하게 돼요. 그게 좋아요.'",
    ],
    doyun: [
      "도윤은 와인 이름을 외우려고 노래를 만들었어요. 게뷔르츠트라미너에서 박자가 무너져요.",
      "학생들이 도윤을 많이 따라요. 질문에 '저도 모르는데 같이 찾아봐요'라고 답해 주거든요.",
      "도윤이 첫 강의를 맡았어요. 강의실 맨 뒷자리에서 긴장을 풀려고 코르크 하나를 쥐고 있었대요. 우리 가게 거예요.",
    ],
    kisuk: [
      "기석 부장님은 와인을 살 때마다 아내에게 사진을 보내요. 답장은 늘 '비싸?' 한마디예요.",
      "결혼기념일을 까먹은 적이 딱 한 번 있대요. 그 뒤로 휴대폰 알람이 일곱 개예요.",
      "오늘은 아내분과 함께 오셨어요. 진열장을 둘러보더니 웃으셨어요. '이 사람이 맨날 자랑하던 데가 여기구나.'",
    ],
    eunbi: [
      "은비는 비 오는 밤에만 사진을 찍어요. 젖은 바닥이 조명을 두 배로 만들어 준대요.",
      "필름은 서른여섯 장뿐이라 아껴 찍는대요. '그래서 와인도 천천히 마셔요.'",
      "은비가 사진 한 장을 놓고 갔어요. 비 오는 골목 끝에 불 켜진 우리 가게. 뒷면에는 12:30이라고 적혀 있어요.",
    ],
  };
  const KEY = "halfpast12-v2";
  let ev = null,
    streak = 0,
    shopL,
    half = false,
    use = { half: 0, taste: 0 };
  let W = [],
    S,
    cu,
    part,
    picks,
    known,
    left,
    queue,
    at,
    log,
    busy = false,
    snd = (() => {
      try {
        return localStorage.getItem("halfpast12-snd") !== "0";
      } catch {
        return true;
      }
    })(),
    typing = 0;
  const fresh = () => ({
    v: 1,
    night: 1,
    cash: 120000,
    own: [],
    tips: [],
    reg: {},
    best: 0,
    served: 0,
    seed: Date.now() % 1e6,
    sold: [],
    rep: 0,
    mem: {},
    last: [],
    goals: 0,
    pl: 1,
    pk: {},
    ch: 0,
    day: 1,
    ach: {},
    fnd: 0,
    earn: 0,
    s3: 0,
    dk: 0,
    first: 0,
    try: 0,
    sm: {},
    lm: [],
    cs: [],
    mb: {},
    bond: {},
    bx: 0,
    eq: { shelf: "oak", counter: "wood", view: "alley", light: "warm", cat: "none", props: [], loc: 0 },
    hv: [],
    gear: [],
    ln: 0,
    debt: 0,
    paid: 0,
    wish: [],
    stu: {},
    stm: 0,
    ask: 0,
  });
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch {}
  };
  const load = () => {
    const h = self.claude?.hot?.data;
    if (h?.v === 1) return h;
    try {
      const j = JSON.parse(localStorage.getItem(KEY));
      return j?.v === 1 ? j : null;
    } catch {
      return null;
    }
  };
  try {
    self.claude?.hot?.snapshot(() => S);
  } catch {}
  /* 병 그림: 20병씩 묶은 시트에서 필요한 병만 잘라 쓴다 */
  const sheet = {},
    cut = {};
  const bottle = (w) =>
    (cut[w.s] ??= (async () => {
      const n = Math.floor(w.s / 20),
        k = w.s % 20;
      const im = await (sheet[n] ??= new Promise((ok, no) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = () => {
          delete sheet[n];
          no();
        };
        i.src = `img/s/${n}.webp`;
      }));
      const c = document.createElement("canvas");
      c.width = 320;
      c.height = 1166;
      c.getContext("2d").drawImage(im, (k % 10) * 320, Math.floor(k / 10) * 1166, 320, 1166, 0, 0, 320, 1166);
      const b = await new Promise((r) => c.toBlob(r, "image/webp", 0.92));
      return URL.createObjectURL(b);
    })().catch(() => {
      delete cut[w.s];
      return "";
    }));
  /* 꾸민 만큼, 넓힌 만큼 더 번다 */
  const ST = window.STORE,
    gear = (k) => S.gear.includes(k),
    vibe = () => Math.min(20, S.hv.length),
    bonus = () => 1 + vibe() * 0.01 + [0, 0.2, 0.5][S.eq.loc],
    rent = () => ST.LOC[S.ln][4],
    rushSec = () => (gear("bell") ? 35 : 25);
  let pv = null;
  const fimg = {},
    faces = () =>
      Object.entries(S.reg)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(
          ([k]) =>
            (fimg[k] ??= (() => {
              const i = new Image();
              i.src = `img/c/${k}_calm.webp`;
              return i;
            })()),
        );
  /* 진열장 그리기 */
  let shopT,
    ownB = [];
  async function shop() {
    const id = (shopT = {});
    ownB = (
      await Promise.all(
        S.own.slice(-110).map(async (i) => {
          const w = W[i];
          await bottle(w);
          const im = await sheet[Math.floor(w.s / 20)]?.catch?.(() => null),
            k = w.s % 20;
          return (
            im && {
              img: im,
              sx: (k % 10) * 320,
              sy: Math.floor(k / 10) * 1166,
              sw: 320,
              sh: 1166,
              id: w.i,
              price: w.price,
              t: TY.indexOf(w.type) * 10 + w.price,
            }
          );
        }),
      )
    ).filter(Boolean);
    const fs = S.eq.props.includes("photos") || pv?.props.includes("photos") ? faces() : [];
    await Promise.all(fs.map((f) => f.decode().catch(() => {})));
    if (id !== shopT) return;
    paint();
  }
  /* 미리 보기(pv)가 있으면 그 모습으로 */
  function paint() {
    const eq = pv || S.eq,
      fs = faces();
    for (const c of document.querySelectorAll(".shopb")) {
      const L = SHOP.back(c, ownB, S.ch, eq, fs);
      if (c.parentElement.id === "shop" || !shopL) shopL = L;
    }
    SHOP.front($("ctr"), S.ch, eq);
    const k = ($("shop").clientHeight || innerHeight) / 1000,
      r = $("rainIn").style;
    [r.left, r.top, r.width, r.height] = [
      shopL.win[0] * k,
      Math.max(0, shopL.win[1]) * k,
      shopL.win[2] * k,
      shopL.win[3] * k,
    ].map((v) => v + "px");
    $("rainIn").style.visibility = eq.loc === 2 ? "hidden" : "";
    rI.mode(eq.view);
    rI.size();
    amb();
  }
  const amb = () => {
    if (!rain || !ac) return;
    const e = pv || S.eq,
      v = !snd ? 0 : e.loc === 2 ? 0.035 : e.view === "alley" || e.view === "river" ? 0.16 : 0.03;
    rain.gain.cancelScheduledValues(ac.currentTime);
    rain.gain.linearRampToValueAtTime(v, ac.currentTime + 0.6);
    jazz(snd && e.props.includes("lp"));
  };
  /* 턴테이블: 느린 재즈를 그때그때 연주한다 */
  let jzT = 0,
    jzG,
    jzB = 0,
    jzN;
  function jazz(on) {
    if (!ac) return;
    if (!on) {
      if (jzT) {
        clearInterval(jzT);
        jzT = 0;
        jzG.gain.setTargetAtTime(0, ac.currentTime, 0.3);
      }
      return;
    }
    if (jzT) return;
    if (!jzG) {
      jzG = ac.createGain();
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 2300;
      jzG.connect(f).connect(ac.destination);
      const n = ac.createBuffer(1, ac.sampleRate * 0.2, ac.sampleRate),
        d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-i / ac.sampleRate) * 32);
      jzN = n;
    }
    jzG.gain.cancelScheduledValues(ac.currentTime);
    jzG.gain.setTargetAtTime(0.5, ac.currentTime, 0.8);
    const hz = (m) => 440 * 2 ** ((m - 69) / 12),
      nt = (m, t, d, v, ty) => {
        const o = ac.createOscillator(),
          o2 = ac.createOscillator(),
          g = ac.createGain();
        o.type = ty || "sine";
        o2.type = "sine";
        o.frequency.value = hz(m);
        o2.frequency.value = hz(m) * 2.003;
        const g2 = ac.createGain();
        g2.gain.value = ty ? 0 : 0.22;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0004, t + d);
        o.connect(g);
        o2.connect(g2).connect(g);
        g.connect(jzG);
        o.start(t);
        o2.start(t);
        o.stop(t + d);
        o2.stop(t + d);
      };
    const CH = [
        [50, [60, 64, 65, 69]],
        [43, [59, 64, 65, 69]],
        [48, [59, 62, 64, 67]],
        [45, [61, 64, 67, 70]],
        [41, [60, 64, 67, 69]],
        [46, [60, 62, 65, 68]],
        [52, [59, 62, 67, 71]],
        [45, [61, 65, 67, 71]],
      ],
      beat = 0.72;
    let at = ac.currentTime + 0.15;
    const bar = () => {
      while (at < ac.currentTime + 1.6) {
        const [r, c] = CH[jzB++ % 8],
          nx = CH[jzB % 8][0];
        for (const [b, v] of Math.random() < 0.5
          ? [
              [0, 0.09],
              [2.66, 0.05],
            ]
          : [
              [0.66, 0.07],
              [2, 0.08],
            ])
          c.forEach((m, i) => nt(m, at + b * beat + i * 0.012, 2.1, v * (0.8 + Math.random() * 0.3)));
        [r, r + 7, r + [4, 12][jzB % 2], nx + (Math.random() < 0.5 ? 1 : -1)].forEach((m, i) =>
          nt(m - 12 + (m < 46 ? 12 : 0), at + i * beat, 0.62, 0.2, "triangle"),
        );
        if (Math.random() < 0.62) {
          let m = c[Math.floor(Math.random() * 4)] + 12;
          for (let i = 0; i < 2 + Math.random() * 4; i++) {
            nt(m, at + (1 + i * 0.5 + (i % 2 ? 0.16 : 0)) * beat, 0.9, 0.055);
            m += [-3, -2, 2, 3, 5][Math.floor(Math.random() * 5)];
          }
        }
        for (const b of [0, 1, 1.66, 2, 3, 3.66]) {
          const n = ac.createBufferSource(),
            g = ac.createGain(),
            h = ac.createBiquadFilter();
          h.type = "highpass";
          h.frequency.value = 6000;
          n.buffer = jzN;
          g.gain.value = b % 2 === 1 ? 0.05 : 0.026;
          n.connect(h).connect(g).connect(jzG);
          n.start(at + b * beat);
        }
        at += beat * 4;
      }
    };
    bar();
    jzT = setInterval(bar, 500);
  }
  let rsz;
  addEventListener("resize", () => {
    clearTimeout(rsz);
    rsz = setTimeout(() => S && shop(), 150);
  });
  const bimg = (w, alt = "") => {
    const i = new Image(320, 1166);
    i.alt = alt;
    i.style.width = "auto";
    bottle(w).then((u) => {
      if (u) i.src = u;
    });
    return i;
  };
  const img = (src, alt = "") => {
    const i = new Image();
    i.src = src;
    i.alt = alt;
    i.decoding = "async";
    return i;
  };
  const pre = (u) =>
    new Promise((r) => {
      const i = new Image();
      i.onload = i.onerror = () => r();
      i.src = u;
    });

  /* 소리: 전부 즉석에서 만든다 */
  let ac, rain;
  function audio() {
    if (ac) return;
    try {
      ac = new (window.AudioContext || webkitAudioContext)();
      const n = ac.sampleRate * 4,
        b = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c);
        let p = 0;
        for (let i = 0; i < n; i++) {
          const w = Math.random() * 2 - 1;
          p = 0.97 * p + 0.03 * w;
          d[i] = p * 2.2 + w * 0.05 + (Math.random() < 0.0009 ? (Math.random() - 0.5) * 0.7 : 0);
        }
      }
      const s = ac.createBufferSource();
      s.buffer = b;
      s.loop = true;
      rain = ac.createGain();
      rain.gain.value = 0;
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 2600;
      rain._f = f;
      s.connect(f).connect(rain).connect(ac.destination);
      s.start();
      rain.gain.linearRampToValueAtTime(snd ? 0.16 : 0, ac.currentTime + 1.5);
    } catch {
      ac = null;
    }
  }
  function tone(f, t = 0, d = 0.6, v = 0.12, ty = "sine") {
    if (!ac || !snd) return;
    const o = ac.createOscillator(),
      g = ac.createGain(),
      n = ac.currentTime + t;
    o.type = ty;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, n);
    g.gain.linearRampToValueAtTime(v, n + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, n + d);
    o.connect(g).connect(ac.destination);
    o.start(n);
    o.stop(n + d + 0.05);
  }
  const sfx = {
    bell() {
      [2093, 2637, 3136].forEach((f, i) => {
        tone(f, i * 0.07, 1.1, 0.05);
        tone(f * 2.01, i * 0.07, 0.5, 0.018);
      });
    },
    pop() {
      if (!ac || !snd) return;
      const o = ac.createOscillator(),
        g = ac.createGain(),
        n = ac.currentTime;
      o.frequency.setValueAtTime(190, n);
      o.frequency.exponentialRampToValueAtTime(720, n + 0.05);
      g.gain.setValueAtTime(0.4, n);
      g.gain.exponentialRampToValueAtTime(0.001, n + 0.12);
      o.connect(g).connect(ac.destination);
      o.start(n);
      o.stop(n + 0.15);
    },
    good() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.7, 0.07, "triangle"));
    },
    bad() {
      [330, 277].forEach((f, i) => tone(f, i * 0.2, 0.6, 0.07, "triangle"));
    },
    tap() {
      tone(880, 0, 0.06, 0.025);
    },
    coin() {
      tone(1568, 0, 0.25, 0.05);
      tone(2093, 0.07, 0.5, 0.05);
    },
  };

  /* 비 */
  function rainFx(cv, full) {
    const x = cv.getContext("2d");
    let D = [],
      w,
      h,
      run = false,
      md = "alley";
    const size = () => {
      const r = cv.getBoundingClientRect(),
        k = Math.min(devicePixelRatio || 1, 1.5);
      w = cv.width = Math.max(1, r.width * k);
      h = cv.height = Math.max(1, r.height * k);
      D = Array.from(
        {
          length: full
            ? 170
            : md === "snow"
              ? 90
              : md === "sakura"
                ? 34
                : md === "alley" || md === "river"
                  ? 120
                  : 0,
        },
        () => ({ x: Math.random(), y: Math.random(), z: 0.35 + Math.random() * 0.65, a: Math.random() * 6 }),
      );
    };
    let last = 0;
    const f = (t) => {
      if (!run) return;
      requestAnimationFrame(f);
      if (t - last < 30) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      x.clearRect(0, 0, w, h);
      x.save();
      x.lineCap = "round";
      if (!full && md === "snow") {
        x.fillStyle = "#fff";
        for (const d of D) {
          d.y += dt * 0.1 * (0.5 + d.z);
          d.a += dt;
          d.x += Math.sin(d.a) * dt * 0.03;
          if (d.y > 1.03) {
            d.y = -0.03;
            d.x = Math.random();
          }
          x.globalAlpha = 0.45 + 0.5 * d.z;
          x.beginPath();
          x.arc(d.x * w, d.y * h, (1.1 + d.z * 2.6) * (w / 420 + 0.35), 0, 7);
          x.fill();
        }
      } else if (!full && md === "sakura") {
        for (const d of D) {
          d.y += dt * 0.085 * (0.5 + d.z);
          d.a += dt * 1.6;
          d.x -= dt * 0.045 * (1 + Math.sin(d.a));
          if (d.y > 1.04 || d.x < -0.05) {
            d.y = -0.04;
            d.x = Math.random() * 1.25;
          }
          const z = (3 + d.z * 4.5) * (w / 420 + 0.35);
          x.save();
          x.translate(d.x * w, d.y * h);
          x.rotate(d.a);
          x.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(d.a * 0.8)));
          x.globalAlpha = 0.95;
          x.fillStyle = d.z > 0.7 ? "#ffd3e2" : "#f4a9c6";
          x.beginPath();
          x.moveTo(0, -z);
          x.bezierCurveTo(z, -z * 0.6, z * 0.7, z * 0.7, 0, z);
          x.bezierCurveTo(-z * 0.7, z * 0.7, -z, -z * 0.6, 0, -z);
          x.fill();
          x.restore();
        }
      } else {
        x.strokeStyle = "#cfe0ee";
        for (const d of D) {
          d.y += dt * (full ? 1.7 : 1.25) * d.z;
          d.x -= dt * 0.05;
          if (d.y > 1.05) {
            d.y = -0.08;
            d.x = Math.random() * 1.06;
          }
          x.globalAlpha = (0.1 + 0.22 * d.z) * (md === "river" && !full ? 0.5 : 1);
          x.lineWidth = (full ? 1.5 : 1.1) * d.z * (w / 1400 + 0.4);
          const l = h * (full ? 0.055 : 0.04) * d.z;
          x.beginPath();
          x.moveTo(d.x * w, d.y * h);
          x.lineTo(d.x * w - l * 0.06, d.y * h + l);
          x.stroke();
        }
      }
      x.restore();
    };
    return {
      on() {
        if (run || calm) return;
        run = true;
        size();
        requestAnimationFrame(f);
      },
      off() {
        run = false;
      },
      size,
      mode(v) {
        md = v;
      },
    };
  }
  const rO = rainFx($("rainOut"), true),
    rI = rainFx($("rainIn"), false);
  addEventListener("resize", () => {
    rO.size();
    rI.size();
  });

  const type = (t, done) => {
    const k = ++typing,
      s = $("say");
    let i = 0;
    const end = () => {
      s.textContent = t;
      typing++;
      $("talk").onclick = null;
      done?.();
    };
    if (calm) {
      end();
      return;
    }
    s.textContent = "";
    $("talk").onclick = (e) => {
      if (!e.target.closest("button")) end();
    };
    const f = () => {
      if (k !== typing) return;
      i += 1;
      s.textContent = t.slice(0, i);
      if (i >= t.length) end();
      else setTimeout(f, /[.,?!…]/.test(t[i - 1]) ? 150 : 32);
    };
    f();
  };
  const mood = (m) => {
    for (const i of $("who").querySelectorAll("img")) i.classList.toggle("on", i.dataset.m === m);
  };
  const nth = (n) =>
    ["", "첫", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"][n]
      ? ["", "첫", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"][n] + " 번째 밤"
      : n + "번째 밤";
  const hud = () => {
    $("nt").textContent = nth(S.night);
    $("ct").textContent = queue ? `손님 ${Math.min(at + 1, queue.length)}/${queue.length}` : "";
    $("cash").textContent = won(S.cash);
    const l = lvl(),
      a = need(l),
      b = need(l + 1);
    $("lvn").textContent = `Lv.${l}`;
    $("lvb").style.width = ((S.rep - a) / (b - a)) * 100 + "%";
    $("lvp").setAttribute("aria-label", `레벨 ${l}, 다음 레벨까지 경험치 ${b - S.rep}`);
    if (ev === "exam" && log.length) {
      const v = Math.round(log.reduce((q, x) => q + x.s, 0) / log.length),
        g = $("goal");
      g.className = v >= exam()[0] ? "ok" : "";
      g.replaceChildren(el("b", "", "시험 중"), `평균 ${v}점, 합격 ${exam()[0]}점`);
    }
  };
  const dark = () => ev === "dark";

  /* 주문 손님과 특별한 손님을 섞는다. 덜 만나 본 놀이가 먼저 나온다 */
  const { M: MD, ORDER, NAME } = window.MODES,
    TK = window.TALK;
  let rushT = 0;
  function mix(q, st) {
    const r = G.rng(S.seed * 17 + S.night * 4051 + S.served),
      open = ORDER.slice(0, 1 + 2 * (S.night - 1)),
      n1 = S.night === 1,
      n = n1 ? 1 : Math.min(open.length, Math.round(q.length * 0.5));
    const ids = TK.shuf(r, open)
      .sort(
        (a, b) => (S.sm[a] || 0) + (S.lm.includes(a) ? 2 : 0) - (S.sm[b] || 0) - (S.lm.includes(b) ? 2 : 0),
      )
      .slice(0, n);
    const keep = n1 ? q : q.slice(0, q.length - n),
      free = TK.shuf(
        r,
        crowd().filter((k) => !keep.some((o) => o.who === k)),
      ),
      any = TK.shuf(r, crowd()),
      sp = [];
    for (const id of ids) {
      const who = free.shift() || any.shift() || "minji";
      let c = null;
      if (id === "course") c = G.course(r, st, who);
      else if (id === "rush") {
        for (let t = 0; t < 200 && !c; t++) {
          const s = TK.pick(r, G.S);
          if (!s.told?.includes("food") || s.two || !s.who.some((k) => k === who)) continue;
          const o = G.make(r, s, { who, plain: true });
          if (o && G.solvable(o, st))
            c = { ...o, rush: 1, line: `택시 세워 놨어요, ${rushSec()}초 안에요! ` + o.line };
        }
      } else c = { mode: id, who, line: TK.pick(r, MD[id].l), told: [] };
      if (c) {
        c.sp = id;
        sp.push(c);
      }
    }
    S.lm = sp.map((c) => c.sp);
    for (const o of keep)
      if (!n1 && !o.x && r() < 0.4) {
        const t = G.twist(r, o, st);
        if (t) o.tw = t;
      }
    const out = [];
    let a = [...keep],
      b = [...sp];
    if (n1) return [a[0], a[1], ...b, a[2], a[3]].filter(Boolean);
    let t = r() < 0.5;
    while (a.length || b.length) {
      const x = (t ? b : a).shift() || (t ? a : b).shift();
      out.push(x);
      t = !t;
    }
    for (let i = 1; i < out.length; i++)
      if (out[i].who === out[i - 1].who) {
        const j = out.findIndex((o, k) => k > i && o.who !== out[i - 1].who);
        if (j > 0) [out[i], out[j]] = [out[j], out[i]];
      }
    return out;
  }
  /* 놀이가 쓰는 도구 */
  const A = {
    gear: (k) => S.gear.includes(k),
    get S() {
      return S;
    },
    get W() {
      return W;
    },
    get r() {
      return A._r;
    },
    P,
    own: () => S.own.map((i) => W[i]),
    bimg,
    url: bottle,
    sfx,
    mood,
    face: (k) => face(k),
    choice: (t, o, lb, cls = "") =>
      new Promise((res) => {
        $("ask").replaceChildren();
        $("talk").classList.remove("mini");
        type(t, () => {
          const a = $("ask");
          a.replaceChildren();
          if (lb) {
            const l = el("div", "lb");
            l.append(el("span", "", lb));
            a.append(l);
          }
          for (const [x, v] of o) {
            const b = el("button", o.length === 1 ? "go solo" : "q " + cls, x);
            b.onclick = () => {
              sfx.tap();
              a.replaceChildren();
              res(v);
            };
            a.append(b);
          }
          if (o.length === 1) a.lastChild.focus({ preventScroll: true });
        });
      }),
    stage(t, sub, st) {
      const p = $("mini").firstElementChild,
        h = el("div", "mh");
      h.append(el("h2", "", t), el("em", "", st));
      p.replaceChildren(h, el("p", "ms", sub));
      p.scrollTop = 0;
      $("mini").hidden = false;
      return p;
    },
    done(s, o = {}) {
      $("mini").hidden = true;
      s = Math.round(s);
      S.mb[cu.mode] = Math.max(S.mb[cu.mode] || 0, s);
      finish(
        s,
        o.good || [],
        o.bad || [],
        Math.round((s * 130 * (1 + 0.15 * pk("tip")) * bonus()) / 100) * 100,
        o.say,
        o.tip,
      );
    },
  };
  function finish(s, good, bad, gain, say, tip) {
    const lv = s >= 85 ? 2 : s >= 60 ? 1 : 0;
    if (tip) cu.tip = tip;
    streak = s >= 85 ? streak + 1 : 0;
    if (streak > 1) gain = Math.round((gain * (1 + Math.min(streak - 1, 3) * 0.1)) / 100) * 100;
    $("talk").classList.add("mini");
    $("ask").replaceChildren();
    mood(["sad", "calm", "happy"][lv]);
    lv === 2 ? sfx.good() : lv === 0 && sfx.bad();
    type(say || TK.pick(Math.random, [TK.NO, TK.MEH, TK.YES][lv]), () => {
      const b = el("button", "go solo", "결과 보기");
      b.onclick = () => result(s, lv, good, bad, gain, false);
      $("ask").replaceChildren(b);
      b.focus({ preventScroll: true });
    });
  }
  /* 막차 손님: 시간이 다 되면 떠난다 */
  function rushStart() {
    if (rushT) return;
    const sec = rushSec();
    $("tm").hidden = false;
    const i = $("tm").firstElementChild;
    i.style.transition = "none";
    i.style.width = "100%";
    void i.offsetWidth;
    i.style.transition = `width ${sec}s linear`;
    i.style.width = "0%";
    rushT = setTimeout(() => {
      rushEnd();
      $("card").hidden = true;
      $("cel").hidden = true;
      finish(0, [], ["고민하는 사이 택시가 떠났어요"], 0, "아, 택시 갔다…! 다음에 올게요.");
    }, sec * 1000);
  }
  function rushEnd() {
    clearTimeout(rushT);
    rushT = 0;
    $("tm").hidden = true;
  }
  /* 와인 채우기: 안 가진 스타일부터 골고루 */
  function restock(n, seed) {
    const r = G.rng(seed),
      st = new Set(S.own.map((i) => W[i].style)),
      c = TK.shuf(
        r,
        W.filter((w) => !S.own.includes(w.i) && w.price <= 4),
      ),
      o = [];
    for (const w of c) {
      if (o.length >= n) break;
      if (!st.has(w.style)) {
        st.add(w.style);
        o.push(w.i);
      }
    }
    S.own.push(...o);
    return o.length;
  }
  function openNight() {
    const st = S.own.map((i) => W[i]);
    ev = S.day === 5 ? "exam" : G.event(S.night);
    use = { half: pk("half"), taste: pk("taste") };
    queue = G.night(S.night, st, S.seed, crowd(), S.last, ev, S.eq.loc + (gear("bar") ? 1 : 0));
    if (ev === "exam") queue = queue.slice(0, 5);
    queue = mix(queue, st);
    S.last = queue.map((q) => q.id).filter(Boolean);
    at = -1;
    log = [];
    streak = 0;
    shop();
    $("goal").hidden = true;
    document.body.classList.toggle("dark", dark());
    $("title").hidden = true;
    $("shop").hidden = false;
    rO.off();
    rI.on();
    $("end").hidden = true;
    $("give").className = "gv off";
    $("give2").hidden = true;
    $("who").className = "off";
    $("who").replaceChildren();
    if (rain) rain._f.frequency.value = 900;
    $("nm").textContent = nth(S.night);
    $("ask").replaceChildren();
    hud();
    const EVT = {
      press: "소문이 돌아요. 오늘 손님 중에 와인 잡지 기자가 섞여 있대요. 평균 80점을 넘기면 기사가 나가요.",
      fest: "골목 축제 날이에요. 손님이 두 명 더 와요.",
      rush: "막차 시간이 앞당겨졌대요. 다들 급해서 질문은 한 번 덜 받지만, 값은 1.5배로 쳐 준대요.",
    };
    const intro =
      ev === "exam"
        ? `오늘은 소믈리에 시험 날이에요. 손님 5명의 평균이 ${exam()[0]}점을 넘으면 합격! ‘${exam()[1]}’가 걸려 있어요.`
        : EVT[ev] ||
          (S.night === 1
            ? "자정이 지났어요. 손님을 만나며 레벨을 올리고, 다섯 번째 밤 소믈리에 시험에 합격해 보세요."
            : dark()
              ? "어라, 정전이에요. 촛불 하나로 버텨야 해요. 오늘은 맛 메모가 안 보이니 라벨만 보고 골라 주세요."
              : [
                  "빗소리가 어제보다 조금 커요.",
                  "골목에 우산 하나가 멈춰 서요.",
                  "진열장 불을 켜니 병들이 반짝여요.",
                ][S.night % 3]);
    type(intro, () => {
      const g = $("goal");
      g.className = "";
      ev === "exam"
        ? g.replaceChildren(el("b", "", "시험 중"), `평균 ${exam()[0]}점 넘기기`)
        : g.replaceChildren(el("b", "", "오늘의 목표"), goal()[0]);
      g.hidden = false;
      const b = el("button", "go solo", "손님 맞이하기");
      b.onclick = next;
      $("ask").replaceChildren(b);
      b.focus({ preventScroll: true });
    });
  }

  async function next() {
    if (busy) return;
    busy = true;
    $("ask").replaceChildren();
    $("talk").classList.remove("mini");
    $("res").hidden = true;
    $("give").className = "gv off";
    $("give2").hidden = true;
    const w = $("who");
    if (at >= 0) {
      w.className = "bye";
      await new Promise((r) => setTimeout(r, calm ? 0 : 420));
    }
    at++;
    if (at >= queue.length) {
      busy = false;
      return closeNight();
    }
    cu = queue[at];
    part = 0;
    picks = [];
    known = [...cu.told];
    A._r = G.rng(S.seed * 7 + S.night * 211 + at * 37 + S.served);
    cu.heard = [];
    cu.dk = cu.mode ? [] : TK.deck(A._r, cu);
    left = asksMax();
    half = false;
    w.className = "off";
    w.replaceChildren();
    const ms = ["calm", "happy", "sad"].map((m) => `img/c/${cu.who}_${m}.webp`);
    await Promise.all([
      pre(ms[0]),
      Promise.race([Promise.all(ms.map(pre)), new Promise((r) => setTimeout(r, 2500))]),
    ]);
    const bd = el("div", "bd");
    ms.forEach((u, i) => {
      const im = img(u, i ? "" : `${P[cu.who][0]} 손님`);
      im.dataset.m = ["calm", "happy", "sad"][i];
      bd.append(im);
    });
    w.append(bd);
    mood("calm");
    void w.offsetWidth;
    sfx.bell();
    w.className = "";
    hud();
    $("nm").replaceChildren(P[cu.who][0], el("small", "", P[cu.who][1] + (S.reg[cu.who] ? ", 단골" : "")));
    busy = false;
    const m = S.mem[cu.who],
      hi =
        m && m.n < S.night && S.night > 1 && !queue.slice(0, at).some((q) => q.who === cu.who)
          ? m.s >= 85
            ? `지난번 ${m.w}, 정말 맛있었어요! `
            : m.s < 60
              ? "지난번 건 솔직히 좀 아쉬웠어요. "
              : ""
          : "";
    cu.say = (cu.sp ? "" : hi) + cu.line;
    if (cu.sp) {
      S.sm[cu.sp] = (S.sm[cu.sp] || 0) + 1;
      $("nm").append(el("i", "", (S.sm[cu.sp] === 1 ? "새 손님! " : "") + NAME[cu.sp]));
    }
    if (cu.mode) A.choice(cu.say, [[MD[cu.mode].b, 1]]).then(() => MD[cu.mode].run(cu, A));
    else type(cu.say, asks);
  }

  function asks() {
    $("talk").classList.remove("mini");
    const a = $("ask"),
      lab = el("div", "lb");
    lab.append(
      el(
        "span",
        "",
        cu.rush
          ? "물어볼 시간이 없어요! 누르면 바로 시간이 가요"
          : left
            ? `뭐라고 물어볼까요? ${left}번 남았어요`
            : "이제 고를 시간이에요",
      ),
    );
    if (streak > 1) lab.append(el("span", "", `${streak}명 연속 성공`));
    a.replaceChildren(lab);
    if (!cu.rush && left)
      for (const c of cu.dk.slice(0, 4)) {
        const b = el("button", "q half", c.q);
        if (pk("ear") && c.k === cu.x) b.classList.add("glow");
        b.onclick = () => {
          sfx.tap();
          left--;
          cu.dk.splice(cu.dk.indexOf(c), 1);
          a.replaceChildren();
          if (c.k === "chat") {
            S.bond[cu.who] = (S.bond[cu.who] || 0) + 1;
            cu.chat = (cu.chat || 0) + 1;
            mood("happy");
            type(c.a, () => {
              asks();
              setTimeout(() => mood("calm"), 900);
            });
            return;
          }
          known.push(c.k);
          cu.heard.push(c.a);
          if (c.k === cu.x) tone(1320, 0.05, 0.5, 0.05);
          type(c.a, asks);
        };
        a.append(b);
      }
    const g = el(
      "button",
      "go",
      cu.pl
        ? `${cu.pl[part]}에 맞는 병 고르기`
        : cu.two
          ? `${part ? "둘째" : "첫째"} 병 고르기`
          : "와인 고르기",
    );
    g.onclick = () => {
      sfx.tap();
      if (cu.rush) rushStart();
      cellar();
    };
    a.append(g);
  }

  let ft = "전체",
    so = "종류순";
  const SO = {
    종류순: (a, b) => TY.indexOf(a.type) - TY.indexOf(b.type) || a.price - b.price || a.i - b.i,
    "싼 것부터": (a, b) => a.price - b.price,
    "단 것부터": (a, b) => b.sweet - a.sweet,
    "안 떫은 것부터": (a, b) => a.tannin - b.tannin || a.body - b.body,
    "새콤한 것부터": (a, b) => b.acid - a.acid,
    "묵직한 것부터": (a, b) => b.body - a.body,
    "도수 낮은 것부터": (a, b) => a.abv - b.abv,
  };
  function memo() {
    const m = [cu.line, ...cu.heard];
    return m.map((s) => `“${s}”`).join(" ");
  }
  function cellar() {
    const c = $("cel");
    c.hidden = false;
    $("mh").textContent = cu.pl
      ? `${P[cu.who][0]} 손님, ${cu.pl[part]}`
      : cu.two
        ? `${P[cu.who][0]} 손님, ${part ? "둘째 병: 술 좋아하는 사람용" : "첫째 병: 술 약한 사람용"}`
        : `${P[cu.who][0]} 손님`;
    $("mp").textContent = memo();
    const own = S.own.map((i) => W[i]);
    const f = $("flt");
    f.replaceChildren();
    for (const t of ["전체", ...TY.filter((t) => own.some((w) => w.type === t))]) {
      const b = el("button", "", t + (t === "전체" ? "" : ` ${own.filter((w) => w.type === t).length}`));
      b.setAttribute("aria-pressed", t === ft);
      b.onclick = () => {
        ft = t;
        cellar();
      };
      f.append(b);
    }
    if (ft !== "전체" && !own.some((w) => w.type === ft)) ft = "전체";
    const L = ft === "전체" ? own : own.filter((w) => w.type === ft);
    {
      const s = el("select", "srt");
      s.setAttribute("aria-label", "정렬");
      for (const k in SO)
        if (!dark() || k === "종류순" || k === "싼 것부터") {
          const o = el("option", "", k);
          o.selected = k === so;
          s.append(o);
        }
      s.onchange = () => {
        so = s.value;
        cellar();
      };
      f.prepend(s);
    }
    if (dark() && so !== "싼 것부터") so = "종류순";
    L.sort((a, b) => SO[so](a, b) || a.i - b.i);
    $("mav").style.backgroundImage = `url(img/c/${cu.who}_calm.webp)`;
    const r = $("rows").firstElementChild;
    r.replaceChildren();
    if (use.half || half) {
      const h = el("button", "sk", half ? "직감 사용 중" : `직감 쓰기 ${use.half}`);
      h.disabled = half;
      h.onclick = () => {
        use.half--;
        half = true;
        sfx.good();
        cellar();
      };
      f.children[0].after(h);
    }
    const nd = cu.two ? cu.parts[part] : cu.needs;
    for (const w of L) {
      const b = el("button", "bt"),
        i = el("i");
      if (half && G.score(nd, w).s < 60) b.classList.add("no");
      b.setAttribute("aria-label", `${w.style}, ${w.winery} ${w.wine}`);
      const im = bimg(w);
      i.append(im);
      b.append(i, el("b", "", w.style.replace(/ \(.*\)$/, "")), el("small", "", won(G.PRICE[w.price])));
      b.onclick = () => {
        sfx.tap();
        card(w, true);
      };
      r.append(b);
    }
  }
  $("back").onclick = () => {
    if (!rushT) $("cel").hidden = true;
  };

  function card(w, sell, buy) {
    const c = $("card"),
      bx = el("div", "bx"),
      pc = el("div", "pic"),
      t = el("div", "tx");
    pc.append(bimg(w, `${w.wine} 병`));
    t.append(el("h2", "", w.wine), el("p", "w", `${w.winery} · ${w.style}`));
    const hide = sell && dark() && !pk("candle");
    if (hide) t.append(el("p", "e", "촛불이 어두워서 메모가 안 보여요. 라벨을 믿어 보세요."));
    else {
      t.append(el("p", "e", w.easy));
      const b = el("div", "br");
      for (const [k, n] of [
        ["sweet", "당도"],
        ["body", "바디"],
        ["acid", "산도"],
        ["tannin", "타닌"],
      ]) {
        b.append(el("span", "", n));
        const u = el("u");
        u.setAttribute("role", "img");
        u.setAttribute("aria-label", `${n} 5점 중 ${w[k]}`);
        for (let i = 1; i <= 5; i++) u.append(el("s", i <= w[k] ? "f" : ""));
        b.append(u);
      }
      t.append(b);
    }
    const dl = el("dl");
    for (const [a, b] of [
      ["산지", `${w.country}, ${w.region}`],
      ["품종", w.grapes.slice(0, 4).join(", ")],
      ["도수", w.abv + "%"],
      ["가격", won(G.PRICE[w.price]) + " (게임가)"],
      ...(hide
        ? []
        : [["어울림", w.food.filter((f) => !["파티", "입문"].includes(f)).join(", ") || "가벼운 모임"]]),
    ])
      dl.append(el("dt", "", a), el("dd", "", b));
    t.append(dl);
    const ac = el("div", "ac"),
      x = el("button", "soft", sell ? "다른 병 보기" : "닫기");
    x.onclick = () => (c.hidden = true);
    ac.append(x);
    if (sell) {
      if (use.taste && !picks.includes(w)) {
        const q = el("button", "soft", `반응 미리 보기 ${use.taste}`);
        q.onclick = () => {
          use.taste--;
          const v = G.score(cu.two ? cu.parts[part] : cu.needs, w).s;
          q.disabled = true;
          q.style.opacity = 1;
          q.textContent =
            v >= 85 ? "아주 좋아할 거예요!" : v >= 60 ? "나쁘지 않을 거예요" : "표정이 굳을 것 같아요";
          sfx.tap();
        };
        ac.append(q);
      }
      const g = el("button", "red", "이걸로 할게요");
      g.disabled = picks.includes(w);
      g.onclick = () => {
        c.hidden = true;
        give(w);
      };
      ac.append(g);
    }
    if (buy) {
      const g = el("button", "red", buy.label);
      g.disabled = buy.off;
      g.onclick = () => {
        c.hidden = true;
        buy.f();
      };
      ac.append(g);
    }
    if (!sell && !buy) {
      const j = el("button", "soft", "마셨어요, 일기에 적기");
      j.onclick = () => {
        c.hidden = true;
        sfx.tap();
        DIARY.add(w);
      };
      ac.append(j);
      const a = el("a", "", "실제 라벨과 정보 찾아보기");
      a.href = "https://www.google.com/search?q=" + encodeURIComponent(`${w.winery} ${w.wine} wine`);
      a.target = "_blank";
      a.rel = "noopener";
      ac.append(a);
    }
    t.append(ac);
    bx.append(pc, t);
    c.replaceChildren(bx);
    c.hidden = false;
    c.onclick = (e) => {
      if (e.target === c) c.hidden = true;
    };
  }

  function give(w) {
    rushEnd();
    picks.push(w);
    if (cu.tw && !cu.tw.used) {
      const n = cu.tw,
        o = cu.food;
      cu.tw = { used: 1 };
      picks = [];
      $("cel").hidden = true;
      const g = $("give");
      g.replaceChildren(bimg(w));
      void g.offsetWidth;
      g.className = "gv";
      sfx.pop();
      $("ask").replaceChildren();
      type("오, 좋아 보여요. 이걸로…", () =>
        setTimeout(() => {
          sfx.bell();
          mood("sad");
          g.className = "gv off";
          const l = TK.pick(A._r, TK.TWIST)
            .replace("{a}", o)
            .replace("{b}예요", G.jo(n.food, n.food + "이에요", n.food + "예요"))
            .replace("{b}", n.food);
          cu.needs = n.needs;
          cu.food = n.food;
          cu.tip = n.tip;
          cu.heard.push(`${n.food}${G.jo(n.food, "으로", "로")} 바뀌었어요!`);
          cu.line = cu.line.replaceAll(o, n.food);
          left = Math.max(left, 1);
          type(l, () => {
            mood("calm");
            asks();
          });
        }, 700),
      );
      return;
    }
    if (cu.two && part < cu.parts.length - 1) {
      part++;
      $("cel").hidden = true;
      $("give2").replaceChildren(bimg(w));
      $("give2").hidden = false;
      $("ask").replaceChildren();
      type(
        cu.pl
          ? `${cu.pl[part - 1].split(", ")[1]}에는 이거군요. 그럼 ${cu.pl[part].split(", ")[1]}에는요?`
          : "이게 술 약한 친구들 거군요. 그럼 술 좋아하는 친구들 거는요?",
        asks,
      );
      return;
    }
    $("cel").hidden = true;
    const g = $("give");
    g.replaceChildren(bimg(w));
    void g.offsetWidth;
    g.className = "gv";
    $("talk").classList.add("mini");
    sfx.pop();
    $("ask").replaceChildren();
    const rs = cu.two ? cu.parts.map((n, i) => G.score(n, picks[i])) : [G.score(cu.needs, w)],
      s = Math.round(rs.reduce((a, r) => a + r.s, 0) / rs.length),
      lv = s >= 85 ? 2 : s >= 60 ? 1 : 0;
    const good = rs.flatMap((r) => r.good),
      bad = rs.flatMap((r) => r.bad);
    const sale = picks.reduce((a, p) => a + G.PRICE[p.price], 0),
      found = !!cu.x && known.includes(cu.x);
    streak = s >= 85 ? streak + 1 : 0;
    const gain =
      Math.round(
        (sale *
          [0.1, 0.3, 0.45][lv] *
          (ev === "rush" || cu.rush ? 1.5 : 1) *
          (1 + 0.15 * pk("tip")) *
          bonus() *
          (streak > 1 ? 1 + Math.min(streak - 1, 3) * 0.1 : 1)) /
          100,
      ) *
        100 +
      (cu.chat ? 2000 * cu.chat : 0);
    mood(lv === 2 ? "happy" : lv === 1 ? "calm" : "sad");
    lv === 2 ? sfx.good() : lv === 0 && sfx.bad();
    const sp =
      lv === 2
        ? TK.pick(Math.random, TK.YES) + " " + (good[0] || "정말 마음에 들어요") + "."
        : lv === 1
          ? TK.pick(Math.random, TK.MEH) + (bad[0] ? ` 근데 ${bad[0]}.` : "")
          : `${TK.pick(Math.random, TK.NO)} ${bad[0] || "제가 찾던 건 아니에요"}.`;
    type(sp, () => {
      const b = el("button", "go solo", "결과 보기");
      b.onclick = () => result(s, lv, good, bad, gain, found);
      $("ask").replaceChildren(b);
      b.focus({ preventScroll: true });
    });
  }

  function result(s, lv, good, bad, gain, found) {
    const r0 = S.rep,
      l0 = lvl(),
      gx = Math.round(s * (1 + 0.1 * pk("xp")));
    S.rep += gx;
    S.earn += gain;
    if (found) S.fnd++;
    if (picks.length) S.mem[cu.who] = { w: picks[0].style.replace(/ \(.*\)$/, ""), s, n: S.night };
    if (!cu.tip) cu.tip = "손님을 만날 때마다 하나씩 배워요.";
    if (cu.xtip && !S.tips.includes(cu.xtip)) S.tips.push(cu.xtip);
    S.cash += gain;
    S.served++;
    for (const p of picks) if (!S.sold.includes(p.i)) S.sold.push(p.i);
    const nt = !S.tips.includes(cu.tip);
    if (nt) S.tips.push(cu.tip);
    let reg = false,
      sto = false;
    if (lv === 2) {
      S.reg[cu.who] = (S.reg[cu.who] || 0) + 1;
      reg = S.reg[cu.who] === 1;
      sto = [1, 3, 5].includes(S.reg[cu.who]) && !!STORY[cu.who];
    }
    log.push({
      who: cu.who,
      s,
      gain,
      mode: cu.sp,
      w: picks.map((p) => p.style).join(", ") || NAME[cu.mode] || "빈손",
      ty: picks.map((p) => p.type),
      ct: picks.map((p) => p.country),
      found,
    });
    {
      const g = goal();
      if (ev !== "exam" && !g[2] && g[1](log)) $("goal").className = "ok";
    }
    save();
    hud();
    sfx.coin();
    const p = $("res").firstElementChild;
    p.replaceChildren();
    const t = el("div"),
      n = el("div", "sc", s);
    n.append(el("span", "", "점"));
    const num = n.firstChild;
    if (!calm) {
      const t0 = performance.now(),
        f = (t) => {
          const q = Math.min(1, (t - t0) / 650);
          num.textContent = Math.round(s * (1 - (1 - q) ** 3));
          if (q < 1) requestAnimationFrame(f);
        };
      requestAnimationFrame(f);
    }
    const h = el("div");
    h.append(
      el(
        "h2",
        "",
        (cu.mode
          ? ["아쉬워요, 다음엔 꼭!", "나쁘지 않아요", "멋지게 해냈어요!"]
          : [
              "이 손님과는 안 맞았어요",
              "나쁘지 않은 선택",
              cu.pl ? "완벽한 세 병!" : cu.two ? "완벽한 두 병!" : "딱 맞는 한 병!",
            ])[lv],
      ),
      el("p", "", `${won(gain)} 벌었어요${reg ? `. ${P[cu.who][0]} 손님이 단골이 됐어요!` : ""}`),
    );
    const gr = el("div", "gr g" + grade(s), grade(s));
    gr.setAttribute("aria-label", "등급 " + grade(s));
    t.className = "rh";
    const lt = el("div");
    lt.append(n, h);
    t.append(lt, gr);
    p.append(t);
    {
      const x = el("div", "xpb"),
        i = el("i"),
        u = el("s"),
        L = l0,
        a = need(L),
        b = need(L + 1);
      u.style.width = ((r0 - a) / (b - a)) * 100 + "%";
      i.append(u);
      x.append(el("b", "", `Lv.${L}`), i, el("span", "", `+${gx} 경험치`));
      p.append(x);
      setTimeout(() => (u.style.width = Math.min(100, ((S.rep - a) / (b - a)) * 100) + "%"), 380);
      if (lvl() > l0)
        setTimeout(() => {
          x.classList.add("up");
          x.lastChild.textContent = "레벨 업!";
          sfx.good();
        }, 1150);
    }
    if (s >= 85) confetti(s >= 95 ? 90 : 50);
    const u = el("ul");
    for (const g of [...new Set(good)].slice(0, 3)) u.append(el("li", "y", g));
    for (const b of [...new Set(bad)].slice(0, 3)) u.append(el("li", "n", b));
    p.append(u);
    if (cu.chat) p.append(el("div", "bn", `이야기를 나눈 덕분에 팁 ${won(2000 * cu.chat)}을 더 받았어요.`));
    if (lv < 2 && picks.length) {
      const own = S.own.map((i) => W[i]),
        ns = cu.two ? cu.parts : [cu.needs],
        bst = ns.map((nd, i) => own.map((w) => [G.score(nd, w).s, w]).sort((a, b) => b[0] - a[0])[0][1]);
      const nm = bst.map((w) => w.style.replace(/ \(.*\)$/, "")),
        h2 = el(
          "p",
          "",
          `우리 가게에서는 ${nm.length > 2 ? nm.join(", ") : nm.length > 1 ? nm[0] + G.jo(nm[0], "과", "와") + " " + nm[1] : nm[0]}${G.jo(nm.at(-1), "이", "가")} 더 잘 맞았을 거예요.`,
        );
      h2.style.marginTop = "12px";
      p.append(h2);
    }
    if (cu.x && !found && lv < 2)
      p.append(
        el(
          "div",
          "bn",
          `말끝에 힌트가 있었어요. ‘${Q[cu.x][0]}’에 대해 물어봤다면 “${cu.ans[cu.x]}”라고 했을 거예요.`,
        ),
      );
    else if (found && lv === 2) p.append(el("div", "bn", "숨은 사정까지 알아낸 덕분이에요!"));
    if (streak > 1)
      p.append(el("div", "bn", `${streak}명 연속 성공! 번 돈이 ${Math.min(streak - 1, 3) * 10}% 늘었어요.`));
    if (sto)
      p.append(
        el("div", "bn", `${P[cu.who][0]} 손님의 이야기가 열렸어요. 와인 노트의 단골에서 볼 수 있어요.`),
      );
    const tp = el("div", "tip");
    tp.append(
      el("b", "", nt ? "와인 노트에 새로 적었어요" : "와인 노트에 있는 내용이에요"),
      document.createTextNode(cu.tip),
    );
    p.append(tp);
    const f = el("div", "ft"),
      b = el("button", "red", at + 1 < queue.length ? "다음 손님" : "가게 문 닫기");
    b.onclick = () => levelUp(next);
    f.append(b);
    p.append(f);
    $("res").hidden = false;
    achieve({ s, two: cu.two });
    save();
    b.focus({ preventScroll: true });
  }

  const face = (w) => {
    const d = el("div", "av");
    d.style.backgroundImage = `url(img/c/${w}_calm.webp)`;
    return d;
  };
  /* 상점: 누르면 내 가게에 바로 입혀 보고, 마음에 들면 산다 */
  const hasIt = (k, id) =>
    k === "gear"
      ? S.gear.includes(id)
      : k === "loc"
        ? id <= S.ln
        : (id === ST.DECO[k][1][0][0] && k !== "props") || S.hv.includes(k + ":" + id);
  const listOf = (k) =>
    k === "gear"
      ? ST.GEAR.map(([id, n, c, d, svg]) => ({ k, id, n, c, d, svg }))
      : k === "loc"
        ? ST.LOC.map(([n, c, d, e], id) => ({ k, id, n, c, d, e }))
        : ST.DECO[k][1].map(([id, n, c, d]) => ({ k, id, n, c, d }));
  const lock = (o) =>
    o.k === "cat" && !S.ch
      ? "첫 시험에 합격하면 고양이가 와요"
      : o.k === "loc" && o.id > S.ln + 1
        ? `${ST.LOC[o.id - 1][0]}부터 열어야 해요`
        : "";
  const buyable = () =>
    S.debt
      ? 0
      : ST.TABS.flatMap(([k]) => listOf(k)).filter((o) => !hasIt(o.k, o.id) && !lock(o) && o.c <= S.cash)
          .length;
  let sTab = "shelf",
    sSel = null;
  function store(back) {
    $("end").hidden = true;
    document.body.classList.add("instore");
    $("store").hidden = false;
    $("shop").hidden = false;
    sSel = null;
    pv = null;
    const using = (o) => (o.k === "props" ? S.eq.props.includes(o.id) : S.eq[o.k] === o.id);
    const show = () => {
      pv = null;
      if (sSel && sSel.k !== "gear") {
        pv = { ...S.eq, props: [...S.eq.props] };
        if (sSel.k === "props") {
          if (!pv.props.includes(sSel.id)) pv.props.push(sSel.id);
        } else pv[sSel.k] = sSel.id;
      }
      shop();
    };
    const use = (o) => {
      if (o.k === "props")
        S.eq.props = S.eq.props.includes(o.id) ? S.eq.props.filter((p) => p !== o.id) : [...S.eq.props, o.id];
      else S.eq[o.k] = o.id;
    };
    const draw = () => {
      hud();
      $("scash").textContent = won(S.cash);
      $("svibe").textContent = `번 돈 +${Math.round((bonus() - 1) * 100)}%`;
      const t = $("stabs");
      t.replaceChildren(
        ...ST.TABS.map(([k, n]) => {
          const b = el("button", "", n);
          b.setAttribute("aria-pressed", k === sTab);
          b.onclick = () => {
            sfx.tap();
            sTab = k;
            sSel = null;
            show();
            draw();
            $("sgrid").scrollTop = 0;
            b.scrollIntoView?.({ inline: "center", block: "nearest" });
          };
          return b;
        }),
      );
      const g = $("sgrid"),
        y = g.scrollTop;
      g.className = sTab === "loc" ? "wide" : sTab === "gear" ? "gear" : "";
      g.replaceChildren(
        ...listOf(sTab).map((o) => {
          const b = el("button", "si"),
            own = hasIt(o.k, o.id),
            lk = lock(o),
            tx = el("div");
          if (o.svg) {
            const i = el("i");
            i.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${o.svg}</svg>`;
            b.append(i);
          } else {
            const cv = el("canvas");
            cv.width = o.k === "loc" ? 640 : 320;
            cv.height = o.k === "loc" ? 300 : 220;
            b.append(cv);
            SHOP.thumb(cv, o.k, o.id, ownB, faces(), S.eq);
          }
          tx.append(el("b", "", o.n));
          if (o.k === "gear" || o.k === "loc") tx.append(el("span", "", o.k === "loc" ? o.e : o.d));
          tx.append(
            el(
              "em",
              own ? "own" : "",
              lk || (own ? (o.k === "gear" ? "샀어요" : using(o) ? "쓰는 중" : "가지고 있어요") : won(o.c)),
            ),
          );
          b.append(tx);
          b.setAttribute("aria-pressed", !!sSel && sSel.k === o.k && sSel.id === o.id);
          if (lk) b.classList.add("lk");
          b.onclick = () => {
            sfx.tap();
            sSel = o;
            show();
            draw();
          };
          return b;
        }),
      );
      g.scrollTop = y;
      const f = $("sbuy");
      f.replaceChildren();
      if (!sSel) {
        f.append(
          el(
            "p",
            "",
            sTab === "gear"
              ? "장비는 놀이를 도와줘요. 하나 골라 보세요."
              : "눌러 보면 내 가게에 바로 입혀 볼 수 있어요.",
          ),
        );
        return;
      }
      const o = sSel,
        own = hasIt(o.k, o.id),
        lk = lock(o),
        tx = el("p");
      tx.append(el("b", "", o.n), document.createTextNode(o.d));
      const b = el(
        "button",
        "red",
        lk
          ? "아직 못 사요"
          : !own
            ? `${won(o.c)}에 사기`
            : o.k === "gear"
              ? "이미 샀어요"
              : o.k === "props"
                ? using(o)
                  ? "치우기"
                  : "꺼내 놓기"
                : using(o)
                  ? "쓰는 중"
                  : o.k === "loc"
                    ? "여기서 열기"
                    : "이걸로 바꾸기",
      );
      b.disabled =
        !!lk || (own ? o.k === "gear" || (o.k !== "props" && using(o)) : S.debt > 0 || S.cash < o.c);
      if (!own && !lk && S.cash < o.c) b.textContent = `${won(o.c - S.cash)} 모자라요`;
      if (!own && !lk && S.debt) b.textContent = "외상부터 갚아요";
      b.onclick = () => {
        const big = !own;
        if (big) {
          S.cash -= o.c;
          if (o.k === "gear") S.gear.push(o.id);
          else if (o.k === "loc") S.ln = o.id;
          else S.hv.push(o.k + ":" + o.id);
          sfx.coin();
          setTimeout(sfx.good, 120);
          confetti(o.k === "loc" ? 160 : 60);
        } else sfx.tap();
        if (o.k !== "gear") use(o);
        if (o.k === "props" && !S.eq.props.includes(o.id)) sSel = null;
        achieve();
        save();
        show();
        draw();
      };
      f.append(tx, b);
    };
    $("sx").onclick = () => {
      sfx.tap();
      pv = null;
      document.body.classList.remove("instore");
      $("store").hidden = true;
      shop();
      back();
    };
    show();
    draw();
  }
  /* 레벨업: 능력 3개 중 하나 */
  function levelUp(then) {
    if (S.pl >= lvl()) {
      $("up").hidden = true;
      then();
      return;
    }
    const L = S.pl + 1,
      r = G.rng(S.seed * 7 + L * 311);
    let c = Object.keys(PK).filter((k) => pk(k) < PK[k][2]);
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    c = c.slice(0, 3);
    if (L === 2 && !c.some((k) => ["ask", "half", "taste", "ear"].includes(k))) c[2] = "taste";
    $("res").hidden = true;
    const p = $("up").firstElementChild;
    p.replaceChildren(el("div", "big", `Lv.${L}`), el("h2", "", "레벨이 올랐어요!"));
    const nw = COME.slice((L - 2) * 2, (L - 1) * 2);
    if (nw.length) {
      const d = el("div", "nw");
      for (const k of nw) d.append(face(k));
      d.append(el("p", "", `소문을 듣고 ${P[nw[0]][0]}, ${P[nw[1]][0]} 손님이 찾아오기 시작해요`));
      p.append(d);
    }
    if (c.length) {
      p.append(el("p", "ch3", "능력을 하나 고르세요"));
      const g = el("div", "pk");
      for (const k of c) {
        const b = el("button"),
          n = pk(k);
        b.append(
          el("b", "", PK[k][0] + (PK[k][2] > 1 && n ? ` ${n + 1}단계` : "")),
          el("span", "", PK[k][1]),
        );
        b.onclick = () => {
          S.pk[k] = n + 1;
          S.pl = L;
          if (k === "half") use.half++;
          if (k === "taste") use.taste++;
          save();
          sfx.coin();
          hud();
          levelUp(then);
        };
        g.append(b);
      }
      p.append(g);
    } else {
      S.cash += 50000;
      const f = el("div", "ft"),
        b = el("button", "red", "50,000원 받기");
      b.onclick = () => {
        S.pl = L;
        save();
        hud();
        levelUp(then);
      };
      f.append(b);
      p.append(f);
    }
    $("up").hidden = false;
    confetti(110);
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.08, 0.9, 0.07, "triangle"));
  }
  /* 색종이 */
  function confetti(n) {
    if (calm) return;
    const cv = $("cf"),
      k = Math.min(devicePixelRatio || 1, 2),
      W0 = (cv.width = innerWidth * k),
      H0 = (cv.height = innerHeight * k),
      x = cv.getContext("2d"),
      C = ["#d72f52", "#ffd166", "#7fe0ac", "#6d8bff", "#ffffff", "#ff9db1"];
    const a = Array.from({ length: n }, () => ({
      x: W0 * (0.5 + (Math.random() - 0.5) * 0.3),
      y: H0 * 0.42,
      vx: (Math.random() - 0.5) * W0 * 1.1,
      vy: -H0 * (0.45 + Math.random() * 0.7),
      r: Math.random() * 6,
      w: (5 + Math.random() * 7) * k,
      c: C[Math.floor(Math.random() * 6)],
      s: (Math.random() - 0.5) * 14,
    }));
    let t0 = performance.now(),
      l = t0;
    const id = (cv._i = (cv._i || 0) + 1);
    const f = (t) => {
      if (id !== cv._i) return;
      const d = Math.min(0.04, (t - l) / 1000);
      l = t;
      x.clearRect(0, 0, W0, H0);
      const q = (t - t0) / 2400;
      if (q >= 1) return;
      x.globalAlpha = Math.min(1, (1 - q) * 2.5);
      for (const p of a) {
        p.vy += H0 * 1.5 * d;
        p.vx *= 0.985;
        p.x += p.vx * d;
        p.y += p.vy * d;
        p.r += p.s * d;
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.r);
        x.scale(1, Math.cos(p.r * 1.7));
        x.fillStyle = p.c;
        x.fillRect(-p.w / 2, -p.w / 3, p.w, p.w * 0.66);
        x.restore();
      }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  function closeNight() {
    const gl = goal(),
      gok = gl[1](log);
    let bns = [];
    $("goal").hidden = true;
    if (gok && ev !== "exam") {
      S.cash += 20000;
      S.goals++;
      bns.push(`오늘의 목표 달성! ${gl[0]}. 20,000원을 받았어요.`);
    }
    if (ev === "press" && log.reduce((a, l) => a + l.s, 0) / log.length >= 80) {
      S.cash += 50000;
      S.rep += 150;
      bns.push("잡지에 기사가 실렸어요! 50,000원과 경험치 150을 얻었어요.");
    }
    const av = Math.round(log.reduce((a, l) => a + l.s, 0) / log.length),
      sum = log.reduce((a, l) => a + l.gain, 0);
    S.best = Math.max(S.best, av);
    const st3 = starOf(av),
      was = ev,
      E = exam();
    if (st3) {
      const m = [0, 5000, 10000, 20000][st3];
      S.cash += m;
      bns.unshift(`별 ${st3}개 보상으로 ${won(m)}을 받았어요.`);
    }
    if (st3 === 3) S.s3++;
    if (was === "dark" && st3 >= 2) S.dk++;
    let pass = null;
    if (was === "exam") {
      pass = av >= E[0];
      S.try++;
      if (pass) {
        if (S.ch >= 1 && S.try === 1) S.first++;
        S.ch++;
        S.day = 1;
        S.try = 0;
        S.cash += 50000;
      }
    } else S.day++;
    const off = [];
    const types = ["스파클링", "화이트", "레드", "레드", "화이트"];
    let rr = 0;
    const offers = () => {
      const r = G.rng(S.seed + S.night * 977 + rr * 31 + (rr ? 5 : 0));
      off.length = 0;
      const pool = W.filter((w) => !S.own.includes(w.i));
      while (off.length < Math.min(8 + 3 * pk("offer"), pool.length)) {
        const ty = types[off.length],
          c = pool.filter(
            (w) =>
              !off.includes(w) &&
              (!ty || w.type === ty) &&
              (S.night > 2 || w.price <= 4) &&
              !off.some((o) => o.style === w.style),
          );
        const q = c.length ? c : pool.filter((w) => !off.includes(w));
        off.push(q[Math.floor(r() * q.length)]);
      }
    };
    offers();
    let bill = null;
    if (S.debt > 0) {
      const v = Math.max(0, Math.min(S.debt, Math.floor(sum / 200) * 100, S.cash));
      S.debt -= v;
      S.cash -= v;
      bill = {
        t: `외상 ${won(v)}을 갚았어요. ${S.debt ? `${won(S.debt)} 남았어요.` : "이제 다 갚았어요!"}`,
        q: S.debt ? "천천히 갚아도 돼. 밥은 먹고 다니고." : "역시, 믿고 있었어.",
      };
    }
    if (S.night % 5 === 0) {
      const v = rent();
      if (S.cash >= v) {
        S.cash -= v;
        S.paid++;
        bill = {
          pay: 1,
          t: `월세 ${won(v)}을 냈어요.`,
          q:
            S.paid === 1
              ? "놀랐지? 이 건물, 사실 내 거야. 장사 잘되나 보러 온 거였어."
              : TK.pick(Math.random, [
                  "제때 주니 얼마나 이뻐. 귤 좀 놓고 갈게.",
                  "요즘 가게에 불이 늘 환하더라. 보기 좋아.",
                  "이번 달도 고생했어. 감기 조심하고.",
                ]),
        };
      } else {
        const m = v - S.cash;
        S.debt += m;
        S.cash = 0;
        bill = {
          pay: 1,
          bad: 1,
          t: `월세 ${won(v)} 중 ${won(m)}은 외상으로 달았어요. 번 돈의 절반으로 조금씩 갚아요.`,
          q: "괜찮아, 나도 장사해 봐서 알아. 다음에 줘.",
        };
      }
    }
    const nightNo = S.night;
    let bx = null,
      bc = null;
    const boxes = (n) =>
      (bc ??= (() => {
        const r = G.rng(S.seed * 3 + n * 1013),
          L = W.filter((w) => !S.own.includes(w.i)),
          T = [];
        for (const c of [
          "스페인",
          "이탈리아",
          "독일",
          "포르투갈",
          "호주",
          "칠레",
          "아르헨티나",
          "미국",
          "뉴질랜드",
          "오스트리아",
          "그리스",
          "헝가리",
          "남아프리카",
        ])
          T.push([c + "에서 온 상자", (w) => w.country === c]);
        for (const [a, b] of [
          ["거품 상자", "스파클링"],
          ["분홍 상자", "로제"],
          ["달콤한 밤 상자", "디저트"],
          ["난롯가 상자", "주정강화"],
        ])
          T.push([a, (w) => w.type === b]);
        T.push(
          ["소고기 굽는 날 상자", (w) => w.food.includes("소고기")],
          ["바닷가 상자", (w) => w.food.includes("회") || w.food.includes("해물")],
          ["매운맛 친구들 상자", (w) => w.food.includes("매운음식")],
          ["선물용 상자", (w) => w.gift >= 3],
          ["만 원의 행복 상자", (w) => w.price === 1],
          ["피노 누아 상자", (w) => w.grape.includes("피노 누아")],
          ["초보 환영 상자", (w) => w.food.includes("입문")],
        );
        const o = [];
        for (const [n, f] of TK.shuf(r, T)) {
          const s = new Set(),
            c = TK.shuf(r, L.filter(f))
              .filter((w) => !s.has(w.style) && !o.some((b) => b.w.includes(w)) && s.add(w.style))
              .slice(0, gear("deal") ? 6 : 4);
          if (c.length === (gear("deal") ? 6 : 4)) o.push({ n, w: c });
          if (o.length === 3) break;
        }
        return o;
      })());
    S.night++;
    /* 제안은 그 밤에 한 번 정해진다 */ save();
    const draw = () => {
      const p = $("end").firstElementChild,
        y = p.scrollTop;
      p.replaceChildren(starEl(st3), el("h2", "ct", nth(nightNo) + "이 끝났어요"));
      {
        const c = S.ch - (pass && S.ch <= 5 ? 1 : 0),
          d = pass ? 5 : pass === false ? 5 : S.day - 1,
          tr = el("div", "trk");
        for (let i = 1; i <= 5; i++) {
          const x = el(
            "i",
            i <= d && !(i === 5 && pass === false)
              ? "on"
              : i === d + 1 || (i === 5 && pass === false)
                ? "cur"
                : "",
            i === 5 ? "시험" : i,
          );
          tr.append(x);
        }
        const e = EX[Math.min(pass ? S.ch - 1 : S.ch, 4)];
        p.append(
          tr,
          el(
            "p",
            "trt",
            pass
              ? `${e[1]} 합격!`
              : pass === false
                ? `아깝다! 합격까지 ${E[0] - av}점 모자랐어요. 다음 밤에 다시 볼 수 있어요.`
                : S.day === 5
                  ? `다음 밤은 시험이에요. 평균 ${e[0]}점을 넘기면 ‘${e[1]}’!`
                  : `시험까지 ${5 - S.day}일. 평균 ${e[0]}점을 넘기면 ‘${e[1]}’를 받아요.`,
          ),
        );
      }
      const s = el("div", "sum");
      for (const [a, b] of [
        ["평균 점수", av + "점"],
        ["오늘 번 돈", won(sum)],
        ["가진 돈", won(S.cash)],
      ]) {
        const d = el("div", "", a);
        d.append(el("b", "", b));
        s.append(d);
      }
      p.append(s);
      for (const b of bns) p.append(el("div", "bn", b));
      {
        const d = el("div", "bill" + (bill?.bad ? " bad" : "")),
          t = el("div");
        d.append(face("soonja"), t);
        if (bill) t.append(el("b", "", bill.t), el("span", "", `건물주 순자: “${bill.q}”`));
        else {
          const n = 5 - (nightNo % 5);
          t.append(
            el("b", "", `월세까지 ${n}밤, ${won(rent())}`),
            el("span", "", S.paid ? "건물주는 순자 할머니예요." : "건물주가 누군지는 아직 몰라요."),
          );
          if (!S.paid) d.firstChild.style.filter = "brightness(0) opacity(.55)";
        }
        p.append(d);
        const c = el("button", "sc2"),
          cv = el("canvas"),
          x = el("div"),
          can = buyable();
        cv.width = 360;
        cv.height = 200;
        x.append(
          el("b", "", "가게 꾸미고 장비 사기"),
          el(
            "span",
            "",
            S.debt
              ? "외상을 갚으면 살 수 있어요. 구경은 언제든지!"
              : can
                ? `지금 가진 돈으로 살 수 있는 게 ${can}가지 있어요.`
                : "돈을 조금 더 모으면 살 수 있어요. 구경해 보세요.",
          ),
        );
        c.append(cv, x);
        c.onclick = () => {
          sfx.tap();
          store(() => {
            draw();
            $("end").hidden = false;
          });
        };
        p.append(c);
        SHOP.thumb(cv, "loc", S.eq.loc, ownB, [], S.eq);
      }
      const g = el("div", "gs");
      for (const l of log) {
        const d = el("div"),
          m = el("div");
        m.append(document.createTextNode(P[l.who][0]), el("small", "", l.w));
        d.append(face(l.who), m, el("em", "", `${l.s}점 ${grade(l.s)}`));
        g.append(d);
      }
      p.append(g);
      {
        const bs = boxes(nightNo);
        if (bs.length) {
          p.append(
            el("h3", "", "오늘 도착한 상자"),
            el("p", "", bx == null ? "공짜예요. 하나만 골라 진열장에 넣으세요." : "진열장에 넣었어요."),
          );
          const o = el("div", "bxs");
          bs.forEach((b, i) => {
            const d = el("button", bx === i ? "on" : ""),
              pc = el("div");
            for (const w of b.w) pc.append(bimg(w));
            d.append(
              el("b", "", b.n),
              pc,
              el("span", "", b.w.map((w) => w.style.replace(/ \(.*\)$/, "")).join(", ")),
            );
            d.disabled = bx != null;
            d.onclick = () => {
              bx = i;
              S.own.push(...b.w.map((w) => w.i));
              achieve();
              save();
              sfx.coin();
              hud();
              draw();
              shop();
            };
            o.append(d);
          });
          p.append(o);
        }
      }
      p.append(
        el("h3", "", "새 와인 들이기"),
        el("p", "", `한 번 들이면 계속 팔 수 있고 진열장에도 꽂혀요. 지금 ${S.own.length}종이 있어요.`),
      );
      const o = el("div", "of");
      for (const w of off) {
        const c =
            Math.round(([0, 15000, 25000, 40000, 70000, 110000][w.price] * (1 - 0.1 * pk("disc"))) / 100) *
            100,
          got = S.own.includes(w.i),
          b = el("button", got ? "got" : "");
        b.append(bimg(w), el("span", "", w.style), el("b", "", got ? "들였어요" : won(c)));
        b.onclick = () =>
          card(w, false, {
            label: got ? "이미 있어요" : `${won(c)}에 들이기`,
            off: got || S.cash < c,
            f() {
              S.cash -= c;
              S.own.push(w.i);
              achieve();
              save();
              sfx.coin();
              hud();
              draw();
              shop();
            },
          });
        o.append(b);
      }
      p.append(o);
      const f = el("div", "ft"),
        q = el("button", "soft", "다른 와인 보기 (5,000원)"),
        n = el("button", "soft", "와인 노트"),
        b = el("button", "red", S.day === 5 ? "소믈리에 시험 보기" : nth(S.night) + " 열기");
      q.disabled = S.cash < 5000;
      q.onclick = () => {
        S.cash -= 5000;
        rr++;
        offers();
        save();
        hud();
        sfx.tap();
        draw();
      };
      n.onclick = note;
      b.onclick = openNight;
      f.append(q, n, b);
      p.append(f);
      p.scrollTop = y;
    };
    achieve();
    save();
    const show = () => {
      draw();
      $("end").hidden = false;
      $("end").firstElementChild.scrollTop = 0;
      if (st3)
        for (let i = 0; i < st3; i++)
          setTimeout(() => tone(880 * [1, 1.26, 1.5][i], 0, 0.7, 0.08, "triangle"), 330 + i * 280);
      if (st3 === 3) confetti(90);
    };
    levelUp(() => (pass ? badge(E, av, show) : show()));
  }
  /* 시험 합격 */
  function badge(E, av, then) {
    shop();
    const p = $("up").firstElementChild,
      fin = S.ch === 5;
    p.replaceChildren(
      el("div", "bdg", E[3]),
      el("h2", "", fin ? "마스터 소믈리에가 됐어요!" : "시험에 합격했어요!"),
      el("p", "bn2", `평균 ${av}점으로 ‘${E[1]}’를 받았어요`),
      el(
        "div",
        "bn",
        S.ch > 5 ? "마스터의 실력은 여전하네요. 50,000원을 받았어요." : `${E[2]}. 상금 50,000원도 받았어요.`,
      ),
    );
    if (fin)
      p.append(
        el(
          "p",
          "bn2",
          `${S.night - 1}일 밤 동안 손님 ${S.served}명을 만나고, 와인 ${S.own.length}종을 모으고, 단골 ${Object.keys(S.reg).length}명을 만들었어요. 가게는 계속 열 수 있어요.`,
        ),
      );
    const f = el("div", "ft"),
      b = el("button", "red", S.ch > 5 ? "계속하기" : "달라진 가게 보기");
    b.onclick = () => {
      $("up").hidden = true;
      if (S.ch > 5 || calm) {
        then();
        return;
      }
      $("talk").style.visibility = "hidden";
      $("who").className = "bye";
      confetti(80);
      setTimeout(() => {
        $("talk").style.visibility = "";
        then();
      }, 2600);
    };
    f.append(b);
    p.append(f);
    $("up").hidden = false;
    confetti(160);
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((q, i) => tone(q, i * 0.11, 1, 0.08, "triangle"));
  }

  let tab = 0;
  function note() {
    const p = $("note").firstElementChild;
    p.replaceChildren(el("h2", "", "와인 노트"));
    {
      const q = el("div", "acts");
      for (const [t, f] of [
        ["반이에게 물어보기", () => BAN.open()],
        ["와인 일기", () => DIARY.open("d")],
        ["와인 교실", () => STUDY.open()],
      ]) {
        const b = el("button", "go", t);
        b.onclick = () => {
          sfx.tap();
          f();
        };
        q.append(b);
      }
      q.style.margin = "14px 0 0";
      if (!rushT) p.append(q);
    }
    const t = el("div", "tb");
    [
      `도감 ${S.own.length}/${W.length}`,
      `배운 것 ${S.tips.length}`,
      `단골 ${Object.keys(S.reg).length}/${ART.length}`,
      `업적 ${Object.keys(S.ach).length}/${AC.length}`,
      "내 능력",
    ].forEach((x, i) => {
      const b = el("button", "", x);
      b.setAttribute("aria-pressed", i === tab);
      b.onclick = () => {
        tab = i;
        note();
      };
      t.append(b);
    });
    p.append(t);
    if (tab === 0) {
      const own = S.own.map((i) => W[i]);
      for (const ty of TY) {
        const a = own.filter((w) => w.type === ty),
          n = W.filter((w) => w.type === ty).length;
        p.append(el("h3", "", `${ty} ${a.length}/${n}`));
        const g = el("div", "gd");
        for (const w of a) {
          const b = el("button");
          b.setAttribute("aria-label", w.style + " " + w.wine);
          const im = bimg(w);
          b.append(im);
          b.onclick = () => card(w);
          g.append(b);
        }
        if (a.length < n) g.append(el("span", "", `+${n - a.length}`));
        p.append(g);
      }
      const cr = el(
        "p",
        "",
        "와인 이름, 산지, 품종, 도수는 X-Wines 데이터(de Azambuja 외, 2023)에서 가져왔어요. 라벨은 이 가게가 새로 디자인했고 손님 그림은 이미지 생성 AI로 만들었어요. 맛 수치와 가격은 게임을 위한 추정치예요.",
      );
      cr.style.cssText = "margin-top:20px;font-size:14px;color:#626775";
      p.append(cr);
    }
    if (tab === 1) {
      const d = el("div", "tl");
      if (!S.tips.length) d.append(el("p", "", "손님을 만나면 여기에 배운 점이 쌓여요."));
      for (const x of S.tips) d.append(el("p", "", x));
      p.append(d);
    }
    if (tab === 2) {
      const g = el("div", "gs");
      for (const k of ART) {
        const n = S.reg[k] || 0,
          d = el("div"),
          m = el("div");
        m.append(
          document.createTextNode(`${P[k][0]}, ${P[k][1]}`),
          el(
            "small",
            "",
            n
              ? "마음에 쏙 든 와인을 " + n + "번 골라 줬어요"
              : lvl() < comeAt(k)
                ? `레벨 ${comeAt(k)}이 되면 찾아와요`
                : "85점을 넘기면 단골이 돼요",
          ),
        );
        const fc = face(k);
        if (!n) fc.style.filter = "grayscale(1) brightness(.6)";
        d.append(fc, m, el("em", "", n ? "단골" : ""));
        g.append(d);
        if (n && STORY[k]) {
          const st = el("div", "st");
          st.style.cssText = "display:block;font-weight:500";
          [1, 3, 5].forEach((c, i) => {
            if (n >= c) {
              const x = el("p", "", STORY[k][i]);
              x.style.marginBottom = "10px";
              st.append(x);
            }
          });
          const nx = [1, 3, 5].find((c) => n < c);
          if (nx) st.append(el("p", "lk", `다음 이야기까지 ${nx - n}번 더`));
          g.append(st);
        }
      }
      p.append(g);
    }
    if (tab === 3) {
      p.append(el("h3", "", "특별한 손님"));
      const z = el("div", "ac2");
      for (const k of ORDER) {
        const n = S.sm[k],
          x = el("div", n ? "got" : "");
        x.append(
          el("i", "", n ? "♥" : "?"),
          el("b", "", n ? NAME[k] : "아직 못 만났어요"),
          el(
            "span",
            "",
            n ? `${n}번 만남${S.mb[k] != null ? `, 최고 ${S.mb[k]}점` : ""}` : "다음 밤에 올지도 몰라요",
          ),
        );
        z.append(x);
      }
      p.append(z, el("h3", "", "업적"));
      const g = el("div", "ac2");
      for (const [k, t, d] of AC) {
        const x = el("div", S.ach[k] ? "got" : "");
        x.append(el("i", "", "★"), el("b", "", t), el("span", "", d));
        g.append(x);
      }
      p.append(g);
    }
    if (tab === 4) {
      const l = lvl();
      p.append(el("p", "", `레벨 ${l}. 다음 레벨까지 경험치 ${need(l + 1) - S.rep}이 남았어요.`));
      const e = el("div", "bds");
      EX.forEach((x, i) => {
        const d = el("div", S.ch > i ? "got" : "");
        d.append(el("i", "", S.ch > i ? x[3] : "?"), el("b", "", x[1]), el("span", "", `평균 ${x[0]}점`));
        e.append(d);
      });
      p.append(el("h3", "", "배지"), e, el("h3", "", "고른 능력"));
      const g = el("div", "ac2");
      const o = Object.keys(PK).filter(pk);
      if (!o.length) p.append(el("p", "", "레벨이 오르면 능력을 고를 수 있어요."));
      for (const k of o) {
        const x = el("div", "got");
        x.append(el("i", "", pk(k)), el("b", "", PK[k][0]), el("span", "", PK[k][1]));
        g.append(x);
      }
      p.append(g);
    }
    const f = el("div", "ft"),
      b = el("button", "red", "닫기");
    b.onclick = () => ($("note").hidden = true);
    f.append(b);
    p.append(f);
    $("note").hidden = false;
  }
  const learn = () => {
    const A = {
      el,
      W,
      get S() {
        return S;
      },
      bimg,
      card: (w) => card(w),
      won,
      PRICE: G.PRICE,
      sfx,
      save,
      achieve,
      confetti,
      calm,
      study: (k) => STUDY.open(k, () => BAN.open()),
      ask: (q) => {
        STUDY.close();
        BAN.open(q);
      },
    };
    A.ask = (q) => {
      if ($("stu") && !$("stu").hidden) STUDY.close();
      if (DIARY.isOpen) DIARY.close();
      BAN.open(q);
    };
    $("cat0").append(BAN.svg(BAN.CAT));
    BAN.init(A);
    STUDY.init(A);
    DIARY.init(A);
    const d = el("div", "two");
    for (const [v, t, x, f] of [
      [BAN.CAT, "뭐 마실까?", "고양이 반이가 골라 줘요", () => BAN.open()],
      [DIARY.IT, "취향 테스트", "나와 닮은 와인 찾기", () => DIARY.open("t")],
      [DIARY.ID, "와인 일기", "마신 와인과 내 취향", () => DIARY.open("d")],
      [BAN.BOOK, "와인 교실", "나라, 품종, 맛 공부", () => STUDY.open()],
    ]) {
      const b = el("button"),
        k = el("div", "", t);
      k.append(el("span", "", x));
      b.append(BAN.svg(v), k);
      b.onclick = () => {
        audio();
        sfx.tap();
        f();
      };
      d.append(b);
    }
    document.querySelector("#title .in .b").after(d);
  };
  $("bk").onclick = () => {
    sfx.tap();
    note();
  };
  const SI = [
    '<path d="M11 5L6.500 9H3v6h3.500L11 19z" fill="currentColor"/><path d="M15 9l6 6M21 9l-6 6"/>',
    '<path d="M11 5L6.500 9H3v6h3.500L11 19z" fill="currentColor"/><path d="M15 8.500a5 5 0 010 7M17.800 5.700a9 9 0 010 12.600"/>',
  ];
  const sndUI = () => {
    $("snd").textContent = snd ? "소리 켬" : "소리 끔";
    const z = $("snd0");
    z.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SI[+snd]}</svg><span>${snd ? "소리 켬" : "소리 끔"}</span>`;
    z.setAttribute("aria-label", snd ? "소리 끄기" : "소리 켜기");
    for (const b of [$("snd"), z]) b.setAttribute("aria-pressed", snd);
  };
  $("snd").onclick = $("snd0").onclick = () => {
    snd = !snd;
    try {
      localStorage.setItem("halfpast12-snd", snd ? "1" : "0");
    } catch {}
    sndUI();
    if (snd) {
      audio();
      sfx.tap();
    }
    amb();
  };
  sndUI();
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("store").hidden) {
        $("sx").click();
        return;
      }
      if ($("card").hidden) {
        if (DIARY.isOpen) {
          DIARY.close();
          return;
        }
        if ($("stu") && !$("stu").hidden) {
          STUDY.close();
          return;
        }
        if (window.BAN.isOpen) {
          BAN.close();
          return;
        }
      }
      for (const i of rushT ? ["card"] : ["card", "note", "cel"])
        if (!$(i).hidden) {
          $(i).hidden = true;
          break;
        }
    }
  });

  (async () => {
    rO.on();
    const b = $("start"),
      bar = $("bar").firstElementChild;
    let st;
    try {
      [W, st] = await Promise.all(["wines.json", "start.json"].map((u) => fetch(u).then((r) => r.json())));
    } catch {
      b.textContent = "불러오지 못했어요. 새로고침해 주세요";
      return;
    }
    const old = load();
    S = { ...fresh(), ...old };
    S.eq = { ...fresh().eq, ...S.eq };
    const newbie = () => {
      S.own = [...st];
      restock(24, 7);
      S.bx = 1;
    };
    if (!S.own.length) newbie();
    let gift = 0;
    if (!S.bx) {
      gift = restock(24, S.seed + 5);
      S.bx = 1;
      save();
    }
    const need = [...["calm", "happy", "sad"].map((m) => `img/c/minji_${m}.webp`)];
    let n = 0;
    need.push(...S.own.slice(-60).map((i) => W[i]));
    await Promise.all(
      need.map((u) =>
        (typeof u === "string" ? pre(u) : bottle(u)).then(() => {
          bar.style.width = (++n / need.length) * 100 + "%";
        }),
      ),
    );
    await shop();
    learn();
    $("bar").style.visibility = "hidden";
    b.disabled = false;
    b.textContent = old && (old.night > 1 || old.served) ? nth(S.night) + " 이어 하기" : "가게 문 열기";
    if (old && old.night > 1) {
      const q = $("prog");
      q.hidden = false;
      q.textContent = `Lv.${lvl()}${S.ch ? ", " + EX[Math.min(S.ch, 5) - 1][1] : ""}. ${S.day === 5 ? "오늘 밤은 소믈리에 시험이에요" : `소믈리에 시험까지 ${5 - S.day}일`}`;
    }
    b.onclick = () => {
      audio();
      sfx.bell();
      if (gift) {
        toast("창고 정리하다 발견", `새 와인 ${gift}종`);
        gift = 0;
      }
      levelUp(openNight);
    };
    if (old && old.night > 1) {
      const f = $("fresh");
      f.hidden = false;
      f.onclick = () => {
        if (f.dataset.s) {
          S = { ...fresh(), wish: S.wish, stu: S.stu, stm: S.stm };
          newbie();
          save();
          shop();
          $("prog").hidden = true;
          f.hidden = true;
          b.textContent = "가게 문 열기";
        } else {
          f.dataset.s = 1;
          f.textContent = "정말 지울까요? 한 번 더 누르기";
        }
      };
    }
  })();
}
