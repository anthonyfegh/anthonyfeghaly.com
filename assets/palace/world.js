import * as T from './vendor/three.module.min.js';
import { clickWalk } from './click-walk.js';
import { itemInspection } from './item-inspect.js';
import { itemInteraction } from './item-interaction.js';
import { countryside, lightCountry } from './countryside.js';
import { aimGardenCamera } from './garden-path.js';
import { film } from './film.js';
import { soundscape } from './soundscape.js';
import { nightClock } from './night.js';
import { oliCameraTake, oliCameraLock } from './oli-camera.js';
import { buildGrounds } from './grounds.js';
import { district } from './grounds-layout.js';

export function createWorld(host, navigation) {
  const renderer = new T.WebGLRenderer({
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance'
  });
  const gl = renderer.getContext();
  const details = gl.getExtension('WEBGL_debug_renderer_info');
  const software =
    details &&
    /SwiftShader|llvmpipe|Software Renderer|WARP/i.test(gl.getParameter(details.UNMASKED_RENDERER_WEBGL));
  const { draw: drawScene, depth } = film(renderer, software);
  renderer.shadowMap.enabled = !software;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  host.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.045, 260);
  scene.fog = new T.FogExp2('#47588b', 0.0138);
  const hemi = new T.HemisphereLight('#99bafb', '#aa788c', 1.0);
  const moon = new T.DirectionalLight('#b0d7ff', 1.5),
    rim = new T.DirectionalLight('#ffd1ac', 0.6);
  moon.castShadow = true;
  Object.assign(moon.shadow.camera, { left: -24, right: 24, top: 25, bottom: -25, near: 0.5, far: 78 });
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.normalBias = 0.027;
  moon.shadow.bias = -0.00015;
  moon.target.position.set(0, 0, 13);
  moon.position.set(10, 22, -9);
  rim.position.set(-5, 5, 11);
  scene.add(hemi, moon, moon.target, rim);
  const setting = countryside(software);
  scene.add(setting.group);
  const root = host.parentElement,
    calm = matchMedia('(prefers-reduced-motion: reduce)'),
    clock = nightClock();
  const compass = root.querySelector('.needle');
  const ambience = soundscape(root, redraw);
  let bearing;
  let visible = false,
    raf = 0,
    timer = 0,
    last = 0,
    shadowsReady = false,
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
      ambience.cue('oli-entrance');
      guard.showModal();
    },
    ownsDrag: (id) => interaction.ownsDrag(id),
    save: navigation.save,
    redraw,
    calm
  });
  const interaction = itemInteraction({
    surface: root,
    renderer,
    scene,
    camera,
    depth,
    enabled,
    redraw,
    focus: walking.focusOn,
    canFocus: () => !walking.enRoute && !walking.manual,
    itemRoot: () => setting.group,
    activate(item, button, point) {
      walking.cancel();
      root.dataset.walkUsed = '';
      ambience.cue(item.userData.palaceItem);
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
  const grounds = buildGrounds(setting.group, navigation.catalog, redraw, setting.kit);
  setting.items.push(grounds.globe);
  setting.kit.flora.finish();
  setting.kit.finish();
  let pose;
  function resize() {
    const w = Math.max(1, host.clientWidth),
      h = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(
      Math.min(1.6, devicePixelRatio || 1, Math.sqrt((software ? 343000 : 2390000) / (w * h)))
    );
    renderer.setSize(w, h, false);
    const narrow = 1 - T.MathUtils.smoothstep(w / h, 0.55, 1.45);
    pose = {
      eye: new T.Vector3(0.26, 1.685, 22.82 + 1.6 * narrow),
      at: new T.Vector3(-1.11 - narrow * 0.41, 1.845, 12.35),
      fov: 59 + 25 * narrow,
      offsetX: 0,
      offsetY: 0
    };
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
    const heading = Math.atan2(camera.matrixWorld.elements[8], camera.matrixWorld.elements[10]);
    if (bearing !== heading) {
      compass.style.setProperty('--north', heading + 'rad');
      bearing = heading;
    }
    ambience.mix(camera.position, -heading, walking.enRoute && !greeting && !inspection.active, walking.pace);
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
    lightCountry(setting, hemi, moon, rim, seconds);
    if (!shadowsReady) {
      renderer.shadowMap.needsUpdate = true;
      shadowsReady = true;
    }
    const playing = grounds.advance(time, dt, calm.matches, camera);
    setting.rug.setWeaveDetail(
      !!greeting ||
        inspection.id === 'olivio' ||
        (Math.abs(camera.position.x) < 5.35 && Math.abs(camera.position.z - setting.rug.position.z) < 8.6)
    );
    // The globe cruises even when it is on the other side of the village.
    // Only foreground motion should hold the entire scene at the display rate.
    let moving = false;
    for (const item of setting.items) {
      if (
        item.advance?.(time, !calm.matches, camera.position) &&
        (item !== grounds.globe || Math.abs(item.spinSpeed) > 0.25)
      )
        moving = true;
    }
    drawScene(scene, inspection.frame(time));
    interaction.draw(time);
    if (walking.moving || greeting || inspection.moving || playing || moving) redraw();
    else if (!calm.matches) timer = setTimeout(redraw, 23);
    else if (ambience.playing) timer = setTimeout(redraw, 150);
  }
  function redraw() {
    if (visible && !document.hidden && !raf) raf = requestAnimationFrame(draw);
  }
  function setVisible(on) {
    visible = on;
    ambience.show(on);
    if (on) redraw();
    else {
      grounds.stop();
      endGreeting();
      walking.suspend();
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
      drawScene(scene, inspection.frame(performance.now()));
      ctx.drawImage(renderer.domElement, 0, 0, w, h);
    }
  };
}
