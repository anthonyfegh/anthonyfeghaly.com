import { saveChoice } from './visit.js';

// The opening belongs to a fresh landing, independently of the outdoor renderer.
export function playOpening(root, paint, motion, choose) {
  const room = root.querySelector('.choice-room');
  const stage = room.querySelector('.choice-set');
  const skip = root.querySelector('.sequence');
  const title = room.querySelector('h2');
  const controls = [...room.querySelectorAll('[data-pill]')];
  const events = new AbortController();
  const options = { signal: events.signal };
  let frame,
    timer,
    renderRoom,
    disposed = false;
  function phase(value) {
    root.dataset.phase = value;
  }
  function wake() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    skip.hidden = true;
    room.hidden = false;
    phase('waking');
    const ready = () => {
      phase('choice');
      room.inert = false;
      title.focus({ preventScroll: true });
      renderRoom?.start();
    };
    if (motion.matches) ready();
    else timer = setTimeout(ready, 1050);
  }
  function blackout() {
    cancelAnimationFrame(frame);
    skip.hidden = true;
    phase('credit-out');
    timer = setTimeout(wake, 580);
  }
  let pointed = null;
  function highlight(button) {
    if (root.dataset.phase !== 'choice') return;
    const mode = button?.dataset.pill;
    if (mode) room.dataset.litPill = mode;
    else delete room.dataset.litPill;
    renderRoom?.setHighlight(mode);
  }
  for (const button of controls) {
    button.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType === 'touch') return;
        pointed = button;
        highlight(button);
      },
      options
    );
    button.addEventListener(
      'pointerleave',
      () => {
        pointed = null;
        highlight(controls.find((control) => control.matches(':focus-visible')));
      },
      options
    );
    button.addEventListener(
      'focus',
      () => {
        if (button.matches(':focus-visible')) highlight(button);
      },
      options
    );
    button.addEventListener('blur', () => highlight(pointed), options);
  }
  function select(event) {
    if (root.dataset.phase !== 'choice') return;
    const button = event.currentTarget;
    const mode = button.dataset.pill;
    saveChoice(mode);
    highlight(button);
    room.inert = true;
    if (motion.matches) {
      choose(mode);
      return;
    }
    phase('taking');
    const sprite = document.createElement('i');
    sprite.className = 'taken-pill';
    sprite.setAttribute('aria-hidden', 'true');
    room.append(sprite);
    let elapsed = 0,
      previous;
    function advance(now) {
      // Cap long frames so the center pose is painted before the fade starts.
      if (previous !== undefined) elapsed += Math.min(60, now - previous);
      previous = now;
      const progress = Math.min(1, elapsed / 780);
      const t = progress * progress * (3 - 2 * progress);
      renderRoom?.lift(mode, t);
      if (!stage.querySelector('canvas')) {
        const area = room.getBoundingClientRect(),
          hit = button.getBoundingClientRect();
        const x = hit.x + hit.width / 2 - area.x;
        const y = hit.y + hit.height * 0.4 - area.y - area.height * 0.017;
        sprite.style.left = x + (area.width / 2 - x) * t + 'px';
        sprite.style.top = y + (area.height / 2 - y) * t - Math.sin(Math.PI * t) * area.height * 0.055 + 'px';
        sprite.style.width = hit.width * 0.39 * (1 + 0.68 * t) + 'px';
        sprite.style.transform =
          'translate(-50%, -50%) rotate(' + (mode === 'immersive' ? 1 : -1) * 8 * t + 'deg)';
      }
      if (elapsed < 905 && !motion.matches) frame = requestAnimationFrame(advance);
      else {
        phase('choice-out');
        timer = setTimeout(() => choose(mode), motion.matches ? 0 : 410);
      }
    }
    frame = requestAnimationFrame(advance);
  }
  for (const button of controls) button.addEventListener('click', select, options);
  skip.addEventListener('click', wake, options);
  motion.addEventListener(
    'change',
    () => {
      if (motion.matches && ['letters', 'credit-out', 'waking'].includes(root.dataset.phase)) wake();
    },
    options
  );

  phase('letters');
  paint(motion.matches ? 25 : 0);
  skip.hidden = motion.matches;
  if (motion.matches) wake();
  else {
    let start;
    const credit = (now) => {
      start ??= now;
      const elapsed = now - start;
      paint(Math.min(25, Math.floor(elapsed / 49)));
      if (elapsed < 1720) frame = requestAnimationFrame(credit);
      else blackout();
    };
    frame = requestAnimationFrame(credit);
  }
  // The photographed room is also the first frame while the GPU warms up.
  import('./interrogation.js')
    .then(({ interrogationRoom }) => {
      if (disposed || ['taking', 'choice-out'].includes(root.dataset.phase)) return;
      renderRoom = interrogationRoom(root, stage, controls, motion, events.signal);
      if (root.dataset.phase === 'choice') {
        renderRoom?.setHighlight(room.dataset.litPill);
        renderRoom?.start();
      }
    })
    .catch((error) => console.warn('Using the still interrogation room.', error));
  return {
    dispose() {
      disposed = true;
      events.abort();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      renderRoom?.dispose();
      room.querySelector('.taken-pill')?.remove();
      room.inert = true;
      room.hidden = true;
      skip.hidden = true;
    }
  };
}
