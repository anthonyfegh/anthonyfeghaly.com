// Catalog addresses are shared by the standalone preview and the hosted site.
const patio = '/catalog/', directory = patio + 'contents/', skills = patio + 'skills/';
const wall = '/#catalog';
const counterparts = { mailbox: patio + '#find', olivio: '/play/olivio/' };
const roomCatalog = { patio, bedroom: directory };
export function catalogFor(room, item) {
  return counterparts[item] || roomCatalog[room];
}
export function palaceFor(path) {
  for (const [item, story] of Object.entries(counterparts)) {
    if (path === story || path === patio + '#' + item) return { room: 'patio', item };
  }
  return { room: path.split('#')[0] === patio ? 'patio' : 'bedroom', item: null };
}
export function isCatalogPage(path) { return path.startsWith(patio); }
export function projectId(path) { return path.match(/^\/play\/([\w-]+)\/$/)?.[1]; }
export function supported(path) {
  return /^\/catalog\/(?:(?:skills|contents|bedroom)\/)?(?:#[\w-]+)?$/.test(path) || path === wall ||
    Boolean(projectId(path) && document.getElementById(projectId(path))?.matches('#wall article'));
}
export function catalogAlias(path) {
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

// A separate document keeps each catalog page's styles, artwork and controls intact.
export function catalogReader(host, navigate, select, immersive) {
  let frame, route, lastFavorite;
  function show(path, y, waitForLoad = false) {
    host.hidden = false;
    if (route === path && frame?.contentDocument?.readyState === 'complete') {
      if (y != null) frame.contentWindow.scrollTo(0, y);
      return;
    }
    route = path;
    const [page, anchor = ''] = path.split('#');
    const movedFromReader = frame && document.activeElement === frame;
    const next = document.createElement('iframe');
    const key = page === skills ? 'skills' : page === directory ? 'contents' : 'patio';
    next.title = { skills: 'Skills catalog', contents: 'Catalog index', patio: 'Catalog overview' }[key];
    next.catalogPage = {
      path: page, anchor, savedY: y,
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
    next.addEventListener('load', async () => {
      if (frame !== next) return;
      const doc = next.contentDocument;
      document.title = doc.title;
      if (movedFromReader && page === directory) doc.querySelector('h1')?.focus({ preventScroll: true });
      if (page === patio) {
        const remember = event => {
          const favorite = event.target.closest?.('.pj');
          if (favorite) lastFavorite = favorite;
        };
        doc.addEventListener('pointerover', remember);
        doc.addEventListener('focusin', remember);
      }
      await doc.fonts.ready;
      if (frame !== next) return;
      if (y != null) next.contentWindow.scrollTo(0, y);
      else if (anchor && page !== skills) doc.getElementById(anchor)?.scrollIntoView();
    }, { once: true });
    const loaded = waitForLoad && new Promise(resolve => {
      next.addEventListener('load', resolve, { once: true });
      next.addEventListener('error', resolve, { once: true });
    });
    const offline = document.getElementById('offline-' + key);
    if (offline) next.srcdoc = offline.content.textContent;
    else next.src = path;
    lastFavorite = null;
    frame = next;
    host.replaceChildren(next);
    return loaded;
  }
  function position() {
    const win = frame?.contentWindow, doc = frame?.contentDocument;
    if (!win || !doc) return { path: route, y: 0 };
    let path = route;
    if (path?.split('#')[0] === patio) {
      // Room sections have full-width content. Favorites sit side by side, so
      // an explicit focus or anchor distinguishes the two at desktop widths.
      const probe = win.innerHeight * .42;
      const visible = el => { const r = el?.getBoundingClientRect(); return r && r.top <= probe && r.bottom > 0; };
      const invite = doc.querySelector('.index-invite');
      const atEnd = win.scrollY + win.innerHeight >= doc.documentElement.scrollHeight - 2;
      const socials = doc.querySelector('.find');
      const onSocials = visible(socials);
      // On short pages the social anchor can land at the scroll limit with the
      // index invitation also in view. Keep the explicit mailbox destination.
      if (route === counterparts.mailbox && onSocials && socials.getBoundingClientRect().bottom > probe &&
          !invite?.contains(doc.activeElement)) path = counterparts.mailbox;
      else if (visible(invite) || atEnd || invite?.contains(doc.activeElement)) path = patio;
      else if (onSocials) path = counterparts.mailbox;
      else {
        const inView = [...doc.querySelectorAll('.pj')].filter(visible);
        const choice = lastFavorite || doc.getElementById(route.split('#')[1]);
        const favorite = inView.includes(choice) ? choice : inView.length === 1 ? inView[0] : null;
        path = favorite ? patio + '#' + favorite.id : patio;
      }
    }
    return { path, y: win.scrollY };
  }
  function unload() {
    frame = null;
    route = null;
    host.replaceChildren();
  }
  return { show, position, unload };
}
