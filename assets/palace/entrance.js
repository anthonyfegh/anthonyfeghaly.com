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
import { bounded, lettering, present } from './arrival.js';
import { sites, visitPose, displayPose, games } from './grounds-layout.js';
import { cottageStart } from './cottage-plan.js';
import { groundsMap } from './grounds-map.js';

const root = document.querySelector('#palace'),
  stage = root.querySelector('.palace-stage');
const namePlate = root.querySelector('#name');
const modeSwitch = document.querySelector('#mode-switch');
const sequence = root.querySelector('.sequence');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const paint = window.createAnthonyMark(namePlate);

const readerHost = document.getElementById('catalog-reader'),
  track = root.querySelector('.walk-track');
const map = root.querySelector('.grounds-map');
const isCatalog = () => document.documentElement.dataset.experience === 'catalog';
let world,
  loading,
  opening,
  booting = true,
  seen = false,
  area = 'patio',
  pendingPose,
  pendingItem,
  stillCards;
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
  const target =
    objectPose || (key === 'cottage' ? cottageStart : { ...visitPose(key), title: sites[key].name });
  if (world) world.travel(target);
  else {
    pendingPose = target;
    place(key);
    remember();
    if (target.furnishing && root.classList.contains('still')) openStillCard(target);
  }
}
const drawMap = groundsMap(map, visit, () => world?.freePose() || pendingPose, visitPose, () => world?.people() || []);
// There's a game under the oil in the garage and another on the table by the
// cinema, and they want the whole screen. Playing is a step in the history, so
// going back gets you out again. A file on disk keeps the address it has.
const gameAddress = (id) => address(null) + (location.protocol === 'file:' ? '' : '?play=' + id);
const gameIn = (state) => (Object.hasOwn(games, state?.game) ? state.game : null);
function play(id) {
  if (id) {
    root.dataset.playing = id;
    // The village is only a picture to a screen reader. A game isn't.
    stage.removeAttribute('aria-hidden');
    track.hidden = map.hidden = true;
    document.title = games[id].pose.title;
    if (!gameIn(history.state)) history.pushState({ ...history.state, game: id }, '', gameAddress(id));
  } else if (gameIn(history.state)) {
    history.back();
    // A copied tab can miss the step before this one.
    setTimeout(() => {
      if (!gameIn(history.state)) return;
      history.replaceState({ ...history.state, game: null }, '', address(null));
      sync();
    }, 600);
  }
}
// Safari frames the whole screen when the walk gets the focus back, even after
// a tap. That frame is for people on a keyboard.
for (const type of ['pointerdown', 'keydown'])
  window.addEventListener(type, () => root.toggleAttribute('data-tapped', type === 'pointerdown'), true);
function place(key) {
  area = key;
  root.dataset.view = key;
  root.setAttribute('aria-label', key === 'cottage' ? 'The sitting room' : sites[key].name);
  modeSwitch.href = address(catalogFor(key));
  if (map.open) drawMap();
}
function remember() {
  if (!isCatalog() && !opening && !booting)
    history.replaceState(
      {
        ...history.state,
        palaceRoom: area === 'cottage' ? 'cottage' : 'patio',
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
  } else if (site === 'patio' && !index && !where.item) {
    key = 'cottage';
    freePose = cottageStart;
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
      palaceRoom: key === 'cottage' ? 'cottage' : 'patio',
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
  // Preserve old bookmarks for the retired index walk.
  const legacyHall = state.walkIndex && path === catalogFor('bedroom');
  const catalog = !!path && !legacyHall,
    changed = catalog !== isCatalog();
  if (original !== path || legacyHall)
    history.replaceState({ ...state, walkIndex: false }, '', address(legacyHall ? null : path));
  function apply() {
    document.documentElement.dataset.experience = catalog ? 'catalog' : 'palace';
    showControls(catalog);
    world?.resetInspection();
    stillCards?.reset();
    map.open = false;
    if ('playing' in root.dataset) {
      delete root.dataset.playing;
      stage.setAttribute('aria-hidden', 'true');
      track.focus({ preventScroll: true });
    }
    if (catalog) {
      world?.endGame();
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
      // On a direct link all deferred toy scripts must run before exposing
      // the selected project. A cold browser can finish the shell first.
      if (booting && !document.querySelector('#wall .tile')) {
        return new Promise((resolve) => {
          const ready = () =>
            resolve(Boolean(document.querySelector(id ? '#wall .tile.open' : '#wall .tile')));
          if (document.readyState === 'complete') ready();
          else document.addEventListener('DOMContentLoaded', ready, { once: true });
        });
      }
    } else {
      const key =
        state.palaceRoom === 'cottage'
          ? 'cottage'
          : Object.hasOwn(sites, state.groundsArea)
            ? state.groundsArea
            : ['skills', 'projects'].includes(state.palaceRoom)
              ? state.palaceRoom
              : 'patio';
      pendingPose =
        key === 'cottage'
          ? state.freePose?.room === 'cottage'
            ? state.freePose
            : cottageStart
          : state.freePose?.room === 'patio'
            ? state.freePose
            : key !== 'patio'
              ? visitPose(key)
              : undefined;
      pendingItem = state.palaceItem;
      place(key);
      map.open = Boolean(state.groundsMap || legacyHall);
      document.title = 'Anthony Feghaly';
      scrollTo(0, 0);
      world?.restore(pendingPose, pendingItem, gameIn(state));
      world?.setVisible(!document.hidden);
      visibility();
      return ensureWorld();
    }
  }
  function settle() {
    if (catalog) {
      if (fromPill) reader.startMark();
      return;
    }
    reader.unload();
    readerHost.hidden = true;
    document.documentElement.removeAttribute('data-catalog-reader');
    window.dispatchEvent(new CustomEvent('palace:project', { detail: {} }));
    if (changed || fromPill) track.focus({ preventScroll: true });
  }
  const arrive = () => present(apply());
  if (changed || fromPill)
    changeExperience(
      catalog,
      (ctx, w, h) => {
        if (!world) return false;
        world.capture(ctx, w, h);
        return true;
      },
      arrive,
      motion.matches || document.hidden || (wasOpening && !fromPill),
      settle,
      fromPill
    );
  else {
    arrive();
    settle();
  }
}
async function openStillCard(target) {
  // Keep the first map click even if a slow connection is still loading
  // the cards. A newer pin or a switch to the catalog supersedes it.
  if (!stillCards) {
    const { stillItems } = await import('./still-cards.js');
    stillCards ??= stillItems(stage, goCatalog);
  }
  if (pendingPose === target && !isCatalog()) stillCards.open(target.furnishing);
}
function still() {
  world?.resetInspection();
  world?.endGame();
  if (world) pendingPose = world.freePose();
  world?.setVisible(false);
  world = null;
  // There's no game in a photograph.
  play(null);
  stage.replaceChildren();
  root.classList.add('still');
  root.removeAttribute('data-free-walk');
  map.hidden = false;
  const background = getComputedStyle(stage).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/);
  if (!background || document.hidden) return;
  const image = new Image();
  image.src = background[1];
  return bounded(
    image.decode().catch(() => false),
    6000
  );
}
// Compiling the module does not construct either 3D scene.
async function prepareWorld() {
  const [module] = await Promise.all([import('./world.js'), lettering()]);
  return module;
}
function warmWorld() {
  if (!world && !root.classList.contains('still')) prepareWorld().catch(() => {});
}
for (const button of [root.querySelector('[data-pill="immersive"]'), modeSwitch]) {
  button.addEventListener('pointerdown', warmWorld, { once: true });
}
function ensureWorld() {
  if (world || root.classList.contains('still')) return;
  return (loading ??= load().finally(() => {
    loading = null;
  }));
}
async function load() {
  try {
    const scene = await bounded(prepareWorld(), 8600);
    if (!scene) throw Error('The room took too long to download.');
    const { createWorld } = scene;
    world = createWorld(stage, { save: remember, catalog: goCatalog, place, play });
    if (!world) return still();
    stage.querySelector('canvas').addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        still();
      },
      { once: true }
    );
    world.restore(pendingPose, pendingItem, gameIn(history.state));
    world.setVisible(!isCatalog() && !document.hidden && seen);
    // Off screen there's no first frame to wait for, and nothing is wrong.
    if ((await bounded(world.firstFrame, 6000, false)) === false && seen && !document.hidden && !isCatalog()) {
      return still();
    }
  } catch (error) {
    console.warn('Using still views of the grounds.', error);
    return still();
  }
}
function visibility() {
  const show = !booting && !opening && !isCatalog() && seen && !document.hidden;
  world?.setVisible(show);
  if (show) ensureWorld();
}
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
  const choice = history.state?.pillChoice || savedChoice(),
    asked = new URLSearchParams(location.search).get('play');
  if (replay) {
    history.replaceState(null, '', address(null));
    document.documentElement.dataset.experience = 'palace';
    document.documentElement.classList.remove('direct');
    window.dispatchEvent(new CustomEvent('palace:project', { detail: {} }));
  } else if (!currentPath() && !history.state && Object.hasOwn(games, asked)) {
    // Somebody was sent straight to a game. The village is still behind it.
    const { site, pose } = games[asked];
    history.replaceState({ palaceRoom: 'patio', groundsArea: site, freePose: pose }, '', address(null));
    history.pushState({ ...history.state, game: asked }, '', gameAddress(asked));
  } else if (!currentPath() && new URLSearchParams(location.search).get('mode') === 'immersive') {
    history.replaceState({ palaceRoom: 'cottage' }, '', address(null));
  } else if (!currentPath() && !history.state?.palaceRoom && choice === 'immersive') {
    history.replaceState({ palaceRoom: 'cottage' }, '', address(null));
  } else if (!currentPath() && !history.state?.palaceRoom && choice === 'catalog') {
    history.replaceState({}, '', address(catalogFor('patio')));
  }
  if (!replay && (currentPath() || history.state?.palaceRoom || choice)) sync();
  else {
    // Let type and geometry travel together. The first title then has all
    // fourteen treatments from frame one, even with an empty browser cache.
    const desk = import('./interrogation.js').catch(() => null);
    await lettering();
    present();
    opening = playOpening(
      root,
      paint,
      motion,
      desk,
      (mode) => {
        if (mode === 'catalog') reader.show(catalogFor('patio'), undefined, true);
        else if (mode === 'immersive' || !navigator.connection?.saveData) warmWorld();
      },
      (mode) => {
        history.replaceState(
          { palaceRoom: 'cottage', pillChoice: mode },
          '',
          address(mode === 'catalog' ? catalogFor('patio') : null)
        );
        sync(true);
      }
    );
  }
  booting = false;
  visibility();
}
start().catch((error) => {
  document.documentElement.dataset.launch = 'error';
  console.error(error);
});
