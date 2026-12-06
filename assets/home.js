(() => {
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;

/* ---------- pointer: yours, or a wandering one when nobody is touching the page ---------- */
let mx = innerWidth / 2, my = innerHeight / 2, gx = mx, gy = my, lastMove = -1e9;
const moved = e => { mx = e.clientX; my = e.clientY; lastMove = performance.now(); };
addEventListener('pointermove', moved, { passive: true }); addEventListener('pointerdown', moved, { passive: true });
function wander(t) {
  const idle = t - lastMove > 3500;
  const X = idle ? innerWidth * (.5 + .42 * Math.sin(t / 2300)) : mx, Y = idle ? innerHeight * (cur ? .43 + .24 * Math.sin(t / 3100) : .5 + .4 * Math.sin(t / 3100 + 1)) : my;
  if (calm) { gx = mx; gy = my; } else { const k = idle ? .04 : .5; gx = mix(gx, X, k); gy = mix(gy, Y, k); }
}

/* ---------- tiles ---------- */
const wall = $('#wall'), TOY = {}, tiles = {};
const size = () => {
  const width = wall.clientWidth;
  if (width) wall.style.setProperty('--u', width / (innerWidth <= 900 ? 2 : 6) + 'px');
  else wall.style.removeProperty('--u');
};
size();
const board = el => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.setAttribute('aria-hidden', 'true'); el.prepend(c); let w = 0, h = 0, d = 0; return { c, x, fit(keep) { const D = Math.min(2, devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight; if (W !== w || H !== h || D !== d) { w = W; h = H; d = D; c.width = W * D; c.height = H * D; } x.setTransform(D, 0, 0, D, 0, 0); if (!keep) x.clearRect(0, 0, w, h); return [w, h]; } }; };
const local = (e, el) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; };
const disc = (x, a, b, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(a, b, Math.max(0, r), 0, TAU); x.fill(); };

/* ---------- sound (only after a click) ---------- */
let ac, out; const audio = () => { if (!ac) { ac = new (window.AudioContext || webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .5; out.connect(c).connect(ac.destination); } ac.resume(); return ac; };

TOY.robot = el => {
  const b = board(el), RING = ['...Y', '..Y', '.Y', 'Y', 'Y', '.Y', '..Y', '...Y'].map(s => s.length - 1), M = [['.######.', '.#....#.', '..####..'], ['..####..', '.#....#.', '.######.'], ['..####..', '.#....#.', '..####..'], ['........', '.######.', '........']], COL = [['#EEFF00', '#FF2A2A', '#3A4BFF'], ['#FF4FD8', '#FFFFFF', '#FF4FD8'], ['#38E8FF', '#EEFF00', '#FF2A2A'], ['#5BFF6A', '#FF2A2A', '#EEFF00']];
  let mood = 0; el.addEventListener('click', () => mood = (mood + 1) % 4);
  return (t, p) => { const [w, h] = b.fit(), s = Math.min(w * .86 / 8, h * .9 / 21), ox = (w - s * 8) / 2, oy = (h - s * 21) / 2 - h * .015, g = Array.from({ length: 21 }, () => Array(8).fill(0)), [Y, R, B] = COL[mood], blink = !calm && t % 3700 > 3560;
    if (blink) for (let i = 0; i < 8; i++) g[4][i] = Y; else { RING.forEach((k, r) => { g[r + 1][k] = g[r + 1][7 - k] = Y; }); const a = Math.atan2(p.y - (oy + 5 * s), p.x - w / 2), q = Math.hypot(p.x - w / 2, p.y - oy - 5 * s) > s * 1.4 ? 1 : 0, dx = Math.round(Math.cos(a) * 1.35 * q), dy = Math.round(Math.sin(a) * 1.35 * q); for (const i of [3, 4]) for (const j of [4, 5]) g[j + dy][i + dx] = R; }
    M[mood].forEach((r, j) => [...r].forEach((k, i) => { if (k === '#') g[14 + j][i] = B; }));
    for (let r = 0; r < 21; r++) for (let i = 0; i < 8; i++) { const c = g[r][i]; b.x.fillStyle = c || '#171717'; b.x.beginPath(); b.x.roundRect(ox + i * s + s * .07, oy + r * s + s * .07, s * .86, s * .86, s * .2); b.x.fill(); } };
};

TOY.jammin = el => {
  const S = [['vocals', '#60A5FA'], ['drums', '#F97316'], ['bass', '#34D399'], ['guitar', '#A78BFA'], ['piano', '#F472B6'], ['other', '#94A3B8']], CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], MEL = { 0: 76, 6: 74, 10: 72, 18: 69, 22: 72, 28: 74, 32: 76, 38: 79, 42: 76, 50: 74, 54: 71, 58: 74 };
  const on = i => k => i === 0 ? k in MEL || k - 1 in MEL || k - 2 in MEL || k - 3 in MEL : i === 1 ? k % 2 === 0 : i === 2 ? [0, 3, 6, 8, 11, 14].includes(k % 16) : i === 3 ? [2, 4, 5, 10, 12, 13].includes(k % 16) : i === 4 ? [0, 1, 6, 7, 12, 13].includes(k % 16) : k % 16 < 15;
  const box = $('.stems', el), mute = S.map(() => false), hz = m => 440 * 2 ** ((m - 69) / 12);
  S.forEach(([n, c], i) => { const b = document.createElement('button'); b.style.setProperty('--c', c); b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', n); let h = '', f = on(i); for (let k = 0; k < 64; k++) if (f(k)) h += `<i style="grid-column:${k + 1}"></i>`; b.innerHTML = h + '<u></u>'; b.onclick = () => { mute[i] = !mute[i]; b.setAttribute('aria-pressed', !mute[i]); }; box.append(b); });
  const tone = (t, f, d, type, v, cut, det = 0) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = type; o.frequency.value = f; o.detune.value = det; l.type = 'lowpass'; l.frequency.value = cut; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(l).connect(g).connect(out); o.start(t); o.stop(t + d + .05); return o; };
  let noise; const hiss = (t, d, v, hp) => { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + d); };
  const STEP = 60 / 104 / 4, play = (k, t) => { const c = CH[k >> 4], q = k % 16;
    if (!mute[1]) { if ([0, 7, 8].includes(q)) { const o = tone(t, 130, .24, 'sine', .9, 2000); o.frequency.exponentialRampToValueAtTime(42, t + .12); } if (q === 4 || q === 12) hiss(t, .16, .34, 1200); if (q % 2 === 0) hiss(t, .04, .11, 7000); }
    if (!mute[2] && on(2)(k)) tone(t, hz(c[0] - 24 + (q === 11 ? 7 : 0)), .28, 'triangle', .62, 700);
    if (!mute[3] && on(3)(k)) tone(t, hz(c[(q * 2 + 1) % 3] + 12), .3, 'sawtooth', .09, 2100);
    if (!mute[4] && [0, 6, 12].includes(q)) c.forEach(n => tone(t, hz(n), .55, 'triangle', .13, 2600));
    if (!mute[0] && k in MEL) { const o = tone(t, hz(MEL[k]), .85, 'sine', .2, 3000), l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 5.5; g.gain.value = 7; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + .9); }
    if (!mute[5] && q === 0) c.forEach((n, i) => tone(t, hz(n + 12), STEP * 17, 'sawtooth', .035, 900, i * 9 - 9)); };
  const btn = $('.play', el); let go = false, step = 0, next = 0, start = 0, timer;
  const stop = () => { go = false; clearInterval(timer); btn.textContent = 'Play'; btn.setAttribute('aria-pressed', 'false'); box.style.setProperty('--ph', '-9px'); };
  btn.onclick = () => { if (go) return stop(); audio(); go = true; step = 0; start = next = ac.currentTime + .08; btn.textContent = 'Stop'; btn.setAttribute('aria-pressed', 'true'); timer = setInterval(() => { while (next < ac.currentTime + .14) { play(step % 64, next); step++; next += STEP; } }, 30); };
  document.addEventListener('visibilitychange', () => document.hidden && go && stop()); el.sleep = () => go && stop();
  return () => { if (go) box.style.setProperty('--ph', ((Math.max(0, ac.currentTime - start) / STEP) % 64) / 64 * 100 + '%'); };
};

TOY.olivio = el => {
  const b = board(el), card = $('.omsg', el), who = $('.owho', el), why = $('.owhy', el), tx = $('.otx', el), send = $('.osend', el), risk = $('.orisk', el), back = $('.oback', el);
  const PPL = [['Lucía', 'Hasn\'t booked in 14 days', 'Hi Lucía! Your Tuesday 7pm spot misses you. Shall I keep it for you this week?', 'Booked for Tuesday'], ['Marco', 'Stopped two classes short of 100', 'Marco, you\'re two classes away from your hundredth. Shall we finish it this week?', 'He\'s at 99'], ['Inés', 'Her usual class moved', 'Inés, your coach now teaches at 8am on Thursdays. Want me to save you a place?', 'Back on Thursday'], ['Tom', 'Used to come three times a week', 'Tom, it\'s been 18 days. Come back for one class, and bring a friend.', 'He brought a friend'], ['Clara', 'Her trial ended yesterday', 'Clara, how was your first week? Your coach thinks you\'re a natural.', 'She joined']];
  const N = Array.from({ length: 46 }, (_, i) => ({ a: i * 2.399, r: .32 + .62 * Math.sqrt((i + 1) / 46), d: 0, s: 'in', n: null, lit: 0 })); let q = 0, next = 900, cur = null, shown = 0, won = 0, fly = null, over = false;
  const deliver = () => { if (!cur || card.classList.contains('sent') || fly) return; tx.textContent = cur.n[2]; card.classList.add('sent'); send.textContent = 'Sent ✓✓'; fly = { t: performance.now(), m: cur }; };
  send.onclick = deliver; el.addEventListener('pointerenter', () => over = true); el.addEventListener('pointerleave', () => over = false);
  return (t, p) => { const [w, h] = b.fit(), x = b.x, wide = w / h > 1.25, cx = wide ? w * .29 : w / 2, cy = wide ? h * .55 : h * .36, R = wide ? Math.min(w * .23, h * .34) : Math.min(w * .34, h * .22), sp = calm ? 0 : t / 26000;
    const away = N.filter(m => m.s === 'away'); if (t > next && away.length < 3 && !calm || (calm && !away.length && !cur)) { const c = N.filter(m => m.s === 'in' && !m.lit && m.r > .5); const m = c[Math.floor(Math.random() * c.length)]; if (m) { m.s = 'away'; m.n = PPL[q++ % PPL.length]; next = t + 5200; } }
    if (!cur) { const m = N.find(m => m.s === 'away' && (m.d > .6 || calm)); if (m) { cur = m; shown = t; card.classList.remove('sent'); send.textContent = 'Send'; who.textContent = m.n[0]; why.textContent = m.n[1]; tx.textContent = ''; card.classList.add('on'); } }
    if (cur && !fly && !card.classList.contains('sent')) { const k = calm ? 999 : Math.floor((t - shown - 350) / 22); if (k > 0 && tx.textContent.length < cur.n[2].length) tx.textContent = cur.n[2].slice(0, k); if (!over && !calm && t - shown > 6800) { send.classList.add('hit'); setTimeout(() => send.classList.remove('hit'), 160); deliver(); } }
    const txt = away.length + ' slipping away', bk = won + ' back'; if (risk.textContent !== txt) risk.textContent = txt; if (back.textContent !== bk) back.textContent = bk;
    x.strokeStyle = '#e3e8cf'; x.lineWidth = 1.5; [.55, 1].forEach(k => { x.beginPath(); x.arc(cx, cy, R * k, 0, TAU); x.stroke(); });
    const P = m => { const an = m.a + sp * (1.3 - m.r), r = R * (m.r + m.d * (wide ? .62 : .5)); const X = cx + Math.cos(an) * r, Y = cy + Math.sin(an) * r, e = m.d; return [mix(X, clamp(X, w * .05, wide ? w * .535 : w * .95), e), mix(Y, clamp(Y, h * (wide ? .2 : .15), wide ? h * .86 : h * .6), e)]; }, dot = clamp(R * .048, 4, 11), hx = R * .17;
    N.forEach(m => { m.d = mix(m.d, m.s === 'away' ? 1 : 0, calm ? 1 : m.s === 'away' ? .012 : .045); m.lit = Math.max(0, m.lit - .004); const [X, Y] = P(m); if (m.d > .04) { x.setLineDash([3, 6]); x.strokeStyle = m.s === 'away' ? '#EF5A24' : '#9DB817'; x.globalAlpha = .75; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(X, Y); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; } });
    N.forEach(m => { const [X, Y] = P(m), o = m.s === 'away' ? clamp(m.d * 1.6, 0, 1) : 0; if (m === cur && !calm) { x.strokeStyle = '#EF5A24'; x.globalAlpha = 1 - (t / 1300 % 1); x.lineWidth = 2; x.beginPath(); x.arc(X, Y, dot * (1.4 + 2.2 * (t / 1300 % 1)), 0, TAU); x.stroke(); x.globalAlpha = 1; } disc(x, X, Y, dot * (1 + m.lit * .9 + o * .5), o ? `rgb(${mix(157, 239, o)},${mix(184, 90, o)},${mix(23, 36, o)})` : m.lit ? '#7fa00a' : '#b9cb62'); if (m.s === 'away' && m.d > .35 || m.lit > .25) { x.font = `600 ${clamp(R * .085, 12, 19)}px Poppins,sans-serif`; x.textAlign = 'center'; x.fillStyle = m.lit ? '#556E0C' : '#b03a10'; x.fillText(m.lit ? m.n[3] : m.n[0], clamp(X, 60, w - 60), Y - dot * 2.6); } });
    x.fillStyle = x.strokeStyle = '#A6BE39'; x.lineJoin = 'round'; x.lineWidth = hx * .5; x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(cx + Math.cos(i * Math.PI / 3) * hx, cy + Math.sin(i * Math.PI / 3) * hx * .98); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx - hx * .06, cy + hx * .06, hx * .56, hx * .7, -.24, 0, TAU); x.fill(); x.fillStyle = '#F1502F'; x.beginPath(); x.ellipse(cx + hx * .33, cy - hx * .4, hx * .16, hx * .25, .6, 0, TAU); x.fill();
    if (fly) { const k = clamp((t - fly.t) / 900, 0, 1), [X, Y] = P(fly.m), e = k * k * (3 - 2 * k); x.fillStyle = '#5F6E12'; const bx = mix(cx, X, e), by = mix(cy, Y, e) - Math.sin(k * Math.PI) * R * .25, s = dot * 1.9; x.beginPath(); x.roundRect(bx - s, by - s * .75, s * 2, s * 1.5, s * .5); x.fill(); x.beginPath(); x.moveTo(bx - s * .5, by + s * .6); x.lineTo(bx - s * .9, by + s * 1.3); x.lineTo(bx + s * .2, by + s * .7); x.fill(); if (k === 1) { const m = fly.m; m.s = 'in'; m.lit = 1; won++; fly = null; setTimeout(() => card.classList.remove('on'), 700); setTimeout(() => { cur = null; }, 1150); } } };
};

TOY.harmonize = el => {
  const b = board(el), N = [.6, .48, .48, .36, .42, .54, .68, .6, .42, .3, .36, .48], K = [64, 67, 67, 71, 69, 65, 62, 64, 69, 72, 71, 67]; let v = null, trail = [], sy = .5;
  const hz = y => 440 * 2 ** ((mix(81, 52, y) - 69) / 12), off = () => { if (v) { v.g.gain.setTargetAtTime(0, ac.currentTime, .06); const o = v.o; setTimeout(() => o.forEach(q => q.stop()), 500); v = null; } };
  b.c.addEventListener('pointerdown', e => { audio(); off(); const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 850; f.Q.value = .8; g.gain.value = 0; g.gain.setTargetAtTime(.35, ac.currentTime, .05); const o = [-6, 6].map(d => { const q = ac.createOscillator(); q.type = 'sawtooth'; q.detune.value = d; q.connect(f); q.start(); return q; }); f.connect(g).connect(out); v = { g, o }; });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, off)); el.sleep = off; el.held = () => v;
  return (t, p) => { const [w, h] = b.fit(), x = b.x, L = clamp(w * .2, 110, 260), m = w * .42, o = calm ? L * .4 : t * .12, r = clamp(h * .035, 6, 13), now = N[((Math.floor(o / L) % 12) + 12) % 12]; let hit = false; sy = mix(sy, p.in || v ? clamp(p.y / h, .08, .92) : now + (calm ? 0 : Math.sin(t / 170) * .012), p.in || v ? .6 : .09); const y = sy;
    for (let i = Math.floor((o - m) / L) - 1; i < (o + w - m) / L + 1; i++) { const k = ((i % 12) + 12) % 12, n = N[k], X = i * L - o + m, a = X < m && X + L - r * 2 > m, ok = a && Math.abs(y - n) < .07; if (ok) hit = true; x.fillStyle = a ? '#F59E0B' : '#7a4f0b'; x.shadowColor = '#F59E0B'; x.shadowBlur = a ? 26 : 0; x.beginPath(); x.roundRect(X, n * h - r, L - r * 2, r * 2, r); x.fill(); }
    x.shadowBlur = 0; trail.unshift(y); trail.length = Math.min(trail.length, 70); x.strokeStyle = 'rgba(255,107,107,.55)'; x.lineWidth = 3; x.lineJoin = 'round'; x.beginPath(); trail.forEach((q, i) => i ? x.lineTo(m - i * w * .006, q * h) : x.moveTo(m, q * h)); x.stroke(); x.shadowColor = '#ff6b6b'; x.shadowBlur = hit ? 46 : 16; disc(x, m, y * h, r * (v ? 1.5 : 1.15), hit ? '#fff' : '#ff6b6b'); x.shadowBlur = 0; if (v) v.o.forEach(q => q.frequency.setTargetAtTime(hz(y), ac.currentTime, .03)); };
};

TOY.co = el => {
  const b = board(el), C = ['#27ff88', '#FF9FFC', '#ff4b4b', '#fff'], D = Array.from({ length: 26 }, (_, i) => ({ x: (i * .618) % 1, y: (i * .381 + .1) % 1, a: i * 2.4, c: C[i % 4] }));
  return (t, p) => { const [w, h] = b.fit(), x = b.x, u = Math.min(w, h); D.forEach(d => { d.a += (Math.random() - .5) * .25; const sp = calm ? 0 : .0011; d.x += Math.cos(d.a) * sp; d.y += Math.sin(d.a) * sp; const dx = p.x / w - d.x, dy = p.y / h - d.y, q = Math.hypot(dx, dy); if (p.in && q < .5 && q > .12) { d.x += dx * .02; d.y += dy * .02; } if (d.x < .05 || d.x > .95 || d.y < .05 || d.y > .95) d.a = Math.atan2(.5 - d.y, .5 - d.x); d.x = clamp(d.x, .04, .96); d.y = clamp(d.y, .05, cur === 'co' ? .94 : .8); });
    for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) { const A = D[i], B = D[j], X = (A.x - B.x) * w || .1, Y = (A.y - B.y) * h, q = Math.hypot(X, Y), o = (u * .085 - q) / q * .2; if (o > 0) { A.x += X * o / w; B.x -= X * o / w; A.y += Y * o / h; B.y -= Y * o / h; } }
    for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) { const A = D[i], B = D[j], q = Math.hypot(A.x - B.x, A.y - B.y); if (q < .2) { x.strokeStyle = A.c; x.globalAlpha = 1 - q / .2; x.lineWidth = u * .011; x.beginPath(); x.moveTo(A.x * w, A.y * h); x.lineTo(B.x * w, B.y * h); x.stroke(); } } x.globalAlpha = 1; D.forEach(d => { disc(x, d.x * w, d.y * h, u * .03, d.c); disc(x, d.x * w, d.y * h, u * .012, '#1A1A1A'); }); };
};

TOY.forge = el => {
  const b = board(el), R = Math.PI / 180, V = (a, o) => [Math.cos(a * R) * Math.sin(o * R), Math.sin(a * R), Math.cos(a * R) * Math.cos(o * R)], C = [[40.4, -3.7], [51.5, -.1], [48.9, 2.35], [25.2, 55.3], [19.4, -99.1], [4.7, -74.1], [-23.5, -46.6], [40.7, -74], [1.35, 103.8]].map(c => V(...c)); let D = [], rot = .25, sp = .0022, drag = null; fetch('/assets/dots.json').then(r => r.json()).then(d => D = d.map(c => V(...c))).catch(() => {});
  b.c.addEventListener('pointerdown', e => { drag = e.clientX; b.c.setPointerCapture(e.pointerId); }); b.c.addEventListener('pointermove', e => { if (drag !== null) { sp = (e.clientX - drag) * .006; rot += sp; drag = e.clientX; } }); ['pointerup', 'pointercancel'].forEach(n => b.c.addEventListener(n, () => drag = null));
  return t => { const [w, h] = b.fit(), x = b.x, r = Math.min(w, h) * .41, X = w / 2, Y = h / 2; if (drag === null) { rot += sp; sp = mix(sp, calm ? 0 : .0022, .025); } const g = x.createRadialGradient(X + r * .7, Y - r * .8, 0, X + r * .7, Y - r * .8, r * 1.7); g.addColorStop(0, 'rgba(255,96,0,.8)'); g.addColorStop(.5, 'rgba(220,30,60,.3)'); g.addColorStop(1, 'rgba(0,0,102,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); disc(x, X, Y, r * 1.01, '#00004a');
    const c = Math.cos(rot), s = Math.sin(rot), P = ([a, d, z]) => { const A = a * c + z * s, Z = z * c - a * s; return [X + A * r, Y - (d * .913 - Z * .407) * r, d * .407 + Z * .913]; }; for (const d of D) { const [a, e, z] = P(d); if (z > 0) { x.globalAlpha = .3 + z * .7; x.fillStyle = '#47BFFF'; const q = r * .0085 * 2; x.fillRect(a - q / 2, e - q / 2, q, q); } } x.globalAlpha = 1;
    x.strokeStyle = '#FFB000'; x.lineWidth = Math.max(2, r * .012); C.slice(1).forEach(B => { x.beginPath(); let up = 0; for (let i = 0; i <= 36; i++) { const k = i / 36, m = C[0].map((v, j) => mix(v, B[j], k)), l = Math.hypot(...m), e = 1 + .24 * Math.sin(Math.PI * k), [a, d, z] = P(m.map(v => v / l * e)); if (z > -.05) { up ? x.lineTo(a, d) : x.moveTo(a, d); up = 1; } else up = 0; } x.stroke(); const [a, d, z] = P(B); if (z > 0) disc(x, a, d, r * .024, '#fff'); }); const [a, d, z] = P(C[0]); if (z > 0) disc(x, a, d, r * .042, '#FFB000'); };
};

TOY.hedit = el => { const p = $('p', el), s = $('.hb span', el); let k; p.addEventListener('input', () => { s.textContent = 'editing…'; clearTimeout(k); k = setTimeout(() => s.textContent = 'saved ✓', 700); }); p.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); p.blur(); } if (e.key === 'Escape') p.blur(); }); return () => {}; };

TOY.office = el => { el.addEventListener('click', () => el.classList.toggle('on')); const l = $('.lit', el); let X = 0, Y = 0; return (t, p) => { const w = el.clientWidth, h = el.clientHeight, k = p.in ? .5 : .05; X = mix(X, p.in ? p.x : w * (.5 + (calm ? 0 : .32 * Math.sin(t / 1900))), k); Y = mix(Y, p.in ? p.y : h * .44, k); l.style.setProperty('--x', X + 'px'); l.style.setProperty('--y', Y + 'px'); }; };

TOY.brain = el => {
  const b = board(el), K = ['#56e1f0', '#8f7dff', '#47e39b', '#ffc266', '#7db2ff', '#fff'], S = Array.from({ length: 70 }, (_, i) => { const r = Math.sqrt((i + .5) / 70); return { a: i * 2.399, r, k: K[i * 13 % 6], s: 1.4 + i * 7 % 5 * .55, p: 0 }; }), T = ['Honest Zeros, Restless Nights', 'Green Tests, Wrong Model', 'Three Nights Wrong', 'The Replies Come Home'], d = $('.dream', el); let n = 0, k, pulse = -1e9;
  el.addEventListener('click', () => { d.classList.remove('on'); clearTimeout(k); pulse = performance.now(); setTimeout(() => { d.textContent = T[n++ % 4]; d.classList.add('on'); }, 350); k = setTimeout(() => d.classList.remove('on'), 4600); });
  return (t, p) => { const [w, h] = b.fit(), x = b.x, u = Math.min(w, h), tt = calm ? 0 : t, age = (t - pulse) / 1400, dim = d.classList.contains('on') ? .35 : 1, Q = S.map((s, i) => { let X = w / 2 + Math.cos(s.a + tt / 26000) * s.r * w * .5, Y = h / 2 + Math.sin(s.a + tt / 26000) * s.r * h * .48; const dx = p.x - X, dy = p.y - Y, q = Math.hypot(dx, dy); if (q < u * .34) { X += dx * .22 * (1 - q / (u * .34)); Y += dy * .22 * (1 - q / (u * .34)); } return [X, Y, s, q]; }); x.lineWidth = 1;
    for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) { const q = Math.hypot(Q[i][0] - Q[j][0], Q[i][1] - Q[j][1]); if (q < u * .2) { const near = Math.max(0, 1 - Q[i][3] / (u * .36)); x.strokeStyle = `rgba(86,225,240,${(1 - q / (u * .2)) * (.22 + near * .75) * dim})`; x.beginPath(); x.moveTo(Q[i][0], Q[i][1]); x.lineTo(Q[j][0], Q[j][1]); x.stroke(); } } Q.forEach(([X, Y, s]) => { const ring = age < 1 ? Math.max(0, 1 - Math.abs(Math.hypot(X - w / 2, Y - h / 2) - age * w * .7) / 60) : 0; x.globalAlpha = Math.min(1, dim + ring); disc(x, X, Y, s.s * u / 420 + ring * 5, s.k); }); x.globalAlpha = 1; };
};

TOY.quiz = el => { $$('button', el).forEach(b => b.onclick = () => { b.classList.add('ok' in b.dataset ? 'ok' : 'no'); if ('ok' in b.dataset) setTimeout(() => $$('button', el).forEach(q => q.classList.remove('no', 'ok')), 2600); }); return () => {}; };

TOY.founders = el => { const b = $('.book', el); b.onclick = () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); return () => {}; };

TOY.wrapped = el => {
  const b = board(el); let lv = .35; return (t, p) => { const [w, h] = b.fit(), x = b.x, s = Math.min(w * .84, h * .88 / 1.72), W = s, H = s * 1.72, X = (w - W) / 2, Y = (h - H) / 2 - h * .02; const me = p.in && p.you; lv = mix(lv, me ? clamp(1 - (p.y - Y - H * .26) / (H * .42), 0, 1) : .35, me ? .12 : .04); x.fillStyle = '#f5f4f0'; x.beginPath(); x.roundRect(X, Y, W, H, W * .1); x.fill(); for (let i = 0; i < 5; i++) { x.fillStyle = i < 3 ? '#1a1f16' : '#cfcabb'; x.fillRect(X + W * (.08 + i * .17), Y + H * .045, W * .15, H * .009); }
    const cx = X + W / 2, cy = Y + H * .46; x.save(); x.beginPath(); x.ellipse(cx, cy, W * .28, W * .39, .28, 0, TAU); x.clip(); x.fillStyle = '#e2ded2'; x.fillRect(X, Y, W, H); x.fillStyle = '#a4b71c'; const top = cy + W * .38 - lv * W * .76; x.beginPath(); x.moveTo(X, Y + H); for (let i = 0; i <= 20; i++) x.lineTo(X + W * i / 20, top + (calm ? 0 : Math.sin(i * .8 + t / 260) * W * .012)); x.lineTo(X + W, Y + H); x.fill(); x.restore(); x.lineWidth = W * .018; x.strokeStyle = '#1a1f16'; x.beginPath(); x.ellipse(cx, cy, W * .28, W * .39, .28, 0, TAU); x.stroke(); x.fillStyle = '#f45227'; x.beginPath(); x.ellipse(cx + W * .1, cy - W * .325, W * .08, W * .04, .28, 0, TAU); x.fill(); x.fillStyle = '#1a1f16'; x.font = `800 ${W * .25}px Manrope,system-ui`; x.textAlign = 'center'; x.fillText(Math.round(lv * 100) + '%', cx, Y + H * .9); };
};

TOY.clones = el => {
  const b = board(el), C = ['#3E8FE8', '#E87BA4', '#EDA100', '#22B98A']; let L = ['engineer', 'teacher', 'codebreaker', 'mapmaker'], W, t0 = -1; const roll = () => { W = C.map(() => Array.from({ length: 4 }, () => Math.random())); t0 = performance.now(); L = L.map(v => [Math.random(), v]).sort((a, c) => a[0] - c[0]).map(v => v[1]); }; roll(); el.addEventListener('click', roll); el.wake = roll;
  return t => { const [w, h] = b.fit(), x = b.x, k = calm ? 1 : clamp((t - t0) / 2200, 0, 1), fs = clamp(Math.min(h * .078, w * .046), 12, 34), x0 = Math.max(w * .06, 26), x1 = w * .67, y0 = h * .47; x.font = `600 ${fs}px Bricolage,system-ui`; x.textBaseline = 'middle'; x.lineWidth = clamp(Math.min(h, w) * .022, 3, 9); x.lineCap = x.lineJoin = 'round'; C.forEach((c, i) => { const ye = h * (.15 + .215 * i), N = 90, Y = s => { const e = s * s * (3 - 2 * s), q = Math.sin(s * Math.PI); let o = 0; W[i].forEach((r, j) => o += (r - .5) * Math.sin(s * (j + 1) * 3.6 + r * 6) * q); return mix(y0, ye, e) + o * h * .3; }; x.strokeStyle = c; x.beginPath(); for (let j = 0; j <= N * k; j++) { const s = j / N; j ? x.lineTo(mix(x0, x1, s), Y(s)) : x.moveTo(x0, y0); } x.stroke(); if (k < 1) disc(x, mix(x0, x1, k), Y(k), x.lineWidth * 1.3, '#fff'); else { x.fillStyle = '#F2F6F1'; x.fillText(L[i], x1 + w * .025, ye); } }); disc(x, x0, y0, clamp(h * .05, 7, 20), '#F2F6F1'); };
};

TOY.studio = el => {
  const tall = [[4, 3], [50, 5], [8, 28], [52, 29], [3, 52], [48, 54], [25, 75]];
  [['3%', '9%', -5, 'radial-gradient(circle,#f00 0 13%,#000 14% 26%,#EEFF00 27% 35%,#000 36%)'], ['27%', '4%', 3, 'radial-gradient(circle at 50% 62%,#be4870 0 34%,#1A1517 35%)'], ['52%', '12%', -2, 'radial-gradient(circle at 50% 120%,#7c9a16 0 62%,#FAFAF7 63%)'], ['73%', '5%', 6, 'conic-gradient(from 200deg,#2f74ff,#7b2ff0,#e6359a,#2f74ff)'], ['12%', '47%', 4, 'repeating-linear-gradient(0deg,#0D0D0F 0 16%,#F59E0B 17% 22%,#0D0D0F 23% 30%)'], ['40%', '50%', -6, 'radial-gradient(circle at 70% 24%,#FFB000 0 9%,transparent 10%),linear-gradient(#000066,#0098E4)'], ['66%', '46%', 2, 'linear-gradient(135deg,#6C63FF 50%,#fff 50%)']].forEach(([x, y, r, a], i) => { const p = document.createElement('div'); p.className = 'pol'; p.style.cssText = `--x:${x};--y:${y};--X:${tall[i][0]}%;--Y:${tall[i][1]}%;--r:${r}deg;--a:${a}`; p.innerHTML = '<div></div>'; el.append(p); let o = null; p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); const R = el.getBoundingClientRect(); o = [e.clientX - p.offsetLeft, e.clientY - p.offsetTop, R.width, R.height]; p.classList.add('up'); el.append(p); p.setPointerCapture(e.pointerId); }); p.addEventListener('pointermove', e => { if (!o) return; const X = clamp((e.clientX - o[0]) / o[2] * 100, -10, 88) + '%', Y = clamp((e.clientY - o[1]) / o[3] * 100, -10, 80) + '%'; ['--x', '--X'].forEach(n => p.style.setProperty(n, X)); ['--y', '--Y'].forEach(n => p.style.setProperty(n, Y)); p.style.setProperty('--r', r + clamp(e.movementX || 0, -14, 14) + 'deg'); }); ['pointerup', 'pointercancel'].forEach(n => p.addEventListener(n, () => { o = null; p.classList.remove('up'); })); }); return () => {};
};

TOY.olive = el => {
  const b = board(el); let m = 0; el.addEventListener('click', () => m = (m + 1) % 7);
  return (t, p) => { const [w, h] = b.fit(), x = b.x, u = Math.min(w, h), X = w / 2, Y = h * .52 + (calm ? 0 : Math.sin(t / 700) * u * .008), R = u * .25, H = u * .33; x.lineCap = 'round'; x.strokeStyle = '#365314'; x.lineWidth = u * .028; x.beginPath(); x.moveTo(X, Y - H); x.quadraticCurveTo(X - u * .02, Y - H - u * .06, X + u * .03, Y - H - u * .1); x.stroke(); x.fillStyle = '#9ccc3c'; x.beginPath(); x.ellipse(X + u * .12, Y - H - u * .08, u * .1, u * .045, -.35, 0, TAU); x.fill(); const g = x.createLinearGradient(X - R, Y - H, X + R, Y + H); g.addColorStop(0, '#b4c661'); g.addColorStop(1, '#3f6212'); x.fillStyle = g; x.beginPath(); x.ellipse(X, Y, R, H, 0, 0, TAU); x.fill();
    const a = Math.atan2(p.y - Y, p.x - X), k = Math.min(1, Math.hypot(p.x - X, p.y - Y) / u) * u * .022, sl = m === 5 || (!calm && t % 4300 > 4170); [-1, 1].forEach(s => { const ex = X + s * u * .085, ey = Y - u * .05; if (sl) { x.strokeStyle = '#1a2e05'; x.lineWidth = u * .018; x.beginPath(); x.arc(ex, ey - u * .012, u * .035, .3, Math.PI - .3); x.stroke(); } else { const r = u * (m === 6 ? (s < 0 ? .055 : .036) : .046); disc(x, ex, ey, r, '#fff'); disc(x, ex + Math.cos(a) * k, ey + Math.sin(a) * k, r * .55, '#1a2e05'); } });
    x.fillStyle = x.strokeStyle = '#b8402c'; x.lineWidth = u * .022; x.beginPath(); const my2 = Y + u * .1; [() => x.ellipse(X, my2, u * .03, u * .018, 0, 0, TAU), () => x.ellipse(X, my2, u * .02, u * .026, 0, 0, TAU), () => x.roundRect(X - u * .04, my2, u * .08, u * .018, u * .009), () => x.ellipse(X, my2, u * .05, u * (calm ? .03 : .022 + .02 * Math.abs(Math.sin(t / 110))), 0, 0, TAU), () => x.arc(X, my2 - u * .02, u * .07, .15, Math.PI - .15), () => x.ellipse(X, my2, u * .022, u * .014, 0, 0, TAU), () => x.arc(X, my2 + u * .035, u * .045, Math.PI + .3, -.3)][m](); m === 6 ? x.stroke() : x.fill(); };
};

TOY.reachy = el => {
  const b = board(el); let lx = 0, ly = 0, hi = 0; el.addEventListener('click', () => hi = performance.now());
  return (t, p) => { const [w, h] = b.fit(), x = b.x, u = Math.min(w * 1.2, h * .86), X = w / 2, Y = h * .46; lx = mix(lx, clamp((p.x - X) / w, -1, 1), .12); ly = mix(ly, clamp((p.y - Y) / h, -1, 1), .12); const wig = (t - hi < 1300 ? Math.sin(t / 55) * .3 : 0); x.fillStyle = '#9aa8c4'; x.beginPath(); x.roundRect(X - u * .15, Y + u * .2, u * .3, u * .2, u * .06); x.fill(); x.save(); x.translate(X + lx * u * .05, Y + ly * u * .04); x.rotate(lx * .16); x.strokeStyle = '#e8edf7'; x.lineWidth = u * .018; x.lineCap = 'round'; [-1, 1].forEach(s => { const a = -Math.PI / 2 + s * (.5 + wig) + lx * .25, ex = s * u * .13 + Math.cos(a) * u * .22, ey = -u * .14 + Math.sin(a) * u * .22; x.beginPath(); x.moveTo(s * u * .13, -u * .14); x.quadraticCurveTo(s * u * .13, -u * .24, ex, ey); x.stroke(); disc(x, ex, ey, u * .026, '#f6c452'); }); x.fillStyle = '#e8edf7'; x.beginPath(); x.roundRect(-u * .27, -u * .16, u * .54, u * .35, u * .14); x.fill(); [[-.11, .105], [.13, .08]].forEach(([a, r]) => { disc(x, a * u + lx * u * .02, 0, r * u, '#0c172b'); disc(x, a * u + lx * u * .06, ly * u * .05 - u * .01, r * u * .36, '#7af5c4'); }); x.restore(); };
};

TOY.clawdio = el => { const b = $('button', el); let f = 1; b.onclick = () => { f *= -1; b.animate && !calm && b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(18deg)' }, { transform: 'scale(1)' }], 380); }; return (t, p) => { const r = el.clientWidth; b.style.setProperty('--a', clamp((p.x - r / 2) / r, -1, 1) * 26 + 'deg'); }; };

TOY.odysseus = el => {
  const b = board(el); let st = .25, bx = .3; el.addEventListener('click', () => st = 1);
  return (t, p) => { const [w, h] = b.fit(), x = b.x, T = calm ? 0 : t, v = Math.min(w, h); st = mix(st, .25, .006); const f = (X, o) => Math.sin(X / (w * .07) + T / 620 + o) * v * .05 * (1 + st * 1.6) + Math.sin(X / (w * .027) - T / 410 + o) * v * .02 * st * 4, sea = (y, o, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let X = 0; X <= w + 8; X += 8) x.lineTo(X, h * y + f(X, o)); x.lineTo(w, h); x.fill(); }; if (st > .6 && Math.random() < .08 && !calm) { x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(0, 0, w, h); } disc(x, w * .84, h * .24, v * .09, st > .5 ? '#5c6370' : '#f2e2b6'); sea(.6, 1.5, '#355a66'); bx = mix(bx, clamp(p.x / w, .08, .92), .012); const X = bx * w, y = h * .68 + f(X, 0), a = Math.atan2(f(X + 20, 0) - f(X - 20, 0), 40), s = v * .42; x.save(); x.translate(X, y); x.rotate(a); x.fillStyle = '#e06c75'; x.beginPath(); x.moveTo(0, -s); x.lineTo(0, -s * .22); x.lineTo(-s * .5, -s * .22); x.fill(); x.globalAlpha = .6; x.beginPath(); x.moveTo(0, -s * .8); x.lineTo(0, -s * .22); x.lineTo(s * .42, -s * .22); x.fill(); x.globalAlpha = 1; x.fillStyle = '#f3d9b8'; x.beginPath(); x.moveTo(-s * .6, -s * .14); x.lineTo(s * .6, -s * .14); x.quadraticCurveTo(s * .4, s * .12, 0, s * .12); x.quadraticCurveTo(-s * .4, s * .12, -s * .6, -s * .14); x.fill(); x.restore(); sea(.69, 0, '#234651'); sea(.84, 2.6, '#142c34'); };
};

TOY.femme = el => {
  const b = board(el), R = [['#FF94A6', [[0, 56]]], ['#FF6FDC', [[8, 32], [40, 56]]], ['#DD86E8', [[16, 32], [40, 56]]], ['#EE7DB8', [[16, 32], [40, 56]]]], off = new Set; let ph = 0; const geo = (w, h) => ({ y: h * .07, r: (h * .93 - 42) / 4 });
  el.addEventListener('click', e => { const [X, Y, w, h] = local(e, el), g = geo(w, h), i = Math.floor((Y - g.y) / g.r), bar = X / w * 56; R[i] && R[i][1].forEach((c, j) => { if (bar >= c[0] && bar < c[1]) { const k = i + '-' + j; off.has(k) ? off.delete(k) : off.add(k); } }); });
  return (t, p) => { const [w, h] = b.fit(), x = b.x, g = geo(w, h); x.fillStyle = '#8f8f8f'; x.fillRect(0, 0, w, g.y); x.fillStyle = '#333'; for (let i = 0; i < 56; i += 4) x.fillRect(i / 56 * w, 0, 1, g.y); ph = p.in ? p.x : (ph + (calm ? 0 : w / 1500)) % w; R.forEach(([c, C], i) => { const y = g.y + i * g.r; x.fillStyle = '#b0b0b0'; x.fillRect(0, y + 1, w, g.r - 2); C.forEach(([a, z], j) => { const X = a / 56 * w, W = (z - a) / 56 * w, mu = off.has(i + '-' + j), live = !mu && ph > X && ph < X + W; x.fillStyle = mu ? '#a0a0a0' : c; x.fillRect(X + 1, y + 1, W - 2, g.r - 2); x.fillStyle = mu ? '#8a8a8a' : 'rgba(0,0,0,.55)'; const n = Math.floor(W / 6); for (let k = 1; k < n; k++) { const q = Math.abs(Math.sin(k * 12.9 + i * 7 + j) * Math.sin(k * .31 + i)); const near = live ? Math.max(0, 1 - Math.abs(X + k * 6 - ph) / 70) : 0, H = (g.r - 12) * (.1 + q * .55 + near * .3); x.fillRect(X + k * 6, y + g.r / 2 - H / 2, 3, H); } }); }); x.fillStyle = '#000'; x.fillRect(ph, 0, 2, h - 42); x.beginPath(); x.moveTo(ph - 7, 0); x.lineTo(ph + 9, 0); x.lineTo(ph + 1, 10); x.fill(); };
};

TOY.observatory = el => { const b = board(el); let r = 0; return (t, p) => { const [w, h] = b.fit(), x = b.x, u = Math.min(w, h) * .4, k = clamp(w / h * .9, 1, 2.7), X = w / 2, Y = h * .45; r = mix(r, Math.atan2(p.y - Y, p.x - X) * .5, .03); x.strokeStyle = '#e8a946'; x.lineWidth = 1; for (let i = 1; i < 5; i++) { x.globalAlpha = .75 - i * .12; x.setLineDash(i % 2 ? [3, 6] : []); x.beginPath(); x.ellipse(X, Y, u * k * i / 4.3, u * i / 4.3, 0, 0, TAU); x.stroke(); } x.setLineDash([]); x.globalAlpha = 1; for (let i = 0; i < 13; i++) { const q = 1 + i % 4, a = i * 2.4 + r * (q % 2 ? 1 : -1) * 2 + (calm ? 0 : t / (9000 + q * 4000)) * (q % 2 ? 1 : -1), R = u * q / 4.3; x.globalAlpha = .25; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * R * k, Y + Math.sin(a) * R); x.stroke(); x.globalAlpha = 1; disc(x, X + Math.cos(a) * R * k, Y + Math.sin(a) * R, u * (.03 + i % 3 * .014), '#f0c060'); } x.fillStyle = '#e8a946'; x.beginPath(); x.roundRect(X - u * .11, Y - u * .11, u * .22, u * .22, u * .06); x.fill(); }; };

TOY.course = el => { const b = board(el); let ex = 0, ey = 0; return (t, p) => { const [w, h] = b.fit(), x = b.x, u = Math.min(w, h), X = w / 2, Y = h / 2; ex = mix(ex, clamp((p.x - X) / w, -1, 1), .08); ey = mix(ey, clamp((p.y - Y) / h, -1, 1), .08); const bg = x.createRadialGradient(w * .8, h * .1, 0, w * .8, h * .1, u * 1.4); bg.addColorStop(0, '#3a0c7e'); bg.addColorStop(.5, '#0a0840'); bg.addColorStop(1, '#03021f'); x.fillStyle = bg; x.fillRect(0, 0, w, h); const g = x.createConicGradient ? x.createConicGradient(calm ? 3.5 : t / 5000, X, Y) : null; if (g) { [[0, '#2f74ff'], [.33, '#7b2ff0'], [.66, '#e6359a'], [1, '#2f74ff']].forEach(s => g.addColorStop(...s)); } x.strokeStyle = g || '#7b2ff0'; x.shadowColor = '#7b2ff0'; x.shadowBlur = u * .12; x.lineWidth = u * .13; x.beginPath(); x.arc(X, Y, u * .31, 0, TAU); x.stroke(); x.shadowColor = '#ff8a2c'; disc(x, X + ex * u * .2, Y + ey * u * .2, u * (calm ? .07 : .07 + .006 * Math.sin(t / 500)), '#fff'); x.shadowBlur = 0; }; };

/* after Kate's compass field on oliviolabs.com */
TOY.site = el => { const b = board(el); let N = [], k = ''; const wave = []; el.addEventListener('pointerdown', e => { const [x, y] = local(e, el); wave.push([x, y, performance.now()]); if (wave.length > 3) wave.shift(); }); return (t, p) => { const [w, h] = b.fit(), x = b.x, S = clamp(w / 30, 17, 30), R = Math.max(150, h * .75); if (k !== w + '|' + h) { k = w + '|' + h; N = []; for (let r = 0; r * S < h + S; r++) for (let c = 0; c * S < w + S; c++) N.push({ x: c * S + Math.sin(c * 12.9898 + r * 78.233) * S / 3, y: r * S + Math.cos(c * 39.346 + r * 11.135) * S / 3, a: Math.sin(c * 7.13 + r * 3.71) * Math.PI, s: 0, e: 0 }); } x.lineCap = 'round'; x.lineWidth = 1.5; const aim = (n, q, m) => { let d = (q - n.a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; n.s += d * m; }; for (const n of N) { const D = Math.hypot(p.x - n.x, p.y - n.y); if (D < R) { n.e = Math.max(n.e, 1 - D / R); aim(n, Math.atan2(p.y - n.y, p.x - n.x), .45); } for (const [X, Y, T] of wave) { const g = t - T; if (g > 600) continue; const B = 1 - Math.min(1, Math.abs(Math.hypot(n.x - X, n.y - Y) - g / 600 * 560) / 60); if (B > 0) { n.e = Math.min(1, n.e + B * .4); aim(n, Math.atan2(n.y - Y, n.x - X), .12 * B); } } n.s *= .46; n.a += n.s; n.e *= .86; if (n.e < .03) continue; const l = 3 + n.e * 6, C = Math.cos(n.a) * l, Z = Math.sin(n.a) * l; x.strokeStyle = `rgba(116,148,26,${Math.min(.75, n.e)})`; x.beginPath(); x.moveTo(n.x - C, n.y - Z); x.lineTo(n.x + C, n.y + Z); x.stroke(); if (n.e > .25) disc(x, n.x + C, n.y + Z, 2.1, D < 95 ? '#E54D2E' : '#93B620'); } }; };

TOY.ecomute = el => { const b = board(el); let bx = -1, a = 0; return (t, p) => { const [w, h] = b.fit(), x = b.x, u = Math.min(w, h), Y = h * .68, r = u * .13; x.strokeStyle = '#e1e7f0'; x.lineWidth = 1; for (let i = 0; i < w; i += u / 7) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let i = 0; i < h; i += u / 7) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } if (bx < 0) bx = w / 2; const nx = mix(bx, clamp(p.x, u * .35, w - u * .35), .05); a += (nx - bx) / r; bx = nx; x.strokeStyle = '#64748b'; x.lineWidth = 2; x.setLineDash([2, 8]); x.lineCap = 'round'; x.beginPath(); x.moveTo(0, Y + r); x.lineTo(w, Y + r); x.stroke(); x.setLineDash([]); x.strokeStyle = '#1a365d'; x.lineWidth = u * .02; x.lineJoin = 'round'; const L = bx - u * .19, R = bx + u * .19; [L, R].forEach(c => { x.beginPath(); x.arc(c, Y, r, 0, TAU); x.stroke(); x.save(); x.lineWidth = u * .007; for (let i = 0; i < 3; i++) { const q = a + i * Math.PI / 3; x.beginPath(); x.moveTo(c - Math.cos(q) * r, Y - Math.sin(q) * r); x.lineTo(c + Math.cos(q) * r, Y + Math.sin(q) * r); x.stroke(); } x.restore(); }); const T = Y - u * .22; x.beginPath(); x.moveTo(L, Y); x.lineTo(bx - u * .07, T); x.lineTo(bx + u * .13, T); x.lineTo(bx, Y); x.closePath(); x.moveTo(R, Y); x.lineTo(bx + u * .11, T - u * .07); x.lineTo(bx + u * .18, T - u * .07); x.moveTo(bx, Y); x.lineTo(bx - u * .09, T - u * .05); x.moveTo(bx - u * .14, T - u * .05); x.lineTo(bx - u * .04, T - u * .05); x.stroke(); }; };

/* ---------- the other nineteen toys live in more.js ---------- */
(window.MORE || []).forEach(f => Object.assign(TOY, f({ $, $$, board, local, disc, mix, clamp, TAU, calm, audio, speaker: () => [ac, out], isOpen: id => cur === id, isPlaying: id => cur === id && !tiles[id].read })));

/* ---------- borders: edges.js has one per project ---------- */
let hot = null; const noHover = matchMedia('(hover:none)');
function border(k, t, p) {
  const want = hot === k.id && !cur ? 1 : 0; if (want && !k.on) { k.t0 = t; k.on = true; k.tile.classList.add('hot'); } if (!want && k.on) { k.on = false; k.tile.classList.remove('hot'); }
  k.e = calm ? want : mix(k.e, want, want ? .17 : .24); if (k.e < .01) { if (k.edge && !k.clean) { k.edge.fit(); k.clean = true; } return; }
  if (!k.edge) { k.edge = board(k.tile); k.edge.c.className = 'edge'; } k.clean = false;
  const [w, h] = k.edge.fit(), x = k.edge.x, B = clamp(Math.min(w, h) * .055, 11, 20), o = 3.4 * B * (1 - k.e); k.tile.style.setProperty('--bw', B * 1.15 + 'px');
  x.save(); x.translate(w / 2, h / 2); x.scale(1 + o / w, 1 + o / h); x.translate(-w / 2, -h / 2); EDGES[k.id](x, w, h, calm ? 4000 : t, p, B, calm ? 4000 : t - k.t0); x.restore();
}

/* ---------- build the wall ---------- */
const ids = $$('article', wall).map(a => a.id), make = (tag, o) => Object.assign(document.createElement(tag), o);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`, ICON = { x: svg('M5 5l14 14M19 5L5 19'), sh: svg('M12 15V3.5M7.5 7.5L12 3l4.5 4.5M5 12.5V20h14v-7.5'), st: svg('M5 9l7 7 7-7') };
const quiet = (toy, on) => { $$('button:not(.act)', toy).forEach(b => b.tabIndex = on ? -1 : 0); const e = $('[role=textbox]', toy); if (e) { on ? e.removeAttribute('contenteditable') : e.setAttribute('contenteditable', 'true'); } };
ids.forEach((id, i) => {
  const a = $('#' + id), title = a.dataset.name, next = $('#' + ids[(i + 1) % ids.length]), tile = make('div', { className: 'tile' }), toy = $('.toy', a) || make('div', { className: 'toy' }), m = $('.about', a);
  const nm = make('button', { className: 'nm', textContent: title }), x = make('button', { className: 'x', innerHTML: ICON.x + '<span>Close</span>' }), sh = make('button', { className: 'sh', innerHTML: ICON.sh + '<span aria-live="polite">Share</span>' }), st = make('button', { className: 'st', innerHTML: '<span>The story</span>' + ICON.st }), bar = make('div', { className: 'do' }), h = make('h2', { textContent: title, id: 'h-' + id }), nx = make('button', { className: 'nx', innerHTML: '<span>Next</span><b></b>' });
  nm.setAttribute('aria-haspopup', 'dialog'); $('b', nx).textContent = next.dataset.name; m.append(nx);
  bar.append(h, st, sh, x); tile.append(toy, nm, bar, m); a.append(tile); quiet(toy, true);
  nm.onclick = () => open(id); x.onclick = () => history.state && history.state.tile ? history.back() : shut(); nx.onclick = () => open(next.id, true, false, nx); m.addEventListener('click', e => { const l = e.target.closest('a[href^="/play/"]'); if (l && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); open(l.pathname.split('/')[2], true); } }); st.onclick = () => tile.scrollTo({ top: tiles[id].read ? 0 : toy.offsetHeight, behavior: calm ? 'auto' : 'smooth' }); sh.onclick = e => share(id, e.detail > 0);
  /* on the wall: a click anywhere opens the project, a drag or a long hold plays with it, and .act buttons just work */
  let d = null, played = false; tile.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY, performance.now()]; played = false; }, true); tile.addEventListener('pointerup', e => { if (d) played = Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 8 || performance.now() - d[2] > 450; d = null; }, true);
  tile.addEventListener('click', e => { if (cur === id || e.target.closest('.act,.nm')) return; e.stopPropagation(); e.preventDefault(); if (!played) open(id); }, true);
  tile.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hot = id; }); tile.addEventListener('pointerleave', () => { if (hot === id) hot = null; });
  nm.addEventListener('focus', () => { if (nm.matches(':focus-visible')) hot = id; }); nm.addEventListener('blur', () => { if (hot === id) hot = null; });
  tiles[id] = { a, id, tile, toy, nm, m, nx, st, next, see: false, e: 0, read: false, draw: TOY[id](toy) };
  /* opened, the toy fills the screen and the page scrolls on to the story. A finger holding something in the toy drags it instead of scrolling */
  tile.addEventListener('scroll', () => { const k = tiles[id], r = cur === id && tile.scrollTop > toy.offsetHeight * .5; if (r !== k.read) { k.read = r; tile.classList.toggle('read', r); $('span', st).textContent = r ? 'Play' : 'The story'; } }, { passive: true });
  toy.addEventListener('touchstart', e => { if (cur === id && toy.held && toy.held()) e.preventDefault(); }, { passive: false });
});
const io = new IntersectionObserver(es => es.forEach(e => { const k = tiles[e.target.id], was = k.see; k.see = e.isIntersecting; if (was && !k.see && k.toy.sleep && cur !== e.target.id) k.toy.sleep(); if (!was && k.see && k.toy.wake) k.toy.wake(); }), { rootMargin: '60px' });
Object.values(tiles).forEach(k => io.observe(k.a));

/* ---------- category titles: titles.js has one per category ---------- */
const heads = $$('.cat', wall).map(TITLES({ board, mix, clamp, TAU, calm })), io2 = new IntersectionObserver(es => es.forEach(e => { const k = heads.find(q => q.el === e.target); k.see = e.isIntersecting; if (!k.see) k.on = false; }));
heads.forEach(k => io2.observe(k.el));

/* ---------- every project has its own address: /play/<id>/ (tools/play.py writes those pages) ---------- */
const HOME = 'https://anthonyfeghaly.com', ONSITE = /^https?:$/.test(location.protocol);
const addr = id => ONSITE ? (id ? `/play/${id}/` : '/#catalog') : id ? '#' + id : '#/#catalog';
const here = () => {
  if (location.pathname.startsWith('/catalog/')) return '';
  const slug = location.hash.match(/^#\/play\/([\w-]+)\/$/)?.[1] || location.hash.slice(1);
  const project = location.pathname.match(/^\/play\/([\w-]+)/)?.[1];
  return tiles[slug] ? slug : tiles[project] ? project : '';
};
const titled = id => document.title = id ? tiles[id].a.dataset.name + ' | Anthony Feghaly' : 'Anthony Feghaly';
/* phones get their own share sheet, laptops get the link copied */
async function share(id, mouse) {
  const k = tiles[id], url = HOME + `/play/${id}/`, s = $('.sh span', k.tile); if (mouse) k.tile.focus({ preventScroll: true });
  if (noHover.matches && navigator.share) return navigator.share({ title: k.a.dataset.name, url }).catch(() => {});
  let ok = true; try { await navigator.clipboard.writeText(url); } catch { const f = make('input', { value: url, readOnly: true }); f.style.cssText = 'position:absolute;opacity:0'; k.tile.append(f); f.select(); ok = document.execCommand('copy'); f.remove(); k.tile.focus({ preventScroll: true }); }
  if (!ok) return void prompt('Copy this link', url); const say = (v, on) => { s.textContent = v; s.parentNode.classList.toggle('said', on); }; say('Link copied', true); clearTimeout(k.said); k.said = setTimeout(() => say('Share', false), 1800);
}

/* ---------- open a project ---------- */
let cur = null;
const morph = (el, fn, now, by) => { if (!document.startViewTransition || calm || now) return fn(); const was = by || el; was.style.viewTransitionName = 'opened'; const v = document.startViewTransition(() => { was.style.viewTransitionName = ''; fn(); el.style.viewTransitionName = 'opened'; }); v.ready.catch(() => {}); v.finished.catch(() => {}).then(() => el.style.viewTransitionName = ''); };
const masthead = document.querySelector('.catalog-masthead'), wallHeader = document.querySelector('#palace').parentElement;
const put = id => { wallHeader.before(masthead); const k = tiles[id]; k.tile.scrollTop = 0; k.read = false; k.tile.classList.remove('open', 'read'); $('span', k.st).textContent = 'The story'; ['role', 'aria-modal', 'aria-labelledby', 'tabindex'].forEach(n => k.tile.removeAttribute(n)); document.body.classList.remove('lock'); quiet(k.toy, true); if (k.toy.sleep) k.toy.sleep(); cur = null; };
/* the story under a toy lives in stories.js and goes in the first time you open the project */
const tell = k => { if (k.told) return; k.told = true; const s = (window.STORIES || {})[k.id]; if (s) k.nx.insertAdjacentHTML('beforebegin', s()); const c = getComputedStyle(k.next); ['--b', '--f', '--bb', '--bf', '--ff', '--fw', '--ls', '--fz', '--fst'].forEach(n => { k.nx.style.setProperty(n, c.getPropertyValue(n) || 'initial'); }); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { root: k.tile, rootMargin: '0px 0px -22% 0px' }); $$('.band', k.m).forEach(b => io.observe(b)); };
function open(id, replace, now, by, syncOnly = false) {
  const k = tiles[id]; if (!k || cur === id) return; const from = cur;
  if (!syncOnly) {
    if (replace) history.replaceState(history.state, '', addr(id));
    else {
      history.replaceState({ ...history.state, catalogY: from ? tiles[from].tile.scrollTop : scrollY }, '');
      const { walkRoom, walkItem, palaceWalk, indexOffset } = history.state || {};
      history.pushState({ tile: id, walkRoom, walkItem, palaceWalk, indexOffset }, '', addr(id));
    }
  }
  titled(id);
  morph(k.tile, () => { if (from) put(from); cur = id; k.tile.prepend(masthead); tell(k); k.tile.classList.add('open'); k.tile.tabIndex = -1; k.tile.setAttribute('role', 'dialog'); k.tile.setAttribute('aria-modal', 'true'); k.tile.setAttribute('aria-labelledby', 'h-' + id); document.body.classList.add('lock'); quiet(k.toy, false); k.tile.scrollTop = 0; k.tile.focus({ preventScroll: true }); if (k.toy.wake) k.toy.wake(); }, now || from && !by, by);
}
function shut() { if (!cur) return; const id = cur, k = tiles[id], r = k.a.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60) k.a.scrollIntoView({ block: 'center' }); morph(k.tile, () => { put(id); k.nm.focus({ preventScroll: true }); }); if (here()) { const { tile, ...state } = history.state || {}; history.replaceState(state, '', addr()); } titled(); }
window.addEventListener('palace:project', ({ detail: { id, y } }) => {
  if (id) { open(id, true, true, null, true); tiles[id].tile.scrollTop = y || 0; }
  else if (cur) { put(cur); titled(); }
});
addEventListener('keydown', e => { if (!cur) return; const k = tiles[cur]; if (e.key === 'Escape') $('.x', k.tile).click(); if (e.key === 'Tab') { const f = $$('button,a,[contenteditable]', k.tile).filter(n => n.offsetParent && n.tabIndex >= 0), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
document.documentElement.classList.remove('direct'); if (here()) open(here(), true, true, null, true);

/* ---------- one loop for everything on screen ---------- */
let swap = 0, wallFrame = 0;
function wakeWall() {
  if (!wallFrame && !wall.inert && wall.clientWidth) wallFrame = requestAnimationFrame(frame);
}
function frame(t) {
  wallFrame = 0;
  if (wall.inert || !wall.clientWidth) return;
  wander(t); let near = 1e9, best = null;
  for (const id in tiles) { const k = tiles[id]; if (cur ? cur !== id : !k.see) continue; const r = k.toy.getBoundingClientRect(), p = { x: gx - r.left, y: gy - r.top, you: t - lastMove < 3500 }; p.in = p.x >= 0 && p.y >= 0 && p.x <= r.width && p.y <= r.height; if (r.width && r.bottom > 0) k.draw(t, p); if (cur !== id) border(k, t, p); if (noHover.matches && !cur) { const d = Math.abs((r.top + r.bottom) / 2 - innerHeight * .46) + Math.abs((r.left + r.right) / 2 - innerWidth / 2) * .2; if (d < near) { near = d; best = id; } } }
  if (!cur) heads.forEach(k => { if (!k.see) return; const r = k.el.getBoundingClientRect(), p = { x: gx - r.left, y: gy - r.top, you: t - lastMove < 3500 }; p.in = p.y >= 0 && p.y <= r.height; k.draw(t, p); });
  if (noHover.matches && !cur && best !== hot && performance.now() - swap > 500) { hot = best; swap = performance.now(); }
  wallFrame = requestAnimationFrame(frame);
}
new MutationObserver(wakeWall).observe(wall, { attributes: true, attributeFilter: ['inert'] });
// Updating the tile unit changes the wall’s height. Apply it after resize delivery.
new ResizeObserver(() => requestAnimationFrame(() => { size(); wakeWall(); })).observe(wall);
wakeWall();
})();
