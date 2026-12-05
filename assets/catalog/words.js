/* The parts of the site, as big words. Each is white Inter 800 on black like the wall's category titles (titles.js), and each moves like what is behind it.
   W.<id>() returns draw(k, t, p), with the same k and p as titles.js: k.x is the canvas, k.w and k.h the band, k.S the type size, k.L where the word
   starts, k.B its baseline, k.W its width, k.g its letters (c, x, w), k.t0 when it came on screen, and k.fresh after any change of size.
   p is the pointer, relative to the band; p.you is true while a real one is moving. The h2 keeps its text for screen readers and for no JavaScript. */
window.WORDS = K => {
  const { board, mix, clamp, TAU, calm, disc } = K, W = {}, dpr = () => Math.min(2, devicePixelRatio || 1);
  const type = S => `800 ${S}px Inter,system-ui,sans-serif`, ink = (k, i) => k.g[i].x + k.g[i].w / 2;
  const near = (k, p) => { if (!p.you || !p.in) return -1; let b = -1, d = 1e9; k.g.forEach((q, i) => { const e = Math.abs(p.x - ink(k, i)); if (e < d) { d = e; b = i; } }); return d < k.S * .45 ? b : -1; };
  const back = v => 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2); // overshoots a little, then settles

  /* About: what's in the first room. The o is the record that's playing; put your pointer on it and scratch. */
  W.about = () => {
    let a = 0, v = 0, px = null, last = 0;
    return (k, t, p) => {
      const { x, S, B } = k, dt = Math.min(.05, (t - (last || t)) / 1000), o = k.g.findIndex(q => q.c === 'o'), r = S * .29, cx = ink(k, o), cy = B - S * .275; last = t;
      let want = TAU * 33.3 / 60; const on = p.you && Math.hypot(p.x - cx, p.y - cy) < r * 1.5;
      if (on && px !== null && dt > 0) want += clamp((p.x - px) / dt / r, -50, 50); px = on ? p.x : null;
      v = calm ? 0 : mix(v, want, on ? .5 : .06); a += v * dt;
      x.font = type(S); x.fillStyle = '#fff'; k.g.forEach((q, i) => { if (i !== o) x.fillText(q.c, q.x, B); });
      disc(x, cx, cy, r, '#fff'); disc(x, cx, cy, r * .9, '#0d0d0d');
      x.save(); x.translate(cx, cy); x.rotate(a); x.lineWidth = Math.max(.7, r * .014); x.strokeStyle = 'rgba(255,255,255,.2)';
      for (let g = .46, n = 0; g < .86; g += .055, n++) { x.beginPath(); x.arc(0, 0, r * g, n * 1.3, n * 1.3 + TAU - .5); x.stroke(); } // the grooves, with the gaps between songs
      disc(x, 0, 0, r * .37, '#e0608a'); x.fillStyle = '#fff'; x.fillRect(r * .1, -r * .035, r * .2, r * .07); disc(x, 0, 0, r * .045, '#0d0d0d'); x.restore();
      x.save(); x.beginPath(); x.arc(cx, cy, r * .9, 0, TAU); x.clip(); x.fillStyle = 'rgba(255,255,255,.09)'; // the light on it stays where it is
      for (const s of [0, Math.PI]) { x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, s - 2.4, s - 2.05); x.fill(); } x.restore();
    };
  };

  /* Projects: every letter wears one project at a time, like the letters of the name, and changes in a wave. Under your pointer they keep changing. */
  W.projects = () => {
    const LOOK = [
      { f: '#e0608a', t: S => `400 ${S * 1.1}px ISerif` },                          // Jammin'
      { f: 'co', t: S => `700 ${S}px Inter`, low: 1 },                               // co
      { f: '#fff', t: S => `800 ${S}px system-ui,"Avenir Next"`, box: '#ff3d8b' },    // hedit
      { f: '#f0c060', t: S => `italic 400 ${S * 1.1}px ISerif` },                    // Blueprint Observatory
      { f: '#A6BE39', t: S => `700 ${S}px Bricolage` },                              // Olivio
      { f: '#8f86ff', t: S => `900 ${S}px Inter` },                                  // QuizMaster
      { f: '#EEFF00', t: S => `700 ${S * .9}px ui-monospace,Menlo,monospace` },      // the robot
      { f: '#fff', t: S => `800 ${S}px Manrope`, dot: '#FFB000' },                   // IE Forge
      { f: '#e2603f', t: S => `700 ${S * 1.15}px Caveat` },                          // The Studio
      { f: '#F59E0B', t: S => `400 ${S * 1.1}px ISerif` },                           // Harmonize
      { f: '#56e1f0', t: S => `300 ${S}px Inter` },                                  // The Brain
      { f: '#ff5a3c', t: S => `800 ${S}px Manrope` },                                // AI for Founders
      { f: '#3E8FE8', t: S => `800 ${S}px Bricolage` },                              // The Clone Diaries
      { f: '#FF94A6', t: S => `700 ${S}px "Helvetica Neue",Arial,sans-serif` }];    // FemmeDyptique
    ['400 9px ISerif', 'italic 400 9px ISerif', '700 9px Bricolage', '800 9px Manrope', '700 9px Caveat'].forEach(f => document.fonts.load(f).catch(() => {}));
    let L = null, wave = 0, roll = 0;
    const pick = n => { let m; do m = Math.floor(Math.random() * LOOK.length); while (m === n); return m; };
    const letter = (k, q, n, sy) => {
      const { x, S, B } = k, l = LOOK[n], c = q.x + q.w / 2, mid = B - S * .36, ch = l.low ? q.c.toLowerCase() : q.c; if (sy <= .01) return;
      x.save(); x.font = l.t(S); x.textAlign = 'center'; const m = x.measureText(ch).width, sx = Math.min(1, q.w * 1.12 / m);
      x.translate(c, mid); x.scale(sx, sy); x.translate(-c, -mid);
      if (l.f === 'co') { const g = x.createLinearGradient(c - m / 2, B - S * .7, c + m / 2, B); g.addColorStop(0, '#27ff88'); g.addColorStop(.7, '#FF9FFC'); x.fillStyle = g; } else x.fillStyle = l.f;
      x.fillText(ch, c, B);
      if (l.box) { x.strokeStyle = l.box; x.lineWidth = Math.max(2, S * .022); x.strokeRect(c - m / 2 - S * .06, B - S * .86, m + S * .12, S * .98); }
      if (l.dot) disc(x, c + m * .42, B - S * .8, S * .075, l.dot);
      x.restore();
    };
    return (k, t, p) => {
      if (!L || L.length !== k.g.length) { L = k.g.map((q, i) => ({ n: (i * 5 + 2) % LOOK.length, o: 0, at: -1e9 })); wave = t + 1200; }
      if (!calm && t > wave) { wave = t + 2400; k.g.forEach((q, i) => setTimeout(() => { const l = L[i]; l.o = l.n; l.n = pick(l.n); l.at = performance.now(); }, i * 70)); }
      const i = near(k, p); if (!calm && i >= 0 && t > roll) { const l = L[i]; if (t - l.at > 200) { l.o = l.n; l.n = pick(l.n); l.at = t; roll = t + 120; } }
      k.g.forEach((q, j) => { const l = L[j], e = clamp((t - l.at) / 240, 0, 1); if (e >= 1) letter(k, q, l.n, 1); else if (e < .5) letter(k, q, l.o, 1 - e * 2); else letter(k, q, l.n, e * 2 - 1); });
    };
  };

  /* People: everybody has eyes. They talk to each other, now and then they all turn to one of them, and when you move they look at you. */
  W.people = () => {
    let E = null;
    return (k, t, p) => {
      const { x, S, B, g } = k; if (!E || E.length !== g.length) E = g.map(() => ({ lx: 0, ly: 0, lean: 0, every: 3.2 + Math.random() * 3, off: Math.random() * 5 }));
      const s = (t - k.t0) / 1000, beat = Math.floor(s / 2.8), mode = calm ? 2 : beat % 3, who = (beat * 7 + 3) % g.length;
      const eye = i => { const q = g[i], tall = /[A-Zbdfhklt]/.test(q.c), r = Math.min(S * .085, q.w * .23); return { r, cx: ink(k, i), cy: B - S * (tall ? .727 : .546) + r * .2 }; };
      x.font = type(S);
      g.forEach((q, i) => {
        const e = E[i], { r, cx, cy } = eye(i); let tx = cx, ty = cy + S * 2;
        if (p.you) { tx = p.x; ty = p.y; } else if (mode === 0) { const j = i % 2 ? i - 1 : Math.min(i + 1, g.length - 1), o = eye(j === i ? i - 1 : j); tx = o.cx; ty = o.cy; } else if (mode === 1 && i !== who) { const o = eye(who); tx = o.cx; ty = o.cy; }
        const dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy) || 1, m = r * .45 * Math.min(1, d / (S * .4));
        e.lx = calm ? 0 : mix(e.lx, dx / d * m, .14); e.ly = calm ? r * .2 : mix(e.ly, dy / d * m, .14); e.lean = calm ? 0 : mix(e.lean, clamp(dx / (S * 9), -.05, .05), .06);
        const b = ((s + e.off) % e.every), lid = calm ? 0 : b < .14 ? 1 - Math.abs(b - .07) / .07 : 0;
        x.save(); x.translate(cx, B); x.rotate(e.lean); x.translate(-cx, -B);
        x.fillStyle = '#fff'; x.fillText(q.c, q.x, B);
        for (const side of [-1, 1]) {
          const ex = cx + side * r * 1.06; x.fillStyle = '#000'; x.beginPath(); x.ellipse(ex, cy, r * 1.17, r * 1.17 * (1 - lid * .8), 0, 0, TAU); x.fill();
          x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex, cy, r, Math.max(.5, r * (1 - lid * .96)), 0, 0, TAU); x.fill();
          if (lid < .5) disc(x, ex + e.lx, cy + e.ly * (1 - lid), r * .47, '#000');
        }
        x.restore();
      });
    };
  };

  /* Resumé: it types itself, waits, and starts again. The accent drops in last. Point at a letter and it rewrites from there. */
  W.resume = () => {
    let n = 0, mode = 'wait', next = 0, done = 0, cool = 0, was = -1;
    return (k, t, p) => {
      const { x, S, B, g } = k, last = g.length - 1;
      if (calm) { n = g.length; done = -1e9; } else {
        const i = near(k, p); if (i >= 0 && i !== was && i < n && t > cool && mode !== 'erase') { n = i; mode = 'type'; next = t + 160; cool = t + 600; } was = i;
        if (t > next) {
          if (mode === 'wait') { mode = 'type'; next = t; }
          else if (mode === 'type') { n++; next = t + 85 + ((n * 37) % 5) * 22; if (n >= g.length) { n = g.length; mode = 'hold'; done = t; next = t + 4200; } }
          else if (mode === 'hold') { mode = 'erase'; next = t; }
          else if (mode === 'erase') { n--; next = t + 45; if (n <= 0) { n = 0; mode = 'wait'; next = t + 700; } }
        }
      }
      x.font = type(S); x.fillStyle = '#fff';
      for (let i = 0; i < n; i++) {
        const q = g[i]; if (i < last) { x.fillText(q.c, q.x, B); continue; }
        x.fillText('e', q.x, B); const e = clamp((t - done - 120) / 420, 0, 1); if (e <= 0) continue; // é: the e, then its accent falling onto it
        x.save(); x.translate(0, -(1 - back(e)) * S * .55); x.beginPath(); x.rect(q.x - S * .2, -1e4, q.w + S * .4, 1e4 + B - S * .585); x.clip(); x.globalAlpha = Math.min(1, e * 3); x.fillText(q.c, q.x, B); x.restore();
      }
      const cx = n ? g[n - 1].x + g[n - 1].w + S * .03 : k.L, show = mode === 'type' || mode === 'erase' || Math.floor(t / 530) % 2 === 0;
      if (show) { x.fillStyle = '#fff'; x.fillRect(cx, B - S * .8, Math.max(3, S * .055), S * .9); }
    };
  };

  /* Skills: the word is built from blocks, bottom row first. It stands, falls apart, and is built again. Your pointer knocks blocks loose. */
  W.skills = () => {
    let P = [], c = 0;
    return (k, t, p) => {
      const { x, w, h, S, B } = k;
      if (k.fresh || !P.length) {
        c = Math.max(5, S / 11); const o = document.createElement('canvas'); o.width = Math.ceil(w); o.height = Math.ceil(h); const ox = o.getContext('2d', { willReadFrequently: true }); ox.font = type(S); ox.fillStyle = '#fff'; P = [];
        const y0 = (B - c / 2) % c; // every letter on its own grid, so neighbours never merge; the rows line up on the baseline
        k.g.forEach(q => {
          const m = ox.measureText(q.c), a = Math.floor(q.x - m.actualBoundingBoxLeft), z = Math.ceil(q.x + m.actualBoundingBoxRight), lw = z - a; if (lw < 1) return;
          ox.clearRect(0, 0, o.width, o.height); ox.fillText(q.c, q.x, B); const d = ox.getImageData(a, 0, lw, o.height).data;
          for (let y = y0; y < h; y += c) for (let X = (lw % c) / 2 + c / 2; X < lw; X += c) if (d[((y | 0) * lw + (X | 0)) * 4 + 3] > 140) P.push({ x: a + X, y, ox: 0, oy: 0, vx: 0, vy: 0, r: Math.random() });
        });
        const top = Math.min(...P.map(q => q.y)), bot = Math.max(...P.map(q => q.y)); P.forEach(q => q.k = (bot - q.y) / (bot - top + 1) * .82 + q.x / w * .12 + q.r * .06);
      }
      const e = calm ? 3000 : (t - k.t0) % 10000, sz = c * .88, rr = c * .2; x.fillStyle = '#fff';
      for (const q of P) {
        let dy = 0;
        if (e < 2800) { const s = clamp((e - q.k * 2100) / 560, 0, 1); if (s <= 0) continue; dy = -(1 - back(s)) * S * .9; }
        else if (e > 8400) { const s = (e - 8400 - q.r * 500) / 1000; if (s > 0) dy = s * s * h * 1.5; }
        if (p.you && p.in) { const ax = q.x - p.x, ay = q.y + dy - p.y, d = Math.hypot(ax, ay) || 1, R = S * .5; if (d < R) { const f = (1 - d / R) * c * .5; q.vx += ax / d * f; q.vy += ay / d * f; } }
        q.vx = (q.vx - q.ox * .1) * .8; q.vy = (q.vy - q.oy * .1) * .8; q.ox += q.vx; q.oy += q.vy;
        x.beginPath(); if (x.roundRect) x.roundRect(q.x - sz / 2 + q.ox, q.y - sz / 2 + dy + q.oy, sz, sz, rr); else x.rect(q.x - sz / 2 + q.ox, q.y - sz / 2 + dy + q.oy, sz, sz); x.fill();
      }
    };
  };

  /* Music: every letter plays a drum part and jumps when it hits. The dot of the i is the ball that keeps time. Touch a letter to play it. */
  W.music = () => {
    const BPM = 112, beat = 60000 / BPM, PART = ['10001010', '00100010', '10101011', '01010101', '10010010'];
    let lv = null, step = -1, hit = -1, ai = 0;
    return (k, t, p) => {
      const { x, S, B, g } = k; if (!lv || lv.length !== g.length) lv = g.map(() => 0);
      if (k.fresh) { x.font = type(S); ai = x.measureText('i').actualBoundingBoxAscent || S * .74; }
      const s = Math.floor((t - k.t0) / (beat / 2)); if (!calm && s !== step) { step = s; g.forEach((q, i) => { if (PART[i % PART.length][s % 8] === '1') lv[i] = 1; }); }
      const i0 = near(k, p); if (i0 >= 0 && i0 !== hit) lv[i0] = 1.25; hit = i0;
      x.font = type(S); x.fillStyle = '#fff';
      g.forEach((q, i) => {
        lv[i] *= .9; const v = calm ? 0 : lv[i], c = ink(k, i);
        x.save(); x.translate(c, B); x.scale(1 - v * .07, 1 + v * .2); x.translate(-c, -B);
        if (q.c === 'i') { x.beginPath(); x.rect(q.x - S * .2, B - S * .585, q.w + S * .4, S); x.clip(); }
        x.fillText(q.c, q.x, B); x.restore();
        if (q.c === 'i') { const ph = ((t - k.t0) % beat) / beat, up = calm ? 0 : 4 * ph * (1 - ph) * S * .3, r = S * .088; disc(x, c, B - (ai - r) * (1 + v * .2) - up, r, '#fff'); }
      });
    };
  };

  /* one h2 -> its canvas, its measurements, and a draw that the page's loop calls while it is on screen (as in titles.js) */
  return el => {
    const b = board(el), draw = W[el.id](), k = { x: b.x, word: el.textContent, t0: 0 }, o = { el, see: false, stale: true }; let w0 = 0, h0 = 0, d0 = 0; el.classList.add('live'); document.fonts.load('800 100px Inter').then(() => o.stale = true, () => {});
    o.draw = (t, p) => {
      const [w, h] = b.fit(); if (!o.on) { o.on = true; k.t0 = t; } k.fresh = o.stale || w !== w0 || h !== h0 || d0 !== dpr();
      if (k.fresh) {
        o.stale = false; w0 = w; h0 = h; d0 = dpr(); const c = getComputedStyle(el), x = b.x, S = parseFloat(c.fontSize), n = k.word; x.font = type(S); const f = x.measureText('H'), A = f.fontBoundingBoxAscent, D = f.fontBoundingBoxDescent, at = i => x.measureText(n.slice(0, i + 1)).width - x.measureText(n[i]).width - (i - n.slice(0, i).split(' ').length + 1) * S * .024;
        Object.assign(k, { w, h, S, L: parseFloat(c.paddingLeft), B: parseFloat(c.paddingTop) + (S - A - D) / 2 + A }); k.g = [...n].map((c, i) => ({ c, x: k.L + at(i), w: x.measureText(c).width })); const z = k.g[n.length - 1]; k.W = z.x + z.w - k.L;
      }
      draw(k, t, p);
    };
    return o;
  };
};
