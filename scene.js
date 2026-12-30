/* 가게 그림. 진열장에는 실제로 가진 와인이 꽂히고, 산 물건에 따라 모습이 바뀐다. 높이를 1000으로 놓고 화면 비율에 맞춰 그린다. */
(function () {
  const INK = "#15131c",
    TAU = 6.2832;
  const EQ0 = { shelf: "oak", counter: "wood", view: "alley", light: "warm", cat: "none", props: [], loc: 0 };
  function rnd(seed) {
    let a = seed;
    return () => {
      a = (a * 16807) % 2147483647;
      return a / 2147483647;
    };
  }
  /* 진열장: 뒤판 그러데이션 4색, 선반 2색, 틀 */
  const SHELF = {
    oak: { b: ["#f3c582", "#c58f58", "#7d5438", "#543726"], p: ["#e2b67c", "#a97745"], f: "#241d24" },
    walnut: { b: ["#c98f62", "#7d4a30", "#4a2a1f", "#2f1a15"], p: ["#8d5537", "#5d3322"], f: "#1a1214" },
    white: {
      b: ["#fffaf0", "#ece3d6", "#cfc3b4", "#a99d90"],
      p: ["#ffffff", "#d8d0c6"],
      f: "#f4efe8",
      line: "#8c8378",
    },
    green: { b: ["#d9d08c", "#5f8a62", "#2f5742", "#1c382d"], p: ["#e3b85c", "#a87a28"], f: "#16382d" },
    rose: { b: ["#ffe3dc", "#efae ab", "#c67c84", "#8e4f5e"], p: ["#fff1ea", "#e3b7ac"], f: "#7d3f50" },
  };
  SHELF.rose.b[1] = "#efaeab";
  const TOP = {
    wood: { t: ["#d9ab74", "#b98650"], e: "#8d5f36", f: ["#2c2530", "#14111a"] },
    marble: { t: ["#ffffff", "#dfe1e8"], e: "#b9bdc9", f: ["#37405a", "#171b2b"] },
    terrazzo: { t: ["#f6ece2", "#e3d5c8"], e: "#c9907c", f: ["#7a3f46", "#2e161d"] },
    tile: { t: ["#e9f1e4", "#c9dcc8"], e: "#2f6b55", f: ["#1f5a48", "#0e2a23"] },
    black: { t: ["#3b3a45", "#22212a"], e: "#d8ab4e", f: ["#1a1922", "#0b0a10"] },
  };
  const LIGHT = {
    warm: { led: "255,216,153", bar: "#fff0cf" },
    candle: { led: "255,176,96", bar: "#ffe2b4", tint: ["multiply", "rgba(255,222,188,1)"] },
    moon: { led: "190,215,255", bar: "#eaf4ff", tint: ["multiply", "rgba(205,222,255,1)"] },
    neon: {
      led: "255,150,225",
      bar: "#ffd9f6",
      tint: ["multiply", "rgba(240,205,255,1)"],
      glow: "rgba(255,70,190,.1)",
    },
  };
  function layout(W, loc = 0) {
    const tall = W < 800;
    if (tall) {
      const g = W * 0.33,
        L = {
          tall,
          cy: 600,
          row: 150,
          bh: 122,
          step: 40,
          y0: 70,
          rows: 4,
          win: [g, -10, W - g * 2, 640],
          units: [
            [-14, g + 4],
            [W - g - 10, g + 24],
          ],
        };
      if (loc) {
        L.y0 = 120;
        L.rows = 3;
        L.row = 158;
      }
      return L;
    }
    const ww =
        loc === 1 ? Math.min(640, W * 0.36) : loc === 2 ? Math.min(560, W * 0.33) : Math.min(430, W * 0.25),
      side = (W - ww) / 2,
      L = {
        tall,
        cy: 635,
        win: [side, -10, ww, 700],
        row: 158,
        bh: 128,
        step: 46,
        y0: 56,
        rows: 4,
        units: [
          [26, side - 44],
          [side + ww + 18, side - 44],
        ],
      };
    if (loc === 1) {
      L.y0 = 162;
      L.rows = 3;
      L.win = [side, 64, ww, 640];
    }
    if (loc === 2) {
      L.y0 = 150;
      L.rows = 3;
    }
    return L;
  }
  function rr(x, a, b, w, h, r) {
    x.beginPath();
    x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h);
  }
  const lg = (x, a, b, c, d, s) => {
      const g = x.createLinearGradient(a, b, c, d);
      s.forEach((v, i) =>
        g.addColorStop(Array.isArray(v) ? v[0] : i / (s.length - 1), Array.isArray(v) ? v[1] : v),
      );
      return g;
    },
    rg = (x, a, b, r, s, r0 = 0) => {
      const g = x.createRadialGradient(a, b, r0, a, b, r);
      s.forEach((v, i) =>
        g.addColorStop(Array.isArray(v) ? v[0] : i / (s.length - 1), Array.isArray(v) ? v[1] : v),
      );
      return g;
    };
  const disc = (x, a, b, r, c) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(a, b, r, 0, TAU);
      x.fill();
    },
    oval = (x, a, b, p, q, c) => {
      x.fillStyle = c;
      x.beginPath();
      x.ellipse(a, b, p, q, 0, 0, TAU);
      x.fill();
    };
  const ink = (x, w = 3, c = INK) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.stroke();
  };

  /* ── 창밖 ── */
  function street(x, [l, t, w, h]) {
    const r = rnd(77);
    x.save();
    x.beginPath();
    x.rect(l, t, w, h);
    x.clip();
    let g = x.createLinearGradient(0, t, 0, t + h);
    g.addColorStop(0, "#17234a");
    g.addColorStop(0.5, "#2b3a6e");
    g.addColorStop(0.72, "#1c2748");
    g.addColorStop(1, "#10172e");
    x.fillStyle = g;
    x.fillRect(l, t, w, h);
    const vx = l + w * 0.52,
      hz = t + h * 0.62;
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const f = 1 - i * 0.24,
          ex = vx + s * w * 0.62 * f,
          ix = vx + s * w * 0.62 * (f - 0.24),
          top = t + h * (0.06 + i * 0.12);
        x.fillStyle = ["#1a2550", "#223061", "#2a3a70", "#354683"][i];
        x.beginPath();
        x.moveTo(ex, top - h * 0.05);
        x.lineTo(ix, top);
        x.lineTo(ix, hz + 4);
        x.lineTo(ex, hz + h * 0.16 * f);
        x.fill();
        for (let k = 0; k < 5; k++) {
          if (r() < 0.25) continue;
          x.fillStyle = r() < 0.7 ? "rgba(255,205,130,.75)" : "rgba(150,200,255,.5)";
          const ux = ix + (ex - ix) * (0.2 + 0.6 * r()),
            uy = top + h * 0.08 + k * h * 0.085;
          if (uy < hz - 30) x.fillRect(ux, uy, w * 0.035 * f + 3, h * 0.028 * f + 4);
        }
      }
    const signs = [
      ["#ff5f97", 0.17, 0.36, 0.07, 0.17],
      ["#58d8ff", 0.3, 0.42, 0.045, 0.12],
      ["#ffc35a", 0.1, 0.57, 0.15, 0.05],
      ["#ff8b5f", 0.82, 0.38, 0.07, 0.16],
      ["#9d8bff", 0.7, 0.45, 0.045, 0.1],
      ["#ffd98a", 0.8, 0.575, 0.16, 0.045],
    ];
    for (const [c, a, b, sw, sh] of signs) {
      x.save();
      x.shadowColor = c;
      x.shadowBlur = 46;
      x.fillStyle = c;
      rr(x, l + w * a, t + h * b, w * sw, h * sh, 5);
      x.fill();
      x.fill();
      x.restore();
      x.fillStyle = "rgba(255,255,255,.5)";
      rr(x, l + w * (a + sw * 0.28), t + h * (b + sh * 0.16), w * sw * 0.44, h * sh * 0.68, 3);
      x.fill();
      const rg = x.createLinearGradient(0, hz, 0, t + h);
      rg.addColorStop(0, c + "66");
      rg.addColorStop(1, c + "00");
      x.fillStyle = rg;
      x.fillRect(l + w * (a - 0.01), hz + 14, w * (sw + 0.02), h * 0.34);
    }
    const lx = vx + w * 0.16,
      ly = t + h * 0.3;
    x.strokeStyle = "#0d1328";
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(lx, hz + 10);
    x.lineTo(lx, ly);
    x.quadraticCurveTo(lx, ly - 20, lx - 34, ly - 18);
    x.stroke();
    g = x.createRadialGradient(lx - 36, ly - 8, 2, lx - 36, ly - 8, 120);
    g.addColorStop(0, "rgba(255,225,160,.95)");
    g.addColorStop(0.12, "rgba(255,205,125,.5)");
    g.addColorStop(1, "rgba(255,190,110,0)");
    x.fillStyle = g;
    x.fillRect(lx - 170, ly - 140, 280, 280);
    for (let i = 0; i < 34; i++) {
      x.fillStyle = `rgba(190,215,255,${0.05 + r() * 0.11})`;
      const yy = hz + 20 + r() * (h * 0.33);
      x.fillRect(l + r() * w, yy, 20 + r() * 70, 2 + r() * 2);
    }
    x.restore();
  }
  const clipWin = (x, [l, t, w, h], f) => {
    x.save();
    x.beginPath();
    x.rect(l, t, w, h);
    x.clip();
    f(l, t, w, h);
    x.restore();
  };
  function snow(x, win) {
    street(x, win);
    clipWin(x, win, (l, t, w, h) => {
      const r = rnd(31),
        hz = t + h * 0.62,
        vx = l + w * 0.52;
      x.fillStyle = "rgba(150,185,240,.16)";
      x.fillRect(l, t, w, h);
      x.fillStyle = lg(x, 0, hz - 6, 0, t + h, ["#b9cbea", "#e8f0fd", "#9fb4da"]);
      x.beginPath();
      x.moveTo(l, hz + h * 0.14);
      x.quadraticCurveTo(vx, hz - 8, l + w, hz + h * 0.15);
      x.lineTo(l + w, t + h);
      x.lineTo(l, t + h);
      x.fill();
      x.fillStyle = "rgba(110,135,190,.35)";
      for (let i = 0; i < 9; i++) {
        const k = i / 9,
          y = hz + 30 + k * k * h * 0.34;
        oval(x, vx - 12 - k * 30, y, 3 + k * 6, 2 + k * 3, "rgba(96,120,176,.45)");
        oval(x, vx + 8 + k * 22, y + 7, 3 + k * 6, 2 + k * 3, "rgba(96,120,176,.45)");
      }
      /* 눈사람 */ const sx = l + w * 0.8,
        sy = t + h * 0.79,
        s = w / 430;
      for (const [dy, R] of [
        [0, 38],
        [-50, 27],
      ]) {
        disc(x, sx, sy + dy * s, R * s, "#f7faff");
        ink(x, 2.5 * s, "#6c7fae");
      }
      x.fillStyle = "#d72f52";
      rr(x, sx - 25 * s, sy - 32 * s, 50 * s, 11 * s, 5);
      x.fill();
      x.fillRect(sx + 8 * s, sy - 28 * s, 11 * s, 28 * s);
      disc(x, sx - 9 * s, sy - 56 * s, 3 * s, INK);
      disc(x, sx + 9 * s, sy - 56 * s, 3 * s, INK);
      x.fillStyle = "#ff9d42";
      x.beginPath();
      x.moveTo(sx, sy - 51 * s);
      x.lineTo(sx + 18 * s, sy - 47 * s);
      x.lineTo(sx, sy - 44 * s);
      x.fill();
      for (let i = 0; i < 46; i++)
        disc(x, l + r() * w, t + r() * h * 0.8, 1.5 + r() * 3, "rgba(255,255,255,.75)");
    });
  }
  function sakura(x, win) {
    clipWin(x, win, (l, t, w, h) => {
      const r = rnd(12),
        hz = t + h * 0.62;
      x.fillStyle = lg(x, 0, t, 0, t + h, [
        [0, "#1b1c4d"],
        [0.4, "#4a3a7d"],
        [0.62, "#b0699c"],
        [0.63, "#3a2c55"],
        [1, "#1d1836"],
      ]);
      x.fillRect(l, t, w, h);
      disc(x, l + w * 0.52, t + h * 0.2, w * 0.1, "#fff3dc");
      x.fillStyle = rg(x, l + w * 0.52, t + h * 0.2, w * 0.42, [
        "rgba(255,236,200,.45)",
        "rgba(255,236,200,0)",
      ]);
      x.fillRect(l, t, w, h);
      x.fillStyle = "#3b3068";
      x.beginPath();
      x.moveTo(l, hz);
      for (let i = 0; i <= 10; i++)
        x.lineTo(l + (w * i) / 10, hz - h * (0.03 + 0.05 * Math.sin(i * 1.7 + 1) ** 2));
      x.lineTo(l + w, hz + 5);
      x.lineTo(l, hz + 5);
      x.fill();
      x.fillStyle = lg(x, 0, hz, 0, t + h, ["#d9a0b8", "#7d5583"]);
      x.beginPath();
      x.moveTo(l + w * 0.47, hz);
      x.lineTo(l + w * 0.57, hz);
      x.lineTo(l + w * 1.02, t + h);
      x.lineTo(l - w * 0.02, t + h);
      x.fill();
      for (let i = 0; i < 70; i++) {
        const k = r();
        oval(
          x,
          l + w * (0.5 + (r() - 0.5) * (0.2 + k)),
          hz + k * h * 0.38,
          2 + k * 4,
          1 + k * 2,
          "rgba(255,214,228,.8)",
        );
      }
      for (const [a, s] of [
        [0.36, 0.4],
        [0.69, 0.4],
      ]) {
        const cx = l + w * a,
          y = hz + 4;
        x.strokeStyle = "#231a3c";
        x.lineWidth = w * 0.02 * s * 2;
        x.beginPath();
        x.moveTo(cx, y);
        x.lineTo(cx, y - h * 0.12);
        x.stroke();
        for (let i = 0; i < 30; i++)
          disc(
            x,
            cx + (r() - 0.5) * w * 0.2,
            y - h * 0.13 + (r() - 0.5) * h * 0.09,
            w * (0.018 + r() * 0.02),
            ["#e895b8", "#f6b9d0", "#ffd9e6"][i % 3],
          );
      }
      for (const s of [-1, 1]) {
        const cx = l + w * (s < 0 ? 0.02 : 0.98),
          y = t + h * 0.82;
        x.lineCap = "round";
        x.strokeStyle = "#1f1733";
        x.lineWidth = w * 0.07;
        x.beginPath();
        x.moveTo(cx, y);
        x.bezierCurveTo(
          cx - s * w * 0.06,
          y - h * 0.2,
          cx + s * w * 0.03,
          y - h * 0.34,
          cx - s * w * 0.1,
          y - h * 0.5,
        );
        x.stroke();
        x.lineWidth = w * 0.032;
        x.beginPath();
        x.moveTo(cx - s * w * 0.02, y - h * 0.32);
        x.quadraticCurveTo(cx - s * w * 0.16, y - h * 0.4, cx - s * w * 0.28, y - h * 0.53);
        x.stroke();
        for (let i = 0; i < 150; i++) {
          const a = r() * TAU,
            q = Math.sqrt(r());
          disc(
            x,
            cx - s * w * 0.12 + Math.cos(a) * q * w * 0.34,
            y - h * 0.6 + Math.sin(a) * q * h * 0.17,
            w * (0.016 + r() * 0.034),
            ["#c96f9b", "#ec9dbd", "#ffc6da", "#ffe6ee"][Math.min(3, Math.floor(i / 40))],
          );
        }
      }
      const lx = l + w * 0.27,
        ly = t + h * 0.52;
      x.lineCap = "butt";
      x.strokeStyle = "#1a1430";
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(lx, t + h * 0.76);
      x.lineTo(lx, ly);
      x.stroke();
      x.fillStyle = rg(x, lx, ly - 8, 95, [
        "rgba(255,226,165,.95)",
        [0.14, "rgba(255,205,130,.45)"],
        "rgba(255,190,120,0)",
      ]);
      x.fillRect(lx - 95, ly - 103, 190, 190);
      disc(x, lx, ly - 8, 10, "#fff4d4");
    });
  }
  function river(x, win) {
    clipWin(x, win, (l, t, w, h) => {
      const r = rnd(8),
        hz = t + h * 0.55;
      x.fillStyle = lg(x, 0, t, 0, hz, ["#0c1438", "#1f2f6b", "#6a5590"]);
      x.fillRect(l, t, w, h);
      for (let i = 0; i < 34; i++)
        disc(x, l + r() * w, t + r() * h * 0.32, 0.8 + r() * 1.5, "rgba(255,255,255,.8)");
      const C = ["#ffd98a", "#ffc35a", "#9fd0ff", "#ff9dbd"],
        B = [];
      for (let k = 0; k < 2; k++)
        for (let a = 0; a < 1;) {
          const bw = 0.045 + r() * 0.06,
            bh = (k ? 0.07 : 0.14) + r() * (k ? 0.13 : 0.17);
          B.push([a, bw, bh, k]);
          a += bw + (k ? 0.004 : 0.015);
        }
      for (const [a, bw, bh, k] of B) {
        const X = l + w * a,
          Y = hz - h * bh;
        x.fillStyle = k ? "#121a3e" : "#24306a";
        x.fillRect(X, Y, w * bw, h * bh);
        for (let yy = Y + 8; yy < hz - 8; yy += 11)
          for (let xx = X + 4; xx < X + w * bw - 5; xx += 8)
            if (r() < (k ? 0.42 : 0.3)) {
              x.fillStyle = C[Math.floor(r() * r() * 4)];
              x.globalAlpha = k ? 0.95 : 0.55;
              x.fillRect(xx, yy, 3.4, 4.6);
            }
        x.globalAlpha = 1;
      }
      /* 남산 위의 타워 */ const tx = l + w * 0.76;
      x.fillStyle = "#1b2556";
      x.beginPath();
      x.ellipse(tx, hz, w * 0.25, h * 0.15, 0, Math.PI, 0);
      x.fill();
      x.fillStyle = "#d8def3";
      x.fillRect(tx - 2.5, hz - h * 0.3, 5, h * 0.16);
      x.fillStyle = "#7fe3ff";
      rr(x, tx - 10, hz - h * 0.225, 20, 11, 4);
      x.fill();
      x.fillStyle = rg(x, tx, hz - h * 0.22, 44, ["rgba(127,227,255,.7)", "rgba(127,227,255,0)"]);
      x.fillRect(tx - 44, hz - h * 0.22 - 44, 88, 88);
      x.fillStyle = lg(x, 0, hz, 0, t + h, ["#2a3677", "#141d4a", "#0a1130"]);
      x.fillRect(l, hz, w, h);
      for (let i = 0; i < 60; i++) {
        const X = l + r() * w,
          c = C[Math.floor(r() * 4)];
        x.fillStyle = lg(x, 0, hz, 0, hz + h * 0.26, [c + "99", c + "00"]);
        x.fillRect(X, hz, 2 + r() * 5, h * (0.08 + r() * 0.2));
      }
      for (let i = 0; i < 60; i++) {
        x.fillStyle = "rgba(170,195,255,.13)";
        x.fillRect(l + r() * w, hz + 6 + r() * h * 0.4, 16 + r() * 60, 1.8);
      }
      /* 다리 */ const by = hz + h * 0.075;
      x.fillStyle = "#0c1130";
      for (let i = 0; i < 5; i++) x.fillRect(l + w * (0.08 + i * 0.21), by, w * 0.026, h * 0.075);
      x.fillStyle = "#38437f";
      x.fillRect(l, by - 9, w, 13);
      x.strokeStyle = "#5a68b0";
      x.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        x.beginPath();
        x.arc(l + w * (0.093 + i * 0.21 + 0.105), by - 7, w * 0.105, Math.PI, 0);
        x.stroke();
      }
      for (let i = 0; i < 26; i++) {
        const X = l + (w * (i + 0.5)) / 26;
        x.fillStyle = rg(x, X, by - 11, 11, ["rgba(255,225,150,1)", "rgba(255,205,120,0)"]);
        x.fillRect(X - 11, by - 22, 22, 22);
      }
      for (let i = 0; i < 9; i++) {
        x.fillStyle = i % 2 ? "#ff6b6b" : "#fff5d6";
        x.fillRect(l + w * r(), by - 4, 8, 3);
      }
    });
  }
  function star(x, win) {
    clipWin(x, win, (l, t, w, h) => {
      const r = rnd(5),
        hz = t + h * 0.6;
      x.fillStyle = lg(x, 0, t, 0, hz, ["#070b26", "#14245c", "#2f5a8f", "#6fa3a8"]);
      x.fillRect(l, t, w, h);
      x.save();
      x.translate(l + w * 0.5, t + h * 0.24);
      x.rotate(-0.62);
      for (let i = 0; i < 9; i++) {
        x.fillStyle = rg(x, (i - 4) * w * 0.15, Math.sin(i) * 12, w * 0.2, [
          "rgba(190,180,255,.2)",
          "rgba(150,160,255,0)",
        ]);
        x.fillRect(-w, -h * 0.4, w * 2, h * 0.8);
      }
      for (let i = 0; i < 150; i++)
        disc(
          x,
          (r() - 0.5) * w * 1.7,
          (r() + r() + r() - 1.5) * h * 0.11,
          0.6 + r() * 1.3,
          "rgba(255,255,255,.85)",
        );
      x.restore();
      for (let i = 0; i < 110; i++)
        disc(
          x,
          l + r() * w,
          t + r() * h * 0.56,
          0.6 + r() * r() * 2.6,
          `rgba(255,${(240 + r() * 15) | 0},${(215 + r() * 40) | 0},${0.5 + r() * 0.5})`,
        );
      x.strokeStyle = lg(x, l + w * 0.62, t + h * 0.1, l + w * 0.84, t + h * 0.2, [
        "rgba(255,255,255,0)",
        "rgba(255,255,255,.95)",
      ]);
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(l + w * 0.62, t + h * 0.1);
      x.lineTo(l + w * 0.84, t + h * 0.2);
      x.stroke();
      x.save();
      disc(x, l + w * 0.22, t + h * 0.17, w * 0.075, "#fff2c4");
      x.restore();
      disc(x, l + w * 0.255, t + h * 0.155, w * 0.066, "#142153");
      for (const [y, c, f] of [
        [0.02, "#22406b", 2.1],
        [0.07, "#18304f", 3.3],
        [0.13, "#0f2136", 1.6],
      ]) {
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(l, t + h);
        for (let i = 0; i <= 30; i++)
          x.lineTo(l + (w * i) / 30, hz + h * y - h * 0.055 * (1 + Math.sin(i * 0.21 * f + f)));
        x.lineTo(l + w, t + h);
        x.fill();
      }
      /* 포도밭 줄 */ x.strokeStyle = "#2f6250";
      x.lineWidth = 7;
      x.lineCap = "round";
      x.setLineDash([2, 13]);
      for (let i = 0; i < 9; i++) {
        x.beginPath();
        x.moveTo(l + w * (0.46 + i * 0.012), hz + h * 0.12);
        x.quadraticCurveTo(l + w * (0.3 + i * 0.06), hz + h * 0.2, l + w * (-0.1 + i * 0.15), t + h);
        x.stroke();
      }
      x.setLineDash([]);
      x.lineCap = "butt";
      const a = l + w * 0.72,
        b = hz + h * 0.105,
        s = w / 430;
      x.fillStyle = "#2a2136";
      x.fillRect(a, b - 30 * s, 52 * s, 34 * s);
      x.fillStyle = "#7b3242";
      x.beginPath();
      x.moveTo(a - 8 * s, b - 28 * s);
      x.lineTo(a + 26 * s, b - 54 * s);
      x.lineTo(a + 60 * s, b - 28 * s);
      x.fill();
      x.fillStyle = rg(x, a + 18 * s, b - 14 * s, 70 * s, ["rgba(255,205,120,.75)", "rgba(255,190,110,0)"]);
      x.fillRect(a - 52 * s, b - 84 * s, 140 * s, 140 * s);
      x.fillStyle = "#ffdc8e";
      x.fillRect(a + 11 * s, b - 22 * s, 14 * s, 14 * s);
      x.fillRect(a + 32 * s, b - 22 * s, 11 * s, 24 * s);
    });
  }
  const VIEW = { alley: street, snow, sakura, river, star };

  /* ── 벽과 방 ── */
  function brick(x, W, h, c, seed) {
    const r = rnd(seed);
    x.fillStyle = c[0];
    x.fillRect(0, 0, W, h);
    for (let j = 0, y = 0; y < h; j++, y += 27)
      for (let a = -(j % 2) * 34; a < W; a += 68) {
        x.globalAlpha = 0.55 + r() * 0.45;
        x.fillStyle = c[1 + Math.floor(r() * (c.length - 1))];
        rr(x, a + 2, y + 2, 64, 23, 3);
        x.fill();
      }
    x.globalAlpha = 1;
  }
  function stone(x, W, h) {
    const r = rnd(63);
    x.fillStyle = "#262029";
    x.fillRect(0, 0, W, h);
    for (let y = 0, j = 0; y < h; j++) {
      const rh = 44 + r() * 20;
      for (let a = -r() * 60; a < W;) {
        const w = 58 + r() * 74;
        x.fillStyle = ["#5a4c50", "#6b5a5b", "#4c4148", "#75645f", "#5f5257"][Math.floor(r() * 5)];
        rr(x, a + 3, y + 3, w - 6, rh - 6, 11);
        x.fill();
        x.fillStyle = "rgba(255,225,190,.07)";
        rr(x, a + 6, y + 5, w - 14, 8, 4);
        x.fill();
        a += w;
      }
      y += rh;
    }
  }
  function sconce(x, cx, cy, s, led) {
    x.fillStyle = rg(x, cx, cy - 8 * s, 210 * s, [
      `rgba(${led},.62)`,
      [0.3, `rgba(${led},.2)`],
      `rgba(${led},0)`,
    ]);
    x.fillRect(cx - 210 * s, cy - 218 * s, 420 * s, 420 * s);
    x.fillStyle = "#c99a45";
    rr(x, cx - 6 * s, cy + 16 * s, 12 * s, 26 * s, 4);
    x.fill();
    ink(x, 2.5);
    x.fillStyle = "#fff1cd";
    x.beginPath();
    x.moveTo(cx - 15 * s, cy - 26 * s);
    x.lineTo(cx + 15 * s, cy - 26 * s);
    x.lineTo(cx + 23 * s, cy + 18 * s);
    x.lineTo(cx - 23 * s, cy + 18 * s);
    x.closePath();
    x.fill();
    ink(x, 2.5);
  }
  function curtain(x, a, w, h, dir) {
    const n = 5;
    x.save();
    x.beginPath();
    x.moveTo(a, 40);
    x.lineTo(a + dir * w, 40);
    x.bezierCurveTo(a + dir * w * 0.95, h * 0.3, a + dir * w * 0.55, h * 0.46, a + dir * w * 0.3, h * 0.56);
    x.bezierCurveTo(a + dir * w * 0.42, h * 0.7, a + dir * w * 0.55, h * 0.86, a + dir * w * 0.55, h);
    x.lineTo(a, h);
    x.closePath();
    x.fillStyle = lg(x, a, 0, a + dir * w, 0, ["#6d1730", "#b32a4b", "#7d1b38", "#c23656", "#8a1f3d"]);
    x.fill();
    ink(x, 3);
    x.clip();
    x.strokeStyle = "rgba(45,5,20,.4)";
    x.lineWidth = 5;
    for (let i = 1; i < n; i++) {
      x.beginPath();
      x.moveTo(a + (dir * w * i) / n, 40);
      x.bezierCurveTo(
        a + (dir * w * i) / n,
        h * 0.3,
        a + ((dir * w * i) / n) * 0.55,
        h * 0.45,
        a + ((dir * w * i) / n) * 0.32,
        h * 0.56,
      );
      x.bezierCurveTo(
        a + ((dir * w * i) / n) * 0.42,
        h * 0.7,
        a + ((dir * w * i) / n) * 0.55,
        h * 0.85,
        a + ((dir * w * i) / n) * 0.55,
        h,
      );
      x.stroke();
    }
    x.restore();
    x.fillStyle = "#e1b152";
    rr(x, Math.min(a, a + dir * w * 0.36), h * 0.545, w * 0.36, 15, 6);
    x.fill();
    ink(x, 2.5);
  }
  function barrel(x, cx, cy, R) {
    disc(x, cx + 4, cy + 7, R, "rgba(8,4,8,.45)");
    disc(x, cx, cy, R, "#4b4a55");
    ink(x, 3);
    disc(x, cx, cy, R * 0.9, "#a06a3e");
    ink(x, 2);
    x.save();
    x.beginPath();
    x.arc(cx, cy, R * 0.88, 0, TAU);
    x.clip();
    for (let i = -3; i <= 3; i++) {
      x.fillStyle = i % 2 ? "rgba(60,28,14,.18)" : "rgba(255,215,160,.1)";
      x.fillRect(cx + i * R * 0.26 - R * 0.13, cy - R, R * 0.26, R * 2);
      x.fillStyle = "rgba(45,20,10,.6)";
      x.fillRect(cx + i * R * 0.26 - R * 0.13, cy - R, 2, R * 2);
    }
    x.restore();
    x.fillStyle = "#7d4d2a";
    x.fillRect(cx - R * 0.86, cy - R * 0.11, R * 1.72, R * 0.22);
    x.strokeStyle = INK;
    x.lineWidth = 2;
    x.strokeRect(cx - R * 0.86, cy - R * 0.11, R * 1.72, R * 0.22);
    disc(x, cx, cy + R * 0.55, R * 0.085, "#2a1710");
  }
  function archRoom(x, [l, t, w, h], cy, led) {
    const cx = l + w / 2,
      r = w / 2,
      top = 70;
    x.save();
    x.beginPath();
    x.moveTo(l, cy + 80);
    x.lineTo(l, top + r);
    x.arc(cx, top + r, r, Math.PI, 0);
    x.lineTo(l + w, cy + 80);
    x.closePath();
    x.fillStyle = rg(x, cx, cy - 140, w, ["#8a5636", "#4b2c25", "#1c1218"]);
    x.fill();
    x.clip();
    for (let i = 0; i < 4; i++) {
      x.strokeStyle = "rgba(20,10,12,.5)";
      x.lineWidth = 5;
      const q = r * (0.86 - i * 0.15);
      x.beginPath();
      x.arc(cx, top + r + i * 22, q, Math.PI, 0);
      x.lineTo(cx + q, cy);
      x.moveTo(cx - q, top + r + i * 22);
      x.lineTo(cx - q, cy);
      x.stroke();
    }
    const R = w * 0.155;
    for (const [a, b] of [
      [-1.02, -1],
      [0, -1],
      [1.02, -1],
      [-0.51, -2.75],
      [0.51, -2.75],
    ])
      barrel(x, cx + a * R * 2, cy + 18 + b * R, R);
    const y = top + r * 0.62;
    x.strokeStyle = INK;
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(cx, top - 10);
    x.lineTo(cx, y - 34);
    x.stroke();
    x.fillStyle = rg(x, cx, y, w * 0.75, [`rgba(${led},.8)`, [0.2, `rgba(${led},.32)`], `rgba(${led},0)`]);
    x.fillRect(l, t, w, h + 100);
    x.fillStyle = "rgba(255,240,205,.95)";
    rr(x, cx - 19, y - 28, 38, 54, 7);
    x.fill();
    ink(x, 4);
    x.beginPath();
    x.moveTo(cx, y - 28);
    x.lineTo(cx, y + 26);
    x.stroke();
    x.fillStyle = "#2b2430";
    x.beginPath();
    x.moveTo(cx - 26, y - 26);
    x.lineTo(cx, y - 50);
    x.lineTo(cx + 26, y - 26);
    x.closePath();
    x.fill();
    ink(x, 3);
    x.restore();
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI + (Math.PI * i) / 16;
      x.save();
      x.translate(cx + Math.cos(a) * (r + 15), top + r + Math.sin(a) * (r + 15));
      x.rotate(a + Math.PI / 2);
      x.fillStyle = i === 8 ? "#b79b80" : i % 2 ? "#8b7568" : "#9c8574";
      rr(x, -r * 0.1, -17, r * 0.2, 36, 5);
      x.fill();
      ink(x, 3);
      x.restore();
    }
    for (const s of [-1, 1])
      for (let yy = top + r + 20; yy < cy; yy += 62) {
        x.fillStyle = ((yy / 62) | 0) % 2 ? "#8b7568" : "#9c8574";
        rr(x, cx + s * (r + 15) - 18, yy, 36, 58, 5);
        x.fill();
        ink(x, 3);
      }
  }

  /* ── 진열장 ── */
  function unit(x, L, ux, uw, list, seed, eq) {
    const s = SHELF[eq.shelf] || SHELF.oak,
      li = LIGHT[eq.light] || LIGHT.warm,
      r = rnd(seed),
      n = Math.max(1, Math.floor((uw - 18) / L.step)),
      rows = [];
    let y = L.y0;
    const loc = eq.loc,
      edge = s.line || INK;
    if (loc === 2) {
      const R = uw / 2 + 10;
      x.fillStyle = s.f;
      x.beginPath();
      x.moveTo(ux - 10, 1000);
      x.lineTo(ux - 10, L.y0);
      x.bezierCurveTo(ux - 10, L.y0 - R * 0.42, ux + uw + 10, L.y0 - R * 0.42, ux + uw + 10, L.y0);
      x.lineTo(ux + uw + 10, 1000);
      x.fill();
      ink(x, 3);
    } else {
      rr(x, ux - 9, y - (loc ? 26 : 46), uw + 18, 1100, 7);
      x.fillStyle = s.f;
      x.fill();
      ink(x, 3, edge);
    }
    for (let k = 0; k <= L.rows; k++, y += L.row) {
      const h = L.row - 14;
      x.fillStyle = lg(x, 0, y, 0, y + h, [
        [0, s.b[0]],
        [0.18, s.b[1]],
        [0.62, s.b[2]],
        [1, s.b[3]],
      ]);
      x.fillRect(ux, y, uw, h);
      for (let i = 1; i < uw / 150; i++) {
        x.fillStyle = "rgba(30,16,18,.14)";
        x.fillRect(ux + i * 150, y, 2, h);
      }
      x.fillStyle = lg(x, 0, y, 0, y + h * 0.75, [`rgba(${li.led},.55)`, `rgba(${li.led},0)`]);
      x.fillRect(ux, y, uw, h * 0.75);
      x.save();
      x.shadowColor = `rgb(${li.led})`;
      x.shadowBlur = 26;
      x.fillStyle = li.bar;
      x.fillRect(ux + 8, y + 2, uw - 16, 4);
      x.restore();
      const sl = [];
      for (let i = 0; i < n; i++) sl.push(list.shift());
      rows.push([y, h, sl]);
    }
    for (const [y0, h, sl] of rows) {
      const by = y0 + h,
        x0 = ux + (uw - n * L.step) / 2;
      sl.forEach((b, i) => {
        const cx = x0 + (i + 0.5) * L.step;
        if (!b) {
          if (r() < 0.2 && i < n - 1) {
            x.fillStyle = "#a87a4c";
            rr(x, cx - 16, by - 34, 34, 34, 3);
            x.fill();
            ink(x, 2);
            x.fillStyle = "rgba(30,16,14,.3)";
            x.fillRect(cx - 16, by - 22, 34, 2);
            x.fillRect(cx - 16, by - 11, 34, 2);
          }
          return;
        }
        const w = (L.bh * b.sw) / b.sh;
        oval(x, cx + 4, by - 1, w * 0.55, 6, "rgba(22,12,16,.38)");
        x.drawImage(b.img, b.sx, b.sy, b.sw, b.sh, cx - w / 2, by - L.bh, w, L.bh);
      });
      x.fillStyle = lg(x, 0, by, 0, by + 14, s.p);
      x.fillRect(ux - 4, by, uw + 8, 14);
      x.strokeStyle = edge;
      x.lineWidth = 2.5;
      x.strokeRect(ux - 4, by, uw + 8, 14);
      sl.forEach((b, i) => {
        if (!b || (i && sl[i - 1] && sl[i - 1].id === b.id)) return;
        const cx = x0 + (i + 0.5) * L.step;
        x.fillStyle = "#fdfaf3";
        x.fillRect(cx - 13, by + 2, 26, 10);
        x.fillStyle = "#d72f52";
        x.fillRect(cx - 9, by + 6, b.price * 3 + 3, 2.5);
      });
    }
    if (eq.shelf === "green" && !L.tall) {
      x.strokeStyle = "#e3b85c";
      x.lineWidth = 3;
      x.strokeRect(ux - 3, L.y0 - (loc === 2 ? 0 : 8), uw + 6, 1000);
    }
  }

  /* ── 소품 ── */
  function plant(x, cx, by, s) {
    x.save();
    x.translate(cx, by);
    x.scale(s, s);
    const leaf = (a, b, ang, z, c) => {
      x.save();
      x.translate(a, b);
      x.rotate(ang);
      x.scale(z, z);
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0, 8);
      x.bezierCurveTo(-52, 2, -58, -58, -26, -84);
      x.bezierCurveTo(-12, -94, -4, -90, 0, -82);
      x.bezierCurveTo(4, -90, 12, -94, 26, -84);
      x.bezierCurveTo(58, -58, 52, 2, 0, 8);
      x.fill();
      ink(x, 3);
      x.strokeStyle = "rgba(214,240,190,.6)";
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(0, 4);
      x.lineTo(0, -76);
      for (const k of [-1, 1])
        for (let i = 0; i < 3; i++) {
          x.moveTo(0, -14 - i * 20);
          x.lineTo(k * (34 - i * 3), -32 - i * 17);
        }
      x.stroke();
      x.fillStyle = "rgba(20,14,26,.75)";
      for (const k of [-1, 1])
        for (let i = 0; i < 2; i++) {
          x.beginPath();
          x.ellipse(k * (45 - i * 3), -25 - i * 23, 13, 3.6, k * -0.55, 0, TAU);
          x.fill();
        }
      x.restore();
    };
    x.strokeStyle = "#3f6b45";
    x.lineWidth = 7;
    for (const [a, b] of [
      [-70, -215],
      [62, -250],
      [-8, -318],
      [88, -165],
      [-92, -140],
      [14, -205],
    ]) {
      x.beginPath();
      x.moveTo(a * 0.08, -78);
      x.quadraticCurveTo(a * 0.25, b * 0.7, a, b + 14);
      x.stroke();
    }
    leaf(-92, -128, -1.05, 0.82, "#3c7d55");
    leaf(88, -152, 0.95, 0.88, "#458a5b");
    leaf(-70, -202, -0.55, 1.02, "#4c9866");
    leaf(62, -238, 0.42, 1.1, "#57a670");
    leaf(-8, -306, -0.06, 1.12, "#66b57c");
    leaf(14, -190, 0.1, 0.86, "#3f8a5c");
    x.fillStyle = "#f1ece4";
    x.beginPath();
    x.moveTo(-52, -88);
    x.lineTo(52, -88);
    x.lineTo(42, 0);
    x.lineTo(-42, 0);
    x.closePath();
    x.fill();
    ink(x, 3.5);
    x.fillStyle = "rgba(120,110,130,.22)";
    x.beginPath();
    x.moveTo(18, -86);
    x.lineTo(50, -86);
    x.lineTo(41, -2);
    x.lineTo(14, -2);
    x.fill();
    x.fillStyle = "#d72f52";
    x.fillRect(-49, -62, 97, 7);
    x.restore();
  }
  function lp(x, cx, by, s) {
    x.save();
    x.translate(cx, by);
    x.scale(s, s);
    x.fillStyle = "#7a4a30";
    rr(x, -96, -150, 192, 152, 6);
    x.fill();
    ink(x, 3.5);
    x.fillStyle = "#4b2a20";
    rr(x, -84, -138, 168, 124, 4);
    x.fill();
    const C = ["#d72f52", "#ffd166", "#7fc8b2", "#5d6fd1", "#f4efe6", "#e98a4d", "#3b3547", "#c98ad0"];
    for (let i = 0; i < 21; i++) {
      x.fillStyle = C[(i * 5) % 8];
      const h = 100 + ((i * 37) % 11);
      x.fillRect(-80 + i * 7.7, -16 - h, 6.6, h);
      x.fillStyle = "rgba(0,0,0,.25)";
      x.fillRect(-80 + i * 7.7 + 5, -16 - h, 1.8, h);
    }
    x.fillStyle = "#a8663d";
    rr(x, -90, -188, 180, 38, 6);
    x.fill();
    ink(x, 3.5);
    disc(x, 64, -168, 7, "#ffd166");
    ink(x, 2);
    oval(x, -18, -190, 66, 17, "#1b1922");
    ink(x, 3);
    for (const q of [0.8, 0.62, 0.44]) {
      x.beginPath();
      x.ellipse(-18, -190, 66 * q, 17 * q, 0, 0, TAU);
      x.strokeStyle = "rgba(255,255,255,.18)";
      x.lineWidth = 1.5;
      x.stroke();
    }
    oval(x, -18, -190, 20, 5.5, "#d72f52");
    x.strokeStyle = "#e8ebf3";
    x.lineWidth = 5;
    x.lineCap = "round";
    x.beginPath();
    x.moveTo(68, -196);
    x.lineTo(62, -222);
    x.lineTo(20, -200);
    x.stroke();
    x.lineCap = "butt";
    x.fillStyle = "rgba(200,220,255,.16)";
    x.beginPath();
    x.moveTo(-88, -190);
    x.lineTo(-74, -286);
    x.lineTo(76, -286);
    x.lineTo(88, -190);
    x.closePath();
    x.fill();
    ink(x, 3, "rgba(210,225,255,.65)");
    x.fillStyle = "#ffe7a8";
    x.font = "700 34px sans-serif";
    x.save();
    x.shadowColor = "#ffc95e";
    x.shadowBlur = 14;
    x.fillText("♪", -62, -318);
    x.font = "700 26px sans-serif";
    x.fillText("♫", 20, -338);
    x.restore();
    x.restore();
  }
  function clock(x, cx, cy, r) {
    disc(x, cx + 4, cy + 6, r, "rgba(8,6,14,.4)");
    disc(x, cx, cy, r, "#c9973f");
    ink(x, 3);
    disc(x, cx, cy, r * 0.84, "#fff9ec");
    ink(x, 2);
    x.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      x.strokeStyle = INK;
      x.lineWidth = i % 3 ? r * 0.035 : r * 0.075;
      x.beginPath();
      x.moveTo(cx + Math.sin(a) * r * 0.72, cy - Math.cos(a) * r * 0.72);
      x.lineTo(cx + Math.sin(a) * r * 0.62, cy - Math.cos(a) * r * 0.62);
      x.stroke();
    }
    x.lineWidth = r * 0.1;
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx + Math.sin(0.262) * r * 0.4, cy - Math.cos(0.262) * r * 0.4);
    x.stroke();
    x.lineWidth = r * 0.065;
    x.strokeStyle = "#d72f52";
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx, cy + r * 0.6);
    x.stroke();
    x.lineCap = "butt";
    disc(x, cx, cy, r * 0.08, INK);
  }
  function globe(x, cx, by, s) {
    x.save();
    x.translate(cx, by);
    x.scale(s, s);
    oval(x, 5, 0, 48, 8, "rgba(8,6,12,.3)");
    x.fillStyle = "#7a3f2c";
    x.beginPath();
    x.moveTo(-36, -26);
    x.lineTo(36, -26);
    x.lineTo(44, 0);
    x.lineTo(-44, 0);
    x.closePath();
    x.fill();
    ink(x, 3);
    x.fillStyle = "#ffd166";
    x.fillRect(-16, -17, 32, 9);
    x.save();
    x.beginPath();
    x.arc(0, -66, 46, 0, TAU);
    x.clip();
    x.fillStyle = lg(x, 0, -112, 0, -20, ["#28407e", "#6f9ad6"]);
    x.fillRect(-50, -114, 100, 100);
    oval(x, 0, -26, 54, 17, "#fff");
    x.fillStyle = "#d72f52";
    x.beginPath();
    x.moveTo(-23, -56);
    x.lineTo(0, -78);
    x.lineTo(23, -56);
    x.fill();
    x.fillStyle = "#fff1d6";
    x.fillRect(-17, -57, 34, 25);
    x.fillStyle = "#ffc95e";
    x.fillRect(-11, -51, 9, 10);
    x.fillStyle = "#6d3b2c";
    x.fillRect(3, -51, 10, 19);
    x.fillStyle = "#fff";
    x.beginPath();
    x.moveTo(-25, -56);
    x.lineTo(0, -80);
    x.lineTo(25, -56);
    x.lineTo(16, -59);
    x.lineTo(0, -73);
    x.lineTo(-16, -59);
    x.fill();
    const r = rnd(9);
    for (let i = 0; i < 24; i++)
      disc(x, (r() - 0.5) * 88, -66 + (r() - 0.5) * 84, 1.4 + r() * 1.7, "rgba(255,255,255,.95)");
    x.restore();
    x.beginPath();
    x.arc(0, -66, 46, 0, TAU);
    ink(x, 3.5);
    x.strokeStyle = "rgba(255,255,255,.85)";
    x.lineWidth = 5;
    x.lineCap = "round";
    x.beginPath();
    x.arc(0, -66, 36, 3.5, 4.3);
    x.stroke();
    x.restore();
  }
  function photos(x, cx, y, z, faces, gap) {
    const T = [-0.07, 0.06, -0.04];
    for (let i = 0; i < 3; i++) {
      const im = faces && faces[i];
      x.save();
      x.translate(cx, y + i * gap);
      x.rotate(T[i]);
      x.fillStyle = "rgba(8,6,14,.35)";
      x.fillRect(-z * 0.5 + 4, 5, z, z * 1.18);
      x.fillStyle = "#fffdf7";
      x.fillRect(-z * 0.5, 0, z, z * 1.18);
      x.strokeStyle = INK;
      x.lineWidth = 2.2;
      x.strokeRect(-z * 0.5, 0, z, z * 1.18);
      const q = z * 0.84;
      x.fillStyle = ["#ffd9c2", "#cfe0ff", "#d9f0d6"][i];
      x.fillRect(-q / 2, z * 0.08, q, q);
      if (im && im.naturalWidth) {
        const sw = im.naturalWidth * 0.42;
        x.drawImage(
          im,
          im.naturalWidth * 0.5 - sw / 2,
          im.naturalHeight * 0.105,
          sw,
          sw,
          -q / 2,
          z * 0.08,
          q,
          q,
        );
      } else {
        x.fillStyle = "#fff";
        x.font = `800 ${z * 0.5}px sans-serif`;
        x.textAlign = "center";
        x.fillText("?", 0, z * 0.68);
      }
      x.fillStyle = "#d72f52";
      rr(x, -z * 0.07, -z * 0.09, z * 0.14, z * 0.17, 3);
      x.fill();
      x.restore();
    }
  }
  /* 고양이 옷. 좌표는 고양이 그림 기준 */
  function catwear(x, cx, by, s, id) {
    if (!id || id === "none") return;
    x.save();
    x.translate(cx, by);
    x.scale(s, s);
    x.lineJoin = "round";
    x.strokeStyle = INK;
    x.lineWidth = 3.5;
    if (id === "bow") {
      x.fillStyle = "#d72f52";
      for (const k of [-1, 1]) {
        x.beginPath();
        x.moveTo(0, -66);
        x.quadraticCurveTo(k * 16, -88, k * 35, -82);
        x.quadraticCurveTo(k * 41, -66, k * 35, -50);
        x.quadraticCurveTo(k * 16, -46, 0, -66);
        x.fill();
        x.stroke();
        disc(x, k * 24, -72, 3, "#fff");
        disc(x, k * 27, -59, 3, "#fff");
      }
      x.fillStyle = "#a91f3f";
      rr(x, -8, -75, 16, 18, 5);
      x.fill();
      x.strokeStyle = INK;
      x.stroke();
    }
    if (id === "glasses") {
      x.lineWidth = 4.5;
      x.strokeStyle = "#c9973f";
      for (const k of [-1, 1]) {
        x.fillStyle = "rgba(210,235,255,.28)";
        x.beginPath();
        x.arc(k * 18, -107, 16, 0, TAU);
        x.fill();
        x.stroke();
      }
      x.beginPath();
      x.moveTo(-3, -109);
      x.quadraticCurveTo(0, -114, 3, -109);
      x.stroke();
    }
    if (id === "beret") {
      x.fillStyle = "#d72f52";
      x.beginPath();
      x.moveTo(-34, -139);
      x.bezierCurveTo(-58, -170, 14, -190, 44, -160);
      x.bezierCurveTo(54, -148, 38, -138, 28, -137);
      x.quadraticCurveTo(-4, -146, -34, -139);
      x.fill();
      x.stroke();
      x.beginPath();
      x.moveTo(2, -173);
      x.lineTo(7, -186);
      x.lineWidth = 6;
      x.stroke();
    }
    if (id === "chef") {
      x.fillStyle = "#fff";
      x.beginPath();
      x.moveTo(-26, -138);
      x.lineTo(-28, -164);
      x.bezierCurveTo(-54, -172, -42, -206, -18, -198);
      x.bezierCurveTo(-8, -218, 18, -216, 22, -199);
      x.bezierCurveTo(48, -206, 54, -170, 28, -164);
      x.lineTo(26, -138);
      x.quadraticCurveTo(0, -146, -26, -138);
      x.fill();
      x.stroke();
      x.lineWidth = 2.5;
      x.strokeStyle = "#b9bfce";
      x.beginPath();
      x.moveTo(-26, -152);
      x.quadraticCurveTo(0, -160, 26, -152);
      x.moveTo(-9, -168);
      x.lineTo(-10, -186);
      x.moveTo(10, -168);
      x.lineTo(12, -186);
      x.stroke();
    }
    if (id === "crown") {
      x.fillStyle = lg(x, -28, 0, 28, 0, ["#ffe487", "#ffc238", "#d9941a"]);
      x.beginPath();
      x.moveTo(-27, -138);
      x.lineTo(-33, -172);
      x.lineTo(-15, -157);
      x.lineTo(0, -182);
      x.lineTo(15, -157);
      x.lineTo(33, -172);
      x.lineTo(27, -138);
      x.quadraticCurveTo(0, -146, -27, -138);
      x.fill();
      x.stroke();
      for (const [a, b, c] of [
        [-33, -174, "#d72f52"],
        [0, -185, "#5bc0eb"],
        [33, -174, "#d72f52"],
      ]) {
        disc(x, a, b, 5, c);
        ink(x, 2);
      }
    }
    x.restore();
  }

  /* 병 목록을 칸 수에 맞춰 늘어놓는다. 적을 때는 같은 병을 최대 세 줄로, 많을 때는 새로 들인 것부터 */
  function fill(own, cap) {
    if (!own.length) return [];
    let a = own;
    if (a.length > cap) a = a.slice(-cap);
    const f = Math.max(1, Math.min(3, Math.floor(cap / a.length))),
      o = [];
    for (const b of [...a].sort((p, q) => p.t - q.t)) for (let i = 0; i < f; i++) o.push(b);
    return o;
  }

  function glass(x, cx, by, h, wine) {
    const w = h * 0.4;
    x.fillStyle = "rgba(8,6,12,.3)";
    x.beginPath();
    x.ellipse(cx + 5, by, w * 0.62, 6, 0, 0, 7);
    x.fill();
    const bowl = () => {
      x.beginPath();
      x.moveTo(cx - w * 0.4, by - h);
      x.bezierCurveTo(cx - w * 0.66, by - h * 0.62, cx - w * 0.42, by - h * 0.42, cx, by - h * 0.4);
      x.bezierCurveTo(cx + w * 0.42, by - h * 0.42, cx + w * 0.66, by - h * 0.62, cx + w * 0.4, by - h);
    };
    if (wine) {
      x.save();
      bowl();
      x.closePath();
      x.clip();
      x.fillStyle = wine;
      x.fillRect(cx - w, by - h * 0.7, w * 2, h * 0.4);
      x.fillStyle = "rgba(255,255,255,.22)";
      x.fillRect(cx - w, by - h * 0.7, w * 2, 4);
      x.restore();
    }
    x.strokeStyle = "rgba(235,242,255,.85)";
    x.lineWidth = 2.5;
    bowl();
    x.stroke();
    x.beginPath();
    x.ellipse(cx, by - h, w * 0.4, 4, 0, 0, 7);
    x.stroke();
    x.beginPath();
    x.moveTo(cx, by - h * 0.4);
    x.lineTo(cx, by - 5);
    x.stroke();
    x.beginPath();
    x.ellipse(cx, by - 3, w * 0.38, 5, 0, 0, 7);
    x.stroke();
    x.strokeStyle = "rgba(255,255,255,.7)";
    x.beginPath();
    x.moveTo(cx - w * 0.36, by - h * 0.88);
    x.quadraticCurveTo(cx - w * 0.46, by - h * 0.68, cx - w * 0.3, by - h * 0.54);
    x.stroke();
  }

  /* 시험에 합격할 때마다 하나씩 생기는 것들 */
  function cat(x, cx, by, s) {
    x.save();
    x.translate(cx, by);
    x.scale(s, s);
    x.lineJoin = "round";
    x.fillStyle = "rgba(8,6,12,.3)";
    x.beginPath();
    x.ellipse(6, 0, 66, 9, 0, 0, 7);
    x.fill();
    x.strokeStyle = INK;
    x.lineWidth = 4;
    const F = "#3a3644";
    x.lineCap = "round";
    x.lineWidth = 22;
    x.strokeStyle = INK;
    x.beginPath();
    x.moveTo(34, -14);
    x.bezierCurveTo(86, -6, 88, -52, 66, -62);
    x.stroke();
    x.lineWidth = 15;
    x.strokeStyle = F;
    x.stroke();
    x.lineWidth = 4;
    x.strokeStyle = INK;
    x.fillStyle = F;
    x.beginPath();
    x.moveTo(-40, -2);
    x.bezierCurveTo(-52, -46, -36, -86, 0, -88);
    x.bezierCurveTo(36, -86, 54, -46, 42, -2);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = "#f4eee4";
    x.beginPath();
    x.moveTo(-15, -70);
    x.quadraticCurveTo(0, -20, 15, -70);
    x.closePath();
    x.fill();
    for (const k of [-1, 1]) {
      x.fillStyle = "#f4eee4";
      x.beginPath();
      x.ellipse(k * 15, -6, 13, 8, 0, 0, 7);
      x.fill();
      x.stroke();
    }
    x.fillStyle = F;
    x.beginPath();
    x.moveTo(-38, -112);
    x.lineTo(-40, -152);
    x.lineTo(-14, -136);
    x.quadraticCurveTo(0, -140, 14, -136);
    x.lineTo(40, -152);
    x.lineTo(38, -112);
    x.quadraticCurveTo(40, -76, 0, -74);
    x.quadraticCurveTo(-40, -76, -38, -112);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = "#e79aa8";
    for (const k of [-1, 1]) {
      x.beginPath();
      x.moveTo(k * 34, -141);
      x.lineTo(k * 33, -124);
      x.lineTo(k * 22, -133);
      x.closePath();
      x.fill();
    }
    for (const k of [-1, 1]) {
      x.fillStyle = "#ffd34d";
      x.beginPath();
      x.ellipse(k * 17, -107, 9.5, 10.5, 0, 0, 7);
      x.fill();
      x.lineWidth = 2.5;
      x.stroke();
      x.fillStyle = INK;
      x.beginPath();
      x.ellipse(k * 16, -107, 3.6, 8.4, 0, 0, 7);
      x.fill();
      x.fillStyle = "#fff";
      x.beginPath();
      x.arc(k * 16 + 3, -111, 2.4, 0, 7);
      x.fill();
    }
    x.fillStyle = "#f4eee4";
    x.beginPath();
    x.ellipse(0, -89, 15, 9, 0, 0, 7);
    x.fill();
    x.fillStyle = "#e07f92";
    x.beginPath();
    x.moveTo(-5, -96);
    x.lineTo(5, -96);
    x.lineTo(0, -90);
    x.closePath();
    x.fill();
    x.strokeStyle = INK;
    x.lineWidth = 2.4;
    x.beginPath();
    x.moveTo(-8, -85);
    x.quadraticCurveTo(-3, -82, 0, -89);
    x.quadraticCurveTo(3, -82, 8, -85);
    x.stroke();
    x.strokeStyle = "rgba(244,238,228,.8)";
    x.lineWidth = 1.8;
    for (const k of [-1, 1])
      for (const d of [-3, 3]) {
        x.beginPath();
        x.moveTo(k * 20, -91 + d * 0.5);
        x.lineTo(k * 47, -93 + d * 2.4);
        x.stroke();
      }
    x.strokeStyle = "#d72f52";
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(-24, -77);
    x.quadraticCurveTo(0, -66, 24, -77);
    x.stroke();
    x.fillStyle = "#ffd166";
    x.strokeStyle = INK;
    x.lineWidth = 2.5;
    x.beginPath();
    x.arc(0, -66, 6.5, 0, 7);
    x.fill();
    x.stroke();
    x.restore();
  }
  function vase(x, cx, by) {
    x.lineWidth = 3;
    x.strokeStyle = INK;
    x.fillStyle = "rgba(8,6,12,.3)";
    x.beginPath();
    x.ellipse(cx + 5, by, 36, 7, 0, 0, 7);
    x.fill();
    for (const [a, b] of [
      [-30, -150],
      [2, -172],
      [32, -146],
      [-12, -128],
      [18, -122],
    ]) {
      x.strokeStyle = "#3f7a52";
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(cx, by - 60);
      x.quadraticCurveTo(cx + a * 0.3, by - 100, cx + a, by + b);
      x.stroke();
    }
    const fl = (a, b, r, c) => {
      x.strokeStyle = INK;
      x.lineWidth = 2.5;
      x.fillStyle = c;
      for (let i = 0; i < 6; i++) {
        const t = (i / 6) * 6.283;
        x.beginPath();
        x.arc(cx + a + Math.cos(t) * r * 0.62, by + b + Math.sin(t) * r * 0.62, r * 0.52, 0, 7);
        x.fill();
        x.stroke();
      }
      x.fillStyle = "#ffd166";
      x.beginPath();
      x.arc(cx + a, by + b, r * 0.36, 0, 7);
      x.fill();
      x.stroke();
    };
    fl(-30, -150, 20, "#ff9db1");
    fl(32, -146, 20, "#fff4e3");
    fl(2, -174, 23, "#d72f52");
    fl(-12, -122, 15, "#ffc7a0");
    fl(20, -116, 14, "#ff9db1");
    x.fillStyle = "#cfe3ee";
    x.beginPath();
    x.moveTo(cx - 17, by - 84);
    x.lineTo(cx + 17, by - 84);
    x.bezierCurveTo(cx + 12, by - 62, cx + 36, by - 40, cx + 24, by);
    x.lineTo(cx - 24, by);
    x.bezierCurveTo(cx - 36, by - 40, cx - 12, by - 62, cx - 17, by - 84);
    x.fill();
    x.strokeStyle = INK;
    x.lineWidth = 3;
    x.stroke();
  }
  function trophy(x, cx, by, s) {
    x.save();
    x.translate(cx, by);
    x.scale(s, s);
    x.fillStyle = "rgba(8,6,12,.3)";
    x.beginPath();
    x.ellipse(5, 0, 46, 8, 0, 0, 7);
    x.fill();
    let g = x.createRadialGradient(0, -90, 10, 0, -90, 130);
    g.addColorStop(0, "rgba(255,220,120,.5)");
    g.addColorStop(1, "rgba(255,210,110,0)");
    x.fillStyle = g;
    x.fillRect(-130, -220, 260, 260);
    x.strokeStyle = INK;
    x.lineWidth = 3.5;
    x.fillStyle = "#4a2f2a";
    x.fillRect(-32, -26, 64, 26);
    x.strokeRect(-32, -26, 64, 26);
    g = x.createLinearGradient(-40, 0, 40, 0);
    g.addColorStop(0, "#ffe08a");
    g.addColorStop(0.5, "#ffc23d");
    g.addColorStop(1, "#c9860f");
    x.lineWidth = 11;
    for (const k of [-1, 1]) {
      x.strokeStyle = INK;
      x.beginPath();
      x.moveTo(k * 36, -132);
      x.bezierCurveTo(k * 76, -134, k * 66, -84, k * 26, -84);
      x.stroke();
    }
    x.lineWidth = 5;
    x.strokeStyle = "#ffc23d";
    for (const k of [-1, 1]) {
      x.beginPath();
      x.moveTo(k * 36, -132);
      x.bezierCurveTo(k * 76, -134, k * 66, -84, k * 26, -84);
      x.stroke();
    }
    x.strokeStyle = INK;
    x.lineWidth = 3.5;
    x.fillStyle = g;
    x.fillRect(-8, -62, 16, 36);
    x.strokeRect(-8, -62, 16, 36);
    x.beginPath();
    x.moveTo(-42, -146);
    x.lineTo(42, -146);
    x.bezierCurveTo(42, -88, 24, -60, 0, -60);
    x.bezierCurveTo(-24, -60, -42, -88, -42, -146);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = "#fff6d8";
    x.font = "900 38px sans-serif";
    x.textAlign = "center";
    x.fillText("★", 0, -94);
    x.restore();
  }
  function neon(x, cx, cy, z) {
    x.save();
    x.textAlign = "center";
    x.font = `900 ${z}px 'Pretendard Variable',Pretendard,sans-serif`;
    x.lineJoin = "round";
    x.shadowColor = "#ff4f86";
    x.strokeStyle = "#ff6f9c";
    x.lineWidth = z * 0.1;
    for (const b of [z * 1.1, z * 0.5]) {
      x.shadowBlur = b;
      x.strokeText("열두시 반", cx, cy);
    }
    x.shadowBlur = 0;
    x.fillStyle = "#fff0f5";
    x.fillText("열두시 반", cx, cy);
    x.restore();
  }
  function bulbs(x, W, tall) {
    const n = tall ? 3 : 6,
      sp = W / n;
    x.lineWidth = 3;
    for (let i = 0; i < n; i++) {
      const a = i * sp,
        d = tall ? 34 : 52,
        y0 = tall ? 66 : 4;
      x.strokeStyle = INK;
      x.beginPath();
      x.moveTo(a, y0);
      x.quadraticCurveTo(a + sp / 2, y0 + d * 2, a + sp, y0);
      x.stroke();
      for (const t of tall ? [0.25, 0.75] : [0.12, 0.31, 0.5, 0.69, 0.88]) {
        const bx = a + sp * t,
          y = y0 + d * 4 * t * (1 - t) * 0.98,
          s = tall ? 0.7 : 1;
        const g = x.createRadialGradient(bx, y + 15 * s, 1, bx, y + 15 * s, 46 * s);
        g.addColorStop(0, "rgba(255,226,150,.85)");
        g.addColorStop(0.25, "rgba(255,205,120,.32)");
        g.addColorStop(1, "rgba(255,200,110,0)");
        x.fillStyle = g;
        x.fillRect(bx - 46, y - 32, 92, 96);
        x.fillStyle = "#2a2430";
        x.fillRect(bx - 4 * s, y, 8 * s, 8 * s);
        x.fillStyle = "#fff3c9";
        x.beginPath();
        x.arc(bx, y + 16 * s, 9 * s, 0, 7);
        x.fill();
        x.strokeStyle = "#b97f2e";
        x.lineWidth = 1.5;
        x.stroke();
        x.lineWidth = 3;
      }
    }
  }

  function box(cv) {
    const p = cv.parentElement,
      w = p?.clientWidth || innerWidth,
      h = p?.clientHeight || innerHeight;
    return [w, h];
  }
  function fit(cv) {
    const k = Math.min(devicePixelRatio || 1, 2),
      [w, h] = box(cv);
    cv.width = w * k;
    cv.height = h * k;
    const x = cv.getContext("2d");
    x.setTransform((h * k) / 1000, 0, 0, (h * k) / 1000, 0, 0);
    x.imageSmoothingQuality = "high";
    return [x, (w / h) * 1000];
  }
  const pad = (a, n) => {
    while (a.length < n) a.push(null);
    return a;
  };
  function room(x, W, own, ch, eq, faces) {
    eq = { ...EQ0, ...eq };
    const L = layout(W, eq.loc),
      li = LIGHT[eq.light] || LIGHT.warm,
      [wl, wt, ww, wh] = L.win,
      has = (p) => eq.props.includes(p);
    if (eq.loc === 1) brick(x, W, 1000, ["#3a2226", "#7a4238", "#8a4d40", "#6a382f", "#945a48"], 21);
    else if (eq.loc === 2) stone(x, W, 1000);
    else {
      x.fillStyle = lg(x, 0, 0, 0, 1000, ["#2a2430", "#1a1620"]);
      x.fillRect(0, 0, W, 1000);
    }
    if (eq.loc === 2) archRoom(x, L.win, L.cy, li.led);
    else {
      (VIEW[eq.view] || street)(x, L.win);
      const f = eq.loc ? "#2c1c1c" : "#211b22";
      x.strokeStyle = f;
      x.lineWidth = 20;
      x.strokeRect(wl, wt, ww, wh);
      x.strokeStyle = INK;
      x.lineWidth = 3;
      x.strokeRect(wl + 10, wt + 10, ww - 20, wh - 20);
      x.strokeRect(wl - 10, wt - 10, ww + 20, wh + 20);
      if (eq.loc === 1) {
        for (const q of L.tall ? [] : [1 / 3, 2 / 3]) {
          x.fillStyle = f;
          x.fillRect(wl + ww * q - 6, wt, 12, wh);
          x.strokeStyle = INK;
          x.strokeRect(wl + ww * q - 6, wt, 12, wh);
        }
        x.fillStyle = "#c9973f";
        rr(x, wl - 46, wt - 26, ww + 92, 11, 5);
        x.fill();
        ink(x, 2.5);
        curtain(x, wl - 34, L.tall ? 52 : 124, L.cy + 60, 1);
        curtain(x, wl + ww + 34, L.tall ? 52 : 124, L.cy + 60, -1);
      } else if (!L.tall) {
        x.fillStyle = f;
        x.fillRect(wl + ww / 2 - 6, wt, 12, wh);
        x.strokeStyle = INK;
        x.strokeRect(wl + ww / 2 - 6, wt, 12, wh);
        x.fillStyle = "#d9a75f";
        rr(x, wl + ww / 2 + 14, 430, 8, 90, 4);
        x.fill();
        x.stroke();
      }
    }
    const per = L.units.map(([, w]) => Math.max(1, Math.floor((w - 18) / L.step))),
      list = fill(own, (per[0] + per[1]) * L.rows),
      A = [],
      B = [];
    for (let k = 0; k <= L.rows; k++) {
      A.push(...pad(list.splice(0, per[0]), per[0]));
      B.push(...pad(list.splice(0, per[1]), per[1]));
    }
    unit(x, L, ...L.units[0], A, 11, eq);
    unit(x, L, ...L.units[1], B, 29, eq);
    if (eq.loc === 1 && !L.tall)
      for (const [u, w] of L.units) for (const q of [0.22, 0.78]) sconce(x, u + w * q, 76, 0.9, li.led);
    if (L.tall) {
      if (has("plant")) plant(x, 22, L.cy + 6, 0.62);
      if (has("lp")) lp(x, W - 26, L.cy + 8, 0.62);
      if (has("clock")) clock(x, wl + 12, 112, 30);
      if (has("photos")) photos(x, wl + ww + 6, 100, 50, faces, 74);
    } else {
      if (has("plant")) plant(x, wl - 24, L.cy + 6, 0.98);
      if (has("lp")) lp(x, wl + ww + 20, L.cy + 8, 1);
      if (has("clock")) clock(x, wl - 14, 150, 50);
      if (has("photos")) photos(x, wl + ww + 12, eq.loc ? 118 : 62, 66, faces, 86);
    }
    if (ch >= 4)
      neon(
        x,
        W / 2,
        eq.loc === 2 ? (L.tall ? 150 : 146) : L.tall ? 148 : eq.loc ? 150 : 128,
        L.tall ? 27 : eq.loc === 2 ? 46 : 54,
      );
    if (ch >= 2) bulbs(x, W, L.tall);
    if (li.tint) {
      x.save();
      x.globalCompositeOperation = li.tint[0];
      x.fillStyle = li.tint[1];
      x.fillRect(0, 0, W, 1000);
      x.restore();
    }
    if (li.glow) {
      x.fillStyle = li.glow;
      x.fillRect(0, 0, W, 1000);
    }
    x.fillStyle = lg(x, 0, 0, 0, 170, ["rgba(11,13,23,.6)", "rgba(11,13,23,0)"]);
    x.fillRect(0, 0, W, 170);
    x.fillStyle = rg(x, W / 2, 440, W * 0.72, ["rgba(11,13,23,0)", "rgba(11,13,23,.48)"], 220);
    x.fillRect(0, 0, W, 1000);
    return L;
  }
  function back(cv, own, ch = 0, eq = {}, faces = []) {
    const [x, W] = fit(cv);
    return room(x, W, own, ch, eq, faces);
  }
  /* 앞 카운터 */
  function slab(x, W, y, d, id) {
    const c = TOP[id] || TOP.wood,
      r = rnd(5);
    x.fillStyle = lg(x, 0, y, 0, y + d, c.t);
    x.fillRect(0, y, W, d);
    x.save();
    x.beginPath();
    x.rect(0, y, W, d);
    x.clip();
    if (id === "wood") {
      x.strokeStyle = "rgba(92,54,28,.28)";
      x.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        const yy = y + 8 + r() * (d - 14),
          a = r() * W;
        x.beginPath();
        x.moveTo(a, yy);
        x.bezierCurveTo(a + 90, yy - 5, a + 190, yy + 6, a + 300 + r() * 240, yy);
        x.stroke();
      }
    }
    if (id === "marble")
      for (let i = 0; i < W / 62; i++) {
        let a = r() * W,
          b = y - 6;
        x.strokeStyle = `rgba(${i % 5 ? "120,128,150" : "196,160,96"},${0.18 + r() * 0.3})`;
        x.lineWidth = 1 + r() * 3;
        x.beginPath();
        x.moveTo(a, b);
        while (b < y + d) {
          a += (r() - 0.25) * 62;
          b += 8 + r() * 18;
          x.lineTo(a, b);
        }
        x.stroke();
      }
    if (id === "terrazzo") {
      const C = ["#d72f52", "#e8a13c", "#3f7f78", "#5b5f8f", "#a9685a", "#ffffff"];
      for (let i = 0; i < W * 0.24; i++) {
        x.save();
        x.translate(r() * W, y + r() * d);
        x.rotate(r() * 6);
        x.fillStyle = C[Math.floor(r() * 6)];
        const z = 3 + r() * 8;
        x.beginPath();
        x.moveTo(-z, -z * 0.4);
        x.lineTo(z * 0.3, -z * 0.8);
        x.lineTo(z, z * 0.3);
        x.lineTo(-z * 0.2, z * 0.7);
        x.fill();
        x.restore();
      }
    }
    if (id === "tile") {
      x.strokeStyle = "rgba(47,107,85,.45)";
      x.lineWidth = 2;
      for (let a = 0; a < W; a += 44)
        for (let j = 0; j < 2; j++) {
          const yy = y + (j * d) / 2;
          x.strokeRect(a, yy, 44, d / 2);
          if ((a / 44 + j) % 2 < 1) {
            x.fillStyle = "rgba(47,107,85,.8)";
            x.beginPath();
            x.moveTo(a + 22, yy + 6);
            x.lineTo(a + 36, yy + d / 4);
            x.lineTo(a + 22, yy + d / 2 - 6);
            x.lineTo(a + 8, yy + d / 4);
            x.fill();
          }
        }
    }
    if (id === "black") {
      for (let i = 0; i < W / 46; i++) {
        let a = r() * W,
          b = y - 4;
        x.strokeStyle = `rgba(226,184,92,${0.25 + r() * 0.5})`;
        x.lineWidth = 0.8 + r() * 2;
        x.beginPath();
        x.moveTo(a, b);
        while (b < y + d) {
          a += (r() - 0.3) * 70;
          b += 8 + r() * 16;
          x.lineTo(a, b);
        }
        x.stroke();
      }
      x.fillStyle = "rgba(255,255,255,.09)";
      x.fillRect(0, y + 6, W, 14);
    }
    x.restore();
    x.fillStyle = rg(x, W / 2, y + 10, W * 0.4, ["rgba(90,110,190,.26)", "rgba(90,110,190,0)"]);
    x.fillRect(0, y, W, d);
    x.fillStyle = c.e;
    x.fillRect(0, y + d, W, 18);
    x.fillStyle = lg(x, 0, y + d + 18, 0, 1000, c.f);
    x.fillRect(0, y + d + 18, W, 1000);
    if (id !== "wood") {
      x.strokeStyle = "rgba(255,255,255,.09)";
      x.lineWidth = 3;
      for (let a = 40; a < W; a += 190) x.strokeRect(a, y + d + 44, 150, 230);
    }
    x.strokeStyle = INK;
    x.lineWidth = 3;
    for (const yy of [y, y + d, y + d + 18]) {
      x.beginPath();
      x.moveTo(0, yy);
      x.lineTo(W, yy);
      x.stroke();
    }
  }
  function desk(x, W, ch, eq) {
    eq = { ...EQ0, ...eq };
    const L = layout(W, eq.loc),
      y = L.cy,
      d = L.tall ? 74 : 88,
      li = LIGHT[eq.light] || LIGHT.warm,
      has = (p) => eq.props.includes(p);
    slab(x, W, y, d, eq.counter);
    if (li.tint) {
      x.save();
      x.globalCompositeOperation = li.tint[0];
      x.globalAlpha = 0.7;
      x.fillStyle = li.tint[1];
      x.fillRect(0, y, W, 1000 - y);
      x.restore();
    }
    if (L.tall) {
      if (has("globe")) globe(x, W * 0.29, y + 30, 0.52);
      if (ch >= 1) {
        cat(x, 46, y + 34, 0.62);
        catwear(x, 46, y + 34, 0.62, eq.cat);
      }
      if (ch >= 5) trophy(x, W - 40, y + 40, 0.62);
      return L;
    }
    if (ch >= 1) {
      cat(x, W * 0.238, y + 46, 1);
      catwear(x, W * 0.238, y + 46, 1, eq.cat);
    }
    if (ch >= 3) vase(x, W * 0.05, y + 58);
    if (has("globe")) globe(x, W * 0.727, y + 48, 0.86);
    if (ch >= 5) trophy(x, W * 0.79, y + 54, 0.94);
    glass(x, W * 0.115, y + 42, 122, "#8e1f3c");
    glass(x, W * 0.155, y + 60, 122, "#e9cf83");
    const bx = W * 0.868,
      by = y + 56;
    oval(x, bx + 6, by, 52, 8, "rgba(8,6,12,.3)");
    x.fillStyle = "#d72f52";
    x.beginPath();
    x.moveTo(bx - 42, by - 128);
    x.lineTo(bx + 38, by - 128);
    x.lineTo(bx + 42, by);
    x.lineTo(bx - 44, by);
    x.closePath();
    x.fill();
    ink(x, 3);
    x.fillStyle = "rgba(20,10,20,.2)";
    x.fillRect(bx + 20, by - 126, 19, 125);
    x.beginPath();
    x.arc(bx - 2, by - 128, 20, Math.PI, 0);
    ink(x, 3);
    x.fillStyle = "#fff";
    x.font = "900 21px 'Pretendard Variable',Pretendard,sans-serif";
    x.textAlign = "center";
    x.fillText("12:30", bx - 9, by - 58);
    const cx = W * 0.94,
      cb = y + 66;
    x.fillStyle = rg(x, cx, cb - 58, 130, ["rgba(255,215,140,.6)", "rgba(255,190,110,0)"], 3);
    x.fillRect(cx - 130, cb - 190, 260, 260);
    x.fillStyle = "rgba(255,236,205,.9)";
    rr(x, cx - 20, cb - 42, 40, 42, 6);
    x.fill();
    ink(x, 3);
    x.fillStyle = "#ffb648";
    x.beginPath();
    x.moveTo(cx, cb - 80);
    x.quadraticCurveTo(cx + 13, cb - 58, cx, cb - 48);
    x.quadraticCurveTo(cx - 13, cb - 58, cx, cb - 80);
    x.fill();
    oval(x, cx, cb - 55, 3.5, 7, "#fff6d8");
    return L;
  }
  function front(cv, ch = 0, eq = {}) {
    const [x, W] = fit(cv);
    x.clearRect(0, 0, W, 1000);
    return desk(x, W, ch, eq);
  }
  /* 상점 카드 그림 */
  function thumb(cv, kind, id, own, faces, eq0) {
    const x = cv.getContext("2d"),
      w = cv.width,
      h = cv.height;
    x.imageSmoothingQuality = "high";
    const eq = { ...EQ0, shelf: "oak" },
      S = (k, a = 0, b = 0) => x.setTransform(k, 0, 0, k, a, b),
      bg = (a, b) => {
        S(1);
        x.fillStyle = lg(x, 0, 0, 0, h, [a, b]);
        x.fillRect(0, 0, w, h);
      };
    if (kind === "loc") {
      S(h / 760, 0, -h * 0.02);
      const W = (w / h) * 760;
      room(x, W, [...own], 0, { ...eq0, loc: id, props: [], light: "warm" }, faces);
      S(h / 760, 0, -h * 0.02);
      desk(x, W, 0, { ...eq0, loc: id, props: [], light: "warm" });
      return;
    }
    if (kind === "view") {
      S(h / 520);
      const W = (w / h) * 520;
      (VIEW[id] || street)(x, [0, -60, W, 700]);
      return;
    }
    if (kind === "shelf" || kind === "light") {
      S(h / 330);
      const W = (w / h) * 330;
      unit(
        x,
        { y0: 14, rows: 1, row: 158, bh: 128, step: 46 },
        0,
        W,
        [...own.slice(0, Math.floor((W - 18) / 46) * 2)],
        3,
        { ...eq, ...(kind === "shelf" ? { shelf: id } : { light: id, shelf: eq0.shelf }) },
      );
      const li = LIGHT[kind === "light" ? id : "warm"];
      if (li.tint) {
        x.save();
        x.globalCompositeOperation = li.tint[0];
        x.fillStyle = li.tint[1];
        x.fillRect(0, 0, W, 400);
        x.restore();
      }
      if (li.glow) {
        x.fillStyle = li.glow;
        x.fillRect(0, 0, W, 400);
      }
      return;
    }
    if (kind === "counter") {
      bg("#38324a", "#232030");
      S(h / 250);
      const W = (w / h) * 250;
      slab(x, W, 70, 96, id);
      glass(x, W * 0.72, 128, 112, "#8e1f3c");
      return;
    }
    bg(kind === "cat" ? "#ffe9d0" : "#e3e8f8", kind === "cat" ? "#ffc9a8" : "#b9c4e6");
    if (kind === "cat") {
      S(h / 250);
      const W = (w / h) * 250;
      cat(x, W / 2 - 8, 226, 1);
      catwear(x, W / 2 - 8, 226, 1, id);
      return;
    }
    const c = w / 2;
    if (id === "plant") {
      S(h / 430);
      plant(x, c / (h / 430), 415, 1);
    }
    if (id === "lp") {
      S(h / 390);
      lp(x, c / (h / 390), 372, 1);
    }
    if (id === "clock") {
      S(h / 200);
      clock(x, c / (h / 200), 100, 78);
    }
    if (id === "globe") {
      S(h / 160);
      globe(x, c / (h / 160), 142, 1);
    }
    if (id === "photos") {
      S(h / 230);
      for (let i = 0; i < 3; i++)
        photos(x, c / (h / 230) - 86 + i * 86, 46 + (i % 2) * 22, 96, [faces[i], 0, 0], 9999);
    }
  }
  window.SHOP = { back, front, layout, thumb, EQ0 };
})();
