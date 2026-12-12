import * as T from './vendor/three.module.min.js';
import { solids } from './geometry.js';
import { attach, brass, groupAt, slab } from './village-kit.js';
import { bind } from './venue.js';

const ginger = '#e4853a',
  stripe = '#98411c',
  cream = '#fff1ce',
  whisker = '#ffdfb6',
  cacao = '#2a1b29';
const { smoothstep, clamp, lerp } = T.MathUtils;
function oval(batch, x, y, z, w, h, d, c, roll = 0) {
  batch.place(new T.SphereGeometry(1, 16, 10), c, x, y, z, [0, 0, roll], [w, h, d]);
}

function seat(group, kit) {
  const b = solids();
  for (const s of [-1, 1]) {
    for (const z of [-0.227, 0.227]) {
      b.cylinder(s * 0.449, 0.207, z, 0.043, 0.032, 0.405, '#703628');
      for (const y of [0.062, 0.316, 0.369]) b.cylinder(s * 0.449, y, z, 0.044, 0.047, 0.023, brass);
    }
    b.box(s * 0.449, 0.174, 0, 0.033, 0.036, 0.462, '#51282a');
    b.box(0, 0.29, s * 0.226, 0.935, 0.141, 0.032, '#673126');
    for (let i = -4; i <= 4; i++)
      b.box(0.095 * i, 0.282, s * 0.243, 0.066, 0.066, 0.005, Math.abs(i) % 2 ? '#b55c38' : '#dc9d54', [
        0,
        0,
        Math.PI / 4
      ]);
  }
  slab(b, 0, 0.368, 0, 1.085, 0.054, 0.609, 0.056, '#9b4628');
  slab(b, 0, 0.426, 0, 1.068, 0.106, 0.61, 0.094, '#096760');
  slab(b, 0, 0.424, 0, 1.071, 0.011, 0.615, 0.093, '#f1bc72');
  oval(b, 0, 0.475, 0, 0.495, 0.019, 0.286, '#183b3a');
  attach(group, b, kit.material);
}

function face(root, fur) {
  const head = groupAt(root, 0.166, 0.196, 0.1),
    h = solids(),
    lids = solids(),
    iris = solids();
  oval(h, 0, 0, 0, 0.171, 0.143, 0.148, ginger);
  // A pair of rounded cheeks, a white bib and a small pink triangular nose.
  oval(h, 0, -0.077, 0.079, 0.114, 0.063, 0.071, cream);
  oval(h, 0, -0.033, 0.127, 0.039, 0.058, 0.024, cream);
  for (const s of [-1, 1]) {
    const x = s * 0.066;
    h.lump(0.026 * s, 0.114, 0.066, 0.008, 0.047, 0.013, stripe, 0, 1);
    h.lump(0.006 * s, 0.116, 0.064, 0.008, 0.052, 0.016, stripe, 0, 1);
    oval(h, s * 0.052, -0.057, 0.126, 0.063, 0.049, 0.034, cream);
    oval(h, s * 0.127, -0.043, 0.093, 0.028, 0.009, 0.009, stripe, 0.33 * s);
    oval(h, s * 0.145, -0.013, 0.071, 0.024, 0.007, 0.008, stripe, 0.31 * s);
    for (let i = -1; i <= 1; i++)
      h.rod(
        [s * 0.06, -0.063 + i * 0.011, 0.158],
        [s * (0.203 + 0.014 * i), -0.062 + i * 0.036, 0.177],
        0.0023,
        whisker,
        5,
        0.0009
      );
    oval(iris, x, 0.009, 0.133, 0.029, 0.035, 0.019, '#60763a');
    oval(iris, x, 0.009, 0.138, 0.022, 0.031, 0.019, cacao);
    oval(iris, x - 0.008, 0.021, 0.156, 0.0065, 0.007, 0.003, '#fffaf1');
    // Closed lashes form two continuous arcs across the face.
    const lash = new T.QuadraticBezierCurve3(
      new T.Vector3(x - s * 0.029, 0.009, 0.146),
      new T.Vector3(x, -0.013, 0.146),
      new T.Vector3(x + s * 0.033, 0.013, 0.126)
    );
    lids.place(new T.TubeGeometry(lash, 8, 0.005, 6, false), cacao, 0, 0, 0);
    h.rod([0, -0.059, 0.156], [0.027 * s, -0.073, 0.155], 0.003, cacao, 5);
    h.rod([0.027 * s, -0.073, 0.155], [0.044 * s, -0.065, 0.16], 0.003, cacao, 5);
  }
  h.rod([0, -0.035, 0.166], [0, -0.06, 0.16], 0.003, cacao, 5);
  h.face(
    [
      [0, -0.052, 0.168],
      [-0.021, -0.028, 0.168],
      [0.021, -0.028, 0.168]
    ],
    '#79393a'
  );
  attach(head, h, fur, false);
  const closed = attach(head, lids, fur, false),
    eyes = attach(head, iris, fur, false);
  const ears = [-1, 1].map((s) => {
    const ear = groupAt(head, s * 0.102, 0.079, 0.002),
      b = solids();
    const tip = [s * 0.044, 0.126, -0.035],
      inside = [s * 0.042, 0.097, -0.003];
    const a = [-0.071, -0.011, 0.029],
      c = [0.07, -0.011, 0.029],
      p = [0, -0.05, -0.067];
    b.face([a, c, tip, c, p, tip, p, a, tip], ginger);
    b.face([[-0.05, -0.007, 0.035], [0.049, -0.007, 0.035], inside], '#bf6a5d');
    oval(b, ...tip, 0.012, 0.014, 0.012, stripe);
    attach(ear, b, fur, false);
    return ear;
  });
  return (time, alert, purr, blink, angle) => {
    const awake = alert * (1 - purr);
    head.position.y = 0.198 + 0.137 * awake + 0.04 * purr;
    head.position.z = 0.087 + 0.044 * alert;
    head.rotation.set(
      -0.03 - 0.32 * alert - 0.42 * purr,
      0.24 + (angle - 0.24) * alert,
      -0.175 * (1 - alert) - 0.276 * purr,
      'YXZ'
    );
    const open = awake * (1 - blink);
    eyes.visible = open > 0.18;
    eyes.scale.y = open;
    closed.visible = !eyes.visible;
    ears[0].rotation.z = 0.28 * purr;
    ears[1].rotation.z =
      -0.34 * purr - 0.265 * Math.pow(Math.max(Math.sin(time * 1.04), 0), 26) * Math.sin(time * 16);
  };
}

// A quiet resident of the porch. Look up as footsteps approach, then
// lean into a scratch, close the eyes and settle back on the cushion.
export function verandaCat(parent, kit, redraw) {
  const x = -2.205,
    z = 3.368;
  const bench = groupAt(parent, x, 0.158, z);
  seat(bench, kit);
  kit.shade(x, z, 0.94, 0.653);
  kit.pool(x, z, 1.32, 1.18, '#ffb85b', 0.62);
  const root = groupAt(bench, 0, 0.478, 0);
  const fur = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#2b1711' });
  const b = solids();
  oval(b, -0.094, 0.171, -0.032, 0.315, 0.177, 0.196, ginger);
  oval(b, -0.239, 0.148, 0.065, 0.148, 0.145, 0.116, '#f69746');
  oval(b, 0.112, 0.129, 0.054, 0.116, 0.12, 0.099, cream);
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.391;
    oval(
      b,
      -0.094 + 0.304 * Math.sin(a),
      0.173 + 0.162 * Math.cos(a),
      -0.048,
      0.014,
      0.02,
      0.083,
      stripe,
      -a * 0.5
    );
  }
  const belly = attach(root, b, fur, false);
  const paw = solids();
  for (const s of [-1, 1]) {
    oval(paw, 0.171 + s * 0.067, 0.046, 0.16, 0.064, 0.043, 0.087, cream);
    for (const i of [-1, 1])
      paw.rod(
        [0.171 + s * 0.067 + i * 0.016, 0.021, 0.232],
        [0.171 + s * 0.067 + i * 0.013, 0.047, 0.246],
        0.0017,
        '#b97453'
      );
  }
  attach(root, paw, fur, false);
  const animateFace = face(root, fur);
  const tail = groupAt(root, -0.32, 0.1, -0.068),
    tip = groupAt(tail, 0.18, -0.034, 0.292);
  const t = solids(),
    end = solids();
  const loop = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0),
    new T.Vector3(-0.092, 0.014, 0.134),
    new T.Vector3(-0.053, -0.019, 0.242),
    new T.Vector3(0.053, -0.034, 0.287),
    new T.Vector3(0.18, -0.034, 0.292)
  ]);
  t.place(new T.TubeGeometry(loop, 18, 0.049, 9, false), ginger, 0, 0, 0);
  for (let i = 1; i < 5; i++) {
    const a = i / 5;
    t.rod(loop.getPoint(a - 0.019).toArray(), loop.getPoint(a + 0.019).toArray(), 0.0504, stripe, 10);
  }
  end.rod([-0.02, 0, 0], [0.137, 0.004, 0], 0.05, ginger, 12, 0.041);
  end.rod([0.04, 0, 0], [0.07, 0, 0], 0.048, stripe, 12);
  oval(end, 0.14, 0.006, 0, 0.06, 0.042, 0.044, cream);
  attach(tail, t, fur, false);
  attach(tip, end, fur, false);
  let petted = -Infinity,
    alert = 0,
    settle;
  bind(root, 'cat', () => {
    petted = performance.now();
    clearTimeout(settle);
    settle = setTimeout(redraw, 2100);
    redraw();
  });
  return (time, dt, calm, eye) => {
    const angle = clamp(Math.atan2(eye.x - x, eye.z - z), -0.77, 0.88);
    const d = Math.hypot(eye.x - x, eye.z - z);
    const sec = calm ? 0 : time / 1000;
    const age = (time - petted) / 1000;
    const want = 1 - smoothstep(d, 2.7, 4.1);
    alert = calm ? want : lerp(alert, want, 1 - Math.exp(-dt * 0.0056));
    const blink = Math.pow(Math.max(0, Math.sin(sec * 1.71)), 177);
    const purr = calm ? Number(age < 2) : smoothstep(age, 0, 0.35) * (1 - smoothstep(age, 1.43, 2.4));
    animateFace(sec, alert, purr, blink, angle);
    belly.scale.y = 1 + 0.022 * Math.sin(sec * 2.35) + purr * (0.055 + 0.013 * Math.sin(sec * 21));
    tip.rotation.z =
      0.05 + 0.055 * Math.sin(sec * 2.77) + 0.12 * alert + purr * (0.32 + 0.076 * Math.sin(sec * 12));
    tip.rotation.y = -0.11 - 0.117 * Math.sin(sec * 2.3);
    return !calm && age < 2.4;
  };
}
