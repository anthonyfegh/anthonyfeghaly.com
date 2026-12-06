import { address, catalogAlias, catalogFor, catalogReader, currentPath, isCatalogPage, palaceFor, projectId, supported } from './catalog-location.js';
import { cancelTransition, changeExperience } from './mode-transition.js';
import { stillGardenTargets } from './garden-path.js';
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
const targets = [...roomMarks.querySelectorAll('[data-object]')];
const mailbox = targets.find((button) => button.dataset.object === 'mailbox');
const rooms = { patio: { title: 'Garden path and patio' }, bedroom: { title: 'Entrance hall' } };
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
    if (pendingItem === 'mailbox') mailbox.click();
    else targets.find(button => button.dataset.object === pendingItem)?.focus({ preventScroll: true });
  } else return;
  pendingItem = null;
}
let stillFrame, passageFilm, arrivalPosition = entryPosition(active);
const placeStillTargets = stillGardenTargets(roomMarks,targets);
let stillPosition = arrivalPosition;
const walk = roomWalk(root, value => world?.setWalk(value), value => {
  stillPosition = Math.min(1,Math.max(0,value));
  placeStillTargets(stillPosition);
}, (done, started) => world?.playGreeting(done, started), () => world?.endGreeting());
function refreshWalk() {
  const still = root.classList.contains('still');
  if (root.dataset.phase === 'ready' && !isCatalog() && !passageFilm && (world?.canWalk || still)) {
    walk.show(arrivalPosition, still, active);
  }
}
function rememberWalk() {
  if (!isCatalog() && !currentPath() && walk.active) {
    history.replaceState({ ...history.state, palaceRoom: active, palaceWalk: walk.position }, '');
  }
}
root.querySelector('.walk-track').addEventListener('scrollend', rememberWalk);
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
  else if (stillFrame?.naturalWidth) {
    const frame = passageFilm?.readyState >= 2 ? passageFilm : walk.film?.readyState >= 2 ? walk.film : stillFrame;
    const width = frame.videoWidth || frame.naturalWidth, height = frame.videoHeight || frame.naturalHeight;
    const scale = Math.max(w / width, h / height);
    ctx.drawImage(frame, (w-width*scale)/2, (h-height*scale)/2, width*scale, height*scale);
  } else return false;
  return true;
}
function stopPassageFilm() {
  if (!passageFilm) return;
  passageFilm.pause();
  passageFilm.remove();
  passageFilm = null;
}
function playStillPassage(poster) {
  // The still-photo version uses the same performance rendered at its two
  // cover crops. Keep the patio poster in place while the clip is loading.
  const film = document.createElement('video');
  film.className = 'door-passage-film';
  film.setAttribute('aria-hidden', 'true');
  film.muted = true;
  film.playsInline = true;
  film.poster = poster || stillFrame?.src || '';
  film.src = matchMedia('(max-aspect-ratio: 6/5)').matches
    ? '/assets/palace/passage-portrait.mp4' : '/assets/palace/passage.mp4';
  const done = () => { if (passageFilm === film) { stopPassageFilm(); refreshWalk(); } };
  film.onended = film.onerror = done;
  root.append(film);
  passageFilm = film;
  film.play().catch(done);
}
function closeDialogs() {
  world?.resetInspection();
  if (leave.open) leave.close();
  if (mailbag.open) mailbag.close();
}
function showView(key, instant = false, position) {
  const filmEntry = !instant && !motion.matches && root.classList.contains('still') && active === 'patio' && key === 'bedroom';
  let poster;
  if (filmEntry && walk.film?.readyState >= 2) {
    const frame = document.createElement('canvas');
    frame.width = walk.film.videoWidth;
    frame.height = walk.film.videoHeight;
    const ctx = frame.getContext('2d');
    ctx.drawImage(walk.film,0,0);
    poster = frame.toDataURL('image/jpeg');
  }
  walk.hide();
  arrivalPosition = entryPosition(key, position);
  closeDialogs();
  stopPassageFilm();
  if (filmEntry) playStillPassage(poster);
  active = key;
  root.dataset.view = key;
  root.setAttribute('aria-label', rooms[key].title);
  finish(false);
  world?.go(key, instant, arrivalPosition);
  prepareStill();
  refreshWalk();
}
roomMarks.querySelector('[data-object=door]').onclick = () => {
  if (active !== 'patio' || isCatalog()) return;
  rememberWalk();
  history.pushState({ palaceRoom: 'bedroom', fromPatio: true }, '');
  showView('bedroom');
  if (!walk.active) root.focus({ preventScroll: true });
};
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
  if (e.key === 'Escape' && !e.repeat && !leave.open && !mailbag.open && !isCatalog() && active === 'bedroom') {
    e.preventDefault();
    if (history.state?.fromPatio) history.back();
    else {
      history.replaceState({ palaceRoom: 'patio' }, '');
      showView('patio', true, 1);
      root.focus({ preventScroll: true });
    }
  }
});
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
    history.replaceState({ ...history.state, palaceRoom: active, palaceItem: inspectedItem(),
      palaceWalk: walk.active ? walk.position : arrivalPosition }, '');
  }
  const previous = history.state || {};
  const walkRoom = fromPage ? previous.walkRoom : active;
  const walkItem = fromPage ? previous.walkItem : inspectedItem() || palaceFor(path).item;
  history.pushState({ palaceWalk: previous.palaceWalk, walkRoom, walkItem, catalogY: y, tile: fromPage ? projectId(path) : undefined }, '', address(path));
  syncLocation();
}
function syncLocation(fromPill = false) {
  const fromOpening = Boolean(opening);
  opening?.dispose();
  opening = null;
  const previous = currentPath();
  const path = catalogAlias(previous);
  if (path !== previous) history.replaceState({ ...history.state, catalogY: undefined }, '', address(path));
  const wantsCatalog = Boolean(path);
  const changed = isCatalog() !== wantsCatalog;
  const state = history.state || {};
  function apply() {
    document.documentElement.dataset.experience = wantsCatalog ? 'catalog' : 'palace';
    if (wantsCatalog) {
      walk.hide();
      stopPassageFilm();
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
      const room = Object.hasOwn(rooms, state.palaceRoom) ? state.palaceRoom : 'patio';
      document.title = 'Anthony Feghaly';
      showView(room, true, state.palaceWalk);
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
  if (fromPill || changed) changeExperience(wantsCatalog, snapshot, apply,
    motion.matches || document.hidden || (fromOpening && !fromPill), settle, fromPill);
  else { apply(); settle(); }
}
function toggleMode(explicitItem) {
  if (document.querySelector('.mode-curtain')) return;
  if (isCatalog()) {
    const catalog = rememberCatalog();
    const { room, item } = palaceFor(catalog.path);
    history.replaceState({ ...history.state, catalogY: catalog.y }, '', address(catalog.path));
    const saved = history.state;
    const vantage = {mailbox:.36821, olivio:1};
    const position = saved?.walkRoom === room && (!item || saved.walkItem === item) && saved.palaceWalk != null ? saved.palaceWalk : (vantage[item] ?? entryPosition(room));
    history.pushState({ palaceRoom: room, palaceItem: item, palaceWalk: position, catalog }, '', address(null));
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
  if (link === modeSwitch) toggleMode();
  else goCatalog(link.dataset.sitePath || link.getAttribute('href'), isCatalog());
});
window.addEventListener('popstate', () => {
  if (location.hash !== '#replay-intro') syncLocation();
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
  roomMarks.hidden = active !== 'patio';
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
  if (world?.canWalk && walk.active) arrivalPosition = walk.position;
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
  refreshWalk();
}
async function load() {
  if (loading || world || root.classList.contains('still')) return;
  loading = true;
  try {
    const { createWorld } = await import('./world.js');
    world = createWorld(stage, targets, refreshWalk);
    stage.querySelector('canvas').addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        still();
      },
      { once: true }
    );
    world.go(active, true, arrivalPosition);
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
  stopPassageFilm();
  cancelTransition();
  if (motion.matches) {
    finish();
    world?.go(active, true, position);
    world?.setVisible(seen);
  } else finish();
  arrivalPosition = position;
  if (!walk.active) refreshWalk();
});
new ResizeObserver(() => {
  prepareStill();
  if (root.classList.contains('still') && active === 'patio') placeStillTargets(stillPosition);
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
