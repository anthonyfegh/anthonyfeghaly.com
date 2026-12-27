import * as T from './vendor/three.module.min.js';
import { counterLight } from './arcade.js';
import { seeded, solids } from './geometry.js';
import { cardTable as place, seat as stool, tableside } from './grounds-layout.js';
import { littleTown } from './little-town.js';
import { letters } from './meridian/name.js';
import { sign } from './meridian/table.js';
import { bind } from './venue.js';
import { attach, decoration, groupAt, paintSurface } from './village-kit.js';

// The table Meridian is played on. The town from the game stands in the water in
// the middle of it, half in daylight and half in moonlight, and a brass arc carries
// the sun and the moon. When you sit down, the camera ends up exactly where the
// title shows the town from, so the one turns into the other.
const top = 0.8,
  brim = 0.75,
  water = top - 0.03,
  // One step in the town, in metres. The tower stands this much in front of the middle.
  step = 0.05,
  tower = 0.168,
  // The arc goes from rim to rim, straight over the tower.
  arc = { r: 0.99, y: top - 0.49, half: 0.86 },
  gold = '#e2b565',
  day = ['#e9c69c', '#dfb98d', '#f0d0a8', '#e4bf96'],
  night = ['#3f4470', '#393d67', '#474c7a', '#3c416c'];
const { lerp, clamp, smootherstep } = T.MathUtils,
  { abs, sin, cos, sqrt, PI } = Math;

const quad = (b, p, q, r, s, color) => b.face([p, q, r, p, r, s], color);
// Something round, half of it in the light and half in the dark.
function turned(b, x, z, outline, colors, n) {
  const at = ([r, y], i) => [x + sin((i / n) * 2 * PI) * r, y, z + cos((i / n) * 2 * PI) * r];
  for (let j = 0; j < outline.length - 1; j++)
    for (let i = 0; i < n; i++) quad(b, at(outline[j], i), at(outline[j], i + 1), at(outline[j + 1], i + 1), at(outline[j + 1], i), colors[colors.length > 1 && i * 2 < n ? 1 : 0]);
}
// One block of the rim, from one angle to another.
function block(b, from, to, color) {
  const n = 4,
    [inner, outer, low, high, worn] = [brim, 1, top - 0.055, top, 0.012],
    p = (r, i, y) => [sin(lerp(from, to, i / n)) * r, y, cos(lerp(from, to, i / n)) * r];
  for (let i = 0; i < n; i++) {
    const j = i + 1;
    quad(b, p(outer - worn, i, high), p(outer - worn, j, high), p(inner, j, high), p(inner, i, high), color);
    quad(b, p(outer, i, high - worn), p(outer, j, high - worn), p(outer - worn, j, high), p(outer - worn, i, high), color);
    quad(b, p(outer, i, low), p(outer, j, low), p(outer, j, high - worn), p(outer, i, high - worn), color);
    quad(b, p(inner, j, low), p(inner, i, low), p(inner, i, high), p(inner, j, high), color);
  }
  for (const [i, turn] of [[0, 0], [n, 1]]) {
    const ring = [p(outer, i, low), p(outer, i, high), p(inner, i, high), p(inner, i, low)];
    quad(b, ...(turn ? ring : ring.reverse()), color);
  }
}

// Seen from above: calm by the rim, and the town's reflection under the quay.
const pond = () =>
  paintSurface(1024, 1024, (g, w) => {
    const next = seeded(77),
      m = w / (brim * 2),
      quay = (tower + 0.182) * m;
    for (const [x, from, to] of [[0, '#bd877b', '#e9ae90'], [w / 2, '#232972', '#3c4496']]) {
      const deep = g.createLinearGradient(0, 0, 0, w);
      for (const [at, color] of [[0, from], [0.4, to], [0.6, to], [1, from]]) deep.addColorStop(at, color);
      g.fillStyle = deep;
      g.fillRect(x, 0, w / 2, w);
    }
    // Everything in it is drawn in ripples, and none of them cross the line.
    const ripple = (x, y, long, tall, color, a) => {
      if (abs(x) < long / 2 + 1) return;
      g.globalAlpha = a;
      g.fillStyle = color;
      g.fillRect(w / 2 + x - long / 2, w / 2 + y, long, tall);
    };
    for (let i = 0; i < 1500; i++) {
      const x = (next() - 0.5) * w;
      ripple(x, (next() - 0.5) * w, 12 + next() ** 2 * 60, 1.5, x < 0 ? (i % 2 ? '#fff0d6' : '#a4574a') : i % 2 ? '#a4aeff' : '#080a2c', 0.05 + next() * 0.12);
    }
    // The houses and the lit windows, upside down.
    for (let i = 0; i < 330; i++) {
      const x = (next() - 0.5) * 1.28 * m,
        side = i % 3 ? 1 : -1,
        ink = x < 0 ? ['#ffe9cc', '#8c4a44', '#ce6544'][i % 7 % 3] : ['#8f9ae6', '#0c0f38', '#ffd98c'][i % 5 % 3];
      for (let j = 0; j < 13; j++) ripple(x + (next() - 0.5) * 5, side * (quay + 3 + j * (3.4 + j * 0.45)), 5 + next() * 11, 2, ink, 0.34 * (1 - j / 13));
    }
    // And a path of light under the sun, and one under the moon.
    for (let i = 0; i < 260; i++) {
      const s = i % 2 ? 1 : -1,
        out = next() ** 0.8,
        y = quay + 8 + out * 0.4 * m;
      ripple(s * 0.45 * m + (next() + next() - 1) * (18 + out * 70), y, 6 + next() * 26, 1.8, s < 0 ? '#fff3c4' : '#dfe4ff', 0.25 + next() * 0.4);
    }
    g.globalAlpha = 1;
  });

// MERI on the light side and DIAN on the dark one, readable from the seats.
function inlay(root) {
  const wide = 0.42,
    rows = [0.942, 0.81],
    map = paintSurface(1280, 230, (g, w, h) => {
      const size = 1.5,
        long = (word) => [...word].reduce((s, c) => s + letters[c][0] + 11, -11);
      for (const [word, x, ink] of [['MERI', w / 2 - 26 - long('MERI') * size, '#4a1a36'], ['DIAN', w / 2 + 26, '#f3ecdf']]) {
        g.fillStyle = ink;
        let at = x;
        for (const c of word) {
          g.setTransform(size, 0, 0, size, at, (h - 100 * size) / 2);
          g.fill(new Path2D(letters[c][1]), 'evenodd');
          at += (letters[c][0] + 11) * size;
        }
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
    }),
    shape = new T.PlaneGeometry(1, 1, 28, 1),
    { position, uv } = shape.attributes;
  map.anisotropy = 8;
  for (let i = 0; i < position.count; i++) {
    const a = lerp(-wide, wide, uv.getX(i)),
      r = rows[uv.getY(i) > 0.5 ? 1 : 0];
    position.setXYZ(i, sin(a) * r, top + 0.0015, cos(a) * r);
  }
  shape.computeVertexNormals();
  root.add(new T.Mesh(shape, new T.MeshLambertMaterial({ map, transparent: true, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.28 })));
}

// Backs up, the way they lie in the game: half a sun and half a moon.
function cards(root) {
  const map = paintSurface(180, 250, (g, w, h) => {
      g.beginPath();
      g.roundRect(0, 0, w, h, 20);
      g.clip();
      for (const [x, paper, disc] of [[0, '#f6b48c', '#fff1c0'], [w / 2, '#1c2158', '#dfe3ff']]) {
        g.fillStyle = paper;
        g.fillRect(x, 0, w / 2, h);
        g.fillStyle = disc;
        g.beginPath();
        g.arc(w / 2, h / 2, 42, PI / 2, -PI / 2, x > 0);
        g.fill();
      }
      g.lineWidth = 8;
      g.strokeStyle = '#e9d3b4';
      g.beginPath();
      g.roundRect(3, 3, w - 6, h - 6, 18);
      g.stroke();
    }),
    lying = [],
    // An angle on the rim, how far it's turned from there, and how high it lies.
    lay = (a, turn, up) => lying.push([a, turn, up]);
  // Three for either side, and the pile between them.
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) lay(s * 1.02 + i * 0.124, 0.03 * sin(i * 4 + s), 0.002);
  for (let i = 0; i < 6; i++) lay(0.62, 0.08 * sin(i * 2.3), 0.002 + i * 0.004);
  const flat = new T.PlaneGeometry(0.094, 0.1306).rotateX(-PI / 2),
    all = new T.InstancedMesh(flat, new T.MeshLambertMaterial({ map, alphaTest: 0.5, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.22 }), lying.length),
    one = new T.Object3D();
  lying.forEach(([a, turn, up], i) => {
    one.position.set(sin(a) * 0.872, top + up, cos(a) * 0.872);
    one.rotation.y = a + turn;
    one.updateMatrix();
    all.setMatrixAt(i, one.matrix);
  });
  root.add(all);
}

export function stoneTable(parent, kit) {
  const root = groupAt(parent, place.x, 0.088, place.z, -place.yaw),
    b = solids(),
    next = seeded(31);

  // A bowl on a foot. The rim is eight blocks on either side of the line.
  turned(b, 0, 0, [[0.5, 0], [0.5, 0.09], [0.47, 0.12], [0.33, 0.13], [0.27, 0.22], [0.25, 0.36], [0.29, 0.47], [0.42, 0.57], [0.64, 0.655], [0.92, 0.71], [0.965, 0.745]], ['#d3aa80', '#343860'], 32);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 2 * PI,
      side = i < 8 ? night : day;
    block(b, a + 0.005, a + PI / 8 - 0.005, side[Math.floor(next() * side.length)]);
  }
  turned(b, 0, 0, [[brim + 0.004, water - 0.02], [brim + 0.004, top + 0.004], [brim - 0.008, top + 0.004], [brim - 0.008, water - 0.02]], [gold], 48);
  for (const s of [-1, 1]) b.box(0, top - 0.02, s * 0.876, 0.007, 0.0445, 0.25, gold);
  // Somewhere to sit, on either side of the line.
  for (const s of [-1, 1])
    turned(b, s * stool[0], stool[1], [[0.185, 0], [0.19, 0.05], [0.15, 0.16], [0.145, 0.24], [0.185, 0.36], [0.2, 0.42], [0.185, 0.44], [0, 0.445]], [s < 0 ? day[0] : night[0]], 16);
  // The arc, with a stop for every turn an event takes to get across.
  const along = (x) => arc.y + sqrt(arc.r ** 2 - x * x),
    bow = Math.asin(arc.half / arc.r);
  b.place(new T.TorusGeometry(arc.r, 0.0085, 6, 72, bow * 2), gold, 0, arc.y, tower, [0, 0, PI / 2 - bow]);
  for (const s of [-1, 1]) {
    b.cylinder(s * arc.half, top + 0.012, tower, 0.024, 0.034, 0.03, gold, 12);
    for (const x of [0.17, 0.33, 0.48]) b.place(new T.IcosahedronGeometry(0.0155, 1), gold, s * x, along(x), tower);
  }
  attach(root, b, counterLight());
  inlay(root);
  cards(root);

  const pool = new T.Mesh(new T.CircleGeometry(brim, 48).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: pond() }));
  pool.position.y = water;
  const town = littleTown();
  town.scale.setScalar(step);
  town.position.set(0, water, tower + 2 * 1.12 * step);
  root.add(pool, town);

  // --- The sun and the moon ----------------------------------------------------------
  const halo = paintSurface(128, 128, (g, w) => {
      const soft = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      for (const [at, a] of [[0, 1], [0.16, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) soft.addColorStop(at, `rgba(255,255,255,${a})`);
      g.fillStyle = soft;
      g.fillRect(0, 0, w, w);
    }),
    moonlit = paintSurface(256, 128, (g, w, h) => {
      g.fillStyle = '#eceeff';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#c5caf4';
      for (const [x, y, r] of [[40, 52, 9], [62, 78, 12], [70, 40, 6], [104, 60, 10], [128, 88, 7], [150, 46, 12], [186, 74, 10], [214, 44, 7], [232, 80, 11], [12, 82, 8]]) {
        g.beginPath();
        g.ellipse(x, y, r, r, 0, 0, 2 * PI);
        g.fill();
      }
    }),
    orbs = [[-1, new T.MeshBasicMaterial({ color: new T.Color(2.1, 1.32, 0.56) }), '#ff9d45', 0.44], [1, new T.MeshBasicMaterial({ map: moonlit, color: new T.Color(1.05, 1.09, 1.7) }), '#7f90ff', 0.44]].map(([s, skin, glow, size]) => {
      const orb = new T.Mesh(new T.SphereGeometry(0.05, 24, 16), skin),
        light = new T.Sprite(new T.SpriteMaterial({ map: halo, color: glow, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
      light.scale.setScalar(size);
      root.add(orb, decoration(light));
      return { s, orb, light };
    });
  // How high they stand, from low above the houses to where they are on the title.
  let risen = 0,
    seated = 0,
    title = null;
  function hang() {
    const x = lerp(0.64, 0.45, risen);
    for (const { s, orb, light } of orbs) {
      orb.position.set(s * x, along(x), tower);
      orb.scale.setScalar(1);
      if (title && seated) {
        orb.position.lerp(new T.Vector3(s * title.x, title.y, tower), seated);
        orb.scale.setScalar(lerp(1, title.size / 0.1, seated));
      }
      light.position.copy(orb.position);
    }
  }
  hang();

  // --- In the village ------------------------------------------------------------------
  root.updateMatrixWorld(true);
  const world = (x, y, z) => root.localToWorld(new T.Vector3(x, y, z));
  for (const [s, color, floor] of [[-1, '#ff9d55', '#ffbe78'], [1, '#5f70ff', '#6f7dff']]) {
    const p = world(s * 0.42, top + 0.3, tower),
      q = world(s * 1.05, 0, 0.1);
    kit.glow(p.x, p.y, p.z, 1.5, color, 0.3);
    kit.pool(q.x, q.z, 1.5, 1.5, floor, 0.8);
  }
  kit.shade(place.x, place.z, 0.92, 0.92);
  for (const s of [-1, 1]) {
    const p = world(s * stool[0], 0, stool[1]);
    kit.shade(p.x, p.z, 0.34, 0.34, 0.6);
  }
  bind(root, 'meridian', () => {});
  root.userData.itemLabel = tableside.title;
  root.userData.walkTo = tableside;
  root.userData.focusY = 1.08;
  let keen = false,
    last = 0;
  root.highlight = (is) => (keen = is);

  // --- Sitting down ---------------------------------------------------------------------
  // Where the title sees the town from. Its lens has no perspective, so this comes
  // closest at the tower.
  const lens = 30,
    slope = Math.atan(8 / 50),
    ahead = new T.Vector3(0, -sin(slope), -cos(slope)),
    up = new T.Vector3(0, cos(slope), -sin(slope)),
    open = Math.tan((lens * PI) / 360);
  function seat({ clientWidth: w, clientHeight: h }) {
    const { town: at, orb } = sign(w, h),
      far = ((h / at.step) * step) / (2 * open),
      p = new T.Vector3(0, water, tower).addScaledVector(ahead, -far).addScaledVector(up, ((at.foot - h / 2) / at.step) * step),
      // And where that puts the sun.
      ray = ahead
        .clone()
        .addScaledVector(up, ((h / 2 - orb.y - orb.w / 2) / (h / 2)) * open)
        .setX(((w / 2 - orb.x - orb.w / 2) / (h / 2)) * open),
      t = (tower - p.z) / ray.z;
    title = { x: ray.x * t, y: p.y + ray.y * t, size: (orb.w / (h / 2)) * open * t };
    return { p, t: p.clone().add(ahead), fov: lens };
  }
  function standing(camera) {
    const reach = camera.getWorldDirection(new T.Vector3()).multiplyScalar(2.2).add(camera.position);
    return { p: root.worldToLocal(camera.position.clone()), t: root.worldToLocal(reach), fov: camera.fov };
  }
  // From one to the other, round the table and not over it.
  function between(a, z) {
    const from = Math.atan2(a.p.x, a.p.z),
      by = Math.atan2(z.p.x, z.p.z) - from,
      turn = Math.atan2(sin(by), cos(by)),
      far = [a, z].map(({ p }) => Math.hypot(p.x, p.z)),
      zoom = [a, z].map(({ fov }) => Math.log(Math.tan((fov * PI) / 360))),
      p = new T.Vector3(),
      t = new T.Vector3();
    return {
      time: 1500 + 900 * abs(turn / PI),
      go(camera, k) {
        const w = from + turn * k,
          r = lerp(...far, k);
        camera.position.copy(root.localToWorld(p.set(sin(w) * r, lerp(a.p.y, z.p.y, k), cos(w) * r)));
        camera.lookAt(root.localToWorld(t.lerpVectors(a.t, z.t, k)));
        camera.fov = (Math.atan(Math.exp(lerp(...zoom, k))) * 360) / PI;
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
      }
    };
  }

  return {
    item: root,
    tick(time, eye, calm) {
      const dt = clamp(time - last, 0, 60),
        to = keen && !calm ? 1 : 0;
      last = time;
      if (seated || abs(risen - to) < 0.002) return false;
      risen += (to - risen) * (1 - Math.exp(-dt / 260));
      hang();
      return true;
    },
    // Take a seat, and wait there until the game is ready. If it never comes, get
    // up again. The host is the window it all happens in.
    sit(camera, host, { ready, lost }) {
      const way = between(standing(camera), seat(host));
      let age = 0,
        leaving = false;
      return {
        step(ms) {
          age = clamp(age + Math.min(65, ms) * (leaving ? -1 : 1), 0, way.time);
          seated = smootherstep(age, 0, way.time);
          way.go(camera, seated);
          hang();
          if (leaving) return age === 0;
          if (age < way.time) return false;
          if (ready()) return true;
          leaving = lost();
          return false;
        },
        dispose() {
          seated = 0;
        }
      };
    },
    // And back to where they stood.
    stand(camera, host) {
      let way,
        age = 0;
      return {
        step(ms) {
          way ??= between(seat(host), standing(camera));
          age += Math.min(65, ms);
          seated = 1 - smootherstep(age, 0, way.time);
          way.go(camera, 1 - seated);
          hang();
          return age >= way.time;
        },
        dispose() {
          seated = 0;
          hang();
        }
      };
    }
  };
}
