import * as T from './vendor/three.module.min.js';

// The town from the title of Meridian, as a model. The picture and this follow the
// same few rules (tools/meridian-art/places.js), so the same houses stand in the
// same places. This one has a far side as well, because people walk round it.
//
// It's always day on the left and always night on the right, so the light is
// painted on: the sun is over your left shoulder, and the moon over your right.
const deep = 1.12,
  tall = 7.4,
  rows = 6,
  middle = -(rows - 1) * deep,
  // By day, and by night.
  inks = {
    stone: ['#e4c8a6', '#6c6bb0'],
    white: ['#ecddc8', '#7d87ca'],
    peach: ['#e3af8c', '#6d538b'],
    straw: ['#e6ca98', '#736b8b'],
    rose: ['#de9975', '#5b3763'],
    tile: ['#ce6544', '#6a3060'],
    plum: ['#a2484e', '#40225f'],
    brown: ['#9d553e', '#48325e'],
    leaf: ['#4f8148', '#215450'],
    sail: ['#f3e8d8', '#c9d0f2'],
    gold: ['#c08438', '#94a2da'],
    dark: ['#352638', '#221d48'],
    glass: ['#3d2c3e', '#ffd98c'],
    lamp: ['#fff6e2', '#fff3cc']
  },
  bright = new Set(['glass', 'lamp']),
  // What the evening in the village does to them.
  air = [new T.Color(0.9, 0.8, 0.68), new T.Color(0.92, 0.92, 0.95)];

const { fround: f, floor, abs, sin, cos, sqrt, PI } = Math;
const part = (x) => f(x - floor(x));
// Throws the same dice as the picture, down to the rounding.
function dice(...p) {
  const [a, b, c] = p.map((v) => f(part(f(f(v * f(0.3183099)) + f(0.1))) * 17));
  return part(f(f(f(a * b) * c) * f(f(a + b) + c)));
}
const rise = (x, k) => floor(k * 0.98 * Math.exp(-((abs(x) / 6.4) ** 2.2)) * 8 + 0.5) / 8;
// The observatory, the concert hall and the windmill need more room than a house.
const taken = (x, k) =>
  ((k === 3 || k === 4) && abs(x + 4.5) < 1.1) ||
  ((k === 2 || k === 3) && abs(x - 4) < 1.6) ||
  (k === 2 && abs(x + 9) < 1.1) ||
  (k === 1 && abs(x + 9) < 0.6);
// The island is a rectangle with round corners.
const ends = 10,
  corner = 3.5,
  half = 7,
  reach = (z) => ends + sqrt(Math.max(0, corner ** 2 - Math.max(0, abs(z - middle) - corner) ** 2));

export function littleTown() {
  const at = [],
    tint = [],
    ink = new T.Color();

  // One flat face. If it crosses the line it's cut in two.
  function face(points, name, shade) {
    const across = points.map((p) => p[0]);
    if (Math.min(...across) < -1e-4 && Math.max(...across) > 1e-4) {
      for (const s of [-1, 1])
        face(
          points.flatMap((p, i) => {
            const q = points[(i + 1) % points.length],
              t = p[0] / (p[0] - q[0]);
            return [...(p[0] * s >= 0 ? [p] : []), ...(p[0] * q[0] < 0 ? [p.map((v, j) => v + (q[j] - v) * t)] : [])];
          }),
          name,
          shade
        );
      return;
    }
    const [a, b, c] = points.map((p) => new T.Vector3(...p)),
      n = b.sub(a).cross(c.sub(a)).normalize(),
      night = across.reduce((s, x) => s + x, 0) > 0 ? 1 : 0,
      sun = Math.max(0, (night ? 0.668 : -0.668) * n.x + 0.481 * n.y + 0.568 * abs(n.z));
    ink.set(inks[name][night]);
    if (!bright.has(name)) ink.multiply(air[night]).multiplyScalar(0.4 + 1.04 * sun);
    for (let i = 1; i < points.length - 1; i++)
      for (const p of [points[0], points[i], points[i + 1]]) {
        const k = shade ? shade(p[1]) : 1;
        at.push(...p);
        tint.push(ink.r * k, ink.g * k, ink.b * k);
      }
  }
  // Boxes are given by their middle and by how far they go from there.
  function box([x, y, z], [w, h, d], name, shade) {
    const [l, r, b, t, n, m] = [x - w, x + w, y - h, y + h, z + d, z - d];
    face([[l, b, n], [r, b, n], [r, t, n], [l, t, n]], name, shade);
    face([[r, b, m], [l, b, m], [l, t, m], [r, t, m]], name, shade);
    face([[l, b, m], [l, b, n], [l, t, n], [l, t, m]], name, shade);
    face([[r, b, n], [r, b, m], [r, t, m], [r, t, n]], name, shade);
    face([[l, t, n], [r, t, n], [r, t, m], [l, t, m]], name, shade);
  }
  // Anything round, as a list of how wide it is at what height.
  function turned([x, y, z], outline, name, n = 10) {
    const point = ([r, up], i) => [x + sin((i / n) * 2 * PI) * r, y + up, z + cos((i / n) * 2 * PI) * r];
    for (let j = 0; j < outline.length - 1; j++)
      for (let i = 0; i < n; i++) {
        const [low, high] = [outline[j], outline[j + 1]],
          ring = [point(low, i), point(low, i + 1), point(high, i + 1), point(high, i)];
        face(!high[0] ? ring.slice(0, 3) : !low[0] ? [ring[0], ring[2], ring[3]] : ring, name);
      }
  }
  const drum = (p, r, h, name, n) => turned(p, [[r, 0], [r, h], [0, h]], name, n);
  const dome = (p, r, name, n = 12) => turned(p, [0, 22, 45, 68, 90].map((a) => [a === 90 ? 0 : r * cos((a * PI) / 180), r * sin((a * PI) / 180)]), name, n);
  function gable([x, y, z], [w, h, d], name) {
    const [l, r, n, m, t] = [x - w, x + w, z + d, z - d, y + h];
    face([[l, y, n], [r, y, n], [x, t, n]], name);
    face([[r, y, m], [l, y, m], [x, t, m]], name);
    face([[l, y, m], [l, y, n], [x, t, n], [x, t, m]], name);
    face([[r, y, n], [r, y, m], [x, t, m], [x, t, n]], name);
  }
  // Something flat on a wall that looks towards yaw: an arched window, w to each side.
  const flat = ([x, y, z], yaw, outline, name) => face(outline.map(([a, b]) => [x + a * cos(yaw), y + b, z - a * sin(yaw)]), name);
  const pane = (p, w, h, yaw = 0, name = 'glass') =>
    flat(p, yaw, [[-w, 0], [w, 0], [w, h], [w * 0.7, h + w * 0.7], [0, h + w], [-w * 0.7, h + w * 0.7], [-w, h]], name);
  const round = (p, r, yaw, name) => flat(p, yaw, Array.from({ length: 18 }, (_, i) => [r * cos((i / 9) * PI), r * sin((i / 9) * PI)]), name);
  const cypress = (p, h, r) =>
    turned(p, [0, 0.14, 0.38, 0.7, 1].map((t) => [r * sqrt(t * (1 - t)) * 2 * (1.18 - 0.55 * t), t * h]), 'leaf', 6);

  // --- Houses -------------------------------------------------------------------
  // `to` is which way it looks: 1 towards you, -1 away.
  function house(x, k, z, to, luck) {
    const foot = rise(x, k),
      [a, b, c, d] = [dice(x, luck, 1.7), dice(luck, x, 5.1), dice(x + 9, luck, 3.3), dice(x, luck + 4, 8.9)];
    box([x, foot / 2, z], [0.5, foot / 2, deep / 2], 'stone');
    if (to > 0 && taken(x, k)) return;
    if (k > 0 && a > 0.86) {
      cypress([x - 0.22, foot - 0.03, z + 0.1 * to], 1.05 + 0.4 * b, 0.135);
      cypress([x + 0.06, foot - 0.03, z + 0.3 * to], 0.8 + 0.3 * c, 0.115);
      cypress([x + 0.3, foot - 0.03, z], 1.2 * d + 0.6, 0.13);
      return;
    }
    const wide = 0.4 + 0.09 * a,
      high = (0.62 + 0.72 * b) * (k ? 1 : 0.86),
      wall = c < 0.24 ? 'stone' : c < 0.52 ? 'white' : c < 0.7 ? 'peach' : c < 0.87 ? 'straw' : 'rose',
      roof = d < 0.6 ? 'tile' : d < 0.84 ? 'plum' : 'brown',
      cx = x - (d - 0.5) * 0.12,
      top = foot + high;
    box([cx, foot + high / 2, z], [wide, high / 2, 0.42], wall);
    const n = floor((wide * 2) / 0.27),
      m = Math.max(1, floor((high - 0.06) / 0.36)),
      step = (wide * 2) / n;
    // The street at the top has windows on both sides.
    for (const side of k === rows - 1 ? [1, -1] : [to])
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++)
          pane(
            [cx - wide + (i + 0.5) * step, foot + (j + 0.5) * 0.36 - 0.04, z + side * 0.43],
            0.047,
            0.105,
            side > 0 ? 0 : PI,
            dice(i, j, x * 3.1 + luck) > 0.4 ? 'glass' : 'dark'
          );
    if (a < 0.3) {
      box([cx, top + 0.025, z], [wide + 0.03, 0.025, 0.45], 'white');
      box([cx + (b - 0.5) * 0.4, top + 0.1, z - 0.05 * to], [0.13, 0.1, 0.13], wall);
    } else if (a < 0.62) gable([cx, top, z], [wide + 0.05, 0.3 + 0.1 * b, 0.465], roof);
    else if (a < 0.8) {
      const r = wide + 0.05;
      for (let i = 0; i < 4; i++) {
        const [s, t] = [[-1, 1], [1, 1], [1, -1], [-1, -1]].flatMap((p, j, all) => (j === i ? [p, all[(j + 1) % 4]] : []));
        face([[cx + s[0] * r, top, z + s[1] * r], [cx + t[0] * r, top, z + t[1] * r], [cx, top + 0.34, z]], roof);
      }
    } else {
      drum([cx, top - 0.01, z], wide * 0.86, 0.1, 'white');
      dome([cx, top + 0.08, z], wide * 0.8, roof, 10);
      drum([cx, top + wide * 0.8, z], 0.014, 0.26, 'gold', 4);
    }
  }
  function street(k, z, to, luck) {
    const o = (k % 2) / 2;
    for (let n = -13; n <= 13; n++) {
      const x = n + o;
      if (abs(x) > 13 || abs(x) + 0.5 > reach(z)) continue;
      if (abs(x) > 0.9) house(x, k, z, to, luck);
      // Behind the tower a flight of steps follows the line down to the water.
      else if (k > 2 || to < 0) {
        const foot = rise(x, k);
        box([x, foot / 2, z], [0.5, foot / 2, deep / 2], 'stone');
        for (let i = 0; i < 4; i++) box([x, foot + 0.06 * (4 - i) - 0.03, z + to * (i - 1.5) * 0.28], [0.44, 0.06 * (4 - i), 0.14], 'white');
      }
    }
  }
  for (let k = 0; k < rows; k++) street(k, -k * deep, 1, k);
  for (let k = rows - 2; k >= 0; k--) street(k, 2 * middle + k * deep, -1, k + 20);

  // --- The quay -------------------------------------------------------------------
  const rim = (grow) =>
    [[1, 1], [1, -1], [-1, -1], [-1, 1]].flatMap(([sx, sz], q) =>
      Array.from({ length: 6 }, (_, i) => {
        const a = ((q + i / 5) * PI) / 2;
        return [sx * ends + sin(a) * (corner + grow), middle + sz * (half - corner) + cos(a) * (corner + grow)];
      })
    );
  const band = (from, to, low, high, name) =>
    from.forEach(([x, z], i) => {
      const [u, w] = [(i + 1) % from.length, to[i]],
        [x2, z2] = from[u],
        w2 = to[u];
      face([[x, low, z], [x2, low, z2], [w2[0], high, w2[1]], [w[0], high, w[1]]], name);
    });
  const edge = rim(0),
    lip = rim(0.05);
  band(edge, edge, -0.25, 0.35, 'white');
  band(lip, lip, 0.34, 0.4, 'stone');
  band(lip, edge, 0.4, 0.4, 'stone');
  face(edge.map(([x, z]) => [x, 0.395, z]), 'stone');
  for (const s of [1, -1]) {
    const z = middle + s * (half + 0.01),
      yaw = s > 0 ? 0 : PI;
    for (let i = -13; i <= 13; i++)
      flat([i * 0.74, 0, z], yaw, [0, 1, 2, 3, 4, 5, 6].map((j) => [0.24 * cos((j / 6) * PI), 0.19 * sin((j / 6) * PI)]), 'dark');
    for (let i = -4; i < 4; i++) {
      const lamp = [1.48 + i * 2.96, 0.4, middle + s * (half - 0.12)];
      drum(lamp, 0.016, 0.42, 'dark', 4);
      dome([lamp[0], 0.8, lamp[2]], 0.065, 'lamp', 6);
    }
  }

  // --- The tower, exactly on the line ------------------------------------------------
  {
    const z = -2 * deep,
      low = (y) => 0.5 + 0.5 * T.MathUtils.smoothstep(y, 0.2, 3.4);
    box([0, tall / 2, z], [0.46, tall / 2, 0.44], 'white', low);
    for (const i of [1, 2, 3]) box([0, tall * (0.13 + 0.2 * i), z], [0.51, 0.035, 0.49], 'stone');
    for (const [s, yaw] of [[1, 0], [-1, PI]]) {
      for (const i of [0, 1, 2]) pane([0, tall * (0.16 + 0.2 * i), z + s * 0.45], 0.1, 0.46, yaw);
      round([0, tall * 0.865, z + s * 0.47], 0.38, yaw, 'stone');
      round([0, tall * 0.865, z + s * 0.48], 0.325, yaw, 'gold');
    }
    box([0, tall + 0.03, z], [0.58, 0.05, 0.56], 'stone');
    const up = tall + 0.08;
    for (const sx of [-0.34, 0.34]) for (const sz of [-0.34, 0.34]) drum([sx, up, z + sz], 0.06, 0.68, 'white', 6);
    drum([0, up + 0.06, z], 0.15, 0.48, 'glass', 10);
    box([0, up + 0.71, z], [0.48, 0.04, 0.48], 'stone');
    dome([0, up + 0.75, z], 0.4, 'tile');
    drum([0, up + 1.1, z], 0.018, 0.65, 'gold', 4);
    dome([0, up + 1.44, z], 0.07, 'gold', 8);
  }

  // --- And everything that isn't a house ----------------------------------------------
  {
    // Somewhere to look at the other half from.
    const [x, y, z] = [-4.5, rise(-4.5, 3), -3 * deep],
      aim = [sin(0.5), cos(0.5)];
    drum([x, y, z], 0.98, 0.86, 'white', 20);
    drum([x, y + 0.82, z], 1.04, 0.08, 'stone', 20);
    for (let i = -3; i <= 3; i++) {
      const a = (i * PI) / 7;
      pane([x + sin(a) * 0.985, y + 0.22, z + cos(a) * 0.985], 0.085, 0.24, a);
    }
    dome([x, y + 0.9, z], 0.93, 'tile', 18);
    const open = [10, 26, 42, 58, 74, 90].map((a) => [cos((a * PI) / 180) * 0.945, sin((a * PI) / 180) * 0.945]),
      edgeAt = ([r, up], s) => [x + aim[0] * r + aim[1] * s * 0.13, y + 0.9 + up, z + aim[1] * r - aim[0] * s * 0.13];
    for (let i = 0; i < 5; i++) face([edgeAt(open[i], -1), edgeAt(open[i], 1), edgeAt(open[i + 1], 1), edgeAt(open[i + 1], -1)], 'dark');
    for (let i = 0; i < 6; i++) {
      const ring = (t, j) => {
        const a = (j / 6) * 2 * PI,
          r = 0.2 + 0.9 * t;
        return [x + aim[0] * r + aim[1] * cos(a) * 0.1, y + 1.2 + 0.56 * t + sin(a) * 0.1, z + aim[1] * r - aim[0] * cos(a) * 0.1];
      };
      face([ring(0, i), ring(0, i + 1), ring(1, i + 1), ring(1, i)], 'gold');
    }
  }
  {
    // Somewhere to hear about it.
    const [x, y, z] = [4, rise(4, 2), -2 * deep];
    box([x, y + 0.09, z], [1.38, 0.09, 0.5], 'white');
    box([x, y + 0.62, z - 0.14], [1.2, 0.5, 0.34], 'straw');
    for (let i = -3; i < 3; i++) drum([x + 0.2 + i * 0.4, y + 0.16, z + 0.36], 0.075, 0.92, 'white', 8);
    box([x, y + 1.15, z + 0.05], [1.32, 0.07, 0.5], 'stone');
    gable([x, y + 1.22, z + 0.05], [1.36, 0.5, 0.5], 'white');
    round([x, y + 1.38, z + 0.56], 0.12, 0, 'glass');
  }
  {
    const [x, y, z] = [-9, rise(-9, 2), -2 * deep];
    turned([x, y, z], [[0.42, 0], [0.3, 1.35]], 'white', 12);
    turned([x, y + 1.33, z], [[0.36, 0], [0, 0.42]], 'tile', 12);
    for (let i = 0; i < 4; i++) {
      const a = 0.4 + (i * PI) / 2,
        spin = (u, v) => [u * cos(a) - v * sin(a), u * sin(a) + v * cos(a)];
      flat([x, y + 1.2, z + 0.48], 0, [spin(0, -0.014), spin(0.95, -0.014), spin(0.95, 0.014), spin(0, 0.014)], 'brown');
      flat([x, y + 1.2, z + 0.47], 0, [spin(0.27, 0.01), spin(0.93, 0.01), spin(0.93, 0.16), spin(0.27, 0.16)], 'sail');
    }
  }
  {
    const [x, z] = [10.7, 2];
    box([x, 0.02, z], [1.15, 0.3, 0.4], 'white');
    for (const [from, to, name] of [[0, 0.71, 'sail'], [0.71, 1.19, 'rose'], [1.19, 1.6, 'sail'], [1.6, 1.9, 'rose']])
      turned([x, 0.3, z], [from, to].map((h) => [0.3 - (0.11 * h) / 1.9, h]), name, 12);
    drum([x, 2.22, z], 0.27, 0.06, 'stone', 12);
    drum([x, 2.26, z], 0.13, 0.32, 'lamp', 8);
    dome([x, 2.58, z], 0.19, 'tile', 10);
  }
  for (const [x, z, s, name] of [[-4.6, 2.9, 1.25, 'peach'], [6.3, 3.6, 1.05, 'rose'], [-8.7, 4.6, 0.9, 'tile'], [-3.4, -16.2, 1.1, 'sail'], [5.2, -15.4, 1.2, 'peach']]) {
    const p = (a, b, c = 0) => [x + a * s, b * s, z + c * s],
      deck = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [0.42 * cos((i / 5) * PI), 0.15 * sin((i / 5) * PI)]);
    deck.forEach(([a, c], i) => {
      const [a2, c2] = deck[(i + 9) % 10];
      face([p(a * 0.7, -0.04, c * 0.7), p(a2 * 0.7, -0.04, c2 * 0.7), p(a2, 0.1, c2), p(a, 0.1, c)], 'brown');
    });
    face(deck.map(([a, c]) => p(a, 0.1, c)).reverse(), 'brown');
    drum(p(0.02, 0.08), 0.014 * s, 0.87 * s, 'dark', 4);
    face([p(0.05, 0.18), p(0.39, 0.18), p(0.05, 0.86)], 'sail');
    face([p(-0.24, 0.2), p(0, 0.2), p(0, 0.76)], name);
  }

  const all = new T.BufferGeometry();
  all.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  all.setAttribute('color', new T.Float32BufferAttribute(tint, 3));
  return new T.Mesh(all, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
}
