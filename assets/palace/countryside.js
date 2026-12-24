import * as T from './vendor/three.module.min.js';
import { solids, seeded } from './geometry.js';
import { nightSky } from './night.js';
import { makeHouse } from './model.js';
import { harbor } from './harbor.js';
import { valley, fireflies } from './valley.js';
import { orchard } from './orchard.js';
import { buildPatio } from './patio.js';
import { onFloor } from './walk-floor.js';
import {
  attach,
  brass,
  bronze,
  garland,
  lantern,
  slab,
  stoneFinish,
  tau,
  villageLights,
  villageMood
} from './village-kit.js';

function land(parent, kit) {
  const rand = seeded(7097);
  const meadow = new T.PlaneGeometry(130, 130, 78, 78);
  meadow.rotateX(-Math.PI / 2);
  const pos = meadow.attributes.position,
    t = new T.Color(),
    cols = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i) + 14;
    const rise = T.MathUtils.smoothstep(Math.hypot(x, z - 14), 24.8, 46);
    const inlet = T.MathUtils.smoothstep(z, 34.3, 36.3) * (1 - T.MathUtils.smoothstep(Math.abs(x), 18, 25));
    pos.setXYZ(i, x, 0.018 + rise * (0.5 + 1.23 * Math.sin(0.31 * x) * Math.cos(0.15 * z)) - 9 * inlet, z);
    const streak = 0.5 + 0.24 * Math.cos(x * 1.35 - z * 0.6) + 0.19 * Math.sin(0.51 * z) + 0.15 * rand();
    t.set('#173844').lerp(new T.Color('#538153'), streak);
    cols.push(t.r, t.g, t.b);
  }
  meadow.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  meadow.computeVertexNormals();
  const field = new T.Mesh(meadow, kit.material);
  field.receiveShadow = true;
  parent.add(field);
  // A low, dry-stone parapet around the southern side of the orchard.
  const ledge = solids();
  for (const [x, z, n, yaw] of [
    [0, 34.9, 48, 0],
    [0, -8.4, 26, 0],
    [-20, 14, 55, Math.PI / 2],
    [19.1, 14, 55, Math.PI / 2]
  ]) {
    for (let i = 0; i < n; i++) {
      const offset = (i + 0.5 - n / 2) * 0.75;
      const xx = x + Math.cos(yaw) * offset,
        zz = z + Math.sin(yaw) * offset;
      const courses = z === 34.9 && Math.abs(xx) < 1.751 ? 2 : 3;
      for (let j = 0; j < courses; j++)
        slab(
          ledge,
          xx,
          0.13 + j * 0.23,
          zz,
          0.735,
          0.219,
          0.46,
          0.046,
          ['#ab8178', '#c0a184', '#a19188'][(i + j * 2) % 3],
          yaw
        );
      slab(ledge, xx, 0.043 + courses * 0.23, zz, 0.741, 0.092, 0.52, 0.025, '#e5bf98', yaw);
    }
  }
  attach(parent, ledge, kit.material);
}

function paths(parent, kit) {
  const b = solids(),
    rand = seeded(1914);
  const rock = ['#cbb195', '#bfa197', '#d6b694', '#b59682', '#d6b8a5'];
  const stone = () => rock[Math.floor(rand() * rock.length)];
  // The straight crossings are made of short courses with a broken bond.
  function path(x, z, w, d, y = 0.054) {
    const along = w > d,
      len = Math.max(w, d),
      width = Math.min(w, d);
    const count = Math.round(len / 0.76);
    b.box(x, y - 0.026, z, w, 0.049, d, '#725e60');
    for (let i = 0; i < count; i++) {
      const v = len * ((i + 0.5) / count - 0.5);
      const n = i % 2 === 0 && width > 1.5 ? 3 : 2;
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5 - n / 2) * width) / n;
        slab(
          b,
          x + (along ? v : u),
          y - 0.012,
          z + (along ? u : v),
          (along ? len / count : width / n) - 0.017,
          0.043,
          (along ? width / n : len / count) - 0.017,
          0.052,
          stone(),
          (rand() - 0.5) * 0.032
        );
      }
    }
  }
  for (const side of [-1, 1]) {
    path(side * 5.15, -1.23, 1.81, 10.05);
    path(side * 9.39, 8, 4.1, 2.01);
  }
  path(0, -6.14, 11.86, 1.78, 0.057);
  path(-10, 22.69, 2.48, 5.1, 0.048);
  path(10.43, 25.39, 2.46, 5.47, 0.05);
  path(-8.14, 19.5, 13.07, 2.48);
  path(7.13, 19.5, 11.82, 2.48);
  path(0.1, 26.83, 2.62, 7.23, 0.055);
  path(0, 28.2, 22, 2.55, 0.059);
  function centre(z) {
    return -0.41 + 0.49 * Math.sin((z - 10) * 0.51);
  }
  // Uneven limestone forecourt, still leaving gaps for tiny flowers and gravel.
  for (let i = 0; i < 16; i++) {
    const z = 12.8 + i * 0.682,
      x = centre(z);
    const divide = 0.34 + rand() * 0.31,
      w = 1.26 + rand() * 0.084;
    slab(b, x, 0.046, z, w * 2.07, 0.064, 0.787, 0.17, '#896d5b', 0.06 * Math.sin(i));
    for (let j = 0; j < 2; j++) {
      const width = 2 * w * (j ? 1 - divide : divide);
      const px = x + (j ? w - width / 2 : width / 2 - w);
      slab(
        b,
        px,
        0.071 + rand() * 0.003,
        z,
        width - 0.032,
        0.058,
        0.643 + rand() * 0.015,
        0.069 + rand() * 0.04,
        stone(),
        (rand() - 0.5) * 0.06
      );
    }
    for (const s of [-1, 1]) {
      const px = x + s * (w + 0.085);
      slab(
        b,
        px,
        0.061,
        z,
        0.152,
        0.093,
        0.642,
        0.04,
        rand() < 0.6 ? '#95664d' : '#d09167',
        0.09 * Math.sin(i)
      );
      if (z > 18 && z < 20.82) continue;
      for (let j = 0; j < 12; j++) {
        const u = px + s * (0.088 + rand() * 0.83),
          v = z + (rand() - 0.5) * 0.72;
        kit.flora.tuft(u, 0.025, v, 0.12 + rand() * 0.34, j % 5 === 0, rand() > 0.42);
      }
      if (i % 4 === 0) {
        const ax = px + 0.231 * s;
        b.cylinder(ax, 0.21, z, 0.042, 0.063, 0.366, bronze);
        b.cylinder(ax, 0.382, z, 0.093, 0.079, 0.047, brass);
        lantern(b, kit.lamps, ax, 0.548, z, 0.74);
        kit.glow(ax, 0.548, z, 2.38, '#ff9348', 0.8);
        kit.pool(ax, z, 2.28, 2.28, '#ff983e', 0.87);
        kit.shade(ax, z, 0.21, 0.23);
      }
    }
  }
  for (const [x, z] of [
    [-5.6, 21.13],
    [5.6, 21.13],
    [-9.96, 17.87],
    [7.15, 26.59],
    [-3.4, 26.74],
    [1.84, 24.8],
    [5, -7.2],
    [-5, -7.2],
    [-6.3, 1],
    [6.3, 1]
  ]) {
    b.cylinder(x, 0.414, z, 0.057, 0.092, 0.813, '#284446', 8);
    b.cylinder(x, 0.81, z, 0.19, 0.103, 0.08, brass);
    lantern(b, kit.lamps, x, 1.064, z, 1.17);
    kit.glow(x, 1.064, z, 2.37, '#ffc156', 0.72);
    kit.pool(x, z, 3.8, 3.2, '#ff9b4f', 0.94);
  }
  const poles = [
    [-16, 4.62, 24.4],
    [-5, 4.22, 25.15],
    [4.4, 5.57, 25.57],
    [15.4, 5.63, 25.85]
  ];
  for (const [x, y, z] of poles) b.cylinder(x, y / 2, z, 0.046, 0.086, y, bronze);
  for (let i = 1; i < poles.length; i++)
    garland(b, kit.lamps, kit.glow, poles[i - 1], poles[i], 0.97, 10, 0.072);
  attach(parent, b, kit.material);
}

function greenery(kit) {
  const flora = kit.flora,
    rand = seeded(6034);
  const trees = [
    [-6, 16.3, 1.84],
    [6.5, 16.72, 1.71],
    [-4.92, 22.72, 1.53],
    [5.59, 22.47, 1.64],
    [-9, 3.4, 1.61],
    [9.3, 3.68, 1.58],
    [-9.41, 12.76, 1.23],
    [9.5, 11.44, 1.22],
    [-11, -3.9, 1.74],
    [9.2, -4.7, 1.89],
    [3.5, -11, 1.32],
    [-15, 22.7, 1.4],
    [3.34, 33.3, 1.39],
    [-3.29, 33.51, 1.33]
  ];
  for (const [x, z, s] of trees) flora.tree(x, z, s);
  for (const [x, z, s] of [
    [-7.9, 0.45, 2.12],
    [13.2, 1.48, 1.9],
    [-6.92, -9.6, 1.79],
    [-16, 32.2, 2.2],
    [15.4, 31.7, 1.8]
  ])
    flora.tree(x, z, s, 'pine');
  for (const [x, z, h] of [
    [-5.11, -8.8, 8.52],
    [5.83, -7.97, 7.67],
    [-6.74, -0.7, 6.52],
    [6.69, 0.67, 7.61],
    [-8, 6, 6.55],
    [8, 5.52, 6.84],
    [-3.94, 15.92, 4.97],
    [4.42, 14.6, 5.4],
    [4.1, 29, 6],
    [-4.16, 31, 5.6],
    [-18.8, 21, 6.2],
    [15.56, 26.8, 5.78],
    [18.54, 6, 6.33],
    [-19.51, 4, 5.47]
  ])
    flora.cypress(x, z, h);
  for (let i = 0; i < 86; i++) {
    const a = (i / 86) * tau,
      r = 24 + rand() * 11;
    const x = r * Math.sin(a),
      z = 14 + r * Math.cos(a);
    if ((Math.abs(x) < 4 && z < 0) || (z > 34 && Math.abs(x) < 18)) continue;
    if (i % 3 === 0) flora.cypress(x, z, 3.55 + rand() * 3.85);
    else
      for (let j = 0; j < 4; j++)
        flora.spray(
          x + rand() * 2.5,
          1.7 + rand() * 1.32,
          z + rand(),
          3.18,
          ['#172f4a', '#1a394f', '#1c4356', '#224955'],
          4
        );
  }
  for (const s of [-1, 1]) {
    flora.bed(s * 5.36, 15.65, 5.22, 3.12, 0.4);
    flora.bed(s * 5.98, 22.66, 4.36, 3.48, 0.45, 0.025, true);
    flora.bed(s * 8.98, 4.53, 1.94, 3.74, 0.395);
    flora.bed(s * 6.86, -1.11, 1.67, 9.34, 0.4);
    flora.bed(s * 2.61, 24.07, 1.11, 5.37, 0.3);
  }
  for (let i = 0; i < 5600; i++) {
    const x = rand() * 45 - 22,
      z = rand() * 46 - 10;
    if (
      onFloor('patio', x, z) ||
      (Math.abs(x) < 4.4 && z < 4.2) ||
      (z > 23 && Math.abs(x) < 16) ||
      (x > 10 && z > 5 && z < 25) ||
      (x < -11 && z > 5 && z < 19)
    )
      continue;
    flora.tuft(x, 0.025, z, 0.18 + rand() * 0.3, i % 9 === 0, i % 5 === 0);
  }
}

export function countryside(economy = false) {
  const group = new T.Group(),
    sky = nightSky();
  const mood = villageMood();
  const kit = {
    mood,
    ...stoneFinish(economy, mood),
    ...villageLights(group, mood),
    elapsed: sky.uniforms.elapsed
  };
  kit.flora = orchard(group, kit);
  group.add(sky.mesh);
  valley(group, kit);
  land(group, kit);
  paths(group, kit);
  greenery(kit);
  const drift = harbor(group, kit);
  const cottage = new T.Group();
  cottage.userData.place = 'patio';
  group.add(cottage);
  const door = makeHouse(cottage, kit);
  const patio = buildPatio(group, kit);
  const lamp = new T.PointLight('#ffbb78', 10, 9, 2);
  lamp.position.set(-0.58, 2.53, 4.09);
  group.add(lamp);
  fireflies(group, kit);
  return { group, sky, kit, drift, door, ...patio };
}

export function lightCountry(setting, hemi, key, fill, seconds) {
  const clear = setting.sky.advance(seconds);
  setting.drift(seconds);
  hemi.intensity = 0.61 + clear * 0.08;
  key.intensity = 0.75 + 0.38 * clear;
  fill.intensity = 0.28 + 0.13 * clear;
}
