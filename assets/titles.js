/* The eight category titles. All are white Inter 800 on black at one size, and each behaves like the work in its category.
   T.<id>() returns draw(k, t, p): k has the canvas (x), the band (w, h), the type size (S), where the word starts (L), its
   baseline (B), its width (W), its letters (g: c, x, w), when it came on screen (t0), and fresh after any change of size.
   p is the pointer; p.you is true while a real one is moving. The h2 keeps its text for screen readers and for no JavaScript. */
window.TITLES = K => {
  const { board, mix, clamp, TAU, calm } = K, T = {}, dpr = () => Math.min(2, devicePixelRatio || 1), ease = v => v * v * (3 - 2 * v), ramp = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1)), bell = (d, r) => Math.exp(-(d * d) / (r * r));
  const type = S => `800 ${S}px Inter,system-ui,sans-serif`, word = (k, x, f) => { x.font = type(k.S); x.fillStyle = f; k.g.forEach(q => x.fillText(q.c, q.x, k.B)); };
  const plate = (k, f) => { const c = document.createElement('canvas'), d = dpr(), w = Math.ceil(k.L + k.W + k.S * .2); c.width = w * d; c.height = k.h * d; const x = c.getContext('2d'); x.scale(d, d); word(k, x, f); return { c, w, d }; };

  /* Products: solid blocks. The vanishing point is wherever you are, so you see round the side of them. */
  T.products = () => {
    let G, F, X, Y; const N = 46;
    return (k, t, p) => {
      const { x, w, h, S } = k; if (k.fresh) { G = plate(k, '#A6BE39'); F = plate(k, '#fff'); } const tx = calm ? w * .72 : p.x, ty = calm ? h * 1.7 : h * 1.45 + clamp(p.y - h / 2, -h * 1.3, h * 1.3) * .75;
      X = X === undefined ? tx : mix(X, tx, .07); Y = Y === undefined ? ty : mix(Y, ty, .07);
      for (let i = N; i > 0; i--) { const s = 1 - .085 * i / N; x.drawImage(G.c, X * (1 - s), Y * (1 - s), G.w * s, h * s); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(10,16,0,.026)'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; }
      x.drawImage(F.c, 0, 0, F.w, h);
    };
  };

  /* AI: the word comes out of noise in steps, the way an image model draws. Your pointer puts the noise back. */
  T.ai = () => {
    const E = Float32Array.from({ length: 1 << 18 }, () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random()) * .62); let m, n, q, gw, gh, env, img, c, cx, step = -1, o = 0;
    return (k, t, p) => {
      if (k.fresh) { q = clamp(k.S / 62, 1.6, 3); gw = Math.ceil(k.w / q); gh = Math.ceil(k.h / q); c = document.createElement('canvas'); c.width = gw; c.height = gh; cx = c.getContext('2d', { willReadFrequently: true }); cx.save(); cx.scale(1 / q, 1 / q); word(k, cx, '#fff'); cx.restore(); const a = cx.getImageData(0, 0, gw, gh).data; m = Float32Array.from({ length: gw * gh }, (_, i) => a[i * 4 + 3] / 255); img = cx.createImageData(gw, gh); env = Float32Array.from({ length: gw }, (_, i) => Math.exp(-Math.max(0, i * q - k.L - k.W - k.S * .3) / (k.w * .42))); }
      const u = calm ? 5000 : (t - k.t0) % 11000, K = u < 2900 ? ramp(u, 150, 2900) : 1 - ramp(u, 9700, 11000), now = Math.floor(t / 60), you = p.you && p.in, hot = !calm, R = k.S * (you ? .62 : .4), deep = you ? .96 : .9, hx = you ? p.x : k.L + k.W * (.5 + .95 * Math.sin(t / 1700)), hy = you ? p.y : k.B - k.S * (.36 + .3 * Math.sin(t / 1130));
      if (now !== step) {
        step = now; o = (Math.random() * (1 << 17)) | 0; const d = img.data, px = hx / q, py = hy / q, r2 = (R / q) ** 2;
        for (let j = 0, i = 0; j < gh; j++) for (let g = 0; g < gw; g++, i++) {
          let v = K; if (hot) { const a = g - px, b = j - py, z = a * a + b * b; if (z < r2 * 4) v *= 1 - deep * Math.exp(-z / r2 * 1.6); }
          const z = i * 4; if (v > .985) { d[z + 3] = 0; continue; }
          const s = (1 - v) ** .8 * env[g] * (you || K < .985 ? .9 : .1 + .8 * m[i]), b = m[i] * v ** 1.5, w = E[(i + o) & 262143] * .55; let e = (i * 3 + o) & 262143; d[z] = 255 * (b + s * (w + E[e])); d[z + 1] = 255 * (b + s * (w + E[(e + 1) & 262143])); d[z + 2] = 255 * (b + s * (w + E[(e + 2) & 262143])); d[z + 3] = 255;
        }
        cx.putImageData(img, 0, 0);
      }
      word(k, k.x, `rgba(255,255,255,${ramp(K, .8, .99)})`); k.x.imageSmoothingEnabled = false; k.x.drawImage(c, 0, 0, gw * q, gh * q);
    };
  };

  /* Teaching: a red pen goes over the word. It circles "each". Move and you are holding the pen. */
  T.teaching = () => {
    const RED = '#ff4a36', ink = []; let lx, ly;
    const stroke = (k, f, a, z) => { if (z <= a) return; const { x, S } = k, n = 70; x.strokeStyle = RED; x.lineCap = 'round'; let q = f(a); for (let i = 1; i <= n; i++) { const u = a + (z - a) * i / n, r = f(u); x.lineWidth = S * (.041 + .011 * Math.sin(u * 5.5 + 1)); x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(r[0], r[1]); x.stroke(); q = r; } };
    return (k, t, p) => {
      const { x, S, L, B, W, g } = k, u = calm ? 5000 : (t - k.t0) % 9600, X0 = g[1].x, X1 = g[4].x + g[4].w, cx = (X0 + X1) / 2, rx = (X1 - X0) / 2 + S * .12, out = ramp(u, 7600, 8700);
      const nod = i => !calm && i > 0 && i < 5 ? Math.sin(Math.PI * clamp((u - 1150 - i * 90) / 380, 0, 1)) * S * .05 : 0; x.font = type(S); x.fillStyle = '#fff'; g.forEach((q, i) => x.fillText(q.c, q.x, B - nod(i)));
      const ring = v => { const a = -2.25 + v * TAU * 1.12, r = 1 + .075 * v; return [cx + Math.cos(a) * rx * r + Math.sin(a) * S * .03, B - S * .335 + Math.sin(a) * S * .475 * r - Math.cos(a) * S * .035]; };
      const line = v => v < .62 ? [L + W * (v / .62) * 1.015, B + S * .275 - Math.sin(v / .62 * 2.6) * S * .035] : [L + W * (1.015 - (v - .62) / .38 * .52), B + S * .27 + (v - .62) / .38 * S * .05];
      const tick = v => { const a = L + W + S * .2; return v < .3 ? [a + v / .3 * S * .13, B - S * .3 + v / .3 * S * .26] : [a + S * .13 + (v - .3) / .7 * S * .36, B - S * .04 - ((v - .3) / .7) ** .85 * S * .62]; };
      stroke(k, ring, out, ramp(u, 250, 1350)); stroke(k, line, out, ramp(u, 2300, 3150)); if (k.w - L - W > S * .75) stroke(k, tick, out, ramp(u, 3700, 4050));
      if (p.you && p.in) { if (lx === undefined || Math.hypot(p.x - lx, p.y - ly) > 3) { ink.push([p.x, p.y, t, lx === undefined]); lx = p.x; ly = p.y; } } else lx = undefined;
      while (ink.length && t - ink[0][2] > 1700) ink.shift(); x.strokeStyle = RED; x.lineCap = 'round'; for (let i = 1; i < ink.length; i++) if (!ink[i][3]) { const a = 1 - (t - ink[i][2]) / 1700; x.lineWidth = S * .034 * Math.min(1, a * 2); x.beginPath(); x.moveTo(ink[i - 1][0], ink[i - 1][1]); x.lineTo(ink[i][0], ink[i][1]); x.stroke(); }
    };
  };

  /* Design: the real outlines of these six letters in Inter, at two weights: [widths], contour ends, on-curve flags, points, points. */
  const O = {"D":[[719,723],[21,25],"11110001000111100010001111",[311,0,134,0,134,62,307,62,400,62,525,135,588,271,588,366,588,459,526,593,407,666,319,666,132,666,132,728,324,728,428,728,576,641,655,479,655,366,655,251,575,87,421,0,166,728,166,0,96,0,96,728],[327,0,128,0,128,168,319,168,374,168,450,202,490,288,490,363,490,439,449,525,371,560,313,560,125,560,125,728,324,728,437,728,600,640,688,477,688,363,688,250,600,87,438,0,244,728,244,0,47,0,47,728]],"e":[[580,606],[39],"1000100010000111111000100011000100011000",[305,-12,228,-12,116,60,55,187,55,270,55,352,115,480,223,553,294,553,339,553,422,521,489,454,527,351,527,282,527,253,99,253,99,310,491,310,461,289,461,347,421,440,347,494,294,494,243,494,165,439,122,349,122,295,122,261,122,197,167,101,249,48,305,48,343,48,401,72,441,113,451,137,514,117,501,83,445,24,360,-12],[312,-10,224,-10,98,57,30,183,30,271,30,356,98,482,222,553,307,553,369,553,469,514,540,441,578,338,578,272,578,228,91,228,91,335,486,335,395,312,395,346,375,391,337,415,309,415,280,415,242,391,223,346,223,312,223,234,223,198,246,151,288,128,315,128,335,128,368,139,392,160,397,175,570,150,557,101,487,29,381,-10]],"s":[[516,588],[43],"10001100100100110010001000110010010011001000",[257,-12,204,-12,121,21,67,84,57,130,121,145,132,96,202,47,256,47,318,47,393,103,393,145,393,178,349,222,304,232,215,254,145,271,75,344,75,399,75,445,125,514,211,553,266,553,318,553,392,521,440,464,453,424,392,409,379,446,320,496,267,496,212,496,142,444,142,403,142,368,189,324,240,312,323,292,393,275,461,203,461,148,461,102,410,29,317,-12],[293,-10,219,-10,105,32,35,110,25,164,207,190,217,158,261,123,302,123,331,123,363,141,363,157,363,173,333,191,301,197,204,215,121,230,38,311,38,375,38,432,99,511,212,553,290,553,362,553,471,515,537,445,545,395,372,370,366,397,323,422,294,422,269,422,233,404,233,387,233,375,254,353,285,348,396,328,480,313,562,241,562,181,562,122,493,37,372,-10]],"i":[[233,296],[3,15],"1111100100100100",[83,0,83,546,150,546,150,0,117,647,97,647,68,674,68,693,68,713,97,740,117,740,137,740,166,713,166,693,166,674,137,647],[50,0,50,546,246,546,246,0,147,602,107,602,51,654,51,691,51,729,107,781,147,781,188,781,244,729,244,691,244,654,188,602]],"g":[[603,647],[37,53],"100011000100111000100010001000111110001000100010001000",[292,-216,237,-216,152,-187,95,-137,79,-105,133,-72,145,-93,185,-132,247,-157,292,-157,365,-157,453,-85,453,-10,453,112,446,112,436,87,394,38,328,6,279,6,214,6,113,70,55,190,55,274,55,357,112,483,213,553,280,553,330,553,396,518,437,466,448,441,455,441,455,546,519,546,519,-13,519,-83,460,-172,358,-216,289,65,341,65,415,116,454,210,454,275,454,339,415,437,342,493,289,493,235,493,161,435,122,336,122,275,122,213,161,119,235,65],[311,-216,236,-216,124,-178,56,-109,48,-62,220,-37,223,-52,247,-73,285,-84,310,-84,357,-84,404,-42,404,1,404,94,390,94,380,66,340,27,282,7,245,7,187,7,89,61,30,178,30,272,30,372,92,495,190,553,244,553,285,553,346,525,389,478,399,450,403,450,403,546,598,546,598,21,598,-56,526,-162,397,-216,317,146,345,146,383,176,404,233,404,272,404,313,383,371,345,402,317,402,291,402,252,371,232,313,232,272,232,232,252,176,291,146]],"n":[[588,649],[22],"11111110010001111001000",[150,340,150,0,83,0,83,546,147,546,148,418,138,418,160,490,256,553,318,553,374,553,458,507,505,418,505,353,505,0,439,0,439,348,439,415,364,493,301,493,258,493,189,456,150,387],[246,307,246,0,50,0,50,546,234,546,238,406,232,406,250,468,334,553,409,553,467,553,553,500,600,407,600,348,600,0,403,0,403,307,403,347,362,394,325,394,301,394,266,373,246,334]]};
  T.design = () => {
    const PINK = '#ff3d8b'; let fx;
    return (k, t, p) => {
      const { x, S, L, B, w } = k, s = S / 1000, you = p.you && p.in, want = you ? p.x : L + k.W * (.5 + .56 * Math.sin(t / 2700)); fx = fx === undefined ? want : mix(fx, want, you ? .25 : .06); if (calm) fx = L + k.W * .2;
      x.strokeStyle = PINK; x.lineWidth = 1; x.globalAlpha = .62; [0, .546, .727].forEach(v => { const y = Math.round(B - v * S) + .5; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }); x.globalAlpha = 1; let X = L;
      k.g.forEach((q, n) => {
        const [A, ends, on, a, b] = O[q.c], c = X + A[1] * s / 2, near = Math.exp(-(((fx - c) / (S * .5)) ** 4)), v = calm ? .9 : clamp(mix(.62 + .38 * Math.sin(t / 1300 - n * .8), you ? 1 : .35, near), 0, 1), P = [];
        for (let i = 0; i < on.length; i++) { let u = X + mix(a[i * 2], b[i * 2], v) * s, z = B - mix(a[i * 2 + 1], b[i * 2 + 1], v) * s; if (you) { const dx = p.x - u, dy = p.y - z, f = bell(Math.hypot(dx, dy), S * .36) * .42; u += dx * f; z += dy * f; } P.push([u, z, on[i] === '1']); }
        const path = new Path2D; let s0 = 0; ends.forEach(e => { const C = P.slice(s0, e + 1), m = C.length, st = C.findIndex(o => o[2]); s0 = e + 1; path.moveTo(C[st][0], C[st][1]); for (let i = 1; i <= m; i++) { const o = C[(st + i) % m]; if (o[2]) path.lineTo(o[0], o[1]); else { const r = C[(st + i + 1) % m]; if (r[2]) { path.quadraticCurveTo(o[0], o[1], r[0], r[1]); i++; } else path.quadraticCurveTo(o[0], o[1], (o[0] + r[0]) / 2, (o[1] + r[1]) / 2); } } path.closePath(); });
        x.fillStyle = `rgba(255,255,255,${1 - near * .9})`; x.fill(path);
        if (near > .02) { x.globalAlpha = near; x.strokeStyle = PINK; x.lineWidth = 1.75; x.stroke(path); s0 = 0; const z = clamp(S * .02, 2, 3.6); x.lineWidth = 1; ends.forEach(e => { const C = P.slice(s0, e + 1), m = C.length; s0 = e + 1; C.forEach((o, i) => { if (!o[2]) [C[(i + 1) % m], C[(i + m - 1) % m]].forEach(r => { if (r[2]) { x.beginPath(); x.moveTo(o[0], o[1]); x.lineTo(r[0], r[1]); x.stroke(); } }); }); C.forEach(o => { if (o[2]) { x.fillStyle = '#fff'; x.fillRect(o[0] - z, o[1] - z, z * 2, z * 2); x.strokeRect(o[0] - z, o[1] - z, z * 2, z * 2); } else { x.fillStyle = PINK; x.beginPath(); x.arc(o[0], o[1], z * .72, 0, TAU); x.fill(); } }); }); x.globalAlpha = 1; }
        X += (mix(A[0], A[1], v) - mix(18, 45, v)) * s;
      });
    };
  };

  /* Sound: the word is its own waveform, and it carries on down the line. Come closer and it gets louder. */
  T.sound = () => {
    let P, near = 0;
    return (k, t, p) => {
      const { x, S, L, B, W, w } = k; if (k.fresh) P = plate(k, '#fff'); if (calm) t = 900; near = mix(near, p.you && p.in ? 1 : 0, .08);
      const q = clamp(S * .03, 2.4, 6), b = q * .66, top = B - S * .8, H = S * .82, mid = B - S * .363, end = L + W;
      const beat = X => Math.sin(X / S * 6.1 - t / 190) * (.28 + .72 * Math.sin(X / S * .9 - t / 1150) ** 2), loud = X => near * bell(X - p.x, S * .55);
      for (let X = L; X < w - L * .5; X += q) {
        if (X < end) { const s = clamp(1 + .2 * beat(X) + loud(X) * (.25 + .6 * Math.sin(X / q * 2.4 + t / 45)), .34, 1.42), y = mid - (mid - top) * s; x.drawImage(P.c, X * P.d, top * P.d, b * P.d, H * P.d, X, y, b, H * s); }
        else { const a = Math.exp(-(X - end) / (w * .36)), v = Math.abs(Math.sin(X / S * 2.3 - t / 420) * Math.sin(X / S * .71 - t / 900 + 1)) * (.55 + .45 * Math.abs(Math.sin(X / q * 1.9 - t / 240))), h = Math.max(b, S * .86 * Math.min(1, (X - end) / S * 2.4 + .1) * v ** .62 * a + loud(X) * S * .6 * Math.abs(Math.sin(X / q * 2.4 + t / 45))); x.fillStyle = '#e0608a'; x.fillRect(X, mid - h / 2, b, h); }
      }
    };
  };

  /* Hardware: a split-flap board. Touch a flap and it goes looking for its letter again. */
  T.hardware = () => {
    const AZ = 'abcdefghijklmnopqrstuvwxyz'; let F = [], last = 0, next = 0, seen;
    const spin = (f, n) => { if (!f.left) f.left = n; };
    return (k, t, p) => {
      const { x, L, w, B } = k, S = Math.min(k.S, (w - 2 * L) / (k.g.length * .83 - .05)), c0 = S * .78, gap = S * .05, ch = S * 1.13, y = B - k.S * .363 - ch / 2, m = y + ch / 2, N = Math.max(k.g.length, Math.floor((w - 2 * L + gap) / (c0 + gap))), cw = (w - 2 * L + gap) / N - gap, dt = Math.min(60, t - last); last = t;
      if (F.length !== N) F = Array.from({ length: N }, (_, i) => ({ goal: k.g[i] ? k.g[i].c : ' ', cur: k.g[i] && (calm || seen) ? k.g[i].c : ' ', nx: '', f: 0, left: 0 }));
      if (seen !== k.t0) { seen = k.t0; next = t + 5200; if (!calm) F.forEach((f, i) => { f.left = 0; spin(f, k.g[i] ? 6 + i * 2 : 3 + i); }); }
      if (!calm && t > next) { next = t + 2400; if (Math.random() < .06) F.forEach((f, i) => spin(f, 2 + (i >> 1))); else spin(F[Math.floor(Math.random() * k.g.length)], 7); }
      x.font = `800 ${S * .94}px Inter,system-ui,sans-serif`; x.textAlign = 'center'; const base = m + S * .94 * .363;
      const half = (X, c, up, sy, shade) => { if (sy <= .01) return; x.save(); x.translate(0, m); x.scale(1, sy); x.translate(0, -m); x.beginPath(); up ? x.roundRect(X, y, cw, ch / 2 - 1, [S * .06, S * .06, 0, 0]) : x.roundRect(X, m + 1, cw, ch / 2 - 1, [0, 0, S * .06, S * .06]); x.clip(); x.fillStyle = up ? '#262626' : '#1d1d1d'; x.fillRect(X, y, cw, ch); x.fillStyle = '#fff'; if (c !== ' ') x.fillText(c, X + cw / 2, base); if (shade > 0) { x.fillStyle = `rgba(0,0,0,${shade})`; x.fillRect(X, y, cw, ch); } x.restore(); };
      F.forEach((f, i) => {
        const X = L + i * (cw + gap); if (p.you && p.in && p.x > X && p.x < X + cw && p.y > y && p.y < y + ch) { if (!f.was) spin(f, 7); f.was = true; } else f.was = false;
        if (f.left && !f.nx) f.nx = f.left === 1 ? f.goal : AZ[Math.floor(Math.random() * 26)]; if (f.nx) { f.f += dt / (f.left < 4 ? 190 - f.left * 28 : 78); if (f.f >= 1) { f.cur = f.nx; f.nx = ''; f.f = 0; f.left--; } }
        if (!f.nx) { half(X, f.cur, true, 1, 0); half(X, f.cur, false, 1, 0); } else { const a = Math.cos(Math.min(1, f.f) * Math.PI); half(X, f.nx, true, 1, .35 * Math.max(0, a)); half(X, f.cur, false, 1, .4 * Math.max(0, -a)); a > 0 ? half(X, f.cur, true, a, (1 - a) * .5) : half(X, f.nx, false, -a, (1 + a) * .3); }
        x.fillStyle = '#000'; x.fillRect(X - 1, m - S * .07, S * .035, S * .14); x.fillRect(X + cw + 1 - S * .035, m - S * .07, S * .035, S * .14);
      });
      x.textAlign = 'left';
    };
  };

  /* Just for fun: everybody hops, and the o in "for" goes for a wander. */
  T.fun = () => {
    const C = ['#ff3d8b', '#ffb000', '#27ff88', '#4aa3ff', '#ff5a3c', '#9b8cff'];
    return (k, t, p) => {
      const { x, S, B, g, w, L } = k; x.font = type(S); const room = w - L - g[6].x - g[6].w, go = w - 2 * L - k.W > S && !calm, r = (t - k.t0) % 10500, q = go ? ramp(r, 2600, 4900) - ramp(r, 6000, 8300) : 0; let late;
      g.forEach((l, i) => {
        if (l.c === ' ') return; const u = calm ? .9 : ((t - k.t0) / 3600 - i * .05 + 1) % 1, cx = l.x + l.w / 2, near = p.you && p.in ? bell(p.x - cx, S * .42) : 0; let y = 0, sy = 1, rot = 0, hue = 0, dx = 0;
        if (u < .05) sy = 1 - .2 * Math.sin(u / .05 * Math.PI); else if (u < .24) { const v = (u - .05) / .19; y = 4 * v * (1 - v) * S * .34; sy = 1 + .1 * Math.cos(v * Math.PI) ** 2; rot = Math.sin(v * Math.PI) * (i % 2 ? .1 : -.1); hue = Math.sin(v * Math.PI); } else if (u < .4) sy = 1 - .2 * Math.sin((u - .24) / .16 * Math.PI) * (1 - (u - .24) / .16);
        y += near * S * .26; rot += near * clamp((cx - p.x) / S, -.5, .5) * .9; hue = Math.max(hue, near);
        if (i === 6 && q > 0) { const n = Math.max(2, Math.round(room / (S * .8))); dx = q * room; y = Math.abs(Math.sin(q * n * Math.PI)) * S * .42; rot = dx / (S * .3); sy = 1 - .16 * (1 - Math.min(1, y / (S * .1))); hue = 1; }
        const draw = () => { x.save(); x.translate(cx + dx, B - y); if (i === 6 && q > 0) { x.translate(0, -S * .27); x.rotate(rot); x.translate(0, S * .27); } else x.rotate(rot); x.scale(1 + (1 - sy) * .7, sy); x.fillStyle = '#fff'; x.fillText(l.c, -l.w / 2, 0); if (hue > .01) { x.globalAlpha = Math.min(1, hue * 1.6); x.fillStyle = C[i % 6]; x.fillText(l.c, -l.w / 2, 0); x.globalAlpha = 1; } x.restore(); }; if (i === 6) late = draw; else draw();
      });
      late();
    };
  };

  /* Games: the ball really does bounce off the letters. Move up and down and the bat is yours. */
  T.games = () => {
    const Y = '#ffe14d'; let b, bat, last = 0, M;
    return (k, t, p) => {
      const { x, S, L, B, W, w, h, g } = k, r = S * .062, bw = S * .085, bh = S * .5, X = w - L - bw, top = S * .06, bot = h - S * .06, dt = Math.min(.034, (t - last) / 1000); last = t; if (k.fresh) { M = g.map(() => ({ x: 0, y: 0, u: 0, v: 0, f: 0 })); b = { x: L + W + (X - L - W) * .5, y: h * .5, u: -S * 2.7, v: S * .9 }; bat = h / 2; }
      const box = (l, i) => { const H = l.c === 'G' ? .74 : .56; return [l.x + M[i].x + S * .02, B - S * H + M[i].y, l.w - S * .04, S * (H + .01)]; };
      if (!calm) for (let n = 0; n < 2; n++) {
        const d = dt / 2; b.x += b.u * d; b.y += b.v * d; if (b.y < top + r) { b.y = top + r; b.v = Math.abs(b.v); } if (b.y > bot - r) { b.y = bot - r; b.v = -Math.abs(b.v); } if (b.x < r) { b.x = r; b.u = Math.abs(b.u); }
        g.forEach((l, i) => { const [a, c, e, f] = box(l, i), ox = Math.min(b.x + r - a, a + e - b.x + r), oy = Math.min(b.y + r - c, c + f - b.y + r); if (ox <= 0 || oy <= 0) return; M[i].f = 1; if (ox < oy) { const s = b.x > a + e / 2 ? 1 : -1; b.x += s * ox; b.u = s * Math.abs(b.u); M[i].u -= s * S * 1.5; if (M[i - s]) M[i - s].u -= s * S * .7; } else { const s = b.y > c + f / 2 ? 1 : -1; b.y += s * oy; b.v = s * Math.abs(b.v); M[i].v -= s * S * 1.2; } });
        if (b.u > 0 && b.x + r > X && b.x - r < X + bw && Math.abs(b.y - bat) < bh / 2 + r) { b.x = X - r; b.u = -S * (2.6 + Math.random() * .5); b.v = clamp((b.y - bat) / (bh / 2), -1, 1) * S * 2.1 + (Math.random() - .5) * S * .9; } if (b.x > w + S * .5) { b.x = L + W + S * .25; b.y = h * .3; b.u = S * 2.2; b.v = S * .8; }
        M.forEach(q => { q.u += (-q.x * 190 - q.u * 11) * d; q.v += (-q.y * 190 - q.v * 11) * d; q.x += q.u * d; q.y += q.v * d; q.f *= .982; });
      }
      bat = clamp(mix(bat, p.you && p.in ? p.y : b.u > 0 ? b.y + Math.sin(t / 700) * bh * .3 : mix(b.y, h / 2, .6), p.you && p.in ? .4 : .11), top + bh / 2, bot - bh / 2);
      x.font = type(S); g.forEach((l, i) => { const q = M[i]; x.fillStyle = '#fff'; x.fillText(l.c, l.x + q.x, B + q.y); if (q.f > .02) { x.globalAlpha = q.f; x.fillStyle = Y; x.fillText(l.c, l.x + q.x, B + q.y); x.globalAlpha = 1; } }); x.fillStyle = '#fff'; x.fillRect(X, bat - bh / 2, bw, bh); x.fillStyle = Y; x.fillRect(b.x - r, b.y - r, r * 2, r * 2);
    };
  };

  /* one h2 -> its canvas, its measurements, and a draw that the page's loop calls while it is on screen */
  return el => {
    const b = board(el), draw = T[el.id](), k = { x: b.x, word: el.textContent, t0: 0 }, o = { el, see: false, stale: true }; let w0 = 0, h0 = 0, d0 = 0; el.classList.add('live'); document.fonts.load('800 100px Inter').then(() => o.stale = true, () => {});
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
