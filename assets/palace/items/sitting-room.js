import * as T from '../vendor/three.module.min.js';
import { solids, seeded } from '../geometry.js';
import { attach, brass, bronze, groupAt, paintSurface, slab, tau } from '../village-kit.js';
import { timber, dark, honey, cherry, pine, buff, clay, line, oval, lathe } from '../cottage-kit.js';
import { panel } from '../room-surfaces.js';

const red = '#ca3524',
  black = '#171624',
  cream = '#fff0bc';
function brassParts(root, b) {
  attach(
    root,
    b,
    new T.MeshStandardMaterial({ roughness: 0.32, metalness: 0.37, vertexColors: true, side: T.DoubleSide })
  );
}
function textPlate(parent, title, x, y, z, w, h, bg, ink) {
  const img = paintSurface(512, 100, (g, width, height) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, width, height);
    g.strokeStyle = ink;
    g.lineWidth = 4;
    g.strokeRect(9, 8, 494, 84);
    g.font = 'bold 54px Georgia, serif';
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.fillText(title, 256, 69, 462);
  });
  return panel(parent, img, x, y, z, w, h);
}

export function rotaryPhone(material) {
  const root = new T.Group(),
    b = solids(),
    metal = solids();
  slab(b, 0, 0.026, 0, 0.469, 0.049, 0.334, 0.064, '#5b2224');
  slab(b, 0, 0.075, 0, 0.449, 0.057, 0.331, 0.064, red);
  b.box(0, 0.122, -0.082, 0.402, 0.101, 0.179, red);
  b.box(0, 0.122, 0.054, 0.4, 0.045, 0.211, red, [0.4, 0, 0]);
  for (const s of [-1, 1]) {
    b.box(s * 0.145, 0.178, -0.079, 0.054, 0.138, 0.074, red, [0.042, 0, -s * 0.19]);
    metal.box(s * 0.15, 0.22, -0.079, 0.057, 0.02, 0.088, honey);
  }
  const dial = groupAt(root, 0, 0.152, 0.069);
  dial.rotation.x = 0.4;
  const drum = solids();
  drum.cylinder(0, 0.008, 0, 0.123, 0.127, 0.016, bronze, 32);
  drum.cylinder(0, 0.019, 0, 0.117, 0.122, 0.011, honey, 40);
  drum.cylinder(0, 0.026, 0, 0.059, 0.059, 0.009, dark, 32);
  drum.cylinder(0, 0.032, 0, 0.048, 0.048, 0.005, cream, 32);
  for (let i = 0; i < 10; i++) {
    const a = 1.48 + i * 0.539,
      x = 0.089 * Math.cos(a),
      z = 0.089 * Math.sin(a);
    drum.cylinder(x, 0.026, z, 0.018, 0.018, 0.005, '#311d22', 14);
    drum.cylinder(x, 0.029, z, 0.013, 0.013, 0.004, '#e5934c', 12);
  }
  drum.box(0.071, 0.032, 0.066, 0.059, 0.012, 0.014, timber, [0, -0.84, 0]);
  attach(dial, drum, material);
  const handset = groupAt(root, 0, 0.25, -0.086);
  const h = solids();
  line(
    h,
    [
      [-0.216, 0.015, 0],
      [-0.148, 0.067, 0],
      [0, 0.078, 0],
      [0.148, 0.067, 0],
      [0.216, 0.015, 0]
    ],
    0.037,
    red
  );
  for (const s of [-1, 1]) {
    const x = s * 0.22;
    oval(h, x, 0.019, 0, 0.062, 0.047, 0.064, red);
    h.cylinder(x, -0.013, 0, 0.055, 0.077, 0.064, red, 20);
    h.cylinder(x, -0.042, 0, 0.078, 0.079, 0.016, honey, 24);
    h.cylinder(x, -0.054, 0, 0.076, 0.073, 0.017, '#792423', 24);
  }
  attach(handset, h, material);
  const cord = [];
  for (let i = 0; i <= 120; i++) {
    const t = i / 120,
      a = t * 15 * tau;
    cord.push([
      -0.248 - 0.054 * Math.sin(t * Math.PI) + 0.012 * Math.cos(a),
      0.037 + 0.239 * t,
      0.074 - 0.128 * t + 0.012 * Math.sin(a)
    ]);
  }
  line(b, cord, 0.006, dark);
  attach(root, b, material);
  brassParts(root, metal);
  root.setInspection = (t) => {
    handset.position.y = 0.25 + t * 0.069;
    handset.rotation.z = 0.162 * t;
  };
  return root;
}

function horn(parent) {
  // A rolled, fluted bell drawn on a bent centreline. Cross sections follow
  // the tangent so the rolled lip and each of the twelve ribs stay together.
  const path = new T.CatmullRomCurve3(
    [
      [0.183, 0.211, -0.183],
      [0.249, 0.397, -0.239],
      [0.231, 0.602, -0.266],
      [0.117, 0.727, -0.149],
      [-0.051, 0.814, 0.099]
    ].map((p) => new T.Vector3(...p))
  );
  const rings = [],
    b = solids(),
    trim = solids();
  const segments = 24;
  for (let k = 0; k <= 18; k++) {
    const t = k / 18,
      p = path.getPointAt(t),
      axis = path.getTangentAt(t);
    const u = new T.Vector3().crossVectors(new T.Vector3(1, 0, 0), axis).normalize();
    const v = new T.Vector3().crossVectors(axis, u);
    const radius = 0.035 + 0.012 * t + 0.058 * t * t + 0.227 * t ** 5;
    const ring = [];
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * tau,
        r = radius * (i % 2 ? 0.959 : 1);
      const q = p
        .clone()
        .addScaledVector(u, r * Math.sin(a))
        .addScaledVector(v, r * Math.cos(a));
      ring.push(q.toArray());
    }
    rings.push(ring);
    if (k === 0) continue;
    for (let j = 0; j < segments; j++) {
      const a = rings[k - 1][j],
        d = rings[k - 1][(j + 1) % segments],
        c = ring[(j + 1) % segments],
        e = ring[j];
      const hue = new T.Color(j % 2 ? '#ffcd61' : '#e98c35').multiplyScalar(0.16 + t ** 2 * 0.99);
      b.face([a, e, c, c, d, a], hue);
      if (j % 2 === 0 && k > 10) trim.rod(a, e, 0.0048, honey, 5);
      if (k === 18) trim.rod(e, c, 0.012, '#ffcd69', 8);
    }
  }
  const mouth = path.getPoint(0.74);
  const disk = new T.Group();
  disk.position.copy(mouth);
  disk.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), path.getTangent(0.74));
  disk.add(
    new T.Mesh(new T.CylinderGeometry(0.039, 0.039, 0.004, 16), new T.MeshBasicMaterial({ color: '#3e1a1b' }))
  );
  parent.add(disk);
  brassParts(parent, b);
  brassParts(parent, trim);
}
export function gramophone(material) {
  const root = new T.Group(),
    b = solids(),
    metal = solids();
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      b.cylinder(0.269 * s, 0.042, 0.193 * d, 0.04, 0.055, 0.076, timber, 10);
      b.cylinder(0.286 * s, 0.137, 0.2 * d, 0.025, 0.025, 0.15, cherry);
    }
  slab(b, 0, 0.076, 0, 0.688, 0.046, 0.53, 0.031, timber);
  slab(b, 0, 0.146, 0, 0.616, 0.127, 0.47, 0.031, cherry);
  slab(b, 0, 0.207, 0, 0.677, 0.03, 0.515, 0.027, brass);
  slab(b, 0, 0.232, 0, 0.695, 0.031, 0.53, 0.028, timber);
  b.box(0, 0.143, 0.236, 0.453, 0.078, 0.018, dark);
  for (let j = -5; j <= 5; j++) b.box(j * 0.034, 0.145, 0.257, 0.012, 0.066, 0.034, cherry);
  const vinyl = groupAt(root, -0.056, 0.249, 0.025);
  const plate = solids();
  plate.cylinder(0, 0.01, 0, 0.213, 0.217, 0.022, honey, 48);
  plate.cylinder(0, 0.028, 0, 0.209, 0.209, 0.018, '#121329', 48);
  for (let i = 0; i < 8; i++)
    plate.cylinder(
      0,
      0.039 + i * 0.0006,
      0,
      0.191 - 0.014 * i,
      0.191 - 0.014 * i,
      0.001,
      i % 2 ? black : '#302337',
      48
    );
  plate.cylinder(0, 0.044, 0, 0.068, 0.068, 0.006, '#a43526', 36);
  plate.cylinder(0, 0.048, 0, 0.033, 0.033, 0.004, cream, 24);
  plate.cylinder(0, 0.047, 0.046, 0.012, 0.012, 0.004, buff, 16);
  plate.cylinder(0, 0.058, 0, 0.009, 0.009, 0.026, brass);
  attach(vinyl, plate, material);
  const needle = groupAt(root, 0.207, 0.28, 0.112),
    arm = solids();
  arm.cylinder(0, 0.012, 0, 0.026, 0.032, 0.103, honey);
  arm.rod([0, 0.058, 0], [-0.047, 0.062, -0.134], 0.012, brass);
  arm.box(-0.04, 0.046, -0.131, 0.037, 0.036, 0.048, black);
  arm.box(-0.046, 0.028, -0.132, 0.019, 0.016, 0.018, cream);
  brassParts(needle, arm);
  metal.rod([0.31, 0.154, 0], [0.396, 0.154, 0], 0.011, honey);
  metal.rod([0.396, 0.154, 0], [0.396, 0.063, 0], 0.011, brass);
  b.rod([0.396, 0.063, 0], [0.48, 0.063, 0], 0.017, black);
  const lit = new T.MeshBasicMaterial({ color: '#33222c' });
  const jewel = new T.Mesh(new T.SphereGeometry(0.014, 12, 8), lit);
  jewel.position.set(0.267, 0.143, 0.243);
  root.add(jewel);
  // Backlit slots in the grille carry the motion out to the other side
  // of the room. They are a mechanical flourish, independent of the audio.
  const bars = groupAt(root, 0, 0.112, 0.247);
  const gold = new T.MeshBasicMaterial({ color: new T.Color('#ffb338').multiplyScalar(2.42) });
  for (let j = 0; j < 12; j++) {
    const bar = new T.Mesh(new T.BoxGeometry(0.012, 1, 0.005), gold);
    bar.position.x = (j - 5.5) * 0.034;
    bar.position.y = 0.019;
    bar.scale.y = 0.038;
    bars.add(bar);
  }
  bars.visible = false;
  horn(root);
  attach(root, b, material);
  brassParts(root, metal);
  let live = false;
  root.playing = (on) => {
    live = on;
    bars.visible = on;
    needle.rotation.y = on ? 0.77 : 0;
    lit.color.set(on ? '#63ff99' : '#542e24').multiplyScalar(on ? 2 : 1);
  };
  root.advance = (ms, animate) => {
    if (!live || !animate) return false;
    vinyl.rotation.y = (-ms * tau) / 1800;
    for (const [i, bar] of bars.children.entries()) {
      const height =
        0.012 +
        0.022 * (1 + Math.sin(ms * 0.006 - i * 0.88) * Math.sin(ms * 0.003 + i * 0.14)) +
        0.006 * Math.cos(i - ms * 0.01);
      bar.scale.y = height;
      bar.position.y = height * 0.5;
    }
    needle.rotation.y = 0.77 + 0.028 * Math.sin(ms * 0.0013);
    return true;
  };
  return root;
}

export function trophy(material) {
  const root = new T.Group(),
    b = solids(),
    g = solids();
  slab(b, 0, 0.031, 0, 0.442, 0.061, 0.274, 0.021, dark);
  slab(b, 0, 0.105, 0, 0.395, 0.116, 0.242, 0.027, timber);
  slab(b, 0, 0.166, 0, 0.423, 0.031, 0.26, 0.021, bronze);
  textPlate(root, 'MILESTONES', 0, 0.103, 0.124, 0.291, 0.069, honey, '#542c25');
  lathe(
    g,
    0,
    0.18,
    0,
    [
      [0.146, 0],
      [0.152, 0.02],
      [0.127, 0.043],
      [0.076, 0.064],
      [0.05, 0.107],
      [0.036, 0.153],
      [0.043, 0.193],
      [0.077, 0.21],
      [0.068, 0.235],
      [0.136, 0.271],
      [0.175, 0.339],
      [0.191, 0.446],
      [0.213, 0.503],
      [0.213, 0.525],
      [0.19, 0.525],
      [0.169, 0.429],
      [0.144, 0.356],
      [0.088, 0.316],
      [0, 0.299]
    ],
    '#ffbc49',
    32
  );
  for (const [y, r] of [
    [0.205, 0.149],
    [0.396, 0.074],
    [0.697, 0.214]
  ])
    g.cylinder(0, y, 0, r + 0.001, r, 0.016, '#ffe184', 32);
  for (const s of [-1, 1]) {
    line(
      g,
      [
        [s * 0.152, 0.626, 0],
        [s * 0.282, 0.681, 0],
        [s * 0.323, 0.615, 0],
        [s * 0.285, 0.546, 0],
        [s * 0.203, 0.496, 0],
        [s * 0.153, 0.472, 0]
      ],
      0.022,
      '#f7b348'
    );
    g.lump(s * 0.185, 0.493, 0, 0.034, 0.027, 0.039, honey);
    b.box(s * 0.169, 0.153, 0.117, 0.029, 0.207, 0.033, s === 1 ? pine : clay, [0, 0, s * 0.118]);
  }
  const star = new T.Shape();
  for (let j = 0; j < 10; j++) {
    const a = (j * Math.PI) / 5 + Math.PI * 0.5,
      r = j % 2 ? 0.032 : 0.069;
    star.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  g.place(
    new T.ExtrudeGeometry(star, { depth: 0.006, bevelSize: 0.003, bevelThickness: 0.004, bevelSegments: 1 }),
    '#ffe58c',
    0,
    0.586,
    0.191,
    [-0.12, 0, 0]
  );
  attach(root, b, material);
  brassParts(root, g);
  return root;
}

export function handheld(material) {
  const root = new T.Group(),
    b = solids();
  const body = groupAt(root, 0, 0.189, 0);
  body.rotation.x = -0.19;
  slab(b, 0, 0, 0, 0.26, 0.366, 0.088, 0.022, cream);
  b.box(0, 0.068, 0.046, 0.229, 0.188, 0.012, pine);
  b.box(-0.066, -0.074, 0.052, 0.029, 0.094, 0.023, dark);
  b.box(-0.066, -0.074, 0.051, 0.097, 0.03, 0.021, dark);
  for (const s of [-1, 1]) {
    b.rod(
      [0.063 + s * 0.026, -0.074 + s * 0.014, 0.041],
      [0.063 + s * 0.026, -0.074 + s * 0.014, 0.066],
      0.021,
      red,
      16
    );
    b.box(s * 0.025, -0.139, 0.049, 0.036, 0.009, 0.011, bronze, [0, 0, 0.23]);
  }
  for (let i = 0; i < 5; i++)
    b.box(0.068 + i * 0.01, -0.143, 0.047, 0.005, 0.034, 0.005, timber, [0, 0, -0.3]);
  attach(body, b, material);
  const texture = paintSurface(240, 172, (g, w, h) => {
    g.fillStyle = '#153645';
    g.fillRect(0, 0, w, h);
    const rand = seeded(116);
    for (let i = 0; i < 62; i++) {
      g.fillStyle = rand() > 0.42 ? '#ffc644' : '#8bccaa';
      g.fillRect(240 * rand(), 172 * rand(), 3, 3);
    }
    g.fillStyle = '#ffae41';
    g.beginPath();
    g.arc(189, 44, 28, 0, tau);
    g.fill();
    g.fillStyle = '#ff7746';
    g.beginPath();
    g.ellipse(189, 44, 52, 10, -0.3, 0, tau);
    g.strokeStyle = '#ffcd9b';
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = '#ffebae';
    g.font = '600 25px monospace';
    g.fillText('LAST', 12, 34);
    g.fillText('ASTRONAUT', 12, 66);
    g.fillStyle = '#2aa090';
    for (let i = 0; i < 20; i++) g.fillRect(i * 12, 154 - rand() * 14, 12, 36);
    g.fillStyle = '#ffeaca';
    g.fillRect(104, 76, 34, 32);
    g.fillRect(112, 109, 24, 28);
    g.fillRect(102, 110, 42, 12);
    g.fillStyle = '#4786c9';
    g.fillRect(112, 83, 27, 17);
    g.fillStyle = '#ff9246';
    g.fillRect(112, 117, 13, 9);
  });
  texture.magFilter = T.NearestFilter;
  panel(body, texture, 0, 0.068, 0.053, 0.204, 0.149, 0, false);
  root.setInspection = (t) => {
    body.rotation.x = -0.19 + 0.167 * t;
    body.position.y = 0.189 + 0.043 * t;
  };
  return root;
}

export function laceBall(material) {
  const root = new T.Group(),
    b = solids(),
    r = 0.229;
  const ball = groupAt(root, 0, r + 0.01, 0);
  ball.rotation.z = -0.49;
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 3; j++) {
      const geo = new T.SphereGeometry(
        r,
        9,
        13,
        (i * tau) / 8 + 0.005,
        tau / 8 - 0.01,
        (j * Math.PI) / 3 + 0.007,
        Math.PI / 3 - 0.014
      );
      b.place(geo, ['#945132', '#a95f38', '#c07d44', '#925333'][(i * 3 + j) % 4], 0, 0, 0);
    }
  }
  b.place(new T.SphereGeometry(r - 0.004, 32, 28), dark, 0, 0, 0);
  for (let j = 0; j < 10; j++) {
    const a = 1.16 + j * 0.078;
    b.rod(
      [-0.027, r * Math.cos(a), r * Math.sin(a)],
      [0.027, r * Math.cos(a), r * Math.sin(a)],
      0.006,
      cream
    );
  }
  attach(ball, b, material);
  const stand = solids();
  stand.cylinder(0, 0.014, 0, 0.18, 0.194, 0.028, timber, 24);
  stand.cylinder(0, 0.036, 0, 0.157, 0.18, 0.024, brass, 24);
  attach(root, stand, material);
  return root;
}
function pinnedCard(root, x, y, angle, paint, w = 0.524, h = 0.339) {
  const note = groupAt(root, x, y, 0.048);
  note.rotation.z = angle;
  const texture = paintSurface(524, 339, paint);
  panel(note, texture, 0, 0, 0, w, h);
  const nail = solids();
  nail.lump(0, h * 0.41, 0.011, 0.018, 0.018, 0.018, red, 0, 1);
  attach(note, nail, new T.MeshLambertMaterial({ vertexColors: true }));
}
export function drafting(material) {
  const root = new T.Group(),
    b = solids(),
    rand = seeded(551);
  b.box(0, 0.495, 0, 1.596, 0.972, 0.068, timber);
  b.box(0, 0.495, 0.032, 1.538, 0.92, 0.026, '#bc7850');
  for (let i = 0; i < 220; i++) {
    b.box(
      (rand() - 0.5) * 1.51,
      0.062 + 0.86 * rand(),
      0.045,
      0.013 * rand(),
      0.006,
      0.002,
      i % 2 ? '#a36745' : '#cf9357'
    );
  }
  textPlate(root, 'ON THE DESK', 0, 0.86, 0.06, 0.432, 0.091, '#fcdfa7', timber);
  pinnedCard(
    root,
    -0.381,
    0.506,
    0.088,
    (g, w, h) => {
      g.fillStyle = '#faf0cf';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#94b030';
      g.beginPath();
      for (let i = 0; i < 6; i++)
        g.lineTo(99 + 69 * Math.cos((i * tau) / 6), 130 + 69 * Math.sin((i * tau) / 6));
      g.fill();
      g.beginPath();
      g.ellipse(99, 130, 38, 53, 0.54, 0, tau);
      g.fillStyle = '#fffff1';
      g.fill();
      g.beginPath();
      g.ellipse(121, 98, 11, 6, 0.58, 0, tau);
      g.fillStyle = '#ed4b31';
      g.fill();
      g.fillStyle = '#233e32';
      g.font = '800 79px Bricolage, sans-serif';
      g.fillText('Olivio', 179, 151);
      g.fillStyle = '#56734d';
      g.font = '600 44px Caveat, sans-serif';
      g.fillText('A second visit?', 78, 268);
      g.strokeStyle = '#bb4f2e';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(56, 294);
      g.lineTo(346, 283);
      g.stroke();
    },
    0.631,
    0.414
  );
  pinnedCard(
    root,
    0.376,
    0.515,
    -0.111,
    (g, w, h) => {
      g.fillStyle = '#12236e';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#6cb2e0';
      g.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.ellipse(268, 190, 115, 22 + i * 12, i * 0.32, 0, tau);
        g.stroke();
      }
      g.fillStyle = '#f8eed4';
      g.font = '800 78px Inter, sans-serif';
      g.fillText('IE Forge', 82, 200, 401);
      g.fillStyle = '#f5ac37';
      g.beginPath();
      g.arc(419, 143, 12, 0, tau);
      g.fill();
    },
    0.585,
    0.386
  );
  for (const [x, angle, col] of [
    [-0.538, 0.06, honey],
    [-0.229, -0.16, buff],
    [0.173, 0.145, '#b1ce94'],
    [0.519, 0.023, '#ffb582']
  ]) {
    b.box(x, 0.176, 0.052, 0.195, 0.119, 0.012, col, [0, 0, angle]);
    for (let i = 0; i < 3; i++)
      b.box(x - 0.006, 0.197 - i * 0.022, 0.061, rand() * 0.044 + 0.097, 0.004, 0.004, bronze, [0, 0, angle]);
    b.lump(x, 0.23, 0.069, 0.013, 0.013, 0.013, pine);
  }
  attach(root, b, material);
  return root;
}

const work = (name, id, detail) => ({
  name,
  detail,
  path: '/play/' + id + '/',
  href: 'https://anthonyfeghaly.com/play/' + id + '/'
});
export const sittingRoomItems = [
  {
    id: 'telephone',
    sheet: './previews/telephone.webp',
    name: 'Rotary phone',
    itemLabel: 'Socials',
    build: rotaryPhone,
    description:
      'A red telephone with a coiled cord. Pick up the receiver for the same two lines as the mailbox.',
    palette: [
      ['Enamel', red],
      ['Dial', honey],
      ['Cord', dark]
    ]
  },
  {
    id: 'gramophone',
    sheet: './previews/gramophone.webp',
    name: 'Gramophone',
    itemLabel: 'Now listening',
    build: gramophone,
    description: 'The record turns and the needle drops while music plays on Spotify.',
    menu: { description: 'The turntable is quiet.' },
    palette: [
      ['Walnut', timber],
      ['Brass', honey],
      ['Vinyl', black]
    ]
  },
  {
    id: 'cup',
    sheet: './previews/cup.webp',
    name: 'Brass cup',
    itemLabel: 'Achievements',
    build: trophy,
    description: 'A trophy on the mantel for a few milestones.',
    menu: {
      links: [
        work('Teaching AI agents', 'course', 'Four classes for six first-time builders'),
        {
          name: 'The project wall',
          detail: '42 playable projects',
          path: '/#catalog',
          href: 'https://anthonyfeghaly.com/#catalog'
        }
      ]
    },
    palette: [
      ['Gold', '#ffbc49'],
      ['Wood', timber]
    ]
  },
  {
    id: 'drafting',
    sheet: './previews/drafting.webp',
    name: 'Pinboard',
    itemLabel: 'Current work',
    build: drafting,
    description: 'Two notes over the desk, one for each project in progress.',
    menu: {
      links: [
        work('Olivio Labs', 'olivio', 'Helping gyms keep their members'),
        work('IE Forge', 'forge', 'A network for entrepreneurs')
      ]
    },
    palette: [
      ['Cork', '#bc7850'],
      ['Indigo', '#12236e'],
      ['Olive', '#94b030']
    ]
  },
  {
    id: 'handheld',
    sheet: './previews/handheld.webp',
    name: 'Pocket console',
    itemLabel: 'Hobbies',
    build: handheld,
    description: 'A pocket-sized nod to Last Astronaut.',
    menu: {
      links: [work('Game design', 'astronaut', 'Last Astronaut'), work('Making music', 'jammin', 'Jammin’')]
    },
    palette: [
      ['Case', cream],
      ['Screen', pine],
      ['Buttons', red]
    ]
  },
  {
    id: 'sports',
    sheet: './previews/sports.webp',
    name: 'Laced ball',
    itemLabel: 'Sports',
    build: laceBall,
    description: 'A hand-stitched leather ball waiting for the first sports story.',
    menu: { description: 'The first story for this shelf is still to come.' },
    palette: [
      ['Leather', '#a95f38'],
      ['Laces', cream]
    ]
  }
].map((item) => ({ ...item, room: 'Sitting room' }));
