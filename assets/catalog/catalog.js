// The landing page: your name in fourteen project letters, my two favorites with the wall's own toys, and the rest of the site as moving words.
(() => {
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const board = el => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.setAttribute('aria-hidden', 'true'); el.prepend(c); let w = 0, h = 0, d = 0; return { c, x, fit(keep) { const D = Math.min(2, devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight; if (W !== w || H !== h || D !== d) { w = W; h = H; d = D; c.width = W * D; c.height = H * D; } x.setTransform(D, 0, 0, D, 0, 0); if (!keep) x.clearRect(0, 0, w, h); return [w, h]; } }; };
const disc = (x, a, b, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(a, b, Math.max(0, r), 0, TAU); x.fill(); };

/* the name: the wall's fourteen letters (home.js), each in one project's colours and type. They shuffle in, a hover changes one, and each opens its project's page. */
const PX = { A: '7C1211127C', N: '7F0408107F', T: '03017F0103', H: '7F0808087F', O: '3E4141413E', Y: '0304780403', F: '7F09090901', E: '7F49494941', G: '3E41415173', L: '7F40404040' };
const pixels = (ch, col) => { let h = ''; for (let i = 0; i < 5; i++) { const v = parseInt(PX[ch].substr(i * 2, 2), 16); for (let r = 0; r < 7; r++) if (v >> r & 1) h += `<rect x="${i + .06}" y="${r + .06}" width=".88" height=".88" rx=".2"/>`; } return `<svg viewBox="0 0 5 7" fill="${col}" aria-hidden="true">${h}</svg>`; };
const OLI = $('#olivio .oli').outerHTML.replace(' class="oli"', '');
const BR = ['jammin', 'co', 'hedit', 'observatory', 'olivio', 'quiz', 'robot', 'forge', 'studio', 'harmonize', 'brain', 'founders', 'clones', 'femme'];
const NAMES = { jammin: 'Jammin’', co: 'co', hedit: 'hedit', observatory: 'Blueprint Observatory', olivio: 'Olivio', quiz: 'QuizMaster', robot: 'The robot', forge: 'IE Forge', studio: 'The Studio', harmonize: 'Harmonize', brain: 'The Brain', founders: 'AI for Founders', clones: 'The Clone Diaries', femme: 'FemmeDyptique' };
const name = $('#name');
name.textContent = '';
const paint = (a, b) => { const ch = a.dataset.c, k = BR[b]; a.className = 'b-' + k; a.dataset.b = b; a.href = `/play/${k}/`; a.setAttribute('aria-label', NAMES[k]); a.innerHTML = k === 'robot' ? pixels(ch, '#EEFF00') : k === 'olivio' && ch === 'O' ? OLI : `<span aria-hidden="true">${k === 'co' ? ch.toLowerCase() : ch}</span>`; };
[...'ANTHONYFEGHALY'].forEach((c, i) => {
  const a = document.createElement('a'); a.dataset.c = c; paint(a, i); name.append(a);
  a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') paint(a, (+a.dataset.b + 1 + Math.floor(Math.random() * 12)) % 14); });
  if (!calm) for (let n = 0, last = 3 + i; n < last; n++) setTimeout(() => paint(a, n === last - 1 ? i : (i + n * 5 + 3) % 14), 90 * n + 200);
});

/* the toys, copied from home.js as they are: change them there first */
const TOY = {};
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
TOY.forge = el => {
  const b = board(el), R = Math.PI / 180, V = (a, o) => [Math.cos(a * R) * Math.sin(o * R), Math.sin(a * R), Math.cos(a * R) * Math.cos(o * R)], C = [[40.4, -3.7], [51.5, -.1], [48.9, 2.35], [25.2, 55.3], [19.4, -99.1], [4.7, -74.1], [-23.5, -46.6], [40.7, -74], [1.35, 103.8]].map(c => V(...c)); let D = [], rot = .25, sp = .0022, drag = null; fetch('/assets/dots.json').then(r => r.json()).then(d => D = d.map(c => V(...c))).catch(() => {});
  b.c.addEventListener('pointerdown', e => { drag = e.clientX; b.c.setPointerCapture(e.pointerId); }); b.c.addEventListener('pointermove', e => { if (drag !== null) { sp = (e.clientX - drag) * .006; rot += sp; drag = e.clientX; } }); ['pointerup', 'pointercancel'].forEach(n => b.c.addEventListener(n, () => drag = null));
  return t => { const [w, h] = b.fit(), x = b.x, r = Math.min(w, h) * .41, X = w / 2, Y = h / 2; if (drag === null) { rot += sp; sp = mix(sp, calm ? 0 : .0022, .025); } const g = x.createRadialGradient(X + r * .7, Y - r * .8, 0, X + r * .7, Y - r * .8, r * 1.7); g.addColorStop(0, 'rgba(255,96,0,.8)'); g.addColorStop(.5, 'rgba(220,30,60,.3)'); g.addColorStop(1, 'rgba(0,0,102,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); disc(x, X, Y, r * 1.01, '#00004a');
    const c = Math.cos(rot), s = Math.sin(rot), P = ([a, d, z]) => { const A = a * c + z * s, Z = z * c - a * s; return [X + A * r, Y - (d * .913 - Z * .407) * r, d * .407 + Z * .913]; }; for (const d of D) { const [a, e, z] = P(d); if (z > 0) { x.globalAlpha = .3 + z * .7; x.fillStyle = '#47BFFF'; const q = r * .0085 * 2; x.fillRect(a - q / 2, e - q / 2, q, q); } } x.globalAlpha = 1;
    x.strokeStyle = '#FFB000'; x.lineWidth = Math.max(2, r * .012); C.slice(1).forEach(B => { x.beginPath(); let up = 0; for (let i = 0; i <= 36; i++) { const k = i / 36, m = C[0].map((v, j) => mix(v, B[j], k)), l = Math.hypot(...m), e = 1 + .24 * Math.sin(Math.PI * k), [a, d, z] = P(m.map(v => v / l * e)); if (z > -.05) { up ? x.lineTo(a, d) : x.moveTo(a, d); up = 1; } else up = 0; } x.stroke(); const [a, d, z] = P(B); if (z > 0) disc(x, a, d, r * .024, '#fff'); }); const [a, d, z] = P(C[0]); if (z > 0) disc(x, a, d, r * .042, '#FFB000'); };
};

/* my favorites: each toy, its border, and a tap that opens its page */
const touch = matchMedia('(hover:none)'); let hot = null, swap = 0;
const P = $$('.pj').map(a => {
  const toy = $('.toy', a), go = $('.open', a), k = { a, id: a.id, toy, draw: TOY[a.id] ? TOY[a.id](toy) : () => {}, see: false, e: 0, on: false };
  let d = null, played = false; // a drag (spinning the globe) or a long press is play, not a tap
  toy.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY, performance.now()]; played = false; }, true);
  toy.addEventListener('pointerup', e => { if (d) played = Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 8 || performance.now() - d[2] > 450; d = null; }, true);
  toy.addEventListener('click', e => { if (!played && !e.target.closest('button,a')) location.href = go.href; });
  a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hot = k; });
  a.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && hot === k) hot = null; });
  a.addEventListener('focusin', () => hot = k);
  a.addEventListener('focusout', e => { if (!a.contains(e.relatedTarget) && hot === k) hot = null; });
  new IntersectionObserver(([e]) => k.see = e.isIntersecting, { rootMargin: '60px' }).observe(a);
  return k;
});

/* the moving border, drawn by the wall's own code (edges.js) */
function border(k, t) {
  const want = hot === k ? 1 : 0; if (want && !k.on) { k.t0 = t; k.on = true; k.a.classList.add('hot'); } if (!want && k.on) { k.on = false; k.a.classList.remove('hot'); }
  k.e = calm ? want : mix(k.e, want, want ? .17 : .24); if (k.e < .01) { if (k.edge && !k.clean) { k.edge.fit(); k.clean = true; } return; }
  if (!window.EDGES || !EDGES[k.id]) return; if (!k.edge) { k.edge = board(k.a); k.edge.c.className = 'edge'; } k.clean = false;
  const [w, h] = k.edge.fit(), x = k.edge.x, B = clamp(Math.min(w, h) * .055, 11, 20), o = 3.4 * B * (1 - k.e); k.a.style.setProperty('--bw', B * 1.15 + 'px');
  x.save(); x.translate(w / 2, h / 2); x.scale(1 + o / w, 1 + o / h); x.translate(-w / 2, -h / 2); EDGES[k.id](x, w, h, calm ? 4000 : t, { x: 0, y: 0 }, B, calm ? 4000 : t - k.t0); x.restore();
}

/* the rest of the site: words.js draws each word, the way titles.js draws the wall's category titles */
let gx = -1e4, gy = -1e4, moved = -1e9;
addEventListener('pointermove', e => { gx = e.clientX; gy = e.clientY; moved = performance.now(); }, { passive: true });
const words = window.WORDS ? $$('.w').map(WORDS({ board, mix, clamp, TAU, calm, disc })) : [];
const io = new IntersectionObserver(es => es.forEach(e => { const k = words.find(q => q.el === e.target); k.see = e.isIntersecting; if (!k.see) k.on = false; }));
words.forEach(k => io.observe(k.el));

/* find me: the socials are stickers. They drop in the first time you get here, you can pick one up and throw it, and a tap opens the profile. */
const pit = $('.pit'), ST = pit ? $$('.stk', pit).map((el, i) => ({ el, i, x: 0, y: 0, vx: 0, vy: 0, a: (i % 2 ? 7 : -6) * Math.PI / 180, va: 0, r: 0, sq: el.classList.contains('li'), held: null, dragged: false })) : [];
let pw = 0, ph = 0, awake = false, dropped = false, last = 0;
const ext = s => s.r * (s.sq ? .64 * (Math.abs(Math.cos(s.a)) + Math.abs(Math.sin(s.a))) + .42 : 1.06); // how far a sticker reaches from its middle, white edge included: a tilted square reaches further
const lay = drop => { pw = pit.clientWidth; ph = pit.clientHeight; ST.forEach(s => { s.r = s.el.offsetWidth / 2; s.x = pw * (s.i + 1) / (ST.length + 1) + (s.i % 2 ? 1 : -1) * pw * .06; s.y = drop ? -s.r * (1.6 + s.i * 1.5) : ph - ext(s); s.vx = drop ? (s.i % 2 ? -90 : 110) : 0; s.vy = 0; s.va = 0; s.held = null; }); };
const show = () => ST.forEach(s => s.el.style.transform = `translate(${s.x - s.r}px,${s.y - s.r}px) rotate(${s.a}rad)`);
const fit = () => { const w = pit.clientWidth, h = pit.clientHeight; if (w === pw && h === ph) return; pw = w; ph = h; ST.forEach(s => { s.r = s.el.offsetWidth / 2; s.x = clamp(s.x, s.r, pw - s.r); s.y = Math.min(s.y, ph - ext(s)); }); awake = true; };
function step(dt) {
  fit(); let still = true;
  for (const s of ST) {
    if (s.held) { still = false; continue; }
    s.vy += 2600 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const R = ext(s);
    if (s.y + R > ph) { s.y = ph - R; s.vy = Math.abs(s.vy) < 90 ? 0 : -s.vy * .48; s.vx *= Math.pow(s.sq ? .05 : .18, dt);
      if (s.sq) { const f = Math.round(s.a / (Math.PI / 2)) * Math.PI / 2; s.va = mix(s.va, (f - s.a) * 9 + s.vx / s.r * .4, .3); } else s.va = mix(s.va, s.vx / s.r - Math.sin(s.a) * 2.6, .25); } // a circle rolls, then rocks back upright like a roly-poly; a square tips onto a side
    else s.va *= Math.pow(.6, dt);
    if (s.x - R < 0) { s.x = R; s.vx = Math.abs(s.vx) * .6; } if (s.x + R > pw) { s.x = pw - R; s.vx = -Math.abs(s.vx) * .6; }
    if (s.y - R < 0 && dropped && s.vy < 0 && s.landed) { s.y = R; s.vy = -s.vy * .5; } if (s.y + R >= ph - .5) s.landed = true;
    s.a += s.va * dt; if (Math.abs(s.vx) > 4 || Math.abs(s.vy) > 4 || Math.abs(s.va) > .02 || s.y + R < ph - 1) still = false;
  }
  for (let i = 0; i < ST.length; i++) for (let j = i + 1; j < ST.length; j++) { // stickers bump into each other
    const p = ST[i], q = ST[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, m = p.r + q.r; if (d >= m) continue;
    const nx = dx / d, ny = dy / d, o = (m - d) / (p.held || q.held ? 1 : 2), u = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
    if (!p.held) { p.x -= nx * o; p.y -= ny * o; } if (!q.held) { q.x += nx * o; q.y += ny * o; }
    if (u < 0) { const J = -u * .8; if (!p.held) { p.vx -= nx * J; p.vy -= ny * J; } if (!q.held) { q.vx += nx * J; q.vy += ny * J; } }
  }
  show(); if (still) awake = false;
}
if (pit) {
  if (calm) { pit.classList.add('still'); ST.forEach(s => { if (s.sq) s.a = 0; }); } // standing still, a square sits flat on its side
  lay(false); show();
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !dropped && !calm) { dropped = true; lay(true); awake = true; } }, { threshold: .35 }).observe(pit);
  addEventListener('resize', () => { if (calm) { lay(false); show(); } else awake = true; });
  ST.forEach(s => {
    const at = e => { const r = pit.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, performance.now()]; };
    s.el.addEventListener('pointerdown', e => { if (calm || e.button) return; const [x, y, t] = at(e); s.held = { id: e.pointerId, ox: x - s.x, oy: y - s.y, sx: x, sy: y, t0: t, lx: x, ly: y, lt: t }; s.dragged = false; s.vx = s.vy = 0; s.el.setPointerCapture(e.pointerId); awake = true; });
    s.el.addEventListener('pointermove', e => { const h = s.held; if (!h || h.id !== e.pointerId) return; const [x, y, t] = at(e), dt = Math.max(8, t - h.lt) / 1000;
      s.vx = mix(s.vx, (x - h.lx) / dt, .5); s.vy = mix(s.vy, (y - h.ly) / dt, .5); h.lx = x; h.ly = y; h.lt = t; if (Math.hypot(x - h.sx, y - h.sy) > 8) s.dragged = true;
      s.x = clamp(x - h.ox, s.r, pw - s.r); s.y = clamp(y - h.oy, ext(s), ph - ext(s)); s.a += s.vx * dt / s.r * .25; show(); });
    const drop = e => { const h = s.held; if (!h || h.id !== e.pointerId) return; if (performance.now() - h.t0 > 450) s.dragged = true; if (performance.now() - h.lt > 80) s.vx = s.vy = 0; s.vx = clamp(s.vx, -3000, 3000); s.vy = clamp(s.vy, -3000, 3000); s.held = null; s.landed = false; awake = true; };
    s.el.addEventListener('pointerup', drop); s.el.addEventListener('pointercancel', drop);
    s.el.addEventListener('click', e => { if (s.dragged) { e.preventDefault(); s.dragged = false; } }); // a throw is not a visit
    s.el.addEventListener('focus', () => { if (!calm && dropped && !s.held) { s.vy = -700; s.landed = false; awake = true; } }); // a little hop when the keyboard lands on one
  });
}

/* one loop: the toys and words on screen move, and on a phone the favorite nearest the middle of the screen wears its border */
function frame(t) {
  let near = 1e9, best = null;
  for (const k of P) {
    if (k.see) k.draw(t, {});
    border(k, t);
    if (touch.matches && k.see) { const r = k.a.getBoundingClientRect(), q = Math.abs((r.top + r.bottom) / 2 - innerHeight * .5); if (q < near) { near = q; best = k; } }
  }
  if (touch.matches && best !== hot && performance.now() - swap > 500) { hot = best; swap = performance.now(); }
  if (awake) step(Math.min(.033, (t - (last || t)) / 1000)); last = t;
  for (const k of words) { if (!k.see) continue; const r = k.el.getBoundingClientRect(), p = { x: gx - r.left, y: gy - r.top, you: t - moved < 3500 }; p.in = p.y >= 0 && p.y <= r.height; k.draw(t, p); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
