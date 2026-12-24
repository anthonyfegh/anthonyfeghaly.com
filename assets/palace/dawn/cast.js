// Everybody in the night shift, built out of simple shapes. The front of each
// figure is +z and one unit is one metre. A crowd of the same figure is drawn
// at once: legs, wings and lids move in the vertex shader.
import * as T from '../vendor/three.module.min.js';

const tau = Math.PI * 2;
// How a joint moves. The first two follow the walk, spinning follows the clock,
// and hinges follow whatever pose the stage asks for.
const still = 0,
  swing = 1,
  scuttle = 2,
  spin = 3,
  hingeY = 4,
  hingeX = 5,
  slide = 6;

export function sculpt() {
  const out = { position: [], normal: [], paint: [], limb: [], pivot: [] };
  const color = new T.Color(),
    m = new T.Matrix4(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    up = new T.Vector3(0, 1, 0);
  let joint = [still, 0, 0],
    hinge = [0, 0, 0],
    flap = 0,
    glow = 0,
    dyed = 0;
  function add(geometry, tint, at, turn, size, smooth) {
    let g = geometry.index ? geometry.toNonIndexed() : geometry;
    m.compose(new T.Vector3(...at), turn?.isQuaternion ? turn : q.setFromEuler(e.set(...(turn || [0, 0, 0]))), new T.Vector3(...(size || [1, 1, 1])));
    g.applyMatrix4(m);
    if (!smooth) g.computeVertexNormals();
    color.set(tint);
    const p = g.attributes.position,
      n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      out.position.push(p.getX(i), p.getY(i), p.getZ(i));
      out.normal.push(n.getX(i), n.getY(i), n.getZ(i));
      out.paint.push(color.r, color.g, color.b, glow);
      out.limb.push(joint[0] + dyed, joint[1], joint[2], flap);
      out.pivot.push(...hinge);
    }
    return api;
  }
  const api = {
    box: (x, y, z, w, h, d, tint, turn) => add(new T.BoxGeometry(w, h, d), tint, [x, y, z], turn),
    ball: (x, y, z, w, h, d, tint, detail = 1, turn) => add(new T.IcosahedronGeometry(1, detail), tint, [x, y, z], turn, [w, h, d], true),
    gem: (x, y, z, w, h, d, tint, detail = 0, turn) => add(new T.IcosahedronGeometry(1, detail), tint, [x, y, z], turn, [w, h, d]),
    dome: (x, y, z, w, h, d, tint, n = 10, turn) => add(new T.SphereGeometry(1, n, 4, 0, tau, 0, Math.PI / 2), tint, [x, y, z], turn, [w, h, d], true),
    tube: (x, y, z, top, bottom, h, tint, n = 8, turn) => add(new T.CylinderGeometry(top, bottom, h, n), tint, [x, y, z], turn),
    ring: (x, y, z, r, thick, tint, turn = [Math.PI / 2, 0, 0], n = 14, arc = tau) => add(new T.TorusGeometry(r, thick, 5, n, arc), tint, [x, y, z], turn, undefined, true),
    disc: (x, y, z, r, tint, turn = [-Math.PI / 2, 0, 0], n = 14) => add(new T.CircleGeometry(r, n), tint, [x, y, z], turn),
    rod(a, b, r, tint, n = 5, top = r) {
      const from = new T.Vector3(...a),
        d = new T.Vector3(...b).sub(from),
        l = d.length();
      return add(new T.CylinderGeometry(top, r, l, n), tint, from.addScaledVector(d, 0.5).toArray(), new T.Quaternion().setFromUnitVectors(up, d.normalize()));
    },
    // A flat outline, seen from above, with some thickness. Points are x, z.
    slab(points, y, h, tint, at = [0, 0, 0], turn) {
      const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)));
      const g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
      g.rotateX(-Math.PI / 2);
      return add(g, tint, [at[0], at[1] + y, at[2]], turn);
    },
    // The same outline standing up, facing +z. Points are x, y.
    sign(points, thick, tint, at = [0, 0, 0], turn, holes = []) {
      const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
      shape.holes = holes.map((hole) => new T.Path(hole.map(([x, y]) => new T.Vector2(x, y))));
      const g = new T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
      g.translate(0, 0, -thick / 2);
      return add(g, tint, at, turn);
    },
    lit(amount, build) {
      const before = glow;
      glow = amount;
      build(api);
      glow = before;
      return api;
    },
    dye(build) {
      dyed = 0.25;
      build(api);
      dyed = 0;
      return api;
    },
    joint(kind, at, phase, amount, build) {
      const before = [joint, hinge];
      joint = [kind, phase, amount];
      hinge = at;
      build(api);
      [joint, hinge] = before;
      return api;
    },
    wing(y, amount, build) {
      const before = hinge;
      flap = amount;
      hinge = [0, y, 0];
      build(api);
      flap = 0;
      hinge = before;
      return api;
    },
    both(build) {
      build(1);
      build(-1);
      return api;
    },
    times(count, build) {
      for (let i = 0; i < count; i++) build(i, i / count);
      return api;
    },
    done() {
      const g = new T.BufferGeometry();
      for (const [name, size] of [['position', 3], ['normal', 3], ['paint', 4], ['limb', 4], ['pivot', 3]])
        g.setAttribute(name, new T.Float32BufferAttribute(out[name], size));
      return g;
    }
  };
  return api;
}

const teal = '#1b8f8a',
  deep = '#123f52',
  red = '#d4402e',
  yellow = '#ffc147',
  steel = '#b9d3d2',
  rubber = '#1b2030',
  brass = '#e0a553',
  bronze = '#6e4634',
  cream = '#fff0cb',
  ink = '#171c2b';

/* ---------------- shared pieces ---------------- */
// Three legs a side. Front and back move together, the middle one doesn't.
function sixLegs(b, { x, y, z, reach, thick, tint, foot = reach * 1.5 }) {
  b.both((side) =>
    b.times(3, (i) => {
      const at = [x * side, y, (1 - i) * z];
      b.joint(scuttle, at, (i % 2 ? Math.PI : 0) + (side > 0 ? 0 : Math.PI), 0.42 * side, () => {
        const knee = [at[0] + reach * 0.62 * side, y + reach * 0.45, at[2] + (1 - i) * reach * 0.28];
        b.rod(at, knee, thick, tint, 4).rod(knee, [at[0] + foot * side, 0.01, at[2] + (1 - i) * reach * 0.62], thick, tint, 4, thick * 0.45);
      });
    })
  );
  return b;
}
function eyes(b, { x, y, z, r, tint = '#fff6cf', glow = 1.7, pupil }) {
  b.lit(glow, () => b.both((side) => b.ball(x * side, y, z, r, r, r * 0.8, tint)));
  if (pupil) b.both((side) => b.ball(x * side, y, z + r * 0.62, r * 0.5, r * 0.62, r * 0.4, pupil, 0));
  return b;
}
function feelers(b, { x, y, z, out, high, r = 0.012, tint = ink, bulb }) {
  b.both((side) => {
    const tip = [x * side + out * side, y + high, z + out * 0.8];
    b.rod([x * side, y, z], tip, r, tint, 4, r * 0.7);
    if (bulb) b.lit(1.5, () => b.ball(...tip, r * 2.2, r * 2.2, r * 2.2, bulb, 0));
  });
  return b;
}
function twoLegs(b, { x, hip, r, tint, shoe, swingBy = 0.75 }) {
  return b.both((side) =>
    b.joint(swing, [x * side, hip, 0], side > 0 ? 0 : Math.PI, swingBy, () => {
      b.rod([x * side, hip, 0], [x * side, r, 0], r, tint, 6);
      b.box(x * side, r * 0.75, r * 0.7, r * 2.1, r * 1.5, r * 3.6, shoe);
    })
  );
}
function twoArms(b, { x, y, reach, r, tint, hand, swingBy = 0.6 }) {
  return b.both((side) =>
    b.joint(swing, [x * side, y, 0], side > 0 ? Math.PI : 0, swingBy, () => {
      b.rod([x * side, y, 0], [(x + reach * 0.28) * side, y - reach, reach * 0.24], r, tint, 5);
      b.ball((x + reach * 0.28) * side, y - reach, reach * 0.24, r * 1.35, r * 1.35, r * 1.35, hand, 0);
    })
  );
}
const pentagram = (r, inner = r * 0.45, n = 5) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * tau,
      l = i % 2 ? inner : r;
    return [Math.sin(a) * l, Math.cos(a) * l];
  });
const oval = (cx, cy, w, h, n = 14, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * tau,
      x = Math.cos(a) * w,
      y = Math.sin(a) * h;
    return [cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)];
  });

export const figures = {
  /* ---------------- the night shift ---------------- */
  // Fanous. A mechanic with a lantern for a head. His flame is his health.
  hero(b) {
    twoLegs(b, { x: 0.075, hip: 0.25, r: 0.05, tint: '#1f6f86', shoe: '#5b3226', swingBy: 0.85 });
    b.tube(0, 0.36, 0, 0.125, 0.155, 0.24, '#237f97', 9);
    b.tube(0, 0.44, 0, 0.128, 0.137, 0.1, '#f3e3c3', 9);
    b.box(0, 0.4, 0.118, 0.15, 0.15, 0.05, '#237f97');
    b.box(0, 0.36, 0.146, 0.09, 0.055, 0.02, '#1b6076');
    b.both((s) => b.box(0.052 * s, 0.476, 0.135, 0.022, 0.022, 0.02, brass));
    twoArms(b, { x: 0.145, y: 0.46, reach: 0.17, r: 0.037, tint: '#f3e3c3', hand: yellow });
    // A red scarf with a loose end.
    b.ring(0, 0.505, 0, 0.098, 0.034, red);
    b.joint(swing, [0, 0.51, -0.11], 0.7, 0.22, () => b.box(0.04, 0.45, -0.17, 0.075, 0.03, 0.2, red, [-0.62, 0.2, 0]));
    // A spanner on his back.
    b.rod([-0.12, 0.27, -0.165], [0.1, 0.5, -0.165], 0.021, steel, 5).box(0.125, 0.527, -0.165, 0.1, 0.05, 0.035, steel, [0, 0, 0.8]);
    b.tube(0, 0.545, 0, 0.125, 0.09, 0.035, brass, 8);
    b.lit(1.35, () => b.tube(0, 0.685, 0, 0.158, 0.118, 0.25, '#ffb545', 8).ball(0, 0.675, 0.02, 0.105, 0.13, 0.12, '#fff3b5'));
    b.times(8, (i) => {
      const a = ((i + 0.5) / 8) * tau;
      b.rod([Math.sin(a) * 0.122, 0.56, Math.cos(a) * 0.122], [Math.sin(a) * 0.163, 0.812, Math.cos(a) * 0.163], 0.011, bronze, 4);
    });
    b.both((s) => b.box(0.052 * s, 0.7, 0.139, 0.03, 0.07, 0.02, '#4a1f10'));
    b.tube(0, 0.822, 0, 0.178, 0.172, 0.03, brass, 8);
    b.tube(0, 0.872, 0, 0.05, 0.172, 0.085, '#c98a3f', 8);
    b.tube(0, 0.93, 0, 0.055, 0.042, 0.035, brass, 8).ring(0, 0.985, 0, 0.042, 0.011, brass, [0, 0, 0]);
  },
  // The robot that fetches sparks.
  fetcher(b) {
    b.tube(0, 0.11, 0, 0.13, 0.15, 0.1, '#eef3ea', 10).tube(0, 0.045, 0, 0.12, 0.1, 0.06, rubber, 10);
    b.dome(0, 0.16, 0, 0.12, 0.09, 0.12, teal);
    b.lit(1.8, () => b.box(0, 0.14, 0.132, 0.13, 0.035, 0.03, '#9ffcf0'));
    b.both((s) => b.box(0.1 * s, 0.09, 0.17, 0.03, 0.04, 0.12, yellow, [0, -0.25 * s, 0]));
    b.rod([0.05, 0.2, -0.04], [0.05, 0.33, -0.06], 0.008, ink, 4).lit(2, () => b.ball(0.05, 0.34, -0.06, 0.022, 0.022, 0.022, red, 0));
  },
  // A self-portrait, on an easel. Bugs can't tell the difference.
  decoy(b) {
    b.both((s) => b.rod([0.17 * s, 0, 0.1], [0.05 * s, 0.86, 0], 0.017, '#8f5a36', 5));
    b.rod([0, 0, -0.26], [0, 0.8, -0.02], 0.017, '#8f5a36', 5).box(0, 0.24, 0.085, 0.46, 0.03, 0.06, '#8f5a36');
    b.box(0, 0.52, 0.055, 0.5, 0.56, 0.04, brass, [-0.12, 0, 0]);
    b.lit(0.35, () => b.box(0, 0.52, 0.074, 0.42, 0.48, 0.02, '#20385c', [-0.12, 0, 0]));
    b.lit(1.4, () => b.tube(0, 0.58, 0.09, 0.075, 0.055, 0.13, '#ffbd52', 8));
    b.box(0, 0.42, 0.095, 0.12, 0.15, 0.03, '#237f97').box(0, 0.5, 0.1, 0.11, 0.03, 0.03, red).tube(0, 0.665, 0.09, 0.025, 0.085, 0.045, brass, 8);
  },

  /* ---------------- the bugs ---------------- */
  // Three spots on one wing, four on the other.
  offbyone(b) {
    sixLegs(b, { x: 0.12, y: 0.12, z: 0.11, reach: 0.12, thick: 0.016, tint: ink });
    b.dome(0, 0.09, -0.02, 0.215, 0.2, 0.25, '#ea5140', 12).tube(0, 0.085, -0.02, 0.2, 0.17, 0.04, ink, 10);
    b.box(0, 0.262, -0.05, 0.016, 0.05, 0.36, '#6b1420', [-0.02, 0, 0]);
    b.ball(0, 0.13, 0.2, 0.115, 0.095, 0.1, ink);
    const spot = (x, y, z) => b.ball(x, y, z, 0.034, 0.022, 0.034, '#fff1d6', 0);
    for (const [y, z] of [[0.235, 0.09], [0.262, -0.04], [0.21, -0.17]]) spot(0.095, y, z);
    for (const [x, y, z] of [[-0.085, 0.235, 0.1], [-0.12, 0.222, 0.0], [-0.075, 0.265, -0.08], [-0.105, 0.19, -0.19]]) spot(x, y, z);
    eyes(b, { x: 0.055, y: 0.165, z: 0.275, r: 0.032 });
    feelers(b, { x: 0.04, y: 0.2, z: 0.25, out: 0.06, high: 0.09, r: 0.009 });
  },
  // An ink blot with the red squiggle that spell-checkers leave behind.
  typo(b) {
    b.ball(0, 0.13, 0.02, 0.1, 0.1, 0.115, '#2b2c4c').lit(1.8, () => b.ball(0.012, 0.155, 0.105, 0.052, 0.052, 0.03, '#ffffff'));
    b.ball(0.012, 0.155, 0.135, 0.022, 0.026, 0.016, ink, 0);
    b.lit(1.6, () => b.times(5, (i) => b.box(i % 2 ? 0.035 : -0.035, 0.055, -0.09 - i * 0.052, 0.098, 0.022, 0.024, '#ff4338', [0, i % 2 ? -0.7 : 0.7, 0])));
    b.both((s) => b.wing(0.19, 0.95 * s, () => b.slab(oval(0.11 * s, -0.02, 0.1, 0.055, 9, 0.35 * s), 0.19, 0.006, '#c9cdf5')));
  },
  nullmoth(b) {
    b.ball(0, 0.02, 0, 0.055, 0.055, 0.17, '#8d86c4').ball(0, 0.035, 0.16, 0.062, 0.058, 0.06, '#b7b1ea');
    eyes(b, { x: 0.034, y: 0.055, z: 0.205, r: 0.024, tint: '#b9fff1' });
    feelers(b, { x: 0.02, y: 0.08, z: 0.19, out: 0.075, high: 0.06, r: 0.007, tint: '#d9d5ff' });
    b.both((s) =>
      b.wing(0.03, 0.85 * s, () => {
        b.slab([[0.03 * s, 0.13], [0.2 * s, 0.24], [0.37 * s, 0.17], [0.34 * s, 0.02], [0.16 * s, -0.05], [0.03 * s, -0.02]], 0.03, 0.008, '#b8b2ee');
        b.slab([[0.03 * s, -0.02], [0.17 * s, -0.06], [0.26 * s, -0.17], [0.15 * s, -0.25], [0.04 * s, -0.12]], 0.025, 0.008, '#8f88cf');
        // The empty set on each wing.
        b.ring(0.225 * s, 0.047, 0.1, 0.058, 0.011, '#39336b', undefined, 12).box(0.225 * s, 0.047, 0.1, 0.016, 0.014, 0.17, '#39336b', [0, 0.65, 0]);
      })
    );
  },
  // Two heads, two colours, no agreement.
  merge(b) {
    sixLegs(b, { x: 0.22, y: 0.17, z: 0.19, reach: 0.18, thick: 0.024, tint: ink });
    for (const [s, tint, dark] of [[1, '#4cae62', '#1c5b37'], [-1, '#e5534b', '#7c1f2c']]) {
      b.ball(0.13 * s, 0.24, -0.03, 0.235, 0.215, 0.35, tint);
      b.ball(0.15 * s, 0.24, 0.32, 0.12, 0.11, 0.11, dark);
      b.lit(1.7, () => b.ball(0.12 * s, 0.29, 0.41, 0.036, 0.036, 0.03, '#fff6cf').ball(0.2 * s, 0.28, 0.4, 0.036, 0.036, 0.03, '#fff6cf'));
      // Chevrons, the way a conflict marks its two halves.
      b.times(3, (i) => b.box(0.19 * s, 0.435 - i * 0.012, 0.1 - i * 0.12, 0.13, 0.03, 0.032, cream, [0, 0.75 * s, 0.25 * s]));
    }
    b.lit(0.7, () => b.times(7, (i) => b.box(i % 2 ? 0.022 : -0.022, 0.43 - Math.abs(i - 3) * 0.02, -0.3 + i * 0.095, 0.075, 0.03, 0.035, '#fff7df', [0, i % 2 ? 0.8 : -0.8, 0])));
  },
  half(b) {
    sixLegs(b, { x: 0.12, y: 0.12, z: 0.11, reach: 0.12, thick: 0.017, tint: ink });
    b.dye(() => b.ball(0, 0.16, -0.02, 0.18, 0.15, 0.235, '#ffffff'));
    b.ball(0, 0.15, 0.2, 0.1, 0.085, 0.08, ink);
    b.lit(1.8, () => b.ball(0, 0.185, 0.255, 0.052, 0.045, 0.035, '#fff6cf'));
    b.times(2, (i) => b.box(0, 0.305 - i * 0.012, 0.06 - i * 0.11, 0.12, 0.025, 0.03, cream, [0, 0.8, 0])).times(2, (i) => b.box(0.0, 0.305 - i * 0.012, 0.03 - i * 0.11, 0.1, 0.024, 0.03, cream, [0, -0.8, 0]));
  },
  // A drop that has been here for a while.
  leak(b) {
    b.ball(0, 0.2, 0, 0.27, 0.22, 0.27, '#2fb3c4', 2).gem(0, 0.44, -0.02, 0.09, 0.13, 0.09, '#54d3da', 1);
    b.lit(0.55, () => b.ball(0.02, 0.16, 0.02, 0.215, 0.15, 0.215, '#7df0ea').ball(-0.12, 0.31, 0.1, 0.05, 0.04, 0.05, '#ecffff', 0));
    b.times(5, (i) => {
      const a = i * 1.27 + 0.5;
      b.ball(Math.sin(a) * 0.29, 0.045, Math.cos(a) * 0.29, 0.085, 0.04, 0.075, '#2aa0b6', 0);
    });
    eyes(b, { x: 0.075, y: 0.22, z: 0.245, r: 0.042, pupil: '#0d3c4a' });
  },
  // One big eye, looking back at you.
  heisen(b) {
    sixLegs(b, { x: 0.15, y: 0.14, z: 0.13, reach: 0.15, thick: 0.018, tint: '#2a1a4a' });
    b.ball(0, 0.19, -0.05, 0.22, 0.18, 0.27, '#8a4be0').lit(0.6, () => b.ring(0, 0.25, -0.06, 0.15, 0.022, '#e2a6ff', [Math.PI / 2 - 0.15, 0, 0]));
    b.lit(1.7, () => b.ball(0, 0.23, 0.17, 0.12, 0.12, 0.09, '#dcff5e')).ball(0, 0.235, 0.235, 0.026, 0.09, 0.03, '#1a0f33', 0);
    b.rod([0, 0.34, -0.12], [0, 0.45, -0.16], 0.016, '#e2a6ff', 5).ring(0, 0.52, -0.16, 0.065, 0.016, '#e2a6ff', [0, 0, 0], 12, 4.6).lit(1.6, () => b.ball(0, 0.34, -0.12, 0.026, 0.026, 0.026, '#dcff5e', 0));
  },
  // It has wheels. It thinks that helps.
  race(b) {
    b.both((s) =>
      b.times(2, (i) => {
        const z = i ? -0.17 : 0.17;
        b.tube(0.19 * s, 0.085, z, 0.085, 0.085, 0.075, rubber, 10, [0, 0, Math.PI / 2]).tube(0.232 * s, 0.085, z, 0.04, 0.04, 0.01, yellow, 8, [0, 0, Math.PI / 2]);
      })
    );
    b.slab([[-0.13, -0.3], [0.13, -0.3], [0.17, -0.1], [0.12, 0.16], [0.05, 0.37], [-0.05, 0.37], [-0.12, 0.16], [-0.17, -0.1]], 0.07, 0.1, '#ffd23f');
    b.dome(0, 0.165, -0.07, 0.115, 0.115, 0.18, '#20283d').box(0, 0.178, 0.2, 0.05, 0.012, 0.3, '#20283d', [0.1, 0, 0]);
    b.box(0, 0.25, -0.29, 0.36, 0.02, 0.09, red).both((s) => b.box(0.12 * s, 0.2, -0.28, 0.02, 0.1, 0.05, ink));
    b.lit(2, () => b.both((s) => b.ball(0.062 * s, 0.14, 0.3, 0.036, 0.03, 0.03, '#fff3bd', 0)));
    b.times(6, (i) => b.box(-0.075 + (i % 3) * 0.075, 0.272, -0.27 - Math.floor(i / 3) * 0.04, 0.04, 0.008, 0.035, i % 2 ? cream : ink));
  },
  stackPlate(b) {
    b.dye(() => b.tube(0, 0.055, 0, 0.27, 0.29, 0.1, '#ffffff', 12)).tube(0, 0.108, 0, 0.235, 0.25, 0.012, '#fff3d8', 12);
    b.times(6, (i, t) => b.box(Math.sin(t * tau) * 0.285, 0.055, Math.cos(t * tau) * 0.285, 0.05, 0.05, 0.03, ink, [0, t * tau, 0]));
  },
  stackHead(b) {
    b.dome(0, 0, 0, 0.2, 0.17, 0.2, '#f08a3c', 12);
    eyes(b, { x: 0.075, y: 0.08, z: 0.17, r: 0.04, pupil: ink });
    b.both((s) => b.box(0.075 * s, 0.135, 0.17, 0.09, 0.02, 0.03, ink, [0, 0, -0.4 * s]));
    feelers(b, { x: 0.05, y: 0.15, z: 0.02, out: 0.08, high: 0.12, r: 0.01, bulb: yellow });
  },
  // You already fixed it once. It still has the plaster.
  regress(b) {
    sixLegs(b, { x: 0.13, y: 0.12, z: 0.18, reach: 0.17, thick: 0.018, tint: '#3d2016' });
    b.ball(0, 0.15, -0.07, 0.19, 0.12, 0.33, '#a65f33').box(0, 0.268, -0.12, 0.014, 0.02, 0.44, '#5d2f1a');
    b.times(3, (i) => b.ring(0, 0.15, -0.06 - i * 0.1, 0.176 - i * 0.012, 0.012, '#6d3a20', [0, 0, 0], 12, Math.PI));
    b.ball(0, 0.15, 0.25, 0.12, 0.09, 0.09, '#5d2f1a');
    eyes(b, { x: 0.058, y: 0.19, z: 0.31, r: 0.032, tint: '#ffd66b' });
    b.rod([0.04, 0.2, 0.31], [0.22, 0.3, 0.5], 0.009, '#3d2016', 4).rod([-0.04, 0.2, 0.31], [-0.22, 0.3, 0.5], 0.009, '#3d2016', 4);
    b.box(0.03, 0.27, 0.0, 0.32, 0.018, 0.1, '#fbe7d2', [0, 0.7, 0.03]).box(0.03, 0.272, 0.0, 0.32, 0.018, 0.1, '#ffffff', [0, -0.85, 0.03]).box(0.03, 0.284, 0, 0.09, 0.012, 0.09, '#f3c7b2', [0, 0.7, 0]);
  },
  // A tank with a padlock on its back.
  deadlock(b) {
    sixLegs(b, { x: 0.36, y: 0.24, z: 0.3, reach: 0.26, thick: 0.042, tint: '#2c3a48' });
    b.gem(0, 0.3, -0.03, 0.46, 0.3, 0.58, '#7d95a8', 1).box(0, 0.3, 0.48, 0.42, 0.2, 0.2, '#465b6c').box(0, 0.12, 0, 0.6, 0.1, 0.9, '#33475a');
    b.times(5, (i) => b.both((s) => b.ball(0.34 * s, 0.46 - Math.abs(i - 2) * 0.03, -0.36 + i * 0.17, 0.035, 0.03, 0.035, '#d5e4ea', 0)));
    eyes(b, { x: 0.12, y: 0.34, z: 0.59, r: 0.045, tint: '#ff9a6b' });
    b.both((s) => b.rod([0.16 * s, 0.24, 0.55], [0.07 * s, 0.2, 0.76], 0.045, '#d5e4ea', 5, 0.012));
    b.box(0, 0.67, -0.08, 0.36, 0.24, 0.2, brass).ring(0, 0.79, -0.08, 0.115, 0.032, '#d5e4ea', [0, 0, 0], 10, Math.PI).box(0, 0.67, 0.025, 0.05, 0.1, 0.02, ink).ball(0, 0.71, 0.03, 0.04, 0.04, 0.015, ink, 0);
  },
  loop(b) {
    b.both((s) => b.joint(scuttle, [0.16 * s, 0.13, 0], s > 0 ? 0 : Math.PI, 0.6 * s, () => b.rod([0.16 * s, 0.13, 0], [0.36 * s, 0.01, 0.04], 0.022, '#6b1f55', 4)));
    b.ball(0, 0.19, 0, 0.25, 0.19, 0.27, '#ff6fae').ring(0, 0.2, 0, 0.205, 0.03, '#ffd1e4', [0, 0, 0], 12, Math.PI);
    b.lit(1.2, () => b.ball(0, 0.36, 0.06, 0.05, 0.035, 0.05, '#fff0a8', 0));
    eyes(b, { x: 0.075, y: 0.22, z: 0.24, r: 0.035 });
  },

  // Legacy Code. A scarab with somebody's old mainframe on its back.
  legacy(b) {
    sixLegs(b, { x: 0.72, y: 0.4, z: 0.62, reach: 0.52, thick: 0.08, tint: '#2a3a34', foot: 0.86 });
    b.dome(0, 0.22, -0.18, 0.98, 0.78, 1.12, '#4c7a5d', 16).tube(0, 0.22, -0.15, 0.95, 0.82, 0.14, '#22352f', 14);
    b.box(0, 0.98, -0.28, 0.05, 0.12, 1.3, '#d7b161', [-0.1, 0, 0]);
    b.both((s) => b.times(4, (i) => b.rod([(0.2 + i * 0.17) * s, 0.94 - i * 0.12, 0.35 - i * 0.02], [(0.24 + i * 0.19) * s, 0.86 - i * 0.13, -0.95 + i * 0.12], 0.022, '#d7b161', 4)));
    b.dome(0, 0.26, 0.72, 0.62, 0.42, 0.44, '#3a6150', 12).slab([[-0.42, 0], [-0.5, 0.16], [-0.34, 0.12], [-0.27, 0.3], [-0.13, 0.17], [0, 0.35], [0.13, 0.17], [0.27, 0.3], [0.34, 0.12], [0.5, 0.16], [0.42, 0]], 0.2, 0.1, '#d7b161', [0, 0, 1.0]);
    eyes(b, { x: 0.3, y: 0.42, z: 1.06, r: 0.085, tint: '#ff7a3d', glow: 1.9 });
    // The mainframe. Two reels of tape and a row of lights nobody can read.
    b.box(0, 1.22, -0.36, 0.98, 0.72, 0.52, '#d9cfb0').box(0, 1.22, -0.095, 0.88, 0.62, 0.03, '#8b8468').box(0, 1.6, -0.36, 1.04, 0.05, 0.58, '#b8ad8c');
    b.both((s) =>
      b.tube(0.22 * s, 1.61 + 0.03, -0.36, 0.2, 0.2, 0.03, '#3c3a33', 14).joint(spin, [0.22 * s, 1.67, -0.36], s, 2.4 * s, () => {
        b.tube(0.22 * s, 1.67, -0.36, 0.14, 0.14, 0.03, '#efe6cc', 12);
        b.times(3, (i, t) => b.box(0.22 * s + Math.sin(t * tau) * 0.08, 1.69, -0.36 + Math.cos(t * tau) * 0.08, 0.05, 0.02, 0.05, '#3c3a33'));
      })
    );
    b.lit(1.9, () => b.times(6, (i) => b.box(-0.35 + i * 0.14, 1.38, -0.075, 0.07, 0.05, 0.02, i % 3 ? '#8dff9a' : '#ff6b4a')));
    b.times(3, (i) => b.box(0, 1.25 - i * 0.1, -0.075, 0.74, 0.035, 0.02, '#5d5843'));
  },
  // Scope Creep. Covered in things somebody asked for.
  scope(b) {
    sixLegs(b, { x: 0.5, y: 0.4, z: 0.42, reach: 0.44, thick: 0.06, tint: '#37194f', foot: 0.74 });
    b.ball(0, 0.62, -0.5, 0.72, 0.6, 0.86, '#7b3fa8', 2).times(3, (i) => b.ring(0, 0.62, -0.3 - i * 0.32, [0.68, 0.7, 0.56][i], 0.035, '#a968d6', [0, 0, 0], 18));
    b.ball(0, 0.52, 0.34, 0.4, 0.36, 0.38, '#5d2c86').ball(0, 0.6, 0.76, 0.32, 0.29, 0.26, '#7b3fa8');
    eyes(b, { x: 0.14, y: 0.68, z: 0.96, r: 0.085, tint: '#ffe37a', pupil: '#2a1240' });
    b.both((s) => b.rod([0.1 * s, 0.44, 0.96], [0.03 * s, 0.36, 1.14], 0.05, cream, 5, 0.01));
    b.tube(0, 0.9, 0.72, 0.2, 0.17, 0.1, yellow, 10).times(5, (i, t) => b.tube(Math.sin(t * tau) * 0.17, 1.0, 0.72 + Math.cos(t * tau) * 0.17, 0.0, 0.05, 0.13, yellow, 4));
    const notes = ['#ffe066', '#ff9ec4', '#8fe3ff', '#b7f07a'];
    b.lit(0.4, () =>
      b.times(16, (i) => {
        const a = i * 2.4,
          h = 0.24 + (i / 16) * 0.72,
          r = Math.sqrt(1 - h * h * 0.92);
        b.box(Math.sin(a) * 0.76 * r, 0.62 + h * 0.6, -0.5 + Math.cos(a) * 0.9 * r, 0.24, 0.025, 0.24, notes[i % 4], [Math.cos(a) * r * 1.1, a * 0.3, -Math.sin(a) * r * 1.1]);
      })
    );
  },
  // The Deadline. The hands go round whether you're ready or not.
  deadline(b) {
    b.ball(0, 0, -0.18, 0.24, 0.22, 0.72, '#2c2a4e', 2).times(5, (i) => b.ring(0, 0, -0.16 - i * 0.15, 0.225 - i * 0.028, 0.035, '#e8483d', [0, 0, 0], 12));
    b.ball(0, 0.05, 0.5, 0.25, 0.22, 0.24, '#403c70');
    eyes(b, { x: 0.13, y: 0.13, z: 0.67, r: 0.085, tint: '#ff5a45', glow: 2.4 });
    feelers(b, { x: 0.07, y: 0.2, z: 0.6, out: 0.34, high: 0.26, r: 0.022, tint: '#d8c48a', bulb: '#ff5a45' });
    b.both((s) =>
      b.wing(0.06, 0.34 * s, () => {
        b.slab([[0.14 * s, 0.5], [0.7 * s, 1.02], [1.75 * s, 1.12], [2.25 * s, 0.72], [2.08 * s, 0.08], [1.45 * s, -0.3], [0.5 * s, -0.24], [0.12 * s, -0.05]], 0.05, 0.03, '#39366b');
        b.slab([[0.12 * s, -0.08], [0.6 * s, -0.24], [1.35 * s, -0.46], [1.62 * s, -0.98], [1.1 * s, -1.34], [0.5 * s, -1.06], [0.14 * s, -0.5]], 0.03, 0.03, '#514b91');
        b.slab([[0.72 * s, -0.42], [1.2 * s, -0.55], [1.32 * s, -0.9], [0.98 * s, -1.08], [0.66 * s, -0.84]], 0.062, 0.008, '#e8483d');
        // A clock on each wing.
        const at = [1.16 * s, 0.4];
        b.tube(at[0], 0.095, at[1], 0.56, 0.58, 0.03, brass, 20);
        b.lit(0.75, () => b.disc(at[0], 0.115, at[1], 0.5, '#fff4d2', undefined, 22));
        b.times(12, (i, t) => b.box(at[0] + Math.sin(t * tau) * 0.42, 0.122, at[1] + Math.cos(t * tau) * 0.42, i % 3 ? 0.025 : 0.05, 0.012, i % 3 ? 0.07 : 0.11, ink, [0, t * tau, 0]));
        b.joint(spin, [at[0], 0.06, at[1]], 0, -0.52, () => b.box(at[0], 0.135, at[1] + 0.12, 0.06, 0.014, 0.28, ink));
        b.joint(spin, [at[0], 0.06, at[1]], 1, -6.28 / 2, () => b.lit(1.2, () => b.box(at[0], 0.15, at[1] + 0.17, 0.035, 0.014, 0.42, '#e8483d')));
        b.tube(at[0], 0.15, at[1], 0.05, 0.05, 0.03, brass, 8);
      })
    );
  },

  /* ---------------- what the tools leave around ---------------- */
  snakeHead(b) {
    b.ball(0, 0.15, 0.02, 0.13, 0.1, 0.17, '#3f7fbf').ball(0, 0.12, 0.05, 0.11, 0.07, 0.16, '#ffd43b');
    eyes(b, { x: 0.07, y: 0.215, z: 0.09, r: 0.036, pupil: ink });
    b.lit(1.2, () => b.rod([0, 0.13, 0.17], [0, 0.12, 0.3], 0.01, '#ff4b3e', 4).rod([0, 0.12, 0.3], [0.035, 0.12, 0.35], 0.008, '#ff4b3e', 4).rod([0, 0.12, 0.3], [-0.035, 0.12, 0.35], 0.008, '#ff4b3e', 4));
  },
  snakeJoint: (b) => b.dye(() => b.ball(0, 0.12, 0, 0.11, 0.095, 0.15, '#ffffff')).box(0, 0.205, 0, 0.09, 0.02, 0.1, '#ffffff', [0, 0.78, 0]),
  // Rows, columns and a header. It's a real table.
  table(b) {
    const across = 5,
      down = 4;
    b.box(0, 0.12, 0, 1.72, 0.16, 1.52, '#dfeafb').box(0, 0.215, -0.6, 1.72, 0.05, 0.32, '#3b82f6');
    b.times(across - 1, (i) => b.box(-0.86 + ((i + 1) * 1.72) / across, 0.21, 0.16, 0.025, 0.03, 1.2, '#7ea6de')).times(down, (i) => b.box(0, 0.21, -0.44 + ((i + 0.0) * 1.2) / down, 1.72, 0.03, 0.025, '#7ea6de'));
    b.times(across, (i) => b.box(-0.86 + ((i + 0.5) * 1.72) / across, 0.25, -0.6, 0.2, 0.02, 0.05, '#ffffff'));
    b.lit(0.6, () => b.times(9, (i) => b.box(-0.69 + ((i * 7) % across) * 0.344, 0.215, -0.29 + ((i * 3) % down) * 0.3, 0.2, 0.02, 0.07, i % 4 ? '#9dc1ff' : '#ff8a6b')));
  },
  olive(b) {
    twoLegs(b, { x: 0.13, hip: 0.18, r: 0.045, tint: '#4c5a1c', shoe: '#33400f' });
    b.ball(0, 0.5, 0, 0.36, 0.4, 0.36, '#a6be39', 2).ball(-0.13, 0.68, 0.17, 0.09, 0.12, 0.07, '#cfe071', 0);
    b.tube(0, 0.9, 0, 0.1, 0.12, 0.05, '#6f8421', 8).ball(0, 0.93, 0, 0.085, 0.075, 0.085, '#f1502f');
    b.lit(0.6, () => b.both((s) => b.ball(0.12 * s, 0.55, 0.32, 0.075, 0.09, 0.05, '#ffffff'))).both((s) => b.ball(0.12 * s, 0.55, 0.37, 0.034, 0.045, 0.02, ink, 0));
    b.ring(0, 0.43, 0.335, 0.075, 0.014, '#4c5a1c', [0.1, 0, Math.PI], 8, Math.PI);
  },
  // Which way it points depends on where it is on the circle.
  bracket(b) {
    const arm = (y, tilt) => b.box(0, y, 0, 0.36, 0.085, 0.1, '#5aa9ff', [0, 0, tilt]);
    b.lit(0.8, () => {
      arm(0.44, 0.62);
      arm(0.24, -0.62);
    });
  },
  callback(b) {
    b.box(0, 0.19, 0, 0.36, 0.36, 0.36, '#ffd93b');
    b.both((s) => b.box(0.183 * s, 0.17, 0.02, 0.012, 0.19, 0.05, ink).box(0.02, 0.17, 0.183 * s, 0.05, 0.19, 0.012, ink));
    b.lit(0.8, () => b.box(-0.055, 0.378, 0.03, 0.05, 0.012, 0.2, ink).box(0.07, 0.378, 0.03, 0.05, 0.012, 0.2, ink));
    eyes(b, { x: 0.08, y: 0.27, z: 0.18, r: 0.038, pupil: ink });
  },
  // A workbook with legs. It really does run.
  book(b) {
    twoLegs(b, { x: 0.1, hip: 0.17, r: 0.032, tint: ink, shoe: '#5236ab', swingBy: 1.1 });
    b.box(0, 0.42, -0.105, 0.42, 0.5, 0.03, '#5236ab').box(0, 0.42, -0.02, 0.37, 0.45, 0.13, '#f7f3e6');
    b.times(3, (i) => b.box(0.19, 0.42, -0.055 + i * 0.035, 0.012, 0.44, 0.006, '#cfc6ac'));
    // The cover is a mouth.
    b.joint(hingeX, [0, 0.18, 0.06], 0, 1.25, () => {
      b.dye(() => b.box(0, 0.42, 0.065, 0.42, 0.5, 0.03, '#ffffff'));
      b.box(0, 0.36, 0.083, 0.24, 0.035, 0.008, '#ffffff').box(0, 0.3, 0.083, 0.17, 0.025, 0.008, '#ffffff');
      eyes(b, { x: 0.08, y: 0.53, z: 0.09, r: 0.05, pupil: ink });
      b.times(5, (i) => b.tube(-0.14 + i * 0.07, 0.65, 0.04, 0, 0.026, 0.05, '#ffffff', 4, [Math.PI / 2, 0, 0]));
    });
  },
  cup(b) {
    b.tube(0, 0.11, 0, 0.13, 0.09, 0.2, '#fff8ea', 10).tube(0, 0.205, 0, 0.115, 0.115, 0.02, '#5b2e17', 10).ring(0.14, 0.12, 0, 0.055, 0.018, '#fff8ea', [0, 0, 0], 8);
    b.box(0, 0.11, 0.105, 0.09, 0.07, 0.02, '#e76f51');
  },
  blob(b) {
    b.lit(0.22, () => b.ball(0, 0.24, 0, 0.33, 0.26, 0.33, '#4fc34a', 2).ball(-0.1, 0.4, 0.08, 0.08, 0.05, 0.08, '#bff59a', 0));
    b.tube(0, 0.03, 0, 0.32, 0.37, 0.06, '#2f8f39', 12);
    eyes(b, { x: 0.1, y: 0.3, z: 0.285, r: 0.062, glow: 1.2, pupil: '#0f3a18' });
    b.box(0, 0.17, 0.32, 0.12, 0.025, 0.02, '#0f3a18');
  },
  pointer(b) {
    b.lit(1.7, () => b.slab([[0, 0.3], [0.13, 0.06], [0.05, 0.08], [0.05, -0.3], [-0.05, -0.3], [-0.05, 0.08], [-0.13, 0.06]], 0, 0.05, '#7fe9ff'));
  },
  plantPot(b) {
    b.tube(0, 0.16, 0, 0.22, 0.15, 0.3, '#c96f4a', 10).tube(0, 0.31, 0, 0.25, 0.24, 0.07, '#d98560', 10).tube(0, 0.35, 0, 0.2, 0.2, 0.02, '#3b2a2a', 10);
    b.lit(1.5, () => b.box(0, 0.17, 0.19, 0.19, 0.1, 0.03, '#7dffb0', [-0.22, 0, 0]));
    b.rod([0, 0.33, 0], [0, 0.72, 0.02], 0.022, '#3d9a4c', 5);
    b.both((s) => b.ball(0.13 * s, 0.5, 0.02, 0.13, 0.03, 0.06, '#54bb5c', 0, [0, 0, 0.5 * s]));
    // The bud opens when it has watered enough of them.
    b.ball(0, 0.74, 0.02, 0.07, 0.08, 0.07, '#ffd86b');
    b.lit(0.7, () => b.times(6, (i, t) => b.joint(slide, [0, 0, 0], 0, 0, () => b.ball(Math.sin(t * tau) * 0.1, 0.735, 0.02 + Math.cos(t * tau) * 0.1, 0.065, 0.025, 0.065, '#ff7eb0', 0, [Math.cos(t * tau) * 0.5, 0, -Math.sin(t * tau) * 0.5]))));
  },
  sharp(b) {
    b.lit(0.9, () => b.both((s) => b.box(0.1 * s, 0.1, 0, 0.07, 0.07, 0.78, '#c89bff').box(0, 0.1, 0.11 * s, 0.72, 0.075, 0.08, '#9a63ff', [0, 0.16, 0])));
  },
  helper(b) {
    b.ball(0, 0.27, 0, 0.15, 0.17, 0.14, '#f2f5ee').ball(0, 0.29, 0.06, 0.115, 0.085, 0.095, '#1c2740');
    b.lit(2, () => b.both((s) => b.ball(0.045 * s, 0.3, 0.145, 0.024, 0.034, 0.016, '#7ff7ea', 0)));
    b.dye(() => b.ring(0, 0.18, 0, 0.12, 0.028, '#ffffff')).rod([0, 0.42, 0], [0, 0.52, -0.02], 0.009, ink, 4);
    b.lit(1.8, () => b.dye(() => b.ball(0, 0.54, -0.02, 0.03, 0.03, 0.03, '#ffffff', 0))).tube(0, 0.09, 0, 0.05, 0.02, 0.07, '#8fa3b8', 7).lit(1, () => b.tube(0, 0.03, 0, 0.035, 0.005, 0.06, '#7ff7ea', 6));
  },
  // Seven specialists and an instrument each.
  player(b) {
    twoLegs(b, { x: 0.06, hip: 0.17, r: 0.034, tint: ink, shoe: '#3a2230' });
    b.dye(() => b.tube(0, 0.29, 0, 0.09, 0.13, 0.24, '#ffffff', 8));
    twoArms(b, { x: 0.12, y: 0.37, reach: 0.12, r: 0.026, tint: '#f3e3c3', hand: '#f3c9a5' });
    b.ball(0, 0.5, 0, 0.115, 0.115, 0.11, '#f3c9a5').ring(0, 0.52, 0, 0.125, 0.022, ink, [0, 0, 0], 10, Math.PI).dye(() => b.both((s) => b.tube(0.125 * s, 0.5, 0, 0.045, 0.045, 0.04, '#ffffff', 8, [0, 0, Math.PI / 2])));
    b.both((s) => b.box(0.042 * s, 0.515, 0.105, 0.022, 0.034, 0.012, ink));
    b.lit(0.8, () => b.dye(() => b.box(0, 0.27, 0.16, 0.24, 0.05, 0.11, '#ffffff', [0.3, 0, 0])));
  },
  // The two friends from the song.
  friend(b) {
    twoLegs(b, { x: 0.065, hip: 0.27, r: 0.038, tint: '#2b2140', shoe: '#120d1f', swingBy: 0.7 });
    b.dye(() => b.tube(0, 0.42, 0, 0.09, 0.17, 0.32, '#ffffff', 9));
    twoArms(b, { x: 0.115, y: 0.54, reach: 0.17, r: 0.028, tint: '#e8b893', hand: '#e8b893', swingBy: 1 });
    b.ball(0, 0.68, 0, 0.11, 0.12, 0.11, '#e8b893').ball(0, 0.71, -0.035, 0.13, 0.13, 0.12, '#241527').ball(0, 0.6, -0.1, 0.1, 0.14, 0.06, '#241527', 0);
    b.both((s) => b.box(0.038 * s, 0.685, 0.103, 0.02, 0.03, 0.012, ink));
    b.lit(1.6, () => b.dye(() => b.ring(0, 0.8, -0.02, 0.05, 0.014, '#ffffff', [0, 0, 0], 8)));
  },
  reachy(b) {
    b.tube(0, 0.13, 0, 0.13, 0.16, 0.22, '#f4f4f0', 10).tube(0, 0.255, 0, 0.06, 0.08, 0.05, ink, 8);
    b.ball(0, 0.38, 0, 0.19, 0.14, 0.15, '#fbfbf7').box(0, 0.39, 0.135, 0.27, 0.1, 0.04, '#23283a');
    b.lit(1.2, () => b.both((s) => b.ball(0.075 * s, 0.39, 0.155, 0.045, 0.045, 0.02, '#ffffff'))).both((s) => b.ball(0.075 * s, 0.39, 0.172, 0.022, 0.024, 0.012, ink, 0));
    b.both((s) => b.joint(swing, [0.07 * s, 0.5, -0.02], s, 0.25, () => b.rod([0.07 * s, 0.5, -0.02], [0.13 * s, 0.72, -0.06], 0.012, ink, 4).ball(0.13 * s, 0.72, -0.06, 0.026, 0.026, 0.026, '#ff8a5c', 0)));
  },
  // A panel of 256 lights turned on its side, with a face on it.
  robot(b) {
    b.box(0, 0.09, 0, 0.34, 0.14, 0.24, '#2f7d4f').box(0.08, 0.17, 0.05, 0.1, 0.03, 0.1, '#1c2433').both((s) => b.box(0.14 * s, 0.17, -0.07, 0.05, 0.05, 0.08, steel));
    b.box(0, 0.4, 0, 0.44, 0.4, 0.07, '#121622').rod([0, 0.12, -0.02], [0, 0.22, -0.02], 0.03, '#8fa3b8', 5);
    b.ball(0.16, 0.65, 0.01, 0.045, 0.045, 0.045, '#1c2433').lit(1.8, () => b.ball(0.16, 0.65, 0.045, 0.02, 0.02, 0.015, '#ff5a45', 0));
  },
  bomb(b) {
    const px = 0.085;
    const rows = ['..###..', '.#####.', '#######', '#######', '#######', '.#####.', '..###..'];
    rows.forEach((row, y) =>
      [...row].forEach((cell, x) => {
        if (cell === '#') b.box((x - 3) * px, 0.05 + (6 - y) * px, 0, px, px, px * (row.length - Math.abs(3 - y) * 1.4 - Math.abs(3 - x) * 0.7), y === 1 && x === 2 ? '#dfe6ff' : y === 2 && x === 1 ? '#8fa0d8' : '#2b3160');
      })
    );
    b.box(0, 0.05 + 7 * px, 0, px, px, px, '#8f5a36').lit(2.2, () => b.box(px, 0.05 + 7.6 * px, 0, px, px, px, '#ffb13d').box(px * 1.6, 0.05 + 8.5 * px, 0, px * 0.7, px * 0.7, px * 0.7, '#fff2a6'));
  },
  // Luna, Kai, Nova and Atlas, in whole pixels.
  staff(b) {
    b.both((s) => b.joint(swing, [0.055 * s, 0.2, 0], s > 0 ? 0 : Math.PI, 0.7, () => b.box(0.055 * s, 0.1, 0, 0.09, 0.2, 0.1, '#2d3554')));
    b.dye(() => b.box(0, 0.32, 0, 0.26, 0.24, 0.16, '#ffffff'));
    b.both((s) => b.joint(swing, [0.165 * s, 0.42, 0], s > 0 ? Math.PI : 0, 0.7, () => b.dye(() => b.box(0.165 * s, 0.37, 0, 0.07, 0.12, 0.09, '#ffffff')).box(0.165 * s, 0.27, 0.01, 0.07, 0.08, 0.08, '#f0c29c')));
    b.box(0, 0.54, 0, 0.24, 0.2, 0.22, '#f0c29c').box(0, 0.65, -0.02, 0.27, 0.07, 0.27, '#3a2233').box(0, 0.56, -0.115, 0.27, 0.2, 0.05, '#3a2233');
    b.both((s) => b.box(0.06 * s, 0.55, 0.113, 0.035, 0.05, 0.01, ink)).box(0, 0.33, 0.085, 0.09, 0.06, 0.012, '#ffffff');
  },
  bar: (b) => b.lit(0.5, () => b.dye(() => b.box(0, 0.5, 0, 0.62, 1, 0.62, '#ffffff'))).lit(1, () => b.box(0, 1.005, 0, 0.62, 0.02, 0.62, '#ffffff')),
  star: (b) => b.lit(1.3, () => b.sign(pentagram(0.19), 0.06, '#ffd34d', [0, 0, 0], [-Math.PI / 2, 0, 0])),
  // One figure for the whole chess set. Nobody will count.
  piece(b) {
    b.dye(() => b.tube(0, 0.05, 0, 0.12, 0.15, 0.1, '#ffffff', 10).tube(0, 0.2, 0, 0.055, 0.11, 0.24, '#ffffff', 8).tube(0, 0.33, 0, 0.1, 0.1, 0.03, '#ffffff', 10).ball(0, 0.42, 0, 0.09, 0.09, 0.09, '#ffffff'));
  },
  link: (b) => b.ring(0, 0.3, 0, 0.09, 0.028, '#c6d4db', [Math.PI / 2, 0, 0], 9),

  /* ---------------- what the skills ship ---------------- */
  // An e-bike from EcoMute, on its way without anybody.
  bike(b) {
    const wheel = (z) => b.ring(0, 0.21, z, 0.18, 0.028, rubber, [0, Math.PI / 2, 0], 14).times(3, (i) => b.box(0, 0.21, z, 0.012, 0.34, 0.016, steel, [(i * Math.PI) / 3, 0, 0])).tube(0, 0.21, z, 0.035, 0.035, 0.06, '#ffffff', 8, [0, 0, Math.PI / 2]);
    wheel(0.36);
    wheel(-0.36);
    const pipe = (from, to, r = 0.03, tint = '#2b66b8') => b.rod(from, to, r, tint, 6);
    pipe([0, 0.21, 0.36], [0, 0.66, 0.24], 0.022);
    pipe([0, 0.56, 0.27], [0, 0.24, -0.04], 0.042);
    pipe([0, 0.24, -0.04], [0, 0.6, -0.18]);
    pipe([0, 0.24, -0.04], [0, 0.21, -0.36], 0.018);
    pipe([0, 0.5, -0.15], [0, 0.21, -0.36], 0.018);
    b.box(0, 0.42, 0.13, 0.06, 0.09, 0.2, '#ffffff', [-0.84, 0, 0]).box(0, 0.63, -0.2, 0.12, 0.05, 0.23, rubber);
    b.rod([-0.2, 0.72, 0.17], [0.2, 0.72, 0.17], 0.018, rubber, 5).rod([0, 0.66, 0.24], [0, 0.72, 0.19], 0.02, steel, 5);
    b.both((s) => b.box(0.17 * s, 0.72, 0.15, 0.09, 0.035, 0.04, '#8b5a36')).box(0, 0.52, 0.45, 0.24, 0.16, 0.17, '#c98a4b');
    b.lit(2.2, () => b.ball(0, 0.65, 0.46, 0.05, 0.045, 0.04, '#fff3c4', 0)).lit(1.8, () => b.box(0, 0.5, -0.36, 0.05, 0.05, 0.03, '#ff4a3d'));
  },
  // Clawdio. He pinches with whichever one is closer.
  lobster(b) {
    sixLegs(b, { x: 0.13, y: 0.13, z: 0.12, reach: 0.14, thick: 0.02, tint: '#a5281c' });
    b.ball(0, 0.18, 0.02, 0.17, 0.13, 0.25, '#ea4a32', 2).lit(0.25, () => b.ball(0, 0.27, 0.04, 0.09, 0.035, 0.16, '#ff8a68', 1));
    b.times(4, (i) => b.ball(0, 0.16 - i * 0.012, -0.24 - i * 0.09, 0.14 - i * 0.02, 0.095 - i * 0.012, 0.075, i % 2 ? '#ea4a32' : '#c9321f', 1));
    b.both((s) => b.ball(0.09 * s, 0.11, -0.62, 0.09, 0.02, 0.09, '#c9321f', 0)).ball(0, 0.11, -0.65, 0.07, 0.022, 0.1, '#ea4a32', 0);
    b.both((s) => b.rod([0.06 * s, 0.26, 0.2], [0.075 * s, 0.38, 0.24], 0.014, '#c9321f', 5));
    eyes(b, { x: 0.075, y: 0.4, z: 0.25, r: 0.042, pupil: ink });
    b.both((s) => b.rod([0.03 * s, 0.24, 0.24], [0.2 * s, 0.46, 0.5], 0.009, '#ff8a68', 4).rod([0.2 * s, 0.46, 0.5], [0.34 * s, 0.42, 0.62], 0.007, '#ff8a68', 4));
    b.both((s) => {
      b.rod([0.13 * s, 0.17, 0.16], [0.29 * s, 0.22, 0.3], 0.04, '#c9321f', 6).rod([0.29 * s, 0.22, 0.3], [0.25 * s, 0.24, 0.44], 0.045, '#ea4a32', 6);
      b.joint(hingeY, [0.25 * s, 0.24, 0.45], 0, 0.5 * s, () => b.ball(0.32 * s, 0.25, 0.6, 0.085, 0.075, 0.18, '#ff5d42', 1, [0, 0.16 * s, 0]));
      b.joint(hingeY, [0.25 * s, 0.24, 0.45], 0, -0.45 * s, () => b.ball(0.2 * s, 0.24, 0.58, 0.05, 0.055, 0.14, '#ff8a68', 1, [0, -0.12 * s, 0]));
    });
  },
  // Odysseus' ship, with somewhere to be.
  ship(b) {
    b.slab([[0, 0.72], [0.2, 0.36], [0.24, -0.1], [0.17, -0.52], [-0.17, -0.52], [-0.24, -0.1], [-0.2, 0.36]], 0.1, 0.13, '#8a5a3a').slab([[0, 0.62], [0.17, 0.32], [0.2, -0.1], [0.14, -0.46], [-0.14, -0.46], [-0.2, -0.1], [-0.17, 0.32]], 0.02, 0.09, '#5e3a28');
    b.slab([[0, 0.76], [0.225, 0.38], [0.265, -0.1], [0.19, -0.56], [-0.19, -0.56], [-0.265, -0.1], [-0.225, 0.38]], 0.225, 0.035, '#f3d9b8').box(0, 0.255, -0.06, 0.34, 0.02, 0.8, '#6d452e');
    b.rod([0, 0.22, 0.6], [0, 0.56, 0.84], 0.035, '#f3d9b8', 6, 0.012).ball(0, 0.58, 0.85, 0.045, 0.045, 0.045, '#f2e2b6', 0);
    b.rod([0, 0.24, 0.02], [0, 1.24, 0.02], 0.025, '#5e3a28', 6).rod([-0.42, 1.08, 0.04], [0.42, 1.08, 0.04], 0.018, '#5e3a28', 5);
    // Full of wind.
    b.lit(0.4, () => b.times(6, (i) => b.box(-0.325 + i * 0.13, 0.78, 0.09 + 0.12 * Math.sin(((i + 0.5) / 6) * Math.PI), 0.135, 0.58, 0.02, i % 2 ? '#f3d9b8' : '#e06c75', [0.12, (2.5 - i) * -0.22, 0])));
    b.both((s) => b.times(3, (i) => b.joint(swing, [0.23 * s, 0.24, 0.24 - i * 0.24], s > 0 ? 0 : 0, 0.5, () => b.rod([0.23 * s, 0.24, 0.24 - i * 0.24], [0.52 * s, 0.03, 0.2 - i * 0.24], 0.014, '#d9b48c', 4))));
    b.lit(1.7, () => b.ball(0, 0.4, -0.5, 0.05, 0.06, 0.05, '#ffd58a', 0));
  },
  // The handle's end is where it turns, so it comes down like a hammer does.
  gavel(b) {
    b.rod([0, 0, 0], [0, 0, 0.86], 0.045, '#8a4b2a', 8, 0.055).tube(0, 0, 0.06, 0.06, 0.06, 0.05, brass, 8, [Math.PI / 2, 0, 0]);
    b.tube(0, 0, 0.95, 0.19, 0.19, 0.46, '#a45a30', 12).tube(0, 0.25, 0.95, 0.21, 0.21, 0.07, '#6e3a20', 12).tube(0, -0.25, 0.95, 0.21, 0.21, 0.07, '#6e3a20', 12);
    b.tube(0, 0.12, 0.95, 0.198, 0.198, 0.035, brass, 12).tube(0, -0.12, 0.95, 0.198, 0.198, 0.035, brass, 12);
  },
  // Office furniture, delivered from above.
  desk(b) {
    b.box(0, 0.4, 0, 0.86, 0.05, 0.46, '#efe6d6').both((s) => b.box(0.36 * s, 0.19, 0, 0.06, 0.38, 0.4, '#3a3556'));
    b.box(0.02, 0.63, -0.1, 0.4, 0.27, 0.035, '#171a2c').rod([0.02, 0.42, -0.12], [0.02, 0.52, -0.12], 0.02, '#171a2c', 5).lit(1.5, () => b.dye(() => b.box(0.02, 0.63, -0.08, 0.35, 0.22, 0.012, '#ffffff')));
    b.box(0.02, 0.435, 0.12, 0.3, 0.018, 0.1, '#d8d2e8').tube(-0.32, 0.47, 0.06, 0.04, 0.034, 0.08, '#ff8a5c', 8);
  },
  oven(b) {
    b.box(0, 0.1, 0, 0.62, 0.2, 0.56, '#6d5a52').dome(0, 0.2, 0, 0.36, 0.42, 0.34, '#d8a184', 12).tube(0, 0.66, -0.12, 0.055, 0.07, 0.2, '#6d5a52', 8);
    b.lit(1.6, () => b.dome(0, 0.2, 0.2, 0.17, 0.19, 0.16, '#ff8a2e', 8)).ring(0, 0.2, 0.29, 0.19, 0.035, '#a86a4e', [0, 0, 0], 10, Math.PI);
  },
  chair(b) {
    b.times(5, (i, t) => b.rod([0, 0.09, 0], [Math.sin(t * tau) * 0.2, 0.035, Math.cos(t * tau) * 0.2], 0.018, rubber, 4)).tube(0, 0.18, 0, 0.025, 0.025, 0.2, steel, 6);
    b.dye(() => b.box(0, 0.31, 0.02, 0.36, 0.08, 0.36, '#ffffff').box(0, 0.56, -0.17, 0.33, 0.38, 0.06, '#ffffff', [-0.12, 0, 0]));
    b.both((s) => b.box(0.2 * s, 0.43, 0.02, 0.035, 0.03, 0.24, rubber));
  },
  rack(b) {
    b.box(0, 0.46, 0, 0.42, 0.92, 0.4, '#1b2036').times(5, (i) => b.box(0, 0.16 + i * 0.16, 0.2, 0.36, 0.12, 0.02, '#2b3352'));
    b.lit(1.9, () => b.times(5, (i) => b.dye(() => b.box(-0.1 + (i % 3) * 0.04, 0.16 + i * 0.16, 0.215, 0.1, 0.025, 0.01, '#ffffff')).box(0.13, 0.16 + i * 0.16, 0.215, 0.03, 0.03, 0.01, i % 2 ? '#8dff9a' : '#ff8a5c')));
  },
  // The same as him, except for the life it had.
  clone(b) {
    twoLegs(b, { x: 0.075, hip: 0.25, r: 0.05, tint: '#2c3352', shoe: '#1a1f36', swingBy: 0.85 });
    b.dye(() => b.tube(0, 0.36, 0, 0.125, 0.16, 0.25, '#ffffff', 9).ring(0, 0.505, 0, 0.098, 0.034, '#ffffff'));
    twoArms(b, { x: 0.145, y: 0.46, reach: 0.17, r: 0.037, tint: '#dfe6f5', hand: '#f4f7ff' });
    b.tube(0, 0.545, 0, 0.125, 0.09, 0.035, steel, 8).lit(1.2, () => b.dye(() => b.tube(0, 0.685, 0, 0.158, 0.118, 0.25, '#f2f6ff', 8)).ball(0, 0.675, 0.02, 0.105, 0.13, 0.12, '#ffffff'));
    b.both((s) => b.box(0.052 * s, 0.7, 0.139, 0.03, 0.07, 0.02, ink));
    b.tube(0, 0.822, 0, 0.178, 0.172, 0.03, steel, 8).tube(0, 0.872, 0, 0.05, 0.172, 0.085, '#8fa3b8', 8).ring(0, 0.955, 0, 0.042, 0.011, steel, [0, 0, 0]);
  },
  // One thin line from oliviolabs.com. There are always a lot of them.
  needle: (b) => b.lit(0.55, () => b.rod([0, 0.02, -0.16], [0, 0.16, 0.2], 0.02, '#8aac22', 5, 0.012)).lit(1.7, () => b.ball(0, 0.165, 0.21, 0.032, 0.032, 0.032, '#ff6a3c', 0)),
  // Sculpted around its middle, because it rolls.
  bigOlive(b) {
    b.ball(0, 0, 0, 0.94, 1, 0.94, '#9fb63f', 3).lit(0.2, () => b.ball(-0.36, 0.5, 0.52, 0.2, 0.26, 0.14, '#cfe07a', 1, [-0.5, -0.4, 0]));
    b.ball(0, -0.62, -0.2, 0.7, 0.44, 0.66, '#5f7a24', 2);
    b.rod([0, 0.94, 0], [0.05, 1.16, -0.04], 0.05, '#365314', 6, 0.035).ball(0.24, 1.12, -0.03, 0.24, 0.035, 0.11, '#9ccc3c', 1, [0, 0.2, 0.28]);
    b.lit(0.5, () => b.both((s) => b.ball(0.3 * s, 0.22, 0.83, 0.17, 0.2, 0.1, '#ffffff', 2)));
    b.both((s) => b.ball(0.29 * s, 0.2, 0.93, 0.08, 0.1, 0.045, '#1a2e05', 1).box(0.32 * s, 0.5, 0.82, 0.24, 0.045, 0.05, '#365314', [0, 0, -0.32 * s]));
    b.ball(0, -0.2, 0.88, 0.24, 0.13, 0.1, '#b8402c', 1).box(0, -0.12, 0.965, 0.3, 0.045, 0.03, '#fff6df');
  },
  // Two dream homes. One of them is a lion's den, the other has a pool on another planet.
  den(b) {
    b.box(0, 0.42, 0, 1.36, 0.84, 1.16, '#e8b45c').box(0, 0.05, 0, 1.6, 0.1, 1.4, '#a9743a');
    b.times(9, (i, t) => b.gem(Math.sin((t - 0.5) * 2.9) * 0.84, 0.92 + Math.cos((t - 0.5) * 2.9) * 0.44, 0.34, 0.27, 0.27, 0.2, i % 2 ? '#c4622a' : '#e07a35', 1));
    b.ball(0, 0.92, 0.3, 0.52, 0.46, 0.34, '#f2c878', 2).both((s) => b.ball(0.38 * s, 1.3, 0.24, 0.12, 0.14, 0.08, '#e8b45c', 1));
    b.lit(1.4, () => b.both((s) => b.ball(0.18 * s, 1.0, 0.6, 0.075, 0.085, 0.05, '#fff3c2', 1))).both((s) => b.ball(0.18 * s, 1.0, 0.65, 0.032, 0.05, 0.02, ink, 0)).ball(0, 0.84, 0.66, 0.09, 0.06, 0.06, '#7a3520', 1);
    b.box(0, 0.26, 0.59, 0.36, 0.5, 0.03, '#6a3420').lit(1.6, () => b.both((s) => b.box(0.48 * s, 0.36, 0.59, 0.2, 0.26, 0.03, '#ffdb7a')));
  },
  dome(b) {
    b.tube(0, 0.06, 0, 0.92, 1, 0.12, '#5a4f8f', 18).dome(-0.12, 0.12, -0.12, 0.66, 0.74, 0.66, '#d9e4ff', 18);
    b.lit(1.3, () => b.times(5, (i, t) => b.ball(-0.12 + Math.sin(t * 2.9 - 0.9) * 0.6, 0.4, -0.12 + Math.cos(t * 2.9 - 0.9) * 0.6, 0.1, 0.12, 0.07, '#8ff2ff', 1)));
    b.ring(-0.12, 0.66, -0.12, 0.92, 0.035, '#ff9fd2', [Math.PI / 2 - 0.32, 0.2, 0], 24).tube(-0.12, 0.92, -0.12, 0.02, 0.03, 0.24, steel, 5).lit(2, () => b.ball(-0.12, 1.06, -0.12, 0.05, 0.05, 0.05, '#ff6ac0', 0));
    b.lit(1.1, () => b.tube(0.44, 0.135, 0.48, 0.34, 0.34, 0.04, '#35d6ff', 14)).ring(0.44, 0.15, 0.48, 0.35, 0.035, '#f6f2ff', undefined, 16);
  },
  gift(b) {
    b.dye(() => b.box(0, 0.17, 0, 0.36, 0.32, 0.36, '#ffffff').box(0, 0.345, 0, 0.4, 0.07, 0.4, '#ffffff'));
    b.lit(0.5, () => b.box(0, 0.19, 0, 0.075, 0.385, 0.415, '#fff2d0').box(0, 0.19, 0, 0.415, 0.385, 0.075, '#fff2d0').both((s) => b.ring(0.075 * s, 0.43, 0, 0.065, 0.022, '#fff2d0', [0, 0, 0.5 * s], 9)));
  },
  santaHat(b) {
    b.ring(0, 0.02, 0, 0.165, 0.05, '#fbf7ef', undefined, 12).tube(0, 0.14, -0.01, 0.075, 0.155, 0.22, '#d62f2f', 9).tube(0.02, 0.27, -0.05, 0.03, 0.078, 0.12, '#d62f2f', 8, [-0.6, 0, -0.2]);
    b.joint(swing, [0.03, 0.31, -0.08], 0, 0.3, () => b.rod([0.03, 0.31, -0.08], [0.06, 0.26, -0.22], 0.03, '#b82424', 6, 0.02).lit(0.4, () => b.ball(0.065, 0.22, -0.26, 0.055, 0.055, 0.055, '#ffffff', 1)));
  },
  // It has been marooned for a while, with four test tubes on its back.
  frog(b) {
    b.ball(0, 0.27, -0.04, 0.33, 0.23, 0.36, '#4fae4a', 2).ball(0, 0.2, 0.08, 0.27, 0.15, 0.28, '#c8e88a', 1);
    b.both((s) => {
      b.ball(0.29 * s, 0.17, -0.2, 0.14, 0.15, 0.22, '#3f9a3d', 1).ball(0.34 * s, 0.035, 0.04, 0.11, 0.035, 0.17, '#3f9a3d', 0);
      b.rod([0.2 * s, 0.2, 0.2], [0.25 * s, 0.03, 0.32], 0.045, '#3f9a3d', 5).ball(0.26 * s, 0.03, 0.36, 0.085, 0.03, 0.085, '#3f9a3d', 0);
      b.ball(0.16 * s, 0.49, 0.14, 0.115, 0.115, 0.11, '#5fc256', 1).lit(1.3, () => b.ball(0.17 * s, 0.51, 0.22, 0.085, 0.085, 0.05, '#fff2a8', 1)).ball(0.17 * s, 0.51, 0.268, 0.06, 0.024, 0.02, ink, 0);
    });
    b.box(0, 0.3, 0.3, 0.38, 0.018, 0.04, '#25602b').times(6, (i) => b.ball(Math.sin(i * 2.4) * 0.2, 0.45 - (i % 3) * 0.03, -0.14 - (i % 2) * 0.1, 0.04, 0.018, 0.04, '#2f8033', 0));
    ['#3aa0ff', '#ff4d5e', '#ffd23f', '#3ddc84'].forEach((tint, i) => b.tube(-0.135 + i * 0.09, 0.6, -0.16, 0.034, 0.034, 0.24, '#dfeaf5', 7).lit(1.7, () => b.tube(-0.135 + i * 0.09, 0.56, -0.16, 0.037, 0.037, 0.13, tint, 7)));
    b.box(0, 0.5, -0.16, 0.42, 0.05, 0.1, '#6d5a52');
  },
  // One of the thirty who took the course, in a cap for the occasion.
  student(b) {
    twoLegs(b, { x: 0.055, hip: 0.14, r: 0.028, tint: '#2b1f6b', shoe: '#160f3d', swingBy: 0.9 });
    b.lit(0.35, () => b.ball(0, 0.27, 0, 0.115, 0.12, 0.115, '#ffffff', 2)).lit(1.1, () => [['#2f74ff', 0], ['#7b2ff0', 1], ['#e6359a', 2]].forEach(([tint, i]) => b.ring(0, 0.27, 0, 0.17, 0.032, tint, [0, 0, (i / 3) * tau - 0.5], 8, tau / 3 + 0.05)));
    b.both((s) => b.box(0.038 * s, 0.29, 0.112, 0.02, 0.035, 0.012, ink));
    b.box(0, 0.445, 0, 0.27, 0.022, 0.27, '#1c1450', [0, 0.78, 0]).tube(0, 0.41, 0, 0.075, 0.085, 0.06, '#1c1450', 8).rod([0.02, 0.46, 0], [0.13, 0.38, 0.1], 0.009, '#ffd051', 4).lit(1.2, () => b.ball(0.13, 0.36, 0.1, 0.022, 0.03, 0.022, '#ffd051', 0));
  },

  /* ---------------- things to pick up and press ---------------- */
  crate(b) {
    b.box(0, 0.2, 0, 0.62, 0.38, 0.4, '#e4572e').times(6, (i) => b.box(-0.25 + i * 0.1, 0.2, 0, 0.03, 0.34, 0.425, '#b93f1e'));
    b.both((s) => b.box(0.31 * s, 0.2, 0, 0.035, 0.41, 0.43, '#ffd34d')).box(0, 0.4, 0, 0.64, 0.03, 0.43, '#ff7a4d');
    b.lit(1.6, () => b.sign(pentagram(0.13, 0.055), 0.03, '#fff1b0', [0, 0.43, 0], [-Math.PI / 2, 0, 0]));
  },
  oil(b) {
    b.tube(0, 0.13, 0, 0.1, 0.15, 0.24, '#d4402e', 10).tube(0, 0.27, 0, 0.035, 0.1, 0.06, '#a83022', 10).rod([0, 0.29, 0], [0.2, 0.44, 0], 0.024, brass, 6, 0.01);
    b.ring(-0.16, 0.16, 0, 0.075, 0.018, brass, [0, 0, 0], 9).lit(1.5, () => b.ball(0.215, 0.44, 0, 0.032, 0.045, 0.032, '#ffd36b', 0)).box(0, 0.14, 0.13, 0.12, 0.1, 0.02, cream);
  },
  broom(b) {
    b.rod([0, 0.16, 0], [0.12, 0.78, -0.1], 0.02, '#b9783f', 5).box(-0.01, 0.14, 0.01, 0.3, 0.05, 0.08, red, [0, 0, 0.18]);
    b.times(7, (i) => b.rod([-0.12 + i * 0.04, 0.13, 0.01], [-0.18 + i * 0.055, 0.0, 0.02], 0.018, '#e9c46a', 4));
    b.lit(1.6, () => b.ball(-0.02, 0.05, 0.1, 0.03, 0.03, 0.03, '#a8f5ff', 0).ball(0.12, 0.08, 0.08, 0.02, 0.02, 0.02, '#a8f5ff', 0));
  },
  orange: (b) => b.lit(0.35, () => b.ball(0, 0.17, 0, 0.17, 0.16, 0.17, '#ff9a2e')).tube(0, 0.335, 0, 0.012, 0.02, 0.04, '#5b3a1e', 5).ball(0.06, 0.345, 0, 0.075, 0.014, 0.035, '#4faa4b', 0, [0, 0, 0.3]),
  letter(b) {
    b.box(0, 0.2, 0, 0.38, 0.26, 0.03, '#fffaf0').both((s) => b.box(0.09 * s, 0.245, 0.02, 0.22, 0.014, 0.008, '#a6be39', [0, 0, 0.62 * s]));
    b.lit(1.4, () => b.ball(0.15, 0.31, 0.03, 0.045, 0.045, 0.02, '#4cd964'));
  },
  button(b) {
    b.tube(0, 0.08, 0, 0.4, 0.46, 0.16, '#d9d3c2', 14).tube(0, 0.17, 0, 0.34, 0.36, 0.03, yellow, 14).times(10, (i, t) => b.box(Math.sin(t * tau) * 0.35, 0.185, Math.cos(t * tau) * 0.35, 0.06, 0.012, 0.11, ink, [0, t * tau + 0.6, 0]));
    b.lit(0.75, () => b.joint(slide, [0, 0, 0], 0, -0.1, () => b.tube(0, 0.22, 0, 0.25, 0.27, 0.1, '#ff2d2d', 16).dome(0, 0.27, 0, 0.25, 0.1, 0.25, '#ff4b3e', 16)));
  },
  // The six lamps. Stand next to one for a while and it remembers how to shine.
  lamp(b) {
    b.tube(0, 0.06, 0, 0.27, 0.33, 0.12, '#8b7a6c', 8).tube(0, 0.16, 0, 0.16, 0.25, 0.09, '#a4917f', 8).tube(0, 0.62, 0, 0.045, 0.075, 0.9, bronze, 7);
    b.ring(0, 0.5, 0, 0.068, 0.018, brass).tube(0, 1.09, 0, 0.17, 0.07, 0.07, brass, 8);
    b.lit(1, () => b.tube(0, 1.31, 0, 0.2, 0.15, 0.36, '#ffbe55', 8));
    b.times(8, (i) => {
      const a = ((i + 0.5) / 8) * tau;
      b.rod([Math.sin(a) * 0.155, 1.12, Math.cos(a) * 0.155], [Math.sin(a) * 0.206, 1.49, Math.cos(a) * 0.206], 0.014, bronze, 4);
    });
    b.tube(0, 1.5, 0, 0.23, 0.22, 0.04, brass, 8).tube(0, 1.58, 0, 0.05, 0.22, 0.13, '#b57a38', 8).tube(0, 1.68, 0, 0.03, 0.03, 0.09, brass, 6).ball(0, 1.75, 0, 0.045, 0.045, 0.045, brass, 0);
  }
};

/* ---------------- drawing a crowd ---------------- */
export const figureUniforms = () => ({
  ...T.UniformsUtils.merge([T.UniformsLib.lights, T.UniformsLib.fog]),
  clock: { value: 0 },
  groundGlow: { value: null },
  lampPower: { value: null },
  lift: { value: 1 }
});

// `hidden` draws only what a roof or a tree is covering: a faint picture of
// whoever is under there, so nobody gets bitten by something they couldn't see.
export function figureMaterial(uniforms, hidden = false) {
  return new T.ShaderMaterial({
    uniforms,
    lights: true,
    fog: true,
    // In the see-through pass so puddles and shadows lie underneath.
    transparent: true,
    ...(hidden
      ? { defines: { HIDDEN: '' }, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthFunc: T.GreaterDepth, depthWrite: false }
      : { blending: T.NoBlending, depthWrite: true }),
    side: T.DoubleSide,
    vertexShader: `
      #include <common>
      #include <lights_pars_begin>
      #include <fog_pars_vertex>
      attribute vec4 paint,limb,place,shape,look;
      attribute vec3 pivot,tint;
      uniform float clock,lift;
      uniform sampler2D groundGlow,lampPower;
      varying vec3 hue;varying float solid;
      #ifdef HIDDEN
      varying float high;
      #endif
      mat2 turned(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
      void main(){
        vec3 p=position,n=normal;
        float kind=floor(limb.x+.01);
        if(kind>.5){
          vec3 q=p-pivot;
          if(kind<1.5){mat2 r=turned(sin(shape.z+limb.y)*limb.z);q.yz=r*q.yz;n.yz=r*n.yz;}
          else if(kind<2.5){float a=shape.z+limb.y;q.xz=turned(sin(a)*limb.z)*q.xz;q.y+=max(0.,cos(a))*.045;}
          else if(kind<3.5){mat2 r=turned(clock*limb.z+limb.y);q.xz=r*q.xz;n.xz=r*n.xz;}
          else if(kind<4.5){mat2 r=turned(look.w*limb.z);q.xz=r*q.xz;n.xz=r*n.xz;}
          else if(kind<5.5){mat2 r=turned(look.w*limb.z);q.yz=r*q.yz;n.yz=r*n.yz;}
          else q.y+=look.w*limb.z;
          p=pivot+q;
        }
        if(limb.w!=0.){
          mat2 r=turned(limb.w*sin(shape.z));
          p.xy=vec2(0.,pivot.y)+r*(p.xy-vec2(0.,pivot.y));
          n.xy=r*n.xy;
        }
        p*=vec3(inversesqrt(shape.y),shape.y,inversesqrt(shape.y));
        mat2 lean=turned(shape.w);
        p.yz=lean*p.yz;n.yz=lean*n.yz;
        float c=cos(place.w),s=sin(place.w);
        p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s)*shape.x;
        n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);
        vec4 mvPosition=viewMatrix*vec4(place.xyz+p,1.);
        gl_Position=projectionMatrix*mvPosition;
        vec3 N=normalize((viewMatrix*vec4(n,0.)).xyz),V=normalize(-mvPosition.xyz);
        #ifdef HIDDEN
        vec3 plain=fract(limb.x)>.1?paint.rgb*tint:paint.rgb;
        hue=plain*(.34+.3*max(0.,N.y))+vec3(.035,.03,.07)+plain*paint.w*look.y*.5;
        solid=look.z*.8;
        high=place.y+p.y;
        #else
        vec3 light=getHemisphereLightIrradiance(hemisphereLights[0],N)*1.25;
        #if NUM_DIR_LIGHTS>0
        for(int i=0;i<NUM_DIR_LIGHTS;i++)light+=directionalLights[i].color*max(0.,dot(N,directionalLights[i].direction)*.8+.2);
        #endif
        #if NUM_POINT_LIGHTS>0
        for(int i=0;i<NUM_POINT_LIGHTS;i++){
          vec3 d=pointLights[i].position-mvPosition.xyz;
          float r2=max(.3,dot(d,d)),far=pointLights[i].distance;
          float cut=r2/(far*far),power=pow2(max(0.,1.-cut*cut))/r2;
          light+=pointLights[i].color*power*max(0.,dot(N,d)*inversesqrt(r2)*.72+.28);
        }
        #endif
        light*=RECIPROCAL_PI;
        vec2 site=vec2(.5,.75)+place.xz*vec2(1.,-1.)/56.;
        vec4 spill=texture2D(groundGlow,site);
        light+=spill.rgb*spill.a*texture2D(lampPower,site).r*(.4+.35*n.y);
        vec3 albedo=fract(limb.x)>.1?paint.rgb*tint:paint.rgb;
        float rim=1.-max(0.,dot(N,V));
        hue=albedo*light*lift+(albedo*.75+.06)*rim*rim*rim*vec3(.3,.46,.85);
        hue+=albedo*paint.w*look.y;
        hue=mix(hue,vec3(1.7,1.45,1.15),look.x);
        solid=look.z;
        #endif
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #include <fog_pars_fragment>
      varying vec3 hue;varying float solid;
      #ifdef HIDDEN
      varying float high;
      #endif
      void main(){
        #ifdef HIDDEN
        // Feet are under the floor, not behind something.
        if(high<.24)discard;
        #endif
        if(solid<.995){
          float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          if(solid<=grain)discard;
        }
        gl_FragColor=vec4(hue,1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
}

// Any number of the same figure, up to `most`, drawn in one go.
export function crowd(geometry, material, most, hidden) {
  const stride = 15,
    data = new Float32Array(most * stride);
  const buffer = new T.InstancedInterleavedBuffer(data, stride).setUsage(T.DynamicDrawUsage);
  const g = new T.InstancedBufferGeometry();
  for (const name in geometry.attributes) g.setAttribute(name, geometry.attributes[name]);
  for (const [name, size, at] of [['place', 4, 0], ['shape', 4, 4], ['look', 4, 8], ['tint', 3, 12]])
    g.setAttribute(name, new T.InterleavedBufferAttribute(buffer, size, at));
  const mesh = new T.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  mesh.raycast = () => {};
  if (hidden) {
    const shade = new T.Mesh(g, hidden);
    shade.frustumCulled = false;
    shade.renderOrder = 5;
    shade.raycast = () => {};
    mesh.add(shade);
  }
  let count = 0;
  const white = [1, 1, 1];
  return {
    mesh,
    begin() {
      count = 0;
    },
    put(x, y, z, yaw, { size = 1, stretch = 1, gait = 0, lean = 0, flash = 0, glow = 1, solid = 1, pose = 0, tint = white } = {}) {
      if (count >= most) return;
      const i = count++ * stride;
      data[i] = x;
      data[i + 1] = y;
      data[i + 2] = z;
      data[i + 3] = yaw;
      data[i + 4] = size;
      data[i + 5] = stretch;
      data[i + 6] = gait;
      data[i + 7] = lean;
      data[i + 8] = flash;
      data[i + 9] = glow;
      data[i + 10] = solid;
      data[i + 11] = pose;
      data[i + 12] = tint[0];
      data[i + 13] = tint[1];
      data[i + 14] = tint[2];
    },
    end() {
      g.instanceCount = count;
      mesh.visible = count > 0;
      if (!count) return;
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, count * stride);
      buffer.needsUpdate = true;
    },
    get count() {
      return count;
    }
  };
}
