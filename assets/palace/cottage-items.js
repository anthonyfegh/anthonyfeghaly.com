import * as T from './vendor/three.module.min.js';
import { items as inventory, buildItem } from './items/index.js';
import { roomStop } from './cottage-plan.js';
import { bind } from './venue.js';
import { seeded, solids } from './geometry.js';
import { groupAt, attach, brass, bronze, paintSurface, slab, tau } from './village-kit.js';
import {
  pine,
  dark,
  buff,
  clay,
  honey,
  timber,
  cherry,
  lathe,
  line,
  vase,
  flowers,
  spillPlant
} from './cottage-kit.js';
import { panel } from './room-surfaces.js';
import { listening } from './listening.js';

// Each wall unit faces the middle of the room in its own local coordinates.
function cabinet(b, x, y, z, w, h, d, panels, shade = cherry) {
  b.box(x, y + h / 2, z, w, h, d, timber);
  for (const s of [-1, 1]) {
    slab(b, x, y + (s === 1 ? h : 0), z, w + 0.079, 0.046, d + 0.07, 0.018, shade);
    for (const dir of [-1, 1])
      b.cylinder(x + s * (w / 2 - 0.056), y - 0.064, z + dir * (d / 2 - 0.063), 0.053, 0.033, 0.145, timber);
  }
  for (let i = 0; i < panels; i++) {
    const u = x + w * ((i + 0.5) / panels - 0.5),
      f = z + d * 0.5;
    b.box(u, y + h / 2, f + 0.016, w / panels - 0.03, h - 0.062, 0.037, shade);
    b.box(u, y + h / 2, f + 0.033, w / panels - 0.093, h - 0.13, 0.024, timber);
    b.box(u, y + h / 2, f + 0.043, w / panels - 0.125, h - 0.166, 0.012, shade);
    b.lump(u, y + h * 0.68, f + 0.068, 0.031, 0.023, 0.023, honey, 0, 1);
  }
}
function volumes(b, x, y, z, width, count, seed, height = 0.321, records = false) {
  const rand = seeded(seed),
    colors = ['#546b41', '#8f3426', '#b97a36', '#2b4252', '#2e6968', '#803637', '#48252d', '#d5aa79'];
  for (let i = 0; i < count; i++) {
    const h = (0.7 + rand() * 0.32) * height,
      w = width / count,
      px = x + i * w + w * 0.5,
      pz = z + rand() * 0.051,
      d = records ? 0.334 : 0.211;
    const c = colors[Math.floor(rand() * colors.length)];
    b.box(px, y + h * 0.5, pz, w * 0.955, h, d, c);
    for (const j of [0.11, 0.72, 0.81])
      b.box(px, y + h * j, pz + d / 2 + 0.001, w * 0.929, 0.008, 0.003, buff);
    b.box(px, y + h * 0.46, pz + d / 2 + 0.002, w * 0.38, h * 0.201, 0.003, honey);
  }
}
function recordShelf(kit) {
  const { b, metal, glow, bulb, shadow } = kit;
  const x = -2.998,
    z = -2.47;
  cabinet(b, x, 0.131, z, 1.017, 0.279, 0.692, 2);
  b.box(x, 0.627, z - 0.309, 1.019, 0.431, 0.091, dark);
  for (const s of [-1, 0, 1]) b.box(x + s * 0.503, 0.624, z, 0.053, 0.452, 0.696, timber);
  slab(b, x, 0.862, z, 1.113, 0.071, 0.771, 0.046, cherry);
  volumes(b, x - 0.462, 0.44, z + 0.104, 0.42, 11, 101, 0.39, true);
  volumes(b, x + 0.031, 0.44, z + 0.081, 0.418, 9, 119, 0.4, true);
  shadow(x, 0.008, z + 0.133, 1.8, 1.07);
  // A scalloped shelf above the records.
  for (const y of [2.127, 2.727]) {
    b.box(x, y, -2.786, 1.158, 0.048, 0.368, timber);
    for (const s of [-1, 1])
      b.rod([x + 0.428 * s, y - 0.18, -2.98], [x + 0.428 * s, y, -2.667], 0.021, brass);
  }
  volumes(b, x - 0.531, 2.15, -2.846, 0.594, 7, 301, 0.403);
  vase(b, x + 0.298, 2.15, -2.757, 0.119, 0.225, pine);
  spillPlant(b, x + 0.298, 2.357, -2.757, 0.233, 833);
  volumes(b, x - 0.12, 2.757, -2.83, 0.572, 9, 811, 0.355);
  vase(b, x - 0.348, 2.757, -2.75, 0.118, 0.181, clay);
  spillPlant(b, x - 0.348, 2.932, -2.685, 0.187, 270);
  for (let i = 0; i < 7; i++) {
    const px = x - 0.49 + i * 0.162;
    metal.rod([px, 2.11, -2.634], [px, 2.031, -2.634], 0.008, bronze);
    kit.lit.lump(px, 2.027, -2.634, 0.024, 0.026, 0.024, '#fff7b1', 0, 1);
    glow(px, 2.018, -2.608, 0.48, '#ffb73b', 0.79);
  }
  bulb(x, 1.98, -2.349, '#ffc075', 1.83, 2.95);
}
function workDesk(kit) {
  const { root, material, shadow, glow, bulb } = kit;
  const desk = groupAt(root, 3.319, 0, -0.116, -Math.PI / 2),
    b = solids(),
    lit = solids();
  shadow(3.296, 0.008, -0.25, 1.619, 3.94, 0.671);
  slab(b, 0, 0.817, 0, 2.479, 0.084, 0.813, 0.073, cherry);
  slab(b, 0, 0.762, 0, 2.437, 0.032, 0.777, 0.062, timber);
  for (const s of [-1, 1]) {
    cabinet(b, s * 0.889, 0.13, 0, 0.497, 0.611, 0.686, 1);
    for (let i = 0; i < 3; i++) {
      const y = 0.229 + i * 0.202;
      b.box(s * 0.889, y, 0.414, 0.429, 0.173, 0.027, cherry);
      b.box(s * 0.889, y, 0.448, 0.153, 0.022, 0.053, brass);
    }
  }
  // Papers, keyboard, gooseneck lamp, a mug of pencils and a tiny desktop terminal.
  for (let j = 0; j < 5; j++)
    b.box(0.357, 0.869 + j * 0.006, 0.137, 0.261, 0.005, 0.361, j % 2 ? '#f0d7b4' : buff, [0, j * 0.066, 0]);
  b.box(-0.188, 0.879, 0.224, 0.563, 0.032, 0.161, dark);
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 4; j++)
      b.box(-0.437 + i * 0.04, 0.898, 0.168 + j * 0.036, 0.036, 0.012, 0.031, i === 12 ? clay : '#d9cbb2');
  b.box(-0.174, 0.918, -0.13, 0.478, 0.112, 0.363, timber);
  b.box(-0.174, 1.138, -0.13, 0.598, 0.426, 0.357, '#d7c89e');
  b.box(-0.174, 1.149, 0.049, 0.529, 0.34, 0.029, '#3b3a36');
  const terminal = paintSurface(512, 288, (g, w, h) => {
    g.fillStyle = '#0a262a';
    g.fillRect(0, 0, w, h);
    g.font = 'bold 24px monospace';
    g.fillStyle = '#cceea8';
    g.fillText('~ / projects', 32, 44);
    const rand = seeded(181);
    for (let j = 0; j < 9; j++) {
      const indent = j % 4;
      for (let i = 0; i < 2 + Math.floor(rand() * 4); i++) {
        g.fillStyle = ['#a8b98b', '#46d4a0', '#fff39b', '#ff9761'][i % 4];
        g.fillRect(37 + indent * 18 + i * 68, 70 + j * 20, 24 + rand() * 39, 8);
      }
    }
    g.fillStyle = '#d5fe9b';
    g.fillRect(27, 245, 17, 19);
  });
  panel(desk, terminal, -0.174, 1.154, 0.068, 0.472, 0.282, 0, false);
  b.cylinder(-0.957, 0.878, -0.081, 0.135, 0.153, 0.047, bronze, 20);
  line(
    b,
    [
      [-0.951, 0.878, -0.089],
      [-1.056, 1.308, -0.144],
      [-0.936, 1.631, -0.088],
      [-0.746, 1.594, -0.021]
    ],
    0.019,
    brass
  );
  lathe(
    b,
    -0.746,
    1.424,
    -0.021,
    [
      [0.193, 0],
      [0.193, 0.018],
      [0.076, 0.164],
      [0.037, 0.18],
      [0, 0.184]
    ],
    pine,
    24,
    [0, 0, 0.251]
  );
  lit.cylinder(-0.733, 1.431, -0.018, 0.183, 0.181, 0.009, '#fff483', 18);
  glow(3.192, 1.405, -0.855, 1.154, '#ff9328', 0.56);
  bulb(3.28, 1.306, -0.912, '#ffb764', 1.246, 2.24);
  vase(b, 0.649, 0.862, 0.22, 0.069, 0.112, pine);
  for (let i = 0; i < 7; i++)
    b.rod(
      [0.649, 0.913, 0.22],
      [0.644 + 0.016 * (i - 3), 1.121 + 0.03 * Math.sin(i), 0.22 + 0.04 * Math.cos(i)],
      0.008,
      i % 2 ? honey : clay
    );
  vase(b, 0.945, 0.862, -0.142, 0.139, 0.256, clay);
  spillPlant(b, 0.945, 1.094, -0.142, 0.207, 52);
  // A shelf of binders with a trailing pothos above the work in progress.
  b.box(0, 2.453, -0.232, 2.314, 0.064, 0.348, timber);
  for (const x of [-0.968, 0.968]) b.rod([x, 2.24, -0.384], [x, 2.422, -0.126], 0.026, brass);
  volumes(b, -0.721, 2.49, -0.246, 1, 12, 164, 0.402);
  vase(b, 0.835, 2.49, -0.195, 0.132, 0.231, clay);
  spillPlant(b, 0.835, 2.707, -0.161, 0.292, 1916);
  attach(desk, b, material);
  attach(desk, lit, new T.MeshBasicMaterial({ vertexColors: true }), false);
}
function hobbyShelf(kit) {
  const root = groupAt(kit.root, -3.501, 0, -0.036, Math.PI / 2),
    b = solids();
  cabinet(b, 0, 0.14, 0, 2.497, 0.598, 0.487, 4);
  for (const y of [0.812, 1.242, 1.818, 2.345, 2.844]) {
    b.box(0, y, -0.022, 2.511, 0.062, 0.469, cherry);
    b.box(0, y - 0.029, 0.2, 2.52, 0.04, 0.027, timber);
  }
  for (const x of [-1.22, -0.473, 0.457, 1.22]) b.box(x, 1.785, -0.022, 0.052, 2.16, 0.452, timber);
  for (let i = 0; i < 3; i++) {
    const x = [-1.177, -0.414, 0.499][i];
    for (let j = 0; j < 4; j++) {
      const y = [0.846, 1.273, 1.849, 2.378][j];
      if (i === 1 && j === 1) continue;
      if (j === 0 || (i === 0 && j === 1) || (i === 2 && j === 3) || (i === 1 && j === 2))
        volumes(b, x, y, -0.016, i === 1 ? 0.801 : 0.679, 7 + i + j, 127 + i * 79 + j, j ? 0.42 : 0.335);
      else if ((i + j) % 2 === 0) {
        vase(b, x + 0.268, y, -0.039, 0.137, 0.333, pine);
        vase(b, x + 0.556, y, 0.041, 0.082, 0.217, clay);
      } else if (j === 1) {
        vase(b, x + 0.314, y, -0.003, 0.152, 0.211, clay);
        spillPlant(b, x + 0.314, y + 0.18, -0.003, 0.218, 3);
      } else {
        for (let l = 0; l < 4; l++) {
          b.box(x + 0.373, y + 0.033 + l * 0.067, 0.028, 0.489, 0.061, 0.274, l % 2 ? '#b93c32' : pine, [
            0,
            0.09 * l,
            0
          ]);
          b.box(x + 0.379, y + 0.033 + l * 0.067, 0.042, 0.46, 0.045, 0.268, buff, [0, 0.09 * l, 0]);
        }
      }
    }
  }
  kit.shadow(-3.328, 0.018, -0.095, 1.16, 4.14, 0.804);
  attach(root, b, kit.material);
  kit.bulb(-3.174, 1.715, -0.101, '#ffc17c', 0.84, 1.46);
  kit.glow(-3.324, 1.807, -0.086, 0.81, '#ffcc6a', 0.26);
}
function mountainPostcard() {
  return paintSurface(640, 468, (g, w, h) => {
    const rand = seeded(143);
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#2c6277');
    sky.addColorStop(0.71, '#efaa6b');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffde8c';
    g.beginPath();
    g.arc(398, 175, 84, 0, tau);
    g.fill();
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(0, h);
      g.fillStyle = ['#53516b', '#b25233', '#773540', '#235054', '#1b3435'][i];
      for (let x = 0; x < w + 10; x += 12)
        g.lineTo(x, 221 + i * 53 + Math.cos(i + x * 0.009) * 55 + rand() * 12);
      g.lineTo(w, h);
      g.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x = 184 + rand() * 444,
        y = 339 + rand() * 80;
      g.fillStyle = i % 2 ? '#fbce86' : '#fff3c4';
      g.fillRect(x, y - 55, 48, 53);
      g.fillStyle = '#bb4130';
      g.beginPath();
      g.moveTo(x - 3, y - 53);
      g.lineTo(x + 24, y - 74);
      g.lineTo(x + 51, y - 53);
      g.fill();
      g.fillStyle = '#233440';
      g.fillRect(x + 6, y - 41, 9, 16);
      g.fillRect(x + 29, y - 41, 9, 16);
    }
    g.fillStyle = '#352634';
    g.fillRect(132, 137, 16, 334);
    for (let i = 0; i < 7; i++) {
      const px = 143 + Math.cos(i * 17) * 12,
        py = 109 + i * 43;
      g.strokeStyle = '#253b39';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(px, py + 58);
      g.lineTo(72 - i * 19, py + 2);
      g.stroke();
      for (let j = 0; j < 20; j++) {
        g.fillStyle = rand() > 0.42 ? '#103737' : '#17514d';
        const d = (rand() - 0.5) * (127 + i * 38);
        g.beginPath();
        g.ellipse(
          px + d,
          py + Math.abs(d) * 0.15 + rand() * 17,
          rand() * 34 + 22,
          rand() * 18 + 9,
          -0.08,
          0,
          tau
        );
        g.fill();
      }
    }
    g.fillStyle = '#ffe2a6';
    g.font = '46px ISerif,serif';
    g.fillText('Liban', 491, 64);
    g.strokeStyle = '#ffdf98';
    g.lineWidth = 6;
    g.strokeRect(12, 12, 616, 444);
  });
}
function hall(kit) {
  const { root, b, metal, shadow, material } = kit;
  cabinet(b, -2.445, 0.121, 2.218, 1.565, 0.408, 0.639, 2);
  cabinet(b, 2.262, 0.126, 2.275, 1.43, 0.521, 0.528, 3, pine);
  for (const s of [-1, 1]) shadow(s * 2.412, 0, 2.31, 2.718, 1.064, 0.651);
  // A scarf over the bench, pegs and a jacket at the door.
  for (let i = 0; i < 2; i++) {
    const x = -2.949 + i * 0.232;
    b.box(x, 0.57, 2.249, 0.191, 0.031, 0.684, pine);
    b.box(x, 0.368, 1.904, 0.191, 0.444, 0.029, pine);
    for (let j = 0; j < 4; j++) b.box(x, 0.174 + j * 0.09, 1.885, 0.19, 0.021, 0.011, buff);
    for (let j = 0; j < 6; j++) b.cylinder(x - 0.074 + j * 0.03, 0.119, 1.908, 0.007, 0.008, 0.077, buff, 6);
  }
  b.box(-2.428, 2.257, 2.529, 1.951, 0.152, 0.108, timber);
  for (let i = 0; i < 5; i++) {
    metal.rod([-1.693 - i * 0.373, 2.263, 2.51], [-1.693 - i * 0.373, 2.318, 2.289], 0.026, honey);
    metal.lump(-1.693 - i * 0.373, 2.317, 2.289, 0.046, 0.048, 0.045, brass);
  }
  const x = -3.124;
  b.cylinder(x, 1.673, 2.324, 0.171, 0.29, 1.044, '#2a605b', 11);
  for (const s of [-1, 1]) {
    b.rod([x + s * 0.084, 2.087, 2.322], [x + s * 0.297, 1.39, 2.282], 0.14, '#347367', 10, 0.086);
    b.rod([x + s * 0.3, 1.369, 2.282], [x + s * 0.287, 1.441, 2.289], 0.094, buff, 10);
    b.box(x + s * 0.115, 1.991, 2.151, 0.179, 0.221, 0.044, buff, [0, 0, 0.51 * s]);
  }
  b.rod([x, 2.315, 2.326], [x, 2.139, 2.326], 0.021, dark);
  for (let j = 0; j < 4; j++)
    metal.lump(x, 1.376 + j * 0.163, 2.042 + j * 0.021, 0.023, 0.023, 0.02, honey, 0, 1);
  // Two pennants on a cord. No club or sport is claimed by the placeholders.
  for (let i = 0; i < 2; i++) {
    const px = -1.717 - i * 0.478;
    const a = 2.154 - 0.082 * i,
      h = 0.607;
    b.face(
      [
        [px - 0.191, a, 2.409],
        [px + 0.191, a, 2.409],
        [px, a - h, 2.392]
      ],
      i ? pine : clay
    );
    metal.rod([px - 0.208, a, 2.403], [px + 0.208, a, 2.403], 0.02, honey);
    for (const s of [-1, 1])
      line(
        metal,
        [
          [px + 0.192 * s, a, 2.41],
          [px + 0.068 * s, a + 0.13, 2.425],
          [px, a + 0.166, 2.386]
        ],
        0.006,
        brass
      );
    b.box(px, a - 0.211, 2.392, 0.079, 0.079, 0.012, buff, [0, 0, 0.79]);
  }
  const x2 = 2.266;
  b.box(x2, 1.983, 2.548, 1.606, 1.253, 0.123, timber);
  b.box(x2, 1.983, 2.473, 1.548, 1.193, 0.032, honey);
  b.box(x2, 1.983, 2.437, 1.535, 1.168, 0.041, buff);
  panel(root, mountainPostcard(), x2, 1.983, 2.413, 1.376, 1.002, Math.PI);
  vase(b, x2 + 0.363, 0.68, 2.179, 0.122, 0.275, clay);
  flowers(b, x2 + 0.363, 0.954, 2.17, 0.302, 551);
  for (let i = 0; i < 4; i++)
    b.box(1.919, 0.709 + i * 0.075, 2.183, 0.45, 0.071, 0.288, i % 2 ? cherry : '#364c61', [0, i * 0.108, 0]);
  for (const s of [-1, 1]) {
    vase(b, s * 3.293, 0.001, 1.729, 0.252, 0.449, clay);
    spillPlant(b, s * 3.293, 0.543, 1.729, 0.411, s > 0 ? 52 : 17);
  }
  // An old clock over the transom. Actual local time, including on a still camera.
  const clock = groupAt(root, 0, 2.979, 2.477, Math.PI),
    housing = solids();
  housing.rod([0, 0, -0.076], [0, 0, 0.014], 0.231, timber, 32);
  housing.rod([0, 0, 0.018], [0, 0, 0.029], 0.211, honey, 32);
  housing.rod([0, 0, 0.03], [0, 0, 0.035], 0.191, buff, 32);
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    housing.box(0.154 * Math.sin(a), 0.154 * Math.cos(a), 0.04, 0.012, 0.033, 0.015, dark, [0, 0, -a]);
  }
  attach(clock, housing, material);
  const hands = [0.09, 0.139, 0.161].map((r, i) => {
    const pivot = groupAt(clock, 0, 0, 0.053 + i * 0.011),
      hand = solids();
    hand.box(0, r * 0.42, 0, i === 2 ? 0.007 : 0.018, r + 0.016, 0.008, i === 2 ? clay : dark);
    attach(pivot, hand, material, false);
    return pivot;
  });
  return () => {
    const now = new Date(),
      min = now.getMinutes() + now.getSeconds() / 60;
    hands[0].rotation.z = (-tau * (now.getHours() + min / 60)) / 12;
    hands[1].rotation.z = (-tau * min) / 60;
    hands[2].rotation.z = (-tau * now.getSeconds()) / 60;
  };
}

export function roomObjects(kit, redraw, openCatalog) {
  recordShelf(kit);
  workDesk(kit);
  hobbyShelf(kit);
  const time = hall(kit);
  const list = [];
  function item(id, x, y, z, yaw = 0) {
    const entry = inventory.find((it) => it.id === id);
    const model = buildItem(entry, kit.material);
    model.position.set(x, y, z);
    model.rotation.y = yaw;
    kit.root.add(model);
    bind(model, id);
    model.userData.walkTo = roomStop(id);
    model.openCatalog = openCatalog;
    list.push(model);
    return model;
  }
  item('telephone', -2.003, 0.748, -2.194, 0.197);
  item('cup', 2.509, 1.576, -2.407, -0.17);
  item('drafting', 3.689, 1.299, -0.15, -Math.PI / 2);
  item('handheld', -3.483, 1.279, -0.044, Math.PI / 2);
  item('sports', -2.231, 0.564, 2.193, Math.PI + 0.36);
  const deck = item('gramophone', -3.022, 0.901, -2.393, 0.579);
  const music = listening(deck, redraw);
  return {
    items: list,
    visible: music.show,
    animate(t, motion) {
      time();
      deck.advance(t * 1000, motion);
    }
  };
}
