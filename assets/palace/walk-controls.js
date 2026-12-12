import { dragScale, thumbVector, walkMotor } from './walk-motion.js';
import { phoneLook } from './phone-look.js';

const movement = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown'];
const turning = ['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'];
const editing = 'dialog, a, input, select, textarea, [contenteditable], iframe';

export function walkControls({
  root,
  track,
  ui,
  enabled,
  calm,
  redraw,
  ownsDrag,
  onLook,
  onDrive,
  onStop,
  onLevel,
  onReverse,
  onPlace,
  onRest
}) {
  const keys = new Set(),
    taps = new Map(),
    motor = walkMotor();
  const stick = ui.stick,
    cap = stick.querySelector('.stick-cap'),
    arm = stick.querySelector('.stick-arm');
  const gyro = phoneLook(ui.gyro, { enabled, notice: ui.notice, redraw, turn: onLook });
  const coarse = matchMedia('(pointer:coarse)');
  function touchMode(on) {
    if (!on && root.hasAttribute('data-touch-walk')) {
      gyro.stop();
      ui.notice('');
    }
    ui.touchMode(on);
  }
  touchMode(coarse.matches);
  coarse.addEventListener('change', () => touchMode(coarse.matches));
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') touchMode(true);
    else if (e.pointerType === 'mouse' && !coarse.matches) touchMode(false);
  });
  const sensitivity = root.querySelector('.look-speed');
  let drag,
    thumb,
    blockedClick = false,
    didMove = false,
    heldShift = false;
  const key = (code) => keys.has(code) || taps.has(code);
  const walking = () => thumb || movement.some(key);
  const turningNow = () => turning.some(key);
  const used = () => {
    if (!root.hasAttribute('data-walk-used')) root.dataset.walkUsed = '';
    redraw();
  };
  function velocity(dt) {
    const x = Number(key('KeyD')) - Number(key('KeyA'));
    const y = Number(key('KeyW') || key('ArrowUp')) - Number(key('KeyS') || key('ArrowDown'));
    const turn = Number(key('ArrowRight')) - Number(key('ArrowLeft'));
    const lift = Number(key('PageUp')) - Number(key('PageDown'));
    for (const [code, left] of taps) {
      if (left <= dt) taps.delete(code);
      else taps.set(code, left - dt);
    }
    return motor.advance(dt, {
      x: thumb?.right ?? x,
      y: thumb?.forward ?? y,
      turn,
      lift,
      running: heldShift,
      thumb: !!thumb
    });
  }
  function releaseStick() {
    if (!thumb) return;
    const id = thumb.id;
    thumb = null;
    stick.removeAttribute('data-steering');
    cap.style.transform = '';
    if (stick.hasPointerCapture(id)) stick.releasePointerCapture(id);
    redraw();
  }
  function finishDrag(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const last = drag;
    drag = null;
    if (last.moved) {
      // Only a deliberate, fast finger flick carries on after lift. Mouse
      // releases, slow swipes and a short pause at the end stop exactly.
      if (last.touch && e.type === 'pointerup' && e.timeStamp - last.time < 55 && !calm.matches)
        motor.flick(last.rate);
      onRest();
      redraw();
    }
    delete root.dataset.looking;
  }
  function clear() {
    keys.clear();
    taps.clear();
    heldShift = false;
    releaseStick();
    const id = drag?.id;
    drag = null;
    if (id != null && track.hasPointerCapture(id)) track.releasePointerCapture(id);
    delete root.dataset.looking;
    motor.stopFeet();
    motor.stopTurn();
    gyro.rebase();
    didMove = false;
  }
  window.addEventListener('resize', () => {
    if (thumb || drag) {
      clear();
      onRest();
      redraw();
    }
  });
  function steer(e) {
    if (thumb?.id !== e.pointerId) return;
    e.stopPropagation();
    const dx = e.clientX - thumb.x,
      dy = e.clientY - thumb.y,
      distance = Math.hypot(dx, dy);
    const k = Math.min(1, thumb.radius / (distance || 1));
    if (distance > thumb.radius * 0.48 || drag) thumb.center = false;
    // Landing anywhere on the centre cap is a tap until the thumb
    // starts to move. A light tap levels the horizon without a new HUD.
    if (Math.hypot(dx - thumb.startX, dy - thumb.startY) > 5) thumb.center = false;
    if (!thumb.center) Object.assign(thumb, thumbVector(dx, dy, thumb.radius));
    cap.style.transform = 'translate3d(' + dx * k + 'px,' + dy * k + 'px,0)';
    arm.style.transform = 'rotate(' + Math.atan2(dx, -dy) + 'rad)';
    stick.toggleAttribute('data-steering', !thumb.center && distance > thumb.radius * 0.105);
    redraw();
  }
  stick.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (thumb || e.button !== 0 || !enabled()) return;
    e.preventDefault();
    const box = stick.getBoundingClientRect();
    const x = box.left + box.width / 2,
      y = box.top + box.height / 2;
    thumb = {
      id: e.pointerId,
      x,
      y,
      radius: box.width * 0.31,
      center: !drag,
      startX: e.clientX - x,
      startY: e.clientY - y,
      start: e.timeStamp,
      right: 0,
      forward: 0
    };
    stick.setPointerCapture(e.pointerId);
    onDrive();
    steer(e);
    used();
  });
  stick.addEventListener('pointermove', steer);
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    stick.addEventListener(name, (e) => {
      e.stopPropagation();
      if (e.pointerId !== thumb?.id) return;
      const level = thumb.center && e.type === 'pointerup' && e.timeStamp - thumb.start < 330;
      releaseStick();
      if (level && enabled()) {
        motor.stopTurn();
        onLevel();
      }
    });
  stick.addEventListener('click', (e) => e.stopPropagation());
  ui.reverse.onclick = () => {
    if (!enabled()) return;
    onReverse();
    used();
    track.focus({ preventScroll: true });
  };
  ui.stop.onclick = () => {
    if (!enabled()) return;
    onStop();
    track.focus({ preventScroll: true });
  };

  track.addEventListener('pointerdown', (e) => {
    if (drag || e.button !== 0 || (!e.isPrimary && !thumb) || !enabled()) return;
    if (thumb) thumb.center = false;
    blockedClick = !e.isPrimary || !!thumb;
    const touch = e.pointerType === 'touch';
    motor.stopTurn();
    gyro.rebase();
    drag = {
      id: e.pointerId,
      touch,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      rate: 0,
      time: e.timeStamp,
      scale: dragScale(track.clientWidth, touch, Number(sensitivity?.value || 1))
    };
  });
  track.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId || !(e.buttons & 1) || !enabled()) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < (drag.touch ? 7 : 4)) return;
    blockedClick = true;
    if (ownsDrag(e.pointerId)) return;
    if (!drag.moved) {
      track.setPointerCapture(e.pointerId);
      root.dataset.looking = '';
      drag.moved = true;
    }
    const turn = -dx * drag.scale.x;
    const dt = Math.max(0.004, (e.timeStamp - drag.time) * 0.001);
    const rate = turn / dt;
    drag.rate = drag.rate * rate < 0 || dt > 0.08 ? rate : drag.rate * 0.38 + rate * 0.62;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.time = e.timeStamp;
    onLook(turn, dy * drag.scale.y);
    used();
  });
  window.addEventListener('pointerup', finishDrag);
  track.addEventListener('pointercancel', finishDrag);
  track.addEventListener('lostpointercapture', finishDrag);
  // A drag can still produce a trusted click. Only eat that track click.
  // Map, sound and the next tap must keep working, including after a pinch.
  root.addEventListener(
    'click',
    (e) => {
      if (blockedClick && e.detail && track.contains(e.target)) {
        blockedClick = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true
  );
  track.addEventListener('click', (e) => {
    if (e.defaultPrevented || !e.detail || e.button !== 0 || !enabled() || thumb) return;
    onPlace(e.clientX, e.clientY);
  });
  let wheelTime = -Infinity,
    horizontal = false;
  track.addEventListener(
    'wheel',
    (e) => {
      if (!enabled() || e.ctrlKey || e.metaKey || e.altKey || (!e.deltaX && !e.deltaY)) return;
      e.preventDefault();
      const x = Math.abs(e.deltaX),
        y = Math.abs(e.deltaY);
      // Keep a trackpad gesture on one axis even when its tail drifts.
      if (e.timeStamp - wheelTime > 130 || (Math.max(x, y) > 12 && (horizontal ? y > 3 * x : x > 3 * y)))
        horizontal = x > y;
      wheelTime = e.timeStamp;
      const units = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? track.clientHeight : 1;
      if (horizontal) {
        motor.panBy(e.deltaX * units * 0.0034 * Number(sensitivity?.value || 1));
      } else {
        onDrive();
        motor.roll(e.deltaY * units);
      }
      used();
    },
    { passive: false }
  );

  window.addEventListener(
    'keydown',
    (e) => {
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        !enabled() ||
        e.target.closest?.(editing)
      )
        return;
      if (e.code === 'Escape') {
        if (!onStop()) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        return;
      }
      heldShift = e.shiftKey;
      if (e.code === 'KeyR') {
        if (!e.repeat) {
          onReverse();
          used();
        }
        e.preventDefault();
        return;
      }
      if (e.code === 'Space' && !e.target.closest?.('button,summary')) {
        if (!e.repeat) {
          motor.stopTurn();
          onLevel();
        }
        e.preventDefault();
        return;
      }
      if (!movement.includes(e.code) && !turning.includes(e.code)) return;
      e.preventDefault();
      if (e.repeat || keys.has(e.code)) return;
      keys.add(e.code);
      // A quick key tap should move a predictable amount, even if press and
      // release both occur between frames.
      taps.set(e.code, e.code === 'ArrowUp' || e.code === 'ArrowDown' ? 0.18 : 0.079);
      if (movement.includes(e.code)) onDrive();
      else onLook(0, 0);
      used();
    },
    true
  );
  window.addEventListener('keyup', (e) => {
    heldShift = e.shiftKey;
    if (keys.delete(e.code)) redraw();
  });
  return {
    clear,
    suspend() {
      clear();
      gyro.stop();
      ui.notice('');
    },
    get stepping() {
      return Boolean(walking() || motor.stepping);
    },
    get turning() {
      return Boolean(drag?.moved || turningNow() || motor.turning || gyro.moving);
    },
    update(dt, autoTurning) {
      if (!enabled()) {
        clear();
        return;
      }
      if (drag) gyro.rebase();
      else gyro.update(dt, autoTurning);
      const step = velocity(dt);
      if (step.yaw || step.pitch) onLook(step.yaw, step.pitch);
      if (step.right || step.forward || step.yaw || step.pitch) didMove = true;
      else if (didMove) {
        didMove = false;
        onRest();
      }
      return step;
    }
  };
}
