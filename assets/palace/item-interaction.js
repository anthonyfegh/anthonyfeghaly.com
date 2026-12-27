import * as T from './vendor/three.module.min.js';
import { clippedAt } from './geometry.js';
import { itemCenter, modelInReach } from './item-reach.js';

function itemOf(node) {
  for (; node; node = node.parent) {
    if (node.userData.palaceItem) return node;
  }
  return null;
}

// The village has already resolved its depth buffer. Only draw nearby items
// into the mask and test them against it, and the people who walk in front of them. The standalone showroom renders
// straight to the canvas, so there we still let the scenery occlude in black.
function outlinePass(renderer, camera, depth) {
  const size = new T.Vector2(),
    clear = new T.Color();
  const mask = new T.WebGLRenderTarget(1, 1, { minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const skip = new T.MeshBasicMaterial({ visible: false });
  const texel = new T.Vector2();
  const variants = new WeakMap();
  function maskMaterial(source, selected) {
    if (
      !source.visible ||
      (source.transparent && source.opacity === 0) ||
      (!selected && (depth || !source.depthWrite))
    )
      return skip;
    let pair = variants.get(source);
    if (!pair) variants.set(source, (pair = []));
    const key = Number(selected);
    if (!pair[key]) {
      pair[key] = new T.MeshBasicMaterial({ color: selected ? 0xffffff : 0, fog: false, toneMapped: false });
      // Keep cutouts, but ignore the printed colours on the object's surface.
      pair[key].onBeforeCompile = (shader) => {
        if (depth) {
          shader.uniforms.villageDepth = { value: depth };
          shader.uniforms.maskPixel = { value: texel };
          shader.fragmentShader =
            'uniform sampler2D villageDepth; uniform vec2 maskPixel;\n' +
            shader.fragmentShader.replace(
              '#include <clipping_planes_fragment>',
              `
              #include <clipping_planes_fragment>
              vec2 uvDepth = gl_FragCoord.xy * maskPixel;
              float z = texture2D(villageDepth, uvDepth).x;
              float front = gl_FragCoord.z - min(.001, .00005 + fwidth(gl_FragCoord.z));
              // A resolved MSAA edge can belong to a different face than
              // the single-sample mask. Check both sides before clipping it.
              if (front > z) {
                vec2 dx = vec2(maskPixel.x,0.), dy = vec2(0.,maskPixel.y);
                float zx = max(texture2D(villageDepth,uvDepth-dx).x,texture2D(villageDepth,uvDepth+dx).x);
                float zy = max(texture2D(villageDepth,uvDepth-dy).x,texture2D(villageDepth,uvDepth+dy).x);
                if (front > max(zx,zy)) discard;
              }
            `
            );
        }
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <alphatest_fragment>',
          '#include <alphatest_fragment>\ndiffuseColor.rgb = diffuse;'
        );
      };
    }
    const material = pair[key];
    material.side = source.side;
    material.clippingPlanes = source.clippingPlanes;
    material.clipIntersection = source.clipIntersection;
    material.alphaTest = source.alphaTest;
    material.map = source.alphaTest ? source.map : null;
    material.alphaMap = source.alphaTest ? source.alphaMap : null;
    return material;
  }
  const ink = new T.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: { mask: { value: mask.texture }, pixel: { value: new T.Vector2() }, strength: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `uniform sampler2D mask;
      uniform vec2 pixel;
      uniform float strength;
      varying vec2 vUv;
      void main() {
        float center = texture2D(mask, vUv).r;
        float outer = 0., inner = 1., halo = 0.;
        for (int i = 0; i < 8; i++) {
          float angle = float(i) * 0.78539816;
          vec2 dir = pixel * vec2(cos(angle), sin(angle));
          float neighbor = texture2D(mask, vUv + dir * 1.35).r;
          outer = max(outer, neighbor);
          inner = min(inner, neighbor);
          halo += texture2D(mask, vUv + dir * 3.4).r / 8.;
        }
        float edge = (1. - center) * (.75 * outer + .26 * halo) + .42 * center * (1. - inner);
        gl_FragColor = vec4(1., .924, .755, edge * strength);
      }`
  });
  const overlay = new T.Mesh(new T.PlaneGeometry(2, 2), ink);
  overlay.frustumCulled = false;
  const overlayCamera = new T.Camera();
  return (scene, nearby) => {
    renderer.getSize(size);
    if (depth) {
      size.x = Math.min(size.x, depth.image.width);
      size.y = Math.min(size.y, depth.image.height);
    }
    mask.setSize(size.x, size.y);
    texel.set(1 / size.x, 1 / size.y);
    ink.uniforms.pixel.value.copy(texel);
    ink.uniforms.strength.value = depth ? 0.64 : 0.78;
    const background = scene.background,
      target = renderer.getRenderTarget();
    const autoClear = renderer.autoClear,
      alpha = renderer.getClearAlpha();
    renderer.getClearColor(clear);
    const originals = [];
    try {
      scene.traverseVisible((node) => {
        if (!node.material) return;
        const source = node.material;
        originals.push([node, source]);
        const belongs = !node.userData.inspectionDecoration && nearby.has(itemOf(node));
        const replace = (m) => maskMaterial(m, belongs);
        node.material = !node.isMesh ? skip : node.userData.veil || (Array.isArray(source) ? source.map(replace) : replace(source));
      });
      scene.background = null;
      renderer.setRenderTarget(mask);
      renderer.setClearColor(0, 0);
      renderer.autoClear = true;
      renderer.render(scene, camera);
    } finally {
      for (const [node, source] of originals) node.material = source;
      scene.background = background;
      renderer.setClearColor(clear, alpha);
      renderer.setRenderTarget(target);
      renderer.autoClear = autoClear;
    }
    renderer.autoClear = false;
    try {
      renderer.render(overlay, overlayCamera);
    } finally {
      renderer.autoClear = autoClear;
    }
  };
}

// The same membership test drives the visible outline and every activation.
export function itemInteraction({
  surface,
  renderer,
  scene,
  camera,
  depth,
  enabled,
  redraw,
  activate,
  focus,
  canFocus = () => true,
  veiled = () => null,
  activeScene = () => scene,
  itemRoot = activeScene,
  viewpoint = () => camera.position
}) {
  const desktop = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const ray = new T.Raycaster(),
    cursor = new T.Vector2(),
    nearby = new Set();
  let drawOutline;
  function inReach(item) {
    if (!item || !enabled()) return false;
    const root = itemRoot();
    for (let node = item; node && node.visible; node = node.parent) {
      if (node === root) return modelInReach(viewpoint(), item);
    }
    return false;
  }
  function hitVisible(hit, isBlocker) {
    const source = hit.object.material;
    const mat = Array.isArray(source) ? source[hit.face.materialIndex] : source;
    if (!mat?.visible || (mat.transparent && mat.opacity === 0) || (isBlocker && !mat.depthWrite))
      return false;
    return !clippedAt(mat, hit.point);
  }
  function itemAtPointer(x, y, point, candidates) {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height || !surface.contains(document.elementFromPoint(x, y))) return null;
    cursor.set((2 * (x - rect.left)) / rect.width - 1, 1 - (2 * (y - rect.top)) / rect.height);
    if (Math.abs(cursor.x) > 1 || Math.abs(cursor.y) > 1) return null;
    ray.layers.mask = camera.layers.mask;
    ray.setFromCamera(cursor, camera);
    ray.far = Infinity;
    const items = [];
    if (candidates) {
      for (const root of candidates)
        root.traverseVisible((node) => {
          if (node.isMesh && camera.layers.test(node.layers)) items.push(node);
        });
    } else
      activeScene().traverseVisible((node) => {
        if (node.isMesh && camera.layers.test(node.layers) && itemOf(node)) items.push(node);
      });
    const first = ray.intersectObjects(items, false).find((hit) => hitVisible(hit, false));
    const item = first && itemOf(first.object);
    if (!inReach(item) || veiled(ray, first.distance)) return null;
    ray.far = first.distance - 0.0001;
    const scenery = [];
    activeScene().traverseVisible((node) => {
      if (node.isMesh && camera.layers.test(node.layers) && itemOf(node) !== item) scenery.push(node);
    });
    const blocked = ray.intersectObjects(scenery, false).some((hit) => hitVisible(hit, true));
    if (!blocked && point) point.copy(first.point);
    return blocked ? null : item;
  }
  const hoverDelay = 380,
    fillDuration = 440;
  const aimPoint = new T.Vector3(),
    ring = document.createElement('span');
  ring.className = 'item-focus-ring';
  ring.hidden = true;
  ring.setAttribute('aria-hidden', 'true');
  if (focus) document.body.append(ring);
  let pointer = null,
    candidate = null,
    focusedItem = null,
    since = 0,
    fillStart = null,
    lastPick = -Infinity;
  function highlight(item) {
    if (item === candidate) return;
    candidate?.highlight?.(false);
    candidate = item;
    item?.highlight?.(true);
    redraw();
  }
  function stopHover() {
    highlight(null);
    pointer = focusedItem = null;
    fillStart = null;
    lastPick = -Infinity;
    ring.hidden = true;
  }
  function updateHover(time) {
    if (!pointer) return;
    // Sample the current camera even if the pointer is stationary while walking.
    if (time - lastPick >= 32 || (fillStart !== null && time - fillStart >= fillDuration)) {
      lastPick = time;
      const item = nearby.size ? itemAtPointer(pointer.clientX, pointer.clientY, null, nearby) : null;
      if (item !== focusedItem) focusedItem = null;
      if (item !== candidate) {
        highlight(item);
        since = time;
        fillStart = null;
        ring.hidden = true;
      }
    }
    if (!candidate || candidate === focusedItem || candidate.userData.control) return;
    if (time - since < hoverDelay) {
      redraw();
      return;
    }
    // Let the ring be visible for the full fill even after a slow render.
    fillStart ??= time;
    const elapsed = time - fillStart;
    if (elapsed >= fillDuration) {
      focusedItem = candidate;
      focus(itemCenter(candidate, aimPoint), time, pointer);
      // Re-arm on fresh pointer input, so the turn itself cannot select another item.
      highlight(null);
      pointer = null;
      fillStart = null;
      ring.hidden = true;
    } else {
      ring.style.setProperty('--sweep', (elapsed / fillDuration) * 360 + 'deg');
      ring.style.left = pointer.clientX + 'px';
      ring.style.top = pointer.clientY + 'px';
      ring.hidden = false;
      redraw();
    }
  }
  let press = null;
  function endSpin() {
    if (!press?.spinning) return;
    press.item.endSpin(performance.now() - press.time);
    press.spinning = false;
    redraw();
  }
  function cancelPress() {
    endSpin();
    press = null;
  }
  surface.addEventListener('pointerdown', (e) => {
    stopHover();
    cancelPress();
    if (
      !activate ||
      !e.isPrimary ||
      e.button !== 0 ||
      !enabled() ||
      e.target.closest('button:not([data-item]),dialog,a,summary')
    )
      return;
    const item = itemAtPointer(e.clientX, e.clientY);
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, item };
    if (item?.spinBy) e.target.setPointerCapture(e.pointerId);
  });
  surface.addEventListener('pointermove', (e) => {
    if (
      focus &&
      desktop.matches &&
      e.pointerType === 'mouse' &&
      !e.buttons &&
      enabled() &&
      !e.target.closest('a, dialog, iframe, .grounds-map, button:not([data-item], .tablet-touch)')
    ) {
      pointer = { clientX: e.clientX, clientY: e.clientY };
      lastPick = -Infinity;
      redraw();
    } else stopHover();
    if (press?.id === e.pointerId && e.buttons) {
      if (!inReach(press.item)) return cancelPress();
      const dx = e.clientX - press.x,
        dy = e.clientY - press.y;
      if (!press.spinning && Math.hypot(dx, dy) <= 5) return;
      if (press.item?.spinBy) {
        if (!press.spinning) press.item.beginSpin();
        press.spinning = press.dragged = true;
        press.item.spinBy(dx, e.timeStamp - press.time);
        Object.assign(press, { x: e.clientX, y: e.clientY, time: e.timeStamp });
        redraw();
        return;
      }
      press = null;
    }
  });
  surface.addEventListener('pointerup', (e) => {
    if (press?.id === e.pointerId) endSpin();
  });
  surface.addEventListener('pointerleave', (e) => {
    stopHover();
    // Touch leaves the surface on lift, before its compatibility click arrives.
    if (e.pointerType === 'mouse' && (!e.buttons || !press?.item?.spinBy)) cancelPress();
  });
  surface.addEventListener('lostpointercapture', endSpin);
  function reset() {
    cancelPress();
    stopHover();
  }
  surface.addEventListener('pointercancel', reset);
  surface.addEventListener(
    'click',
    (e) => {
      if (!activate || !enabled()) return;
      const button = e.target.closest('[data-item]');
      const point = new T.Vector3();
      let item;
      if (e.detail === 0 && button) {
        itemRoot().traverseVisible((node) => {
          if (node.userData.palaceItem === button.dataset.object) item = node;
        });
      } else if (press?.item && !press.dragged) {
        const hit = itemAtPointer(e.clientX, e.clientY, point);
        if (hit === press.item) item = hit;
      }
      press = null;
      if (!button && !item) return;
      // The projected HTML button also serves touch and keyboard. Desktop
      // mouse clicks use the visible geometry inside the item's reach.
      e.stopPropagation();
      e.preventDefault();
      if (inReach(item)) activate(item, button || surface, e.detail ? point : undefined);
    },
    true
  );
  surface.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.matches('.walk-track') || !enabled() || !activate) return;
    const rect = renderer.domElement.getBoundingClientRect(),
      point = new T.Vector3();
    const item = itemAtPointer(rect.left + rect.width / 2, rect.top + rect.height / 2, point);
    if (item) {
      e.preventDefault();
      activate(item, e.target, point);
    }
  });
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset);
  return {
    reset,
    inReach,
    ownsDrag: (id) => press?.id === id && Boolean(press.item?.spinBy),
    draw(time = performance.now()) {
      if (!enabled()) {
        stopHover();
        return;
      }
      nearby.clear();
      const eye = viewpoint();
      itemRoot().traverseVisible((node) => {
        if (node.userData.palaceItem && modelInReach(eye, node)) nearby.add(node);
      });
      if (canFocus()) updateHover(performance.now());
      else stopHover();
      if (!nearby.size) return;
      drawOutline ??= outlinePass(renderer, camera, depth);
      drawOutline(activeScene(), nearby);
    }
  };
}
