import { loadCatalogFrame, catalogFor, palaceFor } from './catalog-location.js';
import { isHouseRoom } from './house-rooms.js';
import { walkPose, tabletFace } from './interior.js';

// Keep one real document on the glass. Its natural viewport never changes as
// the optics enlarge it, so the lettering, hit areas and scroll stay together.
export function wallTablet(root, overlay, { choose, navigate, lens, pauseWalk, focusWalk }) {
  const surface = document.createElement('div'),
    trigger = document.createElement('button');
  surface.className = 'wall-tablet';
  surface.hidden = true;
  trigger.className = 'tablet-touch';
  trigger.type = 'button';
  trigger.setAttribute('aria-label', 'Use the wall tablet to choose a room');
  trigger.dataset.item = '';
  trigger.dataset.object = 'tablet';
  surface.append(trigger);
  overlay.append(surface);
  const close = document.createElement('button');
  close.className = 'tablet-back';
  close.type = 'button';
  close.textContent = '×';
  close.hidden = true;
  close.setAttribute('aria-label', 'Step back from tablet');
  overlay.append(close);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let frame,
    position = null,
    filmed = false,
    film = null,
    amount = 0,
    target = 0,
    raf = 0,
    action = null;
  const logicalWidth = 520,
    logicalHeight = (logicalWidth * tabletFace.height) / tabletFace.width;
  function enable(enabled) {
    if (!frame) return;
    frame.inert = !enabled;
    frame.tabIndex = enabled ? 0 : -1;
    frame.setAttribute('aria-hidden', String(!enabled));
    frame.style.pointerEvents = enabled ? 'auto' : 'none';
    trigger.hidden = enabled;
  }
  function load() {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.title = 'Wall tablet — Catalog Index';
    frame.width = logicalWidth;
    frame.height = Math.round(logicalHeight);
    frame.catalogPage = {
      path: catalogFor('bedroom'),
      offline: location.protocol === 'file:' ? location.pathname : null,
      immersive: () => dismiss(),
      navigate(path) {
        if (!target) return true;
        const key = palaceFor(path).room;
        if (isHouseRoom(key) && path === catalogFor(key)) {
          dismiss(() => choose(key));
        } else if (path === catalogFor('bedroom')) frame.contentWindow.scrollTo(0, 0);
        else dismiss(() => navigate(path));
        return true;
      }
    };
    frame.addEventListener('load', () => {
      frame.contentWindow.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          dismiss();
        }
      });
    });
    surface.prepend(frame);
    enable(false);
    loadCatalogFrame(frame, catalogFor('bedroom'), 'contents');
  }
  function update() {
    if (position == null || surface.hidden) return;
    const w = root.clientWidth,
      h = root.clientHeight;
    const aspect = filmed ? film?.videoWidth / film?.videoHeight || (w / h <= 1.2 ? 420 / 880 : 1.6) : w / h;
    const pose = walkPose(position, aspect),
      pixels = Math.max(h, w / aspect) / (2 * Math.tan((pose.fov * Math.PI) / 360));
    const perMeter = pixels / (pose.eye.z - tabletFace.z);
    const sw = tabletFace.width * perMeter,
      sh = tabletFace.height * perMeter;
    const cx = w / 2 + (tabletFace.x - pose.eye.x) * perMeter,
      cy = h / 2 - (tabletFace.y - pose.eye.y) * perMeter;
    const mast = document.querySelector('body > .catalog-masthead')?.offsetHeight || 0;
    const fit = Math.min((w - 52) / sw, (h - mast - 62) / sh);
    const zoom = 1 + (fit - 1) * amount;
    const dx = amount * (w / 2 - cx * fit),
      dy = amount * ((h + mast) / 2 - cy * fit);
    const x = (cx - sw / 2) * zoom + dx,
      y = (cy - sh / 2) * zoom + dy;
    const scale = (sw * zoom) / logicalWidth;
    surface.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
    const sideSpace = w - (x + sw * zoom);
    close.style.left = (sideSpace >= 44 ? x + sw * zoom + 3 : Math.min(w - 44, x + sw * zoom - 32)) + 'px';
    close.style.top = Math.max(mast + 3, sideSpace >= 44 ? y - 9 : y - 44) + 'px';
    lens(zoom, dx, dy);
  }
  function animate(to, done) {
    cancelAnimationFrame(raf);
    const from = amount,
      start = performance.now(),
      duration = calm.matches ? 0 : (to ? 700 : 410) * Math.abs(to - from);
    target = to;
    function tick(time) {
      const t = duration ? Math.min(1, (time - start) / duration) : 1;
      amount = from + (to - from) * t * t * (3 - 2 * t);
      update();
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        done();
      }
    }
    tick(start);
  }
  function open() {
    if (surface.hidden || target || raf || position < 0.22) return;
    pauseWalk();
    root.dataset.tabletFocus = '';
    load();
    animate(1, () => {
      enable(true);
      close.hidden = false;
      const title = frame.contentDocument?.querySelector('h1');
      if (title) {
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
      } else frame.focus({ preventScroll: true });
    });
  }
  function dismiss(after) {
    if (!target) return;
    action = typeof after === 'function' ? after : null;
    enable(false);
    close.hidden = true;
    animate(0, () => {
      delete root.dataset.tabletFocus;
      const next = action;
      action = null;
      focusWalk();
      next?.();
    });
  }
  function reset() {
    cancelAnimationFrame(raf);
    raf = 0;
    target = amount = 0;
    action = null;
    position = null;
    surface.hidden = close.hidden = true;
    enable(false);
    delete root.dataset.tabletFocus;
    lens(1, 0, 0);
  }
  trigger.onclick = open;
  close.onclick = () => dismiss();
  root.addEventListener('palace:tablet', open);
  root.addEventListener(
    'click',
    (e) => {
      if (!target || surface.contains(e.target) || close.contains(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      dismiss();
    },
    true
  );
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && target) {
        e.preventDefault();
        e.stopImmediatePropagation();
        dismiss();
      }
    },
    true
  );
  return {
    get busy() {
      return !!(target || raf);
    },
    reset,
    place(t, video, useFilm) {
      if (t == null || t < 0.075 || t > 0.83) {
        if (!surface.hidden) reset();
        return;
      }
      position = t;
      film = video;
      filmed = useFilm;
      surface.hidden = false;
      load();
      // The glass is visible through the opening before it is in reach.
      surface.style.opacity = Math.min(1, (t - 0.075) / 0.025);
      surface.style.pointerEvents = t < 0.22 ? 'none' : 'auto';
      trigger.hidden = t < 0.22 || !frame.inert;
      update();
    }
  };
}
