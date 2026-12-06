import * as T from './vendor/three.module.min.js';
import { solids, staticMesh } from './geometry.js';

// The open end of each room faces the court. Its local back wall is z=0.
export const courtRooms = {
  skills: { title: 'Skills', x: -5.58, z: 2.98, yaw: 0.22, signX: -1.6 },
  projects: { title: 'Projects', x: 5.6, z: 2.98, yaw: -0.22, signX: 1.6 }
};
export const isCourtRoom = (key) => Object.hasOwn(courtRooms, key);
const ground = 0.155,
  up = new T.Vector3(0, 1, 0),
  signZ = 11.74;

function toCourt(room, x, y, z) {
  const local = new T.Vector3(x, y, z).applyAxisAngle(up, room.yaw);
  return local.add(new T.Vector3(room.x, ground, room.z));
}
export function courtRoomPose(key, t, aspect) {
  const room = courtRooms[key];
  const eye = toCourt(room, 0, 1.59, T.MathUtils.lerp(7.25, 2.12, t));
  const at = toCourt(room, 0, 1.59, 0);
  const fov = Math.max(54, T.MathUtils.radToDeg(2 * Math.atan(0.4 / aspect)));
  return { eye, at, fov, offsetX: 0, offsetY: 0 };
}
export const courtMarks = {};
for (const [id, room] of Object.entries(courtRooms)) {
  const opening = toCourt(room, 0, 1.38, 2.68),
    leaf = toCourt(room, 0, 1.32, 0.22);
  courtMarks[id] = { ...opening, width: 3.42, height: 2.7, depth: 0.12, yaw: room.yaw };
  courtMarks[id + '-sign'] = { x: room.signX, y: 1.02, z: signZ, width: 1.26, height: 0.42, depth: 0.09 };
  courtMarks[id + '-door'] = { ...leaf, room: id, width: 1.31, height: 2.45, depth: 0.15, yaw: room.yaw };
}

function paintedPanel(parent, x, y, z, width, height, paint, yaw = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = Math.round((canvas.width * height) / width);
  paint(canvas.getContext('2d'), canvas.width, canvas.height);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const panel = new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({ map: texture, toneMapped: false })
  );
  panel.position.set(x, y, z);
  panel.rotation.y = yaw;
  parent.add(panel);
  return panel;
}
function lettering(title, face, background, ink, direction = 0) {
  return (ctx, w, h) => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = ctx.fillStyle = ink;
    ctx.lineWidth = h * 0.021;
    ctx.strokeRect(h * 0.09, h * 0.09, w - h * 0.18, h * 0.82);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = face + ' ' + Math.floor(h * 0.65) + 'px Georgia, serif';
    ctx.fillText(title, w * 0.5 - direction * h * 0.2, h * 0.55, w - h * (direction ? 1.12 : 0.52));
    if (direction) {
      ctx.translate(direction > 0 ? w - h * 0.4 : h * 0.4, h * 0.5);
      ctx.scale(direction, 1);
      ctx.beginPath();
      ctx.moveTo(-h * 0.17, 0);
      ctx.lineTo(h * 0.13, 0);
      ctx.lineTo(0, -h * 0.13);
      ctx.moveTo(h * 0.13, 0);
      ctx.lineTo(0, h * 0.13);
      ctx.lineWidth = h * 0.035;
      ctx.stroke();
    }
  };
}

// A wedge is cut in section and extruded through the depth of the vault.
function archStone(s, a, b, depth, z, color) {
  const point = (r, angle, d) => [r * Math.cos(angle), 1.75 + r * Math.sin(angle) * 0.68, d];
  const lo = z - depth / 2,
    hi = z + depth / 2;
  const v = [
    point(1.63, a, lo),
    point(1.63, b, lo),
    point(1.9, b, lo),
    point(1.9, a, lo),
    point(1.63, a, hi),
    point(1.63, b, hi),
    point(1.9, b, hi),
    point(1.9, a, hi)
  ];
  for (const [i, j, k, l] of [
    [0, 1, 2, 3],
    [4, 7, 6, 5],
    [0, 4, 5, 1],
    [3, 2, 6, 7],
    [0, 3, 7, 4],
    [1, 5, 6, 2]
  ])
    s.face([v[i], v[j], v[k], v[i], v[k], v[l]], color);
}
function workshop(group, s) {
  const chalk = ['#c9b797', '#b9ac92', '#d1c3a9', '#c8b699'];
  s.box(0, 1.39, -0.07, 3.8, 2.78, 0.22, '#bbad93');
  for (const side of [-1, 1]) {
    s.box(side * 1.76, 0.86, 1.38, 0.29, 1.72, 2.95, '#b7a88e');
    s.box(side * 1.74, 1.72, 1.38, 0.44, 0.15, 3.06, '#d7c8aa');
    for (let i = 0; i < 5; i++)
      s.box(side * 1.75, 0.18 + i * 0.34, 2.78, 0.45, 0.325, 0.31, chalk[(i + 2) % 4]);
  }
  for (let i = 0; i < 15; i++) {
    const a = (i * Math.PI) / 15,
      b = ((i + 1) * Math.PI) / 15;
    archStone(s, a, b, 2.81, 1.28, '#b6a486');
    archStone(s, a + 0.005, b - 0.005, 0.24, 2.79, chalk[i % 4]);
  }
  // Blue-panelled joiner's door, brass compass and an enamel nameplate.
  s.box(0, 1.22, 0.11, 1.55, 2.44, 0.18, '#615746');
  for (let i = 0; i < 8; i++)
    s.box((i - 3.5) * 0.165, 1.17, 0.23, 0.157, 2.27, 0.09, i % 3 === 0 ? '#377a81' : '#326974');
  for (const y of [0.24, 0.91, 1.98]) s.box(0, y, 0.294, 1.35, 0.105, 0.05, '#45808a');
  const brass = '#d7ad60';
  s.rod([0, 1.85, 0.33], [-0.27, 1.16, 0.33], 0.033, brass);
  s.rod([0, 1.85, 0.33], [0.27, 1.16, 0.33], 0.033, brass);
  for (let i = 0; i < 8; i++) {
    const a = -0.48 + i * 0.12,
      b = a + 0.12;
    s.rod(
      [0.52 * Math.sin(a), 1.85 - 0.52 * Math.cos(a), 0.345],
      [0.52 * Math.sin(b), 1.85 - 0.52 * Math.cos(b), 0.345],
      0.014,
      brass
    );
  }
  s.rod([-0.27, 1.16, 0.33], [-0.3, 1.07, 0.33], 0.016, '#59564a', 6, 0.003);
  s.rod([0.22, 1.29, 0.35], [0.31, 1.06, 0.35], 0.031, '#b78045', 6, 0.004);
  s.lump(0, 1.85, 0.35, 0.072, 0.072, 0.044, brass, 0, 1);
  s.box(0.5, 1.04, 0.34, 0.19, 0.04, 0.09, brass);
  paintedPanel(group, 0, 2.4, 0.23, 1.14, 0.28, lettering('Skills', 'italic', '#304d53', '#f7e1a8'));
  // An actual low workbench: end vise, peg rail, a try square and a mallet.
  s.box(-1.16, 0.77, 1.28, 0.68, 0.13, 1.93, '#ad8053');
  for (const z of [0.47, 2.03]) for (const x of [-1.4, -0.92]) s.box(x, 0.37, z, 0.09, 0.75, 0.11, '#674c39');
  s.box(-0.91, 0.73, 1.94, 0.26, 0.23, 0.24, '#315767');
  s.rod([-0.83, 0.72, 1.94], [-0.66, 0.72, 1.94], 0.033, '#bdad85');
  s.rod([-0.67, 0.62, 1.94], [-0.67, 0.82, 1.94], 0.018, '#d6b88c');
  s.box(-1.1, 1.48, 0.13, 0.8, 1.02, 0.08, '#725b46');
  for (const x of [-1.36, -1.15, -0.94]) {
    s.rod([x, 1.22, 0.21], [x, 1.67, 0.21], 0.018, '#d5bb87');
    s.box(x, 1.64, 0.21, 0.057, 0.14, 0.08, '#ba8260');
  }
  s.box(1.13, 1.53, 0.14, 0.57, 0.07, 0.07, brass);
  s.box(0.88, 1.31, 0.14, 0.08, 0.51, 0.07, brass);
  s.rod([1.32, 0.19, 0.29], [1.13, 0.97, 0.22], 0.033, '#915931');
  s.box(1.13, 0.99, 0.23, 0.3, 0.13, 0.14, '#bb9b69');
  s.box(-1.13, 0.63, 1.35, 0.67, 0.15, 1.42, '#816243');
  s.box(-0.766, 0.65, 1.37, 0.04, 0.034, 0.23, '#bc9c66');
  for (let i = 0; i < 5; i++) {
    const x = -1.24 + i * 0.06,
      z = 1.1 + 0.19 * Math.sin(i * 2);
    s.rod([x, 0.85, z], [x + 0.037, 0.86, z + 0.08], 0.009, '#d7ad75', 5);
  }
  for (const side of [-1, 1]) {
    s.box(side * 1.52, 0.26, 1.39, 0.19, 0.44, 2.77, '#8e998a');
    for (let i = 0; i < 8; i++)
      s.box(side * 1.42, 0.45, 0.17 + i * 0.34, 0.027, 0.097, 0.325, i % 2 ? '#999e83' : '#548080');
  }
  for (let i = 0; i < 8; i++)
    s.box(-1.45 + i * 0.41, 0.025, 2.76, 0.38, 0.04, 0.24, i % 2 ? '#4e7e80' : '#d5bd8a');
}

function proof(kind) {
  return (ctx, w, h) => {
    ctx.scale(w / 180, h / 242);
    ctx.fillStyle = '#eee0bf';
    ctx.fillRect(0, 0, 180, 242);
    ctx.save();
    ctx.translate(14, 15);
    ctx.beginPath();
    ctx.rect(0, 0, 152, 188);
    ctx.clip();
    ctx.fillStyle = ['#354445', '#a85543', '#283d63'][kind];
    ctx.fillRect(0, 0, 152, 188);
    if (kind === 0) {
      ctx.fillStyle = '#b9c353';
      ctx.beginPath();
      ctx.ellipse(76, 92, 47, 63, 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e65d42';
      ctx.beginPath();
      ctx.ellipse(98, 52, 15, 9, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 1) {
      for (let j = 0; j < 12; j++) {
        ctx.beginPath();
        ctx.strokeStyle = j % 3 ? '#edca9e' : '#542e36';
        ctx.lineWidth = 2.7;
        for (let x = 0; x <= 152; x += 2) {
          const y = 53 + j * 7 + Math.sin(x * 0.058 + j * 0.24) * 21;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
    } else {
      const pattern = ['00111100', '01111110', '11011011', '11111111', '01100110', '00111100'];
      ctx.fillStyle = '#e4c867';
      pattern.forEach((row, j) =>
        [...row].forEach((v, i) => {
          if (v === '1') ctx.fillRect(15 + i * 16, 46 + j * 17, 10, 10);
        })
      );
    }
    ctx.restore();
    ctx.fillStyle = '#432e2b';
    ctx.font = 'italic 19px Georgia';
    ctx.fillText(['Olivio', 'Jammin', 'The robot'][kind], 14, 228);
  };
}
function printRoom(group, s) {
  const cedar = '#70463e',
    ink = '#354947',
    steel = '#4b5352';
  s.box(0, 1.53, -0.06, 3.7, 3.06, 0.21, '#ad8b75');
  for (const side of [-1, 1]) {
    s.box(side * 1.76, 0.61, 1.29, 0.19, 1.22, 2.86, ink);
    for (const z of [0.01, 1.29, 2.65]) s.box(side * 1.76, 1.54, z, 0.14, 3.08, 0.14, cedar);
    s.box(side * 1.76, 2.69, 1.3, 0.12, 0.1, 2.82, cedar);
  }
  // North-light roof in two bays, with high glazing under each tilted sheet.
  for (const z of [0.63, 2.02]) {
    s.box(0, 3.04, z, 3.91, 0.12, 1.49, steel, [0.24, 0, 0]);
    s.box(0, 3.05, z - 0.66, 3.65, 0.32, 0.045, '#95aeb0');
    for (let j = -2; j <= 2; j++) s.box(j * 0.74, 3.05, z - 0.69, 0.045, 0.36, 0.065, steel);
  }
  s.box(0, 2.85, 2.68, 3.89, 0.38, 0.17, cedar);
  paintedPanel(group, 0, 2.85, 2.78, 1.66, 0.32, lettering('Projects', 'bold', '#75473d', '#ffe3ad'));
  s.box(0, 1.23, 0.13, 1.58, 2.46, 0.17, '#483c35');
  for (const side of [-1, 1]) {
    s.box(side * 0.35, 1.18, 0.24, 0.68, 2.31, 0.08, '#547065');
    s.box(side * 0.35, 1.6, 0.3, 0.54, 0.79, 0.035, '#bfa07a');
    for (const dx of [-0.24, 0, 0.24]) s.box(side * 0.35 + dx, 1.6, 0.33, 0.027, 0.79, 0.035, ink);
    s.box(side * 0.35, 1.62, 0.33, 0.54, 0.03, 0.035, ink);
    s.rod([side * 0.58, 0.22, 0.33], [side * 0.12, 0.97, 0.33], 0.046, '#40584f', 4);
    s.box(side * 0.075, 1.05, 0.34, 0.031, 0.18, 0.07, '#e1bd80');
  }
  for (let j = 0; j < 7; j++) {
    s.box(-1.55 + j * 0.51, 0.17, 0.08, 0.48, 0.29, 0.12, j % 2 ? '#947967' : '#a98b71');
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++)
      s.box(side * 1.65, 0.58, 0.13 + i * 0.29, 0.065, 1.12, 0.265, i % 3 ? '#3f5650' : '#486058');
    s.box(side * 1.65, 1.2, 1.33, 0.16, 0.08, 2.9, '#806955');
  }
  s.box(0, 2.47, 0.26, 1.83, 0.061, 0.1, '#4d4a43');
  // Individual sheets hang from binder clips. The worktable holds a brayer.
  for (const [i, x, y, z, yaw] of [
    [0, -1.12, 1.71, 0.31, 0],
    [1, 1.18, 1.77, 0.31, 0],
    [2, 1.63, 1.73, 1.31, -Math.PI / 2]
  ]) {
    paintedPanel(group, x, y, z, 0.75, 1.01, proof(i), yaw);
    s.box(x, y + 0.51, z, 0.13, 0.093, 0.055, '#494c45', [0, yaw, 0]);
    s.rod([x, y + 0.55, z], [x, 2.45, z], 0.007, '#d9cdb1');
  }
  s.box(-1.23, 0.72, 1.32, 0.72, 0.1, 1.95, '#ae805e');
  for (const x of [-1.48, -1.0]) for (const z of [0.52, 2.13]) s.box(x, 0.33, z, 0.072, 0.67, 0.085, ink);
  for (let i = 0; i < 4; i++)
    s.box(-1.23, 0.785 + i * 0.012, 1.37, 0.49, 0.01, 0.68, '#ebd7b3', [0, 0.015 * i, 0]);
  s.rod([-1.45, 0.85, 1.87], [-1.11, 0.85, 1.87], 0.067, '#3b4142');
  s.box(-1.2, 0.41, 1.33, 0.65, 0.065, 1.68, '#705a49');
  for (let j = 0; j < 4; j++)
    s.box(-1.15, 0.47 + 0.036 * j, 1.1, 0.48, 0.026, 0.64, '#c6af8a', [0, 0.02 * j, 0]);
  s.rod([-1.28, 0.86, 1.89], [-1.28, 0.82, 2.12], 0.027, cedar);
}
export function buildCourtRooms(setting, material) {
  for (const [key, room] of Object.entries(courtRooms)) {
    const group = new T.Group(),
      s = solids();
    group.position.set(room.x, ground, room.z);
    group.rotation.y = room.yaw;
    s.box(0, -0.015, 1.37, 3.88, 0.075, 3.15, '#af9c80');
    for (let iz = 0; iz < 5; iz++)
      for (let ix = 0; ix < 6; ix++) {
        const tile = (ix + iz) % 3;
        s.box(
          (ix - 2.5) * 0.605,
          0.021,
          iz * 0.565 + 0.16,
          0.598,
          0.018,
          0.557,
          (key === 'skills' ? ['#ac9c83', '#b2a288', '#b6a58c'] : ['#9b795f', '#a07f64', '#a28368'])[tile]
        );
      }
    if (key === 'skills') workshop(group, s);
    else printRoom(group, s);
    const lampZ = 1.5;
    s.rod([0, 2.92, lampZ], [0, 2.6, lampZ], 0.012, '#423f39');
    s.cylinder(0, 2.56, lampZ, 0.065, 0.24, 0.14, key === 'skills' ? '#6e7466' : '#986247', 16);
    const bulb = new T.Mesh(new T.SphereGeometry(0.072, 12, 8), new T.MeshBasicMaterial({ color: '#fff1bc' }));
    bulb.position.set(0, 2.48, lampZ);
    const light = new T.PointLight(key === 'skills' ? '#ffe9bd' : '#ffd4af', 11, 5, 2);
    light.position.set(0.03, 2.38, lampZ);
    const mesh = staticMesh(s, material);
    mesh.castShadow = true;
    group.add(mesh, bulb, light);
    setting.add(group);

    const sign = new T.Group(),
      stake = solids(),
      dir = Math.sign(room.signX);
    sign.position.set(room.signX, ground, signZ);
    stake.box(0, 0.47, -0.075, 0.075, 0.94, 0.085, '#695843');
    stake.box(0, 0.86, 0, 1.22, 0.35, 0.065, '#634e3e');
    paintedPanel(
      sign,
      0,
      0.86,
      0.036,
      1.19,
      0.33,
      lettering(room.title, 'bold', key === 'skills' ? '#365d64' : '#784b40', '#ffe4ae', dir)
    );
    sign.add(staticMesh(stake, material));
    setting.add(sign);
  }
}
