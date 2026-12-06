import { PerspectiveCamera, Vector3 } from './vendor/three.module.min.js';
import { aimGardenCamera, gardenPose, porchBulb } from './garden-path.js';
import { listenForHardRefresh } from './visit.js';
import { catalogFor, loadCatalogFrame } from './catalog-location.js';

// The page is part of the walk's scrollable content. Keeping its frame the height
// of the printed index leaves one native scrollbar for the garden and every row.
export function walkIndex(track, spacer, navigate, reached, approach, currentFilm) {
  const root = track.parentElement;
  const sheet = document.createElement('section');
  sheet.className = 'walk-index';
  sheet.setAttribute('aria-label', 'Catalog index');
  sheet.hidden = sheet.inert = true;
  const approachSpace = document.createElement('div');
  approachSpace.className = 'porch-approach';
  approachSpace.hidden = true;
  track.append(approachSpace, sheet);
  const camera = new PerspectiveCamera(), lamp = new Vector3();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const span = () => track.clientHeight + approachSpace.offsetHeight;
  const smooth = (start, end, value) => {
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };
  function scrollToOffset(offset) {
    track.scrollTop = spacer.offsetHeight + Math.min(1, offset) * span() + Math.max(0, offset - 1) * track.clientHeight;
  }
  const path = catalogFor('bedroom');
  let frame, contentSize, progress = 0, atIndex = false;
  let lastHeight = 0, lastWidth = 0, lastSpan = 0, lastDistance = 0;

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
    const travel = span(), width = track.clientWidth;
    const resized = height !== lastHeight || width !== lastWidth;
    if (lastHeight && height !== lastHeight && lastDistance > 0) {
      // Preserve the phase of the walk, or the offset within the printed rows.
      const restored = atIndex ? travel + Math.max(0, lastDistance - lastSpan) : progress * travel;
      track.scrollTo({ top: cutoff + restored, behavior: 'instant' });
    }
    const distance = track.scrollTop - cutoff;
    lastHeight = height;
    lastWidth = width;
    lastSpan = travel;
    lastDistance = distance;
    if (distance > -height) load();
    const arrived = distance >= travel - 1;
    const next = arrived ? 1 : Math.max(0, distance / travel);
    if (next !== progress || (resized && next > 0)) {
      progress = next;
      // Walk first. As the eye settles under the sconce, develop the real page
      // from its pool of light. Both views sample the same scroll position.
      const steps = smooth(0, .81, next);
      approach(steps);
      root.toggleAttribute('data-index-reveal', next > 0);
      track.querySelector('.room-marks').inert = next > 0;
      const exposure = smooth(.48, .98, next);
      sheet.style.setProperty('--index-pin-y', Math.min(0, distance - travel) + 'px');
      sheet.style.setProperty('--index-alpha', calm.matches ? exposure : smooth(.48, .73, next));
      sheet.style.setProperty('--paper-warmth', .70 * (1 - smooth(.68, 1, next)));
      sheet.style.setProperty('--ink-front', (-38 + 143 * exposure) + '%');

      // The still movie is center-cropped. Project through its recorded lens,
      // then apply the same cover crop the visitor sees.
      const film = currentFilm();
      const w = film?.videoWidth || width, h = film?.videoHeight || height;
      aimGardenCamera(camera, gardenPose(1, w / h, steps), w, h);
      lamp.set(...porchBulb).project(camera);
      const cover = Math.max(width / w, height / h);
      root.style.setProperty('--lamp-x', (width + lamp.x * w * cover) / 2 + 'px');
      root.style.setProperty('--lamp-y', (height - lamp.y * h * cover) / 2 + 'px');
      const defocus = smooth(.53, .78, next) * (1 - smooth(.91, 1, next));
      root.style.setProperty('--porch-focus', defocus ? `blur(${(2.8 * defocus).toFixed(2)}px)` : 'none');
      root.style.setProperty('--lamp-bloom', calm.matches ? 0 : .32 * Math.sin(Math.PI * smooth(.30, .87, next)));
    }
    if (arrived !== atIndex) {
      atIndex = arrived;
      sheet.inert = !arrived;
      if (!arrived && document.activeElement === frame) track.focus({ preventScroll: true });
      reached(arrived, true);
    }
  }

  new ResizeObserver(() => { fit(); update(); }).observe(track);
  calm.addEventListener('change', () => { lastWidth = 0; update(); });
  return {
    get atIndex() { return atIndex; },
    get offset() {
      if (sheet.hidden || !track.clientHeight) return 0;
      const distance = Math.max(0, track.scrollTop - spacer.offsetHeight), travel = span();
      return Math.min(1, distance / travel) + Math.max(0, distance - travel) / track.clientHeight;
    },
    scrollToOffset,
    toPatio() {
      track.focus({ preventScroll: true });
      track.scrollTo({ top: spacer.offsetHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    },
    show(offset) {
      approachSpace.hidden = sheet.hidden = false;
      // Reserve restored offsets below the fold until the real page has measured itself.
      if (offset > 1 && !contentSize) sheet.style.minHeight = Math.ceil(offset * track.clientHeight) + 'px';
    },
    hide() {
      contentSize?.disconnect();
      contentSize = null;
      approachSpace.hidden = sheet.hidden = sheet.inert = true;
      sheet.replaceChildren();
      sheet.style.removeProperty('min-height');
      frame = null;
      root.removeAttribute('data-index-reveal');
      track.querySelector('.room-marks').inert = false;
      if (progress) approach(0);
      progress = lastWidth = lastHeight = lastSpan = lastDistance = 0;
      if (atIndex) reached(false, false);
      atIndex = false;
    },
    update
  };
}
