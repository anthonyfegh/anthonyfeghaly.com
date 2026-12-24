// One pair of hands for everybody: keys, a thumb, a mouse or a gamepad. All of
// them end up as a direction and a dash.
const keys = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0]
};
const typing = (target) => target?.closest?.('input,textarea,select,[contenteditable]');

export function controls(field, { heroAt, press, pad }) {
  const held = new Set(),
    used = new Set(),
    stick = document.createElement('div');
  stick.className = 'stick';
  stick.innerHTML = '<i></i>';
  stick.hidden = true;
  field.append(stick);
  const knob = stick.firstChild;
  let on = false,
    dash = false,
    thumb = null,
    mouse = null,
    way = null,
    padWas = [],
    last = matchMedia('(pointer:coarse)').matches ? 'touch' : 'keys';
  const listeners = [];
  const listen = (target, type, act, options) => {
    target.addEventListener(type, act, options);
    listeners.push(() => target.removeEventListener(type, act, options));
  };

  listen(window, 'keydown', (event) => {
    if (!on || event.metaKey || event.ctrlKey || event.altKey || typing(event.target)) return;
    if (keys[event.code]) {
      held.add(event.code);
      last = 'keys';
    }
    // The page mustn't scroll, and whatever the game used is used up.
    if (!press(event) && !keys[event.code]) return;
    event.preventDefault();
    event.stopPropagation();
    used.add(event.code);
  }, true);
  listen(window, 'keyup', (event) => {
    held.delete(event.code);
    // Letting go of the space bar would click whatever has the focus by now.
    if (used.delete(event.code)) event.preventDefault();
  }, true);
  listen(window, 'blur', () => held.clear());

  function moveThumb(event) {
    const far = 46,
      dx = event.clientX - thumb.x,
      dy = event.clientY - thumb.y,
      l = Math.hypot(dx, dy);
    // The stick comes along when the thumb wanders off.
    if (l > far * 1.5) {
      thumb.x += (dx / l) * (l - far * 1.5);
      thumb.y += (dy / l) * (l - far * 1.5);
      stick.style.transform = `translate(${thumb.x}px,${thumb.y}px)`;
    }
    const k = l < 9 ? 0 : Math.min(1, l / far) / l;
    way = { x: dx * k, z: dy * k };
    knob.style.transform = `translate(${way.x * far}px,${way.z * far}px)`;
  }
  listen(field, 'pointerdown', (event) => {
    if (!on) return;
    event.preventDefault();
    if (event.pointerType === 'mouse') {
      last = 'mouse';
      if (event.button === 2) dash = true;
      else if (event.button === 0) mouse = { id: event.pointerId, x: event.clientX, y: event.clientY };
    } else {
      last = 'touch';
      // The first finger walks and a second one dashes.
      if (thumb) {
        dash = true;
        return;
      }
      const box = field.getBoundingClientRect();
      thumb = { id: event.pointerId, x: event.clientX, y: event.clientY, left: box.left, top: box.top };
      way = { x: 0, z: 0 };
      stick.hidden = false;
      stick.style.transform = `translate(${thumb.x}px,${thumb.y}px)`;
      knob.style.transform = '';
    }
    try {
      field.setPointerCapture(event.pointerId);
    } catch {}
  });
  listen(field, 'pointermove', (event) => {
    if (thumb?.id === event.pointerId) moveThumb(event);
    else if (mouse?.id === event.pointerId) Object.assign(mouse, { x: event.clientX, y: event.clientY });
  });
  const lift = (event) => {
    if (thumb?.id === event.pointerId) {
      thumb = way = null;
      stick.hidden = true;
    } else if (mouse?.id === event.pointerId) mouse = null;
  };
  listen(field, 'pointerup', lift);
  listen(field, 'pointercancel', lift);
  listen(field, 'contextmenu', (event) => event.preventDefault());

  // Buttons on a gamepad, told once each time they go down.
  function gamepad() {
    const pads = navigator.getGamepads?.() || [];
    let found = null;
    for (const one of pads) if (one?.connected && one.mapping === 'standard') found ||= one;
    if (!found) return null;
    const down = found.buttons.map((button) => button.pressed);
    down.forEach((is, i) => {
      if (!is || padWas[i]) return;
      last = 'pad';
      if (!pad(i) && (i === 0 || i === 7 || i === 5)) dash = true;
    });
    padWas = down;
    let [x = 0, z = 0] = found.axes;
    if (Math.hypot(x, z) < 0.22) x = z = 0;
    if (down[14]) x = -1;
    if (down[15]) x = 1;
    if (down[12]) z = -1;
    if (down[13]) z = 1;
    if (x || z) last = 'pad';
    return { x, z };
  }

  return {
    get last() {
      return last;
    },
    set on(value) {
      on = value;
      if (value) return;
      held.clear();
      thumb = mouse = way = null;
      stick.hidden = true;
    },
    dash() {
      dash = true;
    },
    // Called even when nobody is walking, so a gamepad can work the menus.
    poll: gamepad,
    read() {
      const padWay = gamepad();
      let x = 0,
        z = 0;
      for (const code of held) {
        x += keys[code][0];
        z += keys[code][1];
      }
      if (!x && !z && way) ({ x, z } = way);
      if (!x && !z && mouse) {
        const hero = heroAt(),
          dx = mouse.x - hero.x,
          dy = mouse.y - hero.y,
          l = Math.hypot(dx, dy);
        if (l > 16) {
          const k = Math.min(1, l / 70) / l;
          x = dx * k;
          z = dy * k;
        }
      }
      if (!x && !z && padWay) ({ x, z } = padWay);
      const input = { x, z, dash };
      dash = false;
      return input;
    },
    stop() {
      for (const off of listeners) off();
      stick.remove();
    }
  };
}
