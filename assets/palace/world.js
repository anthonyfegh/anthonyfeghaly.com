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
import { buildCottage } from './cottage.js';
import { cottageStart, outsideStep, roomStop } from './cottage-plan.js';
import { throughDoor } from './threshold.js';
import { bind } from './venue.js';
import { district } from './grounds-layout.js';

export function createWorld(host, navigation) {
  let firstDraw;
  const firstFrame = new Promise((resolve) => {
    firstDraw = resolve;
  });
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance'
  });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({ canvas, context: gl });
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
  const mist = new T.FogExp2('#47588b', 0.0138);
  const outdoors = new T.Group();
  scene.add(outdoors);
  let cottage,
    setting,
    grounds,
    indoors = false,
    passage;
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
  outdoors.add(hemi, moon, moon.target, rim);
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
    !passage &&
    !inspection.active &&
    root.dataset.phase === 'ready' &&
    !document.querySelector('dialog[open],.mode-curtain') &&
    !root.querySelector('.grounds-map[open]');
  const walking = clickWalk({
    root,
    camera,
    canvas: renderer.domElement,
    scene: () => scene,
    room: () => (indoors ? 'cottage' : 'patio'),
    enabled,
    changed(eye) {
      if (indoors || greeted || calm.matches || eye.z <= 12.5 || eye.z >= 14.4 || Math.abs(eye.x) >= 1.55)
        return;
      greeted = true;
      try {
        sessionStorage.setItem('palace.oliEntrance.seen', '1');
      } catch {}
      interaction.reset();
      walking.showMark(false);
      greeting = oliCameraTake(setting.rug);
      ambience.cue('oli-entrance');
      guard.setAttribute('aria-label', 'Oli on the patio');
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
    itemRoot: () => (indoors ? cottage.group : setting.group),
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
  function prepare(inside) {
    if (inside && !cottage) {
      cottage = buildCottage(redraw, navigation.catalog);
      scene.add(cottage.group);
      const door = bind(cottage.door, 'outside', () => cross(false));
      door.userData.walkTo = roomStop('outside');
      door.userData.itemLabel = 'The village';
    } else if (!inside && !setting) {
      setting = countryside(software);
      outdoors.add(setting.group);
      grounds = buildGrounds(setting.group, navigation.catalog, redraw, setting.kit);
      setting.items.push(grounds.globe);
      setting.kit.flora.finish();
      setting.kit.finish();
      const door = bind(setting.door, 'inside', () => cross(true));
      door.userData.walkTo = { ...outsideStep, yaw: 0, pitch: -0.11, title: 'The sitting room' };
      door.userData.itemLabel = 'The sitting room';
    }
  }
  function chooseScene(inside) {
    prepare(inside);
    if (inside) grounds?.stop();
    indoors = inside;
    scene.fog = indoors ? null : mist;
    outdoors.visible = !indoors;
    if (cottage) {
      cottage.group.visible = indoors;
      cottage.visible(visible && indoors);
    }
    shadowsReady = false;
  }
  function endPassage() {
    if (!passage) return;
    passage.dispose();
    passage = null;
    if (guard.open) guard.close();
  }
  function cross(inside, onward) {
    walking.cancel();
    interaction.reset();
    const destination = inside ? cottageStart : outsideStep;
    const enter = () => {
      endPassage();
      restore(destination);
      if (onward) walking.travel(onward);
      navigation.place(inside ? 'cottage' : 'patio');
      navigation.save();
    };
    if (calm.matches || !visible) return enter();
    const door = indoors ? cottage.door : setting.door;
    prepare(inside);
    const frame = throughDoor(
      renderer,
      scene,
      camera,
      door,
      destination,
      fieldOfView(inside),
      (preview, nextCamera) => {
        const showRoom = preview ? inside : indoors;
        outdoors.visible = !showRoom;
        cottage.group.visible = showRoom;
        scene.fog = showRoom ? null : mist;
        renderer.shadowMap.needsUpdate = true;
        if (!preview) return;
        const time = performance.now();
        if (inside) cottage.advance(time, false);
        else updateGrounds(time, 0, nextCamera);
      }
    );
    passage = { ...frame, enter };
    guard.setAttribute('aria-label', inside ? 'Entering the sitting room' : 'Stepping outside');
    guard.showModal();
    redraw();
  }
  function fieldOfView(inside) {
    const aspect = host.clientWidth / Math.max(1, host.clientHeight);
    return 59 + (inside ? 22 : 25) * (1 - T.MathUtils.smoothstep(aspect, 0.55, 1.45));
  }
  let pose;
  function resize() {
    const w = Math.max(1, host.clientWidth),
      h = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(
      Math.min(1.6, devicePixelRatio || 1, Math.sqrt((software ? 343000 : 2390000) / (w * h)))
    );
    renderer.setSize(w, h, false);
    const narrow = 1 - T.MathUtils.smoothstep(w / h, 0.55, 1.45);
    pose = indoors
      ? {
          eye: new T.Vector3(0, 1.62, 2.16),
          at: new T.Vector3(-0.2, 1.04, -2.5),
          fov: fieldOfView(true),
          offsetX: 0,
          offsetY: 0
        }
      : {
          eye: new T.Vector3(0.26, 1.685, 22.82 + 1.6 * narrow),
          at: new T.Vector3(-1.11 - narrow * 0.41, 1.845, 12.35),
          fov: fieldOfView(false),
          offsetX: 0,
          offsetY: 0
        };
    redraw();
  }
  function restore(saved, item) {
    endPassage();
    inspection.reset();
    interaction.reset();
    endGreeting();
    chooseScene(saved?.room === 'cottage');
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
    if (!greeting && !passage && !inspection.active) walking.update(time);
    walking.aim(pose);
    aimGardenCamera(camera, pose, host.clientWidth, host.clientHeight);
    if (greeting && !greeting(camera, time)) endGreeting();
    if (passage?.step(dt)) return passage.enter();
    const heading = Math.atan2(camera.matrixWorld.elements[8], camera.matrixWorld.elements[10]);
    if (bearing !== heading) {
      compass.style.setProperty('--north', heading + 'rad');
      bearing = heading;
    }
    ambience.mix(
      camera.position,
      -heading,
      walking.enRoute && !greeting && !inspection.active,
      walking.pace,
      indoors
    );
    const next = indoors ? 'cottage' : district(pose.eye.x, pose.eye.z);
    if (next !== area) {
      area = next;
      navigation.place(next);
    }
    if (pendingItem) {
      const item = (indoors ? cottage : setting).items.find((i) => i.userData.palaceItem === pendingItem);
      pendingItem = null;
      if (interaction.inReach(item)) inspection.open(item, root);
    }
    if (!shadowsReady) {
      renderer.shadowMap.needsUpdate = true;
      shadowsReady = true;
    }
    const playing = indoors ? false : updateGrounds(time, dt);
    if (indoors) cottage.advance(time, calm.matches);
    drawScene(scene, inspection.frame(time));
    if (firstDraw) {
      firstDraw();
      firstDraw = null;
    }
    interaction.draw(time);
    if (passage || walking.moving || greeting || inspection.moving || playing) redraw();
    else if (!calm.matches) timer = setTimeout(redraw, 23);
    else if (ambience.playing) timer = setTimeout(redraw, 150);
  }
  function updateGrounds(time, dt, view = camera) {
    const seconds = calm.matches ? 0 : clock(time);
    lightCountry(setting, hemi, moon, rim, seconds);
    const playing = grounds.advance(time, dt, calm.matches, view);
    setting.rug.setWeaveDetail(
      !!greeting ||
        inspection.id === 'olivio' ||
        (Math.abs(view.position.x) < 5.35 && Math.abs(view.position.z - setting.rug.position.z) < 8.6)
    );
    // The globe cruises even when it is on the other side of the village.
    // Only foreground motion should hold the entire scene at the display rate.
    let moving = false;
    for (const item of setting.items) {
      if (
        item.advance?.(time, !calm.matches, view.position) &&
        (item !== grounds.globe || Math.abs(item.spinSpeed) > 0.25)
      )
        moving = true;
    }
    return playing || moving;
  }
  function redraw() {
    if (visible && !document.hidden && !raf) raf = requestAnimationFrame(draw);
  }
  function setVisible(on) {
    visible = on;
    ambience.show(on);
    cottage?.visible(on && indoors);
    if (on) redraw();
    else {
      grounds?.stop();
      endPassage();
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
    visible && !inspection.active && !greeting && !passage ? { scene, camera, room: area } : null
  );
  return {
    firstFrame,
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
      if ((p.room === 'cottage') !== indoors) {
        const door = indoors ? cottage.door : setting.door;
        const enter = () => cross(!indoors, p.title ? p : undefined);
        if (calm.matches) return enter();
        return walking.travel(door.userData.walkTo, enter);
      }
      walking.travel(p);
      redraw();
    },
    capture(ctx, w, h) {
      drawScene(scene, inspection.frame(performance.now()));
      ctx.drawImage(renderer.domElement, 0, 0, w, h);
    }
  };
}
