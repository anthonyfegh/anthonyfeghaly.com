import { saveChoice } from './visit.js';

// The opening belongs to a fresh landing, independently of the outdoor renderer.
export function playOpening(root, paint, motion, desk, prepare, choose) {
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
    paint();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    skip.hidden = true;
    room.hidden = false;
    phase('waking');
    prepare();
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
    prepare(mode);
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
      const progress = Math.min(1, elapsed / 765);
      // Allow the blue pixels to hold in register for one beat.
      const duration = mode === 'catalog' ? 1125 : 935;
      const opening = Math.max(0, Math.min(1, (elapsed - 710) / duration));
      const t = progress * progress * (3 - 2 * progress);
      renderRoom?.lift(mode, t, opening);
      if (!stage.querySelector('canvas')) {
        const area = room.getBoundingClientRect(),
          hit = button.getBoundingClientRect();
        const x = hit.x + hit.width / 2 - area.x;
        const y = hit.y + hit.height * 0.4 - area.y - area.height * 0.017;
        sprite.style.left = x + (area.width / 2 - x) * t + 'px';
        sprite.style.top = y + (area.height / 2 - y) * t - Math.sin(Math.PI * t) * area.height * 0.055 + 'px';
        sprite.style.width = hit.width * 0.39 * (1 + 1.24 * t + 5.2 * opening ** 3) + 'px';
        sprite.style.opacity = 1 - opening;
        sprite.style.filter =
          'drop-shadow(0 0 ' + opening * 50 + 'px ' + (mode === 'immersive' ? '#ff8b38' : '#4baeff') + ')';
        sprite.style.transform =
          'translate(-50%, -50%) rotate(' + (mode === 'immersive' ? 1 : -1) * 195 * t + 'deg)';
      }
      if (opening < 1 && !motion.matches) frame = requestAnimationFrame(advance);
      else {
        phase('choice-out');
        timer = setTimeout(() => choose(mode), motion.matches ? 0 : 115);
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
  // Let the responsive tray image load under the title. Even on a phone
  // that cannot create a WebGL context, both pills will be there on wake.
  room.hidden = false;
  paint(motion.matches ? Infinity : 0);
  skip.hidden = motion.matches;
  if (motion.matches) wake();
  else {
    let start;
    const credit = (now) => {
      start ??= now;
      const elapsed = now - start;
      paint(elapsed);
      if (elapsed < 1720) frame = requestAnimationFrame(credit);
      else blackout();
    };
    frame = requestAnimationFrame(credit);
  }
  // The photographed room is also the first frame while the GPU warms up.
  desk
    .then((scene) => {
      if (!scene || disposed || ['taking', 'choice-out'].includes(root.dataset.phase)) return;
      renderRoom = scene.interrogationRoom(root, stage, controls, motion, events.signal);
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
