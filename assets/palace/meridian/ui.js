// Small helpers for everything on screen.
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [name, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (name.startsWith('on')) el.addEventListener(name.slice(2), v);
    else if (name === 'style') el.style.cssText = v;
    else if (name in el && typeof v === 'boolean') el[name] = v;
    else el.setAttribute(name, v === true ? '' : v);
  }
  el.append(...kids.flat(3).filter((k) => k != null && k !== false && k !== ''));
  return el;
}
export const svg = (inside, box = '0 0 24 24', name = 'm-line') => {
  const t = document.createElement('template');
  t.innerHTML = `<svg class="${name}" viewBox="${box}" aria-hidden="true">${inside}</svg>`;
  return t.content.firstChild;
};
export const glyphs = {
  menu: '<path d="M4 8h16M4 16h16"/>',
  loud: '<path d="M4 10v4h3.5l4.5 4V6l-4.5 4zM16 9.2a4.2 4.2 0 0 1 0 5.6M18.6 6.6a7.8 7.8 0 0 1 0 10.8"/>',
  quiet: '<path d="M4 10v4h3.5l4.5 4V6l-4.5 4zM16.5 10l4 4m0-4-4 4"/>',
  back: '<path d="M9 6 4.5 10.5 9 15M4.5 10.5H15a4.5 4.5 0 0 1 0 9h-3.5"/>',
  shut: '<path d="m6 6 12 12M18 6 6 18"/>',
  left: '<path d="M14.500 5.500 8 12l6.500 6.500"/>',
  tale: '<path d="M12 7.5V12l3 2M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 4.5v3h3"/>',
  lamp: '<path d="M9 7.500h6M12 7.500V5a2 2 0 1 1 1.500 1.900M8.200 10h7.600l1.200 8.500H7zM6 21h12"/><path class="m-flame" d="M12 11.800c1.900 1.700 2.100 3 2.100 3.700a2.100 2.100 0 0 1-4.200 0c0-.7.4-2 2.100-3.700z"/>',
  moon: '<path d="M14.6 3.4A9 9 0 1 0 20.7 15 7.6 7.6 0 0 1 14.6 3.4z"/>',
  ask: '<path d="M8.6 9.2a3.5 3.5 0 1 1 5.2 3.1c-1.1.6-1.8 1.2-1.8 2.5M12 18.3v.1"/>',
  idea: '<path d="M9.5 17.5h5M10.5 20.5h3M8.6 14.5a5.5 5.5 0 1 1 6.8 0c-.6.5-.9 1.1-.9 1.8h-5c0-.7-.3-1.3-.9-1.8z"/>'
};
// On a slow connection, a picture comes in softly. One that's on time is simply there.
export function softly(im) {
  const late = setTimeout(() => im.naturalWidth || (im.dataset.late = ''), 150);
  im.addEventListener('load', () => {
    clearTimeout(late);
    delete im.dataset.late;
  });
  return im;
}
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const finger = (e) => e.pointerType === 'touch';
// Whether something is pointing at a card, and that takes a move. A browser also sends one
// when a card comes to lie under a mouse that stays where it is, or right after the tap of
// a finger.
export function follow() {
  let spot = [-9, -9],
    moved = false;
  return {
    see({ clientX: x, clientY: y }) {
      moved = Math.hypot(x - spot[0], y - spot[1]) > 1.5;
      if (moved) spot = [x, y];
    },
    pointing: (e) => !finger(e) && !e.buttons && moved
  };
}
export const { see, pointing } = follow();
if (globalThis.addEventListener) for (const n of ['pointermove', 'pointerdown', 'pointerup']) addEventListener(n, see, true);
// A click that comes from a key. In Chrome, that of a finger on your hand counts no presses
// either, but it says that it's a finger.
export const keyed = (e) => !e.detail && !e.pointerType;
// Rest the mouse on something, press it, or go there with the keyboard, and `go(true)`
// follows. Once that's over, it's `go(false)`. A finger does nothing here.
export function rest(el, go, ms = 180) {
  let on = false,
    soon = 0;
  const turn = (next) => {
    clearTimeout(soon);
    soon = 0;
    if (on !== next) go((on = next));
  };
  el.addEventListener('pointermove', (e) => {
    if (pointing(e) && !on && !soon) soon = setTimeout(() => turn(true), ms);
  });
  el.addEventListener('pointerdown', (e) => e.pointerType === 'mouse' && turn(true));
  el.addEventListener('pointerleave', () => turn(false));
  el.addEventListener('focus', () => el.matches(':focus-visible') && turn(true));
  el.addEventListener('blur', () => turn(false));
}
