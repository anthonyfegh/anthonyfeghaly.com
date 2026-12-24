// What the night looks like. It reads the game and draws it, inside the same
// village the visitor was just walking through, and never changes the game.
import * as T from '../vendor/three.module.min.js';
import { bounds, floorAt, roofs } from './arena.js';
import { bugs as kinds } from './rules.js';
import { crowd, figureMaterial, figures, figureUniforms, sculpt } from './cast.js';
import { groundMarks, marks, particles, ribbons, sheet, sprites } from './ink.js';
import { formLooks } from './forms-look.js';
import { dusk } from './dusk.js';
import { stunts } from './stunts.js';

const tau = Math.PI * 2,
  { sin, cos, min, max, abs, floor, hypot, atan2, exp } = Math;
const PITCH = (55 * Math.PI) / 180,
  FOV = 32,
  LENS = 2 * Math.tan((FOV * Math.PI) / 360);

// Linear colour, and brighter than white when it should bloom.
export function hue(hex, k = 1) {
  const c = new T.Color(hex);
  return [c.r * k, c.g * k, c.b * k];
}

// How many of each figure can be out at once.
const most = {
  offbyone: 210, typo: 210, nullmoth: 190, half: 150, merge: 80, leak: 70, heisen: 70, race: 70, stackPlate: 300,
  stackHead: 80, regress: 100, deadlock: 34, loop: 100, legacy: 2, scope: 2, deadline: 2, hero: 14, snakeHead: 6,
  snakeJoint: 80, piece: 34, bar: 30, link: 110, star: 40, callback: 40, pointer: 70, plantPot: 12, blob: 12, letter: 12,
  bike: 14, lobster: 6, ship: 6, gavel: 6, desk: 14, oven: 14, chair: 14, rack: 14, clone: 8, needle: 190, bigOlive: 4, den: 6,
  dome: 6, gift: 26, santaHat: 2, frog: 4, student: 14
};
// Nothing to see through a roof here.
const flat = new Set(['link', 'bar', 'table', 'piece', 'crate', 'lamp', 'button']);
const walks = { offbyone: 17, typo: 30, merge: 12, half: 17, leak: 9, heisen: 14, race: 0, regress: 13, deadlock: 7, loop: 14, legacy: 5, scope: 6.5 };

const night = [0.05, 0.03, 0.1],
  amber = hue('#ffb45e'),
  gold = hue('#ffd051'),
  teal = hue('#6ff5d8'),
  pink = hue('#ff8fe0'),
  danger = hue('#ff3b30'),
  white = [1, 1, 1];
const sparkTint = { 1: teal, 3: gold, 10: pink };
const helperTint = ['#ffc147', '#ff7a5c', '#6fb4ff', '#8bd450', '#ff8fb8'].map((c) => hue(c));
const bandTint = ['#f45d48', '#ffb52e', '#58c26a', '#39b7c9', '#5b7cfa', '#a96bff', '#ff78b2', '#e8e2cf', '#9fd356'].map((c) => hue(c));
const friendTint = ['#e8483d', '#6a5cff', '#ffb52e', '#1f9d8b'].map((c) => hue(c));
const staffTint = ['#8f63d8', '#3a8fd6', '#f08a3c', '#3fae6a'].map((c) => hue(c));
const pageTint = ['#7352d9', '#1f9d8b', '#e76f51', '#3a78d6', '#e0a02c'].map((c) => hue(c));
const waveTint = ['#6ff5e0', '#ffd051', '#ff6f59', '#8aa2ff'];
const python = [hue('#4b8bd0'), hue('#ffd43b')];

export function createStage(view) {
  const { renderer, scene, setting, calm, software } = view;
  const group = new T.Group(),
    clock = { value: 0 },
    camera = new T.PerspectiveCamera(FOV, 1, 0.3, 260);
  group.visible = false;
  scene.add(group);
  const lights = dusk(view);
  const uniforms = figureUniforms();
  uniforms.clock = clock;
  uniforms.groundGlow.value = setting.kit.atlas;
  uniforms.lampPower = setting.kit.mood.lampPower;
  const cast = figureMaterial(uniforms),
    behind = software ? null : figureMaterial(uniforms, true),
    crowds = {};
  const art = sheet(!software),
    ground = groundMarks(clock),
    signs = sprites(art),
    dust = particles(art, clock, software ? 700 : 2400),
    lines = ribbons();
  group.add(ground.mesh, signs.mesh, dust.mesh, lines.mesh);

  /* ---------------- the globe, dot by dot ---------------- */
  const globe = new T.Points(
    new T.BufferGeometry(),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { size: { value: 20 } },
      vertexShader: `
        uniform float size;varying float near;
        void main(){
          vec4 mv=modelViewMatrix*vec4(position,1.);
          near=dot(normalize(normalMatrix*position),normalize(-mv.xyz));
          gl_Position=projectionMatrix*mv;
          gl_PointSize=max(1.6,size/-mv.z);
        }`,
      fragmentShader: `
        varying float near;
        void main(){
          float r=length(gl_PointCoord-.5);
          if(r>.5)discard;
          gl_FragColor=vec4(mix(vec3(.05,.2,.42),vec3(.25,.95,1.75),smoothstep(-.25,.7,near)),mix(.3,.95,step(0.,near)));
          #include <colorspace_fragment>
        }`
    })
  );
  globe.frustumCulled = globe.visible = false;
  globe.renderOrder = 7;
  globe.raycast = () => {};
  group.add(globe);
  function dots(list) {
    const rad = Math.PI / 180;
    globe.geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        list.flatMap(([lat, lon]) => [cos(lat * rad) * sin(lon * rad), sin(lat * rad), cos(lat * rad) * cos(lon * rad)]),
        3
      )
    );
  }
  // Without the real map it is still a globe.
  dots(Array.from({ length: 1400 }, (_, i) => [(Math.asin(1 - (2 * (i + 0.5)) / 1400) * 180) / Math.PI, (i * 137.508) % 360]));
  fetch('/assets/dots.json')
    .then((reply) => reply.json())
    .then(dots)
    .catch(() => {});

  /* ---------------- getting everyone ready ---------------- */
  // Sculpting is spread over a few frames, so the way in stays smooth.
  const waiting = Object.keys(figures);
  function rehearse(budget = 7) {
    const from = performance.now();
    while (waiting.length && performance.now() - from < budget) {
      const name = waiting.pop(),
        b = sculpt();
      figures[name](b);
      const one = crowd(b.done(), cast, most[name] || 24, flat.has(name) ? null : behind);
      crowds[name] = one;
      one.begin();
      one.end();
      group.add(one.mesh);
    }
    return waiting.length === 0;
  }
  // Everything has to be on screen once, or the first bomb would stutter.
  function warm() {
    const shown = group.children.map((mesh) => mesh.visible);
    for (const mesh of group.children) mesh.visible = true;
    group.visible = true;
    renderer.compile(group, camera, scene);
    group.children.forEach((mesh, i) => (mesh.visible = shown[i]));
  }

  /* ---------------- the camera ---------------- */
  const rig = { x: 0, z: 0, ax: 0, az: 0, far: 21.5, zoom: 1, punch: 0, shake: 0, free: null, scale: 1 };
  let wide = 1,
    high = 1;
  function resize(w, h) {
    wide = w;
    high = h;
    camera.aspect = w / h;
    // Everybody stays big enough to read, and phones still see what's coming.
    rig.far = max(8.6 / (LENS * camera.aspect), min(21.5, max(14.5, h / (LENS * 44))));
    camera.updateProjectionMatrix();
    globe.material.uniforms.size.value = (0.052 * renderer.getPixelRatio() * h) / LENS;
  }
  const spot = new T.Vector3();
  function project(x, y, z, out = {}) {
    spot.set(x, y, z).project(camera);
    out.x = (spot.x * 0.5 + 0.5) * wide;
    out.y = (0.5 - spot.y * 0.5) * high;
    out.hidden = spot.z > 1;
    return out;
  }
  let pose = [0, 60, 40, 0, 0, 13, FOV];
  function look(x, y, z, tx, ty, tz, fov = FOV) {
    pose = [x, y, z, tx, ty, tz, fov];
    camera.position.set(x, y, z);
    camera.up.set(0, 1, 0);
    if (abs(tx - x) + abs(tz - z) < 0.05) camera.up.set(0, 0, -1);
    camera.lookAt(tx, ty, tz);
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }
  // The spot on the ground under a point of the screen.
  function under(px, py) {
    spot.set((px / wide) * 2 - 1, 1 - (py / high) * 2, 0.5).unproject(camera).sub(camera.position);
    const t = (0.16 - camera.position.y) / min(-0.001, spot.y);
    return { x: camera.position.x + spot.x * t, z: camera.position.z + spot.z * t };
  }
  // How far away the screen's corners are, so bugs come in from outside it.
  const reach = () => hypot((rig.far * LENS * camera.aspect) / 2, (rig.far * LENS) / 2 / sin(PITCH));
  // Where the camera sits while you play, so a cut can end there.
  function seat(x = rig.x, z = rig.z, zoom = rig.zoom) {
    const far = rig.far * zoom;
    return [x, sin(PITCH) * far, z + cos(PITCH) * far, x, 0, z, 32];
  }
  function follow(x, z, vx, vz, dt) {
    const slow = 1 - exp(-dt * 2.4),
      quick = 1 - exp(-dt * 6);
    rig.ax += (vx * 0.36 - rig.ax) * slow;
    rig.az += (vz * 0.32 - rig.az) * slow;
    const tx = max(bounds.x0 + 4.5, min(bounds.x1 - 4.5, x + rig.ax)),
      tz = max(bounds.z0 + 3.2, min(bounds.z1 - 2.6, z + rig.az));
    rig.x += (tx - rig.x) * quick;
    rig.z += (tz - rig.z) * quick;
    rig.punch *= exp(-dt * 5);
    rig.zoom += (1 - rig.zoom) * (1 - exp(-dt * 3));
    rig.shake *= exp(-dt * 7);
    const seated = seat(rig.x, rig.z, rig.zoom * (1 - rig.punch));
    if (rig.shake > 0.004 && !calm.matches) {
      const t = clock.value * 47,
        dx = sin(t * 1.31) * rig.shake,
        dy = sin(t * 1.73 + 2) * rig.shake;
      seated[0] += dx;
      seated[3] += dx;
      seated[2] += dy;
      seated[5] += dy;
    }
    look(...seated);
  }

  /* ---------------- smooth between two steps of the game ---------------- */
  const hold = (thing) => {
    thing.px = thing.x;
    thing.pz = thing.z;
    thing.py = thing.y;
  };
  function remember(game) {
    hold(game.hero);
    for (const list of [game.bugs, game.shots, game.drops, game.fetchers]) for (const thing of list) hold(thing);
    for (const { bits } of game.mine) if (bits) for (const bit of bits) hold(bit);
  }
  let part = 1;
  const at = { x: 0, y: 0, z: 0 };
  function where(thing) {
    const { px } = thing;
    // Something that jumped this far didn't walk there.
    if (px === undefined || abs(thing.x - px) + abs(thing.z - thing.pz) > 1.3) {
      at.x = thing.x;
      at.z = thing.z;
      at.y = thing.y || 0;
    } else {
      at.x = px + (thing.x - px) * part;
      at.z = thing.pz + (thing.z - thing.pz) * part;
      at.y = thing.y === undefined ? 0 : (thing.py ?? thing.y) + (thing.y - (thing.py ?? thing.y)) * part;
    }
    return at;
  }

  /* ---------------- shorthand ---------------- */
  const put = (name, x, y, z, yaw, more) => crowds[name].put(x, y + floorAt(x, z), z, yaw, more);
  const mark = (kind, x, z, w, d, yaw, tint, alpha, t = 0, k = 0, shine = 0, m = 0) =>
    ground.put(marks[kind], x, floorAt(x, z) + 0.015, z, w, d, yaw, tint[0], tint[1], tint[2], alpha, t, k, shine, m);
  const shadow = (x, z, r, alpha = 0.5) => mark('shadow', x, z, r * 1.25, r * 1.05, 0, night, alpha);
  const sign = (cell, x, y, z, w, h, tint, alpha = 1, shine = 0, spin = 0, mode = 0) =>
    signs.put(cell, x, y, z, w, h, spin, tint[0], tint[1], tint[2], alpha, shine, mode);

  const stage = {
    get pose() {
      return pose;
    },
    art,
    camera,
    clock,
    crowds,
    dust,
    group,
    lights,
    lines,
    mark,
    project,
    put,
    rig,
    shadow,
    sign,
    calm,
    hero: { x: 0, z: 0 }
  };
  const tricks = stunts(stage);
  const H = stage.hero;

  /* ---------------- the bugs ---------------- */
  // Three little stars for a bug that has lost the thread.
  function dizzy(x, y, z, r, cell = 'star', tint = gold) {
    for (let i = 0; i < 3; i++) {
      const a = clock.value * 5 + (i / 3) * tau;
      sign(cell, x + sin(a) * r, y + 0.05 * sin(a * 2), z + cos(a) * r * 0.6, 0.15, 0.15, tint, 1, 0.2);
    }
  }
  function drawBug(bug, game) {
    const { x, y, z } = where(bug),
      { kind, seed } = bug,
      now = clock.value;
    const up = bug.rise > 0 ? min(1, bug.rise / (bug.boss ? 1.2 : 0.45)) : 0;
    let size = bug.boss ? 1 : bug.r / kinds[kind].r;
    const more = {
      size,
      stretch: 1 - bug.flash * 0.2,
      gait: bug.gait * (walks[kind] || 0) + seed * 9,
      flash: bug.flash * bug.flash * (bug.boss ? 0.16 : 0.8),
      glow: 1,
      solid: 1 - up * 0.85,
      lean: 0,
      pose: 0
    };
    let yaw = bug.yaw,
      lift = y - up * 0.3;
    if (bug.air > 0) {
      // Legs up. They really didn't expect it.
      const t = 1 - bug.air / bug.airFor;
      more.lean = sin(t * Math.PI) * 2.4 * (seed > 0.5 ? 1 : -1);
      yaw += t * 5 * (seed - 0.5);
      more.gait = now * 40;
    } else if (!bug.flies) lift += abs(sin(more.gait * 0.5)) * 0.03 * size;
    if (bug.stun > 0) yaw += sin(now * 34 + seed * 9) * 0.12;
    if (bug.elite) {
      mark('glow', x, z, size * 0.62, size * 0.62, 0, gold, 0.55, 0, 0, 0.6);
      sign('star', x, y + 0.75 * size + 0.12 * sin(now * 4), z - 0.05, 0.24, 0.24, gold, 1, 0.25, sin(now * 3) * 0.3);
      more.glow = 1.35;
    }
    shadow(x, z, bug.boss ? bug.r * 1.15 : bug.r * 1.15, (bug.flies ? 0.34 : 0.55) * (1 - up) * (bug.air > 0 ? 0.6 : 1));

    if (kind === 'ours' || kind === 'theirs') {
      more.tint = kind === 'ours' ? stage.ours : stage.theirs;
      put('half', x, lift, z, yaw, more);
    } else if (kind === 'nullmoth') {
      more.gait = now * 17 + seed * 20;
      more.lean = 0.12;
      put('nullmoth', x, lift, z, yaw, more);
    } else if (kind === 'typo') {
      put('typo', x, lift + 0.04 + 0.03 * sin(now * 9 + seed * 9), z, yaw, { ...more, gait: now * 26 + seed * 9 });
    } else if (kind === 'leak') {
      more.stretch *= 1 + 0.07 * sin(now * 3.4 + seed * 9);
      put('leak', x, lift, z, yaw, more);
    } else if (kind === 'heisen') {
      if (bug.gone > 0) more.solid = 0.35;
      put('heisen', x, lift, z, yaw, more);
    } else if (kind === 'race') {
      if (bug.mode === 'aim') {
        yaw = bug.goal;
        more.stretch *= 0.9 + 0.04 * sin(now * 60);
        mark('lane', x + sin(yaw) * 2.35, z + cos(yaw) * 2.35, 0.27, 2.35, yaw, danger, 0.85, 1 - max(0, bug.timer) / 0.6);
      } else if (bug.mode === 'dash') {
        yaw = bug.goal;
        more.lean = -0.1;
        if (!calm.matches) tricks.skid(x, z, yaw);
      }
      put('race', x, lift, z, yaw, more);
    } else if (kind === 'stack') {
      const wobble = sin(bug.gait * 7 + seed * 9);
      for (let i = 0; i < bug.layers; i++)
        put('stackPlate', x + wobble * i * 0.022, lift + i * 0.125 * size, z, yaw + i * 0.4 + wobble * 0.06 * i, { ...more, tint: stage.plates[i], stretch: 1 });
      put('stackHead', x + wobble * bug.layers * 0.022, lift + bug.layers * 0.125 * size, z, yaw, more);
    } else if (kind === 'regress') {
      if (bug.gone > 0) {
        // Flat on its back with a plaster on. Give it a second.
        const wake = max(0, 1 - bug.gone / 0.45);
        more.stretch = 0.22 + wake * 0.78;
        more.solid = 0.55 + wake * 0.45;
        yaw += sin(now * 50) * 0.15 * wake;
      }
      put('regress', x, lift, z, yaw, more);
    } else if (kind === 'deadlock') {
      put('deadlock', x, lift, z, yaw, more);
      const { mate } = bug;
      if (mate && !mate.dead && bug.id < mate.id) {
        const to = { x: mate.x, z: mate.z },
          n = 9;
        for (let i = 1; i < n; i++) {
          const t = i / n;
          put('link', x + (to.x - x) * t, 0.16 - 0.2 * 4 * t * (1 - t) * 0.6 + (y + mate.y) * 0.5, z + (to.z - z) * t, atan2(to.x - x, to.z - z), { size: 1.15, lean: i % 2 ? 0.9 : -0.4 });
        }
      }
    } else if (kind === 'legacy') {
      if (bug.mode === 'aim') {
        const t = 1 - max(0, bug.timer) / 1.05;
        mark('lane', x + sin(bug.goal) * 5.2, z + cos(bug.goal) * 5.2, 1.1, 5.2, bug.goal, danger, 0.9, t);
        yaw = bug.goal + sin(now * 55) * 0.05;
        more.lean = -0.12 * t;
        more.glow = 1 + t * 1.4;
      } else if (bug.mode === 'charge') {
        more.lean = 0.16;
        more.gait = now * 30;
        more.glow = 1.8;
      } else if (bug.mode === 'dizzy') {
        dizzy(x, y + 1.9, z, 0.75);
        yaw += sin(now * 9) * 0.1;
        more.stretch *= 0.95;
        more.glow = 0.4;
      }
      put('legacy', x, lift, z, yaw, more);
    } else if (kind === 'scope') {
      more.size = size = bug.size;
      more.stretch *= 1 + 0.03 * sin(now * 5);
      put('scope', x, lift, z, yaw, more);
    } else if (kind === 'deadline') {
      const hurry = bug.mode === 'hurry';
      more.gait = now * (hurry ? 26 : bug.mode === 'alarm' ? 34 : 8);
      more.lean = hurry ? 0.3 : 0.06;
      if (bug.mode === 'hush') {
        const t = 1 - max(0, bug.timer) / 0.85;
        mark('lane', x + sin(bug.goal) * 4.1, z + cos(bug.goal) * 4.1, 1.15, 4.1, bug.goal, danger, 0.9, t);
        yaw = bug.goal;
        more.glow = 1.6;
      } else if (bug.mode === 'alarm') {
        yaw += sin(now * 60) * 0.09;
        more.glow = 1.5 + 0.7 * sin(now * 30);
        mark('glow', x, z, 3.2, 3.2, 0, danger, 0.35 + 0.2 * sin(now * 30), 0, 0, 0.9);
      }
      put('deadline', x, lift, z, yaw, more);
    } else put(kind, x, lift, z, yaw, more);

    if (bug.boss) return;
    const top = y + (kind === 'stack' ? 0.35 + bug.layers * 0.125 : 0.55) * size;
    if (bug.stun > 0.25 && !(bug.air > 0)) dizzy(x, top, z, 0.17);
    else if (bug.charmed > 0) sign('heart', x, top + 0.08 * sin(now * 7 + seed * 9), z, 0.24, 0.24, pink, 1, 0.2);
    else if (bug.scared > 0) sign('!', x, top, z, 0.3, 0.3, gold, 1, 0, 0, 2);
    if (bug.burning > 0) sign('flame', x + sin(now * 13 + seed * 9) * 0.06, y + 0.38 * size, z + 0.05, 0.34, 0.42 + 0.1 * sin(now * 21 + seed * 7), stage.fire, 0.95, 0.75);
    if (bug.slow > 0.5 && bug.air <= 0) mark('glow', x, z, 0.42 * size, 0.42 * size, 0, stage.cold, 0.4, 0, 0, 0.4);
  }

  /* ---------------- what the tools leave out ---------------- */
  // Bits that circle the hero move with him, not a step behind.
  const beside = (bit, hero) => [H.x + bit.x - hero.x, H.z + bit.z - hero.z];
  const looks = {
    python(tool, s, { hero }) {
      tool.bits?.forEach((bit, i) => {
        const [x, z] = beside(bit, hero),
          k = i % s.length,
          y = 0.1 + 0.05 * sin(clock.value * 7 - k * 0.9);
        if (!k) put('snakeHead', x, y, z, bit.yaw, { size: 1.2 });
        else put('snakeJoint', x, y, z, bit.yaw, { size: 1.15 - (k / s.length) * 0.5, tint: python[k % 2] });
        shadow(x, z, 0.17, 0.4);
      });
    },
    typescript(tool, s, { hero }) {
      tool.bits?.forEach((bit) => {
        const [x, z] = beside(bit, hero);
        // Always turned to the camera, so you can tell which is which.
        put('bracket', x, 0.12 + 0.05 * sin(clock.value * 5 + bit.yaw), z, bit.close ? Math.PI : 0, { size: 1.35, glow: 1.3 });
        mark('glow', x, z, 0.5, 0.4, 0, stage.typeBlue, 0.5, 0, 0, 0.7);
      });
    },
    orchestration(tool) {
      tool.bits?.forEach((bit, i) => {
        const { x, z } = where(bit);
        put('helper', x, 0.1 + 0.05 * sin(clock.value * 4 + i * 1.7), z, bit.yaw, { tint: helperTint[i % 5], glow: 1 + bit.work * 1.5, stretch: 1 + bit.work * 0.16, lean: bit.moving ? 0.16 : 0 });
        shadow(x, z, 0.19, 0.4);
      });
    },
    vision: (tool) => lasers(tool),
    dsp(tool, s) {
      const { wave } = tool;
      if (!wave) return;
      const fade = min(1, wave.age * 9, wave.left * 7);
      for (let i = 0; i < wave.count; i++) sound(0, wave.angle + (i / wave.count) * tau, wave.reach, wave.wide, fade, waveTint[0]);
    }
  };
  function lasers(tool) {
    const [bot] = tool.bits || [];
    const from = bot ? where(bot) : H,
      ox = from.x,
      oz = from.z,
      oy = floorAt(ox, oz) + (bot ? 0.42 : 0.7);
    tool.locks?.forEach((lock) => {
      const { bug, time } = lock,
        { x, y, z } = where(bug),
        heat = min(1, time / 3),
        r = bug.r * 1.35 + 0.1 + 0.05 * sin(clock.value * 8);
      const tint = heat > 0.66 ? '#ff5a45' : heat > 0.3 ? '#ffc147' : '#5ff2e4';
      mark('frame', x, z, r, r, 0, stage.heat[heat > 0.66 ? 2 : heat > 0.3 ? 1 : 0], 0.95, 0, 0, 0.3);
      const by = floorAt(x, z) + y + bug.r * 0.9;
      lines.line([[ox, oy, oz], [x, by, z]], 0.035 + heat * 0.06 + 0.015 * sin(clock.value * 40), tint, 0.9, 0.85, 1.3 + heat);
      if (!calm.matches && Math.random() < 0.3) dust.burst(x, by, z, 1, { color: tint, speed: 1.4, up: 1.6, size: 0.1, life: 0.3, bright: 1.5, shine: 0.9 });
    });
  }
  // One shape of sound, drawn from the lantern outwards.
  function sound(shape, angle, reach, wide, fade, tint) {
    const steps = shape ? 72 : 48,
      ux = sin(angle),
      uz = cos(angle),
      points = [];
    const y = floorAt(H.x, H.z) + 0.42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        d = 0.3 + (reach - 0.3) * t,
        phase = d * 0.46 - clock.value * 3.2,
        f = phase - floor(phase);
      const v = shape === 0 ? sin(phase * tau) : shape === 1 ? 1 - 4 * abs(f - 0.5) : shape === 2 ? 1 - 2 * f : f < 0.5 ? 1 : -1;
      const off = v * wide * 0.82 * min(1, t * 5) * fade;
      points.push([H.x + ux * d + uz * off, y, H.z + uz * d - ux * off]);
    }
    const thin = (t) => (0.17 + 0.05 * sin(clock.value * 30)) * (1 - t * 0.35) * fade;
    lines.line(points, thin, tint, 0.95 * fade, 0.7, 1.5);
    mark('glow', H.x + ux * reach * 0.5, H.z + uz * reach * 0.5, wide * 1.6, reach * 0.62, angle, hue(tint), 0.3 * fade, 0, 0, 0.8);
  }
  // And everything the skills ship.
  const forms = formLooks({
    art,
    beside,
    calm,
    clock,
    dust,
    globe,
    group,
    hue,
    lasers,
    lines,
    mark,
    put,
    shadow,
    sign,
    sound,
    stage,
    tints: { band: bandTint, danger, friend: friendTint, gold, page: pageTint, paper: [1.15, 1.12, 1.05], pimento: hue('#f45227', 1.2), pink, staff: staffTint, teal, white },
    waveTint,
    where
  });

  /* ---------------- things in the air ---------------- */
  // Where something has been for the last fifth of a second, as a tail.
  const jokerInk = { J: '#7a5cf0', I: '#ff5f52', L: '#2ec4a9' },
    trails = new WeakMap();
  function trail(thing, x, y, z, color, alpha) {
    let been = trails.get(thing);
    if (!been) trails.set(thing, (been = []));
    const last = been.at(-1);
    if (!last || abs(last[0] - x) + abs(last[2] - z) > 0.05) been.push([x, y, z]);
    if (been.length > 14) been.shift();
    if (been.length > 1) lines.line(been, (t) => 0.05 + 0.5 * t, color, 0.6 * alpha, 0.6, 1.3);
  }
  function drawShot(shot) {
    const { x, z } = where(shot),
      y = shot.foe ? 0.42 : at.y,
      floorY = floorAt(x, z),
      going = atan2(shot.vx, shot.vz),
      now = clock.value;
    if (shot.foe) {
      mark('glow', x, z, 0.34, 0.34, 0, danger, 0.8, 0, 0, 0.7);
      const pulse = 1 + 0.12 * sin(now * 20 + shot.id);
      if (shot.kind === 'tick') {
        const ux = sin(going),
          uz = cos(going);
        lines.line([[x - ux * 0.32, floorY + y, z - uz * 0.32], [x + ux * 0.26, floorY + y, z + uz * 0.26]], (t) => 0.1 + 0.12 * t, '#ff4334', 1, 0.35, 2);
      } else sign(shot.kind === 'note' ? 'sticky' : 'crumb', x, floorY + y, z, 0.36 * pulse, 0.36 * pulse, stage.hot, 1, 0, now * 6 + shot.id, 4);
      sign('dot', x, floorY + y, z, 0.62, 0.62, danger, 0.5, 0.95);
      return;
    }
    const leaving = min(1, max(0.15, (shot.life - shot.age) * 7));
    switch (shot.kind) {
      case 'card': {
        // It leaves the table the right way up, and then points where it's going.
        const up = max(0, 1 - shot.age * 7),
          turn = Math.PI + going,
          back = atan2(sin(turn), cos(turn));
        sign(art.card(shot.card), x, floorY + 0.55 - 0.4 * up, z, 0.64 + 0.24 * up, 0.92 + 0.34 * up, stage.paper, leaving, 0, back * (1 - up) + sin(shot.age * 22) * 0.1, 5);
        shadow(x, z, 0.28, 0.4);
        break;
      }
      case 'callback':
        put('callback', x, 0.12 + abs(sin(shot.spin * 9)) * 0.22, z, going, { size: 1, lean: shot.spin * 11 });
        shadow(x, z, 0.2, 0.4);
        break;
      case 'pointer': {
        put('pointer', x, 0.42, z, going, { size: 1.15, solid: leaving });
        const ux = sin(going),
          uz = cos(going),
          tail = min(1.15, shot.age * 12);
        lines.line([[x - ux * tail, floorY + 0.44, z - uz * tail], [x, floorY + 0.44, z]], (t) => 0.02 + 0.1 * t, '#7fe9ff', 0.5 * leaving, 0.95, 1.2);
        break;
      }
      case 'water':
        sign('drop', x, floorY + 0.62, z, 0.34, 0.46, stage.water, 1, 0.3, Math.PI / 2 - going);
        break;
      case 'sharp':
        put('sharp', x, 0.24, z, shot.spin * 15, { size: 1.15, solid: leaving, glow: 1.2 });
        mark('glow', x, z, 0.7, 0.7, 0, stage.violet, 0.5 * leaving, 0, 0, 0.8);
        break;
      case 'joker': {
        const tint = stage.jokers[shot.self];
        trail(shot, x, floorY + y + 0.1, z, jokerInk[shot.self], leaving);
        sign(shot.self, x, floorY + y + 0.1, z, 1.12, 1.12, stage.paper, leaving, 0, shot.self === 'I' ? sin(shot.age * 9) * 0.3 : -shot.spin * 13, 4);
        sign('dot', x, floorY + y + 0.1, z, 1.7, 1.7, tint, 0.5 * leaving, 0.95);
        shadow(x, z, 0.38, 0.4);
        if (shot.toX !== undefined && shot.t < 1) mark('warning', shot.toX, shot.toZ, 1.35, 1.35, 0, tint, 0.45, shot.t);
        break;
      }
      case 'job':
        sign('tick', x, floorY + 0.4, z, 0.3, 0.3, stage.mint, 1, 0.4);
        sign('dot', x, floorY + 0.4, z, 0.55, 0.55, stage.mint, 0.5, 0.95);
        break;
      case 'letter':
        sign(`letter${min(2, floor((shot.weight - 1) / 2))}${'shipbydawn'.indexOf(shot.char)}`, x, floorY + 0.5, z, 0.52, 0.52, stage.hot, 1, 0, sin(shot.age * 11 + shot.id) * 0.35, 4);
        shadow(x, z, 0.16, 0.3);
        break;
      case 'star':
        put('star', x, 0.45, z, shot.spin * 12, { size: 1.1, solid: leaving });
        break;
      default:
        forms.shots[shot.kind]?.(shot, { x, z, floorY, going, leaving });
    }
  }
  function drawFall(fall) {
    const t = min(1, fall.age / fall.time),
      { x, z } = fall;
    if (fall.kind === 'table') {
      mark('warning', x, z, fall.r, fall.r, 0, stage.typeBlue, 0.55, t);
      put('table', x, (1 - t * t) * 7.5, z, 0.12, { size: fall.r * 0.98, solid: min(1, t * 5) });
    } else if (fall.kind === 'cup' || fall.kind === 'pixel') {
      const go = fall.kind === 'cup' ? t : min(1, fall.age / 0.24),
        fx = fall.fromX + (x - fall.fromX) * go,
        fz = fall.fromZ + (z - fall.fromZ) * go,
        y = 4 * 1.5 * go * (1 - go);
      if (fall.kind === 'cup') put('cup', fx, y + 0.3 * (1 - go), fz, 0.4, { size: 1.6, lean: go * 5 });
      else {
        const tick = go < 1 ? 0 : (sin(fall.age * (14 + 30 * t)) + 1) / 2;
        put('bomb', fx, y, fz, 0.5, { size: 0.92 + 0.12 * tick, flash: tick * 0.7 * t });
        if (go === 1) mark('glow', x, z, 0.8, 0.8, 0, stage.fire, 0.4 + 0.4 * tick, 0, 0, 0.8);
      }
      shadow(fx, fz, 0.22, 0.45);
    } else if (fall.kind === 'note') {
      const tint = bandTint[fall.who % 9];
      sign(fall.who % 2 ? 'note' : 'quaver', fall.fromX + (x - fall.fromX) * t, floorAt(x, z) + 0.6 + 4 * 0.9 * t * (1 - t), fall.fromZ + (z - fall.fromZ) * t, 0.85, 0.85, tint, 1, 0.2, sin(t * 9) * 0.3);
      mark('warning', x, z, 1.05, 1.05, 0, tint, 0.55, t);
    } else if (fall.kind === 'slot') mark('slot', x, z, 0.62, 0.62, 0, stage.booking, 0.95, t, 0, 0.2);
    else forms.falls[fall.kind]?.(fall, t);
  }

  /* ---------------- things on the ground ---------------- */
  function drawGround(game) {
    const now = clock.value;
    for (const { kind, x, z, r, yaw = 0, age, life, seed } of game.zones) mark(kind === 'wave' ? 'wave' : 'coffee', x, z, r * 1.12, r * 1.12, yaw, white, 1, min(1, age * 5, (life - age) * 2.5), seed);
    for (const ring of game.rings) {
      const tint = ring.voice === 'melody' ? gold : ring.voice === 'harmony' ? pink : stage.lilac;
      mark('sound', ring.x, ring.z, ring.max, ring.max, 0, tint, 1, ring.r / ring.max, 0, 0.7);
    }
    for (const drop of game.drops) {
      const { x, z } = where(drop),
        y = floorAt(x, z),
        pop = min(1, drop.age * 5),
        bob = 0.06 * sin(now * 4 + drop.id);
      if (drop.kind === 'spark') {
        const big = drop.value >= 10 ? 10 : drop.value >= 3 ? 3 : 1,
          size = (big === 10 ? 0.36 : big === 3 ? 0.29 : 0.23) * pop;
        sign('diamond', x, y + 0.2 + bob + (1 - pop) * 0.4, z, size, size * 1.15, stage.sparks[big], 1, 0.1);
        mark('glow', x, z, 0.26, 0.2, 0, sparkTint[big], 0.6, 0, 0, 0.8);
      } else {
        const tint = drop.kind === 'crate' ? gold : drop.kind === 'broom' ? teal : amber;
        put(drop.kind, x, 0.06 + bob + (1 - pop) * 0.6, z, drop.kind === 'crate' ? 0.3 : now * 1.3, { size: (drop.kind === 'crate' ? 1.15 : 1.25) * pop, glow: 1.3 });
        mark('glow', x, z, 0.75, 0.75, 0, tint, 0.65 + 0.2 * sin(now * 4), 0, 0, 0.7);
        if (drop.kind === 'crate') {
          lines.line([[x, y, z], [x, y + 3.2, z]], (t) => 0.5 * (1 - t), '#ffd87a', 0.3, 1, 1);
          shadow(x, z, 0.4);
        }
      }
    }
    for (const lamp of game.lamps) {
      const { x, z } = lamp,
        flicker = 1 + 0.08 * sin(now * 11 + x) + 0.05 * sin(now * 23 + z);
      const survey = game.stats?.survey || 0;
      if (lamp.lit) {
        const r = 2.3 + 0.7 * survey,
          power = lights.wards.find(({ id }) => id === lamp.id).power;
        put('lamp', x, 0, z, 0, { size: 1.05, glow: 0.05 + 1.7 * flicker * power });
        mark('glow', x, z, r * 1.2, r * 1.2, 0, amber, 0.4 * flicker * power, 0, 0, 0.8);
        mark('spot', x, z, r, r, 0, amber, 0.1 * flicker * power, 0, 0, 0.6);
        sign('dot', x, floorAt(x, z) + 1.42, z + 0.05, 2.1 * flicker, 2.1 * flicker, amber, 0.34 * power, 1);
      } else {
        const warm = lamp.charge;
        put('lamp', x, 0, z, 0, { size: 1.05, glow: 0.05 + warm * 0.9, flash: 0 });
        mark('lamp', x, z, 1.75, 1.75, 0, warm > 0.02 ? stage.waking : stage.asleep, 0.9, warm, 0, 0.35);
        if (lamp.near && !calm.matches && Math.random() < 0.35) dust.burst(x, floorAt(x, z) + 1.3, z, 1, { color: '#ffc45e', speed: 0.6, up: 1.8, size: 0.13, life: 0.7, fall: -1, bright: 1.6 });
      }
      shadow(x, z, 0.32, 0.5);
    }
    if (game.decoy) {
      const { x, z, left, full } = game.decoy;
      put('decoy', x, 0, z, 0, { size: 1.15 * min(1, (full - left) * 7), solid: min(1, left * 2.5), glow: 1.2 });
      shadow(x, z, 0.35);
    }
    if (game.button) {
      const { x, z, age } = game.button;
      put('button', x, 0, z, 0, { size: min(1, age * 5) * (1 + 0.04 * sin(now * 7)), glow: 1.2 + 0.7 * sin(now * 7) });
      mark('glow', x, z, 1.2, 1.2, 0, danger, 0.5 + 0.25 * sin(now * 7), 0, 0, 0.8);
      sign('!', x, floorAt(x, z) + 0.95 + 0.07 * sin(now * 7), z, 0.42, 0.42, gold, 1, 0, 0, 2);
    }
    // Once the robot has turned out to be a pet, that's what fetches.
    const petted = game.fetchers.length && game.mine.some((one) => one.project === 'buddy' && !one.team);
    for (const bot of game.fetchers) {
      const { x, z } = where(bot);
      if (petted) sign('pet', x, floorAt(x, z) + 0.34 + 0.04 * sin(now * 9), z, 0.86, 0.62, stage.petTint, 1, 0, 0, 4);
      else put('fetcher', x, 0, z, bot.face, { size: 1.15, glow: bot.goal ? 1.5 : 1 });
      shadow(x, z, 0.19, 0.4);
    }
    if (game.spotlight > 0) {
      const fade = min(1, game.spotlight * 2, (7 - game.spotlight) * 4);
      mark('spot', H.x, H.z, 1.75, 1.75, 0, stage.limelight, 0.3 * fade, 0, 0, 0.75);
      lines.line([[H.x + 5, 13, H.z - 5], [H.x, 0.2, H.z]], (t) => 0.4 + 3 * t, '#ffe9bd', 0.12 * fade, 1, 1);
    }
    if (game.beam) {
      const { age, angle } = game.beam,
        fade = min(1, age * 3, (2.8 - age) * 3),
        ux = sin(angle),
        uz = -cos(angle);
      // From the lighthouse out at sea, all the way over the hill.
      const points = [0, 12, 24, 36, 48, 62, 78].map((d) => [-7.2 + ux * d, max(0.35, 9 - d * 0.45), 53.9 + uz * d]);
      lines.line(points, (t) => 0.9 + 3.4 * t, '#fff0c0', 0.34 * fade, 1, 1.1);
      lines.line(points, (t) => 0.3 + 1.1 * t, '#ffffff', 0.4 * fade, 1, 1.2);
    }
  }

  /* ---------------- the hero ---------------- */
  let step = 0;
  function drawHero(game, dt) {
    const { hero } = game,
      { x, z } = H,
      now = clock.value,
      flame = max(0, hero.hp / hero.max);
    const dashing = hero.dash > 0,
      blink = hero.safe > 0 && !dashing && sin(now * 42) > 0.1 && game.time > 1.4;
    const over = game.phase === 'over' && !game.over?.won;
    stage.face ||= [1.5, 1.5, 1.5];
    const low = flame < 0.3 ? 0.7 + 0.3 * sin(now * 13) : 1;
    const glow = over ? max(0, 0.35 - (stage.out = (stage.out || 0) + dt) * 0.6) : (0.45 + flame * 0.75) * low * (1 + 0.07 * sin(now * 17) + 0.05 * sin(now * 31));
    if (!over) stage.out = 0;
    put('hero', x, stage.head.bob, z, hero.face, {
      size: 1.12,
      gait: hero.moving || dashing ? hero.walked * 7.6 : 0,
      lean: stage.head.lean,
      flash: stage.hurting * 0.8,
      glow,
      solid: blink ? 0.45 : 1,
      stretch: 1 - stage.hurting * 0.12
    });
    stage.hurting = max(0, stage.hurting - dt * 5);
    shadow(x, z, 0.29, 0.6);
    if (dashing && !calm.matches && (step -= dt) <= 0) {
      step = 0.028;
      tricks.after(x, z, hero.face);
    }
    mark('glow', x, z, 1.5 + flame * 0.9, 1.5 + flame * 0.9, 0, amber, (0.14 + 0.2 * flame) * low, 0, 0, 0.75);
    if (game.netReady) sign('hoop', x, floorAt(x, z) + 0.5, z, 1.25 + 0.05 * sin(now * 5), 1.25 + 0.05 * sin(now * 5), stage.mint, 0.5, 0.7);
    if (hero.hp < hero.max - 0.5 && !over) {
      const y = floorAt(x, z) + 0.02,
        w = 0.42,
        bz = z + 0.42;
      lines.line([[x - w - 0.03, y, bz], [x + w + 0.03, y, bz]], 0.15, '#0b0a18', 0.8, 0);
      lines.line([[x - w, y + 0.01, bz], [x - w + 2 * w * flame, y + 0.01, bz]], 0.09, flame < 0.3 ? '#ff4b35' : '#ffb03d', 1, 0, 1.3);
    }
    if (lights.flame) {
      lights.flame.position.set(x, 1.75, z + 0.35);
      lights.flame.intensity = over ? glow * 20 : (8 + 11 * flame) * low * (1 + 0.05 * sin(now * 19)) * lights.dark + tricks.light;
      lights.flame.distance = 9.5;
    }
  }

  /* ---------------- one frame ---------------- */
  const all = [ground, signs];
  let opening = 2.5;
  function open() {
    lights.start();
    group.visible = true;
    dust.clear();
    tricks.clear();
    stage.hurting = 0;
  }
  function start(game) {
    const { x, z } = game.hero;
    rig.x = x;
    rig.z = z;
    rig.ax = rig.az = rig.punch = rig.shake = 0;
    H.x = x;
    H.z = z;
  }
  function frame(game, dt, alpha = 1) {
    clock.value += dt;
    part = alpha;
    for (const layer of all) layer.begin();
    for (const name in crowds) crowds[name].begin();
    globe.visible = false;
    forms.begin();
    if (game) {
      const { hero } = game,
        { x, z } = where(hero);
      H.x = x;
      H.z = z;
      // Where his head is, for anybody who brings him a hat.
      const lean = hero.dash > 0 ? 0.42 : hero.moving ? 0.1 : game.phase === 'over' && !game.over?.won ? 0.5 : 0,
        bob = hero.dash > 0 ? 0.06 : hero.moving ? abs(sin(hero.walked * 7.6)) * 0.035 : 0.008 * sin(clock.value * 3);
      stage.head = { x, z, y: 0.93, bob, lean, face: hero.face };
    }
    if (rig.free) look(...rig.free(dt));
    else if (game) follow(H.x, H.z, game.hero.vx, game.hero.vz, dt);
    lines.begin(camera);
    if (game) {
      drawGround(game);
      for (const one of game.mine) if (one.shipped) forms.under[one.project]?.(one);
      for (const bug of game.bugs) drawBug(bug, game);
      for (const one of game.mine) if (one.stats) (one.shipped ? forms.looks[one.project] : looks[one.id])?.(one, one.stats, game);
      for (const shot of game.shots) drawShot(shot);
      for (const fall of game.falls) drawFall(fall);
      drawHero(game, dt);
    }
    tricks.advance(dt, game);
    for (const layer of all) layer.end();
    lines.end();
    dust.end();
    for (const name in crowds) crowds[name].end();
    lights.advance(dt);
    const buffer = renderer.getPixelRatio();
    if (game && !rig.free) {
      spot.set(H.x, floorAt(H.x, H.z) + 0.6, H.z).project(camera);
      const px = (high * buffer) / (LENS * rig.far);
      // Under a big roof the whole ceiling has to give way.
      const inside = roofs.some(([x0, z0, x1, z1]) => H.x > x0 && H.x < x1 && H.z > z0 && H.z < z1);
      opening += ((inside ? 4.3 : 2.5) - opening) * (1 - exp(-dt * 5));
      lights.see((spot.x * 0.5 + 0.5) * wide * buffer, (spot.y * 0.5 + 0.5) * high * buffer, opening * px, spot.z * 0.5 + 0.5);
    } else lights.see(0, 0, 0, 0);
  }
  function close() {
    lights.stop();
    group.visible = false;
    rig.free = null;
  }

  Object.assign(stage, {
    ours: hue('#4cae62'),
    theirs: hue('#e5534b'),
    plates: ['#e76f51', '#f0a43c', '#ffd051', '#fff0c4'].map((c) => hue(c)),
    fire: hue('#ff7a2e', 1.6),
    cold: hue('#5ea8ff'),
    typeBlue: hue('#4aa3ff', 1.3),
    heat: [hue('#5ff2e4', 1.4), hue('#ffc147', 1.4), hue('#ff5a45', 1.5)],
    oli: hue('#a6be39'),
    leafy: hue('#58d46a'),
    face: [1.5, 1.5, 1.5],
    ivory: hue('#f6e8c8'),
    ebony: hue('#3b2740'),
    hot: [1.25, 1.25, 1.25],
    paper: [1.15, 1.12, 1.05],
    water: hue('#5cc8ff', 1.5),
    violet: hue('#a56bff', 1.3),
    jokers: { J: hue('#7a5cf0', 1.4), I: hue('#ff5f52', 1.4), L: hue('#2ec4a9', 1.4) },
    mint: hue('#7dffd0', 1.3),
    booking: hue('#6fd0ff', 1.2),
    lilac: hue('#b9a4ff', 1.3),
    sparks: { 1: hue('#6ff5d8', 1.35), 3: hue('#ffd051', 1.45), 10: hue('#ff8fe0', 1.5) },
    waking: hue('#ffc45e', 1.3),
    asleep: hue('#8fb4ff', 0.9),
    limelight: hue('#ffe9bd', 1.2),
    petTint: hue('#ff9e80', 1.35),
    hurtPink: hue('#ff5f8f', 1.2),
    hurting: 0,
    close,
    dizzy,
    follow,
    frame,
    look,
    on: tricks.on,
    open,
    reach,
    rehearse,
    remember,
    resize,
    seat,
    start,
    tricks,
    under,
    warm,
    dispose() {
      close();
      group.removeFromParent();
      group.traverse((part) => {
        part.geometry?.dispose();
        part.material?.dispose?.();
      });
      art.texture.dispose();
    }
  });
  return stage;
}
export { amber, gold, teal, pink, danger, bandTint, staffTint };
