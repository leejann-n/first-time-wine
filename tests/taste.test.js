// 취향 테스트의 모든 답 조합(4^8 = 65,536)에서 열두 유형이 고르게 나오는지 확인한다. 실행: node tests/taste.test.js
global.window = globalThis;
require("../taste.js");
const { T, result } = TEST,
  W = require("../wines.json"),
  count = T.map(() => 0);
for (let i = 0; i < 65536; i++) {
  const a = [];
  for (let q = 0, x = i; q < 8; q++, x >>= 2) a.push(x & 3);
  count[T.indexOf(result(a).t)]++;
}
const pct = count.map((c) => c / 655.36),
  missing = T.filter((t) => !W.some((w) => w.style === t.st));
T.forEach((t, i) => console.log(pct[i].toFixed(1) + "%", t.n));
const ok = Math.min(...pct) >= 7 && Math.max(...pct) <= 10 && !missing.length;
console.log(
  ok ? "통과" : "실패",
  missing.map((t) => t.st),
);
process.exit(ok ? 0 : 1);
