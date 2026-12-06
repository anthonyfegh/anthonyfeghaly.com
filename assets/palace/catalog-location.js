// Catalog addresses are shared by the standalone preview and the hosted site.
const patio = '/catalog/', directory = patio + 'bedroom/', skills = patio + 'skills/';
const wall = '/#catalog';
const counterparts = { mailbox: patio + '#find', forge: '/play/forge/', olivio: '/play/olivio/' };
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
  return /^\/catalog\/(?:(?:skills|bedroom)\/)?(?:#[\w-]+)?$/.test(path) || path === wall ||
    Boolean(projectId(path) && document.getElementById(projectId(path))?.matches('#wall article'));
}
export function catalogAlias(path) {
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

// A separate document keeps each catalog page's styles, artwork and controls intact.
export function catalogReader(host, navigate, select) {
  let frame, route, lastFavorite;
  function show(path, y) {
    host.hidden = false;
    if (route === path && frame?.contentDocument?.readyState === 'complete') {
      if (y != null) frame.contentWindow.scrollTo(0, y);
      return;
    }
    route = path;
    const [page, anchor = ''] = path.split('#');
    const movedFromReader = frame && document.activeElement === frame;
    const next = document.createElement('iframe');
    const key = page === skills ? 'skills' : page === directory ? 'bedroom' : 'patio';
    next.title = { skills: 'Skills catalog', bedroom: 'Bedroom catalog', patio: 'Patio catalog' }[key];
    next.catalogPage = {
      anchor, savedY: y,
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
    const offline = document.getElementById('offline-' + key);
    if (offline) next.srcdoc = offline.content.textContent;
    else next.src = path;
    lastFavorite = null;
    frame = next;
    host.replaceChildren(next);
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
      const threshold = doc.querySelector('.threshold');
      const atEnd = win.scrollY + win.innerHeight >= doc.documentElement.scrollHeight - 2;
      if (visible(threshold) || atEnd || threshold?.contains(doc.activeElement)) path = patio;
      else if (visible(doc.querySelector('.find'))) path = counterparts.mailbox;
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
