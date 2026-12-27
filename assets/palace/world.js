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
import { nightShift } from './night-shift.js';
import { cardGame } from './card-game.js';
import { company } from './company/company.js';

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
    games = {},
    game = null,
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
    pendingItem = null,
    pendingGame = null,
    sharp = 1;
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
    !game &&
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
    pushed(eye, dx, dz, dt) {
      if (!indoors && grounds.portal.press(eye, dx, dz, dt)) begin('dawn');
    },
    ownsDrag: (id) => interaction.ownsDrag(id),
    someone: (x, y) => folk.at(x, y),
    greet: () => folk.greet(),
    save: navigation.save,
    redraw,
    calm
  });
  const folk = company({
    root,
    camera,
    canvas: renderer.domElement,
    scene,
    calm,
    redraw,
    enabled,
    where: () => walking.snapshot(),
    cue: ambience.cue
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
    // Somebody is standing in front of it, and a click is meant for them.
    veiled: (ray, distance) => folk.along?.(ray, distance),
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
      folk.settle('cottage', cottage.group);
      const door = bind(cottage.door, 'outside', () => cross(false));
      door.userData.walkTo = roomStop('outside');
      door.userData.itemLabel = 'The village';
    } else if (!inside && !setting) {
      setting = countryside(software);
      outdoors.add(setting.group);
      grounds = buildGrounds(setting.group, navigation.catalog, redraw, setting.kit, ambience.cue);
      setting.items.push(grounds.globe);
      setting.kit.flora.finish();
      setting.kit.finish();
      folk.settle('patio', outdoors, setting.kit.atlas);
      const { portal, table } = grounds,
        leave = () => navigation.play(null),
        view = {
          root,
          renderer,
          scene,
          setting,
          hemi,
          moon,
          rim,
          mist,
          calm,
          software,
          light: () => lightCountry(setting, hemi, moon, rim, calm.matches ? 0 : clock(performance.now())),
          draw: (eye) => drawScene(scene, eye),
          sharpen(amount) {
            sharp = amount;
            resize();
          },
          leave
        },
        shift = nightShift({ host, portal, redraw, view }),
        cards = cardGame({ host, calm, redraw, leave });
      // Two games, and how to get into them and out again.
      games = {
        dawn: {
          play: shift,
          into: (wait) => portal.fall(camera, wait),
          from: () => [...portal.landing, camera.fov],
          back: () => portal.rise(camera),
          says: ['Falling into the oil', 'Climbing out of the oil']
        },
        meridian: {
          play: cards,
          into: (wait) => table.sit(camera, host, wait),
          back: () => table.stand(camera, host),
          says: ['Taking a seat', 'Getting up from the table']
        }
      };
      portal.item.userData.use = () => begin('dawn');
      table.item.userData.use = () => begin('meridian');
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
      if (onward) walking.travel(onward, onward.play && (() => begin(onward.play)));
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
  // Down into the oil, or onto a seat at the stone table. Anyone who asked for
  // less motion is simply there.
  function begin(id) {
    if (indoors || passage || game) return;
    walking.cancel();
    interaction.reset();
    navigation.save();
    const next = games[id],
      { play } = next,
      wait = { ready: () => play.ready, lost: () => play.lost };
    play.hurry();
    const enter = () => {
      const from = calm.matches ? undefined : next.from?.(),
        loud = ambience.playing;
      endPassage();
      if (!play.ready) {
        walking.notice(
          play.crashed
            ? 'The game stopped working. Reload the page to try again.'
            : 'The game didn’t load. Check your connection and try again.'
        );
        navigation.play(null);
        return redraw();
      }
      navigation.play(id);
      grounds.stop();
      ambience.show(false);
      game = next;
      folk.play(id);
      play.start({ loud, from });
      redraw();
    };
    passage = calm.matches
      ? { step: () => wait.ready() || wait.lost(), dispose() {}, enter }
      : { ...next.into(wait), enter };
    guard.setAttribute('aria-label', next.says[0]);
    guard.showModal();
    redraw();
  }
  // And back to the spot where they were standing.
  function comeBack({ back, says }) {
    guard.setAttribute('aria-label', says[1]);
    guard.showModal();
    passage = {
      ...back(),
      enter() {
        endPassage();
        redraw();
      }
    };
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
      Math.min(1.6, devicePixelRatio || 1, Math.sqrt((software ? 343000 : 2390000) / (w * h))) * sharp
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
    for (const { play } of Object.values(games)) play.resize(w, h);
    redraw();
  }
  function restore(saved, item, id) {
    const played = game;
    endGame();
    endPassage();
    inspection.reset();
    interaction.reset();
    endGreeting();
    chooseScene(saved?.room === 'cottage');
    resize();
    walking.setPose(pose, saved);
    pendingItem = item;
    // Long enough to see where you are before it starts.
    pendingGame = id ? { id, wait: 900 } : null;
    if (played && !indoors && !calm.matches) comeBack(played);
    redraw();
  }
  function endGame() {
    if (!game) return;
    const { play } = game;
    game = null;
    folk.play(null);
    play.stop();
    sharp = 1;
    ambience.show(visible);
    if (play.crashed) walking.notice('The game stopped working. Reload the page to try again.');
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
    if (game) {
      game.play.frame(dt / 1000);
      return redraw();
    }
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
    if (pendingGame && !passage && (pendingGame.wait -= dt) <= 0) {
      const { id } = pendingGame;
      pendingGame = null;
      begin(id);
    }
    if (!shadowsReady) {
      renderer.shadowMap.needsUpdate = true;
      shadowsReady = true;
    }
    const playing = indoors ? false : updateGrounds(time, dt);
    if (indoors) cottage.advance(time, calm.matches);
    const others = folk.frame(time, dt);
    drawScene(scene, inspection.frame(time));
    if (firstDraw) {
      firstDraw();
      firstDraw = null;
    }
    interaction.draw(time);
    if (passage || pendingGame || walking.moving || greeting || inspection.moving || playing || others) redraw();
    else if (!calm.matches) timer = setTimeout(redraw, 23);
    else if (ambience.playing) timer = setTimeout(redraw, 150);
  }
  function updateGrounds(time, dt, view = camera) {
    const seconds = calm.matches ? 0 : clock(time);
    lightCountry(setting, hemi, moon, rim, seconds);
    let playing = grounds.advance(time, dt, calm.matches, view);
    if (view === camera) for (const { play } of Object.values(games)) playing = play.tick(view.position) || playing;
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
    ambience.show(on && !game);
    game?.play.visible(on);
    folk.show(on);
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
    visible && !inspection.active && !greeting && !passage && !game ? { scene, camera, room: area } : null
  );
  return {
    firstFrame,
    restore,
    setVisible,
    freePose: walking.snapshot,
    people: folk.people,
    resetInspection: inspection.reset,
    endGame,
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
      walking.travel(p, p.play && (() => begin(p.play)));
      redraw();
    },
    capture(ctx, w, h) {
      drawScene(scene, inspection.frame(performance.now()));
      ctx.drawImage(renderer.domElement, 0, 0, w, h);
    }
  };
}
