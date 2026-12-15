import { Box3, Matrix4, Quaternion, Vector3, MathUtils } from './vendor/three.module.min.js';

const { clamp, lerp, smoothstep } = MathUtils;
const duration = 760;
function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

// The scene keeps its normal camera. A temporary copy holds the close-up,
// so dismissal can return the original framing on the very next draw.
export function itemInspection(canvas, camera, redraw) {
  const closeUp = camera?.clone(), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = element('dialog', 'item-inspection');
  const exitPlane = element('div', 'inspect-exit-plane');
  const panel = element('section', 'inspect-paper');
  const header = element('div', 'inspect-heading'), title = element('h2', 'inspect-title');
  const cross = element('button', 'inspect-close', '×');
  cross.type = 'button';
  cross.setAttribute('aria-label', 'Close item');
  const contents = element('div', 'inspect-contents');
  header.append(title, cross);
  panel.append(header, contents);
  dialog.append(panel);
  document.body.append(dialog);

  let model = null, menu, origin, trigger, since = 0, departure = null, exitFrom = null;
  let moving = false;
  const bounds = new Box3(), measured = new Box3(), matrix = new Matrix4();
  let unsubscribe;
  function showContents() {
    unsubscribe?.();
    unsubscribe = undefined;
    title.textContent = model.userData.itemLabel;
    dialog.setAttribute('aria-label', title.textContent);
    contents.replaceChildren();
    if (menu.subscribe) unsubscribe = menu.subscribe(contents, redraw);
    if (menu.description) contents.append(element('p', 'inspect-description', menu.description));
    for (const [index, link] of (menu.links || []).entries()) {
      const row = element('button', 'inspect-link');
      row.type = 'button';
      if (link.stamp) {
        const stamp = element('i', 'inspect-stamp', link.stamp);
        stamp.setAttribute('aria-hidden', 'true');
        row.append(stamp);
      }
      const address = element('span', 'inspect-address');
      address.append(element('strong', '', link.name));
      if (link.detail) address.append(element('small', '', link.detail));
      const arrow = element('span', 'inspect-arrow', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      row.append(address, arrow);
      row.onclick = () => {
        if (link.path && model.openCatalog) {
          model.openCatalog(link.path);
          return;
        }
        title.textContent = 'Leave for ' + link.name + '?';
        dialog.setAttribute('aria-label', title.textContent);
        const stay = element('button', 'inspect-stay', 'Stay here');
        const visit = element('a', 'inspect-visit', 'Open ' + link.name + ' ↗');
        visit.href = link.href;
        stay.onclick = () => {
          showContents();
          contents.querySelectorAll('.inspect-link')[index].focus({ preventScroll: true });
          redraw();
        };
        contents.replaceChildren(stay, visit);
        stay.focus({ preventScroll: true });
        redraw();
      };
      contents.append(row);
    }
  }

  function open(item, opener, point) {
    if (model) return;
    finishDeparture();
    model = item;
    trigger = opener;
    menu = item.userData.itemMenu;
    panel.dataset.appearance = menu.appearance || '';
    showContents();
    if (!camera) {
      // The map also reaches these same cards on machines without WebGL.
      dialog.classList.add('still-inspection');
      dialog.showModal();
      cross.focus({ preventScroll: true });
      return;
    }
    origin = point && item.worldToLocal(point.clone());
    // Measure the closed model once, in its own coordinates. Opening a lid
    // or sliding out a postcard must not move the framing during the approach.
    bounds.makeEmpty();
    const inverse = item.matrixWorld.clone().invert();
    item.traverseVisible(mesh => {
      if (!mesh.isMesh || mesh.userData.inspectionDecoration || !camera.layers.test(mesh.layers)) return;
      const shape = mesh.isInstancedMesh || mesh.isSkinnedMesh ? mesh : mesh.geometry;
      if (!shape.boundingBox) shape.computeBoundingBox();
      bounds.union(measured.copy(shape.boundingBox).applyMatrix4(matrix.multiplyMatrices(inverse, mesh.matrixWorld)));
    });
    panel.style.opacity = '0';
    panel.style.pointerEvents = 'none';
    since = performance.now();
    moving = true;
    dialog.showModal();
    cross.focus({ preventScroll: true });
    redraw();
  }
  function finishDeparture() {
    if (!exitFrom) return;
    if (departure) {
      departure.onfinish = null;
      departure.cancel();
    }
    departure = null;
    exitFrom = null;
    dialog.append(panel);
    exitPlane.remove();
    panel.inert = false;
  }
  function reset() {
    unsubscribe?.();
    unsubscribe = undefined;
    finishDeparture();
    if (!model) return;
    model.setInspection?.(0);
    model = null;
    moving = false;
    dialog.close();
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    trigger = null;
  }
  function close() {
    if (!model) return;
    const animate = camera && !calm.matches && Number(panel.style.opacity) > .01;
    const rect = canvas.getBoundingClientRect();
    let from;
    if (animate) {
      // The paper is a billboard at the item's depth. Anchor its own center
      // before cutting back, including when the inspection changed the pitch.
      const paper = panel.getBoundingClientRect();
      const depth = pivot.clone().project(closeUp).z;
      const anchor = new Vector3(
        (paper.left + paper.width / 2 - rect.left) * 2 / rect.width - 1,
        1 - (paper.top + paper.height / 2 - rect.top) * 2 / rect.height, depth
      ).unproject(closeUp);
      from = { ...projectPlane(closeUp, rect, anchor), anchor };
    }
    reset();
    redraw();
    if (!from) return;

    // Preserve the last presented pose until the scene draws its first wide frame.
    exitFrom = from;
    panel.inert = true;
    panel.style.pointerEvents = 'none';
    exitPlane.style.transform = 'translate(' + -rect.left + 'px,' + -rect.top + 'px)';
    exitPlane.append(panel);
    canvas.after(exitPlane);
  }
  function projectPlane(view, rect, anchor) {
    const center = anchor.clone().applyMatrix4(view.matrixWorldInverse);
    const depth = view.isPerspectiveCamera ? -center.z : 1;
    const pixelsPerUnit = rect.height * view.projectionMatrix.elements[5] / (2 * depth);
    center.applyMatrix4(view.projectionMatrix);
    return {
      x: rect.left + (1 + center.x) * rect.width / 2,
      y: rect.top + (1 - center.y) * rect.height / 2,
      pixelsPerUnit
    };
  }
  function drawDeparture() {
    const rect = canvas.getBoundingClientRect(), home = projectPlane(camera, rect, exitFrom.anchor);
    const scale = home.pixelsPerUnit / exitFrom.pixelsPerUnit;
    const x = home.x - rect.left - scale * exitFrom.x;
    const y = home.y - rect.top - scale * exitFrom.y;
    exitPlane.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
    if (departure) return;
    const opacity = Number(panel.style.opacity);
    departure = panel.animate([
      { clipPath: 'inset(-32px -32px -40px)', opacity },
      { clipPath: 'inset(46% 0)', opacity: opacity * .65, offset: .72 },
      { clipPath: 'inset(50% 8%)', opacity: 0 }
    ], { duration: 160, easing: 'ease-out', fill: 'both' });
    departure.onfinish = finishDeparture;
  }
  cross.onclick = close;
  dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
  dialog.addEventListener('cancel', e => e.preventDefault());
  dialog.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); });
  dialog.addEventListener('wheel', e => {
    if (!panel.contains(e.target) || panel.scrollHeight <= panel.clientHeight) e.preventDefault();
  }, { passive: false });
  window.addEventListener('resize', () => { if (model) redraw(); });
  document.addEventListener('scroll', () => { if (model) redraw(); }, { capture: true, passive: true });

  const pivot = new Vector3(), local = new Vector3(), ndc = new Vector3(), desired = new Vector3();
  function approachFromHere(p, rect, targetX, targetY, fitWidth, fitHeight, visibleHeight) {
    matrix.multiplyMatrices(camera.matrixWorldInverse, model.matrixWorld);
    const nearestZ = measured.copy(bounds).applyMatrix4(matrix).max.z;
    measured.copy(bounds).applyMatrix4(matrix.premultiply(camera.projectionMatrix));
    const modelH = Math.max(1, (measured.max.y - measured.min.y) * rect.height / 2);
    const modelW = Math.max(1, (measured.max.x - measured.min.x) * rect.width / 2);
    if (origin) pivot.lerp(origin, .8 * smoothstep(modelH / visibleHeight, .85, 1.6));
    pivot.applyMatrix4(model.matrixWorld);
    local.copy(pivot).applyMatrix4(camera.matrixWorldInverse);
    ndc.copy(pivot).project(camera);
    const fit = Math.min(fitHeight / modelH, fitWidth / modelW);
    let magnification = clamp(fit, 1.16, 8);
    if (camera.isPerspectiveCamera) {
      // Keep even the nearest corner in front of the close-up camera.
      magnification = Math.min(magnification, Math.max(1, -local.z / (nearestZ - local.z + camera.near * 2)));
    }
    const scale = lerp(1, magnification, p);
    if (camera.isOrthographicCamera) closeUp.zoom *= scale;
    closeUp.updateProjectionMatrix();
    desired.set(lerp(ndc.x, targetX, p), lerp(ndc.y, targetY, p), ndc.z).applyMatrix4(closeUp.projectionMatrixInverse);
    if (camera.isPerspectiveCamera) desired.multiplyScalar(local.z / (desired.z * scale));
    closeUp.position.add(local.sub(desired).applyQuaternion(camera.quaternion));
    closeUp.updateMatrixWorld();
  }

  const orientation = new Quaternion(), tilt = new Quaternion(), right = new Vector3(1, 0, 0);
  const size = new Vector3();
  function approachSurface(p, rect, targetX, targetY, fitWidth, fitHeight) {
    // Fit the item's bounds in its final camera axes, including its thickness.
    model.getWorldQuaternion(orientation);
    tilt.setFromAxisAngle(right, -MathUtils.degToRad(model.userData.inspectionPitch));
    orientation.multiply(tilt);
    matrix.makeRotationFromQuaternion(orientation).transpose().multiply(model.matrixWorld);
    measured.copy(bounds).applyMatrix4(matrix).getSize(size);
    const projection = camera.projectionMatrix.elements;
    const fit = Math.max(size.x * rect.width * projection[0] / (2 * fitWidth),
      size.y * rect.height * projection[5] / (2 * fitHeight));

    pivot.applyMatrix4(model.matrixWorld);
    ndc.copy(pivot).project(camera);
    local.copy(pivot).applyMatrix4(camera.matrixWorldInverse).negate();
    if (camera.isPerspectiveCamera) {
      local.z = lerp(local.z, fit + size.z / 2 + camera.near, p);
    } else {
      closeUp.zoom = lerp(camera.zoom, camera.zoom / fit, p);
    }
    // Rotate around the rug so its face stays in view throughout the approach.
    local.x *= 1 - p;
    local.y *= 1 - p;
    closeUp.quaternion.slerp(orientation, p);
    closeUp.position.copy(local.applyQuaternion(closeUp.quaternion)).add(pivot);
    closeUp.updateMatrixWorld();
    closeUp.updateProjectionMatrix();

    // Shift the lens to give the menu space without looking sideways at the rug.
    desired.copy(pivot).project(closeUp);
    const dx = lerp(ndc.x, targetX, p) - desired.x;
    const dy = lerp(ndc.y, targetY, p) - desired.y;
    const lens = closeUp.projectionMatrix.elements;
    if (camera.isPerspectiveCamera) { lens[8] -= dx; lens[9] -= dy; }
    else { lens[12] += dx; lens[13] += dy; }
    closeUp.projectionMatrixInverse.copy(closeUp.projectionMatrix).invert();
  }
  function frame(time) {
    if (!model) {
      if (exitFrom) drawDeparture();
      return camera;
    }
    const raw = calm.matches ? 1 : clamp((time - since) / duration, 0, 1);
    moving = raw < 1;
    const p = smoothstep(raw, 0, 1);
    const rect = canvas.getBoundingClientRect();
    const left = Math.max(0, rect.left), top = Math.max(0, rect.top);
    const w = Math.max(1, Math.min(rect.right, innerWidth) - left);
    const h = Math.max(1, Math.min(rect.bottom, innerHeight) - top);
    const surfaceView = model.userData.inspectionPitch != null;
    const gutter = Math.min(24, w * .035);
    const stacked = w < (surfaceView ? 620 : 465) && h > 300;
    const width = Math.min(surfaceView && !stacked ? 252 : 290, stacked ? w - 24 : w * .44);
    const spread = Math.min(w - 26, 680);
    const rightEdge = surfaceView ? w - gutter : (w + spread) / 2;
    const endX = left + (stacked ? (w - width) / 2 : rightEdge - width);
    panel.style.width = width + 'px';
    panel.style.maxHeight = Math.max(64, stacked ? h * .47 : h - 24) + 'px';
    const panelH = panel.offsetHeight;
    const endY = top + (stacked ? h - panelH - 12 : (h - panelH) / 2);
    const modelRight = surfaceView ? endX : left + w - width;
    const modelX = stacked ? left + w / 2 : (left + modelRight) / 2;
    const modelY = stacked ? (top + endY) / 2 : top + h / 2;
    const targetX = 2 * (modelX - rect.left) / rect.width - 1;
    const targetY = 1 - 2 * (modelY - rect.top) / rect.height;
    bounds.getCenter(pivot);
    closeUp.copy(camera, false);
    if (surfaceView) {
      const roomWidth = stacked ? w - 2 * gutter : endX - left - 2 * gutter;
      const roomHeight = stacked ? endY - top - gutter : h - 2 * gutter;
      approachSurface(p, rect, targetX, targetY, Math.max(1, roomWidth * .95), Math.max(1, roomHeight * .90));
    } else {
      approachFromHere(p, rect, targetX, targetY, (stacked ? w : spread - width) * .85, (stacked ? endY - top : h) * .78, h);
    }

    // The paper unfolds from the projected item. Both motions use this exact p.
    const sourceX = rect.left + (1 + ndc.x) * rect.width / 2;
    const sourceY = rect.top + (1 - ndc.y) * rect.height / 2;
    panel.style.left = lerp(sourceX, endX, p) + 'px';
    panel.style.top = lerp(sourceY, endY + panelH / 2, p) - panelH / 2 + 'px';
    panel.style.transform = 'perspective(650px) rotateY(' + (-42 * (1 - p)) + 'deg) scale(' + lerp(.12, 1, p) + ')';
    panel.style.opacity = String(p);
    panel.style.pointerEvents = p > .01 ? 'auto' : 'none';
    model.setInspection?.(p);
    return closeUp;
  }
  return { open, reset, frame, get id() { return model?.userData.palaceItem; }, get active() { return Boolean(model); }, get moving() { return moving; } };
}
