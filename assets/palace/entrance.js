import {
  address,
  catalogAlias,
  catalogFor,
  catalogReader,
  currentPath,
  isCatalogPage,
  palaceFor,
  projectId,
  supported
} from './catalog-location.js';
import { changeExperience, cancelTransition } from './mode-transition.js';
import { enableReloadDetection, listenForHardRefresh, replayRequested, savedChoice } from './visit.js';
import { playOpening } from './opening.js';
import { sites, visitPose, displayPose } from './grounds-layout.js';
import { groundsMap } from './grounds-map.js';

const root = document.querySelector('#palace'),
  stage = root.querySelector('.palace-stage');
const namePlate = root.querySelector('#name');
const modeSwitch = document.querySelector('#mode-switch');
const sequence = root.querySelector('.sequence');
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

const readerHost = document.getElementById('catalog-reader'),
  track = root.querySelector('.walk-track');
const map = root.querySelector('.grounds-map'),
  hint = track.querySelector('.walk-hint');
const isCatalog = () => document.documentElement.dataset.experience === 'catalog';
let world,
  loading,
  opening,
  booting = true,
  seen = false,
  area = 'patio',
  pendingPose,
  pendingItem;
const reader = catalogReader(
  readerHost,
  (path) => {
    if (!supported(path)) return false;
    goCatalog(path);
    return true;
  },
  (path) => {
    if (isCatalog() && path !== currentPath() && isCatalogPage(currentPath() || ''))
      history.replaceState({ ...history.state, catalogY: undefined }, '', address(path));
  },
  () => toggleMode()
);

function visit(key, objectPose) {
  if (world) world.travel(objectPose || visitPose(key));
  else {
    pendingPose = visitPose(key);
    place(key);
    remember();
  }
}
const drawMap = groundsMap(map, visit, () => world?.freePose() || pendingPose, visitPose);
function place(key) {
  area = key;
  root.dataset.view = key;
  root.setAttribute('aria-label', sites[key].name);
  modeSwitch.href = address(catalogFor(key));
  if (map.open) drawMap();
}
function remember() {
  if (!isCatalog() && !opening && !booting)
    history.replaceState(
      {
        ...history.state,
        palaceRoom: 'patio',
        groundsArea: area,
        freePose: world?.freePose() || pendingPose
      },
      ''
    );
}
function catalogPosition() {
  return isCatalogPage(currentPath() || '')
    ? reader.position()
    : { path: currentPath(), y: document.querySelector('.tile.open')?.scrollTop ?? scrollY };
}
function goCatalog(path) {
  if (!path) return;
  if (isCatalog()) {
    const current = catalogPosition();
    if (path === current.path && isCatalogPage(path)) {
      reader.show(path, 0);
      return;
    }
    history.replaceState({ ...history.state, catalogY: current.y }, '', address(current.path));
  } else remember();
  history.pushState(
    {
      ...history.state,
      fromGrounds: isCatalog() ? history.state?.fromGrounds : path,
      catalogY: undefined,
      tile: projectId(path),
      walkIndex: false
    },
    '',
    address(path)
  );
  sync();
}
function toggleMode() {
  if (document.querySelector('.mode-curtain')) return;
  if (!isCatalog()) {
    const item = world?.inspectedItem;
    return goCatalog(catalogFor(area, item));
  }
  const current = catalogPosition(),
    past = history.state || {};
  const where = palaceFor(current.path);
  const index = where.room === 'bedroom';
  const site = index ? 'patio' : where.room;
  let freePose,
    key = site;
  const returnHere =
    past.fromGrounds === current.path ||
    (past.freePose?.room === 'patio' &&
      ((past.groundsArea === site && !projectId(current.path) && !current.path.includes('#')) ||
        (current.path === catalogFor('garden') &&
          ['library', 'garden', 'lookout'].includes(past.groundsArea))));
  if (returnHere) {
    freePose = past.freePose;
    key = past.groundsArea || site;
  } else if (where.item === 'mailbox')
    freePose = { room: 'patio', x: -1.55, z: 20.55, yaw: -0.5, pitch: -0.19 };
  else if (where.item === 'olivio') freePose = { room: 'patio', x: 0.4, z: 11.2, yaw: -0.1, pitch: -0.28 };
  else if (site === 'projects' && projectId(current.path)) {
    const entries = [...document.querySelectorAll('#wall article[data-name]')];
    freePose = displayPose(
      site,
      entries.findIndex((el) => el.id === projectId(current.path)),
      entries.length
    );
  } else if (site === 'skills' && current.path.includes('#')) {
    const doc = readerHost.querySelector('iframe')?.contentDocument;
    const tools = [...(doc?.querySelectorAll('.grp .sk[id], .grp .list a[id]') || [])];
    freePose = displayPose(
      site,
      tools.findIndex((el) => el.id === current.path.split('#')[1]),
      tools.length
    );
  } else if (site !== 'patio') freePose = visitPose(site);
  history.replaceState({ ...past, catalogY: current.y }, '', address(current.path));
  history.pushState(
    {
      palaceRoom: 'patio',
      groundsArea: key,
      freePose,
      groundsMap: index,
      palaceItem: returnHere ? null : where.item
    },
    '',
    address(null)
  );
  sync();
}
function showControls(catalog) {
  track.hidden = map.hidden = catalog;
  modeSwitch.hidden = false;
  modeSwitch.dataset.mode = catalog ? 'immersive' : 'catalog';
  modeSwitch.setAttribute('aria-label', catalog ? 'Switch to Immersive' : 'Switch to Catalog');
  modeSwitch.href = catalog ? address(null) + '?mode=immersive' : address(catalogFor(area));
  root.dataset.phase = 'ready';
  sequence.hidden = true;
}
function sync(fromPill = false) {
  const wasOpening = !!opening;
  opening?.dispose();
  opening = null;
  const original = currentPath(),
    path = catalogAlias(original),
    state = history.state || {};
  // Old indoor bookmarks and saved poses now arrive outside.
  const legacyHall = state.walkIndex && path === catalogFor('bedroom');
  const catalog = !!path && !legacyHall,
    changed = catalog !== isCatalog();
  if (original !== path || legacyHall)
    history.replaceState({ ...state, walkIndex: false }, '', address(legacyHall ? null : path));
  function apply() {
    document.documentElement.dataset.experience = catalog ? 'catalog' : 'palace';
    showControls(catalog);
    world?.resetInspection();
    map.open = false;
    if (catalog) {
      world?.setVisible(false);
      const page = isCatalogPage(path),
        id = projectId(path);
      document.documentElement.toggleAttribute('data-catalog-reader', page);
      readerHost.hidden = !page;
      window.dispatchEvent(
        new CustomEvent('palace:project', { detail: { id: supported(path) ? id : null, y: state.catalogY } })
      );
      if (page) return reader.show(path, state.catalogY, fromPill);
      reader.unload();
      if (!id) {
        if (state.catalogY != null) scrollTo(0, state.catalogY);
        else document.getElementById('catalog')?.scrollIntoView();
      }
    } else {
      const key = Object.hasOwn(sites, state.groundsArea)
        ? state.groundsArea
        : ['skills', 'projects'].includes(state.palaceRoom)
          ? state.palaceRoom
          : 'patio';
      pendingPose =
        state.freePose?.room === 'patio' ? state.freePose : key !== 'patio' ? visitPose(key) : undefined;
      pendingItem = state.palaceItem;
      place(key);
      map.open = Boolean(state.groundsMap || legacyHall);
      document.title = 'Anthony Feghaly';
      scrollTo(0, 0);
      world?.restore(pendingPose, pendingItem);
      world?.setVisible(!document.hidden);
      visibility();
      return ensureWorld();
    }
  }
  function settle() {
    if (catalog) return;
    reader.unload();
    readerHost.hidden = true;
    document.documentElement.removeAttribute('data-catalog-reader');
    window.dispatchEvent(new CustomEvent('palace:project', { detail: {} }));
    if (changed || fromPill) track.focus({ preventScroll: true });
  }
  if (changed || fromPill)
    changeExperience(
      catalog,
      (ctx, w, h) => {
        if (!world) return false;
        world.capture(ctx, w, h);
        return true;
      },
      apply,
      motion.matches || document.hidden || (wasOpening && !fromPill),
      settle,
      fromPill
    );
  else {
    apply();
    settle();
  }
}
function still() {
  world?.setVisible(false);
  world = null;
  stage.replaceChildren();
  root.classList.add('still');
  root.removeAttribute('data-free-walk');
  map.hidden = false;
}
// The signs and book pages are painted once. Load their lettering while the
// red pill rises so a cold visit gets the same textures as a catalog return.
let lettering;
async function prepareWorld() {
  const scene = import('./world.js');
  if (document.fonts && !lettering) {
    const type = [
      '48px ISerif',
      'italic 48px ISerif',
      '700 48px Caveat',
      '580 48px Inter',
      '800 48px Bricolage'
    ];
    lettering = Promise.race([
      Promise.allSettled(type.map((face) => document.fonts.load(face))),
      new Promise((resolve) => setTimeout(resolve, 280))
    ]);
  }
  const [module] = await Promise.all([scene, lettering]);
  return module;
}
for (const button of [root.querySelector('[data-pill="immersive"]'), modeSwitch]) {
  button.addEventListener(
    'pointerdown',
    () => {
      if (!world)
        prepareWorld().catch(() => {
          /* load() will switch to the still views */
        });
    },
    { once: true }
  );
}
function ensureWorld() {
  if (world || root.classList.contains('still')) return;
  return (loading ??= load().finally(() => {
    loading = null;
  }));
}
async function load() {
  try {
    const { createWorld } = await prepareWorld();
    world = createWorld(stage, { save: remember, catalog: goCatalog, place });
    stage.querySelector('canvas').addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        still();
      },
      { once: true }
    );
    world.restore(pendingPose, pendingItem);
    world.setVisible(!isCatalog() && !document.hidden && seen);
    await new Promise((resolve) => requestAnimationFrame(resolve));
  } catch (error) {
    console.warn('Using still views of the grounds.', error);
    still();
  }
}
function visibility() {
  const show = !booting && !opening && !isCatalog() && seen && !document.hidden;
  world?.setVisible(show);
  if (show) ensureWorld();
}
hint.textContent = matchMedia('(pointer:coarse)').matches
  ? 'Drag to look  ·  Tap to walk'
  : 'Move to look  ·  Click the ground to walk';
new IntersectionObserver(([entry]) => {
  seen = entry.isIntersecting;
  visibility();
}).observe(root);
window.addEventListener('pagehide', remember);
document.addEventListener('visibilitychange', visibility);
motion.addEventListener('change', () => {
  cancelTransition();
  if (!opening) sync();
});
document.addEventListener('click', (event) => {
  const link = event.target.closest('.catalog-masthead a');
  if (
    !link ||
    event.defaultPrevented ||
    event.button ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  event.preventDefault();
  if (link === modeSwitch) toggleMode();
  else goCatalog(link.dataset.sitePath || link.getAttribute('href'));
});
window.addEventListener('popstate', () => {
  if (location.hash !== '#replay-intro') sync();
});
readerHost.addEventListener(
  'load',
  (e) => {
    if (e.target.tagName === 'IFRAME') listenForHardRefresh(e.target.contentWindow);
  },
  true
);
window.addEventListener('hashchange', () => {
  if (location.hash === '#replay-intro') location.reload();
});
async function start() {
  const replay = await replayRequested();
  enableReloadDetection();
  const choice = history.state?.pillChoice || savedChoice();
  if (replay) {
    history.replaceState(null, '', address(null));
    document.documentElement.dataset.experience = 'palace';
    document.documentElement.classList.remove('direct');
    window.dispatchEvent(new CustomEvent('palace:project', { detail: {} }));
  } else if (!currentPath() && new URLSearchParams(location.search).get('mode') === 'immersive') {
    history.replaceState({ palaceRoom: 'patio' }, '', address(null));
  } else if (!currentPath() && !history.state?.palaceRoom && choice === 'catalog') {
    history.replaceState({}, '', address(catalogFor('patio')));
  }
  if (!replay && (currentPath() || history.state?.palaceRoom || choice)) sync();
  else
    opening = playOpening(root, paint, motion, (mode) => {
      history.replaceState(
        { palaceRoom: 'patio', pillChoice: mode },
        '',
        address(mode === 'catalog' ? catalogFor('patio') : null)
      );
      sync(true);
    });
  booting = false;
  visibility();
}
start();
