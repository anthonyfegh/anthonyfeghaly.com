import { letterArtwork } from './letter-art.js';

const root = document.querySelector('#palace'),
  stage = root.querySelector('.palace-stage');
const namePlate = root.querySelector('#name'),
  controls = root.querySelector('.palace-controls');
const sequence = root.querySelector('.sequence'),
  back = root.querySelector('.return');
const leave = root.querySelector('.leave-palace'),
  profile = leave.querySelector('.visit-profile');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const letters = [...'ANTHONYFEGHALY'];
const brands = [
  'jammin',
  'co',
  'hedit',
  'observatory',
  'olivio',
  'quiz',
  'robot',
  'forge',
  'studio',
  'harmonize',
  'brain',
  'founders',
  'clones',
  'femme'
];
const ink = {
  A: '7C1211127C',
  N: '7F0408107F',
  T: '03017F0103',
  H: '7F0808087F',
  O: '3E4141413E',
  Y: '0304780403',
  F: '7F09090901',
  E: '7F49494941',
  G: '3E41415173',
  L: '7F40404040'
};
const olive = document.querySelector('#olivio .oli').outerHTML;
function glyph(ch, color) {
  let cells = '';
  for (let col = 0; col < 5; col++) {
    const bits = parseInt(ink[ch].slice(col * 2, col * 2 + 2), 16);
    for (let row = 0; row < 7; row++)
      if (bits & (1 << row))
        cells += '<rect x="' + (col + 0.04) + '" y="' + (row + 0.04) + '" width=".92" height=".92"/>';
  }
  return '<svg viewBox="0 0 5 7" fill="' + color + '">' + cells + '</svg>';
}
const tiles = letters.map((ch) => {
  const tile = document.createElement('div');
  tile.dataset.letter = ch;
  namePlate.append(tile);
  return tile;
});
function paint(tick) {
  tiles.forEach((tile, i) => {
    const brand = brands[(i + Math.max(0, 12 + i - tick) * 5) % brands.length];
    if (tile.dataset.brand === brand) return;
    const ch = letters[i];
    tile.dataset.brand = brand;
    tile.className = 'letter b-' + brand;
    if (brand === 'robot') tile.innerHTML = glyph(ch, '#eeff00');
    else if (brand === 'olivio' && ch === 'O') tile.innerHTML = olive;
    else {
      const span = document.createElement('span');
      span.textContent = brand === 'co' ? ch.toLowerCase() : ch;
      tile.replaceChildren(span);
    }
  });
}

let world = null,
  loading = false,
  seen = false,
  skipped = false,
  animation = 0,
  active = 'outside';
const historyOfViews = [];
const panels = [...root.querySelectorAll('[data-panel]')];
function panel(key) {
  return panels.find((el) => el.dataset.panel === key);
}
function focusFirst(key) {
  panel(key).querySelector('button:not(:disabled),a')?.focus({ preventScroll: true });
}
function go(key, returning = false) {
  if (key === active) return;
  finish();
  if (!returning) historyOfViews.push(active);
  active = key;
  root.dataset.view = key;
  for (const item of panels) item.hidden = item.dataset.panel !== key;
  back.hidden = !historyOfViews.length;
  sequence.hidden = key !== 'outside' || !world || motion.matches;
  world?.go(key);
  focusFirst(key);
}
function previous() {
  const target = historyOfViews.pop();
  if (target) go(target, true);
}
root.querySelectorAll('[data-go]').forEach((button) => (button.onclick = () => go(button.dataset.go)));
back.onclick = previous;
root.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !leave.open && active !== 'outside') {
    e.preventDefault();
    previous();
  }
});
function confirmProfile(link) {
  leave.querySelector('h2').textContent = 'Leave for ' + link.dataset.social + '?';
  profile.href = link.href;
  leave.showModal();
}
const socialLinks = [...root.querySelectorAll('[data-social]')];
socialLinks.forEach(
  (link) =>
    (link.onclick = (e) => {
      e.preventDefault();
      confirmProfile(link);
    })
);
root.addEventListener('click', (e) => {
  if (e.target !== root && e.target !== stage) return;
  const hit = world?.markAt(e);
  if (!hit) return;
  if (active === 'bedroom') go('socials');
  else confirmProfile(socialLinks.find((link) => link.dataset.social === hit));
});
root.addEventListener('pointermove', (e) => {
  if (!world || root.dataset.phase !== 'ready' || e.pointerType !== 'mouse') return;
  const box = root.getBoundingClientRect();
  world.look(((e.clientX - box.left) * 2) / box.width - 1, ((e.clientY - box.top) * 2) / box.height - 1);
  root.style.cursor = e.target === root && world.markAt(e) ? 'pointer' : '';
});
root.addEventListener('pointerleave', () => {
  world?.look(0, 0);
  root.style.cursor = '';
});

let take = 0;
function finish() {
  take++;
  cancelAnimationFrame(animation);
  animation = 0;
  if (root.dataset.phase !== 'ready') world?.assemble(1);
  root.dataset.phase = 'ready';
  controls.hidden = false;
  sequence.textContent = 'Replay intro';
  sequence.hidden = active !== 'outside' || !world || motion.matches;
}
function intro() {
  if (!world || motion.matches) {
    finish();
    return;
  }
  skipped = false;
  world.go('outside', true);
  world.resize();
  world.assemble(0);
  world.setVisible(false);
  root.dataset.phase = 'letters';
  controls.hidden = true;
  sequence.hidden = false;
  sequence.textContent = 'Skip intro';
  paint(0);
  const currentTake = ++take;
  const start = performance.now();
  let tick = -1;
  function build(startTime) {
    function animate(now) {
      const t = Math.min(1, (now - startTime) / 3000);
      world.assemble(t);
      if (t === 1) finish();
      else animation = requestAnimationFrame(animate);
    }
    animation = requestAnimationFrame(animate);
  }
  async function handoff() {
    // Freeze the last branded frame while the browser finishes loading its fonts.
    paint(25);
    namePlate.getBoundingClientRect();
    await document.fonts.ready;
    if (take !== currentTake) return;
    const artwork = await Promise.all(tiles.map(letterArtwork));
    if (take !== currentTake) return;
    world.setGlyphs(artwork);
    root.dataset.phase = 'building';
    world.setVisible(seen);
    build(performance.now());
  }
  function shuffle(now) {
    const next = Math.min(25, Math.floor((now - start) / 55));
    if (next !== tick) {
      tick = next;
      paint(tick);
    }
    if (now - start < 1550) animation = requestAnimationFrame(shuffle);
    else
      handoff().catch((error) => {
        console.warn('Could not prepare the letter artwork.', error);
        if (take === currentTake) {
          finish();
          world?.setVisible(seen);
        }
      });
  }
  animation = requestAnimationFrame(shuffle);
}
sequence.onclick = () => {
  if (root.dataset.phase === 'ready') {
    intro();
  } else {
    skipped = true;
    world?.setVisible(seen);
    finish();
    focusFirst(active);
  }
};
function still() {
  world?.setVisible(false);
  world = null;
  stage.replaceChildren();
  root.classList.add('still');
  finish();
}
async function load() {
  if (loading || world || root.classList.contains('still')) return;
  loading = true;
  try {
    const { createWorld } = await import('./world.js');
    world = createWorld(stage);
    stage.querySelector('canvas').addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        still();
      },
      { once: true }
    );
    world.setVisible(seen);
    if (skipped || motion.matches || !seen || active !== 'outside') {
      world.go(active, true);
      world.assemble(1);
      finish();
    } else intro();
  } catch (error) {
    console.warn('Using the still house views.', error);
    still();
  } finally {
    loading = false;
  }
}
function visibility() {
  const on = seen && !document.body.classList.contains('lock') && !document.hidden;
  if (!on && animation) {
    skipped = true;
    finish();
  }
  world?.setVisible(on && root.dataset.phase !== 'letters');
  if (on) load();
}
const observer = new IntersectionObserver(([entry]) => {
  seen = entry.isIntersecting;
  visibility();
});
observer.observe(root);
new MutationObserver(visibility).observe(document.body, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', visibility);
motion.addEventListener('change', () => {
  if (motion.matches) {
    skipped = true;
    finish();
    world?.go(active, true);
    world?.setVisible(seen);
  } else finish();
});
let oldWidth = root.clientWidth,
  oldHeight = root.clientHeight;
new ResizeObserver(() => {
  if (
    (root.clientWidth !== oldWidth || root.clientHeight !== oldHeight) &&
    root.dataset.phase === 'building'
  ) {
    finish();
    world?.setVisible(seen);
  }
  oldWidth = root.clientWidth;
  oldHeight = root.clientHeight;
}).observe(root);
// Keyboard and catalog navigation are available even during a slow first load.
if (location.pathname.startsWith('/play/') || location.hash || motion.matches) {
  skipped = true;
  finish();
} else {
  root.dataset.phase = 'letters';
  paint(0);
  sequence.hidden = false;
}
