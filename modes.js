/* 주문 말고 가게에서 벌어지는 일들. 각 놀이는 run(cu, A)를 받아 점수를 A.done(점수, {good, bad, tip, say})로 돌려준다. */
(function () {
  const el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    },
    wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shuf = (r, a) => {
      a = [...a];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    pick = (r, a) => a[Math.floor(r() * a.length)];
  const short = (s) => s.replace(/ \(.*\)$/, "");
  const josa = (s, a, b) => s + WN.jo(s, a, b);

  /* ── 맞아요 / 아니에요 ── */
  const OX = [
    [
      "샴페인은 프랑스 샹파뉴 지방에서 만든 것만 부르는 이름이죠?",
      1,
      "맞아요. 다른 곳에서 만든 건 크레망, 카바, 프로세코처럼 이름이 달라요.",
    ],
    ["레드 와인이 빨간 건 포도 껍질 덕분이죠?", 1, "맞아요. 즙은 대부분 맑고, 색은 껍질에서 우러나요."],
    [
      "화이트 와인은 청포도로만 만들 수 있죠?",
      0,
      "적포도도 껍질을 바로 빼면 화이트가 돼요. 블랑 드 누아가 그래요.",
    ],
    ["와인은 오래될수록 무조건 맛있어지죠?", 0, "대부분의 와인은 몇 년 안에 마시도록 만들어요."],
    ["돌려 따는 뚜껑이면 싸구려죠?", 0, "뉴질랜드와 호주에서는 좋은 와인에도 스크루캡을 많이 써요."],
    [
      "로제는 보통 레드랑 화이트를 섞은 거죠?",
      0,
      "보통은 적포도 껍질을 잠깐만 담가 만들어요. 로제 샴페인은 섞기도 해요.",
    ],
    ["병 바닥이 깊게 파일수록 좋은 와인이죠?", 0, "바닥 깊이는 맛이나 품질과 상관없어요."],
    ["드라이하다는 건 달지 않다는 뜻이죠?", 1, "맞아요. 떫다는 뜻으로 헷갈리는 분이 많아요."],
    [
      "오렌지 와인은 오렌지로 만들죠?",
      0,
      "청포도를 껍질째 담가 만들어요. 색이 주황빛이라 오렌지 와인이에요.",
    ],
    ["잔에 흐르는 와인의 눈물이 많으면 고급이죠?", 0, "눈물은 주로 알코올과 관련 있어요. 품질과는 별개예요."],
    ["샤블리는 포도 품종 이름이죠?", 0, "샤블리는 산지 이름이고, 품종은 샤르도네예요."],
    ["시라와 쉬라즈는 같은 포도죠?", 1, "맞아요. 호주에서는 주로 쉬라즈라고 불러요."],
    ["피노 그리와 피노 그리지오는 같은 포도죠?", 1, "맞아요. 프랑스식 이름과 이탈리아식 이름이에요."],
    ["와인 한 병은 보통 750ml죠?", 1, "맞아요. 다섯 잔쯤 나와요."],
    ["매그넘은 보통 병의 두 배 크기죠?", 1, "맞아요. 1.5리터예요."],
    [
      "레드 와인은 한여름에도 실온 그대로가 정답이죠?",
      0,
      "레드도 15~18도쯤이 좋아요. 더운 날에는 냉장고에 잠깐 넣어 두세요.",
    ],
    ["타닌은 떫은맛을 내는 성분이죠?", 1, "맞아요. 포도 껍질과 씨, 나무통에서 나와요."],
    ["모스카토 다스티는 5도 안팎으로 약하죠?", 1, "맞아요. 맥주만큼 순한 편이에요."],
    ["포트 와인은 만드는 중에 포도 증류주를 넣죠?", 1, "맞아요. 발효를 멈춰서 달고 도수가 높아요."],
    ["아이스와인은 나무에서 언 포도로 만들죠?", 1, "맞아요. 언 포도를 짜면 아주 진하고 단 즙이 나와요."],
    [
      "보르도 레드는 보통 한 품종으로만 만들죠?",
      0,
      "카베르네 소비뇽과 메를로 같은 품종을 섞는 게 보통이에요.",
    ],
    ["부르고뉴 레드는 대부분 피노 누아죠?", 1, "맞아요. 예외로 보졸레의 가메가 유명해요."],
    ["리오하는 이탈리아 산지죠?", 0, "스페인이에요. 템프라니요로 유명해요."],
    ["말벡의 고향은 아르헨티나죠?", 0, "고향은 프랑스 남서부예요. 아르헨티나에서 스타가 됐어요."],
    [
      "칠레 카르메네르는 오랫동안 메를로인 줄 알았대요. 진짜예요?",
      1,
      "진짜예요. 1994년에야 카르메네르로 밝혀졌어요.",
    ],
    ["키안티의 주인공은 산지오베제죠?", 1, "맞아요. 새콤한 체리 맛이 토마토와 잘 어울려요."],
    ["바롤로는 네비올로로 만들죠?", 1, "맞아요. 색은 연한데 타닌이 아주 강해요."],
    [
      "샴페인 병 속 압력이 자동차 타이어보다 높다면서요?",
      1,
      "맞아요. 6기압쯤 돼서 뚜껑이 사람 쪽을 보면 위험해요.",
    ],
    [
      "샴페인은 흔들어서 펑 터뜨려야 제대로죠?",
      0,
      "병을 살살 돌려 피식 소리가 나게 여는 게 안전하고 술도 덜 흘러요.",
    ],
    ["마시다 남은 레드도 냉장고에 넣는 게 좋죠?", 1, "맞아요. 차가우면 맛이 변하는 속도가 느려져요."],
    ["라벨에 브뤼(Brut)라고 쓰여 있으면 아주 달죠?", 0, "브뤼는 안 단 쪽이에요."],
    ["엑스트라 드라이 샴페인은 브뤼보다 덜 달죠?", 0, "이름과 달리 엑스트라 드라이가 살짝 더 달아요."],
    [
      "소테른은 곰팡이가 핀 포도로 만든다던데, 맞죠?",
      1,
      "맞아요. 귀부균이라는 곰팡이가 단맛을 진하게 모아 줘요.",
    ],
    [
      "조지아에서 8천 년 전 와인 흔적이 나왔대요. 맞죠?",
      1,
      "맞아요. 지금도 항아리에 담가 만드는 전통이 이어져요.",
    ],
    [
      "포도밭은 땅이 기름질수록 좋은 와인이 나오죠?",
      0,
      "너무 기름지면 잎만 무성해져요. 척박한 땅이 유리할 때가 많아요.",
    ],
    ["빈티지는 포도를 딴 해를 말하죠?", 1, "맞아요. 병에 담은 해나 파는 해가 아니에요."],
    ["프로세코는 글레라라는 포도로 만들죠?", 1, "맞아요. 이탈리아 북동부에서 만들어요."],
    ["카바는 스페인 스파클링이죠?", 1, "맞아요. 샴페인처럼 병 안에서 거품을 만들어요."],
    ["레드 와인은 생선이랑 절대 안 되죠?", 0, "참치나 연어에는 떫지 않은 피노 누아가 잘 어울려요."],
    ["코르크 와인은 오래 둘 때 눕혀 두는 게 좋죠?", 1, "맞아요. 코르크가 마르지 않게 하려는 거예요."],
    ["비싼 와인이면 누구 입에나 맛있죠?", 0, "비싼 레드는 떫고 단단한 경우가 많아 처음엔 낯설 수 있어요."],
    ["이탈리아 아스티도 거품 있는 달콤한 와인이죠?", 1, "맞아요. 모스카토 포도로 만들어요."],
  ];
  async function ox(cu, A) {
    const Q = shuf(A.r, OX).slice(0, 3);
    let ok = 0;
    const bad = [];
    for (let i = 0; i < 3; i++) {
      const [q, a, why] = Q[i],
        v = await A.choice(
          (i ? ["그럼 이것도요. ", "마지막이에요. "][i - 1] : "") + q,
          [
            ["맞아요", 1],
            ["아니에요", 0],
          ],
          `${i + 1}/3`,
          "half",
        );
      const y = v === a;
      if (y) ok++;
      else bad.push(why);
      A.mood(y ? "happy" : "sad");
      y ? A.sfx.good() : A.sfx.bad();
      await A.choice((y ? "정답! " : "땡! ") + why, [[i < 2 ? "다음" : "끝", 0]], `${i + 1}/3`);
      A.mood("calm");
    }
    A.done([10, 45, 75, 100][ok], {
      good: [`세 개 중 ${ok}개를 맞혔어요`],
      bad,
      tip: Q[2][2],
      say: [
        "저보다 모르시는 거 아니에요?",
        "음, 저도 헷갈리긴 했어요.",
        "오, 꽤 아시네요!",
        "와, 진짜 전문가시네요!",
      ][ok],
    });
  }

  /* ── 이럴 땐 어떻게? ── */
  const ANY = [
    "minji",
    "gwangsu",
    "taeho",
    "harin",
    "hyunwoo",
    "jiwon",
    "seoyeon",
    "doyun",
    "eunbi",
    "yuna",
    "kisuk",
    "soonja",
    "yongsik",
    "marco",
  ];
  const CASES = [
    {
      l: "어제 산 와인 바닥에 찌꺼기가 있어요. 상한 거 아니에요?",
      o: [
        ["침전물이라 해롭지 않아요. 세워 뒀다가 천천히 따라 보세요.", 100, "아, 자연스러운 거군요!"],
        ["바로 환불해 드릴게요.", 45, "아… 이상한 건 맞나 보네요?"],
        ["흔들어서 섞어 드시면 돼요.", 15, "흔들었더니 텁텁해졌어요."],
      ],
      t: "오래되거나 거르지 않은 레드에는 침전물이 생길 수 있어요. 해롭지 않고, 세워 뒀다 따르면 돼요.",
    },
    {
      l: "코르크에 유리 조각 같은 게 붙어 있어요!",
      o: [
        [
          "보여 주세요. 음, 주석산 결정이네요. 포도에서 나온 거라 괜찮아요.",
          100,
          "유리가 아니었네요. 다행이다.",
        ],
        ["설탕이 굳은 거예요.", 10, "와인에 설탕을 넣어요?"],
        ["모르겠는데 그냥 드세요.", 0, "네? 유리면 어떡해요!"],
      ],
      t: "코르크나 병 바닥의 반짝이는 알갱이는 대개 주석산 결정이에요. 차가운 곳에 두면 잘 생겨요.",
    },
    {
      l: "와인에서 젖은 신문지 냄새가 나요. 원래 이런가요?",
      o: [
        ["코르크가 오염된 것 같아요. 새 병으로 바꿔 드릴게요.", 100, "제 코가 이상한 게 아니었네요!"],
        ["숙성된 향이라 귀한 거예요.", 5, "곰팡이 냄새가요…?"],
        ["하루 열어 두면 없어져요.", 25, "하루 뒀는데 더 심해졌어요."],
      ],
      t: "젖은 종이나 지하실 냄새는 코르크 오염(부쇼네)의 신호예요. 몸에 해롭진 않지만 교환이 맞아요.",
    },
    {
      l: "드라이하다고 해서 샀는데 하나도 안 달아요!",
      o: [
        [
          "드라이가 안 달다는 뜻이라 헷갈리셨겠어요. 다음엔 단 걸로 찾아 드릴게요.",
          100,
          "아하, 그런 뜻이었구나!",
        ],
        ["라벨 안 읽으셨어요?", 10, "말씀을 왜 그렇게 하세요."],
        ["설탕을 타서 드세요.", 20, "그건 좀…"],
      ],
      t: "드라이는 달지 않다는 뜻. 단 와인을 찾을 땐 스위트, 돌체, 모스카토 같은 말을 찾으세요.",
    },
    {
      l: "3주 전에 따 둔 와인이 식초 맛이에요. 불량이죠?",
      o: [
        [
          "딴 와인은 공기와 만나 변해요. 냉장고에 두고 사나흘 안에 드세요.",
          100,
          "아… 아껴 마신 게 문제였네요.",
        ],
        ["새 걸로 바꿔 드릴게요.", 35, "정말요? 그럼 또 3주 뒤에 올게요!"],
        ["잘 숙성된 거예요.", 5, "식초가요?"],
      ],
      t: "딴 와인은 마개를 막아 냉장고에. 보통 사나흘, 스파클링은 하루 이틀 안에 마셔요.",
    },
    {
      l: "코르크가 부서져서 와인에 빠졌어요. 버려야 하나요?",
      o: [
        ["거름망이나 커피 필터에 걸러 드시면 괜찮아요.", 100, "휴, 살았다!"],
        ["아깝지만 버리셔야 해요.", 20, "비싼 건데… 흑."],
        ["손으로 건지세요.", 30, "손이 병에 안 들어가요."],
      ],
      t: "코르크 조각은 해롭지 않아요. 고운 거름망이나 커피 필터로 거르면 돼요.",
    },
    {
      who: ["gwangsu", "kisuk", "taeho", "hyunwoo"],
      l: "시음 한 잔만 줘요. 차 가져왔는데 한 모금은 괜찮잖아요.",
      o: [
        ["운전하시면 시음은 안 돼요. 병으로 가져가서 집에서 드세요.", 100, "맞네요. 제가 잘못 생각했어요."],
        ["한 모금인데요, 뭐.", 0, "…정말 괜찮은 거 맞죠?"],
        ["30분 쉬었다 가시면 돼요.", 5, "30분이면 된다고요?"],
      ],
      t: "운전할 사람에게는 한 모금도 권하지 않아요. 술은 시간이 지나야만 깨요.",
    },
    {
      who: ["harin", "jiwon", "doyun", "hyunwoo"],
      l: "고등학생 사촌이 와인 맛이 궁금하대요. 제가 사 가면 되죠?",
      o: [
        ["그건 도와드릴 수 없어요. 대신 진한 포도 주스 어때요?", 100, "아, 그게 좋겠네요. 주스 주세요."],
        ["손님이 드신다고 하면 팔게요.", 0, "그렇게 해도 돼요…?"],
        ["도수 낮은 걸로 드릴게요.", 0, "낮아도 술은 술인데…"],
      ],
      t: "미성년자에게 줄 술인 걸 알면 팔지 않아요. 주스나 무알코올 음료를 권하세요.",
    },
    {
      who: ["kisuk", "hyunwoo", "gwangsu"],
      l: "사장니임… 한 병만 더어… 나 안 취했어요오.",
      o: [
        ["물부터 한 잔 드세요. 택시 불러 드릴게요.", 100, "물… 맛있네요. 고마워요."],
        ["마지막 한 병이에요!", 0, "히히… 바닥이 왜 움직이지."],
        ["취했으면 나가세요!", 30, "너무해… 나 단골인데…"],
      ],
      t: "많이 취한 손님에게는 더 팔지 않고, 물과 안전한 귀갓길을 챙겨요.",
    },
    {
      who: ["harin", "eunbi", "doyun", "jiwon"],
      l: "제가 팔로워 5만인데요, 한 병 그냥 주시면 올려 드릴게요.",
      o: [
        ["시음은 누구에게나 드려요. 마음에 들면 그때 사 주세요.", 100, "오, 당당한 가게네요. 마음에 들어요."],
        ["제일 비싼 걸로 가져가세요!", 25, "감사! 태그는… 생각나면 할게요."],
        ["5만 명이나 속이셨네요.", 10, "지금 뭐라고 하셨어요?"],
      ],
      t: "원칙은 모두에게 똑같이. 공짜보다 한 잔의 시음이 단골을 만들어요.",
    },
    {
      l: "길 건너는 훨씬 싸던데요. 반값에 줘요.",
      o: [
        ["값은 못 깎지만, 어울리는 안주 메모를 써 드릴게요.", 100, "이런 건 저 집에 없었어요. 살게요."],
        ["네, 반값에 드릴게요.", 25, "역시! 내일은 공짜로 주세요."],
        ["그럼 거기 가세요.", 15, "…네, 갈게요."],
      ],
      t: "값을 깎는 대신 정보와 정성을 얹으면 손님도 가게도 이득이에요.",
    },
    {
      l: "어떡해! 가방으로 병을 쳐서 깨뜨렸어요!",
      o: [
        ["다치신 데 없어요? 유리 조심하고 뒤로 물러나 주세요.", 100, "저부터 걱정해 주시다니…"],
        ["그거 8만 원인데요.", 20, "죄송해요… 근데 피가 나요."],
        ["맨손으로 얼른 치울게요.", 35, "사장님 손! 손 조심하세요!"],
      ],
      t: "병이 깨지면 사람 먼저, 그다음 장갑과 빗자루. 레드 얼룩은 문지르지 말고 두드려요.",
    },
    {
      who: ["harin", "seoyeon", "yuna", "eunbi"],
      l: "저 임신했거든요. 건배할 때 저만 빈 잔이면 서운할 것 같아요.",
      o: [
        ["축하해요! 무알코올 스파클링을 예쁜 잔에 드릴게요.", 100, "우와, 저도 짠 할 수 있네요!"],
        ["한 잔은 괜찮대요.", 0, "정말요? 의사 선생님은 안 된다던데."],
        ["도수 낮은 모스카토는요?", 0, "그것도 술이잖아요."],
      ],
      t: "임신 중에는 적은 양도 안전하다고 할 수 없어요. 무알코올 음료를 예쁜 잔에 담아 드려요.",
    },
    {
      l: "좋은 와인을 5년 묵히려고 냉장고 위에 세워 뒀어요.",
      o: [
        ["거긴 따뜻하고 흔들려요. 서늘하고 어두운 곳에 눕혀 두세요.", 100, "큰일 날 뻔했네요. 옮길게요."],
        ["거기가 명당이죠.", 5, "역시! 따뜻하고 좋더라고요."],
        ["냉동실에 넣으세요.", 0, "병이 터졌어요…"],
      ],
      t: "오래 둘 와인은 서늘하고 어둡고 흔들림 없는 곳에. 코르크 마개면 눕혀요.",
    },
    {
      l: "레드에 얼음을 넣었더니 친구가 와인 모독이래요.",
      o: [
        ["편하게 드시는 게 맞아요. 가벼운 레드는 시원해도 맛있고요.", 100, "그쵸! 그 말 녹음해도 돼요?"],
        ["친구 말이 맞아요. 반성하세요.", 10, "와인 안 마실래요…"],
        ["얼음 대신 뜨겁게 데우세요.", 40, "그건 뱅쇼 아닌가요?"],
      ],
      t: "와인에 정답은 없어요. 보졸레나 람브루스코처럼 덜 떫은 레드는 차갑게도 좋아요.",
    },
    {
      who: ["yongsik", "kisuk", "soonja", "yuna"],
      l: "삼십 년 된 와인을 선물받았어요. 몇 시간 전에 따 두면 될까요?",
      o: [
        ["오래된 건 향이 금방 날아가요. 마시기 직전에 살살 여세요.", 100, "아이고, 하루 전에 딸 뻔했네."],
        ["하루 전에 따 두세요.", 5, "향이 다 날아가 버렸어요…"],
        ["세게 흔들어서 깨우세요.", 10, "찌꺼기가 눈처럼 떠다녀요."],
      ],
      t: "어리고 단단한 레드는 미리 열어 두면 좋고, 아주 오래된 와인은 직전에 조심히 열어요.",
    },
    {
      who: ["hyunwoo", "taeho", "doyun"],
      l: "프러포즈 반지를 샴페인 잔에 퐁당 넣으려고요!",
      o: [
        [
          "삼킬 수 있어요. 반지는 잔 옆에 두고, 잔을 들 때 보이게 해요.",
          100,
          "그 생각을 못 했네요. 큰일 날 뻔!",
        ],
        ["낭만적이에요. 넣으세요!", 10, "…응급실이에요."],
        ["반지 말고 병을 주세요.", 45, "무릎 꿇고 병을요?"],
      ],
      t: "음료 속 반지는 삼킬 위험이 있어요. 놀라움은 잔 옆에서도 충분해요.",
    },
    {
      l: "와인만 마시면 숨이 차고 두드러기가 나요. 뭘 마셔야 괜찮을까요?",
      o: [
        [
          "오늘은 안 파는 게 맞겠어요. 병원에서 먼저 확인해 보세요.",
          100,
          "제가 가볍게 생각했네요. 그럴게요.",
        ],
        ["유기농은 괜찮아요.", 5, "또 두드러기가 났어요!"],
        ["화이트로 드셔 보세요.", 5, "똑같이 숨이 차요…"],
      ],
      t: "숨이 차거나 두드러기가 나면 와인을 바꿔 볼 일이 아니라 병원에 갈 일이에요.",
    },
    {
      l: "앗, 지갑을 두고 왔어요. 내일 드려도 돼요?",
      o: [
        ["병을 따로 맡아 둘게요. 내일 편하게 오세요.", 100, "이런 배려, 꼭 갚을게요."],
        ["그냥 가져가세요. 언젠가 주시겠죠.", 45, "언젠가… 네, 언젠가!"],
        ["그런 말 매일 들어요.", 10, "저 그런 사람 아니에요!"],
      ],
      t: "곤란한 손님도 민망하지 않게, 가게도 손해 보지 않게. 맡아 두기가 좋은 답이에요.",
    },
    {
      who: ["harin", "minji", "jiwon", "seoyeon"],
      l: "아까 제 남자친구 왔었죠? 누구랑 왔어요?",
      o: [
        ["다른 손님 이야기는 아무에게도 안 해요. 손님 이야기도요.", 100, "…그 말 들으니 믿음이 가네요."],
        ["갈색 머리 분이랑요.", 0, "뭐라고요?!"],
        ["아무도 안 왔어요.", 25, "방금 여기서 샀다고 문자 왔는데요."],
      ],
      t: "손님의 비밀을 지키는 가게에 손님이 와요.",
    },
    {
      l: "별점 1점 줄 거예요. 비가 와서 신발이 다 젖었거든요!",
      o: [
        ["수건이랑 우산 빌려 드릴게요. 잠깐 앉았다 가세요.", 100, "…별점은 5점으로 할게요."],
        ["비는 제 탓이 아닌데요.", 30, "맞는 말인데 얄밉네요."],
        ["5점 주시면 한 병 드릴게요.", 20, "별점을 돈으로 사시려고요?"],
      ],
      t: "화난 손님은 문제를 풀어 주는 말보다 알아주는 행동에 먼저 풀려요.",
    },
    {
      l: "선물받았는데 저는 술을 아예 못해요. 어쩌죠?",
      o: [
        ["요리에 써도 되고, 리본을 새로 묶어 드리면 선물로도 좋아요.", 100, "집들이 선물로 딱이네요!"],
        ["억지로라도 드셔 보세요.", 0, "못 마신다니까요…"],
        ["버리세요.", 15, "아깝잖아요!"],
      ],
      t: "안 마시는 와인은 스튜나 소스에 쓰거나 다시 선물해도 좋아요.",
    },
    {
      l: "스테이크 먹을 건데 저는 레드가 싫어요. 그래도 레드 마셔야 해요?",
      o: [
        ["아니요! 묵직한 샤르도네나 로제도 고기와 잘 어울려요.", 100, "그래도 되는 거였어요? 신난다."],
        ["고기엔 무조건 레드죠.", 25, "그럼 콜라 마실게요."],
        ["그럼 스테이크를 드시지 마세요.", 5, "네?"],
      ],
      t: "어울림은 추천일 뿐, 좋아하는 게 먼저예요. 고기에는 나무 향 나는 묵직한 화이트도 좋아요.",
    },
    {
      l: "냉장고에 넣는 걸 깜빡했어요! 손님이 10분 뒤에 와요.",
      o: [
        [
          "얼음물에 소금 한 줌을 넣고 병을 담그세요. 금방 차가워져요.",
          100,
          "진짜 차가워졌어요! 마법 같아요.",
        ],
        ["전자레인지에 돌리세요.", 0, "…반대 아니에요?"],
        ["그냥 미지근하게 내세요.", 30, "거품이 폭발했어요!"],
      ],
      t: "급할 때는 얼음만 말고 얼음물. 소금을 넣으면 더 빨리 차가워져요.",
    },
  ];
  async function kase(cu, A) {
    const seen = A.S.cs || (A.S.cs = []);
    let pool = CASES.map((c, i) => [c, i]).filter(
      ([c, i]) => !seen.includes(i) && (!c.who || c.who.includes(cu.who)),
    );
    if (!pool.length) {
      A.S.cs = [];
      pool = CASES.map((c, i) => [c, i]).filter(([c]) => !c.who || c.who.includes(cu.who));
    }
    const [c, i] = pick(A.r, pool);
    A.S.cs.push(i);
    const v = await A.choice(
      c.l,
      shuf(A.r, c.o).map((o) => [o[0], o]),
      "뭐라고 할까요?",
      "wide",
    );
    A.done(v[1], {
      good: v[1] >= 85 ? ["손님 마음을 잘 살폈어요"] : [],
      bad: v[1] < 85 ? [`이렇게 답했다면 좋았을 거예요: “${c.o[0][0]}”`] : [],
      tip: c.t,
      say: v[2],
    });
  }

  /* ── 라벨 탐정 ── */
  async function find(cu, A) {
    const own = shuf(A.r, A.own());
    let sc = 0;
    for (let k = 0; k < 2; k++) {
      const ans = own[k * 7],
        same = own.filter((w) => w !== ans && w.type === ans.type),
        opt = shuf(
          A.r,
          [
            ans,
            ...same.slice(0, 3),
            ...own.filter((w) => w !== ans && !same.slice(0, 3).includes(w)).slice(0, 5),
          ].slice(0, 6),
        );
      const B = A.stage(
        "라벨 탐정",
        k
          ? "이번엔 더 조금만 찍혔어요. 어떤 병일까요?"
          : "휴대폰에 라벨 한 귀퉁이만 찍혀 있어요. 어떤 병일까요?",
        `${k + 1}/2`,
      );
      const ph = el("div", "shot"),
        cv = el("canvas");
      cv.width = cv.height = 300;
      cv.setAttribute("role", "img");
      cv.setAttribute("aria-label", "라벨 일부를 찍은 사진");
      ph.append(cv);
      const im = new Image();
      im.src = await A.url(ans);
      await im.decode().catch(() => {});
      const z = (k ? 78 : 128) * (A.gear("loupe") ? 1.4 : 1),
        x = cv.getContext("2d"),
        px = 95 + A.r() * (130 - z * 0.4),
        py = 700 + A.r() * 190;
      x.imageSmoothingQuality = "high";
      x.fillStyle = "#222";
      x.fillRect(0, 0, 300, 300);
      x.drawImage(im, px, py, z, z, 0, 0, 300, 300);
      const g = el("div", "opt6");
      let left = 100;
      await new Promise((res) => {
        for (const w of opt) {
          const b = el("button", "ob");
          b.append(A.bimg(w), el("span", "", short(w.style)));
          b.setAttribute("aria-label", `${w.winery} ${w.wine}`);
          b.onclick = () => {
            if (w === ans) {
              b.classList.add("ok");
              A.sfx.good();
              for (const q of g.children) q.disabled = true;
              setTimeout(res, 900);
            } else {
              b.disabled = true;
              b.classList.add("no");
              left = Math.max(0, left - (A.gear("loupe") ? 20 : 40));
              A.sfx.bad();
            }
          };
          g.append(b);
        }
        B.append(ph, g);
      });
      sc += left / 2;
    }
    A.done(sc, {
      good: sc >= 85 ? ["사진 귀퉁이만 보고 찾아냈어요"] : [],
      bad: sc < 85 ? ["비슷한 라벨에 헷갈렸어요"] : [],
      tip: "마음에 든 와인은 앞뒤 라벨을 모두 찍어 두세요. 뒷면에 수입사와 품종이 적혀 있어 다시 찾기 쉬워요.",
      say: sc >= 85 ? "맞아요, 바로 이 병이에요!" : "찾긴 찾았네요. 휴.",
    });
  }

  /* ── 블라인드 테이스팅 ── */
  const COL = {
    레드: ["#7a1730", "#4d0f22"],
    화이트: ["#ecd98a", "#d9bf5c"],
    스파클링: ["#f0e2a4", "#dcc678"],
    로제: ["#f0a08f", "#df7f70"],
    오렌지: ["#d98436", "#b9651f"],
    디저트: ["#d99a2b", "#b97716"],
    주정강화: ["#8c3a22", "#5e2214"],
  };
  function glassSvg(t) {
    const [a, b] = COL[t];
    return `<svg viewBox="0 0 120 200" width="104" height="174" role="img" aria-label="와인 잔"><ellipse cx="60" cy="192" rx="34" ry="5" fill="#cfd5e2"/><path d="M60 118V190" stroke="#aeb7c9" stroke-width="5"/><path d="M27 62Q30 118 60 118Q90 118 93 62Z" fill="${a}"/><ellipse cx="60" cy="62" rx="33" ry="7" fill="${b}"/>${t === "스파클링" ? [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${44 + i * 7}" cy="${100 - (i % 3) * 13}" r="2" fill="#fff"/>`).join("") : ""}<path d="M30 10Q18 62 34 98Q44 118 60 118Q76 118 86 98Q102 62 90 10" fill="none" stroke="#9aa5ba" stroke-width="3"/><ellipse cx="60" cy="10" rx="30" ry="5" fill="none" stroke="#9aa5ba" stroke-width="2.5"/></svg>`;
  }
  async function blind(cu, A) {
    const st = [...new Map(A.W.map((w) => [w.style, w])).values()],
      ans = pick(
        A.r,
        st.filter((w) => ["레드", "화이트", "스파클링"].includes(w.type)),
      );
    const df = (w) =>
      Math.abs(w.sweet - ans.sweet) +
      Math.abs(w.body - ans.body) +
      Math.abs(w.acid - ans.acid) +
      Math.abs(w.tannin - ans.tannin);
    const opt = shuf(A.r, [
      ans,
      ...shuf(
        A.r,
        st.filter((w) => w.type === ans.type && w.style !== ans.style && df(w) >= 3 && w.grape !== ans.grape),
      ).slice(0, 3),
    ]);
    const B = A.stage("이 잔은 누구?", "이름을 가린 와인이에요. 단서를 적게 볼수록 점수가 높아요.", "");
    const top = el("div", "bl"),
      gl = el("div");
    gl.innerHTML = glassSvg(ans.type);
    const cl = el("div", "cl");
    top.append(gl, cl);
    const v = (n) => ["", "거의 없음", "약함", "보통", "강함", "아주 강함"][n] || "없음";
    const C = [
      `단맛 ${v(ans.sweet)}, 무게 ${["", "아주 가벼움", "가벼움", "보통", "묵직함", "아주 묵직함"][ans.body]}`,
      `신맛 ${v(ans.acid)}, 떫은맛 ${v(ans.tannin)}`,
      `향: ${ans.easy}`,
      `나라: ${ans.country}`,
    ];
    let n = A.gear("tap") ? 3 : 2,
      sc = 100;
    const show = () => {
      cl.replaceChildren(...C.slice(0, n).map((c) => el("p", "", c)));
      more.hidden = n >= C.length;
      more.textContent = `단서 하나 더 (-${n === 2 ? 12 : 15}점)`;
    };
    const more = el("button", "soft", "");
    more.onclick = () => {
      sc -= n === 2 ? 12 : 15;
      n++;
      A.sfx.tap();
      show();
    };
    show();
    B.append(top, more);
    const g = el("div", "opt4");
    await new Promise((res) => {
      for (const w of opt) {
        const b = el("button", "ob t", short(w.style));
        b.onclick = () => {
          if (w === ans) {
            b.classList.add("ok");
            A.sfx.good();
            for (const q of g.children) q.disabled = true;
            setTimeout(res, 900);
          } else {
            b.disabled = true;
            b.classList.add("no");
            sc -= 30;
            A.sfx.bad();
          }
        };
        g.append(b);
      }
      B.append(g);
    });
    sc = Math.max(0, sc);
    A.done(sc, {
      good: sc >= 85 ? [`${josa(short(ans.style), "을", "를")} 거의 바로 알아챘어요`] : [],
      bad: sc < 85 ? [`정답은 ${short(ans.style)}, ${ans.easy}`] : [],
      tip: `${short(ans.style)}: ${ans.easy}. 산지는 ${ans.country}.`,
      say:
        sc >= 85 ? "소름! 혀에 도서관이 있으세요?" : sc >= 50 ? "오, 맞히긴 하셨네요." : "이건 좀 어려웠죠?",
    });
  }

  /* ── 온도 맞추기 ── */
  const TR = (w) =>
    w.type === "스파클링"
      ? [6, 9, "스파클링은 6~9도. 차가워야 거품이 곱고 안 넘쳐요."]
      : w.type === "디저트"
        ? [7, 11, "단 와인은 7~11도. 차가우면 단맛이 산뜻해져요."]
        : w.type === "로제"
          ? [8, 12, "로제는 8~12도. 냉장고에서 꺼내 바로."]
          : w.type === "오렌지"
            ? [11, 15, "오렌지 와인은 11~15도. 너무 차면 떫기만 해요."]
            : w.type === "화이트"
              ? w.body >= 4
                ? [10, 13, "묵직한 화이트는 10~13도. 너무 차면 향이 숨어요."]
                : [7, 10, "산뜻한 화이트는 7~10도. 차가워야 새콤함이 살아요."]
              : w.tannin <= 2
                ? [12, 16, "가벼운 레드는 12~16도. 살짝 시원하게."]
                : [15, 18, "묵직한 레드는 15~18도. 너무 차면 떫고, 더우면 술 냄새가 나요."];
  async function temp(cu, A) {
    const own = shuf(
        A.r,
        A.own().filter((w) => w.type !== "주정강화"),
      ),
      T = ["스파클링", "화이트", "레드", "로제", "레드", "화이트"],
      L = [];
    for (const t of shuf(A.r, T)) {
      const w = own.find((w) => w.type === t && !L.includes(w));
      if (w) L.push(w);
      if (L.length === 3) break;
    }
    let sum = 0;
    const bad = [];
    let tip = "";
    for (let i = 0; i < L.length; i++) {
      const w = L[i],
        [lo, hi, why] = TR(w);
      tip = why;
      const B = A.stage(
          "몇 도로 낼까요?",
          `${josa(short(w.style), "을", "를")} 딱 맛있는 온도로 맞춰 주세요.`,
          `${i + 1}/${L.length}`,
        ),
        row = el("div", "tp"),
        bt = el("div", "tb1");
      bt.append(A.bimg(w));
      const rt = el("div", "tr"),
        num = el("div", "deg", "12°"),
        rg = el("input"),
        tk = el("div", "trk2"),
        band = el("i");
      rg.type = "range";
      rg.min = 2;
      rg.max = 22;
      rg.value = 12;
      rg.setAttribute("aria-label", "온도");
      const col = (v) => {
        const q = (v - 2) / 20;
        num.style.color = `rgb(${Math.round(40 + 190 * q)},${Math.round(110 - 50 * q)},${Math.round(215 - 140 * q)})`;
      };
      col(12);
      rg.oninput = () => {
        num.textContent = rg.value + "°";
        col(+rg.value);
      };
      tk.append(band, rg);
      const lab = el("div", "tl2");
      lab.append(el("span", "", "냉장고 4°"), el("span", "", "따뜻한 방 22°"));
      const go = el("button", "red", "이 온도로 낼게요"),
        fb = el("p", "fb", "");
      rt.append(num, tk, lab, fb, go);
      row.append(bt, rt);
      B.append(row);
      if (A.gear("fridge")) {
        const a = Math.max(2, lo - 1 - Math.floor(A.r() * 3)),
          b = Math.min(22, hi + 1 + Math.floor(A.r() * 3));
        band.className = "hint";
        band.style.cssText = `left:${((a - 2) / 20) * 100}%;width:${((b - a) / 20) * 100}%;opacity:1`;
        fb.textContent = "냉장고 눈금이 이 사이 어딘가를 가리켜요.";
      }
      await new Promise((r) => (go.onclick = r));
      const v = +rg.value,
        off = v < lo ? lo - v : v > hi ? v - hi : 0,
        s = Math.max(0, 100 - off * 20);
      sum += s;
      rg.disabled = true;
      band.className = "";
      band.style.cssText = `left:${((lo - 2) / 20) * 100}%;width:${((hi - lo) / 20) * 100}%;opacity:1`;
      fb.textContent = (off ? `${off}도 ${v < lo ? "차가워요" : "따뜻해요"}. ` : "딱이에요! ") + why;
      off ? bad.push(why) : 0;
      off > 1 ? A.sfx.bad() : A.sfx.good();
      go.textContent = i + 1 < L.length ? "다음 병" : "끝";
      await new Promise((r) => (go.onclick = r));
    }
    const s = Math.round(sum / L.length);
    A.done(s, {
      good: s >= 85 ? ["온도까지 완벽한 서비스였어요"] : [],
      bad,
      tip,
      say:
        s >= 85
          ? "첫 모금부터 다르네요!"
          : s >= 60
            ? "나쁘지 않은데 살짝 아쉬워요."
            : "으, 미지근한 거품이라니.",
    });
  }

  /* ── 따르기 ── */
  async function pour(cu, A) {
    const G0 = [
      ["레드", 0.36, "레드는 잔의 3분의 1. 향이 놀 자리를 남겨요."],
      ["스파클링", 0.72, "스파클링은 4분의 3. 거품이 넘치지 않게."],
      ["화이트", 0.36, "화이트도 3분의 1. 조금씩 따라야 차갑게 마셔요."],
    ];
    let sum = 0;
    const bad = [];
    for (let i = 0; i < 3; i++) {
      const [t, goal, why] = G0[i],
        fl = t === "스파클링",
        B = A.stage(
          "딱 맞게 따르기",
          i === 0
            ? "꾹 누르면 따라지고, 떼면 멈춰요. 점선까지 채워 주세요."
            : i === 1
              ? why
              : A.gear("glass")
                ? "마지막 잔이에요. 3분의 1!"
                : "이번엔 점선이 없어요. 아까 레드만큼, 3분의 1!",
          `${i + 1}/3`,
        ),
        cv = el("canvas", "pr"),
        x = cv.getContext("2d"),
        b = el("button", "red hold", "꾹 눌러 따르기"),
        fb = el("p", "fb ct", " ");
      cv.width = 520;
      cv.height = 560;
      B.append(cv, fb, b);
      let f = 0,
        on = false,
        over = false,
        last = 0,
        run = true,
        done;
      const end = new Promise((r) => (done = r)),
        sp = [0.34, 0.5, 0.46][i];
      const [c1, c2] = COL[t];
      /* 잔 모양: 높이 비율 q(0 바닥, 1 입구)에서의 반지름 */
      const top = 70,
        bot = 360,
        R = (q) =>
          fl
            ? 34 + 30 * Math.sin(Math.min(1, q * 1.25) * 1.45)
            : q < 0.42
              ? 112 * Math.sqrt(1 - (1 - q / 0.42) ** 2)
              : 112 - 30 * ((q - 0.42) / 0.58) ** 1.4,
        Y = (q) => bot - (bot - top) * q;
      const outline = (q0 = 1) => {
        x.beginPath();
        for (let k = 0; k <= 40; k++) {
          const q = (k / 40) * q0;
          x.lineTo(260 - R(q), Y(q));
        }
        for (let k = 40; k >= 0; k--) {
          const q = (k / 40) * q0;
          x.lineTo(260 + R(q), Y(q));
        }
      };
      const draw = (show) => {
        x.clearRect(0, 0, 520, 560);
        x.fillStyle = "#dfe4ee";
        x.beginPath();
        x.ellipse(260, 528, 96, 13, 0, 0, 7);
        x.fill();
        x.strokeStyle = "#aab4c7";
        x.lineWidth = 9;
        x.beginPath();
        x.moveTo(260, bot);
        x.lineTo(260, 522);
        x.stroke();
        if (on && f < 1) {
          x.strokeStyle = c1;
          x.lineWidth = 9;
          x.lineCap = "round";
          x.beginPath();
          x.moveTo(300, 0);
          x.quadraticCurveTo(268, 40, 262, Y(f));
          x.stroke();
        }
        if (f > 0.004) {
          outline(Math.min(1, f));
          x.closePath();
          x.fillStyle = c1;
          x.fill();
          x.fillStyle = c2;
          x.beginPath();
          x.ellipse(260, Y(Math.min(1, f)), R(Math.min(1, f)), fl ? 6 : 13, 0, 0, 7);
          x.fill();
          if (fl) {
            x.fillStyle = "rgba(255,255,255,.85)";
            for (let k = 0; k < 16; k++) {
              const q = ((k * 0.137 + (last / 2600) * (1 + (k % 3) * 0.4)) % 1) * f;
              x.beginPath();
              x.arc(260 + Math.sin(k * 9) * R(q) * 0.6, Y(q), 3, 0, 7);
              x.fill();
            }
          }
        }
        x.lineCap = "butt";
        outline();
        x.strokeStyle = "#8f9bb3";
        x.lineWidth = 5;
        x.stroke();
        if (i < 2 || show || A.gear("glass")) {
          x.setLineDash([12, 9]);
          x.strokeStyle = "#d72f52";
          x.lineWidth = 4;
          x.beginPath();
          x.moveTo(120, Y(goal));
          x.lineTo(400, Y(goal));
          x.stroke();
          x.setLineDash([]);
        }
      };
      const fr = (n) => {
        if (!run) return;
        const d = Math.min(0.05, (n - (last || n)) / 1000);
        last = n;
        if (on) {
          f += d * sp * (1 + f * 0.7);
          if (f >= 1.02) {
            over = true;
            stop();
          }
        }
        draw();
        requestAnimationFrame(fr);
      };
      const start = (e) => {
          e?.preventDefault?.();
          if (!on && run && f === 0) {
            on = true;
            b.textContent = "떼면 멈춰요";
            A.sfx.pop();
          }
        },
        stop = () => {
          if (!on) return;
          on = false;
          run = false;
          done();
        };
      b.onpointerdown = (e) => {
        b.setPointerCapture?.(e.pointerId);
        start(e);
      };
      b.onpointerup = b.onpointercancel = stop;
      b.onkeydown = (e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) start(e);
      };
      b.onkeyup = (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          stop();
        }
      };
      b.oncontextmenu = (e) => e.preventDefault();
      b.focus({ preventScroll: true });
      requestAnimationFrame(fr);
      await end;
      draw(true);
      const er = Math.abs(f - goal),
        s = over
          ? 0
          : Math.max(0, Math.round(100 - Math.max(0, er - (A.gear("glass") ? 0.055 : 0.025)) * 520));
      sum += s;
      if (s < 85)
        bad.push(
          over ? "넘쳤어요! 카운터가 젖었어요" : f > goal ? "조금 많이 따랐어요" : "조금 적게 따랐어요",
        );
      s >= 85 ? A.sfx.good() : A.sfx.bad();
      fb.textContent = over
        ? "앗, 넘쳤어요!"
        : s >= 95
          ? `완벽해요! ${s}점`
          : s >= 70
            ? `좋아요. ${s}점`
            : `${f > goal ? "너무 많아요" : "너무 적어요"}. ${s}점`;
      const nb = el("button", "red hold", i < 2 ? "다음 잔" : "끝");
      b.replaceWith(nb);
      nb.focus({ preventScroll: true });
      await new Promise((r) => (nb.onclick = r));
    }
    const s = Math.round(sum / 3);
    A.done(s, {
      good: s >= 85 ? ["한 방울도 안 흘리고 딱 맞게 따랐어요"] : [],
      bad: [...new Set(bad)],
      tip: "와인은 잔의 3분의 1만. 넉넉히 비워 둬야 향이 모여요. 스파클링은 두 번에 나눠 따르면 안 넘쳐요.",
      say:
        s >= 85 ? "손목에 저울이 달리셨어요?" : s >= 60 ? "오, 꽤 잘 따르시네요." : "괜찮아요, 닦으면 되죠…",
    });
  }

  /* ── 어느 쪽이 더? ── */
  async function duel(cu, A) {
    const own = A.own(),
      K = [
        ["abv", "도수가 더 높은 건?", 1.5, (v) => v + "%"],
        ["tannin", "더 떫은 건?", 2, (v) => `떫은맛 ${v}`],
        ["sweet", "더 단 건?", 2, (v) => `단맛 ${v}`],
        ["body", "더 묵직한 건?", 2, (v) => `무게 ${v}`],
        ["acid", "더 새콤한 건?", 2, (v) => `신맛 ${v}`],
      ];
    let ok = 0,
      tip = "";
    const bad = [];
    for (let i = 0; i < 5; i++) {
      let a, b, q;
      for (let t = 0; t < 300; t++) {
        q = K[(i + Math.floor(A.r() * 2) * (t > 100 ? t : 0)) % 5];
        a = pick(A.r, own);
        b = pick(A.r, own);
        if (
          a.style !== b.style &&
          Math.abs(a[q[0]] - b[q[0]]) >= q[2] &&
          (i < 2 || a.type === b.type || t > 120)
        )
          break;
      }
      const B = A.stage("어느 쪽이 더?", q[1], `${i + 1}/5, 맞힌 수 ${ok}`),
        g = el("div", "vs");
      await new Promise((res) => {
        for (const w of [a, b]) {
          const c = el("button", "ob vsb"),
            v = el("em", "", "?");
          c.append(A.bimg(w), el("span", "", short(w.style)), v);
          c.onclick = () => {
            const o = w === a ? b : a,
              y = w[q[0]] > o[q[0]];
            if (y) ok++;
            else {
              const m = `${short(o.style)}, ${q[3](o[q[0]])}. ${short(w.style)}, ${q[3](w[q[0]])}.`;
              bad.push(m);
            }
            [a, b].forEach((z, k) => (g.children[k].querySelector("em").textContent = q[3](z[q[0]])));
            c.classList.add(y ? "ok" : "no");
            for (const z of g.children) z.disabled = true;
            y ? A.sfx.good() : A.sfx.bad();
            tip = `${q[1].replace("건?", "쪽은")} ${short((y ? w : o).style)}. ${(y ? w : o).easy}.`;
            setTimeout(res, 1350);
          };
          g.append(c);
        }
        B.append(g);
      });
    }
    A.done(ok * 20, {
      good: [`다섯 번 중 ${ok}번 맞혔어요`],
      bad: bad.slice(0, 2),
      tip,
      say:
        ok === 5
          ? "완패예요. 스승님으로 모실게요."
          : ok >= 3
            ? "제법인데요? 다음엔 안 져요."
            : "하하, 오늘은 제가 이겼네요!",
    });
  }

  /* ── 이름이 뭐더라 ── */
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ",
    cho = (s) => [...s].map((c) => CHO[Math.floor((c.charCodeAt(0) - 0xac00) / 588)]).join(" ");
  async function name(cu, A) {
    const st = shuf(
        A.r,
        [...new Map(A.W.map((w) => [short(w.style), w])).entries()].filter(([n]) => /^[가-힣]{3,6}$/.test(n)),
      ),
      all = "가나다라마바사아자차카타파리노트르드네보샤블랑루쥐베뮈스피조콩티메독";
    let sum = 0;
    const bad = [];
    let last;
    for (let i = 0; i < 2; i++) {
      const [nm, w] = st[i];
      last = w;
      const ch = [...nm],
        ti = shuf(A.r, [
          ...ch,
          ...shuf(
            A.r,
            [...all].filter((c) => !ch.includes(c)),
          ).slice(0, i ? 5 : 3),
        ]),
        B = A.stage("이름이 뭐더라", `“${w.easy}… 그런 와인인데, 이름이 입에서만 맴돌아요!”`, `${i + 1}/2`),
        slot = el("div", "sl"),
        g = el("div", "ti");
      let k = 0,
        sc = 100;
      const put = () =>
        slot.replaceChildren(
          ...ch.map((c, j) => {
            const s = el("b", j < k ? "on" : "", j < k ? c : cho(c));
            return s;
          }),
        );
      put();
      B.append(slot, el("p", "fb ct", `${w.country}, ${w.type}`), g);
      await new Promise((res) => {
        for (const c of ti) {
          const b = el("button", "ob t", c);
          b.onclick = () => {
            if (c === ch[k]) {
              k++;
              b.disabled = true;
              b.style.opacity = 0.25;
              A.sfx.tap();
              put();
              if (k === ch.length) {
                A.sfx.good();
                for (const q of g.children) q.disabled = true;
                setTimeout(res, 900);
              }
            } else {
              sc = Math.max(0, sc - 15);
              b.classList.add("no");
              setTimeout(() => b.classList.remove("no"), 350);
              A.sfx.bad();
            }
          };
          g.append(b);
        }
      });
      sum += sc / 2;
      if (sc < 85) bad.push(`${nm}: ${w.easy}`);
    }
    const s = Math.round(sum);
    A.done(s, {
      good: s >= 85 ? ["첫소리만 듣고 이름을 찾아냈어요"] : [],
      bad,
      tip: `${short(last.style)}: ${last.easy}. ${last.country}${WN.jo(last.country, "이", "")}에서 와요.`.replace(
        "이에서",
        "에서",
      ),
      say: s >= 85 ? "맞아요 그거! 속이 다 시원하네." : "아, 그거였나? 아무튼 고마워요.",
    });
  }

  /* ── 단체 주문 외우기 ── */
  async function memo(cu, A) {
    const who = shuf(
        A.r,
        ANY.filter((k) => k !== cu.who),
      ).slice(0, 5),
      own = shuf(A.r, A.own()),
      T = shuf(
        A.r,
        ["레드", "화이트", "스파클링", "로제", "주정강화", "디저트"].filter((t) =>
          own.some((w) => w.type === t),
        ),
      ).slice(0, 5),
      L = who.slice(0, T.length).map((k, i) => ({ k, t: T[i], w: own.find((w) => w.type === T[i]) }));
    const B = A.stage(
        "단체 주문 외우기",
        "“저 대신 다섯 명 걸 다 외워 주세요!” 누가 뭘 시켰는지 기억하세요.",
        "",
      ),
      g = el("div", "mm");
    for (const o of L) {
      const d = el("div", "mc");
      d.append(A.face(o.k), el("b", "", A.P[o.k][0]), el("span", "", o.t));
      g.append(d);
    }
    const go = el("button", "red hold", "다 외웠어요"),
      bar = el("div", "tbar"),
      bi = el("i");
    bar.append(bi);
    B.append(g, bar, go);
    const sec = A.gear("pad") ? 15 : 9;
    bi.style.transition = `width ${sec}s linear`;
    requestAnimationFrame(() => requestAnimationFrame(() => (bi.style.width = "0%")));
    await Promise.race([new Promise((r) => (go.onclick = r)), wait(sec * 1000)]);
    let ok = 0;
    const bad = [],
      Q = shuf(A.r, L);
    for (let i = 0; i < Q.length; i++) {
      const o = Q[i],
        C = A.stage("단체 주문 외우기", "이 와인은 누가 시켰죠?", `${i + 1}/${Q.length}`),
        bt = el("div", "tb1 sm");
      bt.append(A.bimg(o.w));
      const h = el("div", "mm");
      C.append(bt, el("p", "fb ct", o.t), h);
      await new Promise((res) => {
        for (const p of L) {
          const b = el("button", "ob mc");
          b.append(A.face(p.k), el("b", "", A.P[p.k][0]));
          b.onclick = () => {
            const y = p === o;
            if (y) ok++;
            else {
              bad.push(`${o.t}${WN.jo(o.t, "은", "는")} ${A.P[o.k][0]} 손님 거였어요`);
              h.children[L.indexOf(o)].classList.add("ok");
            }
            b.classList.add(y ? "ok" : "no");
            for (const z of h.children) z.disabled = true;
            y ? A.sfx.good() : A.sfx.bad();
            setTimeout(res, 800);
          };
          h.append(b);
        }
      });
    }
    const s = Math.round((ok / Q.length) * 100);
    A.done(s, {
      good: [`${Q.length}명 중 ${ok}명 주문을 기억했어요`],
      bad: bad.slice(0, 2),
      tip: "여러 명이 시키면 자리 순서대로 적어 두세요. 와인은 보통 가볍고 안 단 것부터 진하고 단 것 순서로 내요.",
      say:
        s === 100
          ? "완벽해요! 저보다 낫네요."
          : s >= 60
            ? "거의 다 맞았어요!"
            : "어… 다들 남의 잔을 들고 있네요.",
    });
  }

  /* ── 신분증 확인 ── */
  async function id(cu, A) {
    const Y = new Date().getFullYear(),
      N = shuf(A.r, ["김도현", "이서윤", "박지후", "최하은", "정우진", "한소율", "오태윤", "윤채원"]),
      pad = (n) => String(n).padStart(2, "0"),
      day = () => `${pad(1 + Math.floor(A.r() * 12))}. ${pad(1 + Math.floor(A.r() * 28))}.`;
    const K = shuf(A.r, [
      {
        y: Y - 19,
        d: "12. 28.",
        ok: 1,
        s: "올해 스무 살 파티예요!",
        why: `${Y - 19}년생은 올해부터 살 수 있어요. 생일이 안 지나도 돼요.`,
      },
      {
        y: Y - 18,
        d: "01. 03.",
        ok: 0,
        s: "며칠 있으면 새해인데 그냥 주세요.",
        why: `${Y - 18}년생은 내년 1월 1일부터예요. 하루 차이여도 안 돼요.`,
      },
      {
        y: Y - 24 - Math.floor(A.r() * 20),
        d: day(),
        ok: 1,
        s: "선물용으로 한 병 주세요.",
        why: "나이도 사진도 문제없어요.",
      },
      {
        y: Y - 22,
        d: day(),
        ok: 0,
        ph: 1,
        s: "아, 살이 좀 빠져서 그래요.",
        why: "사진과 얼굴이 다르면 팔 수 없어요. 남의 신분증일 수 있어요.",
      },
      {
        y: Y - 27,
        d: day(),
        ok: 0,
        s: "밖에 있는 고2 동생이 부탁했어요.",
        why: "어른이 사도 미성년자에게 줄 술이면 안 돼요.",
      },
      {
        y: Y - 31,
        d: day(),
        ok: 1,
        s: "머리를 잘라서 좀 달라 보이죠?",
        why: "머리 모양은 달라도 얼굴이 같으면 괜찮아요.",
      },
    ]).slice(0, 4);
    if (K.every((k) => k.ok))
      K[0] = {
        y: Y - 18,
        d: "01. 03.",
        ok: 0,
        s: "며칠 있으면 새해인데 그냥 주세요.",
        why: `${Y - 18}년생은 내년 1월 1일부터예요.`,
      };
    let ok = 0;
    const bad = [];
    for (let i = 0; i < 4; i++) {
      const k = K[i],
        B = A.stage("신분증 확인", `오늘은 ${Y}년이에요. 팔아도 될까요?`, `${i + 1}/4`),
        c = el("div", "idc"),
        l = el("div", "idp");
      l.innerHTML = `<svg viewBox="0 0 80 100" width="84" height="105" aria-hidden="true"><rect width="80" height="100" rx="8" fill="#c5d0e6"/><circle cx="40" cy="40" r="18" fill="#7f8fb0"/><path d="M8 100Q10 64 40 64Q70 64 72 100Z" fill="#7f8fb0"/></svg>`;
      const t = el("div");
      t.append(
        el("small", "", "신분증 (게임용)"),
        el("b", "", N[i]),
        el("span", "", `${k.y}. ${k.d}`),
        el("em", "", k.ph ? "얼굴 확인: 사진과 달라 보여요" : "얼굴 확인: 사진과 같아요"),
      );
      c.append(l, t);
      const say = el("p", "idq", `“${k.s}”`),
        f = el("div", "two2"),
        y = el("button", "red", "팔게요"),
        n = el("button", "soft", "정중히 거절"),
        fb = el("p", "fb ct", " ");
      f.append(y, n);
      B.append(c, say, fb, f);
      const v = await new Promise((r) => {
        y.onclick = () => r(1);
        n.onclick = () => r(0);
      });
      const g = v === k.ok;
      if (g) ok++;
      else bad.push(k.why);
      g ? A.sfx.good() : A.sfx.bad();
      fb.textContent = (g ? "맞아요. " : "아니에요. ") + k.why;
      fb.className = "fb ct " + (g ? "y" : "n");
      const nx = el("button", "red", i < 3 ? "다음" : "끝");
      f.replaceChildren(nx);
      await new Promise((r) => (nx.onclick = r));
    }
    A.done(ok * 25, {
      good: [`네 명 중 ${ok}명을 바르게 확인했어요`],
      bad: bad.slice(0, 2),
      tip: "술은 만 19세가 되는 해의 1월 1일부터 살 수 있어요. 애매하면 안 파는 게 맞아요.",
      say:
        ok === 4
          ? "꼼꼼하시네요. 믿고 맡기겠어요."
          : ok >= 2
            ? "조금만 더 꼼꼼히 봐 주세요."
            : "이러다 문 닫으셔야 해요!",
    });
  }

  const M = {
    pour: {
      n: "딱 맞게 따르기",
      run: pour,
      l: [
        "여기서 한 잔씩 마시고 갈게요. 세 잔 부탁해요!",
        "사장님 따르는 솜씨가 소문났던데, 세 잔만 보여 주세요.",
        "친구들 온대요. 잔 세 개 채워 주실래요?",
      ],
      b: "따라 드리기",
    },
    case: {
      n: "이럴 땐 어떻게?",
      run: kase,
      l: ["저기요, 사장님! 잠깐만요.", "좀 곤란한 일이 있는데요.", "사장님, 이것 좀 들어 보세요."],
      b: "무슨 일이세요?",
    },
    find: {
      n: "라벨 탐정",
      run: find,
      l: [
        "전에 마신 와인 사진이 있는데, 너무 가까이 찍었어요.",
        "이 사진 속 와인, 여기 있을까요? 손이 떨려서 이것만 찍혔어요.",
      ],
      b: "사진 보여 주세요",
    },
    ox: {
      n: "아는 척 대결",
      run: ox,
      l: [
        "제가 와인 좀 아는데요, 제 말이 맞는지 들어 보세요.",
        "인터넷에서 봤는데 진짜인지 궁금한 게 세 개 있어요.",
      ],
      b: "들어 볼게요",
    },
    name: {
      n: "이름이 뭐더라",
      run: name,
      l: ["그… 그 와인 있잖아요. 이름이 뭐더라!", "이름이 혀끝에서 맴도는데 안 나와요. 도와주세요."],
      b: "같이 떠올려 보기",
    },
    temp: {
      n: "몇 도로 낼까요?",
      run: temp,
      l: [
        "온도에 예민한 편이에요. 딱 맛있는 온도로 내주세요.",
        "어디선 미지근한 거품을 주더라고요. 여긴 다르죠?",
      ],
      b: "온도 맞추기",
    },
    duel: {
      n: "어느 쪽이 더?",
      run: duel,
      l: [
        "길 건너 가게에서 배웠어요. 저랑 와인 대결 한 판 어때요?",
        "둘 중 하나 고르기 다섯 판! 지면 제가 제일 비싼 걸 살게요.",
      ],
      b: "도전 받기",
    },
    memo: {
      n: "단체 주문 외우기",
      run: memo,
      l: [
        "다섯 명 심부름 왔어요. 한 번에 말할 테니 잘 들으세요!",
        "밖에 친구들이 있어요. 주문이 전부 달라요.",
      ],
      b: "집중하기",
    },
    blind: {
      n: "이 잔은 누구?",
      run: blind,
      l: [
        "이름을 가린 와인이에요. 무슨 와인인지 맞혀 보실래요?",
        "동호회 숙제인데요, 이 잔이 뭔지 모르겠어요.",
      ],
      b: "맛보기",
    },
    id: {
      n: "신분증 확인",
      run: id,
      l: [
        "요즘 단속이 심하대요. 뒤에 줄 선 분들 신분증 좀 봐 주세요.",
        "연말이라 처음 보는 손님이 많네요. 확인은 하셔야죠?",
      ],
      b: "신분증 보기",
    },
  };
  /* 열리는 순서. 밤마다 두 가지씩 새로 나온다 */
  const ORDER = [
    "pour",
    "case",
    "find",
    "ox",
    "rush",
    "name",
    "temp",
    "duel",
    "memo",
    "blind",
    "id",
    "course",
  ];
  window.MODES = {
    M,
    ORDER,
    CASES,
    OX,
    NAME: {
      ...Object.fromEntries(Object.entries(M).map(([k, v]) => [k, v.n])),
      rush: "막차 손님",
      course: "세 접시, 세 병",
    },
  };
})();
