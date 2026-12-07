import * as T from './vendor/three.module.min.js';
import { floorRoute, floorHeight, onFloor } from './walk-floor.js';
import { clampPitch, turnToItem } from './item-focus.js';

function destinationMark() {
  const root = new T.Group();
  const paint = new T.MeshBasicMaterial({ color: '#ffe5ae', transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, toneMapped: false });
  const shape = new T.Shape();
  shape.moveTo(-.12, -.045); shape.lineTo(0, .095); shape.lineTo(.12, -.045);
  shape.lineTo(.085, -.076); shape.lineTo(0, .019); shape.lineTo(-.085, -.076); shape.closePath();
  const arrow = new T.Mesh(new T.ShapeGeometry(shape), paint);
  const ring = new T.Mesh(new T.RingGeometry(.20, .216, 64), paint.clone());
  root.add(arrow, ring);
  root.visible = false;
  root.traverse(n => { n.raycast = () => {}; });
  return { root, ring, paint };
}

export function clickWalk({ root, camera, canvas, scene, room, enabled, portal, changed, save, redraw, calm, scenePointer }) {
  const pointerAt = scenePointer.position;
  const track = root.querySelector('.walk-track'), eye = new T.Vector3(), forward = new T.Vector3();
  const ray = new T.Raycaster(), cursor = new T.Vector2(), normalMatrix = new T.Matrix3();
  const mark = destinationMark(), up = new T.Vector3(0, 1, 0);
  let yaw = 0, pitch = 0, fov = 58, route = [], speed = 0, last = null, stride = 0;
  let press = null, suppressClick = false, age = 0, fade = 0, gait = 0;
  let mouse = null, edgeTurn = 0, lookTimer = 0;
  let focusTurn = null;
  function focusOn(point, start) {
    const previousYaw = yaw, previousPitch = pitch;
    clearLook();
    focusTurn = turnToItem(point, yaw, pitch, calm.matches, start);
    redraw();
    return () => {
      clearLook();
      yaw = previousYaw;
      pitch = previousPitch;
      save();
      redraw();
    };
  }
  function clearLook() {
    focusTurn = null;
    mouse = null;
    edgeTurn = 0;
    clearTimeout(lookTimer);
    lookTimer = 0;
  }
  function saveAfterLook() {
    clearTimeout(lookTimer);
    lookTimer = setTimeout(() => { lookTimer = 0; save(); }, 180);
  }
  function setPose(pose, saved) {
    cancel();
    eye.copy(pose.eye);
    const dir = forward.subVectors(pose.at, eye).normalize();
    yaw = Math.atan2(dir.x, -dir.z); pitch = Math.asin(dir.y); fov = pose.fov;
    if (saved?.room === room() && [saved.x, saved.z, saved.yaw, saved.pitch].every(Number.isFinite)
        && onFloor(room(), saved.x, saved.z)) {
      eye.set(saved.x, 1.62 + floorHeight(room(), saved.x, saved.z), saved.z);
      yaw = saved.yaw; pitch = saved.pitch;
      if (Number.isFinite(saved.fov)) fov = T.MathUtils.clamp(saved.fov, 32, 110);
    }
    pitch = clampPitch(pitch);
    eye.y = floorHeight(room(), eye.x, eye.z) + 1.62;
  }
  function cancel() {
    clearLook();
    route = []; speed = gait = 0; last = null;
    mark.root.visible = false;
    press = null; delete root.dataset.looking;
  }
  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    cursor.set(2 * (clientX - rect.left) / rect.width - 1, 1 - 2 * (clientY - rect.top) / rect.height);
    ray.setFromCamera(cursor, camera); ray.far = 60;
    const solid = [];
    scene().traverseVisible(n => { if (n.isMesh && camera.layers.test(n.layers)) solid.push(n); });
    const hit = ray.intersectObjects(solid, false).find(h => {
      const m = Array.isArray(h.object.material) ? h.object.material[h.face.materialIndex] : h.object.material;
      return m.visible && m.depthWrite && (!m.transparent || m.opacity > .15) &&
        !m.clippingPlanes?.some(p => p.distanceToPoint(h.point) < 0);
    });
    if (hit && onFloor(room(), hit.point.x, hit.point.z)) {
      const normal = hit.face.normal.clone().applyNormalMatrix(normalMatrix.getNormalMatrix(hit.object.matrixWorld));
      if (normal.y < 0) normal.negate();
      if (normal.y >= .65 && Math.abs(hit.point.y - floorHeight(room(), hit.point.x, hit.point.z)) <= .23) {
        return { point:hit.point, normal };
      }
    }
    const doorway = portal(ray.ray, hit);
    return doorway && { point:doorway, normal:up };
  }
  function walkTo({ point, normal }) {
    const path = floorRoute(room(), eye, point);
    if (!path || Math.hypot(point.x - eye.x, point.z - eye.z) < .12) return;
    if (route.length) {
      // Carry momentum on a small correction. Ease in again after a reversal.
      const current = new T.Vector2(route[0].x - eye.x, route[0].z - eye.z).normalize();
      const next = new T.Vector2(path[0].x - eye.x, path[0].z - eye.z).normalize();
      speed *= Math.max(0, current.dot(next));
    }
    route = path; age = fade = 0;
    const previous = path[path.length - 2] || eye;
    forward.set(point.x - previous.x, 0, point.z - previous.z).projectOnPlane(normal).normalize();
    const right = new T.Vector3().crossVectors(forward, normal);
    mark.root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right, forward, normal));
    mark.root.position.copy(point).addScaledVector(normal, .012);
    mark.root.visible = true; scene().add(mark.root);
    root.dataset.walkUsed = '';
    redraw();
  }
  function update(time) {
    const dt = last == null ? 1/60 : Math.min(.075, Math.max(0, (time - last) / 1000));
    last = time;
    if (edgeTurn) {
      if (enabled()) yaw += edgeTurn * dt;
      else clearLook();
    }
    if (route.length) {
      let remaining = 0, prev = eye;
      for (const p of route) { remaining += Math.hypot(p.x - prev.x, p.z - prev.z); prev = p; }
      speed = Math.min(3.35, speed + 7.5 * dt, Math.sqrt(2 * 6.8 * remaining));
      let step = speed * dt;
      stride += step;
      while (step > 0 && route.length) {
        const p = route[0], dx = p.x - eye.x, dz = p.z - eye.z, d = Math.hypot(dx, dz);
        if (d <= step) { eye.x = p.x; eye.z = p.z; step -= d; route.shift(); }
        else { eye.x += dx * step / d; eye.z += dz * step / d; step = 0; }
      }
      eye.y = 1.62 + floorHeight(room(), eye.x, eye.z);
      gait = calm.matches ? 0 : .012 * Math.sin(stride * 7.5) * Math.min(speed / 2.5, 1, remaining / .45);
      if (!route.length) { speed = gait = 0; save(); }
      changed(eye);
    }
    if (focusTurn) {
      if (!enabled()) clearLook();
      else {
        const next = focusTurn(eye, time);
        yaw = next.yaw;
        pitch = next.pitch;
        if (next.done) { focusTurn = null; save(); }
      }
    }
    if (mark.root.visible) {
      age += dt;
      if (!route.length) fade = Math.min(1, fade + dt * 3.5);
      const pulse = calm.matches ? 1 : Math.min(1, age / .34);
      mark.ring.scale.setScalar(.72 + .28 * pulse);
      const k = T.MathUtils.clamp(eye.distanceTo(mark.root.position) * .095, .85, 1.65);
      mark.root.scale.setScalar(k);
      mark.paint.opacity = .78 * (1 - fade);
      mark.ring.material.opacity = (.44 - pulse * .14) * (1 - fade);
      if (fade === 1) mark.root.visible = false;
    }
  }
  function aim(pose) {
    pose.eye.copy(eye); pose.eye.y += gait;
    pose.at.copy(pose.eye).add(forward.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)));
    pose.fov = fov; pose.offsetX = pose.offsetY = 0;
  }
  function allowed(e) {
    return enabled() && !e.target.closest('dialog, a, .tablet-back, iframe');
  }
  function hoverLook(e) {
    if (scenePointer.active) return;
    if (e.buttons || !allowed(e) || e.target.closest('button')) {
      if (edgeTurn) saveAfterLook();
      mouse = null; edgeTurn = 0;
      return;
    }
    const rect = track.getBoundingClientRect();
    focusTurn = null;
    const spot = pointerAt(e);
    if (mouse) {
      // Keep fine pointing possible while the view turns in the direction of travel.
      const sensitivity = T.MathUtils.degToRad(fov) * .75 / rect.height;
      yaw += (spot.x - mouse.x) * sensitivity;
      pitch = clampPitch(pitch - (spot.y - mouse.y) * sensitivity);
    }
    mouse = spot;
    // At the last few pixels the cursor runs out of travel. Continue the turn
    // there, and stop as soon as the cursor returns to the aiming area.
    const across = (spot.x - rect.left) / rect.width * 2 - 1;
    edgeTurn = Math.sign(across) * T.MathUtils.smoothstep(Math.abs(across), .84, .99) * 1.55;
    if (edgeTurn) clearTimeout(lookTimer);
    else saveAfterLook();
    redraw();
  }
  track.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse' && allowed(e)) mouse = pointerAt(e);
  });
  track.addEventListener('pointerleave', () => {
    if (mouse) { clearLook(); saveAfterLook(); }
  });
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !allowed(e)) return;
    focusTurn = null;
    if (edgeTurn) saveAfterLook();
    edgeTurn = 0;
    suppressClick = false;
    press = { id:e.pointerId, x:e.clientX, y:e.clientY, dragged:false };
  });
  track.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (!press) return hoverLook(e);
    if (e.pointerId !== press.id || !(e.buttons & 1) || !enabled()) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!press.dragged && Math.hypot(dx, dy) < 5) return;
    if (!press.dragged) track.setPointerCapture(e.pointerId);
    root.dataset.looking = ''; root.dataset.walkUsed = '';
    press.dragged = suppressClick = true;
    yaw -= dx * .0052;
    pitch = clampPitch(pitch + dy * .0044);
    press.x = e.clientX; press.y = e.clientY;
    redraw();
  });
  function release(e) {
    if (!press || e.pointerId !== press.id) return;
    if (press?.dragged) save();
    mouse = pointerAt(e);
    press = null; delete root.dataset.looking;
  }
  window.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  root.addEventListener('click', e => {
    if (suppressClick && e.detail) {
      suppressClick = false; e.preventDefault(); e.stopImmediatePropagation();
    }
  }, true);
  track.addEventListener('click', e => {
    if (e.defaultPrevented || !e.detail || e.button !== 0 || !allowed(e) || e.target.closest('button')) return;
    const spot = pointerAt(e);
    const hit = pick(spot.x, spot.y);
    if (hit) walkTo(hit);
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && enabled() && (route.length || focusTurn)) {
      e.stopImmediatePropagation(); e.preventDefault(); cancel(); save(); redraw();
    }
  }, true);
  window.addEventListener('blur', () => { if (enabled()) { cancel(); save(); redraw(); } });
  window.addEventListener('pagehide', () => { if (edgeTurn || lookTimer) { clearLook(); save(); } });
  return { setPose, update, aim, cancel, focusOn,
    showMark(show) { if (!show) clearLook(); mark.root.visible = show && route.length > 0; last = null; },
    get moving() { return route.length > 0 || mark.root.visible || edgeTurn !== 0 || Boolean(focusTurn); },
    snapshot: () => ({ room:room(), x:eye.x, z:eye.z, yaw, pitch, fov }) };
}
