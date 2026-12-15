// Floor plans in world X/Z. Rectangles already include clearance for the visitor.
// One connected outdoor plan serves every part of the grounds.
import { groundsPlan, pavedPlan } from './grounds-layout.js';

import { cottagePlan } from './cottage-plan.js';

const plans = { patio: groundsPlan, paving: pavedPlan, cottage: cottagePlan };
function inside([l, n, r, s], x, z, pad) {
  return x >= l - pad && x <= r + pad && z >= n - pad && z <= s + pad;
}
export function onFloor(room, x, z) {
  const plan = plans[room];
  return (
    plan?.floors.some((r) => inside(r, x, z, 0.00001)) && !plan.blocks.some((r) => inside(r, x, z, -0.00001))
  );
}
export function floorHeight(room, x, z) {
  if (room === 'cottage') return 0;
  const ramp = Math.min(7.87 - Math.abs(x), z - 2.03, 12.83 - z);
  const t = Math.max(0, Math.min(1, ramp / 0.71));
  return 0.065 + 0.095 * t * t * (3 - 2 * t);
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// Clip a movement segment to the union of floor rectangles, stopping at
// the first solid. Reuse this for visibility edges and hand-steered steps.
function sweep(plan, a, b) {
  const x = a.x,
    z = a.z,
    dx = b.x - x,
    dz = b.z - z;
  const invX = Math.abs(dx) < 1e-10 ? 0 : 1 / dx,
    invZ = Math.abs(dz) < 1e-10 ? 0 : 1 / dz;
  let end = 1,
    through = 0;
  // An edge is walkable. A movement tangential to a block stays outside it.
  for (const r of plan.blocks) {
    if (!invX && (x <= r[0] + 1e-7 || x >= r[2] - 1e-7)) continue;
    if (!invZ && (z <= r[1] + 1e-7 || z >= r[3] - 1e-7)) continue;
    const enter = Math.max(
      0,
      invX ? (r[dx > 0 ? 0 : 2] - x) * invX : 0,
      invZ ? (r[dz > 0 ? 1 : 3] - z) * invZ : 0
    );
    if (enter >= end) continue;
    const exit = Math.min(
      end,
      invX ? (r[dx > 0 ? 2 : 0] - x) * invX : 1,
      invZ ? (r[dz > 0 ? 3 : 1] - z) * invZ : 1
    );
    if (enter < exit - 1e-8) end = enter;
  }
  while (through < end) {
    let next = through;
    for (const r of plan.floors) {
      if (!invX && (x < r[0] - 1e-7 || x > r[2] + 1e-7)) continue;
      if (!invZ && (z < r[1] - 1e-7 || z > r[3] + 1e-7)) continue;
      const enter = Math.max(
        invX ? (r[dx > 0 ? 0 : 2] - x) * invX : 0,
        invZ ? (r[dz > 0 ? 1 : 3] - z) * invZ : 0
      );
      if (enter > through + 1e-8) continue;
      const exit = Math.min(
        invX ? (r[dx > 0 ? 2 : 0] - x) * invX : 1,
        invZ ? (r[dz > 0 ? 3 : 1] - z) * invZ : 1
      );
      if (exit >= end - 1e-8) return end;
      next = Math.max(next, exit);
    }
    if (next === through) break;
    through = next;
  }
  return through;
}
const charts = new WeakMap();
function chart(room) {
  const plan = plans[room];
  if (charts.has(plan)) return charts.get(plan);
  const borders = [...plan.floors, ...plan.blocks];
  const xs = new Set(borders.flatMap((r) => [r[0], r[2]])),
    zs = new Set(borders.flatMap((r) => [r[1], r[3]]));
  const bends = [];
  for (const x of xs)
    for (const z of zs) {
      // Only concave corners can bend a shortest path.
      const corners =
        Number(onFloor(room, x - 0.001, z - 0.001)) +
        Number(onFloor(room, x + 0.001, z - 0.001)) +
        Number(onFloor(room, x - 0.001, z + 0.001)) +
        Number(onFloor(room, x + 0.001, z + 0.001));
      if (corners === 3) bends.push({ x, z });
    }
  const graph = bends.map(() => new Float64Array(bends.length));
  for (let i = 0; i < bends.length; i++)
    for (let j = 0; j < i; j++) {
      const a = bends[i],
        b = bends[j];
      graph[i][j] = graph[j][i] = sweep(plan, a, b) === 1 ? distance(a, b) : Infinity;
    }
  const result = { bends, graph };
  charts.set(plan, result);
  return result;
}
// Sweep to first contact, then spend the remaining displacement along the
// open axis. All edges on the plan are axis-aligned. Even a fast diagonal
// across a very thin corner must test the whole segment, not just its end.
export function slide(room, eye, dx, dz) {
  const plan = plans[room];
  const x = eye.x,
    z = eye.z;
  const t = sweep(plan, eye, { x: x + dx, z: z + dz });
  eye.x += dx * t;
  eye.z += dz * t;
  if (t < 1 && dx && dz) {
    const alongX = dx * (1 - t) * sweep(plan, eye, { x: x + dx, z: eye.z });
    const alongZ = dz * (1 - t) * sweep(plan, eye, { x: eye.x, z: z + dz });
    if (Math.abs(alongX) > Math.abs(alongZ)) eye.x += alongX;
    else eye.z += alongZ;
  }
  return Math.hypot(eye.x - x, eye.z - z);
}
// Give a little leeway at narrow openings, such as the two lantern posts.
// Only help a nearly straight approach to a lane edge. Never attract the
// camera to a waypoint, change its heading, or steer around a display.
export function freeStep(room, eye, dx, dz) {
  const across = Math.abs(dx) > Math.abs(dz);
  const along = across ? dx : dz;
  const side = across ? dz : dx;
  if (!along || Math.abs(side) > 0.3 * Math.abs(along)) return slide(room, eye, dx, dz);
  const lead = 1.2 / Math.abs(along);
  const t = sweep(plans[room], eye, { x: eye.x + dx * lead, z: eye.z + dz * lead });
  if (t === 1) return slide(room, eye, dx, dz);
  const axis = across ? 0 : 1;
  const at = (across ? eye.x : eye.z) + along * lead * t + 0.04 * Math.sign(along);
  const from = across ? eye.z : eye.x;
  const to = from + side * lead * t;
  let gap = Infinity;
  for (const rect of plans[room].floors) {
    if (at < rect[axis] || at > rect[axis + 2]) continue;
    const lo = rect[1 - axis],
      hi = rect[3 - axis];
    if (to >= lo && to <= hi) return slide(room, eye, dx, dz);
    const offset = (to < lo ? lo + 0.16 : hi - 0.16) - to;
    if (Math.abs(offset) < Math.abs(gap)) gap = offset;
  }
  if (Math.abs(gap) > 0.75) return slide(room, eye, dx, dz);
  const slope = side / Math.abs(along) + gap / Math.max(0.32, t * 1.2);
  const steer = Math.max(-0.45, Math.min(0.45, slope));
  const step = Math.hypot(dx, dz) / Math.hypot(1, steer);
  const ahead = Math.sign(along) * step,
    sideways = step * steer;
  return across ? slide(room, eye, ahead, sideways) : slide(room, eye, sideways, ahead);
}
// Most clicks are one straight segment. A visibility graph handles a table,
// a garden wall or any other corner between the visitor and the click.
export function floorRoute(room, from, to, preferPaving = false) {
  if (preferPaving && room === 'patio') {
    const path = floorRoute('paving', from, to);
    if (path) return path;
  }
  if (!onFloor(room, from.x, from.z) || !onFloor(room, to.x, to.z)) return null;
  const clear = (a, b) => sweep(plans[room], a, b) === 1;
  if (clear(from, to)) return [to];
  const { bends, graph } = chart(room);
  const points = [...bends, from, to],
    start = bends.length,
    end = start + 1;
  const costs = points.map(() => Infinity),
    previous = [],
    visited = new Set();
  costs[start] = 0;
  while (true) {
    let current = -1;
    for (let i = 0; i < costs.length; i++) {
      if (!visited.has(i) && costs[i] < (current < 0 ? Infinity : costs[current])) current = i;
    }
    if (current < 0) return null;
    if (current === end) break;
    visited.add(current);
    points.forEach((p, i) => {
      if (visited.has(i)) return;
      const edge =
        graph[current]?.[i] ?? (clear(points[current], p) ? distance(points[current], p) : Infinity);
      if (costs[current] + edge < costs[i]) {
        costs[i] = costs[current] + edge;
        previous[i] = current;
      }
    });
  }
  const route = [];
  for (let i = end; i !== start; i = previous[i]) route.unshift(points[i]);
  return soften(room, from, route);
}

// A cubic with its handles just past the bend crosses the open side of
// the corner and remains tangent to both straight legs. Verify every chord
// against the full plan. Fall back to the exact bend in a narrow gap.
function soften(room, from, path) {
  const out = [];
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i - 1] || from,
      b = path[i],
      c = path[i + 1];
    const d = distance(a, b),
      e = distance(b, c);
    const r = Math.min(1.43, d * 0.46, e * 0.46);
    if (r < 0.075) {
      out.push(b);
      continue;
    }
    const ax = ((a.x - b.x) * r) / d,
      az = ((a.z - b.z) * r) / d;
    const cx = ((c.x - b.x) * r) / e,
      cz = ((c.z - b.z) * r) / e;
    const arc = [];
    let prev = out.at(-1) || from;
    for (let k = 0; k <= 10; k++) {
      const t = k * 0.1,
        u = 1 - t;
      const enter = u * u * (u - 1.11 * t),
        exit = t * t * (t - 1.11 * u);
      const p = { x: b.x + ax * enter + cx * exit, z: b.z + az * enter + cz * exit };
      if (sweep(plans[room], prev, p) < 1) break;
      arc.push(p);
      prev = p;
    }
    if (arc.length === 11) out.push(...arc);
    else out.push(b);
  }
  out.push(path.at(-1));
  return out;
}
