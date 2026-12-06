import { listenForHardRefresh } from './visit.js';
import { catalogFor, loadCatalogFrame } from './catalog-location.js';

// The page is part of the walk's scrollable content. Keeping its frame the height
// of the printed index leaves one native scrollbar for the garden and every row.
export function walkIndex(track, spacer, navigate, reached) {
  const root = track.parentElement;
  const sheet = document.createElement('section');
  sheet.className = 'walk-index';
  sheet.setAttribute('aria-label', 'Catalog index');
  sheet.hidden = sheet.inert = true;
  track.append(sheet);
  const path = catalogFor('bedroom');
  let frame, contentSize, progress = 0, atIndex = false;
  let lastHeight = 0, lastDistance = 0;

  function fit() {
    const doc = frame?.contentDocument;
    if (!doc?.querySelector('.index-spread') || !track.clientHeight) return;
    doc.documentElement.style.setProperty('--walk-row-height', track.clientHeight * .116 + 'px');
    frame.style.height = Math.max(track.clientHeight, Math.ceil(doc.body.getBoundingClientRect().height)) + 'px';
    sheet.style.removeProperty('min-height');
  }

  function load() {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.title = 'Catalog index';
    frame.catalogPage = { path, inWalk: true, navigate,
      offline: location.protocol === 'file:' ? location.pathname : null };
    frame.style.height = track.clientHeight + 'px';
    frame.addEventListener('load', event => {
      if (event.currentTarget !== frame) return;
      const doc = frame.contentDocument;
      if (!doc?.querySelector('.index-spread')) return;
      listenForHardRefresh(frame.contentWindow);
      contentSize = new ResizeObserver(fit);
      contentSize.observe(doc.body);
      fit();
    }, { once: true });
    loadCatalogFrame(frame, path, 'contents');
    sheet.append(frame);
  }

  function update() {
    if (sheet.hidden || track.hidden) return;
    const height = track.clientHeight, cutoff = spacer.offsetHeight;
    if (!height) return;
    if (lastHeight && height !== lastHeight && lastDistance > 0) {
      // Rotation and mobile browser chrome can change the viewport mid-reveal.
      // Once on the Index, preserve the reader's offset within its rows.
      const restored = atIndex ? height + Math.max(0, lastDistance - lastHeight) : progress * height;
      track.scrollTo({ top: cutoff + restored, behavior: 'instant' });
    }
    const distance = track.scrollTop - cutoff;
    lastHeight = height;
    lastDistance = distance;
    if (distance > -height) load();
    const next = Math.min(1, Math.max(0, distance / height));
    if (next !== progress) {
      progress = next;
      root.toggleAttribute('data-index-reveal', next > 0);
      const ease = next * next * (3 - 2 * next);
      sheet.style.setProperty('--paper-shadow', .46 * (1 - ease));
      sheet.style.setProperty('--paper-corner', 18 * (1 - ease) + 'px');
      root.style.setProperty('--patio-shade', .40 * ease);
      root.style.setProperty('--patio-drift', -3 * ease + '%');
      root.style.setProperty('--patio-scale', 1 + .06 * ease);
      track.querySelector('.room-marks').inert = next > 0;
    }
    const arrived = distance >= height - 1;
    if (arrived !== atIndex) {
      atIndex = arrived;
      sheet.inert = !arrived;
      if (!arrived && document.activeElement === frame) track.focus({ preventScroll: true });
      reached(arrived, true);
    }
  }

  new ResizeObserver(() => { fit(); update(); }).observe(track);
  return {
    get atIndex() { return atIndex; },
    get offset() { return sheet.hidden ? 0 : Math.max(0, track.scrollTop - spacer.offsetHeight) / (track.clientHeight || 1); },
    toPatio() {
      track.focus({ preventScroll: true });
      track.scrollTo({ top: spacer.offsetHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    },
    show(offset) {
      sheet.hidden = false;
      // Reserve restored offsets below the fold until the real page has measured itself.
      if (offset > 1 && !contentSize) sheet.style.minHeight = Math.ceil(offset * track.clientHeight) + 'px';
    },
    hide() {
      contentSize?.disconnect();
      contentSize = null;
      sheet.hidden = sheet.inert = true;
      sheet.replaceChildren();
      sheet.style.removeProperty('min-height');
      frame = null;
      root.removeAttribute('data-index-reveal');
      track.querySelector('.room-marks').inert = false;
      progress = lastHeight = lastDistance = 0;
      if (atIndex) reached(false, false);
      atIndex = false;
    },
    update
  };
}
