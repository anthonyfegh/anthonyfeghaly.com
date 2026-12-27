import * as T from './vendor/three.module.min.js';
import { floorRoute, floorHeight, onFloor, freeStep } from './walk-floor.js';
import { walkPicker } from './walk-picker.js';
import { walkUI } from './walk-ui.js';
import { walkControls } from './walk-controls.js';
import { cornerSpeeds, limitTilt, shortest } from './walk-motion.js';
import { turnToItem } from './item-focus.js';
import { ahead, wayfinder } from './wayfinder.js';
import { walkTrail } from './walk-trail.js';

export function clickWalk({
  root,
  camera,
  canvas,
  scene,
  room,
  enabled,
  changed,
  pushed,
  someone,
  greet,
  save,
  redraw,
  calm,
  ownsDrag
}) {
  const track = root.querySelector('.walk-track'),
    eye = new T.Vector3(),
    forward = new T.Vector3();
  const pick = walkPicker(camera, canvas, scene, room);
  const ui = walkUI(root);
  const trail = walkTrail(scene(), room, camera, calm),
    up = new T.Vector3(0, 1, 0);
  const guide = wayfinder(scene()),
    target = new T.Vector3();
  let corners,
    braking,
    guided = false,
    initialTurn = 0;
  let yaw = 0,
    pitch = 0,
    route = [],
    speed = 0,
    last = null,
    stride = 0;
  let age = 0,
    gait = 0,
    lookTimer = 0,
    stepped = false,
    pace = 0;
  let cameraTurn = null,
    followRoute = false,
    arrival = null;
  // Don't raycast the scenery on every mousemove. Wait until the cursor
  // rests, and drop the preview the instant either the eye or pointer moves.
  let previewTimer = 0;
  function clearPreview() {
    clearTimeout(previewTimer);
    previewTimer = 0;
    if (track.hasAttribute('data-approach')) track.removeAttribute('data-approach');
    if (trail.preview) {
      trail.hide();
      redraw();
    }
  }
  track.addEventListener('pointermove', ({ buttons, pointerType, clientX, clientY }) => {
    clearPreview();
    if (
      buttons ||
      pointerType !== 'mouse' ||
      !enabled() ||
      route.length ||
      cameraTurn ||
      control.stepping ||
      control.turning
    )
      return;
    previewTimer = setTimeout(() => {
      if (!enabled() || route.length || cameraTurn || control.stepping || control.turning) return;
      if (someone(clientX, clientY)) {
        track.dataset.approach = 'person';
        return;
      }
      const hit = pick(clientX, clientY, eye);
      if (hit?.near || hit?.visit) track.dataset.approach = '';
      if (!hit?.point && !hit?.visit) return;
      const point = hit.point || foot(hit.visit);
      if (Math.hypot(point.x - eye.x, point.z - eye.z) < 0.45) return;
      const path = floorRoute(room(), eye, point, !!hit.visit);
      if (path) {
        trail.show(eye, path, point, hit.normal || up, true);
        redraw();
      }
    }, 85);
  });
  for (const event of ['pointerleave', 'pointerdown', 'contextmenu'])
    track.addEventListener(event, clearPreview);
  window.addEventListener('resize', clearPreview);
  const control = walkControls({
    root,
    track,
    ui,
    enabled,
    calm,
    redraw,
    ownsDrag,
    onLook(dx, dy) {
      clearLook();
      yaw += dx;
      pitch = limitTilt(pitch + dy);
      saveAfterLook();
      redraw();
    },
    onDrive() {
      if (route.length || trail.moving) halt();
      clearLook();
    },
    onStop() {
      if (!route.length && !trail.preview && !cameraTurn && !control.stepping && !control.turning)
        return false;
      cancel();
      save();
      redraw();
      return true;
    },
    onLevel() {
      clearLook();
      turnBy(0, 0, performance.now());
      redraw();
    },
    onReverse() {
      cancel();
      turnBy(Math.PI, 0, performance.now());
    },
    onPlace(x, y) {
      if (someone(x, y)) return greet();
      const hit = pick(x, y, eye);
      if (hit?.visit) travel(hit.visit);
      else if (hit?.point) walkTo(hit);
    },
    onRest: saveAfterLook
  });
  function focusOn(point, start) {
    clearLook();
    cameraTurn = turnToItem(point, yaw, pitch, calm.matches, start);
    redraw();
  }
  function clearLook(keepFollowing = false) {
    clearPreview();
    cameraTurn = null;
    if (!keepFollowing) arrival = null;
    followRoute = keepFollowing;
    clearTimeout(lookTimer);
    lookTimer = 0;
  }
  function saveAfterLook() {
    clearTimeout(lookTimer);
    lookTimer = setTimeout(() => {
      lookTimer = 0;
      save();
    }, 180);
  }
  function setPose(pose, saved) {
    cancel();
    eye.copy(pose.eye);
    const dir = forward.subVectors(pose.at, eye).normalize();
    yaw = Math.atan2(dir.x, -dir.z);
    pitch = Math.asin(dir.y);
    if (
      saved?.room === room() &&
      [saved.x, saved.z, saved.yaw, saved.pitch].every(Number.isFinite) &&
      onFloor(room(), saved.x, saved.z)
    ) {
      eye.set(saved.x, 1.62 + floorHeight(room(), saved.x, saved.z), saved.z);
      yaw = saved.yaw;
      pitch = saved.pitch;
    }
    pitch = limitTilt(pitch);
    eye.y = floorHeight(room(), eye.x, eye.z) + 1.62;
  }
  function halt() {
    guided = false;
    guide.hide();
    route = [];
    speed = gait = pace = 0;
    stepped = false;
    trail.hide();
    ui.journey();
  }
  function cancel() {
    clearLook();
    control.clear();
    halt();
    last = null;
  }
  // A tiny adjustment after a walk and a half-turn at a dead end share
  // the same interruptible easing. A longer turn gets more time.
  function turnBy(angle, toPitch, start, reached) {
    const fromYaw = yaw,
      fromPitch = pitch;
    const duration = Math.max(300, Math.abs(angle) * 420, Math.abs(toPitch - pitch) * 500);
    cameraTurn = (_, time) => {
      const t = calm.matches ? 1 : T.MathUtils.smoothstep(time - start, 0, duration);
      return {
        yaw: fromYaw + angle * t,
        pitch: T.MathUtils.lerp(fromPitch, toPitch, t),
        done: t === 1,
        reached
      };
    };
  }
  function walkTo({ point, normal }, title) {
    const path = floorRoute(room(), eye, point, Boolean(title));
    if (!path || Math.hypot(point.x - eye.x, point.z - eye.z) < 0.12) return false;
    if (route.length) {
      // Carry momentum on a small correction. Ease in again after a reversal.
      const current = new T.Vector2(route[0].x - eye.x, route[0].z - eye.z).normalize();
      const next = new T.Vector2(path[0].x - eye.x, path[0].z - eye.z).normalize();
      speed *= Math.max(0, current.dot(next));
    }
    guide.hide();
    guided = false;
    control.clear();
    route = path;
    braking = title ? 8.6 : 6.8;
    corners = cornerSpeeds(eye, route, braking);
    age = 0;
    clearLook();
    followRoute = true;
    ui.journey(trail.show(eye, path, point, normal), title);
    root.dataset.walkUsed = '';
    redraw();
    return true;
  }
  function steer(remaining, dt) {
    ahead(eye, route, guided ? 4.65 : 2.45, target);
    // Ease into the framing before the last bend so a chosen exhibit
    // stays in sight as we walk across the front of it.
    const final = arrival ? 1 - T.MathUtils.smootherstep(remaining, 0.75, 7.8) : 0;
    const course = Math.atan2(target.x - eye.x, eye.z - target.z);
    const bearing = arrival ? course + shortest(arrival.yaw - course) * final : course;
    const error = shortest(bearing - yaw);
    const response = calm.matches ? 1 : 1 - Math.exp(-dt * 6.9);
    const turnLimit = calm.matches
      ? Math.PI
      : dt * (guided ? 2.55 : 3.2) * T.MathUtils.smoothstep(age + 0.1, 0, 0.32);
    yaw += T.MathUtils.clamp(error * response, -turnLimit, turnLimit);
    const tilt = ((arrival?.pitch || 0) * final - pitch) * response;
    pitch += T.MathUtils.clamp(tilt, -turnLimit * 0.68, turnLimit * 0.68);
  }
  function remainingDistance() {
    let distance = 0,
      prev = eye;
    for (const p of route) {
      distance += Math.hypot(p.x - prev.x, p.z - prev.z);
      prev = p;
    }
    return distance;
  }
  function update(time) {
    const dt = last == null ? 1 / 60 : Math.min(0.075, Math.max(0, (time - last) / 1000));
    last = time;
    const manual = control.update(dt, followRoute || Boolean(cameraTurn));
    stepped = false;
    pace = 0;
    if (manual && (manual.right || manual.forward)) {
      const c = Math.cos(yaw),
        s = Math.sin(yaw);
      const dx = manual.right * c + manual.forward * s,
        dz = manual.right * s - manual.forward * c;
      const distance = freeStep(room(), eye, dx, dz);
      stepped = distance > 0.0001;
      pace = distance / Math.max(0.001, dt);
      stride += distance;
      eye.y = floorHeight(room(), eye.x, eye.z) + 1.62;
      gait = calm.matches
        ? 0
        : 0.008 * Math.sin(stride * 4.55) * Math.min(1, distance / Math.max(0.001, dt * 3.1));
      if (stepped) changed(eye);
      pushed?.(eye, dx, dz, dt);
    }
    const remaining = remainingDistance();
    if (route.length) {
      ui.progress(remaining);
      const speedLimit = guided ? 5.75 : 3.35;
      const toCorner = Math.hypot(route[0].x - eye.x, route[0].z - eye.z);
      const starting = guided ? T.MathUtils.smoothstep(age + 0.14, initialTurn, initialTurn + 0.49) : 1;
      speed = Math.min(
        speedLimit,
        speed + (guided ? 9.8 : 7.5) * dt * starting,
        Math.sqrt(corners[route.length] + 2 * braking * toCorner)
      );
      if (followRoute) steer(remaining, dt);
      if (guided && !calm.matches) guide.update(dt, time, eye, route, remaining);
      pace = speed;
      let step = speed * dt;
      stride += step;
      while (step > 0 && route.length) {
        const p = route[0],
          dx = p.x - eye.x,
          dz = p.z - eye.z,
          d = Math.hypot(dx, dz);
        if (d <= step) {
          eye.x = p.x;
          eye.z = p.z;
          step -= d;
          route.shift();
        } else {
          eye.x += (dx * step) / d;
          eye.z += (dz * step) / d;
          step = 0;
        }
      }
      eye.y = 1.62 + floorHeight(room(), eye.x, eye.z);
      gait = calm.matches
        ? 0
        : 0.009 * Math.sin(stride * (guided ? 2.36 : 4.7)) * Math.min(speed / 2.5, 1, remaining / 0.45);
      if (!route.length) {
        guide.hide();
        ui.journey();
        guided = false;
        if (arrival && followRoute) turnBy(shortest(arrival.yaw - yaw), arrival.pitch, time, arrival.reached);
        arrival = null;
        followRoute = false;
        speed = gait = 0;
        save();
      }
      changed(eye);
    } else if (!stepped) gait = 0;
    if (cameraTurn) {
      if (!enabled()) clearLook();
      else {
        const next = cameraTurn(eye, time);
        yaw = next.yaw;
        pitch = limitTilt(next.pitch);
        if (next.done) {
          cameraTurn = null;
          save();
          next.reached?.();
        }
      }
    }
    if (route.length) age += dt;
    trail.update(eye, dt, remaining);
  }
  function aim(pose) {
    pose.eye.copy(eye);
    pose.eye.y += gait;
    pose.at
      .copy(pose.eye)
      .add(forward.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)));
    pose.offsetX = pose.offsetY = 0;
  }
  function foot(pose) {
    return new T.Vector3(pose.x, floorHeight(room(), pose.x, pose.z) + 0.053, pose.z);
  }
  function travel(pose, reached) {
    const point = foot(pose);
    if (walkTo({ point, normal: up }, pose.title)) {
      arrival = { ...pose, reached };
      guided = true;
      cameraTurn = null;
      ahead(eye, route, 4.65, target);
      const a = Math.atan2(target.x - eye.x, eye.z - target.z) - yaw;
      initialTurn = calm.matches ? 0 : Math.min(0.65, Math.abs(shortest(a)) * 0.225);
    } else if (eye.distanceTo(point) < 2) {
      cancel();
      turnBy(shortest(pose.yaw - yaw), pose.pitch, performance.now(), reached);
      redraw();
    }
  }
  window.addEventListener('blur', () => {
    if (enabled()) {
      cancel();
      save();
      redraw();
    }
  });
  return {
    setPose,
    update,
    aim,
    cancel,
    focusOn,
    travel,
    notice: ui.notice,
    suspend() {
      cancel();
      control.suspend();
    },
    showMark(show) {
      if (!show) {
        control.clear();
        clearLook(followRoute);
        guide.hide();
        trail.hide();
      } else if (route.length) trail.show(eye, route, route[route.length - 1], up);
      last = null;
    },
    get moving() {
      return route.length > 0 || trail.moving || control.stepping || control.turning || Boolean(cameraTurn);
    },
    get pace() {
      return pace;
    },
    get enRoute() {
      return route.length > 0 || stepped;
    },
    get manual() {
      return control.stepping || control.turning;
    },
    snapshot: () => ({ room: room(), x: eye.x, z: eye.z, yaw, pitch, fov: camera.fov })
  };
}
