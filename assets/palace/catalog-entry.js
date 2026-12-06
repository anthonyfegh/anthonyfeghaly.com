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
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const href = link.dataset.sitePath || link.getAttribute('href');
    if (!href.startsWith('/')) return;
    if (page.navigate(href)) event.preventDefault();
  });
  const base = document.createElement('base');
  base.target = '_top';
  document.head.append(base);
})();
