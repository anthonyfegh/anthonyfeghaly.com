import * as T from './vendor/three.module.min.js';
import { seeded, solids, staticMesh } from './geometry.js';
import { sites, groundPoint, displaySlot } from './grounds-layout.js';
import { prints, columns } from './print-index.js';
import { panel } from './room-surfaces.js';

const limestone = '#d9bc97',
  mortar = '#a48c73',
  walnut = '#784d36',
  green = '#365747';
const brass = '#c69854',
  charcoal = '#273433',
  canopy = '#b46f49';
const tau = Math.PI * 2;

function lettering(text, paper, ink, wide = false) {
  const c = document.createElement('canvas');
  c.width = wide ? 1024 : 512;
  c.height = 144;
  const g = c.getContext('2d');
  g.fillStyle = paper;
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = ink;
  g.globalAlpha = 0.65;
  g.lineWidth = 2;
  g.strokeRect(6, 6, c.width - 12, c.height - 12);
  g.globalAlpha = 1;
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '58px Georgia, serif';
  g.fillText(text, c.width / 2, c.height * 0.52, c.width - 34);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
function sign(root, text, x, y, z, w, h, paper = '#344a46', ink = '#f8deb4') {
  return panel(root, lettering(text, paper, ink, w / h > 5), x, y, z, w, h, 0, false);
}
function bind(mesh, id, action) {
  mesh.userData.palaceItem = id;
  mesh.userData.use = action;
  mesh.updateWorldMatrix(true, true);
  const box = new T.Box3().setFromObject(mesh),
    mid = box.getCenter(new T.Vector3()),
    size = box.getSize(new T.Vector3());
  mesh.userData.reachMark = { ...mid, width: size.x, height: size.y, depth: size.z };
}
function lamp(parts, x, y, z) {
  parts.box(x, y + 0.13, z, 0.44, 0.07, 0.29, walnut);
  parts.box(x, y, z, 0.3, 0.22, 0.21, '#ffe0a0');
  for (const a of [-1, 1]) parts.box(x + a * 0.17, y, z, 0.025, 0.27, 0.25, brass);
}
// A limestone arcade built from individual wedge stones, open to the landscape.
function arch(b, cx, z, r, spring, thick, depth, tones) {
  const count = 15,
    outer = r + thick;
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI) / count + 0.012,
      e = ((i + 1) * Math.PI) / count - 0.012;
    function pt(radius, angle, d) {
      return [cx + radius * Math.cos(angle), spring + radius * Math.sin(angle), z + d];
    }
    const A = pt(r, a, 0),
      B = pt(outer, a, 0),
      C = pt(outer, e, 0),
      D = pt(r, e, 0);
    const a2 = pt(r, a, -depth),
      b2 = pt(outer, a, -depth),
      c2 = pt(outer, e, -depth),
      d2 = pt(r, e, -depth);
    b.face(
      [A, B, C, A, C, D, a2, c2, b2, a2, d2, c2, A, D, d2, A, d2, a2, B, b2, c2, B, c2, C],
      tones[i % tones.length]
    );
  }
}
function lantern(root, b, x, y, z) {
  b.rod([x, y + 0.2, z], [x, y + 0.48, z], 0.018, brass);
  b.cylinder(x, y + 0.18, z, 0.12, 0.19, 0.09, charcoal, 6);
  b.cylinder(x, y - 0.15, z, 0.17, 0.11, 0.08, brass, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6,
      dx = 0.143 * Math.cos(a),
      dz = 0.143 * Math.sin(a);
    b.rod([x + dx, y - 0.14, z + dz], [x + dx, y + 0.15, z + dz], 0.012, walnut, 5);
  }
  const lens = new T.Mesh(
    new T.CylinderGeometry(0.132, 0.126, 0.27, 6),
    new T.MeshBasicMaterial({ color: '#ffdf9a' })
  );
  lens.position.set(x, y, z);
  root.add(lens);
}
function bench(s, x, z, w) {
  for (const off of [-0.16, 0, 0.16]) s.box(x, 0.57, z + off, w, 0.085, 0.135, walnut);
  for (const a of [-1, 1]) s.box(x + a * w * 0.38, 0.29, z, 0.13, 0.54, 0.39, charcoal);
}
function area(parent, site) {
  const root = new T.Group();
  root.position.set(site.x, 0.066, site.z);
  root.rotation.y = site.yaw;
  parent.add(root);
  return root;
}
function finish(root, batch, material) {
  const mesh = staticMesh(batch, material);
  mesh.castShadow = true;
  root.add(mesh);
  return mesh;
}
function deck(parts, width, depth, centerZ) {
  parts.box(0, -0.045, centerZ, width, 0.08, depth, mortar);
  for (let i = 0; i < Math.floor(width); i++)
    for (let j = 0; j < Math.ceil(depth); j++) {
      const dx = width / Math.floor(width),
        dz = depth / Math.ceil(depth);
      const color = ['#c2af91', '#cab89a', '#c7b49a', '#cebc9f'][(i * 3 + j * 5) % 4];
      parts.box(
        (i + 0.5) * dx - width / 2,
        -0.014,
        centerZ + (j + 0.5) * dz - depth / 2,
        dx - 0.013,
        0.025,
        dz - 0.013,
        color
      );
    }
}

// A long, open print gallery. Its plates use the same artwork and addresses as the catalog.
function projectWall(root, material, open, redraw) {
  const b = solids(),
    entries = [...document.querySelectorAll('#wall article[data-name]')];
  const cols = Math.ceil(entries.length / 3),
    gap = 1.24,
    span = cols * gap + 0.56;
  deck(b, span + 1.15, 5.9, 2.55);
  b.box(0, 1.64, -0.13, span, 3.28, 0.32, '#ab8563');
  b.box(0, 1.62, 0.043, span - 0.26, 2.63, 0.045, '#414943');
  b.box(0, 0.24, 0.14, span + 0.16, 0.39, 0.61, mortar);
  b.box(0, 3.27, -0.06, span + 0.5, 0.16, 0.78, '#b38963');
  for (let i = 0; i <= cols; i += 2) {
    const x = (i - cols / 2) * gap;
    b.box(x, 3.1, 0.38, 0.38, 0.085, 0.46, charcoal);
    b.box(x, 3.052, 0.45, 0.28, 0.018, 0.23, '#ffe5ac');
  }
  for (let k = 0; k < cols; k += 2) {
    const x = (k + 0.5 - cols / 2) * gap;
    b.rod([x, 3.19, 0.24], [x, 3.43, 0.57], 0.023, brass);
    b.rod([x, 3.43, 0.57], [x, 3.39, 0.76], 0.023, brass);
  }
  sign(root, 'The Project Wall', 0, 3.65, 0, 4.2, 0.66, '#3b5350', '#f6dfb4');
  b.box(0, 3.48, -0.1, 4.37, 0.99, 0.14, walnut);
  const loader = new T.TextureLoader();
  const sheet = loader.load('/assets/palace/project-prints.webp', redraw);
  sheet.colorSpace = T.SRGBColorSpace;
  sheet.anisotropy = 4;
  const rows = Math.ceil(prints.length / columns);
  entries.forEach((article, i) => {
    const { x, y } = displaySlot('projects', i, entries.length);
    const w = 1.13,
      h = 0.592;
    b.box(x, y, 0.111, w + 0.052, h + 0.053, 0.11, '#bd9b68');
    const index = prints.indexOf(article.id);
    // New catalog articles work immediately, even before the next atlas rebuild.
    const texture = index < 0 ? loader.load('/play/' + article.id + '/card.jpg', redraw) : sheet;
    texture.colorSpace = T.SRGBColorSpace;
    const print = panel(root, texture, x, y, 0.177, w, h, 0, false);
    if (index >= 0) {
      const uv = print.geometry.attributes.uv;
      for (let v = 0; v < uv.count; v++)
        uv.setXY(
          v,
          ((index % columns) + 0.002 + uv.getX(v) * 0.996) / columns,
          (rows - 1 - Math.floor(index / columns) + 0.003 + uv.getY(v) * 0.994) / rows
        );
    }
    const title = sign(root, article.dataset.name, x, y - 0.352, 0.18, 1.08, 0.117, '#ede2c9', '#272e2c');
    const group = new T.Group();
    root.add(group);
    group.add(print, title);
    bind(group, 'project-' + article.id, () => open('/play/' + article.id + '/'));
  });
  finish(root, b, material);
}

// A covered repair bay with an exposed truss, inspection lamps and a full pegboard.
function garage(root, material, open, redraw) {
  const b = solids();
  deck(b, 13.4, 6.6, 2.75);
  b.box(0, 1.97, -0.15, 13, 3.94, 0.34, '#78928b');
  b.box(0, 1.73, 0.085, 12.58, 2.46, 0.08, '#385451');
  // Peg holes are printed once behind the actual, individually mounted tools.
  const peg = document.createElement('canvas');
  peg.width = peg.height = 48;
  const pc = peg.getContext('2d');
  pc.fillStyle = '#49655e';
  pc.fillRect(0, 0, 48, 48);
  pc.fillStyle = '#243e39';
  pc.beginPath();
  pc.arc(24, 24, 5.4, 0, tau);
  pc.fill();
  const pegMap = new T.CanvasTexture(peg);
  pegMap.colorSpace = T.SRGBColorSpace;
  pegMap.wrapS = pegMap.wrapT = T.RepeatWrapping;
  pegMap.repeat.set(143, 28);
  panel(root, pegMap, 0, 1.73, 0.131, 12.51, 2.46);
  for (const x of [-6.25, 6.25]) {
    b.box(x, 1.22, 2.6, 0.09, 0.13, 4.7, green);
    for (let i = 0; i < 6; i++) b.box(x, 2.21, 1 + i * 0.7, 0.1, 0.76, 0.045, green);
    b.box(x, 1.82, 2.73, 0.1, 0.045, 4.2, green);
    b.box(x, 2.62, 2.73, 0.1, 0.045, 4.2, green);
  }
  for (const side of [-1, 1]) {
    b.box(side * 6.42, 1.66, 2.3, 0.21, 3.32, 4.94, '#80928b');
    b.box(side * 6.42, 1.71, 5.18, 0.19, 3.42, 0.19, green);
  }
  for (const x of [-6.4, -3.2, 0, 3.2, 6.4]) {
    b.rod([x, 3.38, 5.32], [x, 4.35, 2.55], 0.065, green, 5);
    b.rod([x, 4.35, 2.55], [x, 3.86, -0.52], 0.065, green, 5);
    b.rod([x, 3.38, 5.32], [x, 3.86, -0.52], 0.065, green, 5);
  }
  for (let i = 0; i < 42; i++) {
    const x = (i - 20.5) * 0.32;
    b.box(x, 3.906, 3.99, 0.33, 0.1, 3.08, i % 4 === 0 ? '#697c73' : '#90a197', [0.3, 0, 0]);
    b.box(x, 4.11, 0.98, 0.33, 0.1, 3.22, '#7d9389', [-0.15, 0, 0]);
  }
  b.box(0, 3.38, 5.38, 13.42, 0.24, 0.22, green);
  sign(root, 'Skills Garage', 0, 3.48, 5.53, 3.75, 0.59, '#294c49', '#f3deac');
  for (let k = 0; k < 6; k++) {
    const x = -5.66 + k * 2.25;
    b.rod([x, 3.33, 5.4], [x + 1.1, 3.77, 3.94], 0.033, brass, 6);
  }
  for (const x of [-4.6, 0, 4.6]) {
    b.box(x, 3.19, 1.56, 2, 0.07, 0.18, charcoal);
    b.box(x, 3.14, 1.56, 1.88, 0.038, 0.12, '#fff0cc');
  }
  for (const side of [-1, 1]) {
    const x = side * 5.29;
    b.box(x, 0.4, 0.48, 1.66, 0.77, 0.71, '#a86644');
    for (let i = 0; i < 3; i++) {
      b.box(x, 0.22 + i * 0.21, 0.846, 1.54, 0.18, 0.035, canopy);
      b.box(x, 0.23 + i * 0.21, 0.885, 0.52, 0.025, 0.04, brass);
    }
    b.box(x, 0.84, 0.48, 1.79, 0.11, 0.84, walnut);
  }
  finish(root, b, material);
  const board = sign(root, 'Tool inventory', 0, 3.02, 0.16, 2.72, 0.35);
  bind(board, 'skills-inventory', () => open('/catalog/skills/'));
  const ready = async () => {
    const source = document.getElementById('offline-skills');
    const html = source
      ? source.content.textContent
      : await fetch('/catalog/skills/').then((r) => {
          if (!r.ok) throw Error(r.status);
          return r.text();
        });
    const skills = [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('.grp .list a[id]')];
    const cols = Math.ceil(skills.length / 3),
      pitch = 12.1 / cols;
    skills.forEach((el, i) => {
      const { x, y } = displaySlot('skills', i, skills.length);
      const tool = new T.Group();
      root.add(tool);
      tool.position.set(x, y, 0.23);
      const s = solids(),
        tint = ['#dda05f', '#c6cebd', '#acd1ca', '#e8c38b'][i % 4];
      s.box(0, -0.015, 0.025, 0.073, 0.28, 0.071, i % 2 ? walnut : canopy, [0, 0, -0.14]);
      switch (i % 6) {
        case 0:
          s.box(0.028, 0.12, 0.028, 0.25, 0.082, 0.084, tint);
          break;
        case 1:
          s.rod([0.013, 0.11, 0.02], [0.045, 0.24, 0.02], 0.021, tint);
          break;
        case 2:
          s.rod([0.026, 0.08, 0.02], [-0.045, 0.18, 0.02], 0.031, tint);
          s.rod([0.026, 0.08, 0.02], [0.104, 0.17, 0.02], 0.031, tint);
          break;
        case 3:
          s.lump(0.032, 0.122, 0.02, 0.1, 0.079, 0.047, tint);
          s.box(0.115, 0.12, 0.018, 0.108, 0.056, 0.055, tint);
          break;
        case 4:
          s.box(0.037, 0.135, 0.021, 0.17, 0.135, 0.055, tint, [0, 0, 0.23]);
          break;
        case 5:
          s.place(new T.TorusGeometry(0.068, 0.018, 6, 12), tint, 0.033, 0.146, 0.03);
          break;
      }
      s.box(0, -0.015, -0.043, pitch - 0.045, 0.68, 0.025, '#425f58');
      finish(tool, s, material);
      sign(tool, el.textContent.trim(), 0, -0.235, 0.06, pitch - 0.055, 0.16, '#dcdac3', '#273d3a');
      bind(tool, 'skill-' + el.id, () => open('/catalog/skills/#' + el.id));
    });
    redraw();
  };
  ready().catch(() => redraw()); // The catalog inventory remains available if its page cannot be fetched.
}

function citrusGarden(root, material) {
  const b = solids(),
    rand = seeded(181),
    leaf = ['#668052', '#88994e', '#a6a55a', '#4d744d'];
  b.box(0, -0.061, 0.12, 11.3, 0.115, 9.25, '#868c61');
  // A pale mosaic walk forks around the basin, leaving the citrus in planted soil.
  for (let ix = -7; ix <= 7; ix++)
    for (let iz = -5; iz <= 5; iz++) {
      const x = ix * 0.71,
        z = iz * 0.82,
        d = Math.hypot(x, z + 1.45);
      if ((Math.abs(x) < 1.18 && z > -0.26) || (d > 1.3 && d < 2.77) || (Math.abs(z) < 0.86 && Math.abs(x) < 4.87))
        b.box(x, 0.005, z, 0.69, 0.031, 0.8, ['#c7ae8b', '#cdb894', '#bfaa84'][Math.abs(ix * 2 + iz) % 3]);
    }
  for (const side of [-1, 1]) {
    const x = side * 3.49,
      z = -2.5;
    b.box(x, 0.22, z, 2.65, 0.44, 3.25, '#c79878');
    b.box(x, 0.45, z, 2.49, 0.045, 3.08, '#705341');
    for (let i = 0; i < 3; i++) {
      const tx = x + ((i % 2) - 0.5) * 0.95,
        tz = z + (i - 1) * 0.84;
      b.rod([tx, 0.44, tz], [tx + 0.08, 1.61, tz], 0.095, walnut, 8, 0.055);
      for (let j = 0; j < 6; j++) {
        const a = (j * tau) / 6,
          lx = tx + Math.sin(a) * 0.37,
          lz = tz + Math.cos(a) * 0.37;
        b.lump(lx, 1.65 + rand() * 0.45, lz, 0.49, 0.43, 0.48, leaf[j % 4], a, 1);
        b.lump(
          lx + Math.sin(a) * 0.35,
          1.65 + rand() * 0.23,
          lz + Math.cos(a) * 0.35,
          0.105,
          0.112,
          0.105,
          '#ec9d48',
          a,
          1
        );
      }
    }
    bench(b, side * 3.6, 0.38, 2.18);
    // Rosemary, lavender and nasturtiums spill over the orchard bed.
    for (let k = 0; k < 65; k++) {
      const tx = x + (rand() - 0.5) * 2.34,
        tz = z + (rand() - 0.5) * 2.85,
        h = 0.1 + 0.2 * rand();
      b.rod([tx, 0.46, tz], [tx + 0.035, 0.46 + h, tz], 0.012, '#708763', 5);
      b.lump(tx + 0.03, 0.46 + h, tz, 0.037, 0.058, 0.039, k % 3 ? '#ae9aca' : '#dc8b50');
    }
  }
  // An octagonal courtyard fountain and a slim jet over a tiled basin.
  b.cylinder(0, 0.17, -1.45, 1.28, 1.38, 0.33, limestone, 8);
  b.cylinder(0, 0.338, -1.45, 1.16, 1.16, 0.025, '#438a86', 8);
  b.cylinder(0, 0.57, -1.45, 0.18, 0.28, 0.48, limestone, 10);
  b.cylinder(0, 0.85, -1.45, 0.57, 0.17, 0.24, '#ccb998', 12);
  b.rod([0, 0.98, -1.45], [0, 1.31, -1.45], 0.018, '#b7dfd9');
  for (let i = 0; i < 64; i++) {
    const a = (i * tau) / 64,
      r = 1.48;
    b.box(r * Math.sin(a), 0.018, -1.45 + r * Math.cos(a), 0.115, 0.02, 0.17, i % 2 ? '#547c79' : '#d7c798', [
      0,
      a,
      0
    ]);
  }
  for (const side of [-1, 1]) {
    b.box(side * 1.72, 1.31, 3.77, 0.27, 2.62, 0.29, limestone);
    lamp(b, side * 1.72, 2.67, 3.77);
  }
  b.box(0, 2.73, 3.77, 3.85, 0.19, 0.39, walnut);
  sign(root, 'Citrus Garden', 0, 2.72, 3.98, 2.35, 0.38, '#506441', '#fff1c8');
  for (let j = 0; j < 3; j++) {
    const z = 2.9 - j * 0.88;
    b.box(0, 2.83, z, 3.8, 0.12, 0.17, walnut);
    for (const a of [-1, 1]) b.box(a * 1.68, 2.73, z, 0.12, 0.14, 1.12, walnut);
    for (let k = 0; k < 13; k++) {
      const x = -1.9 + k * 0.31;
      b.lump(x, 2.98, z, 0.29, 0.12, 0.32, leaf[(j + k) % 4], k);
      if (k % 3 === 0) b.lump(x, 2.79, z + 0.12, 0.06, 0.1, 0.08, '#94718c');
    }
  }
  for (const a of [-1, 1]) b.box(a * 1.68, 1.35, 1.05, 0.17, 2.7, 0.18, walnut);
  for (let i = 0; i < 9; i++) {
    const x = -1.52 + i * 0.37;
    b.lump(x, 2.91 + rand() * 0.13, 3.75, 0.32, 0.13, 0.29, leaf[i % 4], i);
  }
  for (let k = 0; k < 200; k++) {
    const x = (rand() - 0.5) * 10.4,
      z = (rand() - 0.48) * 8.4;
    if (Math.abs(x) < 2.78 || Math.abs(z) < 1.18 || (Math.abs(x) < 4.9 && z < -1)) continue;
    const h = 0.12 + rand() * 0.21;
    b.rod([x, 0.015, z], [x + 0.035, h, z], 0.017, leaf[k % 4], 5);
    if (k % 2 === 0) b.lump(x + 0.035, h, z, 0.047, 0.03, 0.044, ['#cb807c', '#cdb8a8', '#b399bd'][k % 3]);
  }
  finish(root, b, material);
  const water = new T.MeshBasicMaterial({ color: '#a6dcce', transparent: true, opacity: 0.55, depthWrite: false });
  const rings = [0, 1, 2].map(() => {
    const r = new T.Mesh(new T.TorusGeometry(1, 0.011, 4, 40), water);
    r.rotation.x = Math.PI / 2;
    r.position.set(0, 0.364, -1.45);
    root.add(r);
    return r;
  });
  return (time) =>
    rings.forEach((r, i) => {
      const phase = (time / 2400 + i / 3) % 1;
      r.scale.setScalar(0.29 + 0.78 * phase);
      r.visible = phase < 0.96;
    });
}

function readingLibrary(root, material) {
  const b = solids(),
    rand = seeded(509),
    bindings = ['#b07756', '#465958', '#bd9e64', '#9d6658', '#798365', '#756776'];
  deck(b, 9.55, 5.95, 2.5);
  b.box(0, 1.76, -0.22, 9.36, 3.52, 0.4, '#d2bda0');
  for (const side of [-1, 1]) {
    b.box(side * 4.62, 0.36, 1.95, 0.3, 0.71, 4.52, '#c6af8e');
    for (let j = 0; j < 4; j++) b.box(side * 4.62, 1.75, j * 1.35, 0.2, 3.48, 0.21, walnut);
    b.box(side * 4.62, 1.01, 2, 0.19, 0.11, 4.25, '#bb9871');
    b.box(side * 4.42, 1.68, 5.15, 0.27, 3.36, 0.27, walnut);
  }
  for (let k = 0; k < 4; k++) {
    const x = (k - 1.5) * 2.12;
    b.box(x, 1.53, 0.042, 2.06, 2.85, 0.13, '#685041');
    for (const a of [-1, 1]) b.box(x + a, 1.49, 0.2, 0.078, 2.86, 0.42, walnut);
    for (let row = 0; row < 4; row++) {
      const y = 0.27 + row * 0.65;
      b.box(x, y, 0.22, 2.06, 0.08, 0.44, walnut);
      let left = x - 0.91;
      while (left < x + 0.79) {
        const w = 0.074 + rand() * 0.069,
          h = 0.31 + rand() * 0.23,
          shade = bindings[Math.floor(rand() * bindings.length)];
        b.box(left + w / 2, y + 0.045 + h / 2, 0.28, w, h, 0.235, shade);
        b.box(left + w / 2, y + 0.12, 0.403, w * 0.74, 0.014, 0.009, brass);
        left += w + 0.012;
      }
    }
  }
  for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) b.box(x, 3.49, 2.48, 0.14, 0.21, 5.89, walnut, [0.05, 0, 0]);
  for (let i = 0; i < 40; i++) {
    const x = (i - 19.5) * 0.242;
    b.box(x, 3.62, 2.5, 0.25, 0.12, 5.93, ['#ac714d', '#bc8058', '#a76544'][i % 3], [0.05, 0, 0]);
  }
  for (let i = -1; i <= 1; i++) {
    const x = i * 2.97;
    arch(b, x, 5.42, 1.34, 2.0, 0.16, 0.28, ['#dfbfa1', '#caa583', '#e5c7a6', '#c69b78']);
    b.box(x - 1.475, 1.04, 5.28, 0.22, 2.08, 0.27, limestone);
  }
  b.box(4.44, 1.04, 5.28, 0.22, 2.08, 0.27, limestone);
  for (const x of [-2.7, 2.7]) lantern(root, b, x, 2.72, 2.35);
  for (const x of [-2.9, 2.9]) {
    bench(b, x, 2.3, 1.8);
    b.box(x, 0.83, 2.1, 1.78, 0.41, 0.075, '#677b6b');
  }
  b.box(0, 3.33, 5.36, 9.6, 0.18, 0.2, walnut);
  sign(root, 'The Library', 0, 3.32, 5.51, 3.04, 0.55, '#713e35', '#ffe9b8');
  b.box(0, 0.87, 2.05, 2.73, 0.14, 1.12, walnut);
  for (const x of [-1.12, 1.12]) for (const z of [1.65, 2.44]) b.box(x, 0.42, z, 0.11, 0.83, 0.11, walnut);
  // An open book and a brass reading lamp.
  for (const a of [-1, 1]) b.box(0.34 + a * 0.16, 0.98, 2, 0.33, 0.05, 0.35, '#f1dfb8', [0, 0, a * 0.12]);
  b.cylinder(-0.78, 1.11, 2, 0.03, 0.046, 0.33, brass);
  b.cylinder(-0.78, 1.33, 2, 0.13, 0.24, 0.21, '#e1c083', 12);
  finish(root, b, material);
}

// A pocket version of Jammin': switches store a pattern on the instrument itself.
function drumMachine(parent, material, wake) {
  const root = new T.Group();
  root.position.set(12.62, 0.065, 15.5);
  root.rotation.y = -Math.PI / 2;
  parent.add(root);
  const wood = solids();
  for (const x of [-0.61, 0.61]) wood.box(x, 0.65, 0, 0.12, 1.3, 0.46, walnut);
  wood.box(0, 1.16, 0, 1.85, 0.88, 0.25, '#4e4540');
  wood.box(0, 1.18, 0.143, 1.77, 0.76, 0.045, '#272e33');
  const keys = [],
    sounds = ['Kick', 'Rim', 'Hat'],
    colours = ['#ffa866', '#e196b8', '#85d3bd'];
  let ac,
    playing = false,
    beat = 0,
    next = 0;
  function sound(row, when) {
    if (!ac || ac.state !== 'running') return;
    const osc = ac.createOscillator(),
      gain = ac.createGain(),
      len = [0.19, 0.075, 0.038][row];
    osc.type = ['sine', 'triangle', 'square'][row];
    const frequency = [145, 615, 3890][row];
    osc.frequency.setValueAtTime(frequency, when);
    osc.frequency.exponentialRampToValueAtTime([48, 330, 2570][row], when + len);
    gain.gain.setValueAtTime([0.16, 0.065, 0.014][row], when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + len);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(when);
    osc.stop(when + len + 0.01);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }
  for (let row = 0; row < 3; row++) {
    const y = 1.33 - row * 0.173;
    sign(root, sounds[row], -0.7, y, 0.176, 0.26, 0.106, '#313b3d', '#ecd7b5');
    for (let i = 0; i < 8; i++) {
      const mat = new T.MeshStandardMaterial({
        color: '#677574',
        roughness: 0.7,
        emissive: colours[row],
        emissiveIntensity: 0
      });
      const key = new T.Mesh(new T.BoxGeometry(0.128, 0.119, 0.075), mat);
      key.position.set(-0.42 + i * 0.165, y, 0.205);
      root.add(key);
      const note = { key, on: row === 0 ? i % 4 === 0 : row === 1 ? i === 4 : i % 2 === 0, row, step: i };
      keys.push(note);
      bind(key, 'jammin-' + row + '-' + i, () => {
        note.on = !note.on;
        wake();
      });
    }
  }
  sign(root, 'Jammin’', -0.41, 1.52, 0.178, 0.72, 0.16, '#302e36', '#f6d69d');
  const play = sign(root, 'Play loop', 0.49, 1.52, 0.18, 0.61, 0.151, '#385548', '#f4e3b6'),
    on = lettering('Stop loop', '#704939', '#ffdfb4'),
    off = play.material.map;
  function stop() {
    playing = false;
    play.material.map = off;
    beat = 0;
  }
  bind(play, 'jammin-transport', () => {
    if (playing) stop();
    else {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) {
        ac ??= new Audio();
        ac.resume().catch(() => {});
      }
      playing = true;
      beat = 0;
      next = 0;
      play.material.map = on;
    }
    wake();
  });
  finish(root, wood, material);
  return {
    stop,
    tick(time, eye) {
      if (playing && Math.hypot(eye.x - root.position.x, eye.z - root.position.z) > 4.4) stop();
      if (playing && time >= next) {
        for (const note of keys) if (note.on && note.step === beat) sound(note.row, ac?.currentTime || 0);
        beat = (beat + 1) % 8;
        next = time + 155;
      }
      for (const { key, on, step } of keys) {
        const live = playing && step === (beat + 7) % 8;
        key.material.emissiveIntensity = on ? (live ? 1.18 : 0.53) : live ? 0.14 : 0;
        key.position.z = on ? 0.194 : 0.212;
      }
      return playing;
    }
  };
}

function playTables(parent, material, clock) {
  function table(x, z, label, actionText) {
    const root = new T.Group();
    root.position.set(x, 0.065, z);
    root.rotation.y = -Math.PI / 2;
    parent.add(root);
    const b = solids();
    for (const a of [-1, 1]) for (const d of [-1, 1]) b.box(a * 0.56, 0.44, d * 0.56, 0.1, 0.88, 0.1, walnut);
    b.box(0, 0.91, 0, 1.47, 0.15, 1.47, walnut);
    b.box(0, 0.64, 0.65, 1.43, 0.44, 0.09, '#41554e');
    sign(root, label, 0, 0.7, 0.706, 1.35, 0.18, '#41554e', '#f2d6a1');
    sign(root, actionText, 0, 0.51, 0.707, 1.3, 0.135, '#e8dabe', '#324840');
    finish(root, b, material);
    return root;
  }
  const chess = table(12.62, 10.3, 'Chess 2.0', 'Explode / rebuild');
  const pieces = [],
    checker = solids();
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const x = (c - 3.5) * 0.153,
        z = (r - 3.5) * 0.153;
      checker.box(x, 1, z, 0.152, 0.036, 0.152, (c + r) % 2 ? '#72583d' : '#ead5aa');
      if (r > 1 && r < 6) continue;
      const shape = solids(),
        color = r < 2 ? '#e4d7bd' : '#344444',
        pawn = r === 1 || r === 6;
      const h = pawn ? 0.14 : [0.19, 0.22, 0.24, 0.29, 0.3, 0.24, 0.22, 0.19][c];
      shape.cylinder(0, 0.023, 0, 0.049, 0.067, 0.046, color, 10);
      shape.cylinder(0, h * 0.48, 0, 0.026, 0.043, h * 0.65, color, 10);
      if (pawn || c === 2 || c === 5) shape.lump(0, h * 0.86, 0, 0.044, 0.052, 0.044, color, 0, 1);
      else shape.cylinder(0, h * 0.85, 0, 0.053, 0.039, h * 0.24, color, c === 1 || c === 6 ? 3 : 6);
      const p = finish(chess, shape, material);
      p.position.set(x, 1.02, z);
      pieces.push({ p, x, z, h });
    }
  finish(chess, checker, material);
  let spread = 0,
    target = 0;
  bind(chess, 'toy-chess', () => {
    target = 1 - target;
    clock.wake();
  });
  const pot = table(12.62, 21.5, 'Smart Pot', 'Water the plant');
  const clay = solids();
  clay.cylinder(0, 1.18, 0, 0.31, 0.23, 0.39, canopy, 14);
  clay.cylinder(0, 1.39, 0, 0.32, 0.32, 0.1, '#c88a5e', 14);
  clay.cylinder(0, 1.444, 0, 0.29, 0.29, 0.02, '#59493b', 14);
  finish(pot, clay, material);
  const plant = new T.Group();
  plant.position.y = 1.45;
  pot.add(plant);
  const leaves = solids();
  leaves.rod([0, 0, 0], [0.03, 0.59, 0.02], 0.024, '#627b4d');
  for (let i = 0; i < 8; i++) {
    const a = i * 2.35;
    leaves.lump(
      Math.cos(a) * 0.1,
      0.12 + 0.048 * i,
      Math.sin(a) * 0.1,
      0.17,
      0.05,
      0.1,
      ['#9caa50', '#679055'][i % 2],
      a,
      1
    );
  }
  leaves.lump(0.03, 0.63, 0.02, 0.095, 0.085, 0.095, '#e9b33f', 0, 1);
  finish(plant, leaves, material);
  const gauge = sign(pot, 'Soil · dry', 0, 1.15, 0.33, 0.49, 0.14, '#483f39', '#f9d99d');
  const watered = lettering('Watered', '#36594c', '#e7f0bc');
  const dry = gauge.material.map;
  let wet = 0,
    wateredAt = -Infinity,
    dryTimer;
  bind(pot, 'toy-smartpot', () => {
    wateredAt = performance.now();
    clearTimeout(dryTimer);
    dryTimer = setTimeout(clock.wake, 9510);
    clock.wake();
  });
  return (time, dt, calm) => {
    const wateredNow = time - wateredAt < 9500,
      goal = wateredNow ? 1 : 0;
    const t = calm ? 1 : 1 - Math.exp(-dt / 260);
    spread += (target - spread) * t;
    wet += (goal - wet) * t;
    for (const { p, x, z, h } of pieces) {
      p.position.set(x * (1 + spread * 1.15), 1.02 + spread * (0.43 + h), z * (1 + spread * 1.15));
      p.rotation.z = spread * x * 0.91;
      p.rotation.y = spread * z * 2.1;
    }
    plant.scale.set(1 + 0.22 * wet, 0.52 + 0.72 * wet, 1 + 0.22 * wet);
    plant.rotation.z = (1 - wet) * 0.3;
    gauge.material.map = wateredNow ? watered : dry;
    return Math.abs(target - spread) > 0.001 || Math.abs(goal - wet) > 0.001;
  };
}

export function buildGrounds(parent, open, redraw) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: T.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 yardSurface;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nyardSurface=position;');
    shader.fragmentShader =
      'varying vec3 yardSurface;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 p=yardSurface;
      float grain=fract(sin(dot(floor(p*126.),vec3(19.73,43.53,7.19)))*13456.7);
      float wash=sin(p.x*6.4+p.z*1.7)*sin(p.y*8.6+p.z*5.2);
      diffuseColor.rgb*=.94+.08*grain+.033*wash;
    `
      );
  };
  projectWall(area(parent, sites.projects), material, open, redraw);
  garage(area(parent, sites.skills), material, open, redraw);
  const ripple = citrusGarden(area(parent, sites.garden), material);
  readingLibrary(area(parent, sites.library), material);
  const b = solids(),
    rand = seeded(902);
  // A low, dry-stone boundary frames the southern view across the valley.
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 61; i++) {
      const x = (i - 30) * 0.6 + (row % 2) * 0.27,
        z = 36.8 + 0.65 * Math.sin(x * 0.11);
      b.box(x, 0.15 + row * 0.21, z, 0.57, 0.195, 0.38, ['#b4a58c', '#ad9d85', '#cbb497'][(i + 2 * row) % 3], [
        0,
        -0.07 * Math.cos(x * 0.11),
        0
      ]);
    }
  // The paths meet the original stepping stones at the mailbox, then loop behind the visitor.
  function path(x, z, w, d) {
    b.box(x, 0.032, z, w, 0.049, d, '#afa28b');
    const along = w > d,
      len = Math.max(w, d);
    for (let v = -len / 2 + 0.63; v < len / 2; v += 1.36) {
      b.box(
        x + (along ? v : 0),
        0.059,
        z + (along ? 0 : v),
        along ? 0.85 : 1.55,
        0.022,
        along ? 1.55 : 0.85,
        rand() > 0.5 ? '#c3b49a' : '#cabea9',
        [0, (rand() - 0.5) * 0.075, 0]
      );
    }
  }
  for (const side of [-1, 1]) {
    path(side * 5.15, -1.85, 1.81, 10.45);
    path(side * 9.39, 8, 4.1, 2.01);
  }
  path(0, -6.14, 11.86, 1.78);
  // Shutter hardware and small linen panes give the back of the cottage a lived-in face.
  for (const x of [-1.76, 1.58]) {
    b.box(x, 1.8, -2.7, 1.16, 1.48, 0.11, walnut);
    b.box(x, 1.8, -2.77, 0.98, 1.25, 0.04, '#dcba88');
    b.box(x, 1.8, -2.802, 0.048, 1.25, 0.033, walnut);
    b.box(x, 1.82, -2.802, 0.99, 0.049, 0.033, walnut);
    for (const a of [-1, 1]) {
      b.box(x + a * 0.83, 1.8, -2.72, 0.44, 1.4, 0.077, green);
      for (let j = 0; j < 7; j++) b.box(x + a * 0.83, 1.29 + j * 0.16, -2.77, 0.35, 0.052, 0.049, '#778773');
    }
    b.box(x, 1.05, -2.76, 1.25, 0.13, 0.3, limestone);
  }
  path(-10, 22.65, 2.4, 5.9);
  path(10.5, 25.4, 2.4, 5.7);
  path(-8.2, 19.5, 15, 2.8);
  path(7.7, 19.5, 14.4, 2.8);
  path(0.8, 25.9, 2.8, 11);
  path(0, 28.2, 22, 2.6);
  for (const [x, z] of [
    [-5.6, 21.1],
    [5.6, 21.1],
    [-10, 17.9],
    [8.6, 27],
    [-3.4, 27],
    [2.65, 24.8]
  ]) {
    b.cylinder(x, 0.34, z, 0.07, 0.098, 0.64, green);
    b.cylinder(x, 0.68, z, 0.108, 0.102, 0.14, '#fbd296', 8);
    b.cylinder(x, 0.79, z, 0.035, 0.15, 0.09, walnut, 8);
    const lampMesh = new T.Mesh(
      new T.CylinderGeometry(0.107, 0.102, 0.136, 8),
      new T.MeshBasicMaterial({ color: '#ffdc9a' })
    );
    lampMesh.position.set(x, 0.68, z);
    parent.add(lampMesh);
  }
  // Enamel fingers on the lane point to the two collections on either side.
  const finger = new T.Group();
  finger.position.set(2.85, 0, 17.09);
  finger.rotation.y = -0.2;
  parent.add(finger);
  const post = solids();
  post.box(0, 0.98, 0, 0.12, 1.96, 0.12, walnut);
  post.cylinder(0, 0.11, 0, 0.14, 0.18, 0.22, mortar);
  for (const [text, x, y, paint] of [
    ['Project wall  →', 0.32, 1.85, '#485b55'],
    ['←  Skills garage', -0.31, 1.55, '#455e61']
  ]) {
    post.box(x, y, 0.035, 1.57, 0.275, 0.08, brass);
    sign(finger, text, x, y, 0.081, 1.53, 0.252, paint, '#fff0c8');
  }
  finish(finger, post, material);
  // A catenary of warm bulbs ties the two southern pavilions together at dusk.
  const bulbMaterial = new T.MeshBasicMaterial({ color: '#ffe2a5' });
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(0.047, 8, 6), bulbMaterial, 27);
  const matrix = new T.Matrix4();
  let bulb = 0;
  const poles = [
    [-15.4, 24.5],
    [-5.0, 25.1],
    [4.4, 25.5],
    [14.5, 25.8]
  ];
  for (const [x, z] of poles) b.cylinder(x, 1.94, z, 0.059, 0.089, 3.86, walnut, 8);
  for (let j = 1; j < poles.length; j++) {
    const [a, c] = poles[j - 1],
      [d, e] = poles[j];
    let prev = [a, 3.82, c];
    for (let i = 1; i <= 20; i++) {
      const t = i / 20,
        x = a + (d - a) * t,
        z = c + (e - c) * t,
        y = 3.82 - 0.65 * 4 * t * (1 - t);
      b.rod(prev, [x, y, z], 0.013, charcoal, 5);
      prev = [x, y, z];
      if (i % 2 === 0 && i < 20) {
        b.rod(prev, [x, y - 0.095, z], 0.014, charcoal, 5);
        bulbs.setMatrixAt(bulb++, matrix.makeTranslation(x, y - 0.125, z));
      }
    }
  }
  parent.add(bulbs);
  finish(parent, b, material);
  // A warm pool of light belongs to each destination. Static architecture shares one material.
  for (const [key, height, intensity, tint] of [
    ['projects', 3.4, 68, '#ffe1b3'],
    ['skills', 2.45, 34, '#d5ebe4'],
    ['garden', 2.8, 42, '#ffe2a5'],
    ['library', 2.3, 32, '#ffdb98']
  ]) {
    const p = groundPoint(sites[key], 0, 2.4),
      light = new T.PointLight(tint, intensity, 14, 2);
    light.position.set(p.x, height, p.z);
    parent.add(light);
  }
  const advanceToys = playTables(parent, material, { wake: redraw });
  const drums = drumMachine(parent, material, redraw);
  return {
    stop: drums.stop,
    advance(time, dt, calm, eye) {
      ripple(calm ? 0 : time);
      const playing = drums.tick(time, eye);
      return advanceToys(time, dt, calm) || playing;
    }
  };
}
