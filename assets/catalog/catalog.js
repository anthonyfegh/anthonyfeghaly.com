// The catalog's landing page: shutters, a little parallax, the Olivio ring, the IE Forge globe, the record player's clock.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches, $ = s => document.querySelector(s);

  // the shutters open once the page is there; a click closes or opens them again
  const win = $('.win'), svg = win.querySelector('svg');
  const set = open => { win.classList.toggle('open', open); win.setAttribute('aria-pressed', String(!open)); win.setAttribute('aria-label', open ? 'Close the shutters' : 'Open the shutters'); };
  requestAnimationFrame(() => requestAnimationFrame(() => { document.body.classList.add('ready'); setTimeout(() => set(true), calm ? 0 : 250); }));
  win.addEventListener('click', () => set(!win.classList.contains('open')));

  // the landscape moves a little with the pointer: far things less, near things more
  if (fine && !calm) { let q = 0; addEventListener('pointermove', e => { if (q) return; q = requestAnimationFrame(() => { q = 0; svg.style.setProperty('--px', (e.clientX / innerWidth * 2 - 1).toFixed(3)); svg.style.setProperty('--py', (e.clientY / innerHeight * 2 - 1).toFixed(3)); }); }, { passive: true }); }

  // the name moves into the top bar once the big one has scrolled away
  new IntersectionObserver(([e]) => document.documentElement.classList.toggle('past', !e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' }).observe($('#name'));

  // Olivio: a studio's members in rings around the olive. One of them drifts away, gets a message, comes back.
  const ns = 'http://www.w3.org/2000/svg', g = $('.members'), dot = (x, y, r, o) => { const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', r); if (o < 1) c.setAttribute('opacity', o); g.append(c); };
  [[58, 14, 6.5, 1, 0], [95, 24, 7.5, 1, -30], [128, 32, 6, .45, 0]].forEach(([R, n, r, o, skip]) => { for (let i = 0; i < n; i++) { const a = i / n * 360 + (R === 58 ? 8 : 0); if (skip && Math.abs(((a - skip + 540) % 360) - 180) < 7) continue; dot(150 + R * Math.cos(a * Math.PI / 180), 150 + R * Math.sin(a * Math.PI / 180), r, o); } });

  // IE Forge: the dotted globe, turning 3.2 degrees a second, with Madrid lit
  const cv = $('.globe'), x = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), S = 320, R = 118, tilt = -0.38, rad = Math.PI / 180;
  cv.width = cv.height = S * dpr; x.scale(dpr, dpr); let dots = [], seen = false, t0 = performance.now();
  const draw = t => {
    const th = (calm ? 3.7 : 3.7 - 40 + ((t - t0) / 1000 * 3.2) % 360) * rad; x.clearRect(0, 0, S, S);
    x.strokeStyle = '#c9a45c'; x.lineWidth = 3; x.beginPath(); x.arc(S / 2, S / 2, R + 16, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 1; x.strokeStyle = 'rgba(201,164,92,.35)'; x.beginPath(); x.ellipse(S / 2, S / 2, R + 16, (R + 16) * .2, 0, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#c9a45c'; x.beginPath(); x.moveTo(S / 2 - 30, S - 6); x.lineTo(S / 2 + 30, S - 6); x.lineTo(S / 2 + 10, S - 22); x.lineTo(S / 2 - 10, S - 22); x.fill();
    const P = (la, lo) => { const c = Math.cos(la * rad), X = c * Math.sin(lo * rad + th), Y = Math.sin(la * rad), Z = c * Math.cos(lo * rad + th); return [X, Y * Math.cos(tilt) - Z * Math.sin(tilt), Y * Math.sin(tilt) + Z * Math.cos(tilt)]; };
    for (const [la, lo] of dots) { const [X, Y, Z] = P(la, lo); if (Z <= 0) continue; x.fillStyle = `rgba(239,227,200,${(.25 + .75 * Z).toFixed(2)})`; x.fillRect(S / 2 + X * R - 1.1, S / 2 - Y * R - 1.1, 2.2, 2.2); }
    const [X, Y, Z] = P(40.4, -3.7); if (Z > 0) { const k = calm ? .5 : (t / 1400) % 1; x.fillStyle = '#ffcf6e'; x.beginPath(); x.arc(S / 2 + X * R, S / 2 - Y * R, 3.4, 0, Math.PI * 2); x.fill(); x.strokeStyle = `rgba(255,207,110,${1 - k})`; x.lineWidth = 2; x.beginPath(); x.arc(S / 2 + X * R, S / 2 - Y * R, 4 + k * 14, 0, Math.PI * 2); x.stroke(); }
  };
  const loop = t => { if (seen) draw(t); if (!calm) requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && calm) draw(performance.now()); }).observe(cv);
  fetch('/assets/dots.json').then(r => r.json()).then(d => { dots = d; draw(performance.now()); requestAnimationFrame(loop); }).catch(() => {});

  // the record player: a clock that runs through the song and starts again
  const tr = $('.track'), len = +tr.dataset.length, now = tr.querySelector('.now'), start = Date.now() - 84e3;
  const tick = () => { const s = Math.floor((Date.now() - start) / 1000) % len; now.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; tr.style.setProperty('--at', (s / len * 100).toFixed(2) + '%'); };
  tick(); if (!calm) setInterval(tick, 1000);
})();
