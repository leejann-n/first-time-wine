/* 와인 교실: 나라, 품종, 맛, 음식, 기초. 끝에 짧은 문제를 풀면 도장과 경험치를 준다 */
{
  const L = LESSON,
    B = BRAIN,
    G = WN,
    jo = G.jo,
    $ = (i) => document.getElementById(i),
    NS = "http://www.w3.org/2000/svg";
  let A,
    el,
    W,
    box,
    body,
    MAP,
    tab = "c",
    id = null,
    zoom = "world",
    tv = { sweet: 1, body: 3, acid: 4, tannin: 2 },
    tty = "",
    from = null;
  const FD = B.F.filter((f, i, a) => a.findIndex((x) => x[2] === f[2]) === i).map((f) => f[2]);
  const TABS = [
    ["c", "나라"],
    ["g", "품종"],
    ["t", "맛"],
    ["f", "음식"],
    ["b", "기초"],
  ];
  const total = Object.keys(L.CT).length + Object.keys(L.GR).length + 4 + FD.length + L.BA.length;
  const key = (t, i) => t + ":" + i,
    done = (t, i) => !!A.S.stu[key(t, i)],
    cnt = (t) => Object.keys(A.S.stu).filter((k) => !t || k.startsWith(t + ":")).length;
  let STY;
  const reps = (f) => {
    const o = {};
    for (const w of W) if (f(w) && !o[w.style]) o[w.style] = w;
    return Object.values(o);
  };
  const shuf = (a) => {
      a = [...a];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    pk = (a) => a[Math.floor(Math.random() * a.length)];
  const inG = (w, k) => (L.GR[k].m || [k]).includes(w.grape.split("·")[0]);
  const still = (w) => !["디저트", "주정강화"].includes(w.type);
  const gAvg = (k) => {
    const s = STY.filter((w) => inG(w, k) && (still(w) || k === "투리가 나시오날")),
      o = {};
    for (const x of ["sweet", "body", "acid", "tannin"])
      o[x] = s.reduce((a, w) => a + w[x], 0) / (s.length || 1);
    return o;
  };
  const bottles = (a, cap) => {
    const d = el("div", "bts");
    for (const w of a) {
      const b = el("button");
      b.append(A.bimg(w), el("div", "", w.style), ...(cap ? [el("span", "", cap(w))] : []));
      b.onclick = () => {
        A.sfx.tap();
        A.card(w);
      };
      d.append(b);
    }
    return d;
  };
  const bars = (o) => {
    const b = el("div", "br");
    for (const [k, n] of [
      ["sweet", "당도"],
      ["body", "바디"],
      ["acid", "산도"],
      ["tannin", "타닌"],
    ]) {
      const v = Math.round(o[k]);
      b.append(el("span", "", n));
      const u = el("u");
      u.setAttribute("role", "img");
      u.setAttribute("aria-label", `${n} 5점 중 ${v}`);
      for (let i = 1; i <= 5; i++) u.append(el("s", i <= v ? "f" : ""));
      b.append(u);
    }
    return b;
  };
  /* 문제 만들기 */
  const styleQ = (q, ok, bad, ex) => [q, ok.style, ...bad.map((w) => w.style), ex];
  function quiz(t, i) {
    const o = [];
    if (t === "c") {
      const c = L.CT[i];
      o.push(c.q);
      const mine = STY.filter((w) => w.country === i),
        ot = shuf(STY.filter((w) => w.country !== i && !w.style.includes(i)));
      const w = pk(mine.filter((w) => !w.style.includes(i))) || mine[0];
      o.push([
        `셋 중 ${i} 와인은?`,
        w.style,
        ot[0].style,
        ot.find((x) => x.country !== ot[0].country).style,
        `${w.style}${jo(w.style.replace(/ ?\(.*\)/, ""), "은", "는")} ${i} ${w.area} 와인이에요. ${w.easy}.`,
      ]);
      if (c.a.length > 2) {
        const [a, b, d] = shuf(c.a);
        o.push([`‘${a[1]}’ 하면 떠오르는 곳은?`, a[0], b[0], d[0], `${a[0]}, 기억해 두세요.`]);
      }
    }
    if (t === "g") {
      const g = L.GR[i];
      o.push(g.q);
      const ot = shuf(Object.keys(L.GR).filter((k) => k !== i && !L.GR[k].sm.some((s) => g.sm.includes(s))));
      if (ot.length > 1) o.push([`이런 향이 난다면? ${g.sm.join(", ")}`, i, ot[0], ot[1], `${i}: ${g.one}.`]);
      const m = gAvg(i),
        x = shuf(Object.keys(L.GR)).find(
          (k) =>
            k !== i &&
            Math.abs(gAvg(k)[g.t === "r" ? "tannin" : "acid"] - m[g.t === "r" ? "tannin" : "acid"]) >= 1.4 &&
            L.GR[k].t === g.t,
        );
      if (x) {
        const k = g.t === "r" ? "tannin" : "acid",
          up = m[k] > gAvg(x)[k];
        o.push([
          `${i}${jo(i, "과", "와")} ${x}, 보통 어느 쪽이 더 ${k === "tannin" ? "떫을" : "새콤할"}까요?`,
          up ? i : x,
          up ? x : i,
          "",
          `${up ? i : x} 쪽이 ${k === "tannin" ? "타닌이" : "산도가"} 더 높은 편이에요.`,
        ]);
      }
    }
    if (t === "t") {
      const c = L.TS[i],
        nm = { sweet: "달콤한", body: "묵직한", acid: "새콤한", tannin: "떫은" }[i];
      o.push(c.q);
      for (const up of [1, 0]) {
        const S2 = shuf(STY),
          a = S2.filter((w) => (up ? w[i] >= 5 : w[i] <= (i === "acid" ? 2 : 1))),
          b = S2.filter((w) => (up ? w[i] <= 2 : w[i] >= 4));
        if (a.length && b.length > 1)
          o.push(
            styleQ(
              `셋 중 ${up ? "제일" : "제일 덜"} ${nm} 와인은?`,
              a[0],
              b.slice(0, 2),
              `${a[0].style}: ${a[0].easy}.`,
            ),
          );
      }
    }
    if (t === "f") {
      const N = foodN(i),
        s = STY.map((w) => [w, G.score(N, w).s]),
        ok = pk(s.filter((x) => x[1] >= 90)),
        no = shuf(s.filter((x) => x[1] <= 25 && !x[0].food.some((f) => G.FOODS[i].t.includes(f))));
      if (ok && no.length > 1)
        o.push(
          styleQ(
            `${i}에 가장 잘 맞는 와인은?`,
            ok[0],
            [no[0][0], no[1][0]],
            `${ok[0].style}: ${ok[0].easy}. ${G.FOODS[i].tip}`,
          ),
        );
    }
    if (t === "b") {
      const b = L.BA.find((x) => x[0] === i);
      o.push(b[3]);
      o.push(pk(L.BA.filter((x) => x[0] !== i))[3]);
    }
    return o;
  }
  const foodN = (f) => [{ k: "food", has: G.FOODS[f].t, w: 22, bad: "", good: "" }, ...G.FOODS[f].n];
  function runQuiz(host, qs, end) {
    let n = 0,
      ok = 0;
    const step = () => {
      const [q, a, b, c, ex] = qs[n];
      host.replaceChildren(el("h3", "", `문제 ${n + 1}/${qs.length}`), el("p", "", q));
      const os = el("div", "os");
      for (const x of shuf([a, b, c].filter(Boolean))) {
        const e = el("button", "", x);
        e.onclick = () => {
          const y = x === a;
          if (y) ok++;
          y ? A.sfx.good() : A.sfx.tap();
          for (const z of os.children) {
            z.disabled = true;
            if (z.textContent === a) z.classList.add("ok");
          }
          if (!y) e.classList.add("no");
          host.append(el("p", "ex", (y ? "맞아요! " : `정답은 ‘${a}’. `) + ex));
          const nx = el("button", "go", n + 1 < qs.length ? "다음 문제" : "결과 보기");
          nx.onclick = () => {
            n++;
            n < qs.length ? step() : end(ok, qs.length);
          };
          host.append(nx);
          nx.scrollIntoView({ block: "nearest" });
        };
        os.append(e);
      }
      host.append(os);
    };
    step();
  }
  function qbox(t, i) {
    const q = el("div", "qz");
    const start = () => {
      q.className = "qz";
      runQuiz(q, quiz(t, i), (ok, n) => {
        const pass = ok >= Math.ceil(n * 0.66),
          first = pass && !done(t, i);
        q.replaceChildren(el("h3", "", `${n}문제 중 ${ok}개 맞혔어요`));
        if (pass) {
          q.className = "qz dn2";
          q.append(el("div", "stp", "참 잘했어요"));
          if (first) {
            A.S.stu[key(t, i)] = 1;
            A.S.rep += 20;
            A.save();
            A.sfx.up?.();
            A.confetti(70);
            q.append(el("p", "ex", "도장 하나와 경험치 20을 받았어요. 게임 레벨에도 더해져요."));
            A.achieve();
            top();
          }
        } else q.append(el("p", "ex", "위 내용을 한 번 더 보고 다시 풀어 볼까요?"));
        const r = el("button", pass ? "go" : "red", "다른 문제로 다시 풀기");
        r.onclick = start;
        q.append(r);
      });
    };
    if (done(t, i)) q.className = "qz dn2";
    q.append(
      el("h3", "", done(t, i) ? "도장을 받은 수업이에요" : "문제 풀고 도장 받기"),
      el(
        "p",
        "",
        done(t, i) ? "문제는 풀 때마다 조금씩 바뀌어요." : "짧은 문제예요. 통과하면 경험치 20을 받아요.",
      ),
    );
    const b = el("button", done(t, i) ? "go" : "red", done(t, i) ? "한 번 더 풀기" : "풀어 볼게요");
    b.onclick = () => {
      A.sfx.tap();
      start();
    };
    q.append(b);
    return q;
  }
  const go = (t, i) => {
    tab = t;
    id = i ?? null;
    draw();
  };
  const askB = (t, q) => {
    const b = el("button", "go", t);
    b.onclick = () => {
      A.sfx.tap();
      A.ask(q);
    };
    return b;
  };
  const backB = (t) => {
    const b = el("button", "bk", "← " + t);
    b.onclick = () => {
      A.sfx.tap();
      go(tab);
    };
    return b;
  };
  /* 나라 */
  function map() {
    const d = el("div", "mp"),
      eu = zoom === "europe",
      M = MAP[zoom],
      s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", eu ? "0 0 1000 560" : "60 20 900 470");
    s.setAttribute("role", "group");
    s.setAttribute("aria-label", "와인 나라 지도");
    const P = (c, D) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("class", c);
      p.setAttribute("d", D || "");
      s.append(p);
      return p;
    };
    P("ld", M.land);
    for (const [k, v] of Object.entries(M.w)) {
      if (!v.d) continue;
      const p = P("w" + (id === k ? " on" : "") + (done("c", k) ? " dn" : ""), v.d);
      p.setAttribute("tabindex", 0);
      p.setAttribute("role", "button");
      p.setAttribute("aria-label", k);
      const t = document.createElementNS(NS, "title");
      t.textContent = k;
      p.append(t);
      p.onclick = () => {
        A.sfx.tap();
        go("c", k);
      };
      p.onkeydown = (e) => {
        if (e.key === "Enter") p.onclick();
      };
    }
    const name = (k, x, y) => {
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", x);
      t.setAttribute("y", y);
      t.textContent = k;
      s.append(t);
    };
    const fix = eu
      ? { 프랑스: [325, 205], 포르투갈: [205, 435], 영국: [290, 48] }
      : { 프랑스: null, 미국: [215, 162], 캐나다: [235, 95] };
    const show = eu
      ? [
          "영국",
          "프랑스",
          "스페인",
          "포르투갈",
          "독일",
          "이탈리아",
          "그리스",
          "루마니아",
          "튀르키예",
          "조지아",
          "헝가리",
        ]
      : ["미국", "캐나다", "브라질", "멕시코", "칠레", "아르헨티나", "남아공", "호주", "뉴질랜드", "일본"];
    for (const k of new Set([...show, ...(id ? [id] : [])])) {
      const v = M.w[k];
      if (!v?.d || !isFinite(v.c[0])) continue;
      let [x, y] = fix[k] || v.c;
      if (!eu) {
        if (k === "칠레") x -= 32;
        if (k === "멕시코") x -= 30;
        if (k === "아르헨티나") x += 46;
        if (k === "뉴질랜드") y += 30;
        if (k === "일본") x += 26;
      }
      if (eu && (x < 20 || x > 980 || y < 20 || y > 545)) continue;
      name(k, x, y + 5);
    }
    d.append(s);
    const z = el("div", "zm");
    for (const [k, n] of [
      ["world", "세계"],
      ["europe", "유럽"],
    ]) {
      const b = el("button", "", n);
      b.setAttribute("aria-pressed", zoom === k);
      b.onclick = () => {
        zoom = k;
        A.sfx.tap();
        draw(1);
      };
      z.append(b);
    }
    d.append(z);
    return d;
  }
  function country(r) {
    const w = el("div", "ctw"),
      l = el("div", "mpw");
    if (!id) id = "프랑스";
    const cp = el("div", "cps wr2 ctl");
    for (const k of Object.keys(L.CT)) {
      const b = el("button", done("c", k) ? "dn" : "", k);
      b.setAttribute("aria-pressed", id === k);
      b.onclick = () => {
        A.sfx.tap();
        go("c", k);
      };
      cp.append(b);
    }
    l.append(map(), cp);
    requestAnimationFrame(() => {
      const o = cp.querySelector("[aria-pressed=true]");
      if (o) cp.scrollLeft = o.offsetLeft - cp.offsetLeft - 90;
    });
    const c = L.CT[id],
      s = el("article", "les"),
      mine = STY.filter((x) => x.country === id),
      n = W.filter((x) => x.country === id).length;
    s.append(el("h2", "", id), el("p", "on1", c.one));
    c.p.forEach((x) => s.append(el("p", "", x)));
    s.append(el("h3", "", "어디가 유명해요?"));
    const dl = el("dl");
    for (const [a, b] of c.a) {
      const d = el("div");
      d.append(el("dt", "", a), el("dd", "", b));
      dl.append(d);
    }
    s.append(
      dl,
      el("h3", "", `가게에 있는 ${id} 와인 ${n}종`),
      bottles(mine.slice(0, 14), (x) => x.grape),
    );
    const gs = Object.keys(L.GR).filter((g) => mine.some((x) => inG(x, g)));
    if (gs.length) {
      s.append(el("h3", "", "여기서 만나는 품종"));
      const p = el("div", "cps wr2");
      gs.slice(0, 8).forEach((g) => {
        const b = el("button", "", g);
        b.onclick = () => {
          A.sfx.tap();
          go("g", g);
        };
        p.append(b);
      });
      s.append(p);
    }
    s.append(qbox("c", id));
    const ac = el("div", "acts");
    ac.append(askB(`반이에게 ${id} 와인 추천받기`, `${id} 와인 추천해 줘`));
    s.append(ac);
    w.append(l, s);
    r.append(w);
  }
  /* 품종 */
  function grape(r) {
    if (!id) {
      for (const [t, n] of [
        ["r", "레드 품종"],
        ["w", "화이트 품종"],
      ]) {
        r.append(el("h3", "sec", n));
        const g = el("div", "gg");
        for (const k of Object.keys(L.GR).filter((k) => L.GR[k].t === t)) {
          const b = el("button", done("g", k) ? "dn" : ""),
            p = el("div", "p"),
            d = el("div");
          p.append(A.bimg(STY.find((w) => inG(w, k) && still(w)) || STY.find((w) => inG(w, k))));
          d.append(el("b", "", k), el("span", "", L.GR[k].one));
          b.append(p, d);
          b.onclick = () => {
            A.sfx.tap();
            go("g", k);
          };
          g.append(b);
        }
        r.append(g);
      }
      return;
    }
    const g = L.GR[id],
      m = gAvg(id),
      mine = STY.filter((w) => inG(w, id));
    r.append(backB("품종 모두 보기"));
    const o = el("div", "one"),
      bg = el("div", "bigb"),
      s = el("article", "les");
    bg.append(A.bimg(mine.find(still) || mine[0], id + " 와인"));
    s.append(
      el("h2", "", id),
      el("p", "on1", g.one),
      el("p", "", g.p),
      el("h3", "", "보통 이런 맛이에요"),
      bars(m),
      el("h3", "", "자주 나는 향"),
    );
    const sm = el("div", "sml");
    g.sm.forEach((x) => sm.append(el("span", "", x)));
    s.append(sm);
    const ds = Object.keys(L.GR)
      .filter((k) => k !== id && L.GR[k].t === g.t)
      .map((k) => {
        const a = gAvg(k);
        return [k, ["sweet", "body", "acid", "tannin"].reduce((t, x) => t + Math.abs(a[x] - m[x]), 0)];
      })
      .sort((a, b) => a[1] - b[1]);
    for (const [t, a] of [
      ["입맛에 맞았다면 다음은", ds.slice(0, 3)],
      ["정반대가 궁금하다면", ds.slice(-2).reverse()],
    ]) {
      s.append(el("h3", "", t));
      const p = el("div", "cps wr2");
      for (const [k] of a) {
        const b = el("button", "", k);
        b.onclick = () => {
          A.sfx.tap();
          go("g", k);
        };
        p.append(b);
      }
      s.append(p);
    }
    s.append(
      el("h3", "", "나라마다 이렇게 달라요"),
      bottles(mine.slice(0, 12), (x) => `${x.country}. ${x.easy}`),
      qbox("g", id),
    );
    const ac = el("div", "acts");
    ac.append(askB(`반이에게 ${id} 추천받기`, `${id} 와인 추천해 줘`));
    s.append(ac);
    o.append(bg, s);
    r.append(o);
  }
  /* 맛 */
  const WORD = {
    sweet: ["", "전혀 안 달아요", "살짝 달큰해요", "새콤달콤해요", "달콤해요", "꿀처럼 달아요"],
    body: ["", "물처럼 가벼워요", "가벼워요", "적당해요", "묵직해요", "꽉 찼어요"],
    acid: ["", "거의 안 시어요", "순해요", "적당해요", "새콤해요", "레몬처럼 짜릿해요"],
    tannin: [
      "전혀 안 떫어요",
      "아주 살짝 떫어요",
      "조금 떫어요",
      "적당히 떫어요",
      "떫어요",
      "홍차처럼 떫어요",
    ],
  };
  function taste(r) {
    if (id) {
      const k = id,
        c = L.TS[k];
      r.append(backB("맛 모두 보기"));
      const s = el("article", "les");
      s.append(
        el("h2", "", c.n),
        el("p", "on1", c.one),
        el("p", "", c.p),
        el("h3", "", "1점부터 5점까지 맛보기"),
      );
      const e = el("div", "lde");
      e.append(el("span", "", c.lo), el("span", "", c.hi));
      const ld = el("div", "lad");
      for (let v = 1; v <= 5; v++) {
        const a = STY.filter((w) => w[k] === v),
          w = a.find((x) => x.type === (k === "tannin" || k === "body" ? "레드" : "화이트")) || a[0];
        if (!w) continue;
        const b = el("button");
        b.append(el("i", "", v), A.bimg(w), el("div", "", w.style));
        b.onclick = () => {
          A.sfx.tap();
          A.card(w);
        };
        ld.append(b);
      }
      s.append(e, ld, el("h3", "", "가게에서 써먹는 힌트"), el("p", "", c.word + "."), qbox("t", k));
      r.append(s);
      return;
    }
    r.append(el("h3", "sec", "내 입맛은 어디쯤일까요?"));
    const d = el("div", "sld"),
      f = el("div"),
      out = el("div");
    const ref = () => {
      const a = STY.filter((w) => !tty || w.type === tty)
        .map((w) => [
          w,
          ["sweet", "body", "acid", "tannin"].reduce(
            (t, k) => t + Math.abs(w[k] - tv[k]) * (k === "sweet" || k === "tannin" ? 1.3 : 1),
            0,
          ),
        ])
        .sort((a, b) => a[1] - b[1])
        .slice(0, 6)
        .map((x) => x[0]);
      out.replaceChildren(
        el("h3", "", "이 맛에 가장 가까운 와인"),
        bottles(a, (w) => `${w.country} ${w.type}`),
      );
      out.firstChild.style.margin = "0 0 10px";
    };
    const cp = el("div", "cps wr2");
    for (const x of ["", "레드", "화이트", "스파클링", "로제"]) {
      const b = el("button", "", x || "전체");
      b.setAttribute("aria-pressed", tty === x);
      b.onclick = () => {
        tty = x;
        for (const z of cp.children) z.setAttribute("aria-pressed", z === b);
        ref();
      };
      cp.append(b);
    }
    f.append(cp);
    for (const [k, n] of [
      ["sweet", "당도"],
      ["body", "바디"],
      ["acid", "산도"],
      ["tannin", "타닌"],
    ]) {
      const l = el("label", "", n),
        i = el("input"),
        t = el("span", "", WORD[k][tv[k]]);
      i.type = "range";
      i.min = k === "tannin" ? 0 : 1;
      i.max = 5;
      i.value = tv[k];
      i.setAttribute("aria-label", n);
      i.oninput = () => {
        tv[k] = +i.value;
        t.textContent = WORD[k][tv[k]];
        ref();
      };
      l.append(i, t);
      f.append(l);
    }
    ref();
    d.append(f, out);
    r.append(d, el("h3", "sec", "맛을 만드는 네 가지"));
    const g = el("div", "gg tx3");
    for (const [k, c] of Object.entries(L.TS)) {
      const b = el("button", done("t", k) ? "dn" : ""),
        x = el("div");
      x.append(el("b", "", c.n), el("span", "", c.one));
      b.append(x);
      b.onclick = () => {
        A.sfx.tap();
        go("t", k);
      };
      g.append(b);
    }
    r.append(g);
  }
  /* 음식 */
  function food(r) {
    if (!id) {
      r.append(el("h3", "sec", "오늘 식탁에 뭐가 있나요?"));
      const g = el("div", "gg");
      for (const f of FD) {
        const N = foodN(f),
          w = STY.map((w) => [w, G.score(N, w).s + (w.food.includes(G.FOODS[f].t[0]) ? 4 : 0)]).sort(
            (a, b) => b[1] - a[1],
          )[0][0],
          b = el("button", done("f", f) ? "dn" : ""),
          p = el("div", "p"),
          d = el("div");
        p.append(A.bimg(w));
        d.append(el("b", "", f), el("span", "", w.style));
        b.append(p, d);
        b.onclick = () => {
          A.sfx.tap();
          go("f", f);
        };
        g.append(b);
      }
      r.append(g);
      return;
    }
    const F = G.FOODS[id],
      N = foodN(id),
      a = STY.map((w) => ({ w, ...G.score(N, w) })).sort((x, y) => y.s - x.s);
    r.append(backB("음식 모두 보기"));
    const s = el("article", "les");
    s.append(el("h2", "", id), el("p", "on1", F.tip));
    const top = [],
      sn = {};
    for (const x of a) {
      const k = x.w.type + x.w.country;
      if (x.s >= 85 && !sn[k] && top.length < 8) {
        sn[k] = 1;
        top.push(x.w);
      }
    }
    s.append(
      el("h3", "", "잘 맞는 와인"),
      bottles(top, (w) => w.easy),
    );
    const good = [...new Set(a.slice(0, 40).flatMap((x) => x.good))].filter(Boolean).slice(0, 3);
    if (good.length) {
      s.append(el("h3", "", "맞는 까닭"));
      const dl = el("dl");
      good.forEach((x) => {
        const p = el("p", "", x);
        p.style.marginBottom = "6px";
        dl.append(p);
      });
      s.append(dl);
    }
    const bad = a.filter((x) => x.bad.length && still(x.w)).at(-1);
    if (bad) {
      s.append(el("h3", "", "이렇게 고르면 아쉬워요"));
      s.append(el("div", "badw", `${bad.w.style}. ${bad.bad.slice(0, 2).join(". ")}.`));
    }
    s.append(qbox("f", id));
    const ac = el("div", "acts");
    ac.append(
      askB(
        "반이에게 추천받기",
        `${id}랑 마실 와인 추천해 줘`.replace(/(.)랑 마실/, (m, c) => c + jo(c, "이랑", "랑") + " 마실"),
      ),
    );
    s.append(ac);
    r.append(s);
  }
  /* 기초 */
  function basic(r) {
    if (!id) {
      r.append(el("h3", "sec", "이것만 알면 와인가게가 안 무서워요"));
      const g = el("div", "gg tx3");
      for (const b0 of L.BA) {
        const b = el("button", done("b", b0[0]) ? "dn" : ""),
          d = el("div");
        d.append(el("b", "", b0[0]), el("span", "", b0[1]));
        b.append(d);
        b.onclick = () => {
          A.sfx.tap();
          go("b", b0[0]);
        };
        g.append(b);
      }
      r.append(g);
      return;
    }
    const i = L.BA.findIndex((x) => x[0] === id),
      b = L.BA[i];
    r.append(backB("기초 모두 보기"));
    const s = el("article", "les");
    s.append(el("h2", "", b[1]));
    s.firstChild.style.marginBottom = "14px";
    b[2].forEach((x) => s.append(el("p", "", x)));
    const ex = {
      색: (w) => ["레드", "화이트", "로제", "오렌지"].includes(w.type),
      거품: (w) => /브뤼 \(NV\)|크레망 드|카바|프로세코/.test(w.style),
      "거품 당도": (w) => /브뤼 \(NV\)|드미섹 샴/.test(w.style),
      온도: (w) => /브뤼 \(NV\)|말버러|보졸레 빌|나파/.test(w.style),
      "딴 뒤": (w) => /토니 포트|프로세코|칠레 카베르네/.test(w.style),
      디캔팅: (w) => /바롤로|나파|에르미타주/.test(w.style),
      짝: (w) => /뮈스카데|바니울스|카바|슈패트레제/.test(w.style),
      라벨: (w) => /샤블리$|칠레 샤르도네/.test(w.style),
    }[id];
    if (ex) {
      let a = STY.filter(ex);
      if (id === "색") {
        const t = {};
        a = a.filter((w) => !t[w.type] && (t[w.type] = 1));
      }
      s.append(
        el("h3", "", "병으로 보기"),
        bottles(a, (w) => (id === "온도" ? B.temp(w) : w.type + ". " + w.easy)),
      );
    }
    s.append(qbox("b", id));
    const nx = L.BA[i + 1];
    if (nx) {
      const ac = el("div", "acts"),
        n = el("button", "go", `다음: ${nx[1]}`);
      n.onclick = () => {
        A.sfx.tap();
        go("b", nx[0]);
      };
      ac.append(n);
      s.append(ac);
    }
    r.append(s);
  }
  function mix() {
    id = "mix";
    body.scrollTop = 0;
    const r = body.firstChild,
      s = el("article", "les"),
      h = el("div", "qz");
    s.append(el("h2", "", "섞어 풀기"), el("p", "on1", "모든 수업에서 열 문제를 골랐어요."), h);
    r.replaceChildren(backB("수업으로 돌아가기"), s);
    const P = [
        ...Object.keys(L.CT).map((k) => ["c", k]),
        ...Object.keys(L.GR).map((k) => ["g", k]),
        ...Object.keys(L.TS).map((k) => ["t", k]),
        ...FD.map((k) => ["f", k]),
        ...L.BA.map((b) => ["b", b[0]]),
      ],
      qs = [];
    for (const [t, k] of shuf(P)) {
      const q = pk(quiz(t, k));
      if (q && !qs.some((x) => x[0] === q[0])) qs.push(q);
      if (qs.length === 10) break;
    }
    runQuiz(h, qs, (ok) => {
      const b = A.S.stm || 0;
      A.S.stm = Math.max(b, ok);
      const x = ok * 3;
      A.S.rep += x;
      A.save();
      if (ok >= 8) A.confetti(120);
      h.className = "qz dn2";
      h.replaceChildren(
        el("h3", "", `10문제 중 ${ok}개 맞혔어요`),
        el(
          "p",
          "ex",
          `경험치 ${x}을 받았어요. ${ok > b && b ? "최고 기록이에요!" : `최고 기록은 ${A.S.stm}개예요.`}`,
        ),
      );
      const n = el("button", "red", "한 판 더");
      n.onclick = () => {
        A.sfx.tap();
        mix();
      };
      h.append(n);
      A.achieve();
      top();
    });
  }
  function top() {
    $("stn").textContent = `★ ${cnt()}/${total}`;
    $("stn").setAttribute("aria-label", `도장 ${total}개 중 ${cnt()}개`);
    const t = $("stabs2");
    t.replaceChildren();
    for (const [k, n] of TABS) {
      const b = el("button", "", n);
      b.setAttribute("aria-pressed", tab === k);
      b.onclick = () => {
        A.sfx.tap();
        go(k);
      };
      t.append(b);
    }
  }
  function draw(keep) {
    top();
    const y = body.scrollTop,
      r = el("div");
    ({ c: country, g: grape, t: taste, f: food, b: basic })[tab](r);
    body.replaceChildren(r);
    if (keep) body.scrollTop = y;
    else if (tab === "c" && innerWidth <= 860 && id !== "프랑스") {
      const a = r.querySelector(".les");
      body.scrollTop = a.offsetTop - body.offsetTop - 10;
    } else body.scrollTop = 0;
  }
  function build() {
    box = el("section");
    box.id = "stu";
    box.hidden = true;
    box.setAttribute("aria-label", "와인 교실");
    const h = el("header"),
      d = el("div", "hd"),
      x = el("button", "", "닫기"),
      q = el("button", "", "섞어 풀기"),
      n = el("em");
    n.id = "stn";
    q.onclick = () => {
      A.sfx.tap();
      mix();
    };
    x.id = "sClose";
    x.onclick = () => {
      box.hidden = true;
      const f = from;
      from = null;
      f?.();
    };
    const t = el("div");
    t.id = "stabs2";
    d.append(el("h2", "", "와인 교실"), n, q, x);
    h.append(d, t);
    body = el("div");
    body.id = "sbody";
    body.append(el("div"));
    box.append(h, body);
    document.body.insertBefore(box, $("card"));
  }
  window.STUDY = {
    total,
    word: (k, v) => WORD[k][Math.round(v)],
    init(a) {
      A = a;
      el = a.el;
      W = a.W;
      STY = reps(() => true);
    },
    count: () => cnt(),
    async open(g, back) {
      from = back || null;
      if (!box) build();
      MAP ??= await fetch("map.json")
        .then((r) => r.json())
        .catch(() => ({ world: { land: "", w: {} }, europe: { land: "", w: {} } }));
      box.hidden = false;
      if (g) {
        tab = g[0];
        id = g[1];
      } else {
        id = tab === "c" ? id : null;
        if (id === "mix") id = null;
      }
      draw();
    },
    close() {
      $("sClose").click();
    },
  };
}
