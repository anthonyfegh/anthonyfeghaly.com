// The same catalog documents work as static pages and inside the palace.
(() => {
  if (self === top) {
    if (/^https?:$/.test(location.protocol)) {
      const page = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
      const destination = '/#entry=' + encodeURIComponent(page + location.hash);
      if (performance.getEntriesByType('navigation')[0]?.type === 'reload' || location.hash === '#replay-intro') {
        import('/assets/palace/visit.js').then(async ({ replayRequested }) => {
          location.replace(await replayRequested() ? '/#replay-intro' : destination);
        }).catch(() => location.replace(destination));
      } else location.replace(destination);
    }
    return;
  }
  const page = window.frameElement?.catalogPage;
  if (!page) return;
  window.catalogPage = page;
  if (page.inWalk) document.documentElement.classList.add('in-patio-walk');
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const href = link.dataset.sitePath || link.getAttribute('href');
    if (!href.startsWith('/')) return;
    if (page.navigate(href)) event.preventDefault();
  });
  if (page.enterRoom) document.addEventListener('DOMContentLoaded', () => {
    for (const row of document.querySelectorAll('a.index-row[data-section]')) {
      const room = row.dataset.section;
      if (room !== 'skills' && room !== 'projects') continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mode-pill enter-room';
      button.title = 'Enter the ' + row.querySelector('.w').textContent + ' room';
      button.setAttribute('aria-label', button.title);
      button.onclick = () => page.enterRoom(room);
      row.after(button);
    }
  });
  const base = document.createElement('base');
  base.target = '_top';
  document.head.append(base);
})();
