import * as T from '../assets/palace/vendor/three.module.min.js';
import { solids, staticMesh, seeded } from '../assets/palace/geometry.js';

const iron = '#46433c',
  brass = '#bd9656',
  lime = '#d6c6a9';
const step = T.MathUtils.smoothstep;
const views = [
  { label: 'Closed', yaw: 0.28, pitch: 0.1, opening: 0 },
  { label: 'Half-open', yaw: -0.45, pitch: 0.19, opening: 0.52 },
  { label: 'Open', yaw: 0.48, pitch: 0.19, opening: 1 },
  { label: 'Reverse', yaw: Math.PI - 0.35, pitch: 0.13, opening: 0.28 }
];

function attach(parent, batch, material) {
  const mesh = staticMesh(batch, material);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
function pivot(parent, x, y, z) {
  const group = new T.Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}
function jambs(batch, half, height, arched = false) {
  const width = 0.18;
  for (const sign of [-1, 1]) {
    const x = sign * (half + width / 2);
    batch.box(x, height / 2, 0, width - 0.01, height, 0.27, '#998e7c');
    for (let i = 0; i < 7; i++) {
      const row = height / 7;
      batch.box(
        x,
        (i + 0.5) * row,
        0.003,
        width + (i === 0 ? 0.045 : 0),
        row - 0.009,
        0.31,
        ['#cebea4', lime, '#c5b69d', '#ddcdb0'][i % 4]
      );
    }
  }
  batch.box(0, 0.027, 0.04, 2 * (half + width) + 0.13, 0.054, 0.49, '#aaa08c');
  if (!arched) {
    batch.box(0, height + 0.09, 0, half * 2 + 0.43, 0.18, 0.34, lime);
    batch.box(0, height + 0.197, 0, half * 2 + 0.5, 0.045, 0.37, '#b8aa91');
  }
}

// Geometry is authored in hinge coordinates. A scrub and a reverse pass
// evaluate precisely the same pose as playback.
function courtyard(material) {
  const root = new T.Group(),
    stone = solids(),
    leaf = solids(),
    handle = solids();
  const random = seeded(5721);
  jambs(stone, 0.63, 2.26);
  attach(root, stone, material);
  const hinge = pivot(root, -0.62, 0.057, -0.02);
  leaf.box(0.62, 1.09, -0.015, 1.24, 2.18, 0.085, '#394e48');
  for (let i = 0; i < 8; i++) {
    const x = (i + 0.5) * 0.155;
    leaf.box(x, 1.093, 0.042, 0.149, 2.18, 0.052, ['#5a7768', '#648170', '#527061', '#718877'][i % 4]);
    for (let j = 0; j < 11; j++) {
      const y = 0.04 + random() * 2.06,
        len = Math.min(0.09 + random() * 0.23, 2.18 - y);
      leaf.box(
        x + (random() - 0.5) * 0.124,
        y + len / 2,
        0.069,
        0.002 + random() * 0.004,
        len,
        0.003,
        j % 4 === 0 ? '#ada185' : '#496758'
      );
    }
  }
  for (const y of [0.23, 1.65, 2.01]) {
    leaf.box(0.62, y, -0.078, 1.18, 0.095, 0.055, '#78674e');
    leaf.box(0.22, y, 0.077, 0.42, 0.04, 0.016, iron);
    for (const x of [0.06, 0.21, 0.38]) leaf.lump(x, y, 0.089, 0.012, 0.012, 0.006, '#ac9272');
    leaf.cylinder(0.002, y, 0.001, 0.038, 0.038, 0.14, iron, 12);
  }
  leaf.rod([0.13, 0.31, -0.116], [1.11, 1.56, -0.116], 0.044, '#766650', 4);
  leaf.box(1.075, 1.05, 0.081, 0.093, 0.23, 0.023, iron);
  attach(hinge, leaf, material);
  const lever = pivot(hinge, 1.075, 1.09, 0.106);
  handle.rod([0, 0, 0], [0, 0, 0.068], 0.02, brass);
  handle.rod([0, 0, 0.068], [-0.17, 0, 0.068], 0.023, brass, 12);
  attach(lever, handle, material);
  root.setOpening = (t) => {
    lever.rotation.z = 0.43 * (step(t, 0, 0.13) - step(t, 0.28, 0.52));
    hinge.rotation.y = 1.57 * step(t, 0.12, 0.98);
  };
  return root;
}

function sector(batch, cx, cy, inner, outer, a, b, depth, color) {
  const shape = new T.Shape();
  shape.moveTo(inner * Math.cos(a), inner * Math.sin(a));
  shape.lineTo(outer * Math.cos(a), outer * Math.sin(a));
  shape.absarc(0, 0, outer, a, b, false);
  shape.lineTo(inner * Math.cos(b), inner * Math.sin(b));
  if (inner > 0) shape.absarc(0, 0, inner, b, a, true);
  shape.closePath();
  batch.place(
    new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 }),
    color,
    cx,
    cy,
    -depth / 2
  );
}
function library(material) {
  const root = new T.Group(),
    fixed = solids(),
    radius = 0.82,
    spring = 1.98;
  jambs(fixed, radius, spring, true);
  for (let i = 0; i < 11; i++) {
    const a = (i * Math.PI) / 11,
      b = ((i + 1) * Math.PI) / 11;
    sector(
      fixed,
      0,
      spring,
      radius,
      radius + (i === 5 ? 0.235 : 0.183),
      a + 0.004,
      b - 0.004,
      0.32,
      ['#dac9ac', '#c3ae93', '#d1bfa3'][i % 3]
    );
  }
  const glass = ['#777f7c', '#74908c', '#b19663', '#cfaf70', '#9aafa0', '#7e9594'];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 6,
      b = ((i + 1) * Math.PI) / 6;
    sector(fixed, 0, spring, 0.035, radius - 0.026, a, b, 0.027, glass[i]);
    fixed.rod(
      [0, spring, 0.037],
      [radius * Math.cos(a), spring + radius * Math.sin(a), 0.037],
      0.0145,
      '#4c4438',
      8
    );
  }
  fixed.box(0, spring, 0.01, 2 * radius, 0.075, 0.15, '#654c39');
  attach(root, fixed, material);
  const leaves = [-1, 1].map((side) => {
    const joint = pivot(root, side * radius, 0.057, -0.04),
      batch = solids();
    const cx = (-side * radius) / 2;
    batch.box(cx, 0.936, 0, radius - 0.012, 1.87, 0.085, '#694631');
    for (const y of [0.45, 1.34]) {
      for (const face of [-1, 1]) {
        batch.box(cx, y, face * 0.052, 0.62, 0.75, 0.03, '#aa7e52');
        batch.box(cx, y, face * 0.072, 0.585, 0.713, 0.026, '#664830');
        batch.box(cx, y, face * 0.087, 0.53, 0.65, 0.023, '#855c3c');
        batch.box(cx, y, face * 0.102, 0.445, 0.56, 0.02, '#906646');
      }
    }
    const grip = -side * (radius - 0.095);
    batch.box(grip, 0.947, 0.073, 0.065, 0.18, 0.034, brass);
    batch.lump(grip, 0.98, 0.127, 0.046, 0.046, 0.05, '#c6a567', 0, 1);
    for (const y of [0.24, 1.6]) batch.cylinder(0, y, -0.025, 0.027, 0.027, 0.15, iron);
    attach(joint, batch, material);
    return joint;
  });
  root.setOpening = (t) => {
    leaves[1].rotation.y = -1.52 * step(t, 0, 0.79);
    leaves[0].rotation.y = 1.43 * step(t, 0.23, 1);
  };
  return root;
}

function garden(material) {
  const root = new T.Group(),
    frame = solids(),
    half = 0.84,
    height = 2.14;
  jambs(frame, half, height);
  frame.box(0, height - 0.032, -0.004, 2 * half, 0.061, 0.092, iron);
  attach(root, frame, material);
  const pairs = [-1, 1].map((side) => {
    const first = pivot(root, side * half, 0.06, 0),
      w = half / 2,
      sign = -side;
    const second = pivot(first, sign * w, 0, 0);
    for (const [index, joint] of [first, second].entries()) {
      const batch = solids(),
        cx = (sign * w) / 2;
      for (const x of [0.025, w - 0.025]) batch.box(sign * x, 1.01, 0, 0.048, 2.02, 0.079, '#476458');
      for (const y of [0.055, 0.96, 1.965]) batch.box(cx, y, 0, w, 0.1, 0.08, '#516e5d');
      for (let i = 0; i < 20; i++) {
        const y = 0.14 + i * 0.089 + (i >= 10 ? 0.056 : 0);
        batch.box(cx, y, 0, w - 0.08, 0.088, 0.028, ['#729079', '#63866f', '#577661'][i % 3], [-0.44, 0, 0]);
      }
      for (const y of [0.27, 1.73]) batch.cylinder(0, y, 0, 0.023, 0.023, 0.098, '#494c40');
      if (index === 1)
        batch.rod([sign * (w - 0.065), 0.99, 0.062], [sign * (w - 0.065), 1.14, 0.062], 0.015, brass);
      attach(joint, batch, material);
    }
    return [first, second];
  });
  root.setOpening = (t) => {
    pairs.forEach(([first, second], i) => {
      const a = 1.44 * step(t, i * 0.07, 0.94 + i * 0.06) * (i === 0 ? 1 : -1);
      first.rotation.y = -a;
      second.rotation.y = 2 * a;
    });
  };
  return root;
}

export const doors = [
  {
    id: 'courtyard-door',
    name: 'Courtyard door',
    room: 'Bedroom entrance',
    duration: 1850,
    description: 'Press the brass lever. Eight painted boards swing in together on old iron straps.',
    build: courtyard,
    palette: [
      ['Sage paint', '#648170'],
      ['Limestone', lime],
      ['Worn brass', brass]
    ],
    sheet: './previews/courtyard-door.webp'
  },
  {
    id: 'library-doors',
    name: 'Library doors',
    room: 'Library entrance',
    duration: 2400,
    description: 'Under a fan of coloured glass, one walnut leaf clears the centre before the other follows.',
    build: library,
    palette: [
      ['Walnut', '#855c3c'],
      ['Amber glass', '#cfaf70'],
      ['Sea glass', '#74908c']
    ],
    sheet: './previews/library-doors.webp'
  },
  {
    id: 'garden-shutters',
    name: 'Garden shutters',
    room: 'Garden entrance',
    duration: 2050,
    description:
      'Four louvred leaves fold into two pairs. Watch from the side as their free ends follow the overhead track.',
    build: garden,
    palette: [
      ['Olive paint', '#63866f'],
      ['Cast iron', iron],
      ['Limestone', lime]
    ],
    sheet: './previews/garden-shutters.webp'
  }
].map((door) => ({ ...door, views }));
