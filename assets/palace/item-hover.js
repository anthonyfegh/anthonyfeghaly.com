import * as T from './vendor/three.module.min.js';
import { itemHologram } from './item-hologram.js';

const glowDuration = 560;

function itemOf(node) {
  for (; node; node = node.parent) {
    if (node.userData.palaceItem) return node;
  }
  return null;
}

// Render the visible silhouette into a mask. Scenery writes black at its
// actual depth, so an item behind a wall cannot shine through it.
function outlinePass(renderer, scene, camera) {
  const size = new T.Vector2(), clear = new T.Color();
  const mask = new T.WebGLRenderTarget(1, 1, { minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const skip = new T.MeshBasicMaterial({ visible: false });
  const variants = new WeakMap();
  function maskMaterial(source, selected) {
    if (!source.visible || (source.transparent && source.opacity === 0) || (!selected && !source.depthWrite)) return skip;
    let pair = variants.get(source);
    if (!pair) variants.set(source, pair = []);
    const key = Number(selected);
    if (!pair[key]) {
      pair[key] = new T.MeshBasicMaterial({ color: selected ? 0xffffff : 0, fog: false, toneMapped: false });
      // Keep cutouts, but ignore the printed colours on the object's surface.
      pair[key].onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>',
          '#include <alphatest_fragment>\ndiffuseColor.rgb = diffuse;');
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
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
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
  return (selected, strength) => {
    renderer.getSize(size);
    mask.setSize(size.x, size.y);
    ink.uniforms.pixel.value.set(1 / size.x, 1 / size.y);
    ink.uniforms.strength.value = strength;
    const background = scene.background, target = renderer.getRenderTarget();
    const autoClear = renderer.autoClear, alpha = renderer.getClearAlpha();
    renderer.getClearColor(clear);
    const originals = [];
    try {
      scene.traverseVisible(node => {
        if (!node.material) return;
        const source = node.material;
        originals.push([node, source]);
        const belongs = !node.userData.inspectionDecoration && itemOf(node) === selected;
        const replace = m => maskMaterial(m, belongs);
        node.material = !node.isMesh ? skip : Array.isArray(source) ? source.map(replace) : replace(source);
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
    try { renderer.render(overlay, overlayCamera); }
    finally { renderer.autoClear = autoClear; }
  };
}

// A view supplies its event surface and normal redraw scheduler. All model
// ownership and the sequence from outline to held label live here, once.
export function itemHover({ surface, renderer, scene, camera, enabled, redraw, activate }) {
  const desktop = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ray = new T.Raycaster(), cursor = new T.Vector2(), pointer = new T.Vector2();
  const hologram = itemHologram(surface, renderer.domElement);
  let tracking = false;
  let current = null, start = null, drawOutline, pickFrame = 0;
  function change(next) {
    if (next === current) return;
    const wasFlashing = start !== null;
    hologram.hide();
    current = next;
    start = next ? performance.now() : null;
    if (next || wasFlashing) redraw();
  }
  function reset() {
    tracking = false;
    cancelAnimationFrame(pickFrame);
    pickFrame = 0;
    change(null);
  }
  function hitVisible(hit, isBlocker) {
    const source = hit.object.material;
    const mat = Array.isArray(source) ? source[hit.face.materialIndex] : source;
    if (!mat?.visible || (mat.transparent && mat.opacity === 0) || (isBlocker && !mat.depthWrite)) return false;
    const planes = mat.clippingPlanes;
    if (!planes?.length) return true;
    const clipped = plane => plane.distanceToPoint(hit.point) < 0;
    return !(mat.clipIntersection ? planes.every(clipped) : planes.some(clipped));
  }
  function itemAtPointer(x = pointer.x, y = pointer.y, point) {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height || !surface.contains(document.elementFromPoint(x, y))) return null;
    cursor.set(2 * (x - rect.left) / rect.width - 1, 1 - 2 * (y - rect.top) / rect.height);
    if (Math.abs(cursor.x) > 1 || Math.abs(cursor.y) > 1) return null;
    ray.layers.mask = camera.layers.mask;
    ray.setFromCamera(cursor, camera);
    ray.far = Infinity;
    const items = [], scenery = [];
    scene.traverseVisible(node => {
      if (node.isMesh && camera.layers.test(node.layers)) (itemOf(node) ? items : scenery).push(node);
    });
    const first = ray.intersectObjects(items, false).find(hit => hitVisible(hit, false));
    if (!first) return null;
    ray.far = first.distance - 0.0001;
    const blocked = ray.intersectObjects(scenery, false).some(hit => hitVisible(hit, true));
    if (!blocked && point) point.copy(first.point);
    return blocked ? null : itemOf(first.object);
  }
  function queuePick() {
    if (!tracking || pickFrame) return;
    pickFrame = requestAnimationFrame(() => {
      pickFrame = 0;
      if (enabled()) change(itemAtPointer());
      else reset();
    });
  }
  let press = null, pointerType;
  function endSpin() {
    if (!press?.spinning) return;
    press.item.endSpin(performance.now() - press.time);
    press.spinning = false;
    redraw();
  }
  function cancelPress() { endSpin(); press = null; reset(); }
  surface.addEventListener('pointerdown', e => {
    cancelPress();
    pointerType = e.pointerType;
    if (!activate || e.pointerType !== 'mouse' || !desktop.matches || e.button !== 0 || !enabled()) return;
    const item = itemAtPointer(e.clientX, e.clientY);
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, item };
    if (item?.spinBy) e.target.setPointerCapture(e.pointerId);
  });
  surface.addEventListener('pointermove', e => {
    if (press?.id === e.pointerId && e.buttons) {
      if (!enabled()) return cancelPress();
      const dx = e.clientX - press.x, dy = e.clientY - press.y;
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
    if (!desktop.matches || e.pointerType !== 'mouse' || e.buttons || !enabled()) return reset();
    pointer.set(e.clientX, e.clientY);
    tracking = true;
    queuePick();
  });
  surface.addEventListener('pointerup', e => { if (press?.id === e.pointerId) endSpin(); });
  surface.addEventListener('pointerleave', e => {
    if (!e.buttons || !press?.item?.spinBy) cancelPress();
  });
  surface.addEventListener('lostpointercapture', endSpin);
  surface.addEventListener('pointercancel', cancelPress);
  surface.addEventListener('click', e => {
    if (!activate || !enabled() || !desktop.matches || (e.detail && (e.pointerType || pointerType) !== 'mouse')) return;
    const button = e.target.closest('[data-item]');
    const point = new T.Vector3();
    let item;
    if (e.detail === 0 && button) {
      scene.traverseVisible(node => { if (node.userData.palaceItem === button.dataset.object) item = node; });
    } else if (press?.item && !press.dragged) {
      const hit = itemAtPointer(e.clientX, e.clientY, point);
      if (hit === press.item) item = hit;
    }
    press = null;
    if (!button && !item) return;
    // The projected HTML button also serves touch and keyboard. Desktop
    // mouse clicks use the same visible silhouette as the hover.
    e.stopPropagation();
    e.preventDefault();
    if (item) { reset(); activate(item, button || surface, e.detail ? point : undefined); }
  }, true);
  window.addEventListener('blur', cancelPress);
  document.addEventListener('scroll', () => {
    if (current) redraw();
    else queuePick();
  }, { capture: true, passive: true });
  document.addEventListener('visibilitychange', cancelPress);
  return {
    reset: cancelPress,
    ownsDrag: id => press?.id === id && Boolean(press.item?.spinBy),
    draw(time) {
      if (!tracking) return false;
      if (!enabled()) { reset(); return false; }
      // Recheck the rendered pose even with a stationary mouse (turntable,
      // zoom or a moving item). Static views need no extra frames to hold text.
      change(itemAtPointer());
      if (!current) return false;
      const age = start === null ? glowDuration : Math.max(0, time - start);
      if (age >= glowDuration) {
        start = null;
        hologram.show(current, camera, pointer);
        return false;
      }
      const rise = T.MathUtils.smoothstep(age, 0, 85);
      const fade = 1 - T.MathUtils.smoothstep(age, 85, glowDuration);
      drawOutline ??= outlinePass(renderer, scene, camera);
      drawOutline(current, rise * fade * (calm.matches ? 0.5 : 0.9));
      return true;
    }
  };
}
