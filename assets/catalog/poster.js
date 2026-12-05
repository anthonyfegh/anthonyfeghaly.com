/* How each skill's word moves on the Skills page. W.<id>() returns draw(k, t, p), as in words.js; draw.D is how long one turn lasts, in ms.
   k.x is the canvas, k.w and k.h the word's own box (the word, half the gap on each side, and its line's height), k.S the type size, k.B the baseline,
   k.L where the word starts, k.W its width, k.g its letters (c, x, w; no spaces), k.e how far through the turn (0 to 1), k.s ms since it started playing.
   p is the pointer, relative to the box (p.you while a real one moves, p.in when it is over the word).
   Every word is drawn plain at k.e = 0 and k.e = 1, so a turn starts and ends on exactly the text it covers, and nothing draws outside the box. */
window.POSTER = K => {
  const { mix, clamp, TAU, disc } = K, W = {};
  const type = (S, w = 800) => `${w} ${S}px Inter,system-ui,sans-serif`;
  const sm = v => (v = clamp(v, 0, 1), v * v * (3 - 2 * v));
  const seg = (e, a, b) => sm((e - a) / (b - a));                                   // 0 before a, 1 after b
  const bump = (e, a = .2, b = .2) => Math.min(seg(e, 0, a), 1 - seg(e, 1 - b, 1)); // 0 at both ends, 1 in the middle
  const back = v => 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2);         // overshoots a little, then settles
  const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const A = (D, f) => (f.D = D, f);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const tint = (h, v, a = 1, from = '#ffffff') => { const f = hex(from); return `rgba(${hex(h).map((n, j) => Math.round(mix(f[j], n, clamp(v, 0, 1)))).join(',')},${clamp(a, 0, 1).toFixed(3)})`; }; // white (or from), turning into a colour
  const ink = k => k.ink || '#ffffff'; // the word's own colour: its project's (skills.js), white if none
  const tall = c => /[A-Z0-9#bdfhklt]/.test(c);
  const top = (k, i) => k.S * (tall(k.g[i].c) ? .727 : .546);
  const cx = (k, i) => k.g[i].x + k.g[i].w / 2;
  const rr = (x, a, b, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(a, b, Math.max(0, w), h, r); else x.rect(a, b, Math.max(0, w), h); };
  const plain = (k, a = 1, f = ink(k)) => { const { x, S, B } = k; x.globalAlpha = clamp(a, 0, 1); x.font = type(S); x.fillStyle = f; x.textAlign = 'left'; k.g.forEach(q => x.fillText(q.c, q.x, B)); x.globalAlpha = 1; };
  /* one letter, moved: dx dy, scale s (or sx sy) and rotation r around a pivot (ox, oy; the middle of its capitals unless given), alpha a, fill f, weight wt */
  const L = (k, i, o = {}) => {
    const { x, S, B } = k, q = k.g[i], c = q.x + q.w / 2, px = o.ox ?? c, py = o.oy ?? B - S * .36;
    x.save(); x.globalAlpha = clamp(o.a ?? 1, 0, 1); x.translate(px + (o.dx || 0), py + (o.dy || 0)); if (o.r) x.rotate(o.r); x.scale(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1);
    x.font = type(S, o.wt); x.fillStyle = o.f || ink(k); x.textAlign = 'center'; x.fillText(q.c, c - px, B - py); x.restore();
  };
  const each = (k, f) => k.g.forEach((q, i) => L(k, i, f(i, q) || {}));
  const zoom = (k, z, oy = k.h / 2, ox = k.w / 2) => { const { x } = k; x.translate(ox, oy); x.scale(z, z); x.translate(-ox, -oy); }; // makes room: the word, smaller
  const mask = (k, c) => { // the word as a grid of cells c px wide: how much of each cell is letter, 0 to 1
    const gw = Math.ceil(k.w / c), gh = Math.ceil(k.h / c), o = document.createElement('canvas'); o.width = gw; o.height = gh; const ox = o.getContext('2d', { willReadFrequently: true });
    ox.scale(1 / c, 1 / c); ox.font = type(k.S); ox.fillStyle = '#fff'; k.g.forEach(q => ox.fillText(q.c, q.x, k.B));
    const d = ox.getImageData(0, 0, gw, gh).data, a = new Float32Array(gw * gh); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return { gw, gh, c, a };
  };

  /* ---------- Languages ---------- */

  /* Python: the letters step down into an indented staircase, like nested blocks, then dedent back into one line */
  W.python = () => A(3400, k => {
    const { x, g, S, B, h, e } = k, rows = 3, per = Math.ceil(g.length / rows), s = .34, rh = h / rows, ind = S * .4, guide = bump(e, .25, .25);
    if (guide > 0) { x.strokeStyle = `rgba(255,255,255,${.3 * guide})`; x.lineWidth = 1; x.setLineDash([2, 4]); x.beginPath(); for (let r = 1; r < rows; r++) { const X = k.L + (r - .5) * ind; x.moveTo(X, rh * r - rh * .15); x.lineTo(X, h); } x.stroke(); x.setLineDash([]); }
    g.forEach((q, i) => {
      const r = Math.min(rows - 1, Math.floor(i / per)), f = g[r * per], o = rows - 1 - r, m = seg(e, .04 + r * .08, .26 + r * .08) * (1 - seg(e, .6 + o * .08, .82 + o * .08));
      const tx = k.L + r * ind + (q.x - f.x + q.w / 2) * s, tb = rh * (r + 1) - rh * .2;
      L(k, i, { oy: B, dx: (tx - cx(k, i)) * m, dy: (tb - B) * m, s: mix(1, s, m) });
    });
  });

  /* TypeScript: red squiggles under the letters, like type errors, straighten one by one as they pass the check */
  W.typescript = () => A(3600, k => {
    const { x, g, S, B, e } = k, on = seg(e, .03, .14) * (1 - seg(e, .86, .97)), y = B + S * .12, wl = S * .11; plain(k); if (on <= 0) return;
    x.lineWidth = Math.max(1.5, S * .024); x.lineCap = 'round';
    g.forEach((q, i) => {
      const fix = seg(e, .22 + .55 * i / g.length, .3 + .55 * i / g.length), a = S * .035 * (1 - fix);
      x.strokeStyle = tint('#ff4d4d', 1 - fix, on * (1 - .55 * fix)); x.beginPath();
      for (let X = q.x; X <= q.x + q.w + .5; X += 2) x.lineTo(X, y + a * Math.sin((X - q.x) / wl * TAU)); x.stroke();
    });
  });

  /* JavaScript: the letters blink out and come back out of order, each on its own delay, like promises resolving */
  W.javascript = () => A(3400, k => {
    const { x, g, S, B, e } = k;
    g.forEach((q, i) => {
      const out = .05 + rnd(i) * .12, due = .32 + rnd(i + 17) * .5, gone = seg(e, out, out + .07), u = clamp((e - due) / .1, 0, 1);
      if (e < due) { if (gone < 1) L(k, i, { a: 1 - gone, s: 1 - gone * .25 }); if (gone > .3) disc(x, cx(k, i), B - S * .06, S * .03 * (.75 + .25 * Math.sin(k.s / 110 + i)), `rgba(255,255,255,${.4 * gone})`); return; }
      L(k, i, { s: back(u), a: Math.min(1, u * 3) });
      if (u < 1) { x.strokeStyle = `rgba(247,223,30,${1 - u})`; x.lineWidth = Math.max(1.5, S * .02); x.beginPath(); x.arc(cx(k, i), B - S * .36, S * (.2 + .25 * u), 0, TAU); x.stroke(); }
    });
  });

  /* SQL: the letters drop into the rows of a table; a highlight scans down like a query; then they rejoin */
  W.sql = () => A(3800, k => {
    const { x, g, S, B, h, e } = k, n = g.length, t0 = h * .06, rh = h * .88 / n, s = Math.min(1, rh * .82 / (S * .74)), x0 = k.L - S * .05, x1 = k.L + k.W + S * .05, cw = (x1 - x0) * .42, tb = seg(e, .1, .28) * (1 - seg(e, .74, .9));
    if (tb > 0) {
      x.strokeStyle = `rgba(255,255,255,${.35 * tb})`; x.lineWidth = 1; x.beginPath();
      for (let r = 0; r <= n; r++) { x.moveTo(x0, t0 + r * rh); x.lineTo(x1, t0 + r * rh); } x.moveTo(x0 + cw, t0); x.lineTo(x0 + cw, t0 + n * rh); x.stroke();
      const hl = seg(e, .3, .34) * (1 - seg(e, .68, .72)), r = Math.min(n - 1, Math.floor(seg(e, .32, .68) * n));
      x.fillStyle = `rgba(51,153,255,${.5 * hl * tb})`; x.fillRect(x0, t0 + r * rh, x1 - x0, rh);
      x.fillStyle = `rgba(255,255,255,${.55 * tb})`; for (let j = 0; j < n; j++) x.fillRect(x0 + cw + S * .06, t0 + j * rh + rh * .4, (x1 - x0 - cw - S * .12) * (.35 + .6 * rnd(j + 3)), rh * .2);
    }
    g.forEach((q, i) => { const d = seg(e, .04 + i * .05, .22 + i * .05) * (1 - seg(e, .72 + (n - 1 - i) * .05, .9 + (n - 1 - i) * .05)); L(k, i, { dx: (x0 + cw / 2 - cx(k, i)) * d, dy: (t0 + i * rh + rh / 2 - (B - S * .36)) * d, s: mix(1, s, d) }); });
  });

  /* C: the C fills with 0s and 1s that shift left, bit by bit, like a register */
  W.c = () => A(3400, k => {
    const { x, w, h, S, e } = k, m = bump(e, .18, .22); if (m <= 0) return plain(k);
    const c = Math.max(7, S * .085), step = Math.floor(k.s / 110), rows = Math.ceil(h / (c * 1.25)), cols = Math.ceil(w / c) + 1;
    x.font = `700 ${c * 1.2}px ui-monospace,Menlo,monospace`; x.fillStyle = ink(k); x.textAlign = 'center';
    for (let r = 0; r < rows; r++) for (let j = 0; j < cols; j++) x.fillText(rnd(r * 733 + j + step) > .5 ? '1' : '0', j * c + c / 2, (r + 1) * c * 1.25);
    x.globalCompositeOperation = 'destination-in'; plain(k); x.globalCompositeOperation = 'source-over'; plain(k, 1 - m * .8);
  });

  /* C#: the # double-jumps over the C, glides down and lands */
  W.csharp = () => A(3400, k => {
    const { x, g, S, B, h, e } = k, m = bump(e, .1, .12), z = mix(1, .62, m), oy = h - S * .02, i = g.length - 1;
    x.save(); zoom(k, z, oy);
    for (let j = 0; j < i; j++) L(k, j);
    const room = (B - S * .727) - (oy - oy / z) - S * .04, H1 = room * .45, H2 = room * .9, d = cx(k, 0) - cx(k, i); let dx = 0, dy = 0, r = 0, sx = 1, sy = 1;
    if (e < .16) { const v = Math.sin(Math.PI * seg(e, .1, .16)); sy = 1 - .2 * v; sx = 1 + .1 * v; }
    else if (e < .32) { const v = (e - .16) / .16; dy = -H1 * Math.sin(v * Math.PI / 2); dx = d * .3 * v; }
    else if (e < .5) { const v = (e - .32) / .18; dy = -mix(H1, H2, Math.sin(v * Math.PI / 2)); dx = d * mix(.3, 1, v); r = -TAU * sm(v); }
    else if (e < .82) { const v = (e - .5) / .32; dy = -H2 * (1 - v); dx = d * (1 - sm(v)); r = .18 * Math.sin(v * TAU * 1.5) * (1 - v); }
    else { const v = Math.sin(Math.PI * seg(e, .82, .92)); sy = 1 - .22 * v; sx = 1 + .14 * v; }
    L(k, i, { oy: B, dx, dy, r, sx, sy }); x.restore();
  });

  /* Java: steam curls up off the letters */
  W.java = () => A(3600, k => {
    const { x, S, B, h, e } = k, m = bump(e, .14, .2), z = mix(1, .7, m), oy = h - S * .03;
    x.save(); zoom(k, z, oy); plain(k);
    if (m > 0) {
      const y0 = B - S * .78, yT = oy - oy / z, n = Math.max(2, Math.min(5, Math.round(k.W / (S * .9)))); x.lineCap = 'round'; x.lineWidth = S * .05;
      for (let j = 0; j < n; j++) {
        const x0 = k.L + k.W * (j + .5) / n, ph = k.s / 900 + j * .37, X = v => x0 + Math.sin(v * 5.5 - ph * 4 + j) * S * .06 * (.3 + v), Y = v => y0 - v * (y0 - yT);
        for (let s = 0; s < 14; s++) { const a = s / 14, b = (s + 1) / 14, al = Math.sin(Math.PI * (((a - ph) % 1) + 1) % 1) * (1 - a * .8) * m; x.strokeStyle = `rgba(255,255,255,${al})`; x.beginPath(); x.moveTo(X(a), Y(a)); x.lineTo(X(b), Y(b)); x.stroke(); }
      }
    }
    x.restore();
  });

  /* Swift: the word swoops in from the side like a bird, with a short trail */
  W.swift = () => A(3000, k => {
    const { g, S, w, e } = k, away = w - k.L + S * .4, from = k.L + k.W + S * .3;
    const pos = (i, e) => { // the whole word flies, each letter a touch behind the one before
      const d = i * .025, v1 = clamp((e - .04 - d) / .24, 0, 1), v2 = clamp((e - .36 - d) / .5, 0, 1);
      if (v1 > 0 && v1 < 1) { const u = v1 * v1; return { dx: u * away, dy: -u * S * .1, r: -.12 * v1 }; }
      if (v2 > 0 && v2 < 1) { const u = 1 - (1 - v2) ** 3; return { dx: -from * (1 - u), dy: Math.sin(Math.PI * u) * S * .1, r: .12 * Math.cos(Math.PI * u) * (1 - u) }; }
      return v1 >= 1 && v2 <= 0 ? { a: 0 } : {};
    };
    for (let j = 4; j >= 1; j--) g.forEach((q, i) => { const p = pos(i, e - j * .014); if (p.dx || p.dy) L(k, i, { ...p, a: (p.a ?? 1) * (.32 - j * .06), f: '#F05138' }); });
    g.forEach((q, i) => L(k, i, pos(i, e)));
  });

  /* ---------- AI ---------- */

  /* Tool calling: a pulse leaves the first letter, calls each letter in turn (it lights up) and comes back with the result */
  W.toolcalling = () => A(3800, k => {
    const { x, g, S, B, e } = k, n = g.length, y = B + S * .12, on = seg(e, .03, .1) * (1 - seg(e, .9, .98)), C = '#5ee7ff'; let f = -1, px = cx(k, 0);
    if (e >= .1 && e < .7) { f = (e - .1) / .6 * (n - 1); const a = Math.floor(f); px = mix(cx(k, a), cx(k, Math.min(n - 1, a + 1)), sm(f - a)); }
    else if (e >= .7 && e < .84) px = mix(cx(k, n - 1), cx(k, 0), sm((e - .7) / .14));
    const flash = e >= .84 ? 1 - seg(e, .84, .95) : 0;
    each(k, i => { const l = f >= 0 ? clamp(1 - Math.abs(f - i) * 1.4, 0, 1) : i === 0 ? flash : 0; return { dy: -l * S * .07, f: tint(C, l, 1, ink(k)) }; });
    if (on <= 0) return;
    x.strokeStyle = `rgba(94,231,255,${.4 * on})`; x.lineWidth = Math.max(1, S * .014); x.beginPath(); x.moveTo(cx(k, 0), y); x.lineTo(cx(k, n - 1), y);
    g.forEach((q, i) => { x.moveTo(cx(k, i), y); x.lineTo(cx(k, i), y - S * .05); }); x.stroke();
    disc(x, px, y, S * (e >= .7 && e < .84 ? .05 : .035) * on, C);
  });

  /* Multi-agent orchestration: the first letter hands out jobs; groups of letters work at the same time and report back */
  W.orchestration = () => A(4000, k => {
    const { x, g, S, B, e } = k, n = g.length, C = '#ffb000', G = 4, grp = i => Math.min(G - 1, Math.floor((i - 1) / ((n - 1) / G))), m0 = cx(k, 0);
    const span = j => { let a = 1e9, b = -1e9; g.forEach((q, i) => { if (i && grp(i) === j) { a = Math.min(a, q.x); b = Math.max(b, q.x + q.w); } }); return [a, b]; };
    const work = j => clamp((e - .3 - j * .02) / .3, 0, 1), arc = (a, b, u) => { const y0 = B - S * .5, yc = B - S * 1.2; return [mix(a, b, u), (1 - u) ** 2 * y0 + 2 * u * (1 - u) * yc + u * u * y0]; };
    each(k, i => {
      if (!i) { const hit = Math.min(1, [0, 1, 2, 3].reduce((s, j) => s + Math.max(0, 1 - Math.abs(e - (.76 + j * .03)) / .03), 0)); return { dy: -S * .06 * hit, f: tint(C, hit, 1, ink(k)) }; }
      const wk = work(grp(i)); return wk > 0 && wk < 1 ? { dy: -Math.abs(Math.sin(k.s / 130 + grp(i) * 1.3 + i * .25)) * S * .05 } : {};
    });
    for (let j = 0; j < G; j++) {
      const [a, b] = span(j), mj = (a + b) / 2, go = clamp((e - .08 - j * .04) / .18, 0, 1), ret = clamp((e - .62 - j * .03) / .14, 0, 1), vis = seg(e, .28, .32) * (1 - seg(e, .86, .94));
      if (go > 0 && go < 1) { const [X, Y] = arc(m0, mj, sm(go)); disc(x, X, Y, S * .035, C); }
      if (ret > 0 && ret < 1) { const [X, Y] = arc(mj, m0, sm(ret)); disc(x, X, Y, S * .035, '#fff'); }
      if (vis > 0) { x.fillStyle = `rgba(255,255,255,${.18 * vis})`; x.fillRect(a, B + S * .1, b - a, S * .035); x.fillStyle = tint(C, 1, vis); x.fillRect(a, B + S * .1, (b - a) * work(j), S * .035); }
    }
  });

  /* MCP: a cable plugs into the word and a pulse runs through M, C and P */
  W.mcp = () => A(3400, k => {
    const { x, g, S, B, h, e } = k, C = '#FF94A6', n = g.length, plug = seg(e, .06, .24) * (1 - seg(e, .8, .94)), f = seg(e, .3, .72) * (n + 2) - 1;
    each(k, i => { const l = clamp(1 - Math.abs(f - i) * 1.2, 0, 1); return { f: tint(C, l, 1, ink(k)), dy: -l * S * .03 }; });
    if (plug <= 0) return;
    const pw = S * .12, ex = g[0].x + g[0].w * .22, ey = B + S * .02, dy = (1 - plug) * S * .6;
    x.strokeStyle = C; x.lineWidth = S * .06; x.lineCap = 'round'; x.beginPath(); x.moveTo(-S * .3, h - S * .03 + dy); x.bezierCurveTo(ex - S * .5, h - S * .03 + dy, ex, h + dy, ex, ey + S * .1 + pw * .8 + dy); x.stroke();
    x.fillStyle = C; rr(x, ex - pw / 2, ey + S * .06 + dy, pw, pw * .9, S * .015); x.fill(); x.fillRect(ex - pw * .32, ey + dy, S * .025, S * .07); x.fillRect(ex + pw * .32 - S * .025, ey + dy, S * .025, S * .07);
  });

  /* Agent memory: the letters fade as if forgotten; a search highlight sweeps across and brings them back */
  W.memory = () => A(3800, k => {
    const { x, S, B, e } = k, hx = mix(k.L - S * .5, k.L + k.W + S * .5, seg(e, .46, .84)), hw = S * .5, hl = seg(e, .44, .48) * (1 - seg(e, .84, .9));
    if (hl > 0) { x.fillStyle = `rgba(255,225,77,${.95 * hl})`; x.fillRect(hx - hw / 2, B - S * .8, hw, S * .92); }
    each(k, i => {
      const t = .06 + rnd(i) * .28, fade = seg(e, t, t + .1), c = cx(k, i), found = c < hx - hw * .3 || e > .86, lit = hl > 0 && Math.abs(c - hx) < hw / 2;
      return lit ? { f: '#111' } : { a: found ? 1 : 1 - .86 * fade, dy: found ? 0 : fade * S * .02 };
    });
  });

  /* Agent runtimes: the word boots: a prompt blinks, then each letter starts like a process, its status dot turning green */
  W.runtimes = () => A(4000, k => {
    const { x, g, S, B, e } = k, n = g.length, dim = seg(e, .02, .08), y = B + S * .14, st = i => .24 + .54 * i / n, vis = seg(e, .14, .22) * (1 - seg(e, .86, .96));
    each(k, i => { const u = clamp((e - st(i)) / .08, 0, 1); return e < st(i) ? { a: 1 - .82 * dim } : { a: mix(.18, 1, u), s: u < 1 ? .9 + .1 * back(u) : 1 }; });
    if (vis > 0) g.forEach((q, i) => { const u = e - st(i); disc(x, cx(k, i), y, S * .032, u < 0 ? `rgba(255,255,255,${.25 * vis})` : u < .06 ? tint('#ffb000', 1, vis) : tint('#3ddc84', 1, vis)); });
    if (e > .08 && e < st(0) && Math.floor(k.s / 260) % 2 === 0) { x.fillStyle = ink(k); x.fillRect(g[0].x - S * .13, B - S * .74, S * .06, S * .86); }
  });

  /* Multi-model systems: four copies of the word in four colours disagree, slightly apart and jittering, then merge into one */
  W.multimodel = () => A(3600, k => {
    const { x, S, e } = k, m = bump(e, .16, .3), C = ['#10a37f', '#4285f4', '#d97757', '#9aa0a6']; if (m <= .002) return plain(k);
    x.globalCompositeOperation = 'lighter';
    C.forEach((c, j) => { const a = j * TAU / 4 + k.s / 1400; each(k, i => ({ f: c, dx: (Math.cos(a) * S * .07 + (rnd(i * 4 + j) - .5) * S * .05 * Math.sin(k.s / 170 + i + j)) * m, dy: (Math.sin(a) * S * .045 + (rnd(i * 4 + j + 99) - .5) * S * .04 * Math.cos(k.s / 150 + i)) * m, r: (rnd(i + j * 7) - .5) * .2 * m })); });
    x.globalCompositeOperation = 'source-over';
  });

  /* Speech pipelines: the letters stretch tall and short with the levels of a voice */
  W.speech = () => A(3400, k => {
    const { S, B, e } = k, m = bump(e, .12, .18), t = k.s / 1000;
    each(k, i => { const v = Math.abs(Math.sin(t * 9 + i * .8)) * (.55 + .45 * Math.sin(t * 2.3 + i * .35)) * (.6 + .4 * Math.sin(t * 5.1 + i * 1.7)), sy = clamp(1 + (v * 1.3 - .45) * m, .3, 1.24); return { oy: B - S * .3, sy, sx: 1 + (1 - sy) * .12 }; });
  });

  /* Running models locally: a bar loads the weights under the word, then the letters light up as it runs */
  W.local = () => A(3600, k => {
    const { x, S, B, e } = k, n = k.g.length, dim = seg(e, .03, .1), load = seg(e, .1, .48), bar = seg(e, .08, .12) * (1 - seg(e, .82, .94)), C = '#8c8cff', y = B + S * .12, hg = Math.max(3, S * .04);
    each(k, i => { const t = .48 + .28 * i / n, u = clamp((e - t) / .08, 0, 1), glow = u * (1 - seg(e, t + .06, t + .18)); return { a: e < t ? 1 - .7 * dim : mix(.3, 1, u), f: tint(C, glow, 1, ink(k)) }; });
    if (bar > 0) { x.fillStyle = `rgba(255,255,255,${.18 * bar})`; rr(x, k.L, y, k.W, hg, hg / 2); x.fill(); x.fillStyle = tint(C, 1, bar); rr(x, k.L, y, k.W * load, hg, hg / 2); x.fill(); }
  });

  /* Image generation: the word starts as noise and denoises into sharp letters, step by step */
  W.imagegen = () => {
    let M = null;
    return A(3800, k => {
      const { x, S, e } = k, steps = 12, u = seg(e, .2, .92), sg = e < .2 ? sm(e / .14) : 1 - Math.floor(u * steps) / steps;
      if (k.fresh || !M) M = mask(k, Math.max(4, Math.round(S * .045))); // here, before any early return: a turn's first frame always rebuilds it
      if (sg <= 0) return plain(k);
      const st = e < .2 ? Math.floor(k.s / 70) : Math.floor(u * steps), { gw, gh, c, a } = M;
      if ('filter' in x && sg > .05) x.filter = `blur(${(sg * S * .05).toFixed(1)}px)`; plain(k, 1 - sg); if ('filter' in x) x.filter = 'none';
      x.fillStyle = ink(k);
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const v = rnd(j * 977 + i * 13 + st * 7919) * sg * (.35 + .65 * a[j * gw + i]); if (v > .06) { x.globalAlpha = v; x.fillRect(i * c, j * c, c, c); } }
      x.globalAlpha = 1;
    });
  };

  /* Multi-agent simulation: two identical copies of the word start together and drift apart, each its own way */
  W.simulation = () => A(3800, k => {
    const { x, g, S, B, e } = k, m = bump(e, .2, .3), t = k.s / 1000; if (m <= .002) return plain(k);
    const drift = (i, s) => ({ dx: (Math.sin(t * (1.1 + rnd(i + s) * .8) + rnd(i * 3 + s) * 6) * S * .09 + (s ? 1 : -1) * S * .05) * m, dy: Math.sin(t * (1.7 + rnd(i + s * 9)) + i) * S * .07 * m, r: Math.sin(t * 1.3 + i * (s ? 1.1 : .7)) * .14 * m });
    each(k, i => drift(i, 0));
    x.lineWidth = Math.max(1, S * .014); x.strokeStyle = tint(ink(k), 1, Math.min(1, m * 4)); x.font = type(S); x.textAlign = 'center';
    g.forEach((q, i) => { const d = drift(i, 1); x.save(); x.translate(cx(k, i) + d.dx, B - S * .36 + d.dy); x.rotate(d.r); x.strokeText(q.c, 0, S * .36); x.restore(); });
  });

  /* ---------- Machine learning ---------- */

  /* Computer vision: a detection box, with a label and a confidence score, jumps from letter to letter, tracking */
  W.vision = () => A(4200, k => {
    const { x, g, S, B, e } = k, n = g.length, C = '#00e676', hops = 6, u = seg(e, .08, .84) * hops, j = Math.min(hops - 1, Math.floor(u)), f = u - j, vis = seg(e, .04, .1) * (1 - seg(e, .84, .92));
    plain(k); if (vis <= 0) return;
    const pick = j => Math.floor(rnd(j * 31 + 7) * n), box = i => { const q = g[i], up = tall(q.c) ? .77 : .59, dn = /[gjpqy]/.test(q.c) ? .23 : .04; return [q.x - S * .04, B - S * up, q.w + S * .08, S * (up + dn)]; };
    const a = box(pick(Math.max(0, j - 1))), b = box(pick(j)), s = j ? sm(f / .35) : 1, r = a.map((v, i) => mix(v, b[i], s)), jit = Math.sin(k.s / 60) * S * .006;
    x.globalAlpha = vis; x.strokeStyle = C; x.lineWidth = Math.max(2, S * .022); x.strokeRect(r[0] + jit, r[1], r[2], r[3]);
    const lab = `${g[pick(j)].c.toLowerCase()} ${(.86 + rnd(j + 5) * .13).toFixed(2)}`, fs = Math.max(11, S * .1); x.font = `700 ${fs}px Inter,system-ui,sans-serif`; const lw = x.measureText(lab).width + fs * .6;
    x.fillStyle = C; x.fillRect(r[0] + jit - x.lineWidth / 2, r[1] - fs * 1.3, lw, fs * 1.3); x.fillStyle = '#000'; x.textAlign = 'left'; x.fillText(lab, r[0] + jit + fs * .25, r[1] - fs * .32); x.globalAlpha = 1;
  });

  /* Reinforcement learning: a letter falls off the line and keeps trying to jump back on; it misses, misses, then lands every time */
  W.rl = () => A(4400, k => {
    const { x, g, S, B, h, e } = k, i = Math.floor(g.length * .55), low = h - B - 2 + S * .19, line = seg(e, .04, .1) * (1 - seg(e, .9, .97)), C = '#3ddc84', jump = (u, peak, end) => mix(low, end, u) - 4 * peak * u * (1 - u);
    if (line > 0) { x.strokeStyle = `rgba(255,255,255,${.3 * line})`; x.lineWidth = 1; x.beginPath(); x.moveTo(k.L, B + 1); x.lineTo(k.L + k.W, B + 1); x.stroke(); }
    let dy = 0;
    if (e > .06 && e < .16) dy = low * ((e - .06) / .1) ** 2;
    else if (e >= .16 && e < .34) dy = jump((e - .16) / .18, low * .5, low);
    else if (e >= .34 && e < .52) dy = jump((e - .34) / .18, low * .85, low);
    else if (e >= .52 && e < .7) dy = jump((e - .52) / .18, low * .55, 0);
    else if (e >= .7 && e < .9) { const u = ((e - .7) / .1) % 1; dy = -4 * S * .12 * u * (1 - u); }
    const s = mix(1, .5, clamp(dy / low, 0, 1)); // the lower it is, the smaller: it fell away from the line
    each(k, j => j === i ? { dy, s } : {});
    if (e >= .7 && e < .995) { const age = ((e - .7) % .1) / .1, fs = Math.max(10, S * .14); x.font = `800 ${fs}px Inter,system-ui,sans-serif`; x.fillStyle = tint(C, 1, 1 - age); x.textAlign = 'center'; x.fillText('+1', cx(k, i) + g[i].w * .5 + fs * .6, B - S * .62 - age * S * .12); }
  });

  /* Clustering: the letters burst into points, gather into coloured clusters, then fall back into the word */
  W.clustering = () => {
    let P = null; const C = ['#A6BE39', '#F1502F', '#7aa7ff'];
    return A(4200, k => {
      const { x, w, h, S, e } = k;
      if (k.fresh || !P) {
        const M = mask(k, Math.max(4, S * .055)); P = [];
        for (let j = 0; j < M.gh; j++) for (let i = 0; i < M.gw; i++) if (M.a[j * M.gw + i] > .5) {
          const n = P.length, c = Math.floor(rnd(n * 3.7) * 3), ang = rnd(n + .5) * TAU, rad = Math.sqrt(rnd(n * 1.9)) * Math.min(h * .36, S * .32);
          P.push({ x: (i + .5) * M.c, y: (j + .5) * M.c, bx: rnd(n * 7.3) * w, by: rnd(n * 5.1) * h, cx: w * (.2 + .3 * c) + Math.cos(ang) * rad, cy: h * (.45 + .1 * (c - 1)) + Math.sin(ang) * rad * .7, c, r: M.c * .42 });
        }
      }
      const dot = seg(e, .02, .08) * (1 - seg(e, .92, .98)), b = seg(e, .08, .28), gt = seg(e, .3, .55), hb = back(seg(e, .64, .9)), col = gt * (1 - seg(e, .62, .74));
      if (dot < 1) plain(k, 1 - dot); if (dot <= 0) return;
      P.forEach(p => { const X = mix(mix(mix(p.x, p.bx, b), p.cx, gt), p.x, hb), Y = mix(mix(mix(p.y, p.by, b), p.cy, gt), p.y, hb); disc(x, X, Y, p.r, col > 0 ? tint(C[p.c], col, dot, ink(k)) : tint(ink(k), 1, dot)); });
    });
  };

  /* ---------- Software ---------- */

  /* Backends and APIs: requests fly into the word from the left; responses fly out to the right with a small 200 */
  W.backend = () => A(3800, k => {
    const { x, g, S, B, w, e } = k, n = g.length, y = B + S * .12, C = '#3ddc84', bob = new Array(n).fill(0);
    [.06, .26, .46].forEach(t0 => {
      const u = (e - t0) / .42; if (u <= 0 || u >= 1) return;
      const X = mix(-S * .1, w + S * .1, u), out = X > k.L + k.W;
      g.forEach((q, i) => bob[i] = Math.max(bob[i], clamp(1 - Math.abs(X - cx(k, i)) / (S * .35), 0, 1)));
      x.strokeStyle = out ? tint(C, 1, .8) : 'rgba(255,255,255,.75)'; x.lineWidth = Math.max(2, S * .03); x.beginPath(); x.moveTo(X - S * .3, y); x.lineTo(X, y); x.stroke();
      disc(x, X, y, S * .05, out ? C : '#fff');
      if (out) { const fs = Math.max(11, S * .13); x.font = `800 ${fs}px Inter,system-ui,sans-serif`; x.fillStyle = C; x.textAlign = 'left'; x.fillText('200', X - S * .1, y - S * .06); }
    });
    each(k, i => ({ dy: -bob[i] * S * .07 }));
  });

  /* Real time: every letter moves in exact sync, and your pointer moves them all at once */
  W.realtime = () => {
    let rot = 0, lift = 0;
    return A(3200, (k, t, p) => {
      const { x, g, S, B, e } = k, m = bump(e, .12, .2), C = '#8f86ff', ph = k.s / 1000 * TAU * 1.1, you = p.you && p.in;
      rot = mix(rot, you ? clamp((p.x - k.w / 2) / k.w, -.5, .5) * .5 : Math.sin(ph * .5) * .14, .2); lift = mix(lift, you ? clamp((p.y - k.h / 2) / k.h, -.5, .5) * S * .12 : Math.sin(ph) * S * .06, .2);
      each(k, () => ({ r: rot * m, dy: lift * m }));
      const on = m * (1 - (k.s % 500) / 500); if (on > .02) g.forEach((q, i) => disc(x, cx(k, i), B + S * .14, S * .03, tint(C, 1, on)));
    });
  };

  /* Testing: a tick appears under each letter, green one after another; one fails red, then passes */
  W.testing = () => A(4000, k => {
    const { x, g, S, B, e } = k, n = g.length, F = Math.floor(n * .6), y = B + S * .135, r = S * .065, ok = '#3ddc84', no = '#ff4d4d', vis = seg(e, .03, .08) * (1 - seg(e, .88, .96)), run = i => .1 + .5 * i / n, fix = .72;
    each(k, i => { if (i !== F) return; const s = e - run(i); return s > 0 && s < .12 && e < fix ? { dx: Math.sin(k.s / 25) * S * .025, f: tint(no, .6, 1, ink(k)) } : s > 0 && e < fix ? { f: tint(no, .35, 1, ink(k)) } : {}; });
    if (vis <= 0) return;
    x.lineWidth = Math.max(2, S * .025); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = vis;
    g.forEach((q, i) => {
      const c = cx(k, i), done = e >= run(i), rerun = i === F && e >= fix - .06 && e < fix, bad = i === F && done && e < fix;
      if (!done || rerun) { x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(c, y, r * .8, 0, TAU); x.stroke(); }
      else if (bad) { x.strokeStyle = no; x.beginPath(); x.moveTo(c - r * .6, y - r * .6); x.lineTo(c + r * .6, y + r * .6); x.moveTo(c + r * .6, y - r * .6); x.lineTo(c - r * .6, y + r * .6); x.stroke(); }
      else { x.strokeStyle = ok; x.beginPath(); x.moveTo(c - r * .7, y); x.lineTo(c - r * .15, y + r * .55); x.lineTo(c + r * .75, y - r * .6); x.stroke(); }
    });
    x.globalAlpha = 1;
  });

  /* Servers and shipping: the letters pack into a container, it slides away, and comes back unpacked */
  W.shipping = () => A(3800, k => {
    const { x, S, B, w, e } = k, C = '#2496ED', pk = seg(e, .04, .2) * (1 - seg(e, .74, .9)), box = seg(e, .14, .22) * (1 - seg(e, .72, .8)), s = mix(1, .4, pk), mid = k.L + k.W / 2, my = B - S * .36;
    const far = w * .5 + k.W * .2 + S, off = e < .48 ? seg(e, .26, .46) * far : -(1 - seg(e, .5, .7)) * far;
    if (box > 0) {
      const cw = k.W * s + S * .2, ch = S * .727 * s + S * .18; x.globalAlpha = box; x.fillStyle = C; rr(x, mid + off - cw / 2, my - ch / 2, cw, ch, S * .03); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = Math.max(1, S * .012); x.beginPath(); for (let j = 1; j < 12; j++) { const X = mid + off - cw / 2 + cw * j / 12; x.moveTo(X, my - ch / 2 + S * .03); x.lineTo(X, my + ch / 2 - S * .03); } x.stroke(); x.globalAlpha = 1;
    }
    each(k, i => ({ dx: mid + (cx(k, i) - mid) * s - cx(k, i) + off, s }));
  });

  /* Privacy: bars cover the letters; they lift only where you point (or where a sweep goes, with no pointer) */
  W.privacy = () => {
    let up = null;
    return A(3800, (k, t, p) => {
      const { x, g, S, B, e } = k, n = g.length; if (k.fresh || !up) up = g.map(() => 0);
      plain(k);
      const ptr = p.you && p.in ? p.x : e > .3 && e < .78 ? mix(k.L - S * .3, k.L + k.W + S * .3, (e - .3) / .48) : -1e4;
      g.forEach((q, i) => {
        const cover = seg(e, .04 + .12 * i / n, .1 + .12 * i / n) * (1 - seg(e, .82 + .1 * i / n, .88 + .1 * i / n)); up[i] = mix(up[i], clamp(1 - Math.abs(ptr - cx(k, i)) / (S * .45), 0, 1), .25);
        if (cover <= 0) return; x.globalAlpha = cover; x.fillStyle = '#3a3a3a'; x.fillRect(q.x - S * .01, B - S * .78, (q.w + S * .02 + .5) * Math.min(1, cover * 1.2), S * .9 * (1 - up[i] * .9));
      });
      x.globalAlpha = 1;
    });
  };

  /* Algorithms: the letters sort themselves alphabetically by swapping neighbours, then go back */
  W.algorithms = () => {
    let O = null;
    return A(4400, k => {
      const { g, S, e } = k, n = g.length, ls = -.024 * S;
      if (k.fresh || !O) { const o = g.map((q, i) => i), key = i => g[i].c.toLowerCase(); O = [o.slice()]; for (let a = 0; a < n; a++) for (let b = 0; b < n - 1 - a; b++) if (key(o[b]) > key(o[b + 1])) { [o[b], o[b + 1]] = [o[b + 1], o[b]]; O.push(o.slice()); } }
      const m = O.length - 1; if (!m || e < .06 || e > .94) return plain(k);
      const lay = ord => { const X = []; let at = k.L; ord.forEach(i => { X[i] = at + g[i].w / 2; at += g[i].w + ls; }); return X; };
      const f = e < .5 ? seg(e, .06, .44) * m : (1 - seg(e, .56, .94)) * m, a = Math.min(m - 1, Math.floor(f)), u = sm(f - a), X0 = lay(O[a]), X1 = lay(O[a + 1]);
      each(k, i => { const d = X1[i] - X0[i], mv = Math.abs(d) > .5 && u > 0 && u < 1; return { dx: mix(X0[i], X1[i], u) - cx(k, i), dy: mv ? Math.sin(Math.PI * u) * S * .12 * Math.sign(d) : 0, f: mv ? '#ffb000' : ink(k) }; });
    });
  };

  /* ---------- Sound ---------- */

  /* Signal processing: a wave runs along the baseline and every letter rides it, then the wave is filtered smooth */
  W.dsp = () => A(3800, k => {
    const { x, S, B, w, e } = k, env = bump(e, .14, .18), nz = 1 - seg(e, .36, .7), t = k.s / 1000, C = '#4dd0ff', amp = S * .075;
    const wave = X => amp * env * (Math.sin(X / (S * .9) * TAU - t * 5) + nz * (.55 * Math.sin(X / (S * .19) * TAU + t * 13) + .35 * Math.sin(X / (S * .11) * TAU - t * 19))) / (1 + nz * .9);
    if (env > 0) { x.strokeStyle = tint(C, 1, .9 * env); x.lineWidth = Math.max(1.5, S * .02); x.beginPath(); for (let X = 0; X <= w; X += 2) x.lineTo(X, B + S * .13 + wave(X)); x.stroke(); }
    each(k, i => ({ dy: wave(cx(k, i)) }));
  });

  /* Music theory: a stave appears behind; the letters step up and down in thirds, and a third above each one joins in */
  W.music = () => A(4000, k => {
    const { x, g, S, B, e } = k, m = bump(e, .14, .18), sp = S * .16, mid = B - S * .36, C = '#F59E0B', beat = Math.floor(k.s / 260), f = (k.s % 260) / 260, z = mix(1, .5, m), harm = seg(e, .34, .44) * (1 - seg(e, .72, .82));
    if (m > 0) { x.strokeStyle = `rgba(255,255,255,${.35 * m})`; x.lineWidth = 1; x.beginPath(); for (let j = -2; j <= 2; j++) { x.moveTo(0, mid + j * sp); x.lineTo(k.w, mid + j * sp); } x.stroke(); }
    const step = (i, b) => Math.round(1.4 * Math.sin(i * .9 + b * .75)), up = i => -mix(step(i, beat - 1), step(i, beat), sm(f / .35)) * sp * m;
    if (harm > 0) g.forEach((q, i) => L(k, i, { s: z, dy: up(i) - sp * harm, a: .9 * harm, f: C }));
    each(k, i => ({ s: z, dy: up(i) }));
  });

  /* ---------- Hardware ---------- */

  /* Electronics: a current runs through the letters like a circuit trace, lighting each one as it passes */
  W.electronics = () => A(3800, k => {
    const { x, g, S, B, w, e } = k, env = seg(e, .04, .12) * (1 - seg(e, .86, .96)), y = B + S * .13, sx = mix(-S * .2, w + S * .2, seg(e, .14, .84)), C = '#36d27a', T = '#1f8a55';
    if (env > 0) {
      x.strokeStyle = tint(T, 1, env); x.lineWidth = Math.max(1.5, S * .022); x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); g.forEach((q, i) => { x.moveTo(cx(k, i), y); x.lineTo(cx(k, i), B - S * .02); }); x.stroke();
      g.forEach((q, i) => disc(x, cx(k, i), B - S * .02, S * .025, tint(T, 1, env)));
      x.save(); x.shadowColor = C; x.shadowBlur = S * .12; disc(x, sx, y, S * .04, tint('#c9ffdc', 1, env)); x.restore();
    }
    each(k, i => { const d = sx - cx(k, i); return { f: tint(C, (d < 0 ? 0 : Math.exp(-d / (S * .5))) * env, 1, ink(k)) }; });
  });

  /* Robots: the letters move in small stiff steps, like servos, and one red eye scans along them */
  W.robots = () => A(4000, k => {
    const { x, S, B, e } = k, m = bump(e, .1, .16), beat = Math.floor(k.s / 380), q4 = Math.floor(Math.min(1, (k.s % 380) / 90) * 4) / 4, vis = seg(e, .08, .16) * (1 - seg(e, .82, .9));
    const pose = (i, b) => [Math.round((rnd(i * 13 + b) - .5) * 2) * .14, Math.round((rnd(i * 7 + b * 3) - .5) * 2) * S * .05];
    each(k, i => { const a = pose(i, beat - 1), b = pose(i, beat); return { oy: B, r: mix(a[0], b[0], q4) * m, dy: mix(a[1], b[1], q4) * m }; });
    if (vis > 0) { const ex = k.L + k.W * (.5 - .5 * Math.cos(k.s / 1400 * TAU)); x.save(); x.globalAlpha = vis; x.shadowColor = '#ff2a2a'; x.shadowBlur = S * .25; disc(x, ex, B - S * .38, S * .075, '#ff2a2a'); disc(x, ex, B - S * .38, S * .03, '#ffd6d6'); x.restore(); }
  });

  /* ---------- Design ---------- */

  /* Interface design: a selection box with handles snaps around the word, as in a design tool, and resizes it */
  W.ui = () => A(4000, k => {
    const { x, S, B, e } = k, C = '#0d99ff', sel = seg(e, .06, .1) * (1 - seg(e, .84, .9)), drag = seg(e, .2, .34) * (1 - seg(e, .5, .64)), z = 1 - .2 * drag, ax = k.L, ay = B - S * .727;
    x.save(); x.translate(ax, ay); x.scale(z, z); x.translate(-ax, -ay); plain(k); x.restore(); if (sel <= 0) return;
    const pad = S * .05, r = [ax - pad, ay - pad, k.W * z + pad * 2, S * .747 * z + pad * 2], hs = Math.max(6, S * .05), grow = 1 + .12 * (1 - sel);
    x.globalAlpha = sel; x.save(); x.translate(r[0] + r[2] / 2, r[1] + r[3] / 2); x.scale(grow, grow); x.translate(-r[0] - r[2] / 2, -r[1] - r[3] / 2);
    x.strokeStyle = C; x.lineWidth = Math.max(1.5, S * .012); x.strokeRect(r[0], r[1], r[2], r[3]);
    for (const [u, v] of [[0, 0], [.5, 0], [1, 0], [0, .5], [1, .5], [0, 1], [.5, 1], [1, 1]]) { const X = r[0] + r[2] * u - hs / 2, Y = r[1] + r[3] * v - hs / 2; x.fillStyle = '#fff'; x.fillRect(X, Y, hs, hs); x.strokeRect(X, Y, hs, hs); }
    x.restore();
    const lb = seg(e, .18, .22) * (1 - seg(e, .64, .7)), fs = Math.max(11, S * .09), px = r[0] + r[2], py = r[1] + r[3];
    const room = k.h - py - hs - 1; // under the selection, inside the word's box: on a small line there is no room for the label
    if (lb > 0 && room >= fs * 1.5) { const lab = `${Math.round(k.W * z)} × ${Math.round(S * .727 * z)}`; x.font = `600 ${fs}px Inter,system-ui,sans-serif`; const lw = x.measureText(lab).width + fs; x.globalAlpha = sel * lb; x.fillStyle = C; rr(x, r[0] + r[2] / 2 - lw / 2, py + hs, lw, fs * 1.5, fs * .3); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(lab, r[0] + r[2] / 2, py + hs + fs * 1.08); }
    const cs = Math.min(fs, (k.h - py - 1) / 1.65); // the pointer, as big as fits
    if (cs >= 5 && (drag > 0 || (e > .16 && e < .7))) { x.globalAlpha = sel; x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py + cs * 1.6); x.lineTo(px + cs * .45, py + cs * 1.2); x.lineTo(px + cs * 1.1, py + cs * 1.2); x.closePath(); x.fill(); x.stroke(); }
    x.globalAlpha = 1;
  });

  /* Brand identity: the word tries on colourways, swatch by swatch, and settles on one */
  W.brand = () => A(4200, k => {
    const { x, w, h, e } = k, CW = [['#A6BE39', '#FAFAF7'], ['#F1502F', '#FAFAF7'], ['#FAFAF7', '#2B2B2B'], ['#2B2B2B', '#A6BE39'], ['#A6BE39', '#2B2B2B']], out = seg(e, .88, .97);
    plain(k);
    [.06, .22, .38, .54, .7].forEach((t, j) => { const u = seg(e, t, t + .07); if (u <= 0) return; x.save(); x.beginPath(); x.rect(0, 0, w * u, h); x.clip(); x.fillStyle = CW[j][0]; x.fillRect(0, 0, w, h); plain(k, 1, CW[j][1]); x.restore(); });
    if (out > 0) { x.save(); x.beginPath(); x.rect(0, 0, w * out, h); x.clip(); x.clearRect(0, 0, w, h); plain(k); x.restore(); }
  });

  /* Typography: guides appear (baseline, x-height, cap height) and the weight flows from hairline to black and back */
  W.type = () => A(4200, k => {
    const { x, S, B, w, e } = k, gd = seg(e, .04, .14) * (1 - seg(e, .84, .94));
    if (gd > 0) { x.strokeStyle = tint('#ff3d8b', 1, .9 * gd); x.lineWidth = 1; x.beginPath(); [0, .546, .727].forEach(v => { const y = Math.round(B - S * v) + .5; x.moveTo(0, y); x.lineTo(w, y); }); x.stroke(); }
    const wt = e < .14 ? 800 : e < .46 ? mix(800, 100, sm((e - .14) / .32)) : e < .8 ? mix(100, 900, sm((e - .46) / .34)) : mix(900, 800, sm((e - .8) / .1));
    each(k, () => ({ wt: Math.round(wt) }));
  });

  /* Motion: the letters bounce one after another, with squash, stretch and overshoot */
  W.motion = () => A(3400, k => {
    const { S, B, e } = k;
    each(k, i => {
      const u = (e - .06 - i * .07) / .5; if (u <= 0 || u >= 1) return;
      let sx = 1, sy = 1, dy = 0;
      if (u < .14) { const v = Math.sin(u / .14 * Math.PI); sy = 1 - .2 * v; sx = 1 + .14 * v; }
      else if (u < .54) { const v = (u - .14) / .4, st = Math.abs(Math.cos(v * Math.PI)) * Math.min(1, v * 8, (1 - v) * 8); dy = -Math.sin(v * Math.PI) * S * .11; sy = 1 + .1 * st; sx = 1 - .07 * st; }
      else if (u < .64) { const v = Math.sin((u - .54) / .1 * Math.PI); sy = 1 - .26 * v; sx = 1 + .18 * v; }
      else { const v = (u - .64) / .36, d = Math.exp(-v * 5) * Math.sin(v * TAU * 1.5); sy = 1 + .14 * d; sx = 1 - .08 * d; }
      return { oy: B, sx, sy, dy };
    });
  });

  /* Pixel art: the word breaks into chunky pixels, gets chunkier, then sharpens back */
  W.pixel = () => {
    const got = new Map();
    return A(3400, k => {
      const { x, w, h, S, e } = k, F = [0, .02, .04, .07, .1, .13, .1, .07, .04, .02, 0], c = Math.round(S * F[Math.min(F.length - 1, Math.floor(e * F.length))]);
      if (k.fresh) got.clear(); if (c < 2) return plain(k);
      if (!got.has(c)) {
        const gw = Math.ceil(w / c), gh = Math.ceil(h / c), o = document.createElement('canvas'); o.width = gw; o.height = gh; const ox = o.getContext('2d', { willReadFrequently: true });
        ox.scale(1 / c, 1 / c); ox.font = type(S); ox.fillStyle = ink(k); k.g.forEach(q => ox.fillText(q.c, q.x, k.B));
        const d = ox.getImageData(0, 0, gw, gh); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 100 ? 255 : 0; ox.putImageData(d, 0, 0); got.set(c, o);
      }
      x.imageSmoothingEnabled = false; x.drawImage(got.get(c), 0, 0, Math.ceil(w / c) * c, Math.ceil(h / c) * c); x.imageSmoothingEnabled = true;
    });
  };

  /* Maps and 3D: the word wraps around a turning globe and comes back round to face you */
  W.maps = () => A(4400, k => {
    const { x, g, S, B, e } = k, m = bump(e, .2, .2), rot = TAU * sm(seg(e, .2, .8)), C0 = k.L + k.W / 2, my = B - S * .36, R = Math.min(k.h * .48, k.W * .35), Rw = k.W / TAU * 1.05, s = mix(1, Math.min(1, R / Rw * 1.1), m); // letters shrink to the globe's size, so they sit side by side round it
    if (m > 0) {
      x.strokeStyle = tint('#FFB000', 1, .55 * m); x.lineWidth = Math.max(1, S * .012);
      x.beginPath(); x.ellipse(C0, my, R, R, 0, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(C0, my, R, R * .35, 0, 0, TAU); x.stroke();
      for (let j = 0; j < 4; j++) { x.beginPath(); x.ellipse(C0, my, Math.abs(Math.cos(j * Math.PI / 4 + rot)) * R + .01, R, 0, 0, TAU); x.stroke(); }
    }
    g.map((q, i) => { const th = (cx(k, i) - C0) / Rw + rot, z = Math.cos(th); return { i, z, X: mix(cx(k, i), C0 + R * Math.sin(th), m), sx: mix(1, z, m) * s, a: z < 0 ? mix(1, .25, m) : 1 }; })
      .sort((a, b) => a.z - b.z).forEach(p => L(k, p.i, { dx: p.X - cx(k, p.i), sx: Math.abs(p.sx) < .02 ? .02 : p.sx, sy: s, a: p.a }));
  });

  /* ---------- Games and stories ---------- */

  /* Game design: a tiny player runs along the tops of the letters and jumps the gaps */
  W.gamedesign = () => {
    let PL = null;
    return A(4400, k => {
      const { x, g, S, B, e } = k, C = '#ff5a5f', sz = Math.max(8, S * .11), edge = S * .03;
      if (k.fresh || !PL) { PL = []; g.forEach(q => { const t = B - S * (tall(q.c) ? .727 : .546), l = PL[PL.length - 1]; if (l && Math.abs(l.top - t) < 1 && q.x - l.b < S * .06) l.b = q.x + q.w; else PL.push({ a: q.x, b: q.x + q.w, top: t }); }); }
      const X = mix(k.L - S * .25, k.L + k.W + S * .35, clamp((e - .06) / .84, 0, 1)); let Y = PL[0].top, on = PL.findIndex(p => X >= p.a + edge && X <= p.b - edge);
      if (on >= 0) Y = PL[on].top;
      else { const j = PL.findIndex(p => p.a + edge > X), p0 = j < 0 ? PL[PL.length - 1] : PL[j - 1], p1 = j < 0 ? null : PL[j]; if (p0 && p1) { const a = p0.b - edge, b = p1.a + edge, v = clamp((X - a) / (b - a), 0, 1); Y = mix(p0.top, p1.top, v) - Math.sin(Math.PI * v) * S * (.08 + Math.abs(p1.top - p0.top) / S * .4); } else if (p0) Y = p0.top; }
      Y = Math.max(Y, sz + 2); // a jump never leaves the top of the box
      const vis = seg(e, .04, .08) * (1 - seg(e, .9, .94)), dip = vis && on >= 0 ? S * .015 : 0;
      each(k, i => { const q = g[i]; return dip && X >= q.x && X <= q.x + q.w ? { dy: dip } : {}; });
      if (vis <= 0) return;
      const bob = on >= 0 ? Math.abs(Math.sin(k.s / 70)) * sz * .15 : 0; x.globalAlpha = vis; x.fillStyle = C; x.fillRect(X - sz / 2, Y - sz - bob + dip, sz, sz); x.fillStyle = '#fff'; x.fillRect(X + sz * .1, Y - sz * .78 - bob + dip, sz * .2, sz * .2); x.globalAlpha = 1;
    });
  };

  /* Physics: the letters drop, topple and pile up, then fly back into place */
  W.physics = () => A(4200, k => {
    const { g, S, B, h, e } = k, floor = h - 1;
    each(k, i => {
      const q = g[i], t0 = .05 + rnd(i) * .14, u = clamp((e - t0) / .32, 0, 1); if (u <= 0) return;
      const dir = rnd(i * 5) > .5 ? 1 : -1, px = dir > 0 ? q.x + q.w : q.x, drop = Math.min(1, u * 2.4) ** 2 * (floor - B - S * .02), tp = clamp((u - .3) / .7, 0, 1);
      const ang = dir * (Math.PI / 2 * Math.min(1, tp * tp * 2.2) - (tp > .67 ? Math.sin((tp - .67) / .33 * Math.PI) * .18 : 0)), amt = 1 - back(seg(e, .7 + rnd(i + 3) * .1, .86 + rnd(i + 3) * .1));
      return { ox: px, oy: B, dy: drop * amt, r: ang * amt };
    });
  });

  /* Interactive fiction: an @ walks from letter to letter, like a player through rooms, lighting each one */
  W.fiction = () => A(4400, k => {
    const { x, g, S, B, e } = k, n = g.length, C = '#f0c060', dim = seg(e, .02, .08), at = Math.floor((e - .1) / .74 * (n + 1)) - 1, done = e > .88;
    each(k, i => ({ a: done || i < at ? 1 : i === at ? .22 : 1 - .8 * dim }));
    if (e <= .1 || at >= n || done) return;
    const X = at < 0 ? g[0].x - S * .3 : cx(k, at), fs = S * .46;
    if (at >= 0) { x.strokeStyle = tint(C, 1, .6); x.lineWidth = Math.max(1, S * .012); x.strokeRect(g[at].x - S * .02, B - S * .76, g[at].w + S * .04, S * .8); }
    x.font = `700 ${fs}px ui-monospace,Menlo,monospace`; x.fillStyle = C; x.textAlign = 'center'; x.fillText('@', X, B - S * .2);
  });

  /* ---------- People ---------- */

  /* Teaching: one letter raises a hand; the others turn to it, then stand a little taller */
  W.teaching = () => A(4200, k => {
    const { x, g, S, B, h, e } = k, n = g.length, hi = Math.min(n - 1, Math.floor(n * .62)), m = bump(e, .08, .1), z = mix(1, .84, m), oy = h - S * .02;
    const arm = seg(e, .12, .24) * (1 - seg(e, .72, .82)), turn = seg(e, .28, .4) * (1 - seg(e, .76, .86)), up = seg(e, .46, .58) * (1 - seg(e, .76, .86)), sy = 1 + .08 * up;
    x.save(); zoom(k, z, oy);
    each(k, i => i === hi ? { oy: B, sy } : { oy: B, r: Math.sign(hi - i) * .13 * turn, sy });
    if (arm > 0) { const q = g[hi], ax = q.x + q.w * .78, ay = B - top(k, hi) * .92 * sy, ex = ax + S * .06, ey = ay - S * .32 * arm; x.strokeStyle = ink(k); x.lineWidth = Math.max(2, S * .05); x.lineCap = 'round'; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ex, ey); x.stroke(); disc(x, ex, ey, S * .05 * arm, ink(k)); }
    x.restore();
  });

  /* Starting a company: the word grows up from the baseline like a plant, from a seed to full height */
  W.company = () => A(4400, k => {
    const { x, g, S, B, e } = k, n = g.length, G = '#A6BE39', shrink = seg(e, .04, .16);
    g.forEach((q, i) => {
      const t0 = .22 + .4 * i / n, u = clamp((e - t0) / .3, 0, 1), c = cx(k, i), tp = top(k, i);
      if (e < t0) { if (shrink < 1) L(k, i, { oy: B, sy: 1 - shrink, sx: 1 - shrink * .3 }); if (shrink > .2) { x.fillStyle = tint('#c8a46a', 1, shrink); x.beginPath(); x.ellipse(c, B - S * .025, S * .045, S * .03, 0, 0, TAU); x.fill(); } return; }
      const stem = sm(u / .4), grow = sm((u - .25) / .75), leaves = sm(u / .5) * (1 - sm((u - .7) / .3));
      if (grow < 1) { x.strokeStyle = tint(G, 1, 1 - grow); x.lineWidth = Math.max(1.5, S * .025); x.beginPath(); x.moveTo(c, B); x.quadraticCurveTo(c + S * .05, B - tp * stem * .5, c, B - tp * stem); x.stroke(); }
      if (leaves > 0) { const ly = B - tp * stem * .55; x.fillStyle = tint(G, 1, leaves); x.beginPath(); x.ellipse(c - S * .07, ly, S * .07 * leaves, S * .03 * leaves, -.5, 0, TAU); x.fill(); x.beginPath(); x.ellipse(c + S * .07, ly - S * .06, S * .07 * leaves, S * .03 * leaves, .5, 0, TAU); x.fill(); }
      if (grow > 0) L(k, i, { oy: B, sy: grow, sx: mix(.7, 1, grow), r: Math.sin(u * 9) * .06 * (1 - grow) });
    });
  });

  return W;
};
