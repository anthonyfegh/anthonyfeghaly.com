import * as T from './vendor/three.module.min.js';
import { items, buildItem } from './items/index.js';
import { solids, seeded } from './geometry.js';
import { panel } from './room-surfaces.js';
import {
  brass,
  bronze,
  cedar,
  limestone,
  lantern,
  groupAt,
  decoration,
  paintSurface,
  tau,
  attach,
  molding,
  pot
} from './village-kit.js';
import { bind } from './venue.js';
import { mosaic } from './citrus-garden.js';

const walnut = '#713632',
  sea = '#135960',
  light = '#ffce75',
  vellum = '#ffecb4';

function roof(v) {
  const { root, b, lit, glow, pool, point, kit } = v;
  const front = 4.89;
  v.floor(9.68, 6.821, 2.978, ['#ba8770', '#cb906a', '#b9856c', '#c68e73'], 0.73);
  // A timber coffered ceiling and a silhouette of oxidised copper, with
  // a crescent of brass stars at the crown of the central arch.
  b.box(0, 2.27, -0.191, 9.582, 4.546, 0.427, '#a67158');
  b.box(0, 4.621, 2.36, 9.733, 0.194, 5.903, walnut);
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 0.582;
    b.box(x, 4.517, 2.28, 0.573, 0.052, 5.87, i % 2 ? cedar : '#ab5b36');
  }
  for (const z of [-0.371, 1.431, 3.127, 4.902]) b.box(0, 4.409, z, 9.72, 0.181, 0.22, bronze);
  for (const s of [-1, 1]) {
    b.box(s * 2.502, 5.051, 2.284, 5.101, 0.15, 6.32, sea, [0, 0, -s * 0.148]);
    for (let i = 0; i < 17; i++) {
      const xx = s * (0.035 + i * 0.306);
      b.box(xx, 5.493 - 0.15 * Math.abs(xx), 2.273, 0.043, 0.066, 6.32, '#49827a', [0, 0, -s * 0.149]);
    }
    b.box(s * 2.497, 5.063, 5.42, 5.12, 0.14, 0.12, brass, [0, 0, -s * 0.148]);
    b.box(s * 2.497, 4.843, 5.368, 5.02, 0.251, 0.13, sea, [0, 0, -s * 0.094]);
    b.box(s * 4.631, 0.374, 2.404, 0.314, 0.731, 4.943, limestone[1]);
    b.box(s * 4.631, 0.784, 2.449, 0.382, 0.083, 4.933, brass);
    for (let j = 0; j < 3; j++) {
      const z = j * 1.611;
      b.box(s * 4.633, 2.496, z, 0.184, 4.055, 0.186, walnut);
      b.box(s * 4.623, 1.046, z + 0.811, 0.128, 0.097, 1.649, walnut);
      b.box(s * 4.623, 3.742, z + 0.811, 0.123, 0.114, 1.649, walnut);
      for (const d of [-1, 1])
        b.rod(
          [s * 4.62, 3.035, z + 0.814 + s * d * 0.76],
          [s * 4.62, 3.718, z + 0.814 + s * d * 0.16],
          0.054,
          brass,
          5
        );
    }
    for (const x of [s * 1.764, s * 4.565]) {
      b.box(x, 1.123, front, 0.325, 2.29, 0.389, walnut);
      for (let j = 0; j < 7; j++) {
        b.box(x, 0.169 + j * 0.319, front, 0.361, 0.305, 0.436, limestone[(j + 3) % 5]);
      }
      for (const [y, width, h, c] of [
        [0.227, 0.512, 0.41, limestone[2]],
        [0.44, 0.563, 0.092, brass],
        [2.175, 0.405, 0.095, brass],
        [2.283, 0.533, 0.142, limestone[2]],
        [2.398, 0.589, 0.086, brass]
      ]) {
        b.box(x, y, front, width, h, width, c);
      }
      b.rod([x, 1.842, front + 0.16], [x, 1.696, front + 0.44], 0.043, bronze);
      lantern(b, lit, x, 1.78, front + 0.46, 1.126);
      glow(x, 1.78, front + 0.468, 2.36, '#ffb34e', 0.662);
      pool(x, front, 2.241, 3.43, '#ffb053', 0.866);
    }
    const p = point(s * 4.317, front + 0.42);
    kit.flora.vine(p.x, 4.666, p.z, 1.263, 1.824, 0.424, true);
    const y = pot(b, s * 4.533, 0.032, 5.443, 0.363);
    kit.flora.bed(p.x, p.z, 0.718, 0.653, 0.52, y, true);
  }
  for (const [x, r] of [
    [-3.165, 1.226],
    [0, 1.59],
    [3.165, 1.226]
  ]) {
    molding(b, x, 2.41, front + 0.21, r, 0.201, 0.446, limestone);
    molding(b, x, 2.41, front + 0.239, r - 0.057, 0.057, 0.154, [brass], 27);
    // Radiating fanlights over the two side bays.
    if (x) {
      const frame = solids(),
        glass = solids();
      for (let i = 0; i < 14; i++) {
        const a = (i * Math.PI) / 14,
          c = ((i + 1) * Math.PI) / 14;
        const end = (angle, r) => [x + Math.cos(angle) * r, 2.41 + Math.sin(angle) * r, front];
        glass.face(
          [[x, 2.41, front], end(a, 1.18), end(c, 1.18)],
          ['#fa9355', '#ffdc7f', '#48999f', '#307785', '#72c9bf'][i % 5]
        );
        frame.rod([x, 2.404, front + 0.032], end(a, 1.19), 0.024, walnut, 6);
      }
      frame.box(x, 2.417, front, 2.5, 0.105, 0.168, walnut);
      attach(root, glass, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), false);
      attach(root, frame, kit.material);
      b.box(x, 4.129, front, 2.792, 0.63, 0.304, sea);
      for (let j = 0; j < 11; j++)
        b.box(x + (j - 5) * 0.24, 4.089, front + 0.161, 0.088, 0.088, 0.036, brass, [0, 0, 0.785]);
    }
  }
  b.box(0, 4.484, front, 9.655, 0.251, 0.506, sea);
  b.box(0, 4.621, front + 0.031, 9.962, 0.051, 0.591, brass);
  b.box(0, 4.348, front + 0.48, 3.953, 0.592, 0.636, walnut);
  const title = paintSurface(1280, 193, (g, w, h) => {
    g.fillStyle = '#153943';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e5b469';
    g.lineWidth = 5;
    g.strokeRect(9, 8, w - 18, h - 16);
    g.fillStyle = '#ffe2a1';
    g.font = '110px ISerif, Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('The Library', w * 0.314, h * 0.515, 590);
    g.font = '93px serif';
    g.fillText('المكتبة', w * 0.764, h * 0.48, 445);
    g.save();
    g.translate(w * 0.565, h * 0.5);
    g.rotate(0.7854);
    g.fillRect(-14, -14, 28, 28);
    g.restore();
  });
  panel(root, title, 0, 4.35, front + 0.806, 3.903, 0.566, 0, false);
  const domeY = 5.28,
    domeZ = 2.74;
  b.cylinder(0, domeY, domeZ, 1.592, 1.716, 0.517, sea, 24);
  b.cylinder(0, domeY + 0.211, domeZ, 1.735, 1.688, 0.144, brass, 24);
  for (let j = 0; j < 8; j++) {
    const r = (k) => 1.651 * Math.cos((k * Math.PI) / 16);
    b.cylinder(0, domeY + 0.362 + 0.195 * j, domeZ, r(j + 1), r(j), 0.197, j % 2 ? '#227583' : sea, 24);
  }
  for (let j = 0; j < 16; j++) {
    const a = (tau * j) / 16;
    const points = [];
    for (let k = 0; k < 9; k++) {
      const r = 1.677 * Math.cos((k * Math.PI) / 16);
      points.push(new T.Vector3(Math.cos(a) * r, domeY + 0.267 + 0.195 * k, domeZ + Math.sin(a) * r));
    }
    b.place(new T.TubeGeometry(new T.CatmullRomCurve3(points), 9, 0.019, 4), brass, 0, 0, 0);
  }
  b.cylinder(0, 7.276, domeZ, 0.022, 0.1, 0.572, brass);
  lit.lump(0, 7.399, domeZ, 0.126, 0.126, 0.126, '#ffd979', 0, 1);
  glow(0, 7.398, domeZ, 1.79, '#ff9b40', 0.894);
}

function stacks(v) {
  const { b, root, kit, lit, glow, pool } = v;
  const rand = seeded(281190);
  const bindings = [
    '#dc492f',
    '#eeaa46',
    '#18747c',
    '#b3445d',
    '#406e52',
    '#b07550',
    '#e49172',
    '#3d4968',
    '#76a395',
    '#683758',
    '#7b2228'
  ];
  const shelves = solids();
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.732;
    shelves.box(x, 2.121, 0.102, 1.738, 4.207, 0.128, '#48232b');
    for (let j = 0; j < 7; j++) {
      const y = 0.302 + j * 0.538;
      shelves.box(x, y, 0.345, 1.734, 0.071, 0.503, walnut);
      shelves.box(x, y + 0.008, 0.594, 1.708, 0.026, 0.008, brass);
      let offset = -0.794;
      const stack = j !== 0 && (i * 2 + j) % 3 === 0;
      const end = stack ? 0.322 : 0.79;
      while (offset < end - 0.062) {
        const w = Math.min(end - offset, 0.044 + rand() ** 1.8 * 0.106);
        const h = 0.269 + rand() * 0.198;
        const tint = bindings[Math.floor(rand() * bindings.length)];
        const xx = x + offset + w * 0.5,
          z = 0.548 - rand() * 0.057;
        shelves.box(xx, y + 0.041 + h / 2, z - 0.124, w - 0.005, h, 0.248, tint);
        if (w > 0.061) {
          const yy = y + 0.106;
          for (const d of [0, h * 0.668]) shelves.box(xx, yy + d, z + 0.002, w * 0.874, 0.013, 0.008, brass);
          if (rand() < 0.38) shelves.box(xx, yy + h * 0.452, z + 0.01, w * 0.305, 0.036, 0.012, vellum);
        }
        offset += w;
      }
      if (stack)
        for (let k = 0; k < 4; k++) {
          const xx = x + 0.549 + rand() * 0.061;
          shelves.box(
            xx,
            y + 0.08 + k * 0.092,
            0.41,
            0.386,
            0.088,
            0.259,
            bindings[(k + j) % bindings.length]
          );
          shelves.box(xx, y + 0.08 + k * 0.092, 0.536, 0.372, 0.059, 0.013, '#d7bd85');
        }
    }
    for (const s of [-1, 1]) {
      const x0 = x + s * 0.84;
      shelves.box(x0, 2.13, 0.377, 0.082, 4.183, 0.45, cedar);
      shelves.box(x0, 2.13, 0.607, 0.029, 4.181, 0.022, brass);
    }
    shelves.box(x, 0.123, 0.434, 1.71, 0.242, 0.53, walnut);
    shelves.box(x, 4.178, 0.391, 1.823, 0.189, 0.693, walnut);
    lit.box(x, 4.051, 0.659, 1.714, 0.036, 0.032, '#ffc45c');
    glow(x, 4.034, 0.692, 1.487, '#ffb53b', 0.442);
    pool(x, 0.7, 1.96, 2.39, '#fb9145', 0.7);
  }
  // Slim rolling ladder at the end of the shelves.
  for (const s of [-1, 1])
    b.box(-3.41 + s * 0.351, 1.932, 1.051, 0.078, 3.943, 0.086, '#ac6542', [-0.191, 0, 0]);
  for (let i = 0; i < 12; i++) {
    const y = 0.246 + i * 0.303;
    b.box(-3.41, y, 1.431 - y * 0.191, 0.73, 0.049, 0.112, brass);
  }
  b.rod([-4.4, 3.856, 0.693], [4.4, 3.856, 0.693], 0.034, brass);
  attach(root, shelves, kit.material, false);
}

function interior(v) {
  const { root, b, lit, glow, pool, shade } = v;
  const tile = mosaic();
  tile.repeat.set(10, 6);
  const rug = new T.Mesh(
    new T.PlaneGeometry(7.965, 4.758),
    new T.MeshLambertMaterial({ map: tile, color: '#f9a785' })
  );
  rug.receiveShadow = true;
  rug.rotation.x = -Math.PI * 0.5;
  rug.position.set(0, 0.026, 2.966);
  root.add(rug);
  for (const s of [-1, 1]) {
    const x = s * 2.888;
    b.rod([x, 3.588, 2.394], [x, 4.582, 2.394], 0.024, brass);
    lantern(b, lit, x, 3.202, 2.394, 1.817);
    glow(x, 3.209, 2.394, 2.733, '#ffd174', 0.85);
    pool(x, 2.39, 3.04, 3.51, '#ffa639', 0.718);
    b.box(x, 0.427, 2.27, 1.955, 0.263, 0.863, walnut);
    b.box(x, 0.612, 2.276, 1.817, 0.199, 0.88, '#9b3346');
    b.box(x, 0.876, 1.956, 1.781, 0.833, 0.26, '#872a40', [-0.118, 0, 0]);
    for (const d of [-1, 1]) {
      const xx = x + d * 0.91;
      b.box(xx, 0.686, 2.233, 0.166, 0.588, 0.904, cedar);
      b.box(xx, 1.006, 2.226, 0.216, 0.066, 0.949, brass);
      b.box(xx, 0.293, 2.545, 0.113, 0.535, 0.123, walnut);
      b.box(x + d * 0.551, 0.923, 2.151, 0.501, 0.48, 0.167, d < 0 ? '#d28939' : '#136961', [
        -0.253,
        0,
        d * 0.21
      ]);
    }
    for (let i = 0; i < 6; i++) b.lump(x + (i - 2.5) * 0.298, 1.105, 2.063, 0.028, 0.028, 0.023, brass);
    shade(x, 2.27, 1.69, 1.081);
  }
  // An antique writing desk, lit from above and from the green glass lamp.
  const table = solids();
  for (const x of [-1.208, 1.208])
    for (const z of [1.588, 2.526]) {
      table.cylinder(x, 0.42, z, 0.078, 0.051, 0.825, walnut, 8);
      for (const y of [0.137, 0.688]) table.cylinder(x, y, z, 0.096, 0.09, 0.062, brass, 8);
    }
  for (const x of [-0.897, 0, 0.897]) {
    table.box(x, 0.751, 2.088, 0.884, 0.192, 1.052, walnut);
    table.box(x, 0.764, 2.623, 0.816, 0.155, 0.029, cedar);
    table.lump(x, 0.764, 2.662, 0.046, 0.039, 0.041, brass);
  }
  table.box(0, 0.888, 2.071, 2.824, 0.107, 1.295, '#b56338');
  table.box(0, 0.889, 2.071, 2.824, 0.025, 1.313, brass);
  table.box(0.538, 0.95, 2.107, 1.566, 0.026, 1.029, sea);
  table.cylinder(1.088, 1, 1.797, 0.12, 0.166, 0.059, bronze);
  table.cylinder(1.088, 1.239, 1.797, 0.023, 0.032, 0.458, brass);
  table.box(1.088, 1.51, 1.855, 0.494, 0.108, 0.26, '#1a7b51', [0.19, 0, 0]);
  lit.box(1.088, 1.451, 1.866, 0.466, 0.044, 0.226, '#ffee99', [0.19, 0, 0]);
  glow(1.088, 1.444, 1.958, 1.161, '#ffb43f', 0.88);
  shade(0, 2.047, 2.035, 1.219);
  attach(root, table, v.kit.material);
  const globe = buildItem(
    items.find((entry) => entry.id === 'forge'),
    v.kit.material
  );
  globe.position.set(-0.772, 0.822, 2.04);
  globe.scale.setScalar(0.767);
  root.add(globe);
  return globe;
}

// The book has its own bound sheets. A cubic ease turns the page while an
// extra bend at the outer edge catches the light before the sheet settles.
function folio(root, kit, redraw) {
  const book = groupAt(root, 0.515, 1.042, 2.34, -0.03);
  book.rotation.x = 0.355;
  const cover = solids();
  for (const s of [-1, 1]) {
    cover.box(s * 0.288, 0.018, 0, 0.592, 0.052, 0.782, '#a8432c');
    cover.box(s * 0.287, 0.059, 0, 0.551, 0.04, 0.753, '#d7ad71');
    cover.box(s * 0.285, 0.087, 0, 0.549, 0.032, 0.747, '#f9d998');
  }
  cover.rod([0, 0.071, -0.401], [0, 0.071, 0.396], 0.034, brass);
  attach(book, cover, kit.material, false);
  const titles = ['The house', 'The orchard', 'The hills'];
  const pages = titles.map((title, i) =>
    paintSurface(768, 512, (g, w, h) => {
      g.fillStyle = '#ffedb9';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#a45134';
      g.lineWidth = 3;
      g.strokeRect(21, 21, w - 42, h - 42);
      g.font = 'bold 68px Caveat, cursive';
      g.textAlign = 'center';
      g.fillStyle = '#753638';
      g.fillText(title, 197, 255, 318);
      g.font = 'italic 25px Georgia, serif';
      g.fillText('0' + (i + 1), 195, 312);
      g.save();
      g.translate(564, 235);
      g.beginPath();
      g.arc(0, 0, 149, 0, tau);
      g.clip();
      g.fillStyle = ['#486387', '#8bc2b6', '#343367'][i];
      g.fillRect(-169, -170, 338, 340);
      g.beginPath();
      g.arc(58, -81, 29, 0, tau);
      g.fillStyle = light;
      g.fill();
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.moveTo(-168, 168);
        for (let x = -168; x < 170; x += 5) g.lineTo(x, k * 39 - 19 + Math.cos(x * 0.023 + k + i) * 39);
        g.lineTo(174, 184);
        g.fillStyle = ['#856387', '#80596a', '#316461', '#194450'][k];
        g.fill();
      }
      if (i === 0) {
        g.fillStyle = vellum;
        g.fillRect(-62, -24, 124, 96);
        g.beginPath();
        g.moveTo(-88, -14);
        g.lineTo(-38, -54);
        g.lineTo(38, -54);
        g.lineTo(88, -14);
        g.fillStyle = '#ce5934';
        g.fill();
        g.fillStyle = sea;
        g.fillRect(-14, 12, 28, 62);
        for (const s of [-1, 1]) g.fillRect(s * 41 - 10, 8, 22, 33);
      }
      if (i === 1) {
        g.fillStyle = walnut;
        g.fillRect(-7, -44, 14, 145);
        for (let n = 0; n < 11; n++) {
          const a = (tau * n) / 11,
            x = Math.cos(a) * 53,
            y = -37 + Math.sin(a) * 47;
          g.fillStyle = '#20604e';
          g.beginPath();
          g.arc(x, y, 49, 0, tau);
          g.fill();
        }
        for (let n = 0; n < 17; n++) {
          const a = n * 2.407;
          g.fillStyle = '#ffa42b';
          g.beginPath();
          g.arc(21 * Math.sqrt(n) * Math.cos(a), -34 + 20 * Math.sqrt(n) * Math.sin(a), 11, 0, tau);
          g.fill();
        }
      }
      if (i === 2)
        for (let k = 0; k < 74; k++) {
          g.fillStyle = light;
          g.fillRect(114 * Math.sin(k * 17), 29 * Math.cos(k * 11) + 37 * Math.sin(k * 5) + 50, 5, 4);
        }
      g.restore();
      g.fillStyle = walnut;
      g.font = '28px serif';
      g.fillText('↝', 656, 450);
      const shadow = g.createLinearGradient(356, 0, 410, 0);
      shadow.addColorStop(0, '#51221e00');
      shadow.addColorStop(0.5, '#51221e60');
      shadow.addColorStop(1, '#51221e00');
      g.fillStyle = shadow;
      g.fillRect(356, 0, 54, h);
    })
  );
  function sheet(right) {
    const geo = new T.PlaneGeometry(0.553, 0.747, 24, 1);
    geo.rotateX(-Math.PI / 2);
    geo.translate(right ? 0.279 : -0.279, 0.104, 0);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + (right ? 1 : 0)) * 0.5);
    const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map: pages[0], side: T.DoubleSide }));
    book.add(mesh);
    return mesh;
  }
  const left = sheet(false),
    right = sheet(true),
    turn = sheet(true),
    reverse = sheet(false);
  // Both faces follow the same curling sheet. On the way down the reader
  // sees the next page, with the type reading left to right on the back.
  turn.material.side = T.FrontSide;
  reverse.material.side = T.BackSide;
  reverse.geometry.setAttribute('position', turn.geometry.attributes.position);
  const verso = reverse.geometry.attributes.uv;
  for (let i = 0; i < verso.count; i++) verso.setX(i, 0.5 - verso.getX(i));
  reverse.visible = turn.visible = false;
  reverse.frustumCulled = turn.frustumCulled = false;
  const coords = turn.geometry.attributes.position,
    rest = coords.array.slice();
  let ix = 0,
    then = -Infinity;
  bind(book, 'sketchbook', () => {
    if (turn.visible) return;
    then = performance.now();
    reverse.visible = turn.visible = true;
    ix = (ix + 1) % pages.length;
    reverse.material.map = right.material.map = pages[ix];
    redraw();
  });
  return (time, calm) => {
    if (!turn.visible) return false;
    const t = calm ? 1 : Math.min(1, Math.max(0, (time - then) / 860));
    const a = t * t * (3 - 2 * t) * Math.PI;
    for (let i = 0; i < coords.count; i++) {
      const d = rest[i * 3],
        rad = a + Math.sin(a) * (0.34 - 0.78 * d);
      coords.setXYZ(i, Math.cos(rad) * d, 0.11 + Math.sin(rad) * d, rest[3 * i + 2]);
    }
    coords.needsUpdate = true;
    if (t === 1) {
      left.material.map = turn.material.map = pages[ix];
      reverse.visible = turn.visible = false;
    }
    return turn.visible;
  };
}

export function readingRoom(v, redraw) {
  roof(v);
  stacks(v);
  const globe = interior(v);
  const turn = folio(v.root, v.kit, redraw);
  v.finish();
  return { globe, turn };
}
