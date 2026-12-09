import * as T from './vendor/three.module.min.js';
import { clickWalk } from './click-walk.js';
import { itemInspection } from './item-inspect.js';
import { itemInteraction } from './item-interaction.js';
import { seeded, staticMesh } from './geometry.js';
import { makeHouse } from './model.js';
import { countryside, lightCountry } from './countryside.js';
import { gardenPose, aimGardenCamera, patioArrival } from './garden-path.js';
import { nightClock } from './night.js';
import { oliCameraTake, oliCameraLock } from './oli-camera.js';
import { buildGrounds } from './grounds.js';
import { district } from './grounds-layout.js';

// Mineral flecks and overlapping coats of limewash. The material uses a second
// UV channel so the original branded artwork can retain its own mapping.
function limewash() {
  const random = seeded(962),
    paper = document.createElement('canvas');
  paper.width = paper.height = 192;
  const ctx = paper.getContext('2d'),
    im = ctx.createImageData(192, 192);
  for (let y = 0; y < 192; y++)
    for (let x = 0; x < 192; x++) {
      const u = (x * Math.PI) / 96,
        v = (y * Math.PI) / 96;
      const wash = 246 + 2.6 * Math.sin(u + 2 * Math.sin(v)) + 2.7 * Math.cos(2 * v + Math.sin(3 * u));
      const grain = wash + (random() - 0.5) * 8 - (random() < 0.017 ? 11 : 0);
      const i = 4 * (x + y * 192);
      im.data[i] = grain;
      im.data[i + 1] = grain;
      im.data[i + 2] = grain;
      im.data[i + 3] = 255;
    }
  ctx.putImageData(im, 0, 0);
  const texture = new T.CanvasTexture(paper);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.colorSpace = T.SRGBColorSpace;
  texture.channel = 1;
  return texture;
}

function cottage() {
  const group = new T.Group();
  const stone = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: T.DoubleSide });
  const plaster = stone.clone();
  plaster.map = limewash();
  for (const [part, surfaces] of makeHouse().entries()) {
    const weathered = [0, 1, 2, 5, 12].includes(part);
    const mesh = staticMesh({ surfaces }, weathered ? plaster : stone);
    if (weathered) {
      const { position, normal } = mesh.geometry.attributes,
        uv = [];
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i),
          y = position.getY(i),
          z = position.getZ(i);
        if (Math.abs(normal.getY(i)) > 0.68) uv.push(x * 0.83, z * 0.83);
        else uv.push((Math.abs(normal.getX(i)) > 0.68 ? z : x) * 0.83, y * 0.83);
      }
      mesh.geometry.setAttribute('uv1', new T.Float32BufferAttribute(uv, 2));
    }
    mesh.castShadow = true;
    group.add(mesh);
  }
  return group;
}

export function createWorld(host, navigation) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  host.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.045, 260);
  scene.fog = new T.Fog('#34394a', 32, 145);
  const hemi = new T.HemisphereLight('#a1b4d7', '#796d70', 0.5);
  const moon = new T.DirectionalLight('#b6c9eb', 0.8),
    rim = new T.DirectionalLight('#a5c4dc', 0.72);
  moon.castShadow = true;
  Object.assign(moon.shadow.camera, { left: -24, right: 24, top: 25, bottom: -25, near: 0.5, far: 78 });
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.normalBias = 0.027;
  moon.shadow.bias = -0.00015;
  scene.add(hemi, moon, rim, cottage());
  const setting = countryside();
  scene.add(setting.group);
  const root = host.parentElement,
    calm = matchMedia('(prefers-reduced-motion: reduce)'),
    clock = nightClock();
  let visible = false,
    raf = 0,
    timer = 0,
    last = 0,
    shadowTime = -10,
    area = null,
    greeting = null,
    pendingItem = null;
  let greeted = false;
  try {
    greeted = sessionStorage.getItem('palace.oliEntrance.seen') === '1';
  } catch {}
  const guard = oliCameraLock(root);
  const inspection = itemInspection(renderer.domElement, camera, redraw);
  const enabled = () =>
    visible &&
    !document.hidden &&
    !greeting &&
    !inspection.active &&
    root.dataset.phase === 'ready' &&
    !document.querySelector('dialog[open],.mode-curtain') &&
    !root.querySelector('.grounds-map[open]');
  const walking = clickWalk({
    root,
    camera,
    canvas: renderer.domElement,
    scene: () => scene,
    room: () => 'patio',
    enabled,
    changed(eye) {
      if (greeted || calm.matches || eye.z <= 12.5 || eye.z >= 14.4 || Math.abs(eye.x) >= 1.55) return;
      greeted = true;
      try {
        sessionStorage.setItem('palace.oliEntrance.seen', '1');
      } catch {}
      interaction.reset();
      walking.showMark(false);
      greeting = oliCameraTake(setting.rug);
      guard.showModal();
    },
    save: navigation.save,
    redraw,
    calm
  });
  const interaction = itemInteraction({
    surface: root,
    renderer,
    scene,
    camera,
    enabled,
    redraw,
    focus: walking.focusOn,
    itemRoot: () => setting.group,
    activate(item, button, point) {
      walking.cancel();
      if (item.userData.use) item.userData.use();
      else inspection.open(item, button, point);
      redraw();
    }
  });
  root.querySelector('.grounds-map').addEventListener('toggle', (event) => {
    if (event.currentTarget.open) {
      walking.cancel();
      interaction.reset();
      navigation.save();
    }
    redraw();
  });
  const grounds = buildGrounds(setting.group, navigation.catalog, redraw);
  let pose;
  function resize() {
    const w = Math.max(1, host.clientWidth),
      h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    pose = gardenPose(patioArrival, w / h);
    const desktop = T.MathUtils.smoothstep(w, 700, 1200) * T.MathUtils.smoothstep(h, 440, 620);
    const wide = T.MathUtils.clamp(T.MathUtils.radToDeg(2 * Math.atan(h / 1280)), 65, 78);
    pose.fov = T.MathUtils.lerp(pose.fov, Math.max(pose.fov, wide), desktop);
    redraw();
  }
  function restore(saved, item) {
    inspection.reset();
    interaction.reset();
    resize();
    walking.setPose(pose, saved);
    pendingItem = item;
    redraw();
  }
  function endGreeting() {
    if (!greeting) return;
    greeting = null;
    setting.rug.resetEntrance();
    walking.showMark(true);
    if (guard.open) guard.close();
  }
  function draw(time) {
    raf = 0;
    clearTimeout(timer);
    if (!visible || document.hidden) return;
    const dt = Math.min(100, time - last);
    last = time;
    if (!greeting && !inspection.active) walking.update(time);
    walking.aim(pose);
    aimGardenCamera(camera, pose, host.clientWidth, host.clientHeight);
    if (greeting && !greeting(camera, time)) endGreeting();
    const next = district(pose.eye.x, pose.eye.z);
    if (next !== area) {
      area = next;
      navigation.place(next);
    }
    if (pendingItem) {
      const item = setting.items.find((i) => i.userData.palaceItem === pendingItem);
      pendingItem = null;
      if (interaction.inReach(item)) inspection.open(item, root);
    }
    const seconds = calm.matches ? 0 : clock(time);
    lightCountry(setting, scene, hemi, moon, rim, seconds);
    setting.setGardenLights(1);
    if (Math.abs(shadowTime - seconds) > 0.75) {
      renderer.shadowMap.needsUpdate = true;
      shadowTime = seconds;
    }
    const playing = grounds.advance(time, dt, calm.matches, camera.position);
    let moving = false;
    for (const item of setting.items) if (item.advance?.(time, !calm.matches, camera.position)) moving = true;
    renderer.render(scene, inspection.frame(time));
    interaction.draw(time);
    if (walking.moving || greeting || inspection.moving || playing) redraw();
    else if (!calm.matches) timer = setTimeout(redraw, moving ? 32 : 80);
  }
  function redraw() {
    if (visible && !document.hidden && !raf) raf = requestAnimationFrame(draw);
  }
  function setVisible(on) {
    visible = on;
    if (on) redraw();
    else {
      grounds.stop();
      endGreeting();
      walking.cancel();
      interaction.reset();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }
  resize();
  walking.setPose(pose);
  root.dataset.freeWalk = '';
  new ResizeObserver(resize).observe(host);
  calm.addEventListener('change', redraw);
  import.meta.palaceReview?.(() =>
    visible && !inspection.active && !greeting ? { scene, camera, room: area } : null
  );
  return {
    restore,
    setVisible,
    freePose: walking.snapshot,
    resetInspection: inspection.reset,
    get inspectedItem() {
      return inspection.id;
    },
    get area() {
      return area;
    },
    travel(p) {
      inspection.reset();
      interaction.reset();
      walking.travel(p);
      redraw();
    },
    capture(ctx, w, h) {
      renderer.render(scene, inspection.frame(performance.now()));
      ctx.drawImage(renderer.domElement, 0, 0, w, h);
    }
  };
}
