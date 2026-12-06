import { catalogDissolve } from './mode-transition.js';
import { patioDissolveProgress } from './garden-path.js';
import { listenForHardRefresh } from './visit.js';
import { catalogFor, loadCatalogFrame } from './catalog-location.js';

// The page is part of the walk's scrollable content. Keeping its frame the height
// of the printed index leaves one native scrollbar for the garden and every row.
export function walkIndex(track, spacer, navigate, reached, approach, snapshot, filmedApproach) {
  const root = track.parentElement;
  const sheet = document.createElement('section');
  sheet.className = 'walk-index';
  sheet.setAttribute('aria-label', 'Catalog index');
  sheet.hidden = sheet.inert = true;
  const approachSpace = document.createElement('div');
  approachSpace.className = 'porch-approach';
  approachSpace.hidden = true;
  // The trailing spacer gives the sticky page time to stay still behind the
  // dissolve. At its end the same document scrolls away with the track.
  const spread = document.createElement('div');
  spread.append(sheet, approachSpace);
  track.append(spread);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const span = () => track.clientHeight + approachSpace.offsetHeight;
  function scrollToOffset(offset) {
    track.scrollTop = spacer.offsetHeight + Math.min(1, offset) * span() + Math.max(0, offset - 1) * track.clientHeight;
  }
  const path = catalogFor('bedroom');
  let frame, contentSize, progress = 0, atIndex = false;
  let lastHeight = 0, lastWidth = 0, lastSpan = 0, lastDistance = 0;

  let effect, lastPaint;
  function releaseEffect() {
    effect?.canvas.remove();
    effect = lastPaint = null;
  }

  function paintReveal(t, decodedFrame) {
    // Keep the random pattern through arrival so reversing a swipe
    // restores exactly the pixels that just disappeared.
    if (!progress || calm.matches) releaseEffect();
    if (t > 0 && t < 1 && !calm.matches && contentSize && (lastPaint !== t || decodedFrame)) {
      if (!effect) {
        effect = catalogDissolve(lastWidth, lastHeight, snapshot);
        if (effect) {
          effect.canvas.className = 'walk-dissolve';
          effect.canvas.setAttribute('aria-hidden', 'true');
          root.append(effect.canvas);
        }
      } else {
        // The image underneath the flecks advances along the runner. While a
        // movie seek is pending, refresh leaves the last decoded image in place.
        effect.refresh();
      }
      if (effect) {
        effect.scrub(t);
        lastPaint = t;
      }
    }
    const painting = !!effect && t > 0 && t < 1;
    if (effect) effect.canvas.hidden = !painting;
    // On a restored Index the walk film may still be seeking. Keep the page
    // in place on the first backward swipe until the porch frame is available.
    const waitingOnPorch = t > 0 && !effect && !calm.matches && sheet.hasAttribute('data-visible');
    sheet.toggleAttribute('data-visible', !!contentSize && (painting || t === 1 || waitingOnPorch));
  }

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
      update();
    }, { once: true });
    loadCatalogFrame(frame, path, 'contents');
    sheet.append(frame);
  }

  function update(decodedFrame = false) {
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
    const endOfScroll = distance >= travel - 1;
    const next = endOfScroll ? 1 : Math.max(0, distance / travel);
    const steps = next * next * (3 - 2 * next);
    if (next !== progress || (resized && next > 0)) {
      progress = next;
      approach(steps);
      root.toggleAttribute('data-index-reveal', next > 0);
      track.querySelector('.room-marks').inert = next > 0;
    }
    if (resized) releaseEffect();
    // A movie seek can trail the wheel. Between the pins the mask follows
    // the frame actually displayed, just as it follows the live camera.
    const holdIndex = atIndex && endOfScroll;
    const shown = !next || holdIndex || calm.matches ? steps : (filmedApproach() ?? steps);
    paintReveal(patioDissolveProgress(shown), decodedFrame);
    const arrived = endOfScroll && shown === 1;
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
      releaseEffect();
      sheet.removeAttribute('data-visible');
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
