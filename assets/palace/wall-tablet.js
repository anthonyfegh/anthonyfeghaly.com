import { Vector3 } from './vendor/three.module.min.js';
import { loadCatalogFrame, catalogFor, palaceFor } from './catalog-location.js';
import { isHouseRoom } from './house-rooms.js';
import { withinReach } from './item-reach.js';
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
  trigger.disabled = true;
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
  let liveCamera = null;
  const corners = [-.5,.5].flatMap(x => [-.5,.5].map(y =>
    new Vector3(tabletFace.x + x * tabletFace.width, tabletFace.y + y * tabletFace.height, tabletFace.z)));
  const projected = new Vector3();
  let frame,
    loaded,
    position = null,
    reachable = false,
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
    trigger.hidden = enabled || !reachable;
  }
  function load() {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.title = 'Wall tablet — Catalog Index';
    loaded = new Promise((resolve) => {
      frame.addEventListener('load', () => {
        const doc = frame.contentDocument;
        if (doc?.querySelector('.index-list')) doc.fonts.ready.then(resolve);
        else if (doc?.URL !== 'about:blank') resolve();
      });
    });
    frame.width = logicalWidth;
    frame.height = Math.round(logicalHeight);
    frame.catalogPage = {
      wallTablet: true,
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
    let sw, sh, cx, cy, eye;
    if (liveCamera) {
      eye = liveCamera.position;
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      for (const corner of corners) {
        projected.copy(corner).project(liveCamera);
        if (projected.z < -1 || projected.z > 1) return reset();
        const x = (1 + projected.x) * w / 2, y = (1 - projected.y) * h / 2;
        left = Math.min(left,x); right = Math.max(right,x);
        top = Math.min(top,y); bottom = Math.max(bottom,y);
      }
      sw = right-left; sh = bottom-top; cx = (right+left)/2; cy = (bottom+top)/2;
    } else {
      const pose = walkPose(position, aspect);
      eye = pose.eye;
      const pixels = Math.max(h, w / aspect) / (2 * Math.tan((pose.fov * Math.PI) / 360));
      const perMeter = pixels / (eye.z - tabletFace.z);
      sw = tabletFace.width * perMeter; sh = tabletFace.height * perMeter;
      cx = w / 2 + (tabletFace.x - eye.x) * perMeter;
      cy = h / 2 - (tabletFace.y - eye.y) * perMeter;
    }
    if (eye.z <= tabletFace.z || (!amount && !target &&
        (cx + sw / 2 <= 0 || cx - sw / 2 >= w || cy + sh / 2 <= 0 || cy - sh / 2 >= h))) {
      reset();
      return;
    }
    reachable = withinReach(eye, tabletFace);
    trigger.disabled = !reachable;
    trigger.hidden = !reachable || !frame.inert;
    surface.style.pointerEvents = reachable || target || amount ? 'auto' : 'none';
    // Straighten the live document as the oblique glass fills the screen.
    const finalWidth = Math.min(w - 52, (h - 68) * logicalWidth / logicalHeight);
    const fit = finalWidth / sw;
    const zoom = 1 + (fit - 1) * amount;
    const dx = amount * (w / 2 - cx * fit),
      dy = amount * (h / 2 - cy * fit);
    const scale = sw * zoom / logicalWidth;
    const scaleY = sh * zoom / logicalHeight * (1 - amount) + scale * amount;
    const x = (cx - sw / 2) * zoom + dx, y = cy * zoom + dy - logicalHeight * scaleY / 2;
    surface.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ',' + scaleY + ')';
    const sideSpace = w - (x + sw * zoom);
    close.style.left = (sideSpace >= 44 ? x + sw * zoom + 3 : Math.min(w - 44, x + sw * zoom - 32)) + 'px';
    close.style.top = Math.max(3, sideSpace >= 44 ? y - 9 : y - 44) + 'px';
    frame.style.opacity = Math.min(1, amount * 3);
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
  function open(instant = false) {
    if (instant && target && amount === 1) return true;
    if (surface.hidden || !reachable || (!instant && (target || raf))) return false;
    pauseWalk();
    root.dataset.tabletFocus = '';
    load();
    function focused() {
      enable(true);
      close.hidden = false;
      const title = frame.contentDocument?.querySelector('h1');
      if (title) {
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
      } else frame.focus({ preventScroll: true });
    }
    if (instant) {
      cancelAnimationFrame(raf);
      raf = 0;
      amount = target = 1;
      update();
      focused();
    } else animate(1, focused);
    return true;
  }
  function dismiss(after) {
    if (!target || document.documentElement.hasAttribute('data-tablet-passage')) return;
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
    liveCamera = null;
    reachable = false;
    trigger.disabled = true;
    surface.hidden = close.hidden = true;
    enable(false);
    delete root.dataset.tabletFocus;
    lens(1, 0, 0);
  }
  trigger.onclick = () => open();
  close.onclick = () => dismiss();
  root.addEventListener('palace:tablet', () => open());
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
    openSelected: () => open(true),
    get zooming() { return Boolean(raf); },
    get focused() {
      return Boolean(target);
    },
    get screen() {
      return surface;
    },
    get ready() {
      return loaded;
    },
    focus() {
      frame?.contentDocument?.querySelector('h1')?.focus({ preventScroll: true });
    },
    get scrollY() {
      return frame?.contentWindow.scrollY || 0;
    },
    scrollTo(y) {
      frame?.contentWindow.scrollTo(0, y);
    },
    placeCamera(cam) {
      position = 0;
      liveCamera = cam;
      surface.hidden = false;
      load();
      update();
    },
    place(t, video, useFilm) {
      liveCamera = null;
      if (t == null || t < 0.075) {
        if (!surface.hidden) reset();
        return;
      }
      position = t;
      film = video;
      filmed = useFilm;
      surface.hidden = false;
      load();
      update();
    }
  };
}
