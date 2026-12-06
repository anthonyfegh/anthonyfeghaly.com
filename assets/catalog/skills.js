/* The Skills page. The HTML holds every skill as a plain link to the project that shows it best, in nine groups: that is the page without JavaScript.
   Here each group becomes lines of big words that run edge to edge. One word plays at a time, in reading order, among the words on screen;
   pointing at a word plays it too (poster.js has how each one moves). A word that has played keeps its project's colour and fades back
   to white over about half a minute, so colour gathers where the poster has been moving. Clicking a word opens a band under its line with the project. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const dpr = () => Math.min(2, devicePixelRatio || 1);
const board = el => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.setAttribute('aria-hidden', 'true'); el.prepend(c); let w = 0, h = 0, d = 0; return { c, x, fit(keep) { const D = dpr(), W = el.clientWidth, H = el.clientHeight; if (W !== w || H !== h || D !== d) { w = W; h = H; d = D; c.width = W * D; c.height = H * D; } x.setTransform(D, 0, 0, D, 0, 0); if (!keep) x.clearRect(0, 0, w, h); return [w, h]; } }; };
const disc = (x, a, b, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(a, b, Math.max(0, r), 0, TAU); x.fill(); };
const GAP = .55; // between two skills, in em: clearly wider than the space inside a name like "Tool calling"

/* the words: each group's links become buttons, in lines */
const ruler = document.createElement('span'); ruler.className = 'ruler'; ruler.setAttribute('aria-hidden', 'true'); document.body.append(ruler);
const G = $$('.grp').map(g => {
  const list = $('.list', g), lines = document.createElement('div'); lines.className = 'lines';
  const ws = $$('a', list).map((a, i) => {
    const el = document.createElement('button'), s = document.createElement('span'), id = a.id; a.removeAttribute('id');
    el.type = 'button'; el.className = 'sk p-' + a.dataset.p; el.id = id; el.setAttribute('aria-expanded', 'false'); el.setAttribute('aria-controls', 'band'); s.textContent = a.textContent; el.append(s);
    // the class p-<project> gives the word --v, its project's colour (skills.css)
    return { el, s, i, id, name: a.textContent, p: a.dataset.p, pn: a.dataset.name, line: a.dataset.line, href: a.getAttribute('href'), w: 1 };
  });
  list.replaceWith(lines); return { lines, ws };
});
let SK = G.flatMap(q => q.ws);

/* packing: in each group, try every number of lines, share the words out so the lines come out even (widest first, into the shortest line),
   keep their order inside a line, and size each line so it runs edge to edge. The lines nearest a typical size win.
   A line that would be more than twice the typical size is set at twice, and left-aligned. */
let packedW = 0;
const pack = force => {
  const cs = getComputedStyle(G[0].lines), Wc = G[0].lines.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (Wc <= 0 || (Wc === packedW && !force)) return; packedW = Wc;
  SK.forEach(o => { ruler.textContent = o.name; o.w = ruler.getBoundingClientRect().width / 100; });
  const T = clamp(innerWidth * .086, 46, 168), had = document.activeElement, size = ws => Wc / (ws.reduce((a, o) => a + o.w, 0) + (ws.length - 1) * GAP);
  SK.forEach(o => o.on && stop(o));
  G.forEach(q => {
    let best = null; const wide = [...q.ws].sort((a, b) => b.w - a.w);
    for (let m = 1; m <= q.ws.length; m++) {
      const L = Array.from({ length: m }, () => ({ ws: [], sum: 0 })); let score = 0;
      wide.forEach(o => { const l = L.reduce((a, b) => b.sum < a.sum ? b : a); l.ws.push(o); l.sum += o.w + GAP; });
      L.forEach(l => { l.ws.sort((a, b) => a.i - b.i); const F = size(l.ws); l.cap = F > 2 * T; l.F = l.cap ? 2 * T : F; score += Math.log(l.F / T) ** 2 * (l.F < T ? 1.6 : 1) + (l.cap ? 4 : 0); }); // a line much smaller than typical costs more than one much bigger
      if (!best || score < best.score - 1e-9) best = { score, L };
    }
    best.L.sort((a, b) => a.ws[0].i - b.ws[0].i);
    q.lines.replaceChildren(...best.L.map(l => { const d = document.createElement('div'); d.className = l.cap ? 'line capped' : 'line'; d.style.fontSize = (l.F * .999).toFixed(2) + 'px'; l.ws.forEach(o => d.append(o.el)); return d; }));
  });
  SK = G.flatMap(q => $$('.sk', q.lines).map(el => SK.find(o => o.el === el)));
  if (cur) cur.el.parentElement.after(band); else if (!band.isConnected) $('.poster').append(band);
  if (had && had !== document.body && had.isConnected && document.activeElement !== had) had.focus({ preventScroll: true }); // a word or the band's link keeps the keyboard
};

/* playing: a word gets a canvas only while it plays; the rest of the time it is plain text */
const POS = window.POSTER ? POSTER({ mix, clamp, TAU, disc }) : {};
let gx = -1e4, gy = -1e4, moved = -1e9; const FAR = { x: -1e4, y: -1e4, you: false, in: false };
addEventListener('pointermove', e => { gx = e.clientX; gy = e.clientY; moved = performance.now(); }, { passive: true });
const at = (el, t) => { const r = el.getBoundingClientRect(), p = { x: gx - r.left, y: gy - r.top, you: t - moved < 3500 }; p.in = p.x >= 0 && p.x <= r.width && p.y >= 0 && p.y <= r.height; return p; };
const measure = (o, w, h, D) => { // where each letter sits, from the page itself, so the canvas lines up with the text it covers
  const x = o.x, r = o.el.getBoundingClientRect(), S = parseFloat(getComputedStyle(o.el).fontSize), rg = document.createRange(), tn = o.s.firstChild, g = []; let top = 0;
  x.setTransform(D, 0, 0, D, 0, 0); x.font = `800 ${S}px Inter,system-ui,sans-serif`; const A = x.measureText('H').fontBoundingBoxAscent || S * .96875;
  for (let i = 0; i < o.name.length; i++) { rg.setStart(tn, i); rg.setEnd(tn, i + 1); const q = rg.getBoundingClientRect(); if (!i) top = q.top - r.top; if (o.name[i] !== ' ') g.push({ c: o.name[i], x: q.left - r.left, w: x.measureText(o.name[i]).width }); }
  const z = g[g.length - 1];
  return { x, w, h, D, S, B: top + A, L: g[0].x, W: z.x + z.w - g[0].x, g, word: o.name, ink: getComputedStyle(o.el).getPropertyValue('--v').trim() || '#ffffff', fresh: true, n: 0, e: 0, s: 0 };
};
const fade = o => { void getComputedStyle(o.s).color; o.el.classList.remove('lit'); }; // from its colour back to white, slowly (skills.css)
const glow = o => { o.el.classList.add('lit'); fade(o); };
const play = (o, why) => {
  if (calm || !POS[o.id]) return glow(o); // with reduced motion a word doesn't move, but it still takes its colour
  if (why === 'hover') o.hold = true;
  if (o.on) return;
  if (!o.draw) o.draw = POS[o.id]();
  if (!o.c) { o.c = document.createElement('canvas'); o.c.setAttribute('aria-hidden', 'true'); o.el.prepend(o.c); o.x = o.c.getContext('2d'); }
  const D = dpr(), w = o.el.clientWidth, h = o.el.clientHeight; o.c.width = Math.ceil(w * D); o.c.height = Math.ceil(h * D);
  o.k = measure(o, w, h, D); o.on = true; o.auto = why === 'auto'; o.t0 = performance.now(); o.el.classList.add('on', 'lit');
};
const stop = o => { o.on = o.auto = false; o.el.classList.remove('on'); if (o.c) o.c.width = o.c.height = 0; fade(o); };

/* one at a time: every so often the next word on screen, in reading order, plays */
let ci = -1, next = 900;
const cascade = t => {
  if (calm || t < next) return;
  for (let j = 1; j <= SK.length; j++) { const n = (ci + j) % SK.length, o = SK[n]; if (o.see && !o.on && POS[o.id]) { ci = n; play(o, 'auto'); next = t + Math.max(2500, o.draw.D - 300); return; } }
  next = t + 400;
};

/* the band: one, moved under the line of the word that opened it */
const band = document.createElement('div'); band.className = 'band'; band.id = 'band'; // a named region only while open (see open and close)
band.innerHTML = '<div class="clip"><div class="in"><div class="pic"><img alt="" width="1200" height="630"></div><div class="txt"><p class="sn"></p><h3 class="pn"></h3><p class="ln"></p><p class="go"><a class="visit">Open the project</a></p></div><button class="x" type="button" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16"/></svg></button></div></div>';
const [img, sn, pn, ln, go, shut] = ['img', '.sn', '.pn', '.ln', '.visit', '.x'].map(s => $(s, band));
let cur = null, rev = 0; $('.poster').append(band); // shut until a word opens it
const reveal = () => { // scroll just enough to show the band, without losing the word above it
  if (!cur) return;
  const r = band.getBoundingClientRect(), wr = cur.el.getBoundingClientRect();
  const headerBottom = document.querySelector('.catalog-masthead').getBoundingClientRect().bottom;
  const dy = Math.min(r.bottom - innerHeight + 16, wr.top - headerBottom - 8);
  if (r.bottom > innerHeight - 8 && dy > 0) scrollBy({ top: dy, behavior: calm ? 'instant' : 'smooth' });
};
function setSkill(id) {
  if (window.catalogPage) window.catalogPage.select(id);
  else history.replaceState(null, '', location.pathname + location.search + (id ? '#' + id : ''));
}
const open = (o, revealBand = true) => {
  if (cur === o) return close(false);
  const was = cur; if (was) was.el.setAttribute('aria-expanded', 'false'); cur = o; o.el.setAttribute('aria-expanded', 'true');
  band.className = 'band p-' + o.p + (was ? ' open' : ''); band.setAttribute('role', 'region'); band.setAttribute('aria-label', o.name + ': ' + o.pn);
  img.src = `/play/${o.p}/card.jpg`; sn.textContent = o.name; pn.textContent = o.pn; ln.textContent = o.line; go.href = o.href;
  const line = o.el.parentElement;
  if (band.previousElementSibling !== line) { // a new line: the band leaves the old one, and the word you clicked stays where it was on screen
    const y0 = o.el.getBoundingClientRect().top; band.classList.remove('open'); line.after(band); const y1 = o.el.getBoundingClientRect().top;
    if (was && y1 !== y0) scrollBy({ top: y1 - y0, behavior: 'instant' }); void band.offsetHeight;
  }
  band.classList.add('open');
  setSkill(o.id);
  clearTimeout(rev); if (revealBand) rev = setTimeout(reveal, calm ? 0 : 470);
};
const close = focus => {
  if (!cur) return; const o = cur; cur = null; o.el.setAttribute('aria-expanded', 'false'); band.classList.remove('open'); band.removeAttribute('role'); band.removeAttribute('aria-label');
  if (focus) o.el.focus({ preventScroll: true });
  setSkill('');
};
shut.addEventListener('click', () => close(true));
addEventListener('keydown', e => { if (e.key === 'Escape' && cur) close(true); });
const fromHash = jump => { let id = ''; try { id = window.catalogPage?.anchor ?? decodeURIComponent(location.hash.slice(1)); } catch {} const o = id && SK.find(q => q.id === id); if (!o) return jump === 'nav' && close(false); if (o !== cur) open(o, jump !== 'restore'); if (jump && jump !== 'restore') o.el.scrollIntoView({ block: 'center', behavior: 'instant' }); };
addEventListener('hashchange', () => fromHash('nav')); // Back to an address with no skill closes the band

/* each word: pointing plays it (and keeps it playing), a tap or the keyboard plays it once, a click opens its band */
const io = new IntersectionObserver(es => es.forEach(e => { const o = SK.find(q => q.el === e.target); if (o) o.see = e.isIntersecting; }), { threshold: .6 });
SK.forEach(o => {
  io.observe(o.el);
  o.el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') play(o, 'hover'); });
  o.el.addEventListener('pointerleave', () => o.hold = false);
  o.el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') play(o, 'tap'); });
  o.el.addEventListener('focus', () => { if (o.el.matches(':focus-visible')) play(o, 'key'); });
  o.el.addEventListener('click', () => open(o));
});

/* the title: the landing page's Skills word, built from blocks */
const tel = $('#skills'), title = window.WORDS && tel ? WORDS({ board, mix, clamp, TAU, calm, disc })(tel) : null;
if (title) new IntersectionObserver(([e]) => { title.see = e.isIntersecting; if (!title.see) title.on = false; }).observe(tel);

/* one loop: the title, then each word that is playing. A word ends its turn on its plain form, unless you are still pointing at it */
function frame(t) {
  if (title && title.see) title.draw(t, calm ? FAR : at(tel, t));
  cascade(t);
  for (const o of SK) {
    if (!o.on) continue;
    const k = o.k, D = o.draw.D; let e = (t - o.t0) / D;
    if (e >= 1) { if (o.hold) { const n = Math.floor(e); o.t0 += n * D; k.n += n; e -= n; } else { stop(o); continue; } }
    k.e = clamp(e, 0, 1); k.s = t - o.t0 + k.n * D;
    const x = k.x; x.setTransform(k.D, 0, 0, k.D, 0, 0); x.clearRect(0, 0, k.w, k.h);
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.setLineDash([]); x.shadowBlur = 0; if ('filter' in x) x.filter = 'none';
    o.draw(k, t, at(o.el, t)); k.fresh = false;
  }
  requestAnimationFrame(frame);
}

pack(true);
function restoreSelection() {
  pack(true);
  const y = window.catalogPage?.savedY;
  if (y == null) fromHash(true);
  else { fromHash('restore'); scrollTo(0, y); }
}
document.fonts.load('800 100px Inter').then(restoreSelection, restoreSelection);
let queued = false;
addEventListener('resize', () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; pack(false); }); });
requestAnimationFrame(frame);
})();
