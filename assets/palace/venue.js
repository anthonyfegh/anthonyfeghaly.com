import * as T from './vendor/three.module.min.js';
import { solids, seeded } from './geometry.js';
import { groundPoint, sites } from './grounds-layout.js';
import { attach, groupAt, paintSurface, slab } from './village-kit.js';
import { panel } from './room-surfaces.js';

export function bind(mesh, id, action) {
  mesh.userData.palaceItem = id;
  mesh.userData.use = action;
  mesh.updateWorldMatrix(true, true);
  const box = new T.Box3().setFromObject(mesh),
    mid = box.getCenter(new T.Vector3()),
    size = box.getSize(new T.Vector3());
  mesh.userData.reachMark = { ...mid, width: size.x, height: size.y, depth: size.z };
  return mesh;
}

// All façades face local +Z. This lets a venue paint its lights, shadows
// and planting onto the same ground atlas as the paths and the cottage.
export function venue(parent, key, kit) {
  const site = sites[key];
  const root = groupAt(parent, site.x, 0.066, site.z, site.yaw);
  root.userData.place = key;
  const b = solids(),
    lit = solids(),
    across = Math.abs(Math.sin(site.yaw)) > 0.5;
  const point = (x, z) => groundPoint(site, x, z);
  function glow(x, y, z, ...args) {
    const p = point(x, z);
    kit.glow(p.x, y + 0.066, p.z, ...args);
  }
  function floorStamp(fn, x, z, w, d, ...args) {
    const p = point(x, z);
    fn(p.x, p.z, across ? d : w, across ? w : d, ...args);
  }
  const pool = (...args) => floorStamp(kit.pool, ...args);
  const shade = (...args) => floorStamp(kit.shade, ...args);
  function finish() {
    attach(root, b, kit.material);
    if (lit.surfaces.length) attach(root, lit, new T.MeshBasicMaterial({ vertexColors: true }), false);
  }
  function floor(w, d, center, colors = ['#ccaa9a', '#cda692', '#bda18e', '#d7b59d'], size = 0.79) {
    const m = Math.round(w / size),
      n = Math.round(d / size),
      rand = seeded(m * n + 451);
    b.box(0, -0.013, center, w, 0.036, d, '#685058');
    for (let i = 0; i < m; i++)
      for (let j = 0; j < n; j++)
        slab(
          b,
          ((i + 0.5 - m / 2) * w) / m,
          0.004,
          center + ((j + 0.5 - n / 2) * d) / n,
          w / m - 0.011,
          0.036,
          d / n - 0.011,
          0.032,
          colors[Math.floor(rand() * colors.length)]
        );
  }
  return { root, b, lit, kit, point, glow, pool, shade, floor, finish };
}

// One atlas per set of nameplates. Individual planes have independent UVs
// and hit targets, without allocating a canvas and texture for every label.
export function labels(count, width, height, paint) {
  const columns = Math.max(1, Math.floor(2048 / width)),
    rows = Math.ceil(count / columns);
  const texture = paintSurface(width * columns, height * rows, (g) => {
    for (let i = 0; i < count; i++) {
      g.save();
      g.translate((i % columns) * width, Math.floor(i / columns) * height);
      g.beginPath();
      g.rect(0, 0, width, height);
      g.clip();
      paint(g, width, height, i);
      g.restore();
    }
  });
  return (root, i, x, y, z, w, h) => {
    const plane = panel(root, texture, x, y, z, w, h, 0, false);
    return cropPanel(plane, columns, rows, i);
  };
}

export function cropPanel(plane, columns, rows, i, left = 0, width = 1, top = 0, height = 1) {
  const uv = plane.geometry.attributes.uv;
  for (let k = 0; k < uv.count; k++) {
    const u = 0.004 + 0.992 * uv.getX(k),
      v = 0.01 + 0.98 * uv.getY(k);
    uv.setXY(
      k,
      ((i % columns) + left + u * width) / columns,
      1 - (Math.floor(i / columns) + top + (1 - v) * height) / rows
    );
  }
  return plane;
}
