// The real village, as a floor plan. The night shift walks on the lawns as
// well as the paving, so this traces every solid thing at knee height rather
// than reusing the visitor's footpaths. South is +z, as in grounds-layout.js.
import { oil } from '../grounds-layout.js';

export const bounds = { x0: -19.35, z0: -7.75, x1: 18.4, z1: 34.25 };

// x0, z0, x1, z1
export const walls = [
  [-3.95, -3.2, 3.95, 2.95], // the house
  [-7.86, 2.3, -7.36, 6.8], // low walls around its court
  [7.36, 2.3, 7.86, 6.8],
  [-7.86, 9.3, -7.36, 12.78],
  [7.36, 9.3, 7.86, 12.78],
  [-7.86, 12.18, -1.78, 12.8],
  [1.78, 12.18, 7.86, 12.8],
  [-19.6, 5.4, -17.45, 18.65], // the pegboard and its workbench
  [16.45, 5.75, 18.7, 25.25], // the cinema screens
  [11.7, 9.45, 13.5, 11.15], // chess
  [11.66, 11.95, 12.35, 14.02], // the mixing desk
  [-14.98, 29.25, -12.08, 32.75], // orange trees
  [-7.92, 29.25, -5.02, 32.75],
  [-15.75, 32.7, -4.3, 34.6],
  [-14.75, 27.85, -12.4, 28.65], // garden benches
  [-7.6, 27.85, -5.25, 28.65],
  [4.6, 27.45, 5.12, 34.6], // the library
  [13.88, 27.45, 14.4, 34.6],
  [4.6, 29.95, 14.4, 34.6]
];

// x, z, radius
export const posts = [
  [-5.13, 3.47, 0.5], [-4.24, 3.72, 0.36], [-2.25, 3.35, 0.5], [3.3, 3.2, 0.34], [5.13, 3.47, 0.5],
  [-5.13, 11.38, 0.5], [5.13, 11.38, 0.5],
  [-13.65, 6, 0.42], [-13.65, 18, 0.42], [-13.95, 15.92, 0.56], [-12.88, 15.28, 0.56],
  [12.6, 21.5, 0.95],
  [-10, 29.9, 1.42], [-10, 28.5, 0.5], [-15.2, 26.65, 0.34], [-4.85, 26.65, 0.34],
  [7.65, 28.1, 0.3], [11.2, 28.1, 0.3],
  [-2.6, 18.6, 0.44], // the letterbox
  // Trunks. The crowns are gone tonight.
  [-6, 16.3, 0.66], [6.5, 16.72, 0.62], [-4.92, 22.72, 0.52], [5.59, 22.47, 0.56], [-9, 3.4, 0.56],
  [9.3, 3.68, 0.56], [-9.41, 12.76, 0.42], [9.5, 11.44, 0.42], [-11, -3.9, 0.62], [9.2, -4.7, 0.66],
  [-15, 22.7, 0.48], [3.34, 33.3, 0.48], [-3.29, 33.51, 0.45], [-7.9, 0.45, 0.76], [13.2, 1.48, 0.66],
  [-16, 32.2, 0.8], [15.4, 31.7, 0.66],
  // Cypresses, lantern posts and the poles that carry the string lights.
  [-6.74, -0.7, 0.16], [6.69, 0.67, 0.16], [-8, 6, 0.16], [8, 5.52, 0.16], [-3.94, 15.92, 0.16],
  [4.42, 14.6, 0.16], [4.1, 29, 0.16], [-4.16, 31, 0.16], [-18.8, 21, 0.16], [15.56, 26.8, 0.16],
  [-5.6, 21.13, 0.18], [5.6, 21.13, 0.18], [-9.96, 17.87, 0.18], [7.15, 26.59, 0.18], [-3.4, 26.74, 0.18],
  [1.84, 24.8, 0.18], [5, -7.2, 0.18], [-5, -7.2, 0.18], [-6.3, 1, 0.18], [6.3, 1, 0.18],
  [-16, 24.4, 0.13], [-5, 25.15, 0.13], [4.4, 25.57, 0.13], [15.4, 25.85, 0.13],
  // The six lamps of the night shift.
  [-13.1, 11.9, 0.24], [0, 5.6, 0.24], [14.2, 15.6, 0.24], [-10, 25.6, 0.24], [9.45, 25.4, 0.24], [0, 31.4, 0.24]
];

// How high the ground is: the court, the venues' floors and the paths. The
// lawn is almost flat, and everything else is lawn.
const levels = [
  [-7.4, 2.9, 7.4, 12.3, 0.165],
  [-6.1, -6.4, -4.1, 3.8, 0.07],
  [4.1, -6.4, 6.1, 3.8, 0.07],
  [-6, -7.1, 6, -5.1, 0.07],
  [-17.6, 5.2, -11.8, 18.7, 0.095],
  [10.9, 5.2, 16.6, 25.3, 0.095],
  [-11.6, 6.9, -7.3, 9.1, 0.07],
  [7.3, 6.9, 11, 9.1, 0.07],
  [-1.9, 12.3, 1.3, 23.8, 0.1],
  [-14.8, 18.2, 13.1, 20.8, 0.07],
  [-1.3, 23.2, 1.5, 30.6, 0.07],
  [-11.3, 20.1, -8.7, 25.6, 0.07],
  [9.1, 22.6, 11.7, 28.2, 0.07],
  [-16, 25.5, -4, 34, 0.095],
  [-11, 26.9, 11, 29.5, 0.075],
  [4.5, 25.6, 14.5, 30, 0.095]
];
export function floorAt(x, z) {
  let high = 0.025;
  for (const [x0, z0, x1, z1, h] of levels) {
    if (h <= high) continue;
    // A soft edge, so nobody pops up a step.
    const in0 = Math.min(x - x0, x1 - x, z - z0, z1 - z);
    if (in0 > -0.12) high += (h - high) * Math.min(1, (in0 + 0.12) / 0.24);
  }
  return high;
}

// The two buildings you can walk right through.
export const roofs = [
  [-18.3, 5.6, -11.9, 18.4],
  [11, 5.6, 17.2, 25.2]
];

// Where the oil slick is, and the six lamps that wake up a part of the village.
export const portal = oil;
export const lampSpots = [
  { id: 'skills', x: -13.1, z: 11.9 },
  { id: 'patio', x: 0, z: 5.6 },
  { id: 'projects', x: 14.2, z: 15.6 },
  { id: 'garden', x: -10, z: 25.6 },
  { id: 'library', x: 9.45, z: 25.4 },
  { id: 'lookout', x: 0, z: 31.4 }
];

// Every spot belongs to the nearest lamp, give or take the shape of the site.
export function wardAt(x, z) {
  let best = 0,
    near = Infinity;
  for (let i = 0; i < lampSpots.length; i++) {
    const d = Math.hypot(x - lampSpots[i].x, z - lampSpots[i].z);
    if (d < near) {
      near = d;
      best = i;
    }
  }
  return best;
}

const CELL = 0.5,
  BUCKET = 2;

export function arena() {
  const { x0, z0, x1, z1 } = bounds;
  const cols = Math.ceil((x1 - x0) / CELL),
    rows = Math.ceil((z1 - z0) / CELL),
    size = cols * rows;
  const wide = Math.ceil((x1 - x0) / BUCKET) + 1,
    deep = Math.ceil((z1 - z0) / BUCKET) + 1;
  const near = Array.from({ length: wide * deep }, () => []);
  const bucket = (x, z) =>
    near[
      Math.max(0, Math.min(deep - 1, Math.floor((z - z0) / BUCKET))) * wide +
        Math.max(0, Math.min(wide - 1, Math.floor((x - x0) / BUCKET)))
    ];
  // Anything up to a metre and a half wide finds its walls in one bucket.
  const reach = 1.6;
  for (let j = 0; j < deep; j++)
    for (let i = 0; i < wide; i++) {
      const ax = x0 + i * BUCKET - reach,
        az = z0 + j * BUCKET - reach,
        bx = ax + BUCKET + 2 * reach,
        bz = az + BUCKET + 2 * reach;
      const list = near[j * wide + i];
      for (const wall of walls) if (wall[0] < bx && wall[2] > ax && wall[1] < bz && wall[3] > az) list.push(wall);
      for (const post of posts)
        if (post[0] + post[2] > ax && post[0] - post[2] < bx && post[1] + post[2] > az && post[1] - post[2] < bz)
          list.push(post);
    }

  function free(x, z, r = 0) {
    if (x < x0 + r || x > x1 - r || z < z0 + r || z > z1 - r) return false;
    for (const s of bucket(x, z)) {
      if (s.length === 4) {
        const dx = x - Math.max(s[0], Math.min(x, s[2])),
          dz = z - Math.max(s[1], Math.min(z, s[3]));
        if (dx * dx + dz * dz < r * r || (dx === 0 && dz === 0)) return false;
      } else if ((x - s[0]) ** 2 + (z - s[1]) ** 2 < (r + s[2]) ** 2) return false;
    }
    return true;
  }

  // Slide a round body out of whatever it walked into. Says if it touched.
  function settle(body, r, flies = false) {
    let touched = false;
    if (!flies)
      for (const s of bucket(body.x, body.z)) {
        if (s.length === 4) {
          let dx = body.x - Math.max(s[0], Math.min(body.x, s[2])),
            dz = body.z - Math.max(s[1], Math.min(body.z, s[3]));
          const d2 = dx * dx + dz * dz;
          if (d2 >= r * r) continue;
          touched = true;
          if (d2 > 1e-8) {
            const d = Math.sqrt(d2),
              push = (r - d) / d;
            body.x += dx * push;
            body.z += dz * push;
          } else {
            // Inside the wall. Leave by the nearest side.
            const west = body.x - s[0],
              east = s[2] - body.x,
              north = body.z - s[1],
              south = s[3] - body.z,
              least = Math.min(west, east, north, south);
            if (least === west) body.x = s[0] - r;
            else if (least === east) body.x = s[2] + r;
            else if (least === north) body.z = s[1] - r;
            else body.z = s[3] + r;
          }
        } else {
          const dx = body.x - s[0],
            dz = body.z - s[1],
            gap = r + s[2],
            d2 = dx * dx + dz * dz;
          if (d2 >= gap * gap) continue;
          touched = true;
          const d = Math.sqrt(d2) || 0.001,
            push = (gap - d) / d;
          body.x += dx * push || gap;
          body.z += dz * push;
        }
      }
    const x = Math.max(x0 + r, Math.min(x1 - r, body.x)),
      z = Math.max(z0 + r, Math.min(z1 - r, body.z));
    if (x !== body.x || z !== body.z) touched = true;
    body.x = x;
    body.z = z;
    return touched;
  }

  // Walking distance to the hero from every half metre of the village, so
  // bugs come around the buildings instead of pushing against them.
  const blocked = new Uint8Array(size),
    steps = new Uint16Array(size),
    queue = new Int32Array(size * 4);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++)
      blocked[j * cols + i] = free(x0 + (i + 0.5) * CELL, z0 + (j + 0.5) * CELL, 0.22) ? 0 : 1;
  const cell = (x, z) =>
    Math.max(0, Math.min(rows - 1, Math.floor((z - z0) / CELL))) * cols +
    Math.max(0, Math.min(cols - 1, Math.floor((x - x0) / CELL)));
  const around = [1, -1, cols, -cols, cols + 1, cols - 1, -cols + 1, -cols - 1];
  let origin = -1;
  function chart(x, z) {
    let from = cell(x, z);
    if (blocked[from]) {
      // The hero can hug a wall closer than a cell centre can.
      let best = Infinity;
      for (const step of around) {
        const to = from + step;
        if (to < 0 || to >= size || blocked[to]) continue;
        const d = Math.hypot(
          x0 + ((to % cols) + 0.5) * CELL - x,
          z0 + (Math.floor(to / cols) + 0.5) * CELL - z
        );
        if (d < best) {
          best = d;
          from = to;
        }
      }
    }
    if (from === origin) return;
    origin = from;
    steps.fill(65535);
    // Straight steps cost 2 and diagonals 3. Buckets of one cost at a time
    // keep this a flood fill rather than a sort.
    const rings = [[from], [], [], []];
    steps[from] = 0;
    let cost = 0,
      left = 1;
    while (left > 0) {
      const ring = rings[cost % 4];
      rings[cost % 4] = [];
      left -= ring.length;
      for (const at of ring) {
        if (steps[at] !== cost) continue;
        const col = at % cols;
        for (let k = 0; k < 8; k++) {
          const to = at + around[k];
          if (to < 0 || to >= size || blocked[to] || Math.abs((to % cols) - col) > 1) continue;
          if (k > 3) {
            // No squeezing through the gap between two corners.
            const side = around[k] > 0 ? (around[k] > cols ? 1 : -1) : around[k] < -cols ? -1 : 1;
            if (blocked[at + side] || blocked[to - side]) continue;
          }
          const next = cost + (k > 3 ? 3 : 2);
          if (next < steps[to]) {
            steps[to] = next;
            rings[next % 4].push(to);
            left++;
          }
        }
      }
      cost++;
    }
  }
  // The way to the hero from here. Straight, when nothing is in between.
  const way = { x: 0, z: 0, far: 0 };
  function toward(x, z, tx, tz) {
    const dx = tx - x,
      dz = tz - z,
      d = Math.hypot(dx, dz) || 1,
      at = cell(x, z),
      here = steps[at];
    way.x = dx / d;
    way.z = dz / d;
    way.far = d;
    if (here === 65535 || here * CELL * 0.5 < d * 1.13 + 0.8) return way;
    const col = at % cols;
    let sx = 0,
      sz = 0;
    for (let k = 0; k < 8; k++) {
      const to = at + around[k];
      if (to < 0 || to >= size || Math.abs((to % cols) - col) > 1) continue;
      const gain = here - (steps[to] === 65535 ? here + 3 : steps[to]);
      const ox = (to % cols) - col,
        oz = Math.round((to - at - ox) / cols),
        l = ox && oz ? 0.7071 : 1;
      sx += ox * l * gain;
      sz += oz * l * gain;
    }
    const l = Math.hypot(sx, sz);
    if (l > 0.01) {
      way.x = sx / l;
      way.z = sz / l;
    }
    return way;
  }
  return { bounds, free, settle, chart, toward, cell, blocked, steps, cols, rows, size };
}
