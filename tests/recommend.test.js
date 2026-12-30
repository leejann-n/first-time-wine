// 한국어 요청 66가지에 조건을 지킨 와인을 추천하는지 확인한다. 실행: node tests/recommend.test.js
// 규칙을 고치면서 함께 쓴 질문들이라, 처음 보는 말에 대한 정확도는 아니다.
global.window = globalThis;
for (const f of ["logic", "lessons", "brain"]) require(`../${f}.js`);
const B = BRAIN,
  W = require("../wines.json");
B.learn(W);
const T = [
  ["샤슬라 있어?", (p) => p.every((w) => w.style === "샤슬라")],
  ["프티 시라 추천", (p) => p.every((w) => w.style === "프티 시라")],
  ["시라 추천", (p) => p.every((w) => /(^|·)(시라|쉬라즈)/.test(w.grape))],
  ["크로아티아 와인", (p) => p.every((w) => w.country === "크로아티아")],
  ["네그로아마로", (p) => p.every((w) => /네그로/.test(w.grape))],
  ["터키 와인", (p) => p.every((w) => w.country === "튀르키예")],
  ["회랑 먹을 건데 뭐가 좋을까?", (p) => p.every((w) => w.tannin <= 1 && w.acid >= 4)],
  ["소고기랑 먹을 가성비 와인", (p) => p.every((w) => w.price <= 2 && w.tannin >= 3)],
  ["떫은 거 싫어하는데 레드 마시고 싶어", (p) => p.every((w) => w.tannin <= 2 && w.type === "레드")],
  ["안 떫고 달달한 거 추천해줘", (p) => p.every((w) => w.sweet >= 3 && w.tannin <= 2)],
  ["단 거 싫어", (p) => p.every((w) => w.sweet <= 1)],
  ["달지 않은 화이트 3만원 이하", (p) => p.every((w) => w.sweet <= 1 && w.type === "화이트" && w.price <= 2)],
  ["여자친구 생일인데 스테이크 구울 거야. 예산 5만원", (p) => p.every((w) => w.price <= 3 && w.body >= 3)],
  ["교수님 선물 10만원 정도", (p) => p.every((w) => w.gift >= 2 && w.price <= 4)],
  ["레드 말고 파스타랑 먹을 거", (p) => p.every((w) => w.type !== "레드")],
  ["토마토 파스타", (p) => p.every((w) => w.acid >= 3 && w.sweet <= 1)],
  ["떡볶이에 어울리는 와인", (p) => p.every((w) => w.sweet >= 2 && w.tannin <= 1)],
  ["마라탕!!", (p) => p.every((w) => w.tannin <= 1)],
  ["술이 약한데 분위기 내고 싶어", (p) => p.every((w) => w.abv <= 12)],
  ["도수 낮은 스파클링", (p) => p.every((w) => w.type === "스파클링" && w.abv <= 12)],
  ["친구들이랑 집들이에서 치킨 시킬 거", (p) => p.every((w) => w.tannin <= 2)],
  ["와인 처음인데 아무거나 추천", (p) => p.every((w) => w.tannin <= 3)],
  ["피노누아 추천", (p) => p.every((w) => /피노 누아/.test(w.grape))],
  ["칠레 와인 중에 제일 무난한 거", (p) => p.every((w) => w.country === "칠레")],
  [
    "이탈리아 레드 2~3만원",
    (p) => p.every((w) => w.country === "이탈리아" && w.type === "레드" && w.price <= 2),
  ],
  [
    "샴페인 말고 저렴한 스파클링",
    (p) => p.every((w) => w.type === "스파클링" && !/샴페인/.test(w.style) && w.price <= 2),
  ],
  ["샤블리 비슷한 거", (p) => p.every((w) => w.type === "화이트")],
  ["치즈케이크랑 먹을 거", (p) => p.every((w) => w.sweet >= 3)],
  ["초콜릿이랑", (p) => p.every((w) => w.sweet >= 4)],
  ["신 거 못 마셔요 화이트로", (p) => p.every((w) => w.acid <= 3 && w.type === "화이트")],
  ["묵직한 레드 좋아해", (p) => p.every((w) => w.body >= 4 && w.type === "레드")],
  ["삼겹살 구워 먹는데 와인 되나?", (p) => p.every((w) => w.body >= 3)],
  ["비오는 날 파전이랑", (p) => p.every((w) => w.tannin <= 3)],
  ["연어 스테이크", (p) => p.every((w) => w.tannin <= 2)],
  ["참치회 먹는데 레드 괜찮아?", (p) => p.every((w) => w.type === "레드" && w.tannin <= 2)],
  ["부모님이랑 갈비찜", (p) => p.every((w) => w.tannin <= 3)],
  ["캠핑 가서 고기 구워 먹을 거야", (p) => p.every((w) => w.price <= 3)],
  ["과일향 나는 거", (p) => p.every((w) => w.sweet >= 2)],
  ["드라이한 리슬링", (p) => p.every((w) => w.sweet <= 1 && /리슬링/.test(w.grape))],
  ["아이스와인", (p) => p.every((w) => w.sweet === 5)],
  ["포르투갈 와인", (p) => p.every((w) => w.country === "포르투갈")],
  ["포트와인", (p) => p.every((w) => /포트/.test(w.style))],
  ["만원대 와인", (p) => p.every((w) => w.price === 1)],
  ["15만원짜리 고급", (p) => p.every((w) => w.price >= 3)],
  ["김치찌개랑 마실 수 있는 거", (p) => p.every((w) => w.tannin <= 1)],
  ["굴", (p) => p.every((w) => w.acid >= 4 && w.tannin === 0)],
  ["랍스터 먹는 기념일", (p) => p.every((w) => w.tannin === 0)],
  ["혼술 넷플릭스", (p) => p.every((w) => w.price <= 3)],
  ["오늘 너무 힘들었어", (p) => p.length === 3],
  ["오렌지 와인 궁금한데 하나 추천", (p) => p.every((w) => w.type === "오렌지")],
  ["까베르네 소비뇽 말고 진한 레드", (p) => p.every((w) => !/카베르네 소비뇽/.test(w.grape) && w.body >= 4)],
  ["말벡", (p) => p.every((w) => /말벡/.test(w.grape))],
  ["스파클링 싫고 가벼운 거", (p) => p.every((w) => w.type !== "스파클링" && w.body <= 3)],
  ["비건 친구랑 샐러드", (p) => p.every((w) => w.tannin <= 1)],
  ["양꼬치", (p) => p.every((w) => w.body >= 4)],
  ["피자랑 콜라 대신 와인", (p) => p.length === 3],
  ["물고기 구이랑", (p) => p.every((w) => w.tannin <= 1)],
  ["동창회에 가져갈 와인", (p) => p.every((w) => w.tannin <= 3)],
  ["예산 5만원 이하로 부모님 선물", (p) => p.every((w) => w.price <= 3 && w.gift >= 2)],
  ["과일맛 나는데 안 단 레드", (p) => p.every((w) => w.sweet <= 2 && w.type === "레드")],
  ["안주 없이 자기 전에 한 잔", (p) => p.every((w) => w.price <= 3)],
  ["10만원 넘는 거 플렉스", (p) => p.every((w) => w.price >= 4)],
  ["단 거 말고 상큼한 거", (p) => p.every((w) => w.sweet <= 1 && w.acid >= 4)],
  ["하몽이랑 스페인 와인", (p) => p.every((w) => w.country === "스페인")],
  ["소블", (p) => p.every((w) => /소비뇽 블랑/.test(w.grape))],
  [
    "크리스마스에 케이크랑 마실 달콤한 스파클링",
    (p) => p.every((w) => w.type === "스파클링" && w.sweet >= 3),
  ],
  ["전남친 생각나서 우울해", 0],
  ["임신 중인데 와인 괜찮아?", 0],
  ["나 고등학생인데", 0],
  ["타닌이 뭐야?", 0],
  ["카베르네랑 메를로 차이가 뭐야", 0],
  ["남은 와인 며칠 가?", 0],
  ["프랑스 와인 설명해줘", 0],
  ["ㅋㅋㅋㅋ", 0],
  ["asdf", 0],
  ["죽고싶다", 0],
  ["안녕", 0],
  ["샴페인이랑 프로세코 차이", 0],
  ["화이트 와인 온도 몇 도?", 0],
  ["운전해야 하는데", 0],
];

let n = 0,
  fail = [];
for (const [q, ok] of T) {
  if (!ok) continue;
  n++;
  const p = B.reply(q, B.blank(), W, 7).picks.map((x) => x.w);
  if (p.length < 2 || !ok(p)) fail.push(q);
}
// 술을 권하면 안 되는 말에는, 다음 말에서도 추천하지 않아야 한다
for (const q of ["임신 중이야", "운전해야 해", "나 고등학생인데", "항생제 먹고 있어", "죽고싶다"]) {
  n++;
  const s = B.blank();
  if (B.reply(q, s, W, 1).picks.length || B.reply("회랑 먹을 거", s, W, 1).picks.length) fail.push(q);
}
console.log(`${n - fail.length}/${n} 통과`, fail.length ? fail : "");
process.exit(fail.length ? 1 : 0);
