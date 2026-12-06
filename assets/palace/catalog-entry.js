// The same catalog documents work as static pages and inside the palace.
(() => {
  if (self === top) {
    if (/^https?:$/.test(location.protocol)) {
      const page = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
      location.replace('/#entry=' + encodeURIComponent(page + location.hash));
    }
    return;
  }
  const page = window.frameElement?.catalogPage;
  if (!page) return;
  window.catalogPage = page;
  let entering = false;
  document.addEventListener('click', async event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const href = link.getAttribute('href');
    if (!href.startsWith('/')) return;
    const leaf = link.querySelector('.door-leaf');
    if (leaf && !matchMedia('(prefers-reduced-motion: reduce)').matches && leaf.animate) {
      event.preventDefault();
      if (entering) return;
      entering = true;
      const swing = leaf.animate([
        { transform: getComputedStyle(leaf).transform },
        { transform: 'rotateY(-87deg)' }
      ], { duration: 340, easing: 'ease-in-out', fill: 'forwards' });
      try { await swing.finished; page.navigate(href); }
      catch { /* The visitor left during the swing. */ }
      finally { swing.cancel(); entering = false; }
    } else if (page.navigate(href)) event.preventDefault();
  });
  const base = document.createElement('base');
  base.target = '_top';
  document.head.append(base);
})();
