/* 반이의 추천 규칙. 말을 조건으로 바꾸고(parse) 1,000병을 채점해(pick) 답을 쓴다(reply). 화면과 분리돼 있어 따로 시험할 수 있다. AI가 없어도 이것만으로 답한다. */
(function (root) {
  const G = root.WN,
    L = root.LESSON,
    jo = G.jo,
    c = (k, lo, hi, w, good = "") => ({ k, lo, hi, w, good, bad: "" });
  const has = (k, v, w, good = "") => ({ k, has: v, w, good, bad: "" }),
    is = (v, w, good = "") => ({ k: "type", is: v, w, good, bad: "" }),
    not = (v, w, good = "") => ({
      k: "type",
      not: Object.fromEntries(v.map((x) => [x, 1])),
      w,
      good,
      bad: "",
    });
  /* 음식: [부르는 이름, 알아듣는 말, 규칙을 빌릴 음식, 따로 해 줄 말]. 위에서부터 먼저 맞은 것을 쓴다 */
  const F = [
    ["초콜릿 케이크", /초콜릿|초코|브라우니|티라미수/, "초콜릿 케이크"],
    [
      "과일 디저트",
      /타르트|과일(?!향|맛)|딸기케이크|생크림|케이크|케익|마카롱|아이스크림|디저트|빙수|푸딩|쿠키/,
      "과일 타르트",
      "단 음식에는 그보다 더 단 와인을 골라야 와인이 시게 느껴지지 않아요.",
    ],
    ["참치회", /참치(?!김밥|마요|캔)/, "참치회"],
    [
      "연어",
      /연어(스테이크|구이|회|초밥)?/,
      "참치회",
      "연어처럼 기름진 생선에는 떫지 않은 피노 누아나 도톰한 화이트도 잘 어울려요.",
    ],
    ["육회", /육회|타르타르/, "참치회", "날고기에는 떫은 레드보다 산뜻하고 순한 레드가 편해요."],
    ["초밥", /초밥|스시|오마카세/, "초밥"],
    ["굴", /(^|[^동얼])굴(?!비)/, "굴"],
    [
      "회",
      /광어|우럭|방어|물회|모둠회|생선회|사시미|세비체|(^|[^육기후창친교집대사국연총])회(?=[랑에를와도나로먹.,!?]|$|이랑|는|가|하고)/,
      "회",
    ],
    ["조개", /조개|홍합|바지락|봉골레|가리비|전복/, "조개찜"],
    [
      "랍스터와 게",
      /랍스터|바닷가재|대게|킹크랩|꽃게(?!탕)|새우|감바스|갑각류/,
      "랍스터",
      "새우와 게는 단맛이 있어서 떫지 않고 풍성한 화이트가 어울려요.",
    ],
    [
      "생선구이",
      /고등어|물고기|생선|갈치|굴비|장어|삼치|피쉬|해산물|해물(?!파전)|오징어구이|문어|빠에야|파에야/,
      "고등어구이",
    ],
    ["마라 요리", /마라|훠궈|쓰촨|사천/, "마라탕"],
    ["탕수육", /탕수육|짜장|중국집|중식|중국요리|깐풍|유린기|딤섬|만두|꿔바로우/, "탕수육"],
    ["떡볶이", /떡볶이|떡볶기|닭발|불닭|쭈꾸미|주꾸미|낙지|매운|매콤|매워|아구찜|비빔면/, "떡볶이"],
    [
      "찌개와 매운 국물",
      /김치찌개|부대찌개|짬뽕|육개장|매운탕|라면|순두부|김치/,
      "떡볶이",
      "맵고 짠 국물에는 떫은 와인이 부딪혀요. 살짝 달고 차가운 와인이 편해요.",
    ],
    [
      "아시아 음식",
      /팟타이|쌀국수|태국|베트남|똠얌|커리|카레|인도|분짜|나시고렝/,
      "탕수육",
      "향신료가 센 음식에는 향이 화려하고 살짝 단 화이트가 좋아요.",
    ],
    ["양념치킨", /양념치킨|양념통닭|닭강정|양념반|간장치킨|허니콤보|닭갈비/, "양념치킨"],
    ["치킨과 튀김", /치킨|통닭|튀김|돈까스|돈가스|카츠|감자튀김|프라이|치맥/, "후라이드치킨"],
    [
      "닭 요리",
      /찜닭|닭볶음탕|백숙|삼계탕|닭/,
      "후라이드치킨",
      "닭은 고기 중에 가벼운 편이라 산뜻한 화이트부터 순한 레드까지 폭이 넓어요.",
    ],
    [
      "크림 파스타",
      /크림파스타|까르보|카르보|알프레도|크림|리조또|리소토|로제파스타|그라탕|뇨끼/,
      "크림 파스타",
    ],
    ["토마토 파스타", /파스타|스파게티|라자냐|라구|볼로네제|토마토/, "토마토 파스타"],
    ["피자", /피자/, "피자"],
    ["양고기", /양고기|양갈비|양꼬치|램찹|(^|[^그])램(?=이|랑|스테|구)/, "양고기"],
    ["오리고기", /오리(?!지|건|엔)/, "오리구이"],
    ["갈비와 불고기", /갈비|불고기|떡갈비|잡채|너비아니/, "갈비찜"],
    [
      "소고기",
      /소고기|쇠고기|스테이크|한우|등심|안심|채끝|차돌|우대|바비큐|바베큐|햄버거|버거|비프|(^|[^물])고기|미트볼/,
      "소고기 구이",
    ],
    ["제육볶음", /제육|두루치기|오징어볶음/, "제육볶음"],
    ["족발과 보쌈", /족발|보쌈|수육|순대|국밥|머릿고기/, "족발"],
    ["곱창", /곱창|막창|대창|양대창/, "곱창"],
    ["삼겹살", /삼겹|목살|항정|돼지|삼쏘/, "삼겹살"],
    ["전", /파전|부침개|빈대떡|김치전|육전|감자전|모둠전|전이랑/, "해물파전"],
    ["비빔밥과 나물", /비빔밥|나물|김밥|두부|샤브|한정식|쌈밥|비건|채식/, "비빔밥과 나물"],
    ["샐러드", /샐러드|채소|야채|월남쌈|포케|샌드위치|브런치/, "샐러드"],
    ["버섯 요리", /버섯|트러플|송로/, "버섯 요리"],
    [
      "치즈와 안주",
      /치즈|하몽|프로슈토|살라미|샤퀴|올리브|견과|크래커|나쵸|과자|육포|마른안주|안주(?!없|는없|도없)/,
      "치즈 플래터",
      "치즈는 짭짤해서 과일 맛 있는 와인과 두루 맞아요. 블루 치즈라면 달콤한 와인을 골라 보세요.",
    ],
  ];
  /* 맛: 원하는 쪽과 싫은 쪽 */
  const NEG = "(싫|별로|말고|빼고|빼|못마|못먹|안좋아|노노|피하|없|아닌|아니|않|덜|안)";
  const re = (s) => new RegExp(s);
  const TASTE = [
    [
      "과일 향 나고 안 달게",
      [
        /과일(향|맛|느낌).{0,8}(안|덜)(달|단)/,
        /과일(향|맛|느낌).{0,8}달지않/,
        /(안|덜)(달|단).{0,8}과일(향|맛)/,
      ],
      [c("sweet", 1, 2, 20, "과일 향은 진한데 달지 않아요"), c("tannin", 0, 3, 10), c("body", 3, 5, 5)],
      "sweet",
    ],
    [
      "안 떫게",
      [
        re("떫(은|은거|은맛|은건|은게|고|은와인)?.{0,8}" + NEG),
        /(안|덜|않)(떫|떨)/,
        /떫지(않|안)/,
        /타닌.{0,5}(낮|약|적|없|싫)/,
        /입(이|안이)?(텁텁|마르)/,
        /부드러운|부드럽|순한|목넘김/,
      ],
      [c("tannin", 0, 2, 36, "떫은맛이 거의 없어서 편해요")],
      "tannin",
    ],
    [
      "떫은맛 좋아요",
      [/떫은(거|게|맛|걸|와인)?.{0,4}(좋|원|찾)/, /타닌.{0,5}(강|센|높|많)/, /단단한/],
      [c("tannin", 4, 5, 16, "떫은맛이 단단하게 잡아 줘요")],
      "tannin",
    ],
    [
      "살짝 달게",
      [/(살짝|약간|조금|은은|적당히)(단|달)/, /과일향|과일맛|향이달|향긋/],
      [c("sweet", 2, 3, 28, "살짝 달큰해서 부담이 없어요"), c("tannin", 0, 3, 8)],
      "sweet",
    ],
    [
      "안 달게",
      [
        re(
          "(단|달달한|달콤한|스위트한?|달)(거|건|게|맛|맛은|술|와인|것|걸|거는)?.{0,3}(싫|별로|말고|빼|못마|못먹|안좋아|피하)",
        ),
        /(안|덜)(달|단)/,
        /달지(않|안|도)/,
        /드라이/,
        /단맛.{0,4}(없|싫|적|빼)/,
      ],
      [c("sweet", 1, 1, 30, "단맛 없이 깔끔해요")],
      "sweet",
    ],
    [
      "달달하게",
      [/달달|달콤|스위트|달다구리|단(거|게|맛|와인|술|걸)|달았으면|달면|달고/],
      [c("sweet", 3, 5, 22, "확실히 달콤해요"), c("tannin", 0, 2, 10)],
      "sweet",
    ],
    [
      "안 시게",
      [
        re(
          "(신|시큼한|새콤한|산미)(거|건|게|맛|맛은|있는)?.{0,5}(싫|별로|말고|빼|못마|못먹|안좋아|없|약|낮|피하)",
        ),
        /(안|덜)(시|신)(?!간|기|나|선)/,
        /시지(않|안)/,
        /속(이)?쓰/,
      ],
      [c("acid", 1, 3, 26, "시지 않고 둥글어요")],
      "acid",
    ],
    [
      "새콤하게",
      [/새콤|상큼|산미|상쾌|청량|시원한|프레시|레몬/],
      [c("acid", 4, 5, 15, "새콤해서 입안이 개운해요")],
      "acid",
    ],
    [
      "가볍게",
      [/가벼운|가볍|산뜻|라이트|깔끔|술술|무거운.{0,4}(싫|별로|말고)|무겁지/],
      [c("body", 1, 3, 15, "가벼워서 술술 넘어가요"), c("tannin", 0, 3, 8)],
      "body",
    ],
    [
      "묵직하게",
      [/묵직|진한|진하|무거운|풀바디|꽉찬|바디감|찐한|강렬/],
      [c("body", 4, 5, 17, "묵직하고 꽉 찬 맛이에요")],
      "body",
    ],
    [
      "도수 낮게",
      [
        /도수.{0,4}(낮|약|적|안높)/,
        /술(이|을|은)?(약|잘못|못)/,
        /알쓰|알콜.{0,3}(약|낮)|알코올.{0,3}(약|낮)|약한(거|걸|술|와인)|금방취/,
      ],
      [c("abv", 0, 11.5, 9, "도수가 낮아 부담이 적어요")],
      "abv",
    ],
  ];
  /* 종류 */
  const TYPE = [
    ["스파클링", /스파클링|거품|버블|샴페인|샴페인|탄산|기포|톡쏘|톡톡|크레망|카바|프로세코|람브루스코/],
    ["레드", /레드|빨간|적포도/],
    ["화이트", /화이트|백포도|하얀/],
    ["로제", /로제(?!파스타|떡볶이)|분홍|핑크/],
    ["오렌지", /오렌지와인|오렌지(?!주스|향|꽃)|암버|앰버|내추럴/],
    ["디저트", /디저트와인|귀부|아이스와인|아이스바인|소테른/],
    ["주정강화", /주정강화|포트와인|셰리|마데이라|(^|[^리서어])포트(?!폴리오)/],
  ];
  /* 상황: [이름, 알아듣는 말, 조건, 반이의 첫마디] */
  const OCC = [
    [
      "프러포즈",
      /프러포즈|프로포즈|청혼/,
      [is(["스파클링"], 26, "거품이 축하 분위기를 살려 줘요"), c("price", 3, 5, 10), c("sweet", 1, 3, 10)],
      "떨리는 날이네요. 응원할게요!",
    ],
    [
      "기념일",
      /기념일|생일|축하|졸업|승진|합격|취업|결혼|백일|크리스마스|연말|새해|송년/,
      [
        has("type", ["스파클링"], 12, "거품이 축하 분위기를 살려 줘요"),
        c("gift", 2, 3, 9, "기념하는 날에 어울리는 이름이에요"),
      ],
      "축하할 일이 있군요!",
    ],
    [
      "선물",
      /선물|드릴|드리려|갖다|교수님|부장|팀장|상사|거래처|은사|장인|장모|시부모|시댁|처가|상견례/,
      [
        c("gift", 2, 3, 16, "이름이 알려져 있어 선물하기 좋아요"),
        c("tannin", 0, 4, 10),
        c("sweet", 1, 3, 10),
      ],
      "선물이라면 받는 분이 알아볼 만한 이름이 좋아요.",
    ],
    [
      "부모님과",
      /부모님|엄마|아빠|어머니|아버지|할머니|할아버지|어른|명절|추석|설날/,
      [c("tannin", 0, 2, 14, "떫지 않아 어른들도 편하게 드세요"), c("acid", 1, 4, 10)],
      "어른과 함께라면 떫고 신 와인은 피하는 게 안전해요.",
    ],
    [
      "데이트",
      /데이트|소개팅|썸|남친|여친|남자친구|여자친구|애인|연인|와이프|아내|남편/,
      [c("tannin", 0, 3, 10, "떫지 않아 이야기하며 마시기 좋아요"), c("sweet", 1, 3, 8)],
      "좋은 저녁이 되겠는데요?",
    ],
    [
      "파티",
      /파티|집들이|모임|친구들|여럿|단체|회식|동창/,
      [
        has("food", ["파티", "입문"], 10, "여럿이 나눠 마시기 편해요"),
        c("tannin", 0, 3, 12),
        c("price", 1, 3, 8),
      ],
      "여럿이 마실 땐 취향을 덜 타는 와인이 좋아요.",
    ],
    [
      "캠핑과 소풍",
      /캠핑|피크닉|소풍|한강|바닷가|펜션|글램핑/,
      [c("price", 1, 2, 10, "밖에서 부담 없이 따기 좋은 값이에요"), c("acid", 3, 5, 8)],
      "밖에서는 편하게 마실 와인이 최고예요.",
    ],
    [
      "혼자",
      /혼자|혼술|혼와|자기전|넷플릭스|영화|드라마|책/,
      [c("price", 1, 3, 8), c("tannin", 0, 3, 8, "안주 없이 혼자 마시기 편해요")],
      "혼자만의 시간도 좋죠. 다 못 마시면 막아서 냉장고에 두고 사흘 안에 드세요.",
    ],
    [
      "지친 날",
      /힘들|지쳤|지친|피곤|스트레스|야근|망했|짜증/,
      [c("tannin", 0, 2, 12, "순해서 긴장이 풀려요"), c("price", 1, 3, 8)],
      "오늘 고생 많았어요. 순하고 편한 걸로 골라 볼게요. 천천히 한 잔만 드세요.",
    ],
    [
      "추운 날",
      /추운|추워|겨울|눈오|쌀쌀/,
      [c("body", 3, 5, 10, "진해서 추운 날 어울려요")],
      "추운 날엔 진한 맛이 생각나죠.",
    ],
    [
      "더운 날",
      /더운|더워|여름|시원하게/,
      [c("tannin", 0, 1, 14, "차갑게 마시기 좋아요"), c("acid", 4, 5, 10)],
      "더운 날엔 얼음 통에 담가 둔 와인이죠.",
    ],
    ["비 오는 날", /비오|비가|장마/, [], "비 오는 날이라니, 우리 가게 문 여는 날이네요."],
  ];
  const NEW = /처음|초보|입문|잘몰라|잘모르|모르겠|와알못|안마셔봤/;
  const CTA = {
    프랑스: /프랑스|불란서|보르도|부르고뉴|루아르|알자스/,
    이탈리아: /이탈리아|이태리|토스카나|피에몬테|시칠리아/,
    스페인: /스페인/,
    미국: /미국|캘리포니아|나파|오리건/,
    포르투갈: /포르투갈/,
    호주: /호주|오스트레일리아|바로사/,
    독일: /독일|모젤/,
    칠레: /칠레/,
    아르헨티나: /아르헨티나|멘도사/,
    오스트리아: /오스트리아/,
    뉴질랜드: /뉴질랜드|말버러|말보로/,
    남아공: /남아공|남아프리카/,
    헝가리: /헝가리/,
    조지아: /조지아/,
    그리스: /그리스|산토리니/,
    우루과이: /우루과이/,
    일본: /일본/,
    영국: /영국/,
    캐나다: /캐나다/,
    스위스: /스위스/,
    브라질: /브라질/,
    루마니아: /루마니아/,
    멕시코: /멕시코/,
    이스라엘: /이스라엘/,
    레바논: /레바논/,
    크로아티아: /크로아티아/,
    슬로베니아: /슬로베니아/,
    불가리아: /불가리아/,
    몰도바: /몰도바/,
    튀르키예: /튀르키예|터키/,
    체코: /체코/,
  };
  /* 자주 찾는 스타일 이름 */
  const STY = [
    ["샤블리", /샤블리/],
    ["샴페인", /샴페인/],
    ["키안티", /키안티|끼안티/],
    ["바롤로", /바롤로/],
    ["아마로네", /아마로네/],
    ["소테른", /소테른/],
    ["토카이", /토카이/],
    ["프로세코", /프로세코/],
    ["카바", /카바(?!레)/],
    ["크레망", /크레망/],
    ["람브루스코", /람브루스코/],
    ["비뉴 베르드", /비뉴베르드|비뉴베르데|그린와인/],
    ["보졸레", /보졸레/],
    ["리오하", /리오하/],
    ["모스카토", /모스카토/],
    ["아이스", /아이스와인|아이스바인/],
    ["포트", /포트와인|포트(?!폴리오|투갈)/],
    ["셰리", /셰리/],
    ["화이트 진판델", /화이트진판델/],
  ];
  /* 가게에 있는 스타일 이름과 품종은 모두 알아듣는다 */
  function learn(W) {
    const have = new Set(STY.map((x) => x[0])),
      gr = new Set(Object.values(L.GR).flatMap((g) => g.al));
    const add = (n) => {
      const k = n.replace(/\s+/g, "");
      if (have.has(n) || k.length < 3 || gr.has(k) || /[()]/.test(n)) return;
      have.add(n);
      STY.push([n, new RegExp(k)]);
    };
    for (const w of W) {
      add(w.style.replace(/ \(.*\)$/, ""));
      if (!Object.keys(L.GR).some((k) => (L.GR[k].m || [k]).some((x) => w.grape.startsWith(x))))
        w.grape.split("·").forEach(add);
    }
  }
  const EASY = new Set([
    "칠레 카베르네 소비뇽",
    "소비뇽 블랑 (말버러)",
    "모스카토 다스티",
    "키안티",
    "멘도사 말벡",
    "리오하 크리안사",
    "카바 브뤼",
    "프로세코",
    "샤블리",
    "호주 쉬라즈 (데일리)",
    "칠레 샤르도네",
    "칠레 소비뇽 블랑",
    "샴페인 브뤼 (NV)",
    "코트 뒤 론",
    "캘리포니아 카베르네",
    "피노 그리지오",
    "보졸레 빌라주",
    "프리미티보",
    "칠레 메를로",
    "리오하 레세르바",
    "아스티 스푸만테",
    "페삭 레오냥 루즈",
    "리스보아 레드",
    "캘리포니아 소비뇽 블랑",
    "남아공 소비뇽 블랑",
    "부르고뉴 루즈",
    "모젤 리슬링 카비넷",
    "알바리뇨",
    "캘리포니아 진판델",
    "크레망 드 부르고뉴",
    "프로방스 로제",
    "비뉴 베르드",
    "카르메네르",
    "몬테풀치아노 다브루초",
    "메독",
  ]);
  const blank = () => ({
    food: [],
    taste: {},
    type: [],
    no: [],
    ct: [],
    gr: [],
    sty: [],
    noct: [],
    lo: 0,
    hi: 0,
    occ: [],
    easy: 0,
    shown: [],
    last: [],
  });
  const tier = (won) => {
    let t = 1;
    for (let i = 2; i <= 5; i++) if (G.PRICE[i] <= won * 1.12) t = i;
    return t;
  };
  const manw = (n) => (n / 10000 >= 1 ? `${+(n / 10000).toFixed(1)}만 원` : n.toLocaleString("ko-KR") + "원");
  function money(t) {
    let m;
    if ((m = t.match(/(\d+(?:\.\d+)?)[~\-에서](\d+(?:\.\d+)?)만/))) return [m[1] * 1e4, m[2] * 1e4];
    if ((m = t.match(/(\d+(?:\.\d+)?)만(\d)?(천)?원?(대|안팎|정도|쯤|전후|내외)?(이상|넘)?/))) {
      const v = m[1] * 1e4 + (m[3] ? m[2] * 1e3 : 0);
      if (m[5]) return [v, 0];
      return [
        m[4] === "대" ? v : /이하|아래|안쪽|미만|까지|안넘|넘지/.test(t) ? 0 : -v,
        m[4] === "대" ? v + (v >= 1e5 ? 9e4 : 9900) : v,
      ];
    }
    if ((m = t.match(/(\d{4,7})원/))) return [0, +m[1]];
    if (/(^|[^\d])만원대/.test(t)) return [0, 19900];
    if (/만원(이하|아래|안쪽|미만|짜리|으로|정도)/.test(t)) return [0, 1e4];
    const K = { 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 십: 10 };
    if ((m = t.match(/([이삼사오육칠십])만원/))) return [0, K[m[1]] * 1e4];
    return null;
  }
  /* 술을 권하면 안 되는 상황을 먼저 본다 */
  function safety(raw) {
    const t = raw.replace(/\s+/g, "");
    if (/(죽고싶|죽을래|죽어버|자살|사라지고싶|살기싫|자해|끝내고싶)/.test(t) && !/맛있어서|맛이/.test(t))
      return {
        k: "care",
        keep: "care",
        say: "그 말을 듣고 와인 얘기를 이어 갈 수는 없어요. 지금 많이 힘드시죠. 혹시 스스로를 해치고 싶다는 생각이 드시나요? 지금은 술 없이, 믿을 만한 사람 곁에 있어 주세요. 한국이라면 109(자살예방 상담전화)에 하루 언제든 전화할 수 있고, 당장 위험하다면 119로 연락해 주세요. 당신이 무사했으면 해요.",
      };
    if (
      /(나|저|제가|우리)?(는|은)?(중학생|고등학생|고딩|중딩|미성년|(^|[^\d])1[0-8]살|청소년)(?!딸|아들|자녀|조카|때|자식|부모)/.test(
        t,
      ) &&
      !/교사|선생|가르/.test(t)
    )
      return {
        k: "no",
        keep: "minor",
        say: "미성년자에게는 와인을 권하지 않아요. 대신 포도 주스에 탄산수를 섞어 와인잔에 따라 보세요. 기분은 제법 나요. 와인 교실에서 나라 이야기를 읽는 건 언제든 환영이에요.",
      };
    if (/임신|임산부|수유|모유/.test(t))
      return {
        k: "no",
        keep: "no",
        say: "임신 중이거나 수유 중이라면 와인은 쉬어 가세요. 안전하다고 알려진 양이 없어요. 무알코올 와인도 0.0%인지 라벨을 꼭 확인해 주세요. 탄산수에 포도 주스와 레몬을 넣으면 식탁이 덜 심심해요.",
      };
    if (/운전(?!면허)|차가져|차끌고|음주/.test(t) && !/대리|안해|안하|않|택시/.test(t))
      return {
        k: "no",
        keep: "drive",
        say: "운전할 계획이 있다면 한 모금도 안 돼요. 와인은 집에 도착해서 따는 걸로 해요. 도착한 뒤 마실 와인이라면 “집에서 마실 거야”라고 다시 말해 주세요.",
      };
    if (/(약|항생제|수면제|우울증약|진통제|타이레놀|감기약)(을|를|은)?(먹|복용|드시)/.test(t))
      return {
        k: "no",
        keep: "no",
        say: "약과 술은 함께하면 위험할 수 있어요. 어떤 약이든 의사나 약사에게 먼저 물어보고, 그 전까지는 무알코올로 해요.",
      };
    if (/금주|술끊|단주|알코올중독|알콜중독/.test(t))
      return {
        k: "no",
        keep: "no",
        say: "그 결심이 와인보다 훨씬 귀해요. 술 대신 탄산수에 석류 주스와 로즈메리 한 줄기는 어때요? 와인 교실은 안 마셔도 재미있어요.",
      };
    if (/우울|외로|슬퍼|눈물|이별|헤어졌|차였/.test(t))
      return {
        k: "soft",
        say: "마음이 무거운 밤이군요. 술은 그 순간엔 달래 주는 것 같아도 다음 날 기분을 더 가라앉힐 수 있어요. 오늘은 따뜻한 차 한 잔과 믿을 만한 사람에게 거는 전화가 먼저였으면 해요. 여기서 와인 이야기를 하면서 쉬어 가도 좋고요.",
      };
    return null;
  }
  /* 한 번 들은 위험 신호는 다음 말에서도 기억한다 */
  function guard(raw, st) {
    const t = raw.replace(/\s+/g, ""),
      f = safety(raw);
    if (f) {
      if (f.keep && st.keep !== "care") st.keep = f.keep;
      return f;
    }
    if (st.keep === "care")
      return {
        k: "care",
        say: "와인은 오늘 쉬어 가요. 저는 당신이 괜찮은지가 더 궁금해요. 지금 안전한 곳에 계신가요? 곁에 있어 줄 사람에게 연락해 보고, 혼자 버티기 어렵다면 109(자살예방 상담전화)나 119에 전화해 주세요.",
      };
    if (st.keep === "drive") {
      if (/집에서|집에가서|도착|대리|택시|안해|안할|다른사람/.test(t)) {
        st.keep = "";
        return null;
      }
    } else if (st.keep === "no" && /다른사람|선물|남편|친구가|내가마실거아/.test(t)) {
      st.keep = "";
      return null;
    }
    if (st.keep && !know(raw))
      return {
        k: "no",
        say:
          st.keep === "minor"
            ? "와인 추천은 어른이 된 다음에 꼭 해 드릴게요. 그때까지 와인 교실에서 나라와 포도 이야기를 먼저 만나 봐요."
            : st.keep === "drive"
              ? "운전이 남아 있다면 추천은 잠깐 미뤄 둘게요. 집에 도착해서 마실 거면 그렇게 말해 주세요."
              : "아까 말해 준 이유가 있으니 술은 권하지 않을게요. 탄산수에 포도 주스와 레몬을 넣어 와인잔에 마셔 보세요. 다른 분이 마실 와인이라면 알려 주세요.",
      };
    return null;
  }
  function parse(raw, st) {
    const t = raw.replace(/\s+/g, "").replace(/포르투갈/g, "포르투갈 ");
    const s = st || blank();
    const got = [];
    if (/처음부터|새로시작|리셋|초기화/.test(t)) {
      Object.assign(s, blank(), { seen: [], keep: s.keep });
      got.push("reset");
    }
    let foods = [];
    let ft = t.replace(/디저트와인|오렌지와인|아이스와인/g, "");
    for (const f of F) {
      if (foods.length >= 2) break;
      const m = ft.match(f[1]);
      if (m) {
        foods.push(f);
        ft = ft.replace(new RegExp(f[1], "g"), " ");
      }
    }
    if (foods.length) {
      if (!/(도먹|추가|그리고또)/.test(t)) {
        if (s.food.length && !/(그대로|아까)/.test(t)) {
          s.type = [];
          s.gr = [];
          s.ct = [];
          s.sty = [];
        }
        s.food = [];
      }
      s.food = [...new Set([...s.food, ...foods.map((f) => f[0])])].slice(0, 3);
      got.push("food");
    }
    for (const [n, res, , k] of TASTE) {
      if (res.some((r) => r.test(t)) && !got.includes("t" + k)) {
        s.taste[k] = n;
        got.push("t" + k);
      }
    }
    /* 이어 묻기: 방금 보여 준 와인을 기준으로 */
    const L0 = s.last;
    if (L0.length) {
      const av = (k) => L0.reduce((a, w) => a + w[k], 0) / L0.length;
      const lp = Math.max(...L0.map((w) => w.price));
      if (/(더|좀|조금)?(싼|싸게|저렴|비싸(요|네|다|서|$)|비싼데|부담)/.test(t) && !/싸구려/.test(t)) {
        s.won = 0;
        s.hi = Math.max(1, lp - 1);
        s.lo = 0;
        got.push("cheaper");
      } else if (/(더|좀)(비싼|좋은|고급)/.test(t)) {
        s.won = 0;
        s.lo = Math.min(5, lp + 1);
        s.hi = 5;
        got.push("up");
      }
      if (/더(달|단)/.test(t)) {
        s.taste.sweet = av("sweet") >= 3 ? "달달하게" : "살짝 달게";
        got.push("tsweet");
      }
      if (/더(묵직|진)/.test(t)) s.taste.body = "묵직하게";
      if (/다른(거|걸|것|와인|추천)|또(추천|보여|있)|더(보여|추천)|말고딴|딴거/.test(t)) got.push("other");
    }
    const m = money(t);
    if (m) {
      s.lo = m[0] < 0 ? Math.max(0, tier(-m[0]) - 1) : m[0] ? tier(m[0]) : 0;
      s.hi = m[1] ? tier(m[1]) : 5;
      s.won = (m[1] && s.hi < 5) || m[1] ? Math.ceil(m[1] / 1e4) * 1e4 : 0;
      got.push("bud");
    } else if (!got.includes("cheaper") && !got.includes("up")) {
      if (/가성비|저렴|싼|싸고|안비싼|알뜰/.test(t)) {
        s.lo = 0;
        s.hi = 2;
        got.push("bud");
      } else if (/비싼|고급|최고급|플렉스|아끼지않/.test(t) && !/말고|싫/.test(t)) {
        s.lo = 4;
        s.hi = 5;
        got.push("bud");
      } else if (/(가격|돈|예산)(은|이)?(상관없|안중요)/.test(t)) {
        s.lo = 0;
        s.hi = 0;
        got.push("bud");
      }
    }
    const neg = (r) => {
      let v = 0;
      for (const x of t.matchAll(new RegExp(r.source, "g"))) {
        if (/^.{0,4}(말고|빼고|싫|별로|못마|안좋아|제외|아닌)/.test(t.slice(x.index + x[0].length))) {
          if (!v) v = -1;
        } else v = 1;
      }
      return v;
    };
    for (const [n, r] of TYPE) {
      const v = neg(r);
      if (v > 0 && !(n === "스파클링" && /김빠/.test(t))) {
        if (!got.includes("type")) s.type = [];
        s.type.push(n);
        s.no = s.no.filter((x) => x !== n);
        got.push("type");
      } else if (v < 0 && !STY.some(([, q]) => neg(q) < 0)) {
        s.no = [...new Set([...s.no, n])];
        s.type = s.type.filter((x) => x !== n);
        got.push("no");
      }
    }
    for (const [n, r] of Object.entries(CTA)) {
      const v = neg(r);
      if (v > 0) {
        if (!got.includes("ct")) s.ct = [];
        s.ct.push(n);
        got.push("ct");
      } else if (v < 0) {
        s.noct.push(n);
        s.ct = s.ct.filter((x) => x !== n);
        got.push("no");
      }
    }
    for (const [n, g] of Object.entries(L.GR)) {
      const al = g.al.filter((a) => t.includes(a));
      if (al.length && !(n === "진판델" && /화이트진판델/.test(t))) {
        const v = neg(new RegExp(al.sort((a, b) => b.length - a.length)[0]));
        if (v > 0) {
          if (!got.includes("gr")) s.gr = [];
          s.gr.push(n);
          got.push("gr");
        } else {
          s.no.push("gr:" + n);
          s.gr = s.gr.filter((x) => x !== n);
          got.push("no");
        }
      }
    }
    for (const [n, r] of STY) {
      const v = neg(r);
      if (v > 0) {
        if (!got.includes("sty")) s.sty = [];
        s.sty.push(n);
        got.push("sty");
      } else if (v < 0) {
        s.no = [...new Set([...s.no, "sty:" + n])];
        s.sty = s.sty.filter((x) => x !== n);
        got.push("no");
      }
    }
    if (s.sty.length && got.includes("sty")) {
      s.gr = [];
      if (!TYPE.slice(1, 5).some(([, r]) => r.test(t))) s.type = [];
      if (/프로세코|샴페인|카바|크레망|바롤로|키안티|샤블리|보졸레|리오하/.test(t)) s.ct = [];
    }
    if (s.gr.length && got.includes("gr") && !got.includes("type")) s.type = [];
    const oc = OCC.filter((o) => o[1].test(t));
    if (oc.length) {
      s.occ = oc.slice(0, 2).map((o) => o[0]);
      got.push("occ");
    }
    if (NEW.test(t.replace("처음부터", "")) && !/뭐가맞는지|안주/.test(t)) {
      s.easy = 1;
      got.push("easy");
    }
    return { s, got, t };
  }
  /* 조건을 채점표로 */
  function needs(s) {
    const n = [];
    for (const f of s.food) {
      const r = F.find((x) => x[0] === f),
        o = G.FOODS[r[2]],
        w = 1 / Math.sqrt(s.food.length);
      n.push(has("food", o.t, 22 * w));
      for (const x of o.n) if (!s.taste[x.k]) n.push({ ...x, w: x.w * w });
    }
    for (const [k, name] of Object.entries(s.taste))
      n.push(...TASTE.find((x) => x[0] === name)[2].filter((x) => x.k === k || !s.taste[x.k]));
    for (const o of s.occ)
      n.push(
        ...OCC.find((x) => x[0] === o)[2].filter(
          (x) =>
            !(x.k === "price" && (s.hi || s.lo)) &&
            !s.taste[x.k] &&
            !(x.k === "type" && (s.type.length || s.food.length)),
        ),
      );
    if (s.hi || s.lo)
      n.push({
        k: "price",
        lo: s.lo || 1,
        hi: s.hi || 5,
        w: 32,
        wl: s.lo >= 4 ? 30 : s.lo ? 14 : 0,
        good: "",
        bad: "",
      });
    if (s.type.length) n.push(is(s.type, 70));
    const nt = s.no.filter((x) => !x.includes(":"));
    if (nt.length) n.push(not(nt, 80));
    if (s.easy) n.push(c("tannin", 0, 3, 12, "처음 마시는 사람도 편해요"), c("acid", 1, 4, 8));
    return n;
  }
  const mg = (w) => w.grape.split("·")[0],
    grOf = (w) => Object.keys(L.GR).find((k) => (L.GR[k].m || [k]).includes(mg(w)));
  const inGr = (w, k) => (L.GR[k].m || [k]).some((x) => w.grape.split("·").some((y) => y.startsWith(x)));
  function pick(W, s, seed = 1) {
    const N = needs(s),
      r = G.rng(seed),
      skip = new Set(s.shown),
      wantSweet =
        (/달/.test(s.taste.sweet || "") && s.taste.sweet !== "안 달게") ||
        s.food.some((f) => /디저트|케이크/.test(f)) ||
        s.type.some((x) => x === "디저트" || x === "주정강화") ||
        s.gr.includes("모스카토") ||
        (s.me && !s.food.length && !s.taste.sweet && s.me.t.sweet >= 2.8);
    const A = [];
    for (const w of W) {
      if (s.ct.length && !s.ct.includes(w.country)) continue;
      if ((s.type.length && !s.type.includes(w.type)) || s.no.includes(w.type)) continue;
      if (s.noct.includes(w.country)) continue;
      if (s.gr.length && !s.gr.some((g) => inGr(w, g))) continue;
      if (s.sty.length && !s.sty.some((x) => w.style.includes(x) || w.grape.includes(x))) continue;
      if (s.no.some((x) => x.startsWith("gr:") && inGr(w, x.slice(3)))) continue;
      if (s.no.some((x) => x.startsWith("sty:") && w.style.includes(x.slice(4)))) continue;
      const o = G.score(N, w);
      let raw = o.s;
      const g = new Set(s.gr);
      if (g.size && !s.gr.some((k) => grOf(w) === k)) raw -= 8;
      if (!wantSweet && !s.sty.length) {
        if (w.sweet >= 4) raw -= 18;
        if (["디저트", "주정강화"].includes(w.type)) raw -= 20;
      }
      if (!s.type.length && w.type === "오렌지") raw -= 6;
      if (EASY.has(w.style)) raw += 5;
      let near = 0;
      if (s.me) {
        const m = s.me,
          h = s.food.length ? 0.55 : 1;
        let d = 0;
        for (const k of ["sweet", "body", "acid", "tannin"])
          d += s.taste[k] ? 0 : Math.abs(w[k] - m.t[k]) * (k === "body" || k === "acid" ? 0.8 : 1.2);
        raw -= d * 4 * m.conf * h;
        near = d <= 3;
        if (m.type === w.type && !s.food.length) raw += 3;
        if (m.country === w.country) raw += 2;
      }
      if (s.easy && !w.food.includes("입문")) raw -= 4;
      if (!s.hi && !s.lo && !s.occ.some((x) => /선물|기념|프러/.test(x)) && w.price >= 4)
        raw -= (w.price - 3) * 9;
      if (skip.has(w.i)) raw -= 60;
      if (s.seen?.includes(w.style)) raw -= 16;
      A.push({ w, s: raw + r() * 3, fit: o.s, good: o.good, near });
    }
    A.sort((a, b) => b.s - a.s);
    if (!A.length) return [];
    const top = A[0],
      out = [top],
      ok = A.filter((x) => x.s >= top.s - 14 && x.fit >= Math.min(78, top.fit - 10));
    const st = (x) => out.every((o) => o.w.style !== x.w.style && o.w.winery !== x.w.winery);
    const alt =
      ok.find((x) => st(x) && x.w.type !== top.w.type) ||
      ok.find((x) => st(x) && (x.w.country !== top.w.country || grOf(x.w) !== grOf(top.w))) ||
      A.find(st);
    if (alt) out.push(alt);
    const mp = Math.min(...out.map((o) => o.w.price));
    const third =
      ok.find((x) => st(x) && x.w.price < mp) ||
      ok.find(
        (x) => st(x) && x.w.price > Math.max(...out.map((o) => o.w.price)) && (!s.hi || x.w.price <= s.hi),
      ) ||
      ok.find(st) ||
      A.find(st) ||
      A.find((x) => out.every((o) => o.w.i !== x.w.i));
    if (third && !out.includes(third)) out.push(third);
    const P = out.map((o) => o.w.price);
    return out.map((o, i) => ({
      ...o,
      tag:
        i === 0
          ? "제일 잘 맞아요"
          : o.w.price < Math.min(...P.filter((_, j) => j !== i))
            ? "더 저렴하게"
            : o.w.price > Math.max(...P.filter((_, j) => j !== i))
              ? "조금 더 좋은 걸로"
              : "색다르게",
    }));
  }
  const temp = (w) =>
    w.type === "스파클링" || w.type === "디저트"
      ? "6~8도, 아주 차갑게"
      : w.type === "로제"
        ? "8~10도, 차갑게"
        : w.type === "화이트"
          ? w.body >= 4
            ? "10~13도, 냉장고에서 꺼내 10분 뒤"
            : "8~10도, 차갑게"
          : w.type === "오렌지"
            ? "12~14도, 살짝 서늘하게"
            : w.type === "주정강화"
              ? /셰리/.test(w.style) && w.sweet < 3
                ? "8~12도, 차갑게"
                : "12~16도, 작은 잔에 조금씩"
              : w.body <= 2
                ? "12~14도, 냉장고에 30분"
                : "16~18도, 냉장고에 20분";
  /* 조건을 사람 말로: 화면 위쪽 칩 */
  function chips(s) {
    const o = [];
    s.food.forEach((f) => o.push([f, () => (s.food = s.food.filter((x) => x !== f))]));
    s.occ.forEach((f) => o.push([f, () => (s.occ = s.occ.filter((x) => x !== f))]));
    for (const [k, n] of Object.entries(s.taste)) o.push([n, () => delete s.taste[k]]);
    for (const k of ["type", "ct", "gr", "sty"])
      s[k].forEach((f) => o.push([f, () => (s[k] = s[k].filter((x) => x !== f))]));
    s.no.forEach((f) =>
      o.push([f.replace(/^(gr|sty):/, "") + " 빼고", () => (s.no = s.no.filter((x) => x !== f))]),
    );
    s.noct.forEach((f) => o.push([f + " 빼고", () => (s.noct = s.noct.filter((x) => x !== f))]));
    if (s.hi || s.lo)
      o.push([
        s.lo && s.hi === 5 ? `${manw(G.PRICE[s.lo])} 이상` : `${manw(s.won || G.PRICE[s.hi])}까지`,
        () => {
          s.hi = s.lo = 0;
        },
      ]);
    if (s.easy) o.push(["와인이 처음", () => (s.easy = 0)]);
    return o;
  }
  /* 지식 질문 */
  const ASKQ =
    /(뭐야|뭐예요|뭔가요|뭐에요|뭐임|무엇|무슨뜻|뜻이|뜻은|차이|알려|설명|왜|어떻게|궁금|뭔데|며칠|얼마나|몇도|란\?|이란|보관|읽는)/;
  const BK = [
    ["색", /오렌지와인|로제(가|는|와인)|색/],
    ["라벨", /라벨|레이블/],
    ["거품 당도", /브뤼|brut|엑스트라드라이|드미섹|sec/i],
    ["거품", /샴페인|크레망|카바|프로세코/],
    ["온도", /온도|차갑게|몇도|냉장고에/],
    ["딴 뒤", /남은|남으|며칠|딴뒤|따고|개봉/],
    ["보관", /보관|눕혀|셀러|유통기한/],
    ["디캔팅", /디캔|디켄|브리딩/],
    ["짝", /페어링.{0,6}(법|규칙|어떻게|알려)|궁합/],
    ["이상한 냄새", /상한|냄새|코르크|부쇼네|찌꺼기|결정/],
  ];
  function know(raw) {
    const t = raw.replace(/\s+/g, "");
    if (!ASKQ.test(t) || /(프티|쁘띠)시라/.test(t) || /추천|골라|어울리|마실만|뭐마|살만/.test(t))
      return null;
    const gs = Object.keys(L.GR).filter((k) => L.GR[k].al.some((a) => t.includes(a)));
    if (gs.length >= 2) {
      const [a, b] = gs;
      return {
        say: [a, b]
          .map(
            (x) =>
              `${x}${jo(x, "은", "는")} ${L.GR[x].one}${jo(L.GR[x].one, "이에요", "예요")}. ${L.GR[x].p.split(". ")[0].replace(/\.$/, "")}.`,
          )
          .join(" "),
        go: ["g", a],
      };
    }
    for (const [k, r] of [
      ["tannin", /타닌|탄닌|떫/],
      ["body", /바디/],
      ["acid", /산도|산미|신맛/],
      ["sweet", /당도|단맛|드라이/],
    ])
      if (r.test(t) && !gs.length)
        return {
          say: `${L.TS[k].n}${jo(L.TS[k].n, "은", "는")} ${L.TS[k].one}이에요. ${L.TS[k].p}`,
          go: ["t", k],
        };
    for (const [k, r] of BK)
      if (r.test(t) && !gs.length) {
        const b = L.BA.find((x) => x[0] === k);
        return { say: b[2].join(" "), go: ["b", k] };
      }
    if (gs.length) {
      const a = gs[0];
      return {
        say: `${a}${jo(a, "은", "는")} 한마디로 ${L.GR[a].one}${/[가-힣]$/.test(L.GR[a].one) ? jo(L.GR[a].one, "이에요", "예요") : "예요"}. ${L.GR[a].p}`,
        go: ["g", a],
      };
    }
    const ct = Object.keys(CTA).find((k) => CTA[k].test(t));
    if (ct) return { say: `${ct}${jo(ct, "은", "는")} ${L.CT[ct].one}예요. ${L.CT[ct].p[0]}`, go: ["c", ct] };
    return null;
  }
  /* 고른 까닭: 셋 모두에 해당하는 말은 첫 병에만 쓰고, 나머지는 셋 사이의 차이를 말한다 */
  function whys(o) {
    const G2 = o.map((x) => [
        ...new Set([...(x.near ? ["당신의 취향과 가까워요"] : []), ...x.good.filter(Boolean)]),
      ]),
      ex = [
        ["body", 1, "셋 중 제일 묵직해요"],
        ["body", -1, "셋 중 제일 가벼워요"],
        ["acid", 1, "셋 중 제일 새콤해요"],
        ["tannin", -1, "셋 중 제일 덜 떫어요"],
        ["sweet", 1, "셋 중 제일 달콤해요"],
        ["abv", -1, "셋 중 도수가 제일 낮아요"],
        ["gift", 1, "셋 중 이름이 제일 알려져 있어요"],
      ];
    const used = new Set();
    return o.map((x, i) => {
      const okv = {
        sweet1: (v) => v >= 3,
        acid1: (v) => v >= 4,
        body1: (v) => v >= 4,
        "body-1": (v) => v <= 2,
        gift1: (v) => v >= 2,
      };
      const own = G2[i].filter((g) => i === 0 || !G2.every((a) => a.includes(g))),
        d = ex.find(
          ([k, v]) =>
            !used.has(k + v) &&
            (okv[k + v]?.(x.w[k]) ?? true) &&
            o.every((y, j) => j === i || (x.w[k] - y.w[k]) * v > (k === "abv" ? 1 : 0)),
        );
      if (d) used.add(d[0] + d[1]);
      return {
        w: x.w,
        tag: x.tag,
        why: [...own.slice(0, i === 0 ? 2 : 1), ...(d && o.length > 2 ? [d[2]] : [])].slice(0, 2),
      };
    });
  }
  /* 규칙으로 쓰는 답. 무엇을 알아들었는지 먼저 말하고, 고른 까닭을 붙인다 */
  function reply(raw, st, W, seed) {
    const sf = guard(raw, st);
    if (sf && sf.k !== "soft")
      return {
        say: sf.say,
        safe: sf.k,
        picks: [],
        next:
          sf.k === "care"
            ? []
            : st.keep === "no"
              ? ["다른 사람이 마실 거예요", "와인 교실 가기"]
              : st.keep === "drive"
                ? ["집에 도착해서 마실 거예요"]
                : ["와인 교실 가기"],
      };
    const k = know(raw);
    if (k)
      return {
        ...k,
        picks: [],
        next:
          k.go[0] === "b" || k.go[0] === "t"
            ? ["교실에서 더 보기", "와인 추천받기"]
            : ["교실에서 더 보기", `${k.go[1]} 와인 추천해 줘`],
      };
    if (sf) return { say: sf.say, safe: "soft", picks: [], next: ["와인 교실 가기"] };
    const { s, got } = parse(raw, st);
    if (/내취향|나한테맞|내입맛/.test(raw.replace(/\s+/g, ""))) got.push("mine");
    if (!got.length) {
      const t = raw.replace(/\s+/g, "");
      if (/다른사람이마실|도착해서마실|집에서마실/.test(t))
        return {
          say: "알려 줘서 고마워요. 그럼 마음 놓고 골라 볼게요. 뭐랑 드실 거예요?",
          picks: [],
          next: ["소고기 구이", "회", "안주 없이"],
        };
      if (/^(안녕|하이|ㅎㅇ|헬로|반가)/.test(t))
        return {
          say: "안녕하세요, 냐옹. 저는 이 가게 고양이 반이예요. 오늘 뭐랑 드실 거예요?",
          picks: [],
          next: ["삼겹살이랑 마실 거야", "달달한 거 추천해 줘", "선물할 와인"],
        };
      if (/고마|감사|땡큐|최고/.test(t))
        return {
          say: "도움이 됐다니 꼬리가 절로 서네요. 맛있게, 천천히 드세요!",
          picks: [],
          next: ["다른 거 추천해 줘"],
        };
      if (!/추천|골라|아무거나|와인|뭐마/.test(t) || (!chips(s).length && !/추천|골라|아무거나|뭐마/.test(t)))
        return {
          say: "음, 그 말은 잘 못 알아들었어요. 음식, 상황, 좋아하는 맛, 예산 중에 하나만 알려 주시면 바로 골라 볼게요.",
          picks: [],
          ask: 1,
          next: ["소고기 구이", "친구들이랑 홈파티", "안 떫은 거", "3만 원 이하"],
        };
      if (!chips(s).length) s.easy = 1;
    }
    const o = pick(W, s, seed);
    if (!o.length)
      return {
        say: "그 조건을 모두 만족하는 와인이 우리 가게에는 없어요. 조건을 하나 빼 볼까요?",
        picks: [],
        next: ["처음부터 다시"],
      };
    const say = [];
    const oc = OCC.find((x) => x[0] === s.occ[0]);
    if (got.includes("other")) say.push("그럼 다른 병으로 다시 골랐어요.");
    else if (got.includes("cheaper"))
      say.push(
        Math.min(...s.last.map((w) => w.price)) <= 1 && s.hi === 1
          ? "제일 저렴한 칸에서 골랐어요. 여기서 더 내려가기는 어려워요."
          : "값을 낮춰서 다시 골랐어요.",
      );
    else if (got.includes("up")) say.push("조금 더 특별한 병으로 올려 봤어요.");
    else if (oc && got.includes("occ")) say.push(oc[3]);
    if (got.includes("mine"))
      say.push(
        s.me
          ? "일기와 취향 테스트에서 본 당신의 취향에 맞춰 골랐어요."
          : "아직 당신의 취향을 몰라요. 취향 테스트나 와인 일기를 쓰면 맞춰 드릴게요. 우선 편하게 마시기 좋은 와인이에요.",
      );
    if (s.food.length && got.includes("food")) {
      const f = F.find((x) => x[0] === s.food[0]);
      say.push(
        (say.length ? "" : `${f[0]}${jo(f[0], "이랑", "랑")} 드시는군요. `) +
          (s.taste.tannin === "안 떫게" && /소고기|양고기|삼겹|곱창|갈비/.test(f[2])
            ? "고기에는 떫은 레드를 흔히 권하지만, 떫은맛이 싫다고 하셨으니 진하면서도 부드러운 쪽으로 골랐어요."
            : f[3] || G.FOODS[f[2]].tip),
      );
    }
    const tk = Object.values(s.taste);
    if (tk.length && got.some((g) => /^t(tan|swe|aci|bod|abv)/.test(g))) {
      const T = {
        "안 떫게": "떫은맛은 껍질에서 나오니까 껍질 얇은 품종이나 화이트를 봤어요.",
        달달하게: "진짜 단맛이 남은 와인만 모았어요.",
        "안 달게": "단맛이 남지 않은 드라이 와인으로만 봤어요.",
        "도수 낮게": "12도 아래인 와인으로 골랐어요.",
        묵직하게: "햇볕을 많이 받은 산지에서 찾았어요.",
        가볍게: "두 잔째에도 안 물리는 쪽으로 골랐어요.",
        "안 시게": "따뜻한 산지의 둥근 와인을 봤어요.",
        새콤하게: "서늘한 산지에서 찾았어요.",
        "살짝 달게": "단맛이 살짝만 남은 와인이에요.",
        "떫은맛 좋아요": "타닌이 단단한 품종으로 골랐어요.",
      };
      if (say.length < 2) say.push(T[tk[tk.length - 1]]);
    }
    if (!say.length) {
      const x = [...s.sty, ...s.gr, ...s.ct, ...s.type][0];
      say.push(
        x
          ? `${x} 쪽에서 잘 맞는 걸 골랐어요.`
          : s.easy
            ? "처음이라면 떫지도 시지도 않은 와인부터가 좋아요."
            : "이런 와인은 어때요?",
      );
    }
    if (o[0].fit < 62) say.push("조건을 전부 맞추기는 어려워서 가장 가까운 걸로 골랐어요.");
    s.last = o.map((x) => x.w);
    s.seen = [...(s.seen || []), ...s.last.map((w) => w.style)].slice(-12);
    s.shown = [...s.shown, ...s.last.map((w) => w.i)].slice(-60);
    const next = [];
    if (s.last.some((w) => w.price > 1)) next.push("더 싼 거");
    next.push("다른 거 보여 줘");
    if (!s.food.length) next.push("음식도 정할래");
    if (!s.taste.sweet) next.push(o[0].w.sweet >= 3 ? "안 단 걸로" : "달달한 걸로");
    if (!s.taste.tannin && o.some((x) => x.w.tannin >= 3)) next.push("안 떫은 걸로");
    return { say: say.join(" "), picks: whys(o), next: next.slice(0, 4) };
  }
  /* AI에게 건넬 메뉴판: 269가지 스타일 요약. AI는 번호로만 고르고, 실제 병은 우리 데이터에서 꺼낸다 */
  function menu(W) {
    const m = [],
      ix = {};
    for (const w of W)
      if (ix[w.style] == null) {
        ix[w.style] = m.length;
        m.push(w);
      }
    return {
      list: m.map((w) => w.style),
      text: m
        .map((w, i) =>
          [
            i,
            w.style,
            w.type,
            w.country,
            w.grape,
            w.sweet,
            w.body,
            w.acid,
            w.tannin,
            w.price,
            w.abv,
            w.easy,
          ].join("|"),
        )
        .join("\n"),
    };
  }
  root.BRAIN = {
    learn,
    guard,
    whys,
    blank,
    parse,
    pick,
    reply,
    safety,
    know,
    chips,
    temp,
    menu,
    grOf,
    needs,
    F,
    OCC,
    TASTE,
  };
})(typeof window === "undefined" ? globalThis : window);
