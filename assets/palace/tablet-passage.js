// The full Catalog reader takes the place of the glass, then grows into its
// normal responsive viewport. Run the same projection backwards to return.
let active;
export function cancelTabletPassage() {
  active?.abort();
}

export async function tabletPassage({ toCatalog, root, host, walk, reader, path, scrollY, enter, settle }) {
  cancelTabletPassage();
  const controller = new AbortController();
  active = controller;
  const page = document.documentElement;
  const tablet = walk.tablet;
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  let doc;
  function cleanup() {
    page.removeAttribute('data-tablet-passage');
    for (const prop of ['width', 'height', 'transform', 'border-radius', 'visibility']) host.style.removeProperty(prop);
    root.style.removeProperty('transform');
    root.inert = host.inert = false;
    doc?.documentElement.classList.remove('index-zoom');
    doc?.documentElement.style.removeProperty('--banner');
  }
  controller.signal.addEventListener('abort', cleanup, { once: true });
  host.style.width = '100vw';
  host.style.height = '100dvh';
  if (toCatalog) host.style.visibility = 'hidden';
  page.dataset.tabletPassage = toCatalog ? 'out' : 'in';
  root.inert = host.inert = true;
  try {
    if (toCatalog) {
      await reader.show(path, scrollY, true);
      while (!controller.signal.aborted && tablet.zooming) await nextFrame();
    } else {
      enter();
      // On a direct Index visit the 3D scene or film may still be loading.
      while (!controller.signal.aborted && !tablet.openSelected()) await nextFrame();
    }
    if (controller.signal.aborted) return;
    doc = host.querySelector('iframe')?.contentDocument;
    await Promise.all([doc?.fonts.ready, tablet.ready]);
    if (controller.signal.aborted) return;
    tablet.scrollTo(scrollY);
    doc?.documentElement.classList.add('index-zoom');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let elapsed = 0,
      last;
    let rect = tablet.screen.getBoundingClientRect(),
      w = innerWidth,
      h = innerHeight;
    while (!controller.signal.aborted) {
      if (w !== innerWidth || h !== innerHeight) {
        root.style.removeProperty('transform');
        rect = tablet.screen.getBoundingClientRect();
        w = innerWidth;
        h = innerHeight;
      }
      const now = performance.now();
      if (last !== undefined) elapsed += Math.min(64, now - last);
      last = now;
      const t = calm.matches || document.hidden ? 1 : Math.min(1, elapsed / 740);
      const ease = t * t * (3 - 2 * t);
      const p = toCatalog ? ease : 1 - ease;
      const x = rect.left * (1 - p),
        y = rect.top * (1 - p);
      const width = rect.width + (w - rect.width) * p,
        height = rect.height + (h - rect.height) * p;
      const scale = (rect.width / tablet.screen.offsetWidth) ** (1 - p);
      host.style.width = width / scale + 'px';
      host.style.height = height / scale + 'px';
      host.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
      host.style.borderRadius = (1 - p) * 12 + 'px';
      const approach = Math.min(width / rect.width, height / rect.height);
      const dx = x + width / 2 - (rect.left + rect.width / 2) * approach;
      const dy = y + height / 2 - (rect.top + rect.height / 2) * approach;
      root.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + approach + ')';
      doc?.documentElement.style.setProperty('--banner', Math.max(0, (p - 0.42) / 0.58));
      host.style.visibility = 'visible';
      if (t === 1) break;
      await nextFrame();
    }
    if (controller.signal.aborted) return;
    if (toCatalog) enter();
  } finally {
    if (active === controller) {
      if (!controller.signal.aborted) cleanup();
      active = null;
    }
  }
  settle();
  if (toCatalog) doc?.querySelector('h1')?.focus({ preventScroll: true });
  else tablet.focus();
}
