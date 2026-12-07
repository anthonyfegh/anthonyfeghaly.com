import * as T from './vendor/three.module.min.js';
import { solids, seeded } from './geometry.js';

const floor = 0.64,
  ceiling = 4.65;
const hallX = 2.55,
  foyerBack = -5.15;
const plaster = '#edd8bd',
  limestone = '#ceae85',
  oak = '#6e4a35';
export const entranceLight = [-1.9, 3.35, -1.65];
// The first pose meets the last porch frame; the last is the origin of the room beyond the gate.
export const tabletStop = 0.68;
export const tabletFace = { x: 0.77, y: 2.17, z: -4.81, width: 0.62, height: 0.81 };
export const hallExit = new T.Vector3(hallX, floor + 1.62, -5.64);
const approach = new T.CatmullRomCurve3(
  [
    [0.018, 1.805, 3.933],
    [0.012, 1.87, 3.35],
    [0, 2.025, 2.75],
    [0, 2.18, 2.27],
    [0.02, 2.26, 1.3],
    [0.34, 2.26, -0.1],
    [0.91, 2.26, -1.58],
    [1.5, 2.26, -2.36]
  ].map((p) => new T.Vector3(...p))
);
const departure = new T.CatmullRomCurve3(
  [[1.5, 2.26, -2.36], [1.78, 2.26, -2.98], [2.3, 2.26, -3.85], [hallX, 2.26, -4.76], hallExit.toArray()].map(
    (p) => new T.Vector3(...p)
  )
);
export function walkPose(t, aspect) {
  const approachPart = t <= tabletStop;
  const eye = approachPart
    ? approach.getPointAt(t / tabletStop)
    : departure.getPointAt((t - tabletStop) / (1 - tabletStop));
  const narrow = 1 - T.MathUtils.smoothstep(aspect, 0.46, 1.5);
  eye.z +=
    0.94 * narrow * T.MathUtils.smoothstep(t, 0.28, tabletStop) * (1 - T.MathUtils.smoothstep(t, tabletStop, 0.95));
  const porchFov = Math.max(58 + 24 * narrow, T.MathUtils.radToDeg(2 * Math.atan(0.56 / aspect)));
  const fov = T.MathUtils.lerp(porchFov, 61 + 17 * narrow, T.MathUtils.smoothstep(t, 0, 0.29));
  const at = eye.clone();
  at.z -= 5;
  return { eye, at, fov, offsetX: 0, offsetY: 0 };
}

export function makeInterior() {
  const room = solids(),
    random = seeded(7341);
  const { box, face, place } = room;
  const pick = (arr) => arr[Math.floor(random() * arr.length)];
  const stones = ['#d3b994', '#c4a682', '#e0c6a0', '#ceb08a', '#d7bb93'];
  const earth = ['#c5aa8b', '#cdb496', '#c9ad8e', '#d2ba9f', '#c3aa90'];
  function wall(x1, x2, z, y0, y1, depth, color = plaster) {
    box((x1 + x2) / 2, (y0 + y1) / 2, z, x2 - x1, y1 - y0, depth, color);
  }
  function extrude(shape, x, z, depth, color) {
    place(new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 }), color, x, 0, z - depth / 2);
  }
  // A cut-through arch with a real soffit. The supports, keystone and
  // individual stone wedges stay legible in silhouette from either side.
  function arch(x, z, radius, spring, rise, top, depth, bottom = floor, trim = 0.14) {
    const cap = new T.Shape();
    cap.moveTo(-radius, top);
    cap.lineTo(-radius, spring);
    cap.absellipse(0, spring, radius, rise, Math.PI, 0, true);
    cap.lineTo(radius, top);
    cap.closePath();
    extrude(cap, x, z, depth, plaster);
    for (const sign of [-1, 1]) {
      const px = x + sign * (radius + trim / 2);
      box(px, (bottom + spring) / 2, z, trim, spring - bottom, depth + 0.07, limestone);
      box(px, spring - 0.035, z, trim + 0.095, 0.105, depth + 0.16, '#ddc6a6');
      box(px, bottom + 0.085, z, trim + 0.065, 0.17, depth + 0.095, '#b99b77');
    }
    const wedges = 15;
    for (let i = 0; i < wedges; i++) {
      const a = (i * Math.PI) / wedges + 0.003,
        b = ((i + 1) * Math.PI) / wedges - 0.003;
      const outer = trim * (i === 7 ? 1.27 : 1);
      const stone = new T.Shape();
      stone.absellipse(0, spring, radius, rise, a, b, false);
      stone.absellipse(0, spring, radius + outer, rise + outer, b, a, true);
      stone.closePath();
      extrude(stone, x, z, depth + 0.065 + (i === 7 ? 0.03 : 0), pick(stones));
    }
  }
  function slabField(left, right, front, back) {
    const cols = Math.round((right - left) / 0.7),
      rows = Math.round((front - back) / 0.7);
    const sx = (right - left) / cols,
      sz = (front - back) / rows;
    box((left + right) / 2, floor - 0.08, (front + back) / 2, right - left, 0.15, front - back, '#9b8876');
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const x = left + (i + 0.5) * sx,
          z = back + (j + 0.5) * sz;
        const a = [x - sx * 0.495, floor, z - sz * 0.495],
          b = [a[0], floor, z + sz * 0.495],
          c = [x + sx * 0.495, floor, b[2]],
          d = [c[0], floor, a[2]];
        face([a, b, c, a, c, d], pick(earth));
      }
  }
  function band(x, z, w, d, color) {
    box(x, floor + 0.008, z, w, 0.012, d, color);
  }
  function medallion(x, z, radius) {
    const points = [];
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        r = i % 2 ? radius * 0.5 : radius;
      points.push([x + r * Math.cos(a), floor + 0.023, z + r * Math.sin(a)]);
    }
    for (let i = 0; i < 16; i++)
      face([[x, floor + 0.023, z], points[i], points[(i + 1) % 16]], i % 2 ? '#9c674b' : '#795a45');
    room.cylinder(x, floor + 0.024, z, radius * 0.21, radius * 0.21, 0.008, '#ccc0a3', 8);
  }
  function side(x, front, back, height = ceiling) {
    box(x, (floor + height) / 2, (front + back) / 2, 0.24, height - floor, front - back, plaster);
    box(x, floor + 0.29, (front + back) / 2, 0.25, 0.58, front - back, '#c7af91');
    box(x, floor + 0.119, (front + back) / 2, 0.33, 0.238, front - back, '#bca284');
    box(x, floor + 0.255, (front + back) / 2, 0.35, 0.035, front - back, '#dbc5aa');
  }
  function timberRoof(left, right, front, back, height) {
    box((left + right) / 2, height + 0.08, (front + back) / 2, right - left, 0.16, front - back, '#b59a79');
    for (let z = front - 0.48; z > back; z -= 1.12) {
      box((left + right) / 2, height - 0.085, z, right - left, 0.18, 0.13, oak);
      for (const x of [left + 0.11, right - 0.11]) box(x, height - 0.205, z, 0.22, 0.115, 0.19, '#cfb596');
    }
    for (let x = left + 0.4; x < right; x += 0.42)
      box(x, height - 0.006, (front + back) / 2, 0.015, 0.013, front - back, '#8e775d');
  }

  // A smaller, low-beamed vestibule ends at a thick wall. Its left-hand
  // recess is only a handspan deep. The larger arch on the right is open.
  const left = -3.9,
    right = 4.79,
    front = 2.47;
  slabField(left, right, front, foyerBack);
  side(left, front, foyerBack);
  side(right, front, foyerBack);
  timberRoof(left, right, front, foyerBack, ceiling);
  for (const [a, b] of [
    [left, -0.54],
    [0.54, right]
  ])
    wall(a, b, front + 0.1, floor, ceiling, 0.2);
  wall(-0.54, 0.54, front + 0.1, 2.55, ceiling, 0.2);
  const niche = -0.7,
    nr = 0.97,
    sill = 1.12,
    spring = 2.4,
    throat = 1.25;
  wall(left, niche - nr, foyerBack, floor, ceiling, 0.46);
  wall(niche + nr, hallX - throat, foyerBack, floor, ceiling, 0.46);
  wall(hallX + throat, right, foyerBack, floor, ceiling, 0.46);
  wall(niche - nr, niche + nr, foyerBack, floor, sill, 0.46);
  arch(niche, foyerBack, nr, spring, 0.84, ceiling, 0.46, sill, 0.085);
  wall(niche - nr - 0.08, niche + nr + 0.08, foyerBack - 0.3, sill, 3.48, 0.065, '#bf886a');
  box(niche, sill, foyerBack, 2.14, 0.085, 0.67, '#d7bb99');
  arch(hallX, foyerBack, throat, 2.83, 1.12, ceiling, 0.48);
  for (const [a, b] of [
    [left, hallX - throat - 0.15],
    [hallX + throat + 0.15, right]
  ])
    wall(a, b, foyerBack + 0.23, floor, floor + 0.25, 0.12, '#bca284');
  for (const r of [2.18, 2.07]) {
    for (const sign of [-1, 1]) {
      band(-0.43 + sign * r, -1.99, 0.034, 2 * r, '#946d53');
      band(-0.43, -1.99 + sign * r, 2 * r, 0.034, '#946d53');
    }
  }
  medallion(-0.43, -1.99, 0.5);

  // The paired stone arches belong to a single room. Return the floor and soffit
  // through the depth of the inner doorway so the sill continues underfoot.
  slabField(hallX - throat, hallX + throat, foyerBack, -5.66);
  for (const x of [hallX - throat - 0.1, hallX + throat + 0.1]) box(x, 1.98, -5.43, 0.2, 2.68, 0.64, limestone);
  // The cement-tile dado has a repeating eight-petal rosette in ochre and bottle green.
  const tileSize = 0.24;
  for (let i = 0; i < 15; i++) {
    const x = -3.68 + i * tileSize,
      y = 0.98,
      z = foyerBack + 0.244;
    box(x, y, z, tileSize - 0.006, 0.265, 0.018, '#d7c6a5');
    for (let n = 0; n < 8; n++) {
      const a = (n * Math.PI) / 4,
        dx = Math.cos(a),
        dy = Math.sin(a);
      const petal = [
        [x + dx * 0.016, y + dy * 0.016, z + 0.012],
        [x + dx * 0.062 - dy * 0.017, y + dy * 0.062 + dx * 0.017, z + 0.012],
        [x + dx * 0.105, y + dy * 0.105, z + 0.012],
        [x + dx * 0.062 + dy * 0.017, y + dy * 0.062 - dx * 0.017, z + 0.012]
      ];
      face([petal[0], petal[1], petal[2], petal[0], petal[2], petal[3]], n % 2 ? '#54776c' : '#a66e46');
    }
  }
  for (const x of [-2.7, 4.27]) {
    box(x, 2.6, -4.88, 0.17, 0.38, 0.09, '#716048');
    box(x, 2.74, -4.72, 0.21, 0.34, 0.19, '#ffdea6');
    for (const dx of [-0.114, 0.114])
      for (const dz of [-0.11, 0.11]) box(x + dx, 2.74, -4.72 + dz, 0.023, 0.37, 0.025, '#765c36');
    for (const y of [2.55, 2.94]) box(x, y, -4.72, 0.28, 0.05, 0.28, '#826744');
  }
  // A glazed ceramic bowl on the recessed shelf and a low cedar settling bench.
  room.cylinder(niche, sill + 0.16, foyerBack + 0.07, 0.23, 0.09, 0.19, '#427e78', 24);
  room.cylinder(niche, sill + 0.263, foyerBack + 0.07, 0.211, 0.211, 0.008, '#295554', 24);
  box(-2.87, 0.99, -4.59, 1.4, 0.11, 0.44, oak);
  for (const x of [-3.43, -2.31]) box(x, 0.81, -4.59, 0.096, 0.34, 0.31, oak);
  return room;
}
