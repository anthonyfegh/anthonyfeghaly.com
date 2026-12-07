import * as T from './vendor/three.module.min.js';
import { solids, staticMesh } from './geometry.js';
import { whiteboard, nightGlass, floorFinish, instrument, nameplate, walnutGrain, panel } from './room-surfaces.js';

export const houseRooms = { projects: { title: 'Projects' }, skills: { title: 'Skills' } };
export const isHouseRoom = (key) => Object.hasOwn(houseRooms, key);

const hallWidth = 10.8,
  depth = 17.4,
  height = 4.25;
function rail(points) {
  return new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 1.66, z)));
}
// Angles are sight lines independent of travel. Both depend only on scroll
// distance, so backing up passes the same object from the same point of view.
const walks = {
  projects: {
    path: rail([
      [-1.4, 16.3],
      [-2.65, 14.05],
      [-3.13, 11.5],
      [-3.26, 8.7],
      [-3.27, 5.55],
      [-2.75, 3.8],
      [-1.16, 3.22],
      [0.94, 2.95]
    ]),
    glances: [
      [0, 8, -3],
      [0.22, 19, -4],
      [0.47, -34, 1],
      [0.58, -24, 0],
      [0.77, 25, -2],
      [1, 14, 5]
    ]
  },
  skills: {
    path: rail([
      [1.7, 16.2],
      [1.55, 13.7],
      [0.9, 11.7],
      [0.6, 9.3],
      [1.1, 7.2],
      [1.45, 5.35],
      [0.75, 3.75],
      [-0.65, 2.7]
    ]),
    glances: [
      [0, -17, -3],
      [0.21, -35, -2],
      [0.31, -34, -3],
      [0.47, 20, -1],
      [0.59, 35, -1],
      [0.7, 32, -1],
      [0.87, -9, 0],
      [1, -10, 1]
    ]
  }
};
export function houseRoomPose(room, t, aspect) {
  const { path, glances } = walks[room];
  const eye = path.getPointAt(t);
  let i = 1;
  while (i < glances.length - 1 && t > glances[i][0]) i++;
  const [a, yawA, pitchA] = glances[i - 1],
    [b, yawB, pitchB] = glances[i];
  const blend = T.MathUtils.smoothstep(t, a, b);
  const yaw = T.MathUtils.degToRad(T.MathUtils.lerp(yawA, yawB, blend));
  const pitch = T.MathUtils.degToRad(T.MathUtils.lerp(pitchA, pitchB, blend));
  const at = eye.clone().add(new T.Vector3(Math.sin(yaw), Math.tan(pitch), -Math.cos(yaw)));
  const fov = T.MathUtils.lerp(78, 61, T.MathUtils.smoothstep(aspect, 0.45, 1.5));
  return { eye, at, fov, offsetX: 0, offsetY: 0 };
}
export const roomDoors = {
  'projects-door': { room: 'projects', x: 1.75, y: 1.39, z: 0.14, width: 1.95, height: 2.78, depth: 0.13 },
  'skills-door': { room: 'skills', x: -1.2, y: 1.68, z: 0.14, width: 4.6, height: 3.36, depth: 0.13 }
};

const iron = '#323b41',
  steel = '#9eaaa9',
  honey = '#d8a966',
  walnut = '#865537';
function light(scene, x, y, z, colour, intensity, reach) {
  const lamp = new T.PointLight(colour, intensity, reach);
  lamp.position.set(x, y, z);
  scene.add(lamp);
}
// Local x is across the face of the wall and positive z is out of it.
function mount(s, scene, x, y, z, yaw = 0) {
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw);
  const point = (u, v, d) => [x + u * cos + d * sin, y + v, z - u * sin + d * cos];
  return {
    box(u, v, d, w, h, thick, colour) {
      s.box(...point(u, v, d), w, h, thick, colour, [0, yaw, 0]);
    },
    rod(a, b, r, colour) {
      s.rod(point(...a), point(...b), r, colour);
    },
    image(map, u, v, d, w, h, lit = true) {
      return panel(scene, map, ...point(u, v, d), w, h, yaw, lit);
    }
  };
}
function shell(s, scene, garage) {
  const wall = garage ? '#aab5b7' : '#d7cdb5',
    half = hallWidth / 2;
  s.box(0, height + 0.06, depth / 2, hallWidth + 0.28, 0.12, depth + 0.26, garage ? '#586b74' : '#6d6055');
  for (const z of [-0.08, depth + 0.08]) s.box(0, height / 2, z, hallWidth + 0.28, height, 0.16, wall);
  const floor = panel(scene, floorFinish(garage), 0, 0, depth / 2, hallWidth, depth, 0);
  floor.rotation.x = -Math.PI / 2;
  const glass = nightGlass();
  for (const side of [-1, 1]) {
    s.box(side * (half + 0.08), height / 2, depth / 2, 0.16, height, depth, wall);
    s.box(side * (half - 0.02), 0.085, depth / 2, 0.05, 0.17, depth, garage ? iron : '#67584b');
    const win = mount(s, scene, side * (half - 0.03), 3.12, depth / 2, (-side * Math.PI) / 2);
    win.image(glass, 0, 0.04, 0.03, 15.95, 0.84, false);
    for (const y of [-0.41, 0.48]) win.box(0, y, 0.045, 16.08, 0.075, 0.1, iron);
    for (let i = 0; i < 13; i++) win.box((i - 6) * 1.32, 0.04, 0.065, 0.044, 0.85, 0.075, iron);
  }
  scene.add(new T.HemisphereLight(garage ? '#e4f0fe' : '#fff4e3', garage ? '#96a4a8' : '#aca08d', 0.87));
  // Directional fill catches the profiles of the chairs, the tools and the roof steel.
  const key = new T.DirectionalLight(garage ? '#d7ebf3' : '#ffead2', 1.35);
  key.target.position.set(0, 0, 8.5);
  key.position.set(-5.3, 11.5, 15);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 11, bottom: -11, near: 0.5, far: 36 });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.018;
  key.shadow.bias = -0.0002;
  floor.receiveShadow = true;
  scene.add(key, key.target);
}
function board(s, scene, kind, x, z, width, yaw) {
  const board = mount(s, scene, x + Math.sin(yaw) * 0.11, 1.84, z + Math.cos(yaw) * 0.11, yaw),
    h = (width * 270) / 700;
  board.box(0, 0, 0.023, width + 0.095, h + 0.09, 0.08, '#526367');
  board.image(whiteboard(kind), 0, 0, 0.067, width, h, false);
  board.box(0, -h / 2 - 0.055, 0.088, width + 0.07, 0.04, 0.17, steel);
  for (const [i, colour] of ['#293e66', '#a64938', '#44816b'].entries()) {
    const u = width * 0.21 + i * 0.16;
    board.rod([u, -h / 2 - 0.02, 0.13], [u + 0.11, -h / 2 - 0.02, 0.13], 0.017, colour);
  }
  board.box(-width * 0.31, -h / 2 - 0.008, 0.11, 0.21, 0.067, 0.095, '#454e54');
}
function roundedShape(w, d, r) {
  const shape = new T.Shape(),
    a = w / 2,
    b = d / 2;
  shape.moveTo(-a + r, -b);
  shape.lineTo(a - r, -b);
  shape.quadraticCurveTo(a, -b, a, -b + r);
  shape.lineTo(a, b - r);
  shape.quadraticCurveTo(a, b, a - r, b);
  shape.lineTo(-a + r, b);
  shape.quadraticCurveTo(-a, b, -a, b - r);
  shape.lineTo(-a, -b + r);
  shape.quadraticCurveTo(-a, -b, -a + r, -b);
  return shape;
}
function roundedTop(s, x, y, z, w, d, r, thick, col) {
  const geo = new T.ExtrudeGeometry(roundedShape(w, d, r), { depth: thick, bevelEnabled: false, curveSegments: 8 });
  s.place(geo, col, x, y, z, [-Math.PI / 2, 0, 0]);
}
function meetingChair(s, side, z) {
  const x = side * 1.72,
    fabric = '#47817e';
  s.cylinder(x, 0.27, z, 0.045, 0.055, 0.39, iron, 10);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5,
      ex = x + 0.29 * Math.cos(a),
      ez = z + 0.29 * Math.sin(a);
    s.rod([x, 0.17, z], [ex, 0.08, ez], 0.025, steel);
    s.lump(ex, 0.055, ez, 0.047, 0.05, 0.04, iron);
  }
  roundedTop(s, x, 0.45, z, 0.54, 0.56, 0.11, 0.086, fabric);
  s.box(x + side * 0.263, 0.7, z, 0.085, 0.43, 0.53, fabric, [0, 0, -side * 0.12]);
  for (const sign of [-1, 1]) {
    s.rod([x + side * 0.14, 0.49, z + sign * 0.255], [x + side * 0.13, 0.68, z + sign * 0.255], 0.018, steel);
    s.box(x, 0.68, z + sign * 0.255, 0.31, 0.033, 0.036, iron);
  }
}
function pendant(s, x, z) {
  // A pair of narrow, suspended racetrack fixtures follows the long axis of the table.
  const y = 2.95;
  for (const end of [-1, 1]) {
    s.rod([x, height, z + end * 0.88], [x, y + 0.05, z + end * 0.88], 0.009, iron);
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 14,
        b = ((i + 1) * Math.PI) / 14;
      const tip = (t) => [x + 0.34 * Math.cos(t), y, z + end * (0.88 + 0.34 * Math.sin(t))];
      s.rod(tip(a), tip(b), 0.034, '#e1c797');
    }
  }
  for (const side of [-1, 1]) {
    s.box(x + side * 0.34, y, z, 0.067, 0.07, 1.78, '#b59768');
    s.box(x + side * 0.34, y - 0.038, z, 0.055, 0.015, 1.77, '#fff5cf');
  }
}
function conference(shell, s, scene) {
  for (let i = 0; i < 43; i++) shell.box(0, 4.16, 0.22 + i * 0.401, hallWidth, 0.15, 0.075, '#95775f');
  for (const side of [-1, 1]) {
    // Slatted acoustic panels between the writing surfaces.
    for (const z of [1.32, 8.9, 15.85])
      for (let n = 0; n < 8; n++) shell.box(side * 5.31, 1.48, z + (n - 3.5) * 0.11, 0.095, 2.81, 0.06, '#99816a');
  }
  const wood = '#ad7853';
  roundedTop(s, 0, 0.795, 8.8, 2.46, 8.65, 0.48, 0.105, wood);
  roundedTop(s, 0, 0.753, 8.8, 2.37, 8.55, 0.47, 0.045, '#684a37');
  const veneer = new T.ShapeGeometry(roundedShape(2.46, 8.65, 0.48), 12);
  const pos = veneer.attributes.position,
    uv = veneer.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 2.46 + 0.5, pos.getY(i) / 8.65 + 0.5);
  const tabletop = new T.Mesh(veneer, new T.MeshStandardMaterial({ map: walnutGrain(), roughness: 0.71 }));
  tabletop.rotation.x = -Math.PI / 2;
  tabletop.position.set(0, 0.902, 8.8);
  tabletop.receiveShadow = true;
  scene.add(tabletop);
  for (const z of [5.9, 8.8, 11.7]) {
    s.box(0, 0.39, z, 0.28, 0.74, 0.56, iron);
    s.box(0, 0.06, z, 1.46, 0.08, 0.52, iron);
    s.box(0, 0.906, z, 0.2, 0.012, 0.39, '#54483f');
    pendant(s, 0, z);
  }
  for (const side of [-1, 1]) for (const z of [5.9, 7.42, 8.94, 10.46, 11.98]) meetingChair(s, side, z);
  for (const [x, z] of [
    [-0.67, 10.65],
    [0.74, 7.65],
    [-0.57, 5.9]
  ]) {
    s.box(x, 0.912, z, 0.37, 0.025, 0.27, '#f3edda', [0, 0.09, 0]);
    s.box(x, 0.932, z + 0.095, 0.25, 0.012, 0.016, '#345263', [0, -0.12, 0]);
    s.cylinder(x + 0.33, 0.973, z + 0.18, 0.043, 0.039, 0.14, '#547373', 14);
  }
  // An open laptop at the far end of the table; its screen faces arriving visitors.
  s.box(0.37, 0.921, 5.48, 0.46, 0.023, 0.32, '#737b79');
  s.box(0.37, 1.062, 5.33, 0.46, 0.3, 0.023, iron, [-0.17, 0, 0]);
  board(s, scene, 'olivio', -5.36, 6.1, 4.62, Math.PI / 2);
  board(s, scene, 'jammin', -5.36, 11.45, 4.18, Math.PI / 2);
  board(s, scene, 'forge', 5.36, 5.6, 4.58, -Math.PI / 2);
  board(s, scene, 'council', 5.36, 11.5, 4.35, -Math.PI / 2);
  board(s, scene, 'smartpot', -2.48, 0.025, 4.42, 0);
  roomDoor(scene, 'projects-door', 0, projectDoor);
  light(scene, -2.8, 2.95, 6.7, '#ffdea8', 19, 8);
  light(scene, 1.3, 3.1, 10.9, '#ffdaab', 30, 11);
  light(scene, 0.2, 3.25, 2.0, '#ffebc6', 19, 8);
}

function roomDoor(scene, id, z, build) {
  const door = new T.Group(), parts = solids();
  const mark = roomDoors[id];
  door.userData.palaceItem = id;
  door.userData.reachMark = mark;
  build(mount(parts, door, mark.x, 0, z));
  const mesh = staticMesh(parts, new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: T.DoubleSide }));
  mesh.castShadow = true;
  door.add(mesh);
  scene.add(door);
}
function projectDoor(entry) {
  entry.box(0, 1.4, 0.035, 2.07, 2.8, 0.08, '#584838');
  for (const side of [-1, 1]) {
    entry.box(side * 0.485, 1.38, 0.094, 0.938, 2.72, 0.075, walnut);
    entry.box(side * 0.485, 1.71, 0.14, 0.67, 1.46, 0.028, '#76908d');
    for (let i = 0; i < 13; i++) entry.box(side * 0.485 + (i - 6) * 0.05, 1.71, 0.158, 0.012, 1.45, 0.014, '#93a9a0');
    entry.box(side * 0.13, 1.09, 0.197, 0.025, 0.28, 0.08, honey);
  }
  entry.image(nameplate('Projects', '#3c514c', '#eedcb9'), 0, 3.05, 0.05, 1.34, 0.28);
}

function rollerDoor(shutter) {
  shutter.box(0, 1.68, 0, 4.8, 3.45, 0.08, iron);
  for (let i = 0; i < 15; i++) {
    const y = 0.12 + i * 0.215;
    shutter.box(0, y, 0.07, 4.52, 0.207, 0.075, i < 3 ? '#71878c' : '#a6b1b1');
    shutter.box(0, y - 0.087, 0.117, 4.52, 0.014, 0.026, '#63777c');
  }
  for (const x of [-1.6, -0.54, 0.54, 1.6]) {
    shutter.box(x, 2.51, 0.13, 0.86, 0.265, 0.045, iron);
    shutter.box(x, 2.51, 0.16, 0.78, 0.192, 0.025, '#617d8a');
  }
  shutter.image(nameplate('SKILLS', '#425b62', '#f5e8bc'), 0, 1.62, 0.126, 1.65, 0.346);
  for (const side of [-1, 1]) {
    shutter.box(side * 2.39, 1.73, 0.14, 0.14, 3.51, 0.23, iron);
    shutter.box(side * 2.39, 3.48, 1.57, 0.09, 0.12, 3, steel);
    shutter.box(side * 2.39, 0.42, 0.29, 0.26, 0.83, 0.26, '#d7a232');
  }
  shutter.box(0, 3.45, 0.13, 4.9, 0.26, 0.32, '#4d6068');
}
function toolChest(s, x, z) {
  const red = '#be5035';
  for (const dx of [-0.57, 0.57]) for (const dz of [-0.27, 0.27]) s.lump(x + dx, 0.11, z + dz, 0.088, 0.1, 0.08, iron);
  s.box(x, 0.59, z, 1.48, 0.8, 0.76, red);
  s.box(x, 0.997, z, 1.55, 0.075, 0.8, '#3f5055');
  for (let j = 0; j < 5; j++) {
    s.box(x, 0.29 + j * 0.135, z + 0.39, 1.36, 0.117, 0.034, j % 2 ? '#ca593d' : '#bb4836');
    s.box(x, 0.335 + j * 0.135, z + 0.418, 1.22, 0.026, 0.031, steel);
  }
}
function serviceLift(s, scene) {
  const x = -2.18,
    z = 9.0;
  s.box(x, 0.12, z, 2.64, 0.21, 4.28, '#465860');
  for (const side of [-1, 1]) {
    const xx = x + side * 0.99;
    s.rod([xx, 0.2, z - 1.6], [xx, 0.7, z + 1.6], 0.068, '#de9d38');
    s.rod([xx, 0.2, z + 1.6], [xx, 0.7, z - 1.6], 0.068, '#c5842d');
  }
  s.box(x, 0.75, z, 2.67, 0.16, 4.38, '#4b6269');
  for (const side of [-1, 1]) s.box(x + side * 1.27, 0.84, z, 0.073, 0.018, 4.33, '#f0b345');
  // The one-eyed Pi prototype sits in a wheeled cradle on the lift.
  for (const dx of [-0.49, 0.49])
    for (const dz of [-0.36, 0.36]) {
      s.rod([x + dx - 0.09, 1.01, z + dz], [x + dx + 0.09, 1.01, z + dz], 0.175, '#25323a', 18);
      s.rod([x + dx - 0.11, 1.01, z + dz], [x + dx + 0.11, 1.01, z + dz], 0.092, '#829094', 16);
    }
  roundedTop(s, x, 1.11, z, 1.25, 1.09, 0.14, 0.22, '#cd8d33');
  for (const dx of [-0.41, 0.41]) s.box(x + dx, 1.56, z, 0.084, 0.51, 0.19, iron);
  roundedTop(s, x, 1.74, z, 1.38, 0.68, 0.095, 0.68, '#cfad78');
  s.box(x, 2.075, z + 0.35, 1.25, 0.56, 0.045, '#34434a');
  panel(scene, instrument('face'), x, 2.074, z + 0.38, 1.14, 0.48, 0, false);
  for (const dx of [-0.61, 0.61])
    for (const y of [1.84, 2.31]) s.rod([x + dx, y, z + 0.35], [x + dx, y, z + 0.38], 0.021, steel, 8);
  for (let i = 0; i < 8; i++) s.box(x + 0.695, 2.02, z + (i - 3.5) * 0.064, 0.014, 0.21, 0.024, '#61503f');
  s.box(x + 0.32, 1.39, z + 0.14, 0.37, 0.032, 0.34, '#3f735e');
  s.box(x + 0.34, 1.42, z + 0.14, 0.14, 0.035, 0.15, '#343c3d');
  for (const dx of [-0.11, 0.03, 0.16]) s.box(x + dx, 1.36, z + 0.51, 0.09, 0.065, 0.09, steel);
  const cable = [
    [x + 0.3, 1.42, z + 0.23],
    [x + 0.42, 1.49, z + 0.34],
    [x + 0.48, 1.57, z + 0.32],
    [x + 0.49, 1.78, z + 0.21]
  ];
  for (let n = 1; n < cable.length; n++) s.rod(cable[n - 1], cable[n], 0.019, '#b7623f');
  s.rod([x, 2.43, z], [x, 2.57, z], 0.05, iron);
  s.rod([x, 2.58, z - 0.07], [x, 2.58, z + 0.15], 0.098, iron, 16);
  s.rod([x, 2.58, z + 0.15], [x, 2.58, z + 0.165], 0.056, '#8dc7d6', 14);
}
function electronics(s, scene) {
  const bench = mount(s, scene, 5.34, 0, 3.8, -Math.PI / 2);
  bench.box(0, 0.93, 0.58, 4.65, 0.12, 1.15, '#af916f');
  for (const u of [-2.04, -0.05, 2.04]) for (const d of [0.21, 0.92]) bench.box(u, 0.455, d, 0.075, 0.91, 0.08, iron);
  bench.box(0, 1.91, 0.068, 4.59, 1.43, 0.1, '#385860');
  // Punched backboard, screwdrivers, open-end spanners and looped test leads.
  for (let i = 0; i < 35; i++)
    for (let j = 0; j < 9; j++) bench.box((i - 17) * 0.123, 1.39 + j * 0.13, 0.127, 0.018, 0.018, 0.008, '#92a2a3');
  for (let i = 0; i < 7; i++) {
    const u = -1.9 + i * 0.205,
      y = 2.24 - i * 0.03;
    bench.rod([u, y, 0.16], [u, y - 0.34, 0.16], 0.016, steel);
    bench.rod([u, y - 0.34, 0.16], [u, y - 0.48, 0.16], 0.037, i % 2 ? '#d99435' : '#d66e49');
  }
  for (let i = 0; i < 4; i++) {
    const u = -0.18 + i * 0.22,
      y = 2.27 - i * 0.042;
    bench.rod([u, y - 0.36, 0.16], [u, y, 0.16], 0.025, steel);
    for (const sign of [-1, 1]) bench.rod([u, y - 0.02, 0.16], [u + sign * 0.054, y + 0.065, 0.16], 0.021, steel);
  }
  for (let j = 0; j < 2; j++) {
    const u = 1.19 + j * 0.41;
    for (let i = 0; i < 22; i++) {
      const pt = (n) => [
        u + 0.16 * Math.cos((n * 2 * Math.PI) / 22),
        1.92 + 0.25 * Math.sin((n * 2 * Math.PI) / 22),
        0.16
      ];
      bench.rod(pt(i), pt(i + 1), 0.019, j ? '#dbae50' : '#c3664c');
    }
  }
  bench.box(0.86, 1.26, 0.6, 1.06, 0.53, 0.44, '#c4c6b8');
  bench.image(instrument('scope'), 0.7, 1.27, 0.83, 0.6, 0.34, false);
  for (const u of [1.15, 1.33]) for (const y of [1.19, 1.34]) bench.rod([u, y, 0.82], [u, y, 0.86], 0.043, iron);
  bench.box(-0.8, 1.025, 0.7, 0.7, 0.055, 0.38, '#53786a');
  for (let i = 0; i < 7; i++) bench.box(-1.04 + i * 0.073, 1.061, 0.7, 0.026, 0.026, 0.27, '#d7c18c');
  bench.box(0, 2.74, 0.22, 4.69, 0.105, 0.36, iron);
  bench.box(0, 2.675, 0.31, 4.48, 0.023, 0.12, '#fff2c3');
}
function garage(structure, s, scene) {
  for (const side of [-1, 1]) {
    structure.box(side * 5.36, 0.61, 8.7, 0.07, 1.22, depth, '#577780');
    structure.box(side * 5.31, 1.23, 8.7, 0.058, 0.068, depth, '#e1ad4f');
    for (const z of [1.15, 5.85, 10.55, 15.25]) structure.box(side * 5.27, 2.13, z, 0.16, 4.23, 0.18, '#536770');
  }
  for (const z of [1.15, 5.85, 10.55, 15.25]) {
    structure.box(0, 3.75, z, 10.6, 0.083, 0.15, iron);
    structure.box(0, 4.16, z, 10.6, 0.09, 0.16, '#566973');
    for (let i = 0; i < 12; i++) {
      const x = -5.22 + i * 0.87;
      structure.rod([x, i % 2 ? 4.13 : 3.78, z], [x + 0.87, i % 2 ? 3.78 : 4.13, z], 0.033, '#627983');
    }
  }
  for (const x of [-2.75, 2.75])
    for (const z of [4.1, 9.1, 14.1]) {
      structure.box(x, 3.9, z, 0.17, 0.086, 2.35, '#586b71');
      structure.box(x, 3.85, z, 0.13, 0.032, 2.27, '#efffff');
    }
  roomDoor(scene, 'skills-door', .035, rollerDoor);
  serviceLift(s, scene);
  electronics(s, scene);
  const sidewall = mount(s, scene, -5.35, 0, 9.3, Math.PI / 2);
  sidewall.box(0, 1.45, 0.14, 0.85, 1.01, 0.22, '#425762');
  for (let i = 0; i < 3; i++) {
    const hose = new T.TorusGeometry(0.36 - i * 0.046, 0.026, 7, 32);
    s.place(hose, '#be6c42', -5.06, 1.47, 9.3, [0, Math.PI / 2, 0]);
  }
  sidewall.rod([0.3, 1.36, 0.3], [0.38, 0.83, 0.3], 0.027, '#b96b44');
  sidewall.rod([0.38, 0.83, 0.3], [0.46, 0.77, 0.3], 0.035, steel);
  for (const y of [2.28, 2.44]) {
    sidewall.rod([-4.4, y, 0.12], [3.1, y, 0.12], 0.028, steel);
    for (const u of [-3.1, -0.38, 2.45]) sidewall.box(u, y, 0.105, 0.05, 0.106, 0.08, iron);
  }
  toolChest(s, -3.76, 4.15);
  toolChest(s, 3.67, 10.7);
  for (const z of [6.63, 11.36]) {
    s.box(-2.18, 0.012, z, 3.33, 0.017, 0.067, '#dbac4d');
    for (const x of [-3.84, -0.52]) s.box(x, 0.012, z + (z < 8 ? 0.24 : -0.24), 0.07, 0.017, 0.53, '#dbac4d');
  }
  // Spare wheels on a low steel rack at the end of the bay.
  for (const x of [2.91, 3.94]) for (const z of [0.66, 1.37]) s.box(x, 0.46, z, 0.065, 0.89, 0.06, iron);
  for (const z of [0.76, 1.25]) s.box(3.43, 0.26, z, 1.21, 0.07, 0.07, steel);
  for (const x of [3.05, 3.34, 3.63, 3.92]) {
    s.place(new T.TorusGeometry(0.36, 0.105, 10, 24), '#343d43', x, 0.68, 1.0, [0, Math.PI / 2, 0]);
  }
  light(scene, -2.4, 3.36, 9.6, '#ffe4b2', 32, 10);
  light(scene, 3.9, 2.85, 5.4, '#e0f6ff', 18, 8);
  light(scene, -0.9, 3.35, 2.6, '#e1f4ff', 23, 10);
}
export function buildHouseRoom(key) {
  const scene = new T.Scene(),
    structure = solids(),
    furniture = solids(),
    skills = key === 'skills';
  shell(structure, scene, skills);
  if (skills) garage(structure, furniture, scene);
  else conference(structure, furniture, scene);
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: T.DoubleSide });
  const fixtures = staticMesh(furniture, material);
  fixtures.castShadow = true;
  scene.add(staticMesh(structure, material), fixtures);
  return scene;
}
