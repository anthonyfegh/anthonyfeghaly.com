import { phoneAngles, shortest } from './walk-motion.js';

// Motion is opt-in. Integrate changes from the current view, never jump to
// magnetic north. A swipe can reframe the picture while the phone is held still.
export function phoneLook(button, { enabled, notice, redraw, turn }) {
  const sensor = window.DeviceOrientationEvent;
  button.hidden = !sensor || !window.isSecureContext;
  let listening = false,
    requested = false,
    generation = 0,
    timer;
  let previous = null,
    last = 0,
    dx = 0,
    dy = 0,
    ready = false,
    following = false;
  function rebase() {
    previous = null;
    following = false;
    dx = dy = 0;
  }
  function stop(message) {
    ++generation;
    clearTimeout(timer);
    requested = listening = ready = false;
    window.removeEventListener('deviceorientation', sample);
    rebase();
    button.removeAttribute('aria-busy');
    button.setAttribute('aria-pressed', 'false');
    if (message) notice(message);
  }
  function sample(event) {
    const next = phoneAngles(event);
    if (!enabled() || !next) return rebase();
    if (!ready) {
      ready = true;
      button.removeAttribute('aria-busy');
      button.setAttribute('aria-pressed', 'true');
      clearTimeout(timer);
      notice('Turn your phone to look around');
    }
    const now = performance.now();
    if (previous && now - last < 300) {
      const yaw = shortest(next.yaw - previous.yaw);
      const pitch = next.pitch - previous.pitch;
      // Discard a compass recalibration or OS orientation discontinuity.
      if (Math.abs(yaw) < 0.75 && Math.abs(pitch) < 0.75) {
        dx += yaw;
        dy += pitch;
        if (Math.hypot(dx, dy) > 0.0015) redraw();
      }
    }
    previous = next;
    last = now;
  }
  async function toggle() {
    if (requested || listening) return stop('Swipe to look around');
    const id = ++generation;
    requested = true;
    button.setAttribute('aria-busy', 'true');
    try {
      if (sensor.requestPermission) {
        const answer = await sensor.requestPermission();
        if (id !== generation) return;
        if (answer !== 'granted') return stop('Motion is off. Swipe to look.');
      }
      if (id !== generation || !enabled()) return stop();
      listening = true;
      notice('Hold your phone upright');
      window.addEventListener('deviceorientation', sample);
      timer = setTimeout(() => stop('No motion detected. Swipe to look.'), 4000);
    } catch {
      if (id === generation) stop('Motion unavailable. Swipe to look.');
    }
  }
  button.addEventListener('click', () => {
    if (enabled()) toggle();
  });
  window.addEventListener('orientationchange', rebase);
  return {
    rebase,
    stop,
    get moving() {
      return Math.hypot(dx, dy) > 0.0015;
    },
    update(dt, autoTurning) {
      // Ignore hand tremor when following a walk. A deliberate turn can
      // still take the camera immediately, without cancelling the walk.
      if (following && !autoTurning) dx = dy = 0;
      following = autoTurning;
      if (!this.moving || (autoTurning && Math.hypot(dx, dy) < 0.061)) return;
      following = false;
      const weight = 1 - Math.exp(-dt / 0.041);
      turn(dx * weight, dy * weight);
      dx *= 1 - weight;
      dy *= 1 - weight;
    }
  };
}
