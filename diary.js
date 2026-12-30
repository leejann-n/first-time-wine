/* 내 와인: 취향 테스트 화면, 마신 와인 일기, 취향 분석.
   일기는 게임 저장과 따로 둔다. 로그인한 Claude 안에서는 내 계정(나만 보는 칸)에 저장하고, 아니면 이 브라우저에만 저장한다. */
{
  const KEY = "halfpast12-diary",
    $ = (i) => document.getElementById(i),
    AX = ["sweet", "body", "acid", "tannin"],
    NM = { sweet: "당도", body: "바디", acid: "산도", tannin: "타닌" },
    jo = WN.jo;
  const TT = ["", "취향 아니에요", "그저 그래요", "괜찮아요", "맛있어요", "인생 와인"];
  const IT = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#e3d4ff"/><rect x="17" y="11" width="30" height="42" rx="5" fill="#fff" stroke="#23253a" stroke-width="2.500" transform="rotate(-7 32 32)"/><path d="M32 41c-7-5-9-8.500-9-12 0-5 6.500-6.500 9-2 2.500-4.500 9-3 9 2 0 3.500-2 7-9 12z" fill="#d72f52" transform="rotate(-7 32 32)"/></svg>`,
    ID = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#c9efd9"/><rect x="16" y="12" width="33" height="41" rx="4" fill="#23253a"/><path d="M22 12h27v41H22z" fill="#fff" stroke="#23253a" stroke-width="2.500" stroke-linejoin="round"/><path d="M35.500 19l2.200 4.600 5 .6-3.700 3.400 1 5-4.500-2.500-4.500 2.500 1-5-3.700-3.400 5-.6z" fill="#ffb700"/><path d="M28 40h15M28 46h9" stroke="#9aa6c8" stroke-width="2.500" stroke-linecap="round"/></svg>`;
  let A,
    el,
    box,
    body,
    tab = "d",
    D = load(),
    col = null,
    sync = "wait",
    meOn = true,
    dl = null,
    from = null,
    edit = null,
    find = "";
  function blank() {
    return { v: 1, who: "", log: {}, rm: {}, test: null };
  }
  function load() {
    try {
      const j = JSON.parse(localStorage.getItem(KEY));
      return j?.v === 1 ? j : blank();
    } catch {
      return blank();
    }
  }
  const keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(D));
    } catch {}
  };
  const today = () => {
    const d = new Date();
    return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  };
  const num = (x, a, b, d) => (Number.isFinite(+x) ? Math.max(a, Math.min(b, +x)) : d),
    str = (x, n) => String(x ?? "").slice(0, n);
  /* 저장된 값은 믿지 않고 모양을 다시 맞춘다 */
  const clean = (id, e) => ({
    id: str(id, 40),
    wid: Number.isInteger(e.wid) ? e.wid : 0,
    name: str(e.name, 120) || "이름 없는 와인",
    winery: str(e.winery, 120),
    style: str(e.style, 60),
    type: str(e.type, 10),
    country: str(e.country, 20),
    grape: str(e.grape, 60),
    t: Object.fromEntries(AX.map((k) => [k, num(e.t?.[k], k === "tannin" ? 0 : 1, 5, 3)])),
    r: Math.round(num(e.r, 1, 5, 3)),
    food: str(e.food, 60),
    memo: str(e.memo, 500),
    d: /^\d{4}-\d\d-\d\d$/.test(e.d) ? e.d : today(),
    u: num(e.u, 0, 9e15, 0),
  });
  const cleanT = (e) =>
    e && TEST.T.some((t) => t.id === e.id) && e.me
      ? {
          id: e.id,
          me: Object.fromEntries(AX.map((k) => [k, num(e.me[k], 0, 5, 3)])),
          d: str(e.d, 10),
          u: num(e.u, 0, 9e15, 0),
        }
      : null;
  const list = () => Object.values(D.log).sort((a, b) => b.d.localeCompare(a.d) || b.u - a.u);
  /* 계정 저장: 올리지 못한 것(p)은 표시해 두었다가 연결되면 올린다. 기록 하나가 문서 하나 */
  const busyW = {};
  async function push(id) {
    if (!col || busyW[id]) return;
    busyW[id] = 1;
    try {
      for (;;) {
        const ref = col.doc(id);
        if (D.rm[id]) {
          await ref.delete();
          delete D.rm[id];
          keep();
          break;
        }
        const e = id === "test" ? D.test : D.log[id];
        if (!e?.p) break;
        const u = e.u,
          { p, ...o } = e;
        await ref.set({ ...o, kind: id === "test" ? "test" : "log" });
        const n = id === "test" ? D.test : D.log[id];
        if (n && n.u === u) {
          delete n.p;
          keep();
          break;
        }
        if (!n) continue;
      }
      sync = "ok";
    } catch (x) {
      sync = "err";
    }
    busyW[id] = 0;
    state();
  }
  function merge(sn) {
    const seen = new Set();
    let ch = 0;
    sn.docs.forEach((d) => {
      const id = d.id,
        o = d.data();
      seen.add(id);
      if (D.rm[id]) return;
      if (id === "test") {
        const t = cleanT(o);
        if (t && (!D.test || t.u > D.test.u)) {
          D.test = t;
          ch = 1;
        }
        return;
      }
      if (o.kind !== "log") return;
      const e = clean(id, o),
        m = D.log[id];
      if (!m || e.u > m.u) {
        D.log[id] = e;
        ch = 1;
      }
    });
    if (!sn.metadata?.fromCache) {
      for (const id in D.log)
        if (!seen.has(id) && !D.log[id].p) {
          delete D.log[id];
          ch = 1;
        }
      if (D.test && !seen.has("test") && !D.test.p) {
        D.test.p = 1;
      }
      sync = "ok";
      for (const id in D.log) if (D.log[id].p) push(id);
      for (const id in D.rm) push(id);
      if (D.test?.p) push("test");
    }
    keep();
    if (ch && box && !box.hidden && !edit && tab === "d") draw(1);
    state();
  }
  async function link() {
    if (!self.claude?.use) {
      sync = "local";
      return;
    }
    const [db, user] = await Promise.all(["db", "user"].map((n) => self.claude.use(n).catch(() => null)));
    let id = null;
    try {
      id = user && (await user.id());
    } catch {}
    if (!db || !id) {
      sync = "local";
      state();
      return;
    }
    if (D.who && D.who !== id) D = blank();
    D.who = id;
    keep();
    col = db.collection("data/users/" + id);
    const t = setTimeout(() => {
      if (sync === "wait") {
        sync = "err";
        state();
      }
    }, 1e4);
    col.onSnapshot(
      (s) => {
        clearTimeout(t);
        merge(s);
      },
      () => {
        clearTimeout(t);
        sync = "err";
        state();
      },
    );
  }
  const SAY = {
    wait: "저장소에 연결하는 중이에요",
    ok: "내 계정에 저장돼요. 폰과 PC에서 같이 보이고, 나만 볼 수 있어요.",
    local: "이 브라우저에만 저장돼요. 방문 기록을 지우면 사라질 수 있어요.",
    err: "지금은 계정에 저장하지 못했어요. 이 기기에는 남아 있고, 다시 연결되면 올릴게요.",
  };
  function state() {
    const s = $("dst");
    if (s) s.textContent = SAY[sync];
  }
  /* 취향 분석: 좋아한 와인 쪽으로 당기고, 별로였던 와인에서는 조금 밀어낸다. 테스트 결과는 출발점으로만 쓴다 */
  function profile() {
    const L = list(),
      T0 = D.test?.me,
      o = {},
      hi = L.filter((e) => e.r >= 4),
      lo = L.filter((e) => e.r <= 2);
    if (!T0 && !hi.length && L.length < 2) return null;
    for (const k of AX) {
      const base = T0 ? T0[k] : { sweet: 1.6, body: 3.2, acid: 3.6, tannin: 2 }[k];
      let a = base * (T0 ? 2.5 : 1),
        w = T0 ? 2.5 : 1;
      for (const e of hi) {
        const v = e.r === 5 ? 2 : 1;
        a += e.t[k] * v;
        w += v;
      }
      let c = a / w;
      if (lo.length) {
        const m = lo.reduce((p, e) => p + e.t[k], 0) / lo.length;
        c += Math.max(-0.8, Math.min(0.8, (c - m) * 0.35)) * Math.min(1, lo.length / 2);
      }
      o[k] = Math.max(k === "tannin" ? 0 : 1, Math.min(5, c));
    }
    const g = (k) => {
      const m = {};
      for (const e of L) {
        const x = k === "grape" ? e[k].split("·")[0] : e[k];
        if (x) (m[x] ??= []).push(e.r);
      }
      return Object.entries(m)
        .filter(([, a]) => a.length >= 2)
        .map(([n, a]) => [n, a.reduce((p, c) => p + c) / a.length, a.length])
        .filter((x) => x[1] >= 3.8)
        .sort((a, b) => b[1] - a[1] || b[2] - a[2])[0]?.[0];
    };
    return {
      t: o,
      n: L.length,
      conf: Math.min(1, (T0 ? 0.5 : 0.15) + L.length * 0.09),
      type: g("type"),
      country: g("country"),
      grape: g("grape"),
    };
  }
  function words(t) {
    const a = [];
    if (t.sweet >= 2.9) a.push("달콤한");
    else if (t.sweet <= 1.7) a.push("달지 않은");
    if (t.acid >= 3.8) a.push("새콤한");
    else if (t.acid <= 2.9) a.push("시지 않은");
    if (t.body >= 3.7) a.push("묵직한");
    else if (t.body <= 2.5) a.push("가벼운");
    if (t.tannin >= 3.2) a.push("떫은맛이 탄탄한");
    else if (t.tannin <= 1.4) a.push("안 떫은");
    return a;
  }
  function sentence(p) {
    const w = words(p.t);
    const CN = {
      달콤한: "달콤하고",
      "달지 않은": "달지 않고",
      새콤한: "새콤하고",
      "시지 않은": "시지 않고",
      묵직한: "묵직하고",
      가벼운: "가볍고",
    };
    const a =
      (w.length
        ? w
            .slice(0, 3)
            .map((x, i, q) => (i < q.length - 1 ? CN[x] || x : x))
            .join(" ")
        : "치우치지 않고 균형 잡힌") + " 와인";
    const src = D.test && p.n ? `취향 테스트와 일기 ${p.n}개` : p.n ? `일기 ${p.n}개` : "취향 테스트";
    const like = [p.country, p.type, p.grape].filter(Boolean);
    return {
      h: `${a}을 좋아해요`,
      s: `${src}로 본 결과예요.${like.length ? ` 자주 높은 별점을 준 건 ${like.join(", ")}이에요.`.replace(/(.)이에요/, (m, c) => c + jo(c, "이에요", "예요")) : ""}${p.n < 3 ? " 일기를 세 개쯤 쓰면 더 정확해져요." : ""}`,
    };
  }
  const bars = (t) => {
    const b = el("div", "pbar");
    for (const k of AX) {
      const r = el("div"),
        u = el("u"),
        i = el("i"),
        v = k === "tannin" ? t[k] / 5 : (t[k] - 1) / 4;
      i.style.left = v * 100 + "%";
      u.append(i);
      u.setAttribute("role", "img");
      u.setAttribute("aria-label", `${NM[k]} 5점 중 ${t[k].toFixed(1)}`);
      r.append(
        el("b", "", NM[k]),
        u,
        el(
          "span",
          "",
          {
            sweet: ["안 달게", "달콤하게"],
            body: ["가볍게", "묵직하게"],
            acid: ["순하게", "새콤하게"],
            tannin: ["안 떫게", "떫게"],
          }[k][+(v >= 0.5)],
        ),
      );
      b.append(r);
    }
    return b;
  };
  const wineOf = (e) =>
    A.W.find((w) => w.id === e.wid) ||
    A.W.find((w) => w.style === e.style) ||
    A.W.find((w) => w.type === e.type);
  const stars = (n) => {
    const s = el("span", "str");
    s.setAttribute("aria-label", `별점 ${n}점`);
    for (let i = 1; i <= 5; i++) s.append(el("i", i <= n ? "f" : "", "★"));
    return s;
  };
  const btn = (c, t, f) => {
    const b = el("button", c, t);
    b.onclick = () => {
      A.sfx.tap();
      f();
    };
    return b;
  };
  /* 일기 */
  function diary(r) {
    if (edit) {
      form(r);
      return;
    }
    const L = list(),
      p = profile(),
      top = el("article", "les prf");
    if (p) {
      const s = sentence(p);
      top.append(el("small", "", "내 취향"), el("h2", "", s.h), el("p", "sb", s.s), bars(p.t));
      const ac = el("div", "acts");
      ac.append(
        btn("red", "내 취향으로 추천받기", () => {
          meOn = true;
          A.ask("내 취향으로 추천해 줘");
        }),
      );
      if (D.test) ac.append(btn("soft", "테스트 결과 보기", () => go("t")));
      else ac.append(btn("soft", "취향 테스트로 더 정확하게", () => go("t")));
      top.append(ac);
    } else {
      top.append(
        el("h2", "", "아직 취향을 몰라요"),
        el("p", "sb", "마신 와인을 적거나 여덟 문제짜리 취향 테스트를 하면, 여기에 당신의 취향이 그려져요."),
      );
      const ac = el("div", "acts");
      ac.append(btn("red", "취향 테스트 하기", () => go("t")));
      top.append(ac);
    }
    r.append(top);
    const h = el("div", "dh");
    h.append(
      el("h3", "sec", L.length ? `마신 와인 ${L.length}병` : "마신 와인"),
      btn("go", "+ 와인 적기", () => {
        edit = { step: 1 };
        find = "";
        draw();
      }),
    );
    r.append(h);
    const st = el("p", "dst", SAY[sync]);
    st.id = "dst";
    r.append(st);
    if (!L.length) {
      r.append(
        el(
          "div",
          "emp",
          "가게에서 산 와인, 식당에서 마신 한 잔, 선물 받은 와인 모두 좋아요. 별로였던 와인도 적어 두면 추천에서 피할 수 있어요.",
        ),
      );
      return;
    }
    const g = el("div", "dgs");
    for (const e of L) {
      const w = wineOf(e),
        c = el("article", "dg"),
        im = el("button", "im"),
        t = el("div");
      im.setAttribute("aria-label", e.name + " 정보 보기");
      if (w) im.append(A.bimg(w));
      const real = A.W.find((w) => w.id === e.wid);
      im.disabled = !real;
      im.style.opacity = 1;
      im.onclick = () => A.card(real);
      t.append(
        stars(e.r),
        el("b", "", e.name),
        el("small", "", [e.winery, e.style || e.type].filter(Boolean).join(" · ")),
      );
      if (e.memo) t.append(el("p", "", e.memo));
      const m = el("div", "mt");
      m.append(
        el("span", "", e.d.replaceAll("-", ". ")),
        ...(e.food ? [el("span", "", `${e.food}${jo(e.food, "과", "와")} 함께`)] : []),
      );
      const ed = el("button", "", "고치기");
      ed.setAttribute("aria-label", e.name + " 기록 고치기");
      ed.onclick = () => {
        A.sfx.tap();
        edit = { step: 2, e: { ...e, t: { ...e.t } }, old: 1 };
        draw();
      };
      m.append(ed);
      t.append(m);
      c.append(im, t);
      g.append(c);
    }
    r.append(g);
  }
  /* 한국에서 자주 부르는 와이너리 이름 */
  const KO = {
    옐로우테일: "yellow tail",
    옐로테일: "yellow tail",
    몬테스: "montes",
    디아블로: "casillero del diablo",
    카시예로: "casillero del diablo",
    클라우디베이: "cloudy bay",
    무똥까데: "mouton cadet",
    무통카데: "mouton cadet",
    에스쿠도로호: "escudo rojo",
    펜폴즈: "penfolds",
    제이콥스크릭: "jacob",
    모엣샹동: "moet",
    모엣: "moet",
    뵈브클리코: "veuve clicquot",
    볼랭저: "bollinger",
    떼땅져: "taittinger",
    폴로저: "pol roger",
    안티노리: "antinori",
    반피: "banfi",
    가야: "gaja",
    마시: "masi",
    루피노: "ruffino",
    산마르자노: "san marzano",
    칸티: "canti",
    트라피체: "trapiche",
    카테나: "catena",
    산타리타: "santa rita",
    에라주리즈: "errazuriz",
    코노수르: "cono sur",
    토레스: "torres",
    마르케스데리스칼: "marques de riscal",
    마르케스데카세레스: "marques de caceres",
    캄포비에호: "campo viejo",
    프레시넷: "freixenet",
    코도르뉴: "codorniu",
    닥터루젠: "loosen",
    몬다비: "mondavi",
    베린저: "beringer",
    켄달잭슨: "kendall",
    빌라마리아: "villa maria",
    킴크로포드: "kim crawford",
    오이스터베이: "oyster bay",
    루이자도: "louis jadot",
    이기갈: "guigal",
    샤푸티에: "chapoutier",
    위스퍼링엔젤: "esclans",
    테일러: "taylor",
    그라함: "graham",
    샌드맨: "sandeman",
    울프블라스: "wolf blass",
    린드만: "lindeman",
    베어풋: "barefoot",
    브라이다: "braida",
    미아네또: "mionetto",
    무가: "muga",
  };
  const nz = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[\s'’"().,·-]+/g, "");
  let IX;
  function search(q) {
    IX ??= A.W.map((w) => nz([w.wine, w.winery, w.style, w.grape, w.country].join("|")));
    {
      const k = q.replace(/\s+/g, "");
      for (const a in KO)
        if (k.startsWith(a)) {
          q = KO[a] + " " + k.slice(a.length);
          break;
        }
    }
    const p = q.trim().split(/\s+/).map(nz).filter(Boolean);
    if (!p.length) return [];
    const o = [];
    for (let i = 0; i < A.W.length; i++) {
      if (p.every((x) => IX[i].includes(x))) {
        const w = A.W[i],
          a = nz(w.wine + w.winery);
        o.push([w, (p.every((x) => a.includes(x)) ? 2 : 0) + (nz(w.style).startsWith(nz(q)) ? 1 : 0)]);
      }
    }
    return o
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map((x) => x[0]);
  }
  const fromW = (w) => ({
    wid: w.id,
    name: w.wine,
    winery: w.winery,
    style: w.style,
    type: w.type,
    country: w.country,
    grape: w.grape,
    t: Object.fromEntries(AX.map((k) => [k, w[k]])),
    r: 0,
    food: "",
    memo: "",
    d: today(),
  });
  function form(r) {
    const back = btn(
      "bk",
      edit.step === 2 && !edit.old && !edit.quick ? "← 와인 다시 고르기" : "← 일기로 돌아가기",
      () => {
        if (edit.step === 2 && !edit.old && !edit.quick) edit = { step: 1 };
        else edit = null;
        draw();
      },
    );
    r.append(back);
    const s = el("article", "les");
    if (edit.step === 1) {
      s.append(el("h2", "", "어떤 와인이었어요?"));
      const i = el("input", "sin");
      i.type = "search";
      i.placeholder = "예: 몬테스, Yellow Tail, 말벡, 샤블리";
      i.setAttribute("aria-label", "와인 찾기");
      i.value = find;
      i.maxLength = 60;
      const o = el("div", "gg");
      const up = () => {
        find = i.value;
        const a = search(find);
        o.replaceChildren();
        for (const w of a) {
          const b = el("button"),
            p = el("div", "p"),
            d = el("div");
          p.append(A.bimg(w));
          d.append(el("b", "", w.wine), el("span", "", `${w.winery} · ${w.style}`));
          b.append(p, d);
          b.onclick = () => {
            A.sfx.tap();
            edit = { step: 2, e: fromW(w) };
            draw();
          };
          o.append(b);
        }
        if (find.trim() && !a.length)
          o.append(el("p", "sb", "목록에는 없는 와인이에요. 아래에서 직접 적어 주세요."));
      };
      i.oninput = up;
      up();
      s.append(
        el(
          "p",
          "sb",
          "가게에 있는 2,000종에서 찾아요. 이름은 라벨에 적힌 알파벳으로, 종류와 품종은 한글로 찾으면 잘 나와요.",
        ),
        i,
        o,
      );
      const d = btn("soft", "목록에 없어요, 직접 적을래요", () => {
        const st = BRAIN.parse(find, BRAIN.blank()).s,
          m = A.W.filter(
            (w) =>
              (!st.gr.length || st.gr.some((g) => w.grape.startsWith(g))) &&
              (!st.ct.length || st.ct.includes(w.country)) &&
              (!st.type.length || st.type.includes(w.type)),
          ),
          any = st.gr.length || st.ct.length || st.type.length;
        const b = any && m[0];
        edit = {
          step: 2,
          own: 1,
          e: {
            wid: 0,
            name: find.trim(),
            winery: "",
            style: "",
            type: b ? b.type : "레드",
            country: st.ct[0] || "",
            grape: st.gr[0] || "",
            t: avg(any && m.length ? m : A.W.filter((w) => w.type === "레드")),
            r: 0,
            food: "",
            memo: "",
            d: today(),
          },
        };
        draw();
      });
      d.style.marginTop = "16px";
      s.append(d);
      r.append(s);
      if (matchMedia("(hover:hover)").matches) setTimeout(() => i.focus(), 0);
      return;
    }
    const e = edit.e,
      own = edit.own || !e.wid;
    s.append(el("h2", "", own ? "직접 적기" : e.name));
    if (!own) s.append(el("p", "sb", `${e.winery} · ${e.style}`));
    const fld = (t, n) => {
        const l = el("label", "fl");
        l.append(el("span", "", t), n);
        s.append(l);
        return n;
      },
      inp = (k, ph, max) => {
        const i = el("input", "sin");
        i.value = e[k];
        i.placeholder = ph;
        i.maxLength = max;
        i.oninput = () => {
          e[k] = i.value;
          ok();
        };
        return i;
      };
    let slW;
    if (own) {
      fld("와인 이름", inp("name", "라벨에 적힌 이름", 120));
      const q = el("div", "qk");
      for (const x of ["레드", "화이트", "스파클링", "로제", "오렌지", "디저트", "주정강화"]) {
        const b = el("button", "", x);
        b.setAttribute("aria-pressed", e.type === x);
        b.onclick = () => {
          A.sfx.tap();
          e.type = x;
          for (const z of q.children) z.setAttribute("aria-pressed", z === b);
          e.t = avg(A.W.filter((w) => w.type === x));
          slW();
        };
        q.append(b);
      }
      const d = el("div", "fl");
      d.append(el("span", "", "종류"), q);
      s.append(d);
    }
    const sd = el("div", "fl"),
      sg = el("div", "rate"),
      sl = el("p", "sb", TT[e.r] || "별을 눌러 주세요");
    sg.setAttribute("role", "radiogroup");
    sg.setAttribute("aria-label", "별점");
    const ps = () => {
      [...sg.children].forEach((b, i) => {
        b.className = i < e.r ? "f" : "";
        b.setAttribute("aria-checked", i + 1 === e.r);
      });
      sl.textContent = TT[e.r] || "별을 눌러 주세요";
    };
    for (let i = 1; i <= 5; i++) {
      const b = el("button", "", "★");
      b.setAttribute("role", "radio");
      b.setAttribute("aria-label", `${i}점, ${TT[i]}`);
      b.onclick = () => {
        A.sfx.tap();
        e.r = i;
        ps();
        ok();
      };
      sg.append(b);
    }
    ps();
    sd.append(el("span", "", "얼마나 좋았어요?"), sg, sl);
    s.append(sd);
    const td = el("div", "fl"),
      ts = el("div", "tsl");
    slW = () => {
      ts.replaceChildren();
      for (const k of AX) {
        const l = el("label"),
          i = el("input"),
          v = el("em", "", STUDY.word(k, e.t[k]));
        i.type = "range";
        i.min = k === "tannin" ? 0 : 1;
        i.max = 5;
        i.value = e.t[k];
        i.setAttribute("aria-label", NM[k]);
        i.oninput = () => {
          e.t[k] = +i.value;
          v.textContent = STUDY.word(k, +i.value);
        };
        l.append(el("b", "", NM[k]), i, v);
        ts.append(l);
      }
    };
    slW();
    td.append(el("span", "", "마셔 보니 어땠어요? 다르게 느꼈다면 움직여 주세요"), ts);
    s.append(td);
    fld("같이 먹은 음식", inp("food", "예: 삼겹살", 60));
    const di = inp("d", "", 10);
    di.type = "date";
    di.max = today();
    fld("마신 날", di);
    const m = el("textarea", "sin");
    m.rows = 3;
    m.maxLength = 500;
    m.value = e.memo;
    m.placeholder = "누구랑, 어디서, 어떤 맛이었는지";
    m.oninput = () => (e.memo = m.value);
    fld("한 줄 메모", m);
    const ac = el("div", "acts"),
      sv = el("button", "red", edit.old ? "고친 내용 저장" : "일기에 남기기");
    const ok = () => (sv.disabled = !e.r || !e.name.trim());
    sv.onclick = () => {
      const id = e.id || "w" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      D.log[id] = { ...clean(id, { ...e, name: e.name.trim(), u: Date.now() }), p: 1 };
      keep();
      A.sfx.good();
      edit = null;
      push(id);
      draw();
    };
    ac.append(sv);
    ok();
    if (edit.old) {
      let sure = 0;
      const x = el("button", "soft", "지우기");
      x.onclick = () => {
        A.sfx.tap();
        if (!sure) {
          sure = 1;
          x.textContent = "정말 지울까요? 되돌릴 수 없어요";
          return;
        }
        delete D.log[e.id];
        D.rm[e.id] = 1;
        keep();
        push(e.id);
        edit = null;
        draw();
      };
      ac.append(x);
    }
    s.append(ac);
    r.append(s);
  }
  const avg = (a) =>
    Object.fromEntries(AX.map((k) => [k, Math.round(a.reduce((p, w) => p + w[k], 0) / (a.length || 1))]));
  /* 테스트 */
  let qi = -1,
    ans = [];
  function test(r) {
    if (qi < 0 && D.test) {
      show(
        r,
        TEST.T.find((t) => t.id === D.test.id),
      );
      return;
    }
    const s = el("article", "les tq");
    if (qi < 0) {
      s.classList.add("intro");
      s.append(
        el("h2", "", "나는 어떤 와인일까?"),
        el("p", "on1", "여덟 문제, 1분이면 끝나요"),
        el(
          "p",
          "",
          "와인을 몰라도 괜찮아요. 커피, 간식, 금요일 밤 이야기로 당신과 닮은 와인을 찾아 드려요. 결과는 열두 가지예요.",
        ),
      );
      const f = el("div", "fan");
      [0, 4, 2, 11, 6].forEach((i) => {
        const w = A.W.find((w) => w.style === TEST.T[i].st);
        f.append(A.bimg(w));
      });
      s.insertBefore(f, s.firstChild);
      s.append(
        btn("red", "시작하기", () => {
          qi = 0;
          ans = [];
          draw();
        }),
      );
      r.append(s);
      return;
    }
    const [q, o] = TEST.Q[qi],
      pg = el("div", "tpg"),
      i = el("i");
    i.style.width = ((qi + 1) / 8) * 100 + "%";
    pg.append(i);
    s.append(pg, el("small", "", `${qi + 1} / 8`), el("h2", "", q));
    const g = el("div", "tos");
    o.forEach(([t], k) => {
      g.append(
        btn("", t, () => {
          ans[qi] = k;
          if (++qi === 8) {
            const x = TEST.result(ans);
            qi = -1;
            D.test = { id: x.t.id, me: x.me, d: today(), u: Date.now(), p: 1 };
            keep();
            push("test");
            A.S.tst = 1;
            A.save();
            A.sfx.good();
            A.confetti(80);
            A.achieve();
          }
          draw();
        }),
      );
    });
    s.append(g);
    s.append(
      btn("bk", qi ? "← 앞 문제" : "← 그만하기", () => {
        qi--;
        draw();
      }),
    );
    r.append(s);
  }
  function show(r, t) {
    const w = el("div", "res"),
      cv = el("canvas", "crd");
    cv.width = 1080;
    cv.height = 1350;
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", `결과: ${t.n}. ${t.o}`);
    const s = el("article", "les"),
      n = TEST.near(t);
    s.append(el("small", "", "나와 닮은 와인"), el("h2", "", t.n), el("p", "on1", t.o));
    t.p.forEach((x) => s.append(el("p", "", x)));
    const dl = el("dl");
    for (const [a, b] of [
      ["잘 맞는 음식", t.f],
      ["잘 통하는 친구", `${n.like.n}. ${n.like.o}`],
      ["서로 신기한 친구", `${n.anti.n}. ${n.anti.o}`],
    ]) {
      const d = el("div");
      d.append(el("dt", "", a), el("dd", "", b));
      dl.append(d);
    }
    s.append(dl);
    const ac = el("div", "acts"),
      sv = btn("red", "결과 이미지 저장", () => png(cv, t)),
      no = el("p", "sb");
    no.id = "svn";
    ac.append(
      sv,
      btn("go", "내 취향으로 추천받기", () => {
        meOn = true;
        A.ask("내 취향으로 추천해 줘");
      }),
      btn("soft", "다시 하기", () => {
        D.test.redo = 1;
        qi = 0;
        ans = [];
        draw();
      }),
    );
    s.append(
      ac,
      no,
      el(
        "p",
        "sb",
        "재미로 보는 테스트예요. 결과는 추천의 출발점으로만 쓰고, 일기를 쓸수록 실제 별점을 더 믿어요.",
      ),
    );
    w.append(cv, s);
    r.append(w);
    paint(cv, t);
  }
  /* 결과 카드 그림. 화면에 보이는 것과 저장되는 이미지가 같다 */
  async function paint(cv, t) {
    const x = cv.getContext("2d"),
      W = 1080,
      H = 1350,
      F = '"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    const bg = () => {
      const g = x.createLinearGradient(0, 0, 300, H);
      g.addColorStop(0, t.c[0]);
      g.addColorStop(1, t.c[1]);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      const m = x.createRadialGradient(540, 560, 40, 540, 560, 520);
      m.addColorStop(0, "rgba(255,255,255,.34)");
      m.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = m;
      x.fillRect(0, 0, W, H);
      x.strokeStyle = "rgba(255,255,255,.2)";
      x.lineWidth = 3;
      x.lineCap = "round";
      let s = t.id.length * 97 + t.id.charCodeAt(1);
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 90; i++) {
        const a = r() * W,
          b = r() * H,
          l = 20 + r() * 46;
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a - l * 0.2, b + l);
        x.stroke();
      }
    };
    bg();
    const [a, b] = (() => {
      const k = t.n.split(" ");
      let z = k.pop();
      if (/^(누아|소비뇽|블랑|와인)$/.test(z)) z = k.pop() + " " + z;
      return [k.join(" "), z];
    })();
    await Promise.all(
      [900, 700, 600].map((v) =>
        document.fonts
          ?.load(
            `${v} 60px "Pretendard Variable"`,
            t.n + t.o + t.f + "와인은 처음이라 잘 맞는 음식나와 닮은 와인은",
          )
          .catch(() => {}),
      ),
    );
    const im = A.bimg(A.W.find((w) => w.style === t.st));
    await new Promise((r) => {
      let n = 0;
      const k = () => (im.src ? im.decode().then(r, r) : n++ < 100 ? setTimeout(k, 60) : r());
      k();
    });
    bg();
    x.textAlign = "center";
    x.fillStyle = "rgba(255,255,255,.82)";
    x.font = `600 38px ${F}`;
    x.fillText("나와 닮은 와인은", 540, 112);
    x.fillStyle = "#fff";
    x.font = `700 58px ${F}`;
    x.fillText(a, 540, 192);
    let z = 112;
    do {
      x.font = `900 ${z}px ${F}`;
      z -= 4;
    } while (x.measureText(b).width > 960);
    x.fillText(b, 540, 306);
    if (im.naturalWidth) {
      const h = 700,
        w = (h * 320) / 1166;
      x.save();
      x.fillStyle = "rgba(0,0,0,.28)";
      x.beginPath();
      x.ellipse(540, 1050, 150, 20, 0, 0, 7);
      x.fill();
      x.drawImage(im, 540 - w / 2, 352, w, h);
      x.restore();
    }
    x.font = `700 46px ${F}`;
    let o = t.o;
    x.fillText(o, 540, 1142);
    x.font = `600 34px ${F}`;
    x.fillStyle = "rgba(255,255,255,.85)";
    x.fillText(`잘 맞는 음식: ${t.f}`, 540, 1204);
    x.fillStyle = "rgba(255,255,255,.3)";
    x.fillRect(480, 1246, 120, 3);
    x.fillStyle = "#fff";
    x.font = `900 34px ${F}`;
    x.fillText("와인은 처음이라", 540, 1302);
  }
  async function png(cv, t) {
    const no = $("svn"),
      b = await new Promise((r) => cv.toBlob(r, "image/png"));
    const hold = () => {
      const u = URL.createObjectURL(b),
        i = el("img", "crd");
      i.src = u;
      i.alt = t.n + " 결과 카드";
      cv.replaceWith(i);
      no.textContent = "이미지를 길게 누르거나 마우스 오른쪽 버튼으로 눌러 저장해 주세요.";
    };
    if (!dl) {
      hold();
      return;
    }
    try {
      await dl.save({ filename: `나와 닮은 와인 ${t.n}.png`, data: b });
      no.textContent = "저장했어요.";
    } catch (e) {
      if (/declin|cancel|denied/i.test(e?.code || "")) no.textContent = "저장을 취소했어요.";
      else hold();
    }
  }
  const go = (t) => {
    tab = t;
    edit = null;
    qi = -1;
    draw();
  };
  function draw(k) {
    const t = $("mtabs");
    t.replaceChildren();
    for (const [i, n] of [
      ["d", "와인 일기"],
      ["t", "취향 테스트"],
    ]) {
      const b = btn("", n, () => go(i));
      b.setAttribute("aria-pressed", tab === i);
      t.append(b);
    }
    const y = body.scrollTop,
      r = el("div");
    tab === "d" ? diary(r) : test(r);
    body.replaceChildren(r);
    body.scrollTop = k ? y : 0;
  }
  function build() {
    box = el("section");
    box.id = "my";
    box.hidden = true;
    box.setAttribute("aria-label", "내 와인");
    const h = el("header"),
      d = el("div", "hd"),
      x = el("button", "", "닫기");
    x.id = "mClose";
    x.onclick = () => {
      box.hidden = true;
      edit = null;
      const f = from;
      from = null;
      f?.();
    };
    const t = el("div");
    t.id = "mtabs";
    d.append(el("h2", "", "내 와인"), x);
    h.append(d, t);
    body = el("div");
    body.id = "mbody";
    body.append(el("div"));
    box.append(h, body);
    document.body.insertBefore(box, $("card"));
  }
  window.DIARY = {
    IT,
    ID,
    init(a) {
      A = a;
      el = a.el;
      for (const id in D.log) D.log[id] = { ...clean(id, D.log[id]), ...(D.log[id].p ? { p: 1 } : {}) };
      link().catch(() => {
        sync = "local";
      });
      if (self.claude?.use)
        self.claude
          .use("downloads")
          .then((x) => (dl = x))
          .catch(() => {});
    },
    profile,
    get me() {
      return meOn ? profile() : null;
    },
    off() {
      meOn = false;
    },
    get on() {
      return meOn;
    },
    text() {
      const p = profile();
      if (!p) return "";
      return `${sentence(p).h.replace("을 좋아해요", "")} 쪽 (당도 ${p.t.sweet.toFixed(1)}, 바디 ${p.t.body.toFixed(1)}, 산도 ${p.t.acid.toFixed(1)}, 타닌 ${p.t.tannin.toFixed(1)}${p.country ? `, ${p.country} 와인에 높은 별점` : ""}${p.grape ? `, ${p.grape}에 높은 별점` : ""}). 별로였던 스타일: ${
        list()
          .filter((e) => e.r <= 2)
          .slice(0, 5)
          .map((e) => e.style || e.type)
          .join(", ") || "없음"
      }`;
    },
    open(t, back) {
      from = back || null;
      if (!box) build();
      box.hidden = false;
      tab = t || "d";
      edit = null;
      qi = -1;
      draw();
    },
    add(w, back) {
      from = back || null;
      if (!box) build();
      box.hidden = false;
      tab = "d";
      edit = { step: 2, quick: 1, e: fromW(w) };
      draw();
    },
    close() {
      $("mClose").click();
    },
    get isOpen() {
      return !!box && !box.hidden;
    },
  };
}
