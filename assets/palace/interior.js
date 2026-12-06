import * as T from './vendor/three.module.min.js';
import { solids, seeded } from './geometry.js';

const floor = 0.64,
  ceiling = 4.65;
const hallX = 2.55,
  hallHalf = 2.12;
const foyerBack = -5.15,
  galleryStart = -18.65,
  end = -24.85;
const plaster = '#edd8bd',
  limestone = '#ceae85',
  oak = '#6e4a35';
export const entranceLight = [-1.9, 3.35, -1.65];
export const portalFocus = [-0.67, 2.2, foyerBack - 0.27];

// Travel by metres along the centre of the passage. Reversing the scroll
// retraces the same view at the same eye height, including around the corner.
const path = new T.CatmullRomCurve3(
  [
    [-0.52, 1.06],
    [-0.46, -0.28],
    [0.16, -1.68],
    [1.5, -3.0],
    [2.41, -4.58],
    [2.62, -6.75],
    [2.62, -10.2],
    [2.37, -14.5],
    [2.48, -18.48],
    [2.55, -20.65]
  ].map(([x, z]) => new T.Vector3(x, floor + 1.62, z))
);
const ahead = new T.Vector3(),
  tangent = new T.Vector3();
export function walkPose(t, aspect) {
  const eye = path.getPointAt(t);
  ahead.copy(path.getPointAt(Math.min(1, t + 0.083))).sub(eye);
  tangent.copy(path.getTangentAt(t));
  if (ahead.lengthSq() > 0.000001) tangent.lerp(ahead.normalize(), 0.72).normalize();
  const narrow = 1 - T.MathUtils.smoothstep(aspect, 0.46, 1.4);
  tangent.lerp(
    new T.Vector3(0.13 + 0.09 * narrow, 0, -1).normalize(),
    1 - T.MathUtils.smoothstep(t, 0.003, 0.13)
  );
  const at = eye.clone().addScaledVector(tangent, 5);
  at.y += 0.1;
  return { eye, at, fov: 61 + 23 * narrow, offsetX: 0, offsetY: 0 };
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
    place(
      new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 }),
      color,
      x,
      0,
      z - depth / 2
    );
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

  // The barrel vault sits on the side walls. Open transverse arches show
  // the depth of the hall. Light at the far end comes from three tall panes.
  const hl = hallX - hallHalf,
    hr = hallX + hallHalf,
    springY = 3.16,
    vaultRise = 1.44;
  slabField(hl, hr, foyerBack, galleryStart);
  side(hl, foyerBack, galleryStart, springY + 0.02);
  let nearJamb = foyerBack;
  const wr = 0.56,
    ws = 2.49,
    wy = 1.46;
  for (const z of [-6.89, -10.8, -15.31]) {
    side(hr, nearJamb, z + wr, springY + 0.02);
    nearJamb = z - wr;
    const start = room.surfaces.length;
    wall(-wr, wr, 0, floor, wy, 0.24);
    wall(-wr, wr, 0, floor, floor + 0.58, 0.25, '#c7af91');
    wall(-wr, wr, 0, floor, floor + 0.238, 0.33, '#bca284');
    wall(-wr, wr, 0, floor + 0.237, floor + 0.273, 0.35, '#dbc5aa');
    arch(0, 0, wr, ws, 0.46, springY + 0.02, 0.24, wy, 0.07);
    wall(-wr - 0.02, wr + 0.02, -0.4, wy, 3, 0.04, '#718f9e');
    box(0, (wy + ws) / 2, -0.33, 0.047, ws - wy, 0.045, '#646b63');
    box(0, ws, -0.33, 2 * wr, 0.043, 0.045, '#77796c');
    box(0, wy, -0.1, 1.28, 0.085, 0.67, '#cdbc9e');
    // Keep the side windows deep enough to show their jambs in raking views.
    for (const sign of [-1, 1]) box(sign * (wr + 0.02), (wy + ws) / 2, -0.25, 0.04, ws - wy, 0.34, limestone);
    for (const { geometry } of room.surfaces.slice(start)) {
      geometry.rotateY(-Math.PI / 2);
      geometry.translate(hr, 0, z);
    }
  }
  side(hr, nearJamb, galleryStart, springY + 0.02);
  const curve = (a) => [hallX + hallHalf * Math.cos(a), springY + vaultRise * Math.sin(a)];
  for (let i = 0; i < 32; i++) {
    const [x, y] = curve((i * Math.PI) / 32),
      [nx, ny] = curve(((i + 1) * Math.PI) / 32);
    const a = [x, y, foyerBack],
      b = [x, y, galleryStart],
      c = [nx, ny, galleryStart],
      d = [nx, ny, foyerBack];
    face([a, b, c, a, c, d], '#dec9b1');
  }
  for (const z of [-8.68, -13.05, -17.4]) {
    arch(hallX, z, 1.91, springY, 1.25, 4.79, 0.29, floor, 0.13);
    for (const sign of [-1, 1])
      box(hallX + sign * 2.045, (floor + springY) / 2, z, 0.3, springY - floor, 0.31, '#c7ab8a');
  }
  for (const sign of [-1, 1]) {
    for (const [offset, w, color] of [
      [0.85, 0.055, '#97664b'],
      [0.99, 0.029, '#798276']
    ])
      band(hallX + sign * offset, (galleryStart + foyerBack) / 2, w, foyerBack - galleryStart, color);
  }

  const gl = -1.04,
    gr = 6.14,
    high = 4.95;
  slabField(gl, gr, galleryStart, end);
  side(gl, galleryStart, end, high);
  side(gr, galleryStart, end, high);
  wall(gl, hl, galleryStart, floor, high, 0.2);
  wall(hr, gr, galleryStart, floor, high, 0.2);
  timberRoof(gl, gr, galleryStart, end, high);
  wall(gl, gr, end, floor, 1.48, 0.38);
  let edge = gl;
  for (const [i, x] of [hallX - 1.37, hallX, hallX + 1.37].entries()) {
    const r = 0.54,
      s = 3.24,
      rise = 0.71;
    wall(edge, x - r, end, 1.48, high, 0.38);
    edge = x + r;
    arch(x, end, r, s, rise, high, 0.38, 1.48, 0.1);
    wall(x - r - 0.02, x + r + 0.02, end - 0.28, 1.46, 4.05, 0.05, i === 1 ? '#7391a0' : '#68828c');
    for (const dx of [-0.18, 0.18]) box(x + dx, 2.47, end - 0.22, 0.026, 1.99, 0.045, '#6e746e');
    box(x, 2.61, end - 0.22, 1.08, 0.038, 0.045, '#736e60');
    box(x, 1.47, end, 1.27, 0.1, 0.55, '#d3bc9c');
  }
  wall(edge, gr, end, 1.48, high, 0.38);
  medallion(hallX, -21.49, 0.68);
  return room;
}
