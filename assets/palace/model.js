import * as T from './vendor/three.module.min.js';
import { solids, seeded } from './geometry.js';

const white = '#f4f1e7',
  lime = '#e9e6d9',
  stone = '#ac9f87',
  timber = '#796249',
  shutters = '#668379';
export const frontHinge = [-0.54, 0, 2.14];
export const windows = [
  { x: -1.94, y: 1.88, w: 1.12, h: 1.2 },
  { x: 1.84, y: 1.93, w: 0.8, h: 1.0 }
];

// All fourteen letters build the exterior. The larger Bedroom has its own walls
// behind the threshold, so its dimensions do not determine the size of the roof.
export function makeHouse() {
  const parts = Array.from({ length: 14 }, solids),
    rng = seeded(4579);
  const [
    base,
    walls,
    stonework,
    eaves,
    tiles,
    chimney,
    joinery,
    door,
    repairs,
    arbor,
    vine,
    porch,
    kitchen,
    hardware
  ] = parts;
  const pick = (a) => a[Math.floor(rng() * a.length)];
  base.box(0, 0.15, -0.14, 6.85, 0.56, 4.88, stone);
  base.box(-0.05, 0.34, 2.6, 1.87, 0.28, 1.06, '#c7beaa');
  base.box(0.08, 0.15, 3.2, 1.56, 0.2, 0.49, '#b9b19c');
  for (const [x, w] of [
    [-1.94, 2.8],
    [1.94, 2.8]
  ])
    walls.box(x, 1.81, 2.25, w, 2.84, 0.32, white);
  walls.box(0, 2.89, 2.25, 1.09, 0.68, 0.32, white);
  walls.box(0, 1.81, -2.53, 6.68, 2.84, 0.3, lime);
  for (const x of [-3.21, 3.21]) walls.box(x, 1.81, -0.14, 0.28, 2.84, 4.8, lime);
  for (const x of [-3.35, 3.35])
    walls.face(
      [
        [x, 3.21, 2.42],
        [x, 4.37, -0.2],
        [x, 3.21, -2.7]
      ],
      white
    );

  // The door has a stone lintel and two slightly different jambs.
  for (const x of [-0.65, 0.65])
    for (let i = 0; i < 5; i++) {
      stonework.box(
        x,
        0.61 + i * 0.435,
        2.407,
        0.23 + rng() * 0.045,
        0.415,
        0.13,
        pick(['#c5bcab', '#d6cbb7', '#cfc3ad'])
      );
    }
  stonework.box(0, 2.67, 2.414, 1.61, 0.25, 0.18, '#cbbfac');
  for (let i = 0; i < 15; i++)
    stonework.box(
      -3.16 + i * 0.45,
      0.45 + rng() * 0.035,
      2.412,
      0.42,
      0.15 + rng() * 0.1,
      0.075,
      pick([stone, '#c6bca8', '#bdaf99'])
    );

  // Short rafters and shallow, overlapping rows of sun-faded clay tiles.
  const ridgeY = 4.37,
    ridgeZ = -0.2,
    slope = 0.437;
  for (const sign of [-1, 1]) {
    const edgeZ = ridgeZ + sign * 2.88,
      edgeY = ridgeY - 2.88 * slope;
    const a = [-3.57, ridgeY, ridgeZ],
      b = [3.57, ridgeY, ridgeZ],
      c = [3.57, edgeY, edgeZ],
      d = [-3.57, edgeY, edgeZ];
    eaves.face([a, b, c, a, c, d], '#976e57');
    eaves.box(0, edgeY - 0.055, edgeZ, 7.17, 0.13, 0.105, timber);
    for (let col = 0; col < 22; col++) {
      const x = -3.43 + col * 0.326;
      eaves.rod(
        [x, edgeY + 0.07, edgeZ - sign * 0.35],
        [x, edgeY - 0.07, edgeZ + sign * 0.055],
        0.052,
        timber,
        5
      );
      for (let row = 0; row < 8; row++) {
        const z0 = row * 0.356,
          z1 = z0 + 0.367;
        const color = pick(['#bb8164', '#b47a5e', '#be8669', '#b98164', '#b27d64', '#bf896b']);
        // Curved cap and the flat pan beneath it, one face set per tile.
        const crown = (u, v) => [
          x + u,
          ridgeY - v * slope + 0.026 + 0.052 * Math.cos(((u / 0.16) * Math.PI) / 2),
          ridgeZ + sign * v
        ];
        for (const [u, v] of [
          [-0.16, -0.065],
          [-0.065, 0.065],
          [0.065, 0.16]
        ]) {
          const p = crown(u, z0),
            q = crown(v, z0),
            r = crown(v, z1),
            s = crown(u, z1);
          tiles.face([p, q, r, p, r, s], color);
        }
      }
    }
  }
  chimney.box(-1.75, 4.11, -0.86, 0.47, 0.99, 0.47, '#d2cabc');
  chimney.box(-1.75, 4.6, -0.86, 0.55, 0.1, 0.55, stone);
  chimney.cylinder(-1.75, 4.8, -0.86, 0.111, 0.14, 0.33, '#9b6b52');
  for (const x of [-3.24, 3.11]) chimney.rod([x, 0.32, 2.48], [x, 3.06, 2.48], 0.042, '#888a7c');

  for (const { x, y, w, h } of windows) {
    joinery.box(x, y, 2.423, w + 0.16, h + 0.16, 0.085, '#a59d89');
    joinery.box(x, y, 2.469, w, h, 0.035, '#748983');
    for (const k of [-0.5, 0, 0.5]) joinery.box(x + k * w, y, 2.509, 0.04, h + 0.045, 0.045, '#dedace');
    for (const k of [-0.5, 0.15, 0.5]) joinery.box(x, y + k * h, 2.509, w, 0.035, 0.044, '#dedace');
    joinery.box(x, y - h / 2 - 0.095, 2.49, w + 0.29, 0.11, 0.29, '#c7bfaa');
    for (const sign of [-1, 1]) {
      const sx = x + sign * (w * 0.73 + 0.065);
      joinery.box(sx, y, 2.464, w * 0.43, h + 0.03, 0.075, shutters);
      for (let j = 0; j < 8; j++)
        joinery.box(sx, y - h * 0.39 + j * h * 0.11, 2.518, w * 0.34, 0.06, 0.04, '#799387', [-0.27, 0, 0]);
      for (const k of [-0.32, 0.32])
        joinery.box(sx - sign * w * 0.17, y + k * h, 2.546, 0.09, 0.037, 0.023, '#4e5850');
    }
  }
  // An old painted plank door, held on the same hinge for the walk inside.
  door.box(0, 1.49, 2.14, 1.08, 2.16, 0.11, '#48635e');
  for (let i = 0; i < 7; i++)
    door.box(-0.452 + i * 0.15, 1.49, 2.206, 0.142, 2.1, 0.026, pick(['#638078', '#58776d', '#638077']));
  for (const y of [0.65, 1.88, 2.41]) door.box(0, y, 2.239, 1.01, 0.082, 0.041, '#516e65');
  door.box(0.38, 1.41, 2.274, 0.064, 0.17, 0.028, '#443e35');
  door.rod([0.38, 1.45, 2.3], [0.26, 1.45, 2.3], 0.025, '#b29b6e');

  // Sparse islands where generations of limewash have worn back to masonry.
  for (const [cx, cy, n] of [
    [-2.93, 0.89, 7],
    [2.67, 0.88, 9],
    [-0.93, 2.95, 4],
    [1.12, 1.01, 4]
  ]) {
    for (let i = 0; i < n; i++) {
      const x = cx + (rng() - 0.5) * 0.49,
        y = cy + (rng() - 0.5) * 0.24,
        w = 0.09 + rng() * 0.19,
        h = 0.03 + rng() * 0.07;
      repairs.face(
        [
          [x - w, y, 2.415],
          [x - 0.4 * w, y + h, 2.415],
          [x + w, y + 0.45 * h, 2.415],
          [x - w, y, 2.415],
          [x + w, y + 0.45 * h, 2.415],
          [x + 0.6 * w, y - h, 2.415]
        ],
        pick(['#d0cbbb', '#d7d1c2', '#c6bdab'])
      );
    }
  }
  for (const sign of [-1, 1])
    for (let i = 0; i < 6; i++)
      repairs.box(
        sign * 3.2,
        0.69 + i * 0.41,
        2.412,
        0.21 + rng() * 0.16,
        0.12 + rng() * 0.1,
        0.035,
        pick(['#dad5c7', '#c8c0af'])
      );

  // A vine shades the bench at one end of the house.
  for (const x of [1.01, 3.2]) {
    arbor.rod([x, 0.1, 3.78], [x + 0.035, 2.63, 3.68], 0.06, timber, 7);
    arbor.rod([x, 2.8, 2.38], [x, 2.58, 3.81], 0.064, timber, 7);
  }
  arbor.rod([0.91, 2.59, 3.73], [3.32, 2.59, 3.73], 0.068, timber);
  for (let i = 0; i < 9; i++)
    arbor.rod([0.99 + i * 0.276, 2.81, 2.36], [1.05 + i * 0.276, 2.64, 3.88], 0.028, '#937f61', 5);
  vine.rod([3.23, 0.12, 3.68], [3.07, 1.4, 3.66], 0.075, '#77684f');
  vine.rod([3.07, 1.4, 3.66], [3.21, 2.57, 3.66], 0.048, '#77684f');
  for (let i = 0; i < 62; i++) {
    const x = 1.05 + rng() * 2.2,
      z = 2.49 + rng() * 1.34;
    vine.lump(
      x,
      2.85 - (z - 2.49) * 0.13 + rng() * 0.08,
      z,
      0.14 + rng() * 0.16,
      0.045 + rng() * 0.09,
      0.16,
      pick(['#748151', '#8b965b', '#6c7849', '#9c9b63']),
      rng() * 6
    );
  }
  const seatX = 1.64,
    seatZ = 2.95;
  porch.box(seatX, 0.65, seatZ, 0.49, 0.075, 0.46, '#bb9b65');
  for (const x of [-0.2, 0.2])
    for (const z of [-0.17, 0.17]) porch.box(seatX + x, 0.38, seatZ + z, 0.045, 0.53, 0.045, timber);
  for (const x of [-0.2, 0.2]) porch.box(seatX + x, 0.89, seatZ - 0.19, 0.05, 0.97, 0.05, timber);
  for (const y of [0.93, 1.13, 1.29]) porch.box(seatX, y, seatZ - 0.19, 0.44, 0.066, 0.047, timber);
  for (const [x, z, r] of [
    [-0.98, 2.77, 0.23],
    [2.77, 3.27, 0.2],
    [-1.42, 2.63, 0.14]
  ]) {
    porch.cylinder(x, 0.27, z, r, r * 0.65, 0.39, '#ac7054');
    porch.cylinder(x, 0.47, z, r * 1.08, r * 1.08, 0.064, '#bb8261');
    porch.cylinder(x, 0.507, z, r * 0.95, r * 0.95, 0.016, '#605342');
    for (let i = 0; i < 8; i++) {
      const a = rng() * 6.28,
        ex = x + 0.8 * r * Math.cos(a),
        ez = z + 0.8 * r * Math.sin(a),
        y = 0.58 + rng() * 0.19;
      porch.rod([x, 0.49, z], [ex, y, ez], 0.011, '#6f8053', 4);
      porch.lump(ex, y - 0.04, ez, 0.073, 0.047, 0.061, '#788659', a);
      porch.lump(ex, y + 0.035, ez, 0.043, 0.039, 0.043, pick(['#b85c50', '#c07163', '#c78773']), a);
    }
  }
  // A small high window faces the lane on the gable end.
  joinery.box(3.36, 2.13, 0.77, 0.07, 0.87, 0.68, '#b3aa97');
  joinery.box(3.405, 2.13, 0.77, 0.04, 0.7, 0.53, '#69827c');
  for (const z of [0.54, 0.77, 1.0]) joinery.box(3.436, 2.13, z, 0.045, 0.73, 0.027, '#e1dbcc');
  joinery.box(3.437, 2.14, 0.77, 0.04, 0.025, 0.51, '#e1dbcc');
  joinery.box(3.42, 1.69, 0.77, 0.2, 0.09, 0.79, '#c7bfaa');
  // Low service addition tucked behind the right gable.
  kitchen.box(3.62, 1.12, -1.23, 1.2, 2.26, 2.33, '#d6d2c3');
  kitchen.box(3.67, 2.31, -1.24, 1.43, 0.17, 2.53, '#a69b83', [0, 0, -0.12]);
  kitchen.box(4.23, 1.48, -1.19, 0.04, 0.57, 0.55, '#78918a');
  hardware.rod([-0.88, 2.45, 2.44], [-0.88, 2.45, 2.67], 0.023, '#515950');
  hardware.cylinder(-0.88, 2.47, 2.66, 0.08, 0.17, 0.1, '#64776b');
  hardware.lump(-0.88, 2.35, 2.66, 0.084, 0.093, 0.084, '#ead3a0');
  hardware.box(2.94, 1.46, 2.443, 0.15, 0.22, 0.07, '#b9beb0');
  hardware.rod([2.94, 1.57, 2.44], [2.94, 2.99, 2.44], 0.014, '#a6a798', 5);
  // A line off the kitchen has two towels drying beside the little garden.
  const A = [4.08, 1.94, 0.04],
    B = [5.2, 1.79, 2.5];
  hardware.rod([5.2, 0.04, 2.5], B, 0.036, '#877a65');
  hardware.rod(A, B, 0.012, '#8e826c', 4);
  for (const [t, length, color] of [
    [0.28, 0.51, '#c7bab0'],
    [0.61, 0.38, '#9baba0']
  ]) {
    const x = A[0] + (B[0] - A[0]) * t,
      z = A[2] + (B[2] - A[2]) * t,
      y = A[1] + (B[1] - A[1]) * t;
    for (let i = 0; i < 5; i++) {
      const point = (n, bottom) => [
        x + n * 0.038 + (bottom ? 0.04 : 0.014) * Math.cos(n * 1.65),
        y - n * 0.005 - (bottom ? length : 0),
        z + n * 0.087
      ];
      const a = point(i, false),
        b = point(i + 1, false),
        c = point(i + 1, true),
        d = point(i, true);
      hardware.face([a, b, c, a, c, d], color);
    }
  }
  return parts.map((part) => part.surfaces);
}

// The front edge meets the cottage threshold. The other three walls belong
// to the Bedroom and can extend well beyond the exterior on all sides.
export const bedroom = { width: 25.2, depth: 18.9, front: 2.47, floor: 0.64, ceiling: 7.24 };
const bedOffset = [2.7, 0, -13.6],
  deskOffset = [-2.765, 0, -13.6];
export const bedroomLamp = [bedOffset[0] + 0.08, 2.18, bedOffset[2] - 1.47];

function bedroomShell(room) {
  const { box, face } = room,
    { width, depth, front, floor, ceiling } = bedroom;
  const back = front - depth,
    middle = (front + back) / 2,
    half = width / 2;
  const lime = '#e9e1d1',
    stone = '#c6b8a2',
    wood = '#897765',
    paint = '#939d91';
  const random = seeded(16724);
  box(0, floor - 0.13, middle, width, 0.25, depth, '#aba392');
  box(0, (floor + ceiling) / 2, back - 0.11, width + 0.44, ceiling - floor, 0.22, lime);
  for (const sign of [-1, 1]) {
    box(sign * (half + 0.11), (floor + ceiling) / 2, middle, 0.22, ceiling - floor, depth, lime);
    box(sign * (half - 0.04), floor + 0.12, middle, 0.08, 0.24, depth, stone);
    box(sign * (half - 0.045), ceiling - 0.26, middle, 0.09, 0.19, depth, '#d7cdbb');
  }
  box(0, floor + 0.12, back + 0.04, width, 0.24, 0.08, stone);
  const wing = half - 0.54;
  for (const sign of [-1, 1])
    box(sign * (0.54 + wing / 2), (floor + ceiling) / 2, front + 0.1, wing, ceiling - floor, 0.2, lime);
  box(0, (2.55 + ceiling) / 2, front + 0.1, 1.08, ceiling - 2.55, 0.2, lime);
  box(0, ceiling + 0.09, middle, width, 0.18, depth, '#d9d4c7');

  // Honed limestone paving. A band of inlaid cement tile traces the
  // room's perimeter at the scale of a footstep, including the distant bays.
  const tile = 0.9,
    tiles = ['#d0c7b5', '#d8ccba', '#d4c9b8', '#d1c7b7', '#d6ccba'];
  function floorFace(x, z, r, color, diamond = false, y = floor + 0.009) {
    const points = diamond
      ? [
          [x - r, y, z],
          [x, y, z + r],
          [x + r, y, z],
          [x, y, z - r]
        ]
      : [
          [x - r, y, z - r],
          [x - r, y, z + r],
          [x + r, y, z + r],
          [x + r, y, z - r]
        ];
    face([...points.slice(0, 3), points[0], points[2], points[3]], color);
  }
  for (let col = 0; col < 28; col++)
    for (let row = 0; row < 21; row++) {
      const x = -half + (col + 0.5) * tile,
        z = front - (row + 0.5) * tile;
      floorFace(x, z, tile * 0.495, tiles[Math.floor(random() * tiles.length)]);
      if (Math.min(col, row, 27 - col, 20 - row) === 2) {
        floorFace(x, z, tile * 0.37, '#a4a797', true, floor + 0.014);
        floorFace(x, z, tile * 0.22, '#d7c9b3', true, floor + 0.017);
        floorFace(x, z, tile * 0.068, '#a7735f', true, floor + 0.019);
      }
    }

  // The straight part of each plaster bay is free for future exhibits.
  // High fanlights give the wall a human scale without filling that space.
  const bay = width / 5,
    wallZ = back + 0.021,
    archY = 4.52,
    rise = 1.86;
  for (let i = 0; i < 5; i++) {
    const cx = (i - 2) * bay;
    const base = 5.17,
      rx = 1.22,
      ry = 0.75;
    const fan = (t, dx, dy) => [cx + dx * Math.cos(t), base + dy * Math.sin(t), wallZ + 0.026];
    for (let n = 0; n < 24; n++) {
      const angle = (Math.PI * n) / 24,
        next = (Math.PI * (n + 1)) / 24;
      const arc = (t, r, h, z) => [cx + r * Math.cos(t), archY + h * Math.sin(t), z];
      const p = arc(angle, 2.29, rise, wallZ),
        q = arc(next, 2.29, rise, wallZ),
        r = arc(next, 2.39, rise + 0.1, wallZ),
        v = arc(angle, 2.39, rise + 0.1, wallZ);
      face([p, q, r, p, r, v], '#cec3b1');
      // Radial glazing sits up under each arch.
      const left = fan(angle, rx, ry),
        right = fan(next, rx, ry);
      face(
        [[cx, base, wallZ + 0.026], left, right],
        ['#c4d3ca', '#d8ddd0', '#cfdbd0'][Math.floor(n / 4) % 3]
      );
      const outerL = fan(angle, rx + 0.073, ry + 0.073),
        outerR = fan(next, rx + 0.073, ry + 0.073);
      face([left, right, outerR, left, outerR, outerL], paint);
      if (n % 4 === 0) {
        room.rod([cx, base, wallZ + 0.043], [left[0], left[1], wallZ + 0.043], 0.019, paint, 5);
      }
    }
    for (const sign of [-1, 1]) {
      box(cx + sign * 2.345, (floor + archY) / 2, wallZ, 0.105, archY - floor, 0.13, '#d8cebb');
      box(cx + sign * 2.345, archY, wallZ, 0.21, 0.115, 0.18, stone);
    }
    box(cx, 5.15, wallZ + 0.035, 2.64, 0.09, 0.16, paint);
  }
  // Slim ceiling joists and two lengthwise beams make the depth legible
  // from the doorway. Their ends rest on corbels above the usable side walls.
  for (let i = 0; i <= 7; i++) {
    const z = back + 0.42 + i * 2.55;
    box(0, ceiling - 0.12, z, width, 0.24, 0.17, wood);
    for (const sign of [-1, 1]) {
      box(sign * (half - 0.16), ceiling - 0.36, z, 0.33, 0.32, 0.27, '#c7bdab');
    }
  }
  for (const x of [-4.3, 4.3]) box(x, ceiling - 0.31, middle, 0.28, 0.22, depth, '#80705e');
  for (const sign of [-1, 1]) {
    for (const z of [-13, -7.2, -1.4]) {
      const x = sign * (half - 0.022);
      box(x, 4.63, z, 0.08, 2.02, 1.63, stone);
      box(x - sign * 0.058, 4.63, z, 0.045, 1.82, 1.43, '#c0d0c7');
      for (const dz of [-0.24, 0.24]) box(x - sign * 0.1, 4.63, z + dz, 0.052, 1.82, 0.044, paint);
      box(x - sign * 0.1, 4.68, z, 0.052, 0.045, 1.43, paint);
      box(x - sign * 0.061, 3.59, z, 0.23, 0.11, 1.84, '#bdaf99');
    }
  }
}

export function makeBedroom() {
  const room = solids(),
    bed = solids(),
    desk = solids();
  bedroomShell(room);
  const wood = '#62463a',
    brass = '#c19758',
    lit = '#ffc473',
    trim = '#f6dfb8';
  const { box, cylinder, place, face } = bed;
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
  // Framed social marks on the wall over the writing desk.
  desk.box(-2.28, 1.41, -2.38, 2.9, 0.13, 0.8, wood);
  for (const x of [-3.56, -1.0])
    for (const z of [-2.67, -2.09]) desk.box(x, 0.99, z, 0.09, 0.82, 0.09, brass);
  for (const [x, c] of [
    [-2.95, '#394555'],
    [-1.6, '#4d7282']
  ]) {
    desk.box(x, 2.64, -2.79, 1.15, 1.16, 0.11, brass);
    desk.box(x, 2.64, -2.715, 1.01, 1.02, 0.08, c);
  }
  for (let i = 0; i < 3; i++)
    desk.box(-3.13, 1.54 + i * 0.075, -2.44, 0.55, 0.067, 0.37, ['#80949a', trim, wood][i], [0, i * 0.09, 0]);
  for (const [furniture, offset] of [
    [bed, bedOffset],
    [desk, deskOffset]
  ]) {
    for (const surface of furniture.surfaces) {
      surface.geometry.translate(...offset);
      room.surfaces.push(surface);
    }
  }
  return room;
}

export const socialMarks = [
  { name: 'GitHub', x: -2.95 + deskOffset[0], y: 2.64, z: -2.66 + deskOffset[2] },
  { name: 'LinkedIn', x: -1.6 + deskOffset[0], y: 2.64, z: -2.66 + deskOffset[2] }
];
