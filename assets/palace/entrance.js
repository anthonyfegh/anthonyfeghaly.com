import { cancelTransition, changeExperience } from './mode-transition.js';
import { letterArtwork } from './letter-art.js';

const root = document.querySelector('#palace'),
  stage = root.querySelector('.palace-stage');
const namePlate = root.querySelector('#name');
const modeSwitch = document.querySelector('#mode-switch');
const modeLabel = modeSwitch.querySelector('.mode-label');
const sequence = root.querySelector('.sequence');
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
  active = 'patio';
const roomMarks = root.querySelector('.room-marks');
const mailbag = root.querySelector('.mailbag');
const targets = [...roomMarks.querySelectorAll('[data-object]')];
const mailbox = targets.find((button) => button.dataset.object === 'mailbox');
// Give a room its own catalog anchor here once its companion page is ready.
const rooms = {
  patio: { title: 'Patio', catalog: '#catalog' },
  bedroom: { title: 'Bedroom', catalog: '#catalog' }
};
const isCatalog = () => document.documentElement.dataset.experience === 'catalog';
function savedRoom() {
  const saved = history.state?.palaceRoom;
  if (Object.hasOwn(rooms, saved)) return saved;
  return Object.keys(rooms).find((key) => rooms[key].catalog === location.hash) || 'patio';
}
let stillFrame;
function prepareStill() {
  if (!root.classList.contains('still') || isCatalog()) return;
  const src = getComputedStyle(stage).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
  if (src && stillFrame?.src !== src) {
    stillFrame = new Image();
    stillFrame.src = src;
  }
}
function snapshot(ctx, w, h) {
  if (world) world.capture(ctx, w, h);
  else if (stillFrame?.naturalWidth) {
    const scale = Math.max(w / stillFrame.width, h / stillFrame.height);
    const sw = stillFrame.width * scale, sh = stillFrame.height * scale;
    ctx.drawImage(stillFrame, (w - sw) / 2, (h - sh) / 2, sw, sh);
  } else return false;
  return true;
}
function closeDialogs() {
  world?.resetInspection();
  if (leave.open) leave.close();
  if (mailbag.open) mailbag.close();
}
function showView(key, instant = false) {
  closeDialogs();
  active = key;
  root.dataset.view = key;
  root.setAttribute('aria-label', rooms[key].title);
  finish();
  world?.go(key, instant);
  prepareStill();
}
roomMarks.querySelector('[data-object=door]').onclick = () => {
  history.pushState({ ...history.state, palaceRoom: 'bedroom', fromPatio: true }, '');
  showView('bedroom');
  root.focus({ preventScroll: true });
};
// The flat patio and touch controls lead to the corresponding catalog project.
for (const id of ['forge', 'olivio']) {
  roomMarks.querySelector(`[data-object=${id}]`).onclick = () => { location.hash = id; };
}
mailbox.onclick = () => {
  mailbag.showModal();
  mailbag.querySelector('[data-social]').focus();
  world?.setMailOpen(true);
};
mailbag.querySelector('.close-mail').onclick = () => mailbag.close();
mailbag.addEventListener('close', () => world?.setMailOpen(false));
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !e.repeat && !leave.open && !mailbag.open && !isCatalog() && active === 'bedroom') {
    e.preventDefault();
    if (history.state?.fromPatio) history.back();
    else {
      history.replaceState({ ...history.state, palaceRoom: 'patio' }, '');
      showView('patio');
      root.focus({ preventScroll: true });
    }
  }
});
function syncLocation() {
  const wantsCatalog = Boolean(location.hash || location.pathname.startsWith('/play/'));
  const changed = isCatalog() !== wantsCatalog;
  const dest = savedRoom();
  function apply() {
    document.documentElement.dataset.experience = wantsCatalog ? 'catalog' : 'palace';
    modeLabel.textContent = wantsCatalog ? 'Immersive' : 'Catalog';
    if (wantsCatalog) {
      skipped = true;
      closeDialogs();
      finish();
      world?.setVisible(false);
      if (changed) {
        const section = document.getElementById(location.hash.slice(1));
        if (history.state?.catalogY != null) window.scrollTo(0, history.state.catalogY);
        else section?.scrollIntoView();
      }
    } else {
      showView(dest, true);
      if (changed) {
        window.scrollTo(0, 0);
        world?.resize();
        world?.setVisible(!document.hidden);
      }
    }
    if (changed) modeSwitch.focus({ preventScroll: true });
  }
  if (changed) changeExperience(wantsCatalog, snapshot, apply, motion.matches || document.hidden);
  else if (wantsCatalog || active !== dest || history.state?.palaceRoom) apply();
}
modeSwitch.onclick = () => {
  if (document.querySelector('.mode-curtain')) return;
  const catalogMode = isCatalog();
  const room = catalogMode ? savedRoom() : active;
  const state = { palaceRoom: room, catalogY: catalogMode ? scrollY : history.state?.catalogY };
  history.replaceState({ ...history.state, ...state }, '');
  const path = location.pathname.startsWith('/play/') ? '/' : location.pathname;
  history.pushState(state, '', path + location.search + (catalogMode ? '' : rooms[room].catalog));
  syncLocation();
};
window.addEventListener('popstate', syncLocation);
window.addEventListener('hashchange', syncLocation);
function confirmProfile(link) {
  leave.querySelector('h2').textContent = 'Leave for ' + link.dataset.social + '?';
  profile.href = link.href;
  leave.showModal();
}
const socialLinks = [...root.querySelectorAll('[data-social]')];
socialLinks.forEach((link) => {
  link.onclick = (event) => {
    event.preventDefault();
    confirmProfile(link);
  };
});
let take = 0;
function finish() {
  take++;
  cancelAnimationFrame(animation);
  animation = 0;
  if (root.dataset.phase !== 'ready') world?.assemble(1);
  root.dataset.phase = 'ready';
  roomMarks.hidden = active !== 'patio';
  modeSwitch.hidden = false;
  sequence.hidden = true;
}
function intro() {
  if (!world || motion.matches) {
    finish();
    return;
  }
  skipped = false;
  world.go('patio', true);
  world.resize();
  world.assemble(0);
  world.setVisible(false);
  root.dataset.phase = 'letters';
  roomMarks.hidden = true;
  modeSwitch.hidden = true;
  sequence.hidden = false;
  sequence.textContent = 'Skip intro';
  paint(0);
  const currentTake = ++take;
  const start = performance.now();
  let tick = -1;
  function build() {
    let previous, elapsed = 0;
    function animate(now) {
      // A slow frame should extend the approach, never skip across the patio.
      if (previous !== undefined) elapsed += Math.min(80, now - previous);
      previous = now;
      const t = Math.min(1, elapsed / 3000);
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
    build();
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
  skipped = true;
  world?.setVisible(seen);
  finish();
  modeSwitch.focus({ preventScroll: true });
};
function still() {
  world?.resetInspection();
  world?.setVisible(false);
  world = null;
  stage.replaceChildren();
  root.classList.add('still');
  prepareStill();
  for (const link of targets) {
    link.hidden = false;
    link.removeAttribute('style');
  }
  finish();
}
async function load() {
  if (loading || world || root.classList.contains('still')) return;
  loading = true;
  try {
    const { createWorld } = await import('./world.js');
    world = createWorld(stage, targets);
    stage.querySelector('canvas').addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        still();
      },
      { once: true }
    );
    world.setVisible(seen);
    if (skipped || motion.matches || !seen || isCatalog() || active !== 'patio') {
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
  const on = !isCatalog() && seen && !document.body.classList.contains('lock') && !document.hidden;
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
  cancelTransition();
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
  prepareStill();
  oldWidth = root.clientWidth;
  oldHeight = root.clientHeight;
}).observe(root);
root.setAttribute('aria-label', rooms[active].title);
if (isCatalog() || history.state?.palaceRoom || motion.matches) {
  skipped = true;
  syncLocation();
  finish();
} else {
  root.dataset.phase = 'letters';
  paint(0);
  sequence.hidden = false;
}
