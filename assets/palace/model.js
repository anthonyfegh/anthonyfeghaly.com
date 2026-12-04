import * as T from './vendor/three.module.min.js';

const stone = '#e5cdaa',
  trim = '#f6dfb8',
  shade = '#ac9b87',
  brass = '#c19758';
const roof = '#526a71',
  copper = '#839394',
  wood = '#62463a',
  frame = '#4d5151';
const lit = '#ffc473',
  glass = '#b7c8bd';
const vec = (x, y, z) => new T.Vector3(x, y, z);

// Fourteen packets of surfaces, one for each letter. All dimensions below are
// in the same world units as the camera stops, including the Bedroom interior.
export function makeHouse() {
  const packets = Array.from({ length: 14 }, () => []);
  let part = 0;
  function place(geometry, color, x, y, z, rotation = [0, 0, 0], scale = [1, 1, 1]) {
    const matrix = new T.Matrix4().compose(
      vec(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(...rotation)),
      vec(...scale)
    );
    geometry.applyMatrix4(matrix);
    packets[part].push({ geometry, color });
  }
  function box(x, y, z, w, h, d, c, rotation) {
    place(new T.BoxGeometry(w, h, d), c, x, y, z, rotation);
  }
  function rod(a, b, r, c, segments = 8) {
    const d = vec(...b).sub(vec(...a));
    const g = new T.CylinderGeometry(r, r, d.length(), segments);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), d.normalize()));
    place(g, c, ...a.map((v, i) => (v + b[i]) / 2));
  }
  function cylinder(x, y, z, top, bottom, h, c, n = 12) {
    place(new T.CylinderGeometry(top, bottom, h, n), c, x, y, z);
  }
  function face(points, c) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3));
    g.computeVertexNormals();
    place(g, c, 0, 0, 0);
  }
  function hip(x, y, z, w, d, h, c) {
    const a = w / 2,
      b = d / 2,
      end = Math.max(0.08, a - b * 0.82);
    const fl = [x - a, y, z + b],
      fr = [x + a, y, z + b],
      bl = [x - a, y, z - b],
      br = [x + a, y, z - b];
    const l = [x - end, y + h, z],
      r = [x + end, y + h, z];
    face([fl, fr, r, fl, r, l, fr, br, r, br, bl, l, br, l, r, bl, fl, l], c);
    for (const [a, b] of [
      [fl, l],
      [fr, r],
      [br, r],
      [bl, l],
      [l, r]
    ])
      rod(a, b, 0.055, copper);
    // Standing seams follow the hip planes and meet the ridge.
    for (let i = 1; i < 23; i++) {
      const u = i / 23,
        ex = x - w / 2 + w * u,
        tx = x - end + 2 * end * u;
      for (const sign of [-1, 1])
        rod([ex, y + 0.015, z + (sign * d) / 2], [tx, y + h + 0.015, z], 0.018, copper, 4);
    }
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      rod([x + a, y + 0.012, z - b + d * t], r, 0.017, copper, 4);
      rod([x - a, y + 0.012, z - b + d * t], l, 0.017, copper, 4);
    }
  }
  // An actual opening through the portico masonry, with separate voussoirs.
  function arch(x, z, width, spring, top) {
    const r = width / 2,
      s = new T.Shape();
    s.moveTo(-r, spring);
    s.absarc(0, spring, r, Math.PI, 0, true);
    s.lineTo(r, top);
    s.lineTo(-r, top);
    s.closePath();
    place(new T.ExtrudeGeometry(s, { depth: 0.38, bevelEnabled: false, curveSegments: 18 }), stone, x, 0, z);
    for (let i = 0; i < 13; i++) {
      const a = (i * Math.PI) / 13 + 0.012,
        b = ((i + 1) * Math.PI) / 13 - 0.012,
        outer = r + (i === 6 ? 0.19 : 0.14);
      const p = new T.Shape();
      p.absarc(0, 0, outer, a, b, false);
      p.absarc(0, 0, r, b, a, true);
      p.closePath();
      place(
        new T.ExtrudeGeometry(p, { depth: 0.06, bevelEnabled: false, curveSegments: 8 }),
        i === 6 ? trim : '#dac2a0',
        x,
        spring,
        z + 0.38
      );
    }
  }
  // Long base, lip and garden terrace.
  part = 0;
  box(0, -0.55, 0, 15.8, 0.64, 11.3, '#454e5b');
  box(0, -0.19, 0, 16, 0.14, 11.5, brass);
  box(0, -0.025, 0, 16.1, 0.22, 11.6, '#a8a6a0');
  box(0, 0.115, 0, 15.84, 0.07, 11.34, '#bdbaa5');
  for (const x of [-5.7, 5.75]) box(x, 0.19, 0.05, 3.55, 0.12, 9.95, '#829185');
  box(0, 0.28, -0.35, 10.05, 0.27, 6.45, shade);
  box(0, 0.48, -0.35, 10.2, 0.15, 6.55, trim);

  part = 1;
  // Front is hollow through the doorway so a camera can pass into the Bedroom.
  for (const x of [-2.84, 2.84]) box(x, 2.32, 2.24, 4.05, 3.56, 0.36, stone);
  box(0, 3.85, 2.24, 1.65, 0.5, 0.36, stone);
  box(0, 2.31, -3.04, 9.72, 3.55, 0.26, stone);
  for (const x of [-4.74, 4.74]) box(x, 2.31, -0.42, 0.26, 3.55, 5.42, stone);
  box(0, 4.1, -0.4, 10.04, 0.22, 5.84, shade);
  box(0, 4.29, -0.4, 10.38, 0.16, 6.02, trim);

  part = 2;
  for (let i = 0; i < 6; i++)
    box(0, 0.19 + i * 0.059, 5.18 - i * 0.4, 2.56, 0.11 + i * 0.116, 0.45, '#e1ccac');
  box(0, 0.56, 3.13, 7.88, 0.18, 2.22, trim);
  for (const x of [-3.45, -1.15, 1.15, 3.45]) {
    box(x, 0.77, 3.65, 0.52, 0.34, 0.58, shade);
    cylinder(x, 1.48, 3.65, 0.15, 0.19, 1.13, trim);
    box(x, 2.1, 3.65, 0.44, 0.17, 0.48, trim);
  }
  for (const x of [-2.3, 0, 2.3]) arch(x, 3.45, 2.3, 2.12, 3.54);
  box(0, 3.55, 3.28, 7.65, 0.18, 1.9, trim);

  part = 3;
  box(0, 3.69, 3.2, 7.87, 0.12, 2.02, roof);
  hip(0, 3.75, 3.2, 7.9, 2.07, 0.59, roof);
  part = 4;
  hip(0, 4.37, -0.4, 10.65, 6.19, 2.0, roof);

  part = 5;
  box(0, 6.1, -0.4, 1.63, 0.19, 1.65, trim);
  box(0, 6.64, -0.4, 1.28, 1.06, 1.26, stone);
  for (const z of [-1.04, 0.24]) {
    box(0, 6.65, z, 0.7, 0.65, 0.045, lit);
    for (const x of [-0.24, 0, 0.24]) box(x, 6.65, z + 0.026, 0.035, 0.67, 0.06, frame);
  }
  for (const x of [-0.66, 0.66]) box(x, 6.67, -0.4, 0.045, 0.62, 0.71, glass);
  box(0, 7.2, -0.4, 1.64, 0.15, 1.65, trim);
  hip(0, 7.28, -0.4, 1.87, 1.87, 0.96, roof);
  rod([0, 8.17, -0.4], [0, 8.82, -0.4], 0.033, brass);
  place(new T.OctahedronGeometry(0.12), brass, 0, 8.65, -0.4);
  // Chimney, cap and clay pots.
  box(-3.23, 5.45, -1.34, 0.83, 1.9, 0.72, '#b99984');
  box(-3.23, 6.4, -1.34, 0.97, 0.16, 0.87, trim);
  for (const x of [-3.46, -3.04]) cylinder(x, 6.68, -1.34, 0.13, 0.16, 0.44, wood);

  part = 6;
  function windowAt(x, z, side = false, w = 1.04) {
    function item(u, y, depth, width, height, thickness, color) {
      if (side) box(x + depth, y, z - u, thickness, height, width, color);
      else box(x + u, y, z + depth, width, height, thickness, color);
    }
    item(0, 2.43, 0.04, w + 0.24, 1.97, 0.12, shade);
    item(0, 2.43, 0.12, w, 1.74, 0.07, lit);
    for (const k of [-0.5, 0, 0.5]) item(k * w, 2.43, 0.18, 0.055, 1.82, 0.045, frame);
    for (const y of [1.56, 2.12, 2.72, 3.3]) item(0, y, 0.19, w + 0.06, 0.055, 0.05, frame);
    item(0, 1.48, 0.13, w + 0.4, 0.13, 0.3, trim);
    item(0, 3.43, 0.1, w + 0.29, 0.13, 0.25, trim);
  }
  for (const x of [-3.92, -2.14, 2.14, 3.92]) windowAt(x, 2.42);
  for (const z of [-2.17, -0.36, 1.35]) windowAt(4.88, z, true, 0.94);

  part = 7;
  box(0, 2.1, 2.1, 1.62, 3.12, 0.12, wood);
  for (const x of [-0.45, 0, 0.45]) for (const y of [1.33, 2.08]) box(x, y, 2.18, 0.32, 0.5, 0.05, '#80604a');
  box(0, 3.08, 2.19, 1.26, 0.6, 0.05, lit);
  for (const x of [-0.43, 0, 0.43]) box(x, 3.08, 2.23, 0.04, 0.62, 0.04, brass);
  place(new T.SphereGeometry(0.081, 10, 8), brass, 0.55, 1.91, 2.28);
  part = 8;
  for (const x of [-1.06, 1.06]) {
    box(x, 2.72, 2.52, 0.23, 0.42, 0.18, lit);
    box(x, 2.97, 2.52, 0.31, 0.08, 0.23, wood);
    box(x, 2.48, 2.52, 0.28, 0.07, 0.22, wood);
  }

  part = 8;
  // Alternating bands of stone tie the wings together.
  for (const x of [-4.77, 4.77])
    for (let i = 0; i < 8; i++) {
      box(x, 0.85 + i * 0.42, 2.32, i % 2 ? 0.37 : 0.55, 0.19, 0.31, '#dfc5a5');
      box(x, 0.85 + i * 0.42, -3.05, 0.45, 0.19, 0.35, '#d7c1a6');
    }
  for (const x of [-4.69, 4.69]) {
    box(x, 0.79, -0.35, 0.49, 0.33, 5.77, shade);
    box(x, 0.99, -0.35, 0.52, 0.09, 5.85, trim);
  }

  function cypress(x, z, h, seed) {
    cylinder(x, 0.75, z, 0.105, 0.15, 1.2, wood);
    const g = new T.IcosahedronGeometry(1, 2),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i),
        b = p.getY(i),
        c = p.getZ(i);
      const n = 0.9 + 0.11 * Math.sin(13 * a + seed) * Math.cos(11 * c + 5 * b);
      p.setXYZ(i, a * (0.76 - 0.26 * b) * n, b, c * (0.76 - 0.26 * b) * n);
    }
    g.computeVertexNormals();
    place(
      g,
      seed % 2 ? '#45675c' : '#385751',
      x,
      h * 0.49 + 0.58,
      z,
      [0, seed, 0],
      [h * 0.18, h * 0.5, h * 0.18]
    );
  }
  part = 9;
  for (const [x, z, h, s] of [
    [-6.1, -3.74, 5.3, 1],
    [-6.59, -1.54, 4.3, 4],
    [-6.34, 1.48, 3.86, 7],
    [-5.66, 3.24, 2.92, 3]
  ])
    cypress(x, z, h, s);
  part = 10;
  for (const [x, z, h, s] of [
    [6.2, -3.51, 5.84, 3],
    [6.75, -1.84, 4.32, 2],
    [6.28, 1.3, 3.26, 6]
  ])
    cypress(x, z, h, s);
  // Low clipped hedges and stone edging along the forecourt.
  part = 11;
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = sign * (2.18 + i * 0.9);
      box(x, 0.26, 4.54, 0.9, 0.2, 0.89, shade);
      place(new T.IcosahedronGeometry(1, 1), '#667f69', x, 0.58, 4.54, [0, i, 0], [0.57, 0.46, 0.4]);
    }
    for (const z of [-3.6, -1.48, 1.4]) {
      box(sign * 6.28, 0.22, z, 1.67, 0.12, 1.68, '#748574');
    }
  }

  part = 12;
  // Bedroom interior and furniture, in the same coordinate system as the facade.
  box(0, 0.58, -0.32, 9.25, 0.12, 5.16, '#a88865');
  box(0, 2.36, -2.87, 9.26, 3.62, 0.08, '#7c9094');
  box(2.34, 0.95, -1.62, 2.92, 0.58, 1.9, wood);
  box(2.34, 1.29, -1.62, 3.01, 0.22, 1.92, '#ece0c8');
  box(2.34, 1.43, -1.32, 3.03, 0.12, 1.28, '#65798a');
  box(2.34, 1.53, -2.43, 3.12, 1.01, 0.12, wood);
  for (const x of [1.64, 3.02]) box(x, 1.48, -2.13, 1.05, 0.19, 0.48, '#ede2c9');
  box(2.08, 0.67, 0.12, 3.62, 0.035, 1.19, '#9b6157');
  for (const x of [0.48, 3.68]) box(x, 0.695, 0.12, 0.08, 0.02, 1.19, '#e0c397');
  box(0.08, 1.02, -1.93, 0.77, 0.73, 0.77, wood);
  cylinder(0.08, 1.74, -1.93, 0.055, 0.083, 0.68, brass);
  cylinder(0.08, 2.16, -1.93, 0.22, 0.38, 0.38, lit);

  // The headboard, woven cover and a small landscape above the bed.
  for (const z of [-1.57, -1.49, -1.08, -1.0, -0.92]) box(2.34, 1.497, z, 3.015, 0.012, 0.034, '#a8b8b2');
  box(2.38, 2.88, -2.78, 1.98, 1.13, 0.09, brass);
  box(2.38, 2.88, -2.71, 1.84, 0.99, 0.05, '#b8c5bd');
  face(
    [
      [1.46, 2.39, -2.677],
      [2.46, 3.13, -2.677],
      [3.3, 2.39, -2.677]
    ],
    '#7d9291'
  );
  face(
    [
      [1.46, 2.39, -2.674],
      [1.96, 2.94, -2.674],
      [2.79, 2.39, -2.674]
    ],
    '#566f70'
  );
  place(new T.CircleGeometry(0.114, 24), '#f4ce91', 2.87, 3.14, -2.669);
  box(0, 3.95, -0.22, 9.34, 0.12, 5.38, '#dbd2bd');
  for (const y of [0.76, 3.82]) box(0, y, -2.78, 9.2, 0.12, 0.12, trim);
  for (const x of [-4.56, 4.56]) box(x, 0.76, -0.22, 0.12, 0.12, 5.32, trim);

  part = 13;
  // Framed social marks on the wall over the writing desk.
  box(-2.28, 1.41, -2.38, 2.9, 0.13, 0.8, wood);
  for (const x of [-3.56, -1.0]) for (const z of [-2.67, -2.09]) box(x, 0.99, z, 0.09, 0.82, 0.09, brass);
  for (const [x, c] of [
    [-2.95, '#394555'],
    [-1.6, '#4d7282']
  ]) {
    box(x, 2.64, -2.79, 1.15, 1.16, 0.11, brass);
    box(x, 2.64, -2.715, 1.01, 1.02, 0.08, c);
  }
  for (let i = 0; i < 3; i++)
    box(-3.13, 1.54 + i * 0.075, -2.44, 0.55, 0.067, 0.37, ['#80949a', trim, wood][i], [0, i * 0.09, 0]);
  return packets;
}

export const socialMarks = [
  { name: 'GitHub', x: -2.95, y: 2.64, z: -2.66 },
  { name: 'LinkedIn', x: -1.6, y: 2.64, z: -2.66 }
];
