/* 반이와 이야기하기: 화면. AI가 되면 AI가, 안 되면 brain.js의 규칙이 답한다. 와인은 늘 우리 데이터에서만 나온다 */
{
  const CAT = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#ffd9a8"/><path d="M14 13c0-3 3-4 5-2l8 7h10l8-7c2-2 5-1 5 2v19c0 11-8 18-18 18S14 43 14 32z" fill="#23253a"/><path d="M18 17l6 5-6 4zM46 17l-6 5 6 4z" fill="#ff9db1"/><ellipse cx="24.500" cy="31" rx="4.600" ry="5.200" fill="#ffd34d"/><ellipse cx="39.500" cy="31" rx="4.600" ry="5.200" fill="#ffd34d"/><ellipse cx="25" cy="31.500" rx="1.800" ry="3.800" fill="#14151c"/><ellipse cx="39" cy="31.500" rx="1.800" ry="3.800" fill="#14151c"/><path d="M30.500 37.500h3L32 39.500z" fill="#ff9db1"/><path d="M27.500 41c2 2 3.500 1.500 4.500-.5 1 2 2.500 2.500 4.500.5" stroke="#ff9db1" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M15 49c10 6 24 6 34 0l2 5c-11 7-27 7-38 0z" fill="#d72f52"/><circle cx="32" cy="56" r="3.600" fill="#ffd34d"/></svg>`;
  const BOOK = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="32" fill="#cfe0ff"/><path d="M10 17c8-3 16-2 22 3v31c-6-5-14-6-22-3zM54 17c-8-3-16-2-22 3v31c6-5 14-6 22-3z" fill="#fff" stroke="#23253a" stroke-width="2.500" stroke-linejoin="round"/><path d="M39 27h9c0 6-1.500 9-4.500 9S39 33 39 27zM43.500 36v6M40.500 42h6" fill="#d72f52" stroke="#d72f52" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 27h10M16 33h10M16 39h7" stroke="#9aa6c8" stroke-width="2.500" stroke-linecap="round"/></svg>`;
  const B = BRAIN,
    $ = (i) => document.getElementById(i);
  let A,
    el,
    st = B.blank(),
    turns = [],
    ai = null,
    on = true,
    ctl = null,
    seed = 1,
    MN,
    box,
    log,
    ta,
    built = false,
    lastKnow = null;
  const svg = (s) => {
    const t = document.createElement("template");
    t.innerHTML = s;
    return t.content.firstChild;
  };
  const PF = {
    "뭐랑 먹어요?": [
      "소고기 구이",
      "삼겹살",
      "회",
      "치킨",
      "파스타",
      "떡볶이",
      "족발",
      "치즈",
      "케이크",
      "안주 없이",
    ],
    "어떤 날이에요?": ["혼자", "데이트", "친구들 모임", "기념일", "선물", "부모님과", "캠핑"],
    "어떤 맛이 좋아요?": [
      "안 떫게",
      "달달하게",
      "안 달게",
      "새콤하게",
      "묵직하게",
      "가볍게",
      "거품 있는 거",
      "도수 낮게",
      "와인이 처음",
    ],
    "얼마까지요?": ["만 원대", "3만 원 이하", "5만 원 이하", "10만 원 이하", "상관없어요"],
  };
  const RULE =
    () => `당신은 "반이", 비 오는 밤에만 여는 작은 와인가게 '열두시 반'에 사는 고양이이자 소믈리에예요. 손님의 상황, 취향, 음식을 듣고 와인을 골라 주거나 와인 질문에 답해요.
말투: 다정한 한국어 존댓말, 두세 문장(길어도 다섯 문장). 고양이 티는 아주 가끔만. 이모지, 별표, 제목, 목록을 쓰지 마세요. 어려운 말은 바로 풀어 주세요.
추천 규칙
- 아래 메뉴판에 있는 스타일만 번호로 추천하세요. 보통 세 가지, 서로 다르게. 메뉴판에 없는 와인을 찾으면 없다고 말하고 가장 비슷한 걸 권하세요.
- 추천할 때 본문에는 왜 이런 방향으로 골랐는지만 쓰고, 와인별 까닭은 why에 쓰세요. 와인 카드가 화면에 따로 나와요.
- 손님이 말한 것(예산, 싫은 맛, 종류)은 꼭 지키세요. 다 맞는 게 없으면 무엇을 양보했는지 말하세요.
- 정보가 조금 모자라도 우선 골라 주고 질문은 하나만 덧붙이세요. 와인 지식 질문이면 picks를 비우고 답만 하세요. 확실하지 않은 건 확실하지 않다고 하세요.
- 특정 병의 이름, 빈티지, 파는 곳, 정확한 가격은 지어내지 마세요.
- 미성년자, 임신이나 수유, 운전, 약 복용, 금주 중이면 술을 권하지 말고 술 없는 대안을 주세요. 많이 마시라고 부추기지 마세요. 마음이 힘들어 보이면 술보다 사람을 먼저 권하세요.
- 와인, 음식, 술자리와 상관없는 부탁은 짧고 상냥하게 사양하세요.
답 형식: 먼저 할 말을 쓰고, 다음 줄에 @@ 만 쓰고, 그다음 줄에 JSON 하나.
{"picks":[{"n":메뉴번호,"why":"이 손님에게 맞는 까닭 한 문장, 35자 안쪽"}],"next":["손님이 이어서 누를 만한 짧은 말",...최대 3개]}
메뉴판 (번호|스타일|종류|나라|품종|당도|바디|산도|타닌|가격대|도수|맛). 맛은 1~5점(타닌은 0~5점), 가격대는 1=만 원대, 2=2~3만 원, 3=5만 원 안팎, 4=9만 원 안팎, 5=15만 원 이상이고 모두 추정치예요.
${MN.text}`;
  function bubble(full) {
    const d = el("div", "mb" + (full ? " full" : "")),
      b = el("div");
    d.append(svg(CAT), b);
    log.append(d);
    return b;
  }
  const down = (n) =>
    requestAnimationFrame(() => {
      if (n) log.scrollTo({ top: n.offsetTop - log.offsetTop - 12, behavior: A.calm ? "auto" : "smooth" });
      else log.scrollTop = log.scrollHeight;
    });
  function mine(t) {
    log.append(el("div", "me2", t));
    down();
  }
  function wish(w) {
    const a = A.S.wish,
      i = a.indexOf(w.i);
    i < 0 ? a.push(w.i) : a.splice(i, 1);
    A.save();
    A.sfx.tap();
    head();
  }
  function rec(p) {
    const w = p.w,
      d = el("article", "rc"),
      im = el("button", "im"),
      t = el("div", "tx2");
    im.setAttribute("aria-label", w.wine + " 자세히 보기");
    im.append(A.bimg(w));
    im.onclick = () => A.card(w);
    const h = el("button", "hz", "♥");
    h.setAttribute("aria-label", w.wine + " 찜하기");
    const sh = () => h.setAttribute("aria-pressed", A.S.wish.includes(w.i));
    sh();
    h.onclick = () => {
      wish(w);
      sh();
    };
    if (p.tag) t.append(el("span", "tg", p.tag));
    t.append(el("b", "", w.wine), el("small", "", `${w.winery} · ${w.style}`), el("div", "ez", w.easy));
    if (p.why?.length) {
      const u = el("ul");
      p.why.forEach((x) => u.append(el("li", "", x)));
      t.append(u);
    }
    const pr = el("div", "pr2");
    pr.append(
      el("div", "", `${A.won(A.PRICE[w.price])} 안팎 (추정)`),
      el(
        "div",
        "",
        B.temp(w).replace(/, 냉장고에(서 꺼내)? .*/, (m) => m),
      ),
    );
    t.append(pr);
    d.append(im, t, h);
    return d;
  }
  function quick(b, a) {
    if (!a?.length) return;
    const q = el("div", "qk");
    for (const x of a) {
      const c = el("button", "", x);
      c.onclick = () => {
        A.sfx.tap();
        if (x === "음식도 정할래") {
          form();
          return;
        }
        if (x === "와인 교실 가기") {
          A.study();
          return;
        }
        if (x === "교실에서 더 보기") {
          A.study(lastKnow);
          return;
        }
        if (x === "와인 추천받기") {
          form();
          return;
        }
        send(x);
      };
      q.append(c);
    }
    b.append(q);
  }
  function answer(r, b0) {
    const b = b0 || bubble(r.picks.length);
    if (b0 && r.picks.length) b0.parentElement.classList.add("full");
    b.replaceChildren(el("p", "", r.say));
    if (r.note) b.append(el("p", "nt2", r.note));
    if (r.go) lastKnow = r.go;
    if (r.picks.length) {
      const g = el("div", "rcs");
      r.picks.forEach((p) => g.append(rec(p)));
      b.append(g);
      A.S.ask = (A.S.ask || 0) + 1;
      A.save();
      A.achieve();
    }
    quick(b, r.next);
    cond();
    down(b.parentElement);
  }
  function form(quiet) {
    log.querySelector(".pf")?.closest(".mb").remove();
    const b = bubble(1),
      f = el("div", "pf"),
      sel = {};
    for (const [k, a] of Object.entries(PF)) {
      const s = el("div"),
        q = el("div", "qk");
      s.append(el("h3", "", k));
      const multi = /맛/.test(k);
      sel[k] = new Set();
      for (const x of a) {
        const c = el("button", "", x);
        c.setAttribute("aria-pressed", "false");
        c.onclick = () => {
          A.sfx.tap();
          const h = sel[k].has(x);
          if (!multi) {
            sel[k].clear();
            q.childNodes.forEach((n) => n.setAttribute("aria-pressed", "false"));
          }
          h ? sel[k].delete(x) : sel[k].add(x);
          c.setAttribute("aria-pressed", !h);
          go.disabled = !Object.values(sel).some((s) => s.size);
        };
        q.append(c);
      }
      s.append(q);
      f.append(s);
    }
    const go = el("button", "red", "이걸로 골라 줘");
    go.disabled = true;
    go.onclick = () => {
      const t = Object.values(sel)
        .flatMap((s) => [...s])
        .map((x) => (x === "상관없어요" ? "가격은 상관없어요" : x));
      b.parentElement.remove();
      st = Object.assign(B.blank(), { shown: st.shown, keep: st.keep });
      send(t.join(", ") + "로 추천해 줘");
    };
    f.append(go);
    b.append(f);
    if (quiet !== 1) down(b.parentElement);
  }
  function cond() {
    const c = $("acond"),
      a = on && ai ? [] : B.chips(st);
    if (DIARY.me) a.push(["내 취향", () => DIARY.off()]);
    c.hidden = !a.length;
    c.replaceChildren(el("span", "", "기억한 조건"));
    for (const [n, f] of a) {
      const x = el("button", "", n);
      x.setAttribute("aria-label", n + " 조건 지우기");
      x.onclick = () => {
        f();
        A.sfx.tap();
        cond();
      };
      c.append(x);
    }
  }
  function head() {
    const t = $("aAi");
    if (ai) {
      t.disabled = false;
      t.setAttribute("aria-pressed", on);
      t.lastChild.textContent = on ? "AI가 답해요 (내 사용량을 써요)" : "반이의 규칙으로 답해요";
    } else if (t.dataset.no) {
      t.disabled = true;
      t.lastChild.textContent = "반이의 규칙으로 답해요";
    }
    $("aAi").firstChild.hidden = !ai;
    const n = A.S.wish.length;
    $("aWish").replaceChildren(document.createTextNode(`♥ ${n}`));
  }
  /* AI가 쓴 답을 말과 추천으로 나눈다 */
  function split(t) {
    const k = t.indexOf("@@");
    const say = (k < 0 ? t : t.slice(0, k)).replace(/\*\*|^#+ /gm, "").trim();
    let j = null;
    if (k >= 0) {
      const x = t.slice(k + 2),
        a = x.indexOf("{"),
        z = x.lastIndexOf("}");
      try {
        j = JSON.parse(x.slice(a, z + 1));
      } catch {}
    }
    return { say, j };
  }
  function bottleOf(style) {
    const s = A.W.filter((w) => w.style === style),
      f = s.filter((w) => !st.shown.includes(w.i));
    const a = f.length ? f : s;
    return a[(seed * 7 + style.length) % a.length];
  }
  const WHYNOT = {
    not_granted: "AI 사용을 허락하지 않으셔서 제가 아는 규칙으로 골랐어요.",
    rate_limited: "지금은 AI를 너무 많이 써서, 제가 아는 규칙으로 골랐어요.",
    session_expired: "Claude 로그인이 풀려서 제가 아는 규칙으로 골랐어요.",
    cancelled: "생각을 멈추고 제가 아는 규칙으로 바로 골랐어요.",
  };
  async function send(raw) {
    const t = raw.trim().slice(0, 600);
    if (!t || ctl) return;
    seed++;
    mine(t);
    ta.value = "";
    ta.style.height = "";
    const sf = B.safety(t) || (st.keep && 1);
    st.me = DIARY.me;
    const local = (note) => {
      const r = B.reply(t, st, A.W, seed + A.S.seed);
      if (note && !r.safe) r.note = note;
      return r;
    };
    if (sf || !ai || !on) {
      const b = bubble();
      const p = el("p", "", "음");
      const d = el("span", "dots");
      d.append(el("i"), el("i"), el("i"));
      p.append(d);
      b.append(p);
      down();
      await new Promise((r) => setTimeout(r, A.calm ? 0 : 420));
      const r = local();
      answer(r, b);
      turns.push(
        { role: "user", content: t },
        {
          role: "assistant",
          content:
            r.say + (r.picks.length ? ` (추천한 것: ${r.picks.map((p) => p.w.style).join(", ")})` : ""),
        },
      );
      return;
    }
    const b = bubble(),
      p = el("p", "", "진열장을 살펴보는 중이에요"),
      d = el("span", "dots");
    d.append(el("i"), el("i"), el("i"));
    p.append(d);
    b.append(p);
    const stop = el("button", "soft", "기다리지 않고 바로 받기");
    stop.style.justifySelf = "start";
    b.append(stop);
    down();
    ctl = new AbortController();
    stop.onclick = () => ctl?.abort();
    $("aSend").disabled = true;
    let note = "";
    try {
      const r = await ai(
        [
          {
            role: "user",
            content:
              RULE() +
              (st.me
                ? `\n이 손님의 평소 취향(일기와 테스트로 추정): ${DIARY.text()}. 오늘 한 말이 우선이고, 말하지 않은 부분만 참고하세요.`
                : ""),
          },
          ...turns.slice(-10),
          { role: "user", content: t },
        ],
        {
          cache: false,
          signal: ctl.signal,
          onText: ({ text }) => {
            const s = split(text).say;
            if (s) {
              stop.remove();
              p.textContent = s;
              down();
            }
          },
        },
      );
      const { say, j } = split(r.text),
        pk = [],
        seen = new Set();
      for (const x of Array.isArray(j?.picks) ? j.picks : []) {
        const s = MN.list[Number(x?.n)];
        if (s && !seen.has(s) && pk.length < 3) {
          seen.add(s);
          const w = bottleOf(s);
          pk.push({ w, why: x.why ? [String(x.why).slice(0, 90)] : [] });
        }
      }
      if (!say && !pk.length) throw { code: "empty_completion" };
      B.parse(t, st);
      if (pk.length) {
        st.last = pk.map((p) => p.w);
        st.shown = [...st.shown, ...st.last.map((w) => w.i)].slice(-60);
      }
      ctl = null;
      answer(
        {
          say: say || "이 세 병은 어때요?",
          picks: pk,
          next: (Array.isArray(j?.next) ? j.next : [])
            .slice(0, 3)
            .map((x) => String(x).slice(0, 30))
            .filter(Boolean),
        },
        b,
      );
      turns.push(
        { role: "user", content: t },
        {
          role: "assistant",
          content:
            say + (pk.length ? ` (추천한 것: ${pk.map((p) => p.w.style).join(", ")})` : "") || "추천했어요.",
        },
      );
    } catch (e) {
      ctl = null;
      const c = e?.code;
      if (
        [
          "not_granted",
          "sampling_disabled",
          "not_declared",
          "capability_disabled",
          "capability_removed",
        ].includes(c)
      ) {
        ai = null;
        on = false;
        $("aAi").dataset.no = 1;
      }
      note = WHYNOT[c] || "AI와 연결이 잠깐 끊겨서 제가 아는 규칙으로 골랐어요.";
      const r =
        c === "refused"
          ? {
              say: "그 얘기는 제가 도와드리기 어려워요. 와인 얘기라면 언제든 환영이에요.",
              picks: [],
              next: ["와인 추천받기"],
            }
          : local(note);
      answer(r, b);
      head();
    } finally {
      ctl = null;
      $("aSend").disabled = false;
    }
  }
  function wishes() {
    const b = bubble(A.S.wish.length),
      n = A.S.wish.length;
    b.append(
      el(
        "p",
        "",
        n
          ? `찜해 둔 와인 ${n}병이에요. 병을 누르면 실제 정보를 찾아볼 수 있어요.`
          : "아직 찜한 와인이 없어요. 추천 카드의 ♥를 누르면 여기에 모아 둘게요.",
      ),
    );
    if (n) {
      const g = el("div", "rcs");
      A.S.wish
        .slice(-12)
        .reverse()
        .forEach((i) => g.append(rec({ w: A.W[i], why: [] })));
      b.append(g);
    }
    down(b.parentElement);
  }
  function build() {
    built = true;
    box = el("section");
    box.id = "adv";
    box.hidden = true;
    box.setAttribute("aria-label", "반이에게 와인 추천받기");
    const bx = el("div", "bx"),
      h = el("header"),
      t = el("div", "t"),
      ab = el("button");
    ab.id = "aAi";
    ab.disabled = true;
    ab.append(el("i"), el("span", "", "무엇이든 편하게 물어보세요"));
    ab.firstChild.hidden = true;
    ab.onclick = () => {
      on = !on;
      A.sfx.tap();
      head();
      cond();
    };
    t.append(el("h2", "", "반이에게 물어보기"), ab);
    const w = el("button", "soft sv");
    w.id = "aWish";
    w.setAttribute("aria-label", "찜한 와인 보기");
    w.onclick = () => {
      A.sfx.tap();
      wishes();
    };
    const x = el("button", "soft", "닫기");
    x.id = "aClose";
    x.onclick = () => {
      ctl?.abort();
      box.hidden = true;
      A.closed?.("adv");
    };
    h.append(svg(CAT), t, w, x);
    log = el("div");
    log.id = "alog";
    log.setAttribute("aria-live", "polite");
    const c = el("div");
    c.id = "acond";
    c.hidden = true;
    const f = el("form");
    f.id = "aform";
    ta = el("textarea");
    ta.rows = 1;
    ta.maxLength = 600;
    ta.placeholder = "예: 파전이랑 안 단 거";
    ta.setAttribute("aria-label", "반이에게 할 말");
    ta.oninput = () => {
      ta.style.height = "50px";
      ta.style.height = Math.min(120, ta.scrollHeight + 3) + "px";
    };
    ta.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        send(ta.value);
      }
    };
    const pf = el("button", "soft", "골라서 묻기");
    pf.type = "button";
    pf.onclick = () => {
      A.sfx.tap();
      form();
    };
    const go = el("button", "red", "보내기");
    go.id = "aSend";
    f.append(pf, ta, go);
    f.onsubmit = (e) => {
      e.preventDefault();
      send(ta.value);
    };
    bx.append(h, log, c, f);
    box.append(bx);
    document.body.insertBefore(box, $("card"));
    const b = bubble();
    b.append(
      el(
        "p",
        "",
        "어서 와요, 냐옹. 저는 이 가게 고양이 반이예요. 오늘 어떤 날인지, 뭐랑 드실지, 어떤 맛을 좋아하는지 편하게 말해 주세요. 실제 와인 2,000병 중에서 골라 드릴게요.",
      ),
    );
    form(1);
    log.append(el("div", "mb"));
    const n = log.lastChild;
    n.append(
      el(
        "p",
        "nt2",
        "맛과 가격은 이 게임이 추정한 값이에요. 국내에서 파는지는 병을 누른 뒤 ‘실제 라벨과 정보 찾아보기’로 확인해 주세요.",
      ),
    );
    log.scrollTop = 0;
  }
  window.BAN = {
    CAT,
    BOOK,
    svg,
    init(a) {
      A = a;
      el = a.el;
      MN = B.menu(a.W);
      B.learn(a.W);
      if (self.claude?.use)
        self.claude
          .use("sample")
          .then((s) => {
            ai = s;
            if (built) {
              head();
              cond();
            }
          })
          .catch(() => {});
    },
    open(q) {
      if (!built) build();
      box.hidden = false;
      head();
      cond();
      if (q) send(q);
      else log.scrollTop = built === 1 ? log.scrollHeight : log.scrollTop;
      if (matchMedia("(hover:hover)").matches) ta.focus({ preventScroll: true });
    },
    close() {
      $("aClose")?.click();
    },
    get isOpen() {
      return built && !box.hidden;
    },
  };
}
