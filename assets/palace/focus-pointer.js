import { focusProgress } from './item-focus.js';

// A scene-only pointer. The mapping is continuous all the way back to the
// native pointer at the edges, so controls outside the canvas work normally.
export function focusPointer(surface, canvas, redraw) {
  const dot = document.createElement('span');
  dot.className = 'scene-pointer';
  dot.setAttribute('aria-hidden', 'true');
  let mapping, physical, blend = 1;
  function edgeWeight(value, origin, low, high) {
    if (value === origin) return 1;
    const edge = value < origin ? low : high;
    return edge === origin ? 0 : (value - edge) / (origin - edge);
  }
  function position(event) {
    const x = event.clientX, y = event.clientY;
    if (!mapping) return { x, y };
    const { bounds, origin, from, to } = mapping;
    // Interpolate between the displaced origin and the four fixed edges.
    const weight = Math.max(0, Math.min(
      edgeWeight(x, origin.x, bounds.left, bounds.right),
      edgeWeight(y, origin.y, bounds.top, bounds.bottom)));
    return {
      x: x + weight * (from.x + blend * (to.x - from.x)),
      y: y + weight * (from.y + blend * (to.y - from.y))
    };
  }
  function paint() {
    const { x, y } = position(physical);
    dot.style.left = x + 'px';
    dot.style.top = y + 'px';
  }
  function recenter(event, start, reducedMotion, restoreView) {
    const bounds = canvas.getBoundingClientRect();
    const origin = { x:event.clientX, y:event.clientY }, previous = position(event);
    mapping = { bounds, origin, start, reducedMotion, restoreView,
      from: { x:previous.x - origin.x, y:previous.y - origin.y },
      to: { x:bounds.left + bounds.width / 2 - origin.x, y:bounds.top + bounds.height / 2 - origin.y }
    };
    physical = event;
    blend = reducedMotion ? 1 : 0;
    surface.dataset.focusPointer = '';
    document.body.append(dot);
    paint();
    redraw();
  }
  function update(time) {
    if (!mapping || blend === 1) return;
    blend = focusProgress(time, mapping.start, mapping.reducedMotion);
    if (blend === 1 && outsideFocusBand()) return leaveFocus();
    paint();
    if (blend < 1) redraw();
  }
  function input(event) {
    if (!mapping || event.pointerType !== 'mouse') return;
    if (blend < 1 && (event.buttons || event.type === 'pointerdown')) {
      // An early click picks the position the visitor currently sees.
      const { from, to } = mapping;
      to.x = from.x + blend * (to.x - from.x);
      to.y = from.y + blend * (to.y - from.y);
      blend = 1;
    }
    physical = { clientX:event.clientX, clientY:event.clientY };
    if (event.type === 'pointermove' && !event.buttons && blend === 1 && outsideFocusBand()) {
      leaveFocus();
      // This move dismissed the focus. Start ordinary mouse-look on the next one.
      event.stopImmediatePropagation();
      return;
    }
    paint();
  }
  function outsideFocusBand() {
    const { bounds } = mapping;
    const across = (position(physical).x - bounds.left) / bounds.width;
    return across <= .2 || across >= .8;
  }
  function leaveFocus() {
    const restoreView = mapping?.restoreView;
    reset();
    restoreView?.();
  }
  function reset() {
    if (!mapping) return;
    mapping = physical = null;
    delete surface.dataset.focusPointer;
    dot.remove();
  }
  surface.addEventListener('pointermove', input, true);
  surface.addEventListener('pointerdown', input, true);
  window.addEventListener('resize', reset);
  window.addEventListener('scroll', reset, { capture:true, passive:true });
  window.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Tab') leaveFocus(); }, true);
  return { position, recenter, update, reset, leaveFocus, get active() { return Boolean(mapping); } };
}
