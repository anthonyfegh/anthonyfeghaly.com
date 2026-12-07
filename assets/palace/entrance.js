import { houseRooms, isHouseRoom } from './house-rooms.js';
import { address, catalogAlias, catalogFor, catalogReader, currentPath, isCatalogPage, palaceFor, projectId, supported } from './catalog-location.js';
import { cancelTransition, changeExperience } from './mode-transition.js';
import { cancelTabletPassage, tabletPassage } from './tablet-passage.js';
import { withinReach } from './item-reach.js';
import { gardenPose, exhibits, stillGardenTargets } from './garden-path.js';
import { tabletStop } from './interior.js';
import { entryPosition, roomWalk } from './room-walk.js';
import { enableReloadDetection, listenForHardRefresh, replayRequested, savedChoice } from './visit.js';
import { playOpening } from './opening.js';

const root = document.querySelector('#palace'),
  stage = root.querySelector('.palace-stage');
const namePlate = root.querySelector('#name');
const modeSwitch = document.querySelector('#mode-switch');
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
  booting = true,
  opening = null,
  active = 'patio';
const roomMarks = root.querySelector('.room-marks');
const mailbag = root.querySelector('.mailbag');
for (const [id, room] of Object.entries(houseRooms)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.hidden = true;
  button.dataset.object = id + '-door';
  button.setAttribute('aria-label', 'Leave ' + room.title + ' for the entrance hall');
  button.onclick = exitHouseRoom;
  roomMarks.append(button);
}
root.addEventListener('palace:exit-room', exitHouseRoom);
const targets = [...roomMarks.querySelectorAll('[data-object]')];
const mailbox = targets.find((button) => button.dataset.object === 'mailbox');
const rooms = { patio: { title: 'Garden path and patio' }, bedroom: { title: 'Entrance hall' }, ...houseRooms };
const isCatalog = () => document.documentElement.dataset.experience === 'catalog';
const readerHost = document.getElementById('catalog-reader');
const reader = catalogReader(readerHost, path => {
  if (!supported(path)) return false;
  goCatalog(path, true);
  return true;
}, path => {
  if (isCatalog() && path !== currentPath() && isCatalogPage(currentPath() || '')) {
    history.replaceState({ ...history.state, catalogY: undefined }, '', address(path));
  }
}, () => toggleMode());
let pendingItem = null;
function restoreItem() {
  if (!pendingItem || isCatalog() || active !== 'patio' || document.querySelector('.mode-curtain')) return;
  if (world) {
    world.inspect(pendingItem);
  } else if (root.classList.contains('still')) {
    const target = targets.find(button => button.dataset.object === pendingItem);
    if (stillPosition == null) return;
    if (target && !target.hidden && !target.disabled) {
      if (target === mailbox) mailbox.click();
      else target.focus({ preventScroll: true });
    }
  } else return;
  pendingItem = null;
}
let stillFrame, arrivalPosition = entryPosition(active);
const placeStillTargets = stillGardenTargets(roomMarks,targets);
let stillPosition = null, stillPorch = 0;
const walk = roomWalk(root, {
  move: value => world?.setWalk(value),
  showFrame(value, key, porch = 0) {
    stillPosition = value;
    stillPorch = porch;
    if (value == null || key === 'bedroom') {
      for (const link of targets) link.disabled = link.hidden = true;
    } else {
      placeStillTargets(value, key, porch);
      restoreItem();
    }
  },
  playLive: (done, started) => world?.playGreeting(done, started),
  stopLive: () => world?.endGreeting(),
  movePorch: value => world?.setPorchApproach(value),
  destination: (key, animate) => world?.setDestination(key, animate),
  lens: (scale,x,y) => world?.setTabletLens(scale,x,y),
  navigate: path => goCatalog(path),
  changeScene(key, position, preserve, saved) {
    active = key;
    roomMarks.hidden = key === 'bedroom';
    root.toggleAttribute('data-doorstep-poster', key === 'patio' && position === 1);
    root.dataset.view = key;
    root.setAttribute('aria-label', rooms[key].title);
    world?.go(key, true, position, preserve, saved);
    prepareStill();
  },
  changed: showWalkStep,
  save: rememberWalk,
  settled() {
    if (restoringTrip) {
      restoringTrip = false;
      recordStep();
    }
    rememberWalk();
  }
});

const indexPath = catalogFor('bedroom');
const indexLink = modeSwitch.closest('nav').querySelector('.mast-link[href*="contents"]');
const stepURL = on => address(null) + (on ? '#' + indexPath : '');
let trip, pendingBack, restoringTrip = false;
function walkState() {
  return { freePose:world?.freePose(), palaceRoom: active, palaceItem: inspectedItem(), palaceWalk: walk.position,
    patioScroll: walk.offset, walkIndex: walk.atHall, selectedRoom: walk.selected,
    tabletFocus: walk.atHall && walk.tablet.focused };
}
function rememberWalk() {
  if (!isCatalog() && walk.active && !pendingBack && !restoringTrip && !document.documentElement.hasAttribute('data-tablet-passage')) {
    history.replaceState({ ...history.state, ...walkState() }, '', stepURL(walk.atHall));
  }
}
// Store the two thresholds, so browser Back/Forward and reversing the wheel
// retrace the same route. A wheel reversal consumes its existing history entry.
function recordStep() {
  if (isCatalog() || pendingBack || restoringTrip || document.documentElement.hasAttribute('data-tablet-passage')) return;
  const level = walk.atHall ? 1 : isHouseRoom(active) ? 2 : 0;
  let state = history.state || {};
  let prev = state.walkLevel ?? level;
  if (prev > level && state.walkParent) {
    pendingBack = { trip: state.walkTrip, level: prev - 1 };
    history.back();
    return;
  }
  trip = state.walkTrip || trip || Math.random().toString(36).slice(2);
  while (prev < level) {
    history.replaceState({ ...state, walkTrip: trip, walkLevel: prev, palaceRoom: prev === 0 ? 'patio' : 'bedroom',
      palaceItem: null, palaceWalk: prev === 0 ? 1 : tabletStop, patioScroll: prev === 0 ? .8 : 0, walkIndex: prev === 1,
      selectedRoom: walk.selected }, '', stepURL(prev === 1));
    prev++;
    state = { walkTrip: trip, walkLevel: prev, walkParent: true };
    history.pushState(state, '', stepURL(prev === 1));
  }
  history.replaceState({ ...state, ...walkState(), walkTrip: trip, walkLevel: level }, '', stepURL(level === 1));
}
function showWalkStep(stage, restoring) {
  const on = stage === 'bedroom';
  if (on) indexLink.setAttribute('aria-current', 'page');
  else indexLink.removeAttribute('aria-current');
  document.title = on ? 'Entrance hall | Anthony Feghaly' : 'Anthony Feghaly';
  modeSwitch.dataset.mode = 'catalog';
  modeSwitch.setAttribute('aria-label', 'Switch to Catalog');
  modeSwitch.href = address(on ? indexPath : catalogFor(active));
  root.setAttribute('aria-label', rooms[active].title);
  world?.setVisible(!document.hidden);
  if (!restoring) recordStep();
  else if (history.state?.walkLevel == null && !isCatalog()) recordStep();
}
function refreshWalk() {
  const still = root.classList.contains('still');
  if (root.dataset.phase === 'ready' && !isCatalog() && (world || still)) {
    const state = history.state || {};
    walk.show(arrivalPosition, still, active, state.patioScroll || 0, state.selectedRoom, state.tabletFocus);
  }
}
window.addEventListener('pagehide', rememberWalk);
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
  else {
    const frame = walk.film?.readyState >= 2 ? walk.film : stillFrame;
    if (!frame?.videoWidth && !frame?.naturalWidth) return false;
    const width = frame.videoWidth || frame.naturalWidth, height = frame.videoHeight || frame.naturalHeight;
    const scale = Math.max(w / width, h / height);
    ctx.drawImage(frame, (w-width*scale)/2, (h-height*scale)/2, width*scale, height*scale);
  }
  return true;
}
function closeDialogs() {
  world?.resetInspection();
  if (leave.open) leave.close();
  if (mailbag.open) mailbag.close();
}
function showView(key, position, saved) {
  walk.hide();
  arrivalPosition = entryPosition(key, position);
  closeDialogs();
  active = key;
  root.dataset.view = key;
  root.setAttribute('aria-label', rooms[key].title);
  finish(false);
  world?.go(key, true, arrivalPosition, false, saved);
  prepareStill();
  refreshWalk();
}
// The flat patio and touch controls lead to the rug's catalog project.
roomMarks.querySelector('[data-object=olivio]').onclick = () => goCatalog(catalogFor(active, 'olivio'));
mailbox.onclick = () => {
  if (!mailbag.open) mailbag.showModal();
  mailbag.querySelector('[data-social]').focus();
  world?.setMailOpen(true);
};
mailbag.querySelector('.mail-catalog').onclick = () => toggleMode('mailbox');
mailbag.querySelector('.close-mail').onclick = () => mailbag.close();
mailbag.addEventListener('close', () => world?.setMailOpen(false));
window.addEventListener('keydown', (e) => {
  if (document.documentElement.hasAttribute('data-tablet-passage')) return;
  if (e.key === 'Escape' && !e.repeat && walk.atHall && !isCatalog() && !document.querySelector('dialog[open], .mode-curtain')) {
    e.preventDefault();
    walk.goTo('patio',1);
    return;
  }
  if (e.key === 'Escape' && !e.repeat && isHouseRoom(active) && !isCatalog() && !document.querySelector('dialog[open], .mode-curtain')) {
    e.preventDefault();
    exitHouseRoom();
    return;
  }

});
function openWalkIndex(selectTablet = false) {
  if (!isCatalog() && walk.active) {
    walk.goTo('bedroom',tabletStop);
    return;
  }
  const saved = history.state;
  const sameTablet = saved?.walkRoom === 'bedroom' && !saved.freePose && Number.isFinite(saved.palaceWalk);
  const freePose = selectTablet ? saved?.tabletPose : undefined;
  history.pushState({ palaceRoom: 'bedroom', freePose, palaceWalk: sameTablet ? saved.palaceWalk : tabletStop, patioScroll: 0,
    selectedRoom: saved?.selectedRoom, walkIndex: true, tabletFocus: selectTablet }, '', stepURL(true));
  syncLocation();
}
function exitHouseRoom() {
  if (isHouseRoom(active) && !isCatalog()) walk.goTo('bedroom',tabletStop);
}
function rememberCatalog() {
  const path = currentPath();
  if (isCatalogPage(path)) return reader.position();
  return { path, y: document.querySelector('.tile.open')?.scrollTop ?? scrollY };
}
function inspectedItem() {
  return world?.inspectedItem || (mailbag.open ? 'mailbox' : null);
}
function goCatalog(path, fromPage = false, y) {
  if (fromPage) {
    const current = rememberCatalog();
    if (path === currentPath() && isCatalogPage(path)) {
      reader.show(path, 0);
      return;
    }
    history.replaceState({ ...history.state, catalogY: current.y }, '', address(current.path));
  } else if (!isCatalog()) {
    rememberWalk();
    history.replaceState({ ...history.state, palaceRoom: active, palaceItem: inspectedItem(),
      palaceWalk: walk.active ? walk.position : arrivalPosition }, '');
  }
  const previous = history.state || {};
  const walkRoom = fromPage ? previous.walkRoom : active;
  const walkItem = fromPage ? previous.walkItem : inspectedItem() || palaceFor(path).item;
  const tabletPose = fromPage ? previous.tabletPose : walk.tablet.focused ? previous.freePose : undefined;
  history.pushState({ tabletPose, freePose:previous.freePose, palaceWalk: previous.palaceWalk, selectedRoom: previous.selectedRoom, walkRoom, walkItem, catalogY: y, tile: fromPage ? projectId(path) : undefined }, '', address(path));
  syncLocation();
}
function syncLocation(fromPill = false) {
  cancelTabletPassage();
  pendingBack = null;
  restoringTrip = false;
  trip = history.state?.walkTrip;
  const fromOpening = Boolean(opening);
  opening?.dispose();
  opening = null;
  const previous = currentPath();
  const path = catalogAlias(previous);
  if (path !== previous) history.replaceState({ ...history.state, catalogY: undefined }, '', address(path));
  const restoreWalkIndex = history.state?.walkIndex && path === catalogFor('bedroom');
  const wantsCatalog = Boolean(path) && !restoreWalkIndex;
  const readingIndex = walk.atHall && wantsCatalog;
  const changed = isCatalog() !== wantsCatalog;
  const state = history.state || {};
  const fromTablet = changed && wantsCatalog && path === indexPath && walk.tablet.focused;
  const toTablet = changed && restoreWalkIndex && state.tabletFocus && reader.position().path === indexPath;
  function apply() {
    document.documentElement.dataset.experience = wantsCatalog ? 'catalog' : 'palace';
    if (wantsCatalog) {
      walk.hide();
      modeSwitch.dataset.mode = 'immersive';
      modeSwitch.setAttribute('aria-label', 'Switch to Immersive');
      modeSwitch.href = address(null) + '?mode=immersive';
      pendingItem = null;
      closeDialogs();
      finish();
      world?.setVisible(false);
      const article = supported(path) ? projectId(path) : null;
      const page = isCatalogPage(path);
      document.documentElement.toggleAttribute('data-catalog-reader', page);
      readerHost.hidden = !page;
      window.dispatchEvent(new CustomEvent('palace:project', { detail: { id: article, y: state.catalogY } }));
      if (!page) reader.unload();
      if (page) return reader.show(path, state.catalogY, fromPill);
      else if (!article) {
        const anchor = document.getElementById(path.split('#')[1]);
        if (state.catalogY != null) scrollTo(0, state.catalogY);
        else anchor?.scrollIntoView();
      }
    } else {
      const room = restoreWalkIndex ? 'bedroom' : Object.hasOwn(rooms, state.palaceRoom) ? state.palaceRoom : 'patio';
      document.title = 'Anthony Feghaly';
      root.toggleAttribute('data-doorstep-poster', room === 'patio' && state.palaceWalk === 1 && state.patioScroll > 0);
      const atTablet = (restoreWalkIndex && state.palaceRoom !== 'bedroom') || (state.tabletFocus && state.freePose);
      showView(room, atTablet ? tabletStop : state.palaceWalk, state.freePose);
      window.scrollTo(0, 0);
      world?.resize();
      world?.setVisible(!document.hidden);
      pendingItem = state.palaceItem;
    }
    if (changed && wantsCatalog && !isCatalogPage(path) && !document.body.classList.contains('lock')) {
      modeSwitch.focus({ preventScroll: true });
    }
  }
  function settle() {
    if (isCatalog()) {
      if (fromPill) readerHost.querySelector('iframe')?.focus({ preventScroll: true });
      return;
    }
    reader.unload();
    document.documentElement.removeAttribute('data-catalog-reader');
    window.dispatchEvent(new CustomEvent('palace:project', { detail: {} }));
    if ((changed || fromPill) && !document.querySelector('dialog[open]')) {
      if (walk.active) walk.focus();
      else modeSwitch.focus({ preventScroll: true });
    }
    world?.setVisible(!document.hidden);
    restoreItem();
  }
  if (fromTablet || toTablet) {
    const scrollY = fromTablet ? walk.tablet.scrollY : reader.position().y;
    tabletPassage({ toCatalog:wantsCatalog, root, host:readerHost, walk, reader,
      path:indexPath, scrollY, enter:apply, settle });
  } else if (fromPill || changed) changeExperience(wantsCatalog, snapshot, apply,
    restoreWalkIndex || readingIndex || motion.matches || document.hidden || (fromOpening && !fromPill), settle, fromPill);
  else { apply(); settle(); }
}
function toggleMode(explicitItem) {
  if (document.querySelector('.mode-curtain')) return;
  if (walk.atHall && !isCatalog()) {
    return goCatalog(indexPath, false, walk.tablet.focused ? walk.tablet.scrollY : 0);
  }
  if (isCatalog()) {
    const catalog = rememberCatalog();
    const { room, item } = palaceFor(catalog.path);
    history.replaceState({ ...history.state, catalogY: catalog.y }, '', address(catalog.path));
    const saved = history.state;
    if (catalog.path.split('#')[0] === catalogFor('bedroom')) {
      return openWalkIndex(true);
    }
    const vantage = {mailbox:.50, olivio:1};
    let position = saved?.walkRoom === room && (!item || saved.walkItem === item) && saved.palaceWalk != null ? saved.palaceWalk : (vantage[item] ?? entryPosition(room));
    if (room === 'patio' && exhibits[item] && !withinReach(gardenPose(position, innerWidth / innerHeight).eye, exhibits[item])) {
      position = vantage[item];
    }
    const storedPose = saved?.freePose;
    const freePose = storedPose?.room === room && (!item || (item === saved.walkItem && exhibits[item] &&
      withinReach({ ...storedPose, y:1.67 }, exhibits[item]))) ? storedPose : undefined;
    history.pushState({ palaceRoom: room, palaceItem: item, palaceWalk: position, freePose, catalog }, '', address(null));
    syncLocation();
  } else {
    const item = explicitItem || inspectedItem();
    const saved = history.state?.catalog;
    const match = saved && palaceFor(saved.path);
    if (match?.room === active && match.item === item) goCatalog(saved.path, false, saved.y);
    else goCatalog(catalogFor(active, item));
  }
}
// The project wall and its stories live in the shell. Their catalog links use
// the same history and offline addresses as links inside the catalog reader.
document.addEventListener('click', event => {
  const link = event.target.closest('.catalog-masthead a');
  if (!link || event.defaultPrevented || event.button || event.ctrlKey ||
      event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (document.querySelector('.mode-curtain')) return;
  if (walk.atHall && link.dataset.sitePath === catalogFor('bedroom')) {
    walk.goTo('bedroom',tabletStop);
  } else if (!isCatalog() && link.dataset.sitePath === catalogFor('bedroom')) {
    openWalkIndex();
  } else if (!isCatalog() && link.dataset.sitePath === catalogFor('patio')) {
    if (world?.freePose() || active !== 'patio' || walk.position !== entryPosition('patio')) {
      rememberWalk();
      history.pushState({ palaceRoom: 'patio' }, '', address(null));
      syncLocation();
    }
  } else if (link === modeSwitch) toggleMode();
  else goCatalog(link.dataset.sitePath || link.getAttribute('href'), isCatalog());
});
window.addEventListener('popstate', () => {
  if (location.hash === '#replay-intro') return;
  if (document.documentElement.hasAttribute('data-tablet-passage')) return syncLocation();
  const state = history.state;
  if (walk.active && !isCatalog() && state?.walkTrip && state.walkTrip === trip &&
      (!currentPath() || state.walkIndex && currentPath() === indexPath)) {
    if (pendingBack?.trip === trip && pendingBack.level === state.walkLevel) {
      pendingBack = null;
      recordStep();
    } else {
      pendingBack = null;
      restoringTrip = true;
      walk.restore(state);
    }
    return;
  }
  syncLocation();
});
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
function finish(enableWalk = true) {
  if (root.dataset.phase !== 'ready') world?.assemble(1);
  root.dataset.phase = 'ready';
  roomMarks.hidden = active === 'bedroom';
  modeSwitch.hidden = false;
  if (!isCatalog()) {
    modeSwitch.dataset.mode = 'catalog';
    modeSwitch.setAttribute('aria-label', 'Switch to Catalog');
    modeSwitch.href = address(catalogFor(active, history.state?.palaceItem));
  }
  sequence.hidden = true;
  if (enableWalk && !walk.active) refreshWalk();
}
function enterFromTable(mode) {
  const path = mode === 'catalog' ? catalogFor('patio') : null;
  const savedWalk = history.state?.palaceRoom ? history.state :
    { palaceRoom: 'patio', palaceWalk: arrivalPosition };
  const state = path ? { walkRoom: 'patio', palaceWalk: arrivalPosition } : savedWalk;
  history.replaceState(state, '', address(path));
  syncLocation(true);
  visibility();
  if (!path) root.focus({ preventScroll: true });
}
function still() {
  if (world && walk.active) arrivalPosition = walk.position;
  world?.resetInspection();
  world?.setVisible(false);
  world = null;
  stage.replaceChildren();
  root.removeAttribute('data-free-walk');
  root.classList.add('still');
  prepareStill();
  for (const link of targets) {
    link.disabled = link.hidden = true;
    link.removeAttribute('style');
  }
  finish();
  refreshWalk();
}
async function load() {
  if (loading || world || root.classList.contains('still')) return;
  loading = true;
  try {
    const { createWorld } = await import('./world.js');
    world = createWorld(stage, targets, {
      enter: walk.enterFree, greet: walk.greetHere, tablet: walk.placeGlass, save: rememberWalk
    });
    stage.querySelector('canvas').addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        still();
      },
      { once: true }
    );
    world.go(active, true, arrivalPosition, false, history.state?.freePose);
    world.assemble(1);
    world.setVisible(seen && !isCatalog() && !document.hidden);
    finish();
    restoreItem();
  } catch (error) {
    console.warn('Using the still house views.', error);
    still();
    restoreItem();
  } finally {
    loading = false;
  }
}
function visibility() {
  const on = !booting && !opening && !isCatalog() && seen && !document.hidden;
  world?.setVisible(on);
  if (on) load();
}
const observer = new IntersectionObserver(([entry]) => {
  seen = entry.isIntersecting;
  visibility();
});
observer.observe(root);
document.addEventListener('visibilitychange', visibility);
motion.addEventListener('change', () => {
  if (opening) return;
  const position = walk.active ? walk.position : arrivalPosition;
  cancelTransition();
  if (motion.matches) {
    finish();
    world?.go(active, true, position);
    world?.setVisible(seen && !isCatalog());
  } else finish();
  arrivalPosition = position;
  if (!walk.active) refreshWalk();
});
new ResizeObserver(() => {
  prepareStill();
  if (root.classList.contains('still') && active !== 'bedroom' && stillPosition != null) placeStillTargets(stillPosition, active, stillPorch);
}).observe(root);
async function startEntrance() {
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
    history.replaceState({ walkRoom: 'patio' }, '', address(catalogFor('patio')));
    document.documentElement.dataset.experience = 'catalog';
  }
  if (!replay && (currentPath() || history.state?.palaceRoom || choice)) {
    syncLocation();
  } else {
    opening = playOpening(root, paint, motion, enterFromTable);
  }
  booting = false;
  visibility();
}
readerHost.addEventListener('load', event => {
  if (event.target.tagName === 'IFRAME') listenForHardRefresh(event.target.contentWindow);
}, true);
window.addEventListener('hashchange', () => {
  if (location.hash === '#replay-intro') location.reload();
});
startEntrance();
