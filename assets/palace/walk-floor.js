// Floor plans in world X/Z. Rectangles already include clearance for the visitor.
// One connected outdoor plan serves every part of the grounds.
import { groundsPlan } from './grounds-layout.js';

const plans = { patio: groundsPlan };
function inside([l, n, r, s], x, z, pad) {
  return x >= l - pad && x <= r + pad && z >= n - pad && z <= s + pad;
}
export function onFloor(room, x, z) {
  const plan = plans[room];
  return plan?.floors.some(r => inside(r, x, z, .00001)) && !plan.blocks.some(r => inside(r, x, z, -.00001));
}
export function floorHeight(room, x, z) {
  const ramp=Math.min(7.87-Math.abs(x),z-2.03,12.83-z);
  const t=Math.max(0,Math.min(1,ramp/.71));
  return .065+.095*t*t*(3-2*t);
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const charts = new WeakMap();
function chart(room) {
  const plan = plans[room];
  if (charts.has(plan)) return charts.get(plan);
  const borders = [...plan.floors, ...plan.blocks];
  const xs = [...new Set(borders.flatMap(r => [r[0], r[2]]))];
  const zs = [...new Set(borders.flatMap(r => [r[1], r[3]]))];
  const bends = [];
  for (const x of xs) for (const z of zs) {
    // Only concave corners can bend a shortest path.
    const quadrants = [-.001, .001].flatMap(dx => [-.001, .001].map(dz => onFloor(room, x + dx, z + dz)));
    if (quadrants.filter(Boolean).length === 3) bends.push({ x, z });
  }
  function clear(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, cuts = [0, 1];
    for (const x of xs) { const t = (x - a.x) / dx; if (t > 0 && t < 1) cuts.push(t); }
    for (const z of zs) { const t = (z - a.z) / dz; if (t > 0 && t < 1) cuts.push(t); }
    cuts.sort((i, j) => i - j);
    return cuts.slice(1).every((next, i) => {
      const t = (next + cuts[i]) * .5;
      return onFloor(room, a.x + dx * t, a.z + dz * t);
    });
  }
  const graph = bends.map(a => bends.map(b => clear(a, b) ? distance(a, b) : Infinity));
  const result = { clear, bends, graph };
  charts.set(plan, result);
  return result;
}
// Most clicks are one straight segment. A visibility graph handles a table,
// a garden wall or any other corner between the visitor and the click.
export function floorRoute(room, from, to) {
  if (!onFloor(room, from.x, from.z) || !onFloor(room, to.x, to.z)) return null;
  const { clear, bends, graph } = chart(room);
  if (clear(from, to)) return [to];
  const points = [...bends, from, to], start = bends.length, end = start + 1;
  const costs = points.map(() => Infinity), previous = [], visited = new Set();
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
      const edge = graph[current]?.[i] ?? (clear(points[current], p) ? distance(points[current], p) : Infinity);
      if (costs[current] + edge < costs[i]) {
        costs[i] = costs[current] + edge;
        previous[i] = current;
      }
    });
  }
  const route = [];
  for (let i = end; i !== start; i = previous[i]) route.unshift(points[i]);
  return route;
}
