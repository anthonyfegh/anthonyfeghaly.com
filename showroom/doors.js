import * as T from '../assets/palace/vendor/three.module.min.js';
import { solids } from '../assets/palace/geometry.js';

import { courtyardDoor } from '../assets/palace/courtyard-door.js';
import { attach, pivot, jambs } from '../assets/palace/door-joinery.js';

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
    build: courtyardDoor,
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
