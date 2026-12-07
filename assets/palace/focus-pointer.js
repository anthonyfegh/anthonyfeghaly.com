import { focusProgress } from './item-focus.js';

// Centering adds a screen-space offset. Further mouse travel keeps its usual scale.
export function focusPointer(surface, canvas, redraw) {
  const dot = document.createElement('span');
  dot.className = 'scene-pointer';
  dot.setAttribute('aria-hidden', 'true');
  let mapping, physical, blend = 1;
  function position(event) {
    const x = event.clientX, y = event.clientY;
    if (!mapping) return { x, y };
    const { bounds, from, to } = mapping;
    return {
      x: Math.max(bounds.left, Math.min(bounds.right - 1, x + from.x + blend * (to.x - from.x))),
      y: Math.max(bounds.top, Math.min(bounds.bottom - 1, y + from.y + blend * (to.y - from.y)))
    };
  }
  function paint() {
    const { x, y } = position(physical);
    dot.style.left = x + 'px';
    dot.style.top = y + 'px';
  }
  function recenter(event, start, reducedMotion) {
    const bounds = canvas.getBoundingClientRect();
    const origin = { x:event.clientX, y:event.clientY }, previous = position(event);
    mapping = { bounds, start, reducedMotion,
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
    paint();
    if (blend < 1) redraw();
  }
  function input(event) {
    if (!mapping || event.pointerType !== 'mouse') return;
    if (event.type === 'pointermove' && event.clientX === physical.clientX && event.clientY === physical.clientY) return;
    // Take over at the visible position and discard travel past the canvas edge.
    // Reversing direction then moves the arrow immediately.
    const spot = position(event);
    mapping.to.x = spot.x - event.clientX;
    mapping.to.y = spot.y - event.clientY;
    blend = 1;
    physical = { clientX:event.clientX, clientY:event.clientY };
    paint();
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
  window.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Tab') reset(); }, true);
  return { position, recenter, update, reset };
}
