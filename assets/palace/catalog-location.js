import { bounded } from './arrival.js';
// Catalog addresses are shared by the standalone preview and the hosted site.
const patio = '/catalog/', directory = patio + 'contents/', skills = patio + 'skills/';
const wall = '/#catalog';
const counterparts = { mailbox: patio + '#find', olivio: '/play/olivio/' };
const roomCatalog = { patio, cottage: patio, bedroom: directory, skills, projects: wall, garden: patio, library: patio, lookout: patio };
export function catalogFor(room, item) {
  if (item === 'telephone') return patio + '#find';
  if (item === 'forge') return '/play/forge/';
  return counterparts[item] || roomCatalog[room];
}
export function palaceFor(path) {
  for (const [item, story] of Object.entries(counterparts)) {
    if (path === story || path === patio + '#' + item) return { room: 'patio', item };
  }
  const page = path.split('#')[0];
  if (page === skills) return { room: 'skills', item: null };
  if (path === wall || projectId(path)) return { room: 'projects', item: null };
  return { room: page === patio ? 'patio' : 'bedroom', item: null };
}
export function isCatalogPage(path) { return path.startsWith(patio); }
export function projectId(path) { return path.match(/^\/play\/([\w-]+)\/$/)?.[1]; }
export function supported(path) {
  return /^\/catalog\/(?:(?:skills|contents|bedroom)\/)?(?:#[\w-]+)?$/.test(path) || path === wall ||
    Boolean(projectId(path) && document.getElementById(projectId(path))?.matches('#wall article'));
}
export function catalogAlias(path) {
  if (path === patio + '#forge') return '/play/forge/';
  if (path?.split('#')[0] === '/catalog/bedroom/') return directory;
  if (/^\/catalog\/#(?:pages|projects|people|resume|skills|music)$/.test(path)) return directory;
  return path;
}
export function currentPath() {
  const { pathname, hash } = location;
  if (pathname.startsWith(patio) || pathname.startsWith('/play/')) return pathname.replace(/index\.html$/, '') + hash;
  if (hash.startsWith('#/')) return hash.slice(1);
  if (!hash) return null;
  if (hash === '#catalog') return location.protocol === 'file:' ? patio : wall;
  const id = hash.slice(1);
  return document.getElementById(id)?.matches('#wall article') ? '/play/' + id + '/' : '/' + hash;
}
export function address(path) {
  if (location.protocol !== 'file:') return path || '/';
  return location.pathname + (path ? '#' + path : '');
}

// Copy just the prints before the overview iframe leaves. Both reader documents
// occupy the same viewport, so their client coordinates line up.
function capturePrints(frame) {
  if (!frame || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const view = frame.contentWindow;
  const prints = [];
  for (const sheet of frame.contentDocument.querySelectorAll('.proof')) {
    const source = sheet.querySelector('canvas'), bounds = sheet.getBoundingClientRect();
    if (!source?.width || bounds.bottom < 0 || bounds.top > view.innerHeight) return;
    const bitmap = document.createElement('canvas');
    bitmap.width = source.width;
    bitmap.height = source.height;
    const ctx = bitmap.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(source, 0, 0);
    const matrix = new DOMMatrixReadOnly(view.getComputedStyle(sheet).transform);
    prints.push({
      section: sheet.dataset.ink, bitmap, angle: Math.atan2(matrix.b, matrix.a),
      x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2,
      width: sheet.offsetWidth, height: sheet.offsetHeight
    });
  }
  return prints;
}

export function loadCatalogFrame(frame, path, key) {
  const offline = document.getElementById('offline-' + key);
  if (offline) frame.srcdoc = offline.content.textContent;
  else frame.src = path;
}

// A separate document keeps each catalog page's styles, artwork and controls intact.
export function catalogReader(host, navigate, select, immersive) {
  let frame, route, loaded;
  function show(path, y, waitForLoad = false) {
    host.hidden = false;
    // The blue capsule starts the real overview iframe during its flight.
    // Do not mistake its initial about:blank document for the finished page.
    if (route === path && frame) {
      if (y != null) frame.contentWindow.scrollTo(0, y);
      return loaded;
    }
    route = path;
    const [page, anchor = ''] = path.split('#');
    const movedFromReader = frame && document.activeElement === frame;
    const next = document.createElement('iframe');
    const key = page === skills ? 'skills' : page === directory ? 'contents' : 'patio';
    next.title = { skills: 'Skills catalog', contents: 'Catalog index', patio: 'Catalog overview' }[key];
    next.catalogPage = {
      path: page, anchor, savedY: y, intro: waitForLoad,
      offline: location.protocol === 'file:' ? location.pathname : null,
      immersive() {
        if (next === frame && document.documentElement.dataset.experience === 'catalog') immersive();
      },
      prints: page === directory && y == null ? capturePrints(frame) : undefined,
      navigate(href) {
        return next === frame && document.documentElement.dataset.experience === 'catalog' && navigate(href);
      },
      select(id) {
        if (frame !== next) return;
        this.anchor = id;
        route = page + (id ? '#' + id : '');
        select(route);
      }
    };
    loaded = new Promise(resolve => {
      next.addEventListener('load', async () => {
        if (frame !== next) return resolve();
        const doc = next.contentDocument;
        if (!doc?.querySelector('.catalog-masthead')) return resolve(false);
        document.title = doc.title;
        if (movedFromReader && page === directory) doc.querySelector('h1')?.focus({ preventScroll: true });
        if (doc.fonts) await bounded(doc.fonts.ready, 1800);
        if (frame !== next) return resolve();
        if (y != null) next.contentWindow.scrollTo(0, y);
        else if (anchor && page !== skills) doc.getElementById(anchor)?.scrollIntoView();
        resolve();
      }, { once: true });
      next.addEventListener('error', () => resolve(false), { once: true });
    });
    loadCatalogFrame(next, path, key);
    frame = next;
    host.replaceChildren(next);
    return loaded;
  }
  function position() {
    const win = frame?.contentWindow, doc = frame?.contentDocument;
    if (!win || !doc) return { path: route, y: 0 };
    let path = route;
    if (path?.split('#')[0] === patio) {
      const probe = win.innerHeight * .42;
      const atProbe = el => {
        const bounds = el?.getBoundingClientRect();
        return bounds && bounds.top <= probe && bounds.bottom > probe;
      };
      const invite = doc.querySelector('.index-invite');
      const atEnd = win.scrollY + win.innerHeight >= doc.documentElement.scrollHeight - 2;
      path = patio;
      if (win.scrollY > 0 && !atEnd && !invite?.contains(doc.activeElement)) {
        if (atProbe(doc.querySelector('.find'))) path = counterparts.mailbox;
        else if (atProbe(doc.querySelector('.fav'))) path = patio + '#olivio';
      }
    }
    return { path, y: win.scrollY };
  }
  function unload() {
    frame = null;
    loaded = null;
    route = null;
    host.replaceChildren();
  }
  return { show, position, unload, startMark: () => frame?.catalogPage?.startMark?.() };
}
