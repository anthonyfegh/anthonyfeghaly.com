import * as T from './vendor/three.module.min.js';
import { items, buildItem } from './items/index.js';
import { gardenLight } from './garden-light.js';
import { exhibits } from './garden-path.js';
import { solids, seeded } from './geometry.js';
import { attach, brass, bronze, cedar, garland, lantern, limestone, pot, slab } from './village-kit.js';

function mail(parent, kit) {
  const spot = exhibits.mailbox;
  const post = buildItem(
    items.find((entry) => entry.id === 'mailbox'),
    kit.material
  );
  post.position.set(spot.x, spot.base, spot.z);
  post.rotation.y = spot.yaw;
  post.userData.reachMark = spot;
  parent.add(post);
  kit.shade(spot.x, spot.z, 0.65, 0.59);
  kit.pool(spot.x, spot.z + 0.4, 2.38, 1.88, '#ff9348', 0.78);
  const postLight = gardenLight(parent, kit.material, {
    x: spot.x + 0.47,
    z: spot.z + 0.85,
    y: 0.071,
    aim: [spot.x + 0.05, 1.26, spot.z + 0.12],
    color: '#ffc189',
    power: 16
  });
  postLight(1);
  return post;
}

function walls(parent, kit) {
  const b = solids(),
    rand = seeded(3902);
  function wall(x, z, d, along) {
    for (let j = 0; j < 3; j++) {
      const n = j === 1 ? Math.round(d / 0.62) : Math.round(d / 0.76);
      for (let i = 0; i < n; i++) {
        const step = d / n,
          alongCenter = (i + 0.5 - n / 2) * step;
        slab(
          b,
          x + (along ? alongCenter : 0),
          0.118 + j * 0.184,
          z + (along ? 0 : alongCenter),
          along ? step - 0.009 : 0.413,
          0.185,
          along ? 0.413 : step - 0.009,
          0.039,
          limestone[Math.floor(rand() * 5)],
          (rand() - 0.5) * 0.05
        );
      }
    }
    slab(b, x, 0.592, z, along ? d + 0.05 : 0.49, 0.11, along ? 0.49 : d + 0.05, 0.037, '#efd2ab');
    kit.shade(x, z, along ? d * 0.94 : 0.73, along ? 0.73 : d * 0.94, 0.62);
  }
  for (const s of [-1, 1]) {
    wall(s * 4.86, 12.49, 5.51, true);
    wall(s * 7.61, 10.81, 2.97, false);
    wall(s * 7.61, 4.55, 4.43, false);
    for (const x of [s * 2.08, s * 7.54]) {
      b.box(x, 0.552, 12.49, 0.54, 1.054, 0.54, '#ceac87');
      for (let j = 0; j < 4; j++) slab(b, x, 0.19 + j * 0.238, 12.49, 0.56, 0.231, 0.56, 0.033, limestone[j]);
      slab(b, x, 1.064, 12.49, 0.68, 0.131, 0.68, 0.031, limestone[1]);
      lantern(b, kit.lamps, x, 1.42, 12.49, 1.35);
      kit.glow(x, 1.42, 12.49, 3.54, '#ff9137', 0.94);
      kit.pool(x, 12.52, 3.26, 2.94, '#ff7b32', 0.88);
    }
    kit.flora.vine(s * 4.64, 0.76, 12.71, 4.6, 0.64, 0.34);
    kit.flora.bed(s * 4.88, 13.43, 5.1, 0.92, 0.38, 0.032, true);
    kit.flora.bed(s * 6.92, 5.32, 0.93, 2.87, 0.31, 0.16, true);
    const x = s * 5.13;
    for (const z of [3.47, 11.38]) {
      const top = pot(b, x, 0.16, z, 0.47);
      kit.flora.spray(x, top + 0.27, z, 0.96);
      kit.flora.vine(x, top + 0.37, z, 1.12, 0.74, 0.56);
      kit.shade(x, z, 0.97, 0.94);
    }
  }
  for (const side of [-1, 1]) {
    for (const x of [side * 7.41, side * 3.94]) {
      b.cylinder(x, 2.03, 3.01, 0.058, 0.094, 3.77, cedar);
      b.cylinder(x, 3.96, 3.01, 0.082, 0.062, 0.1, brass);
    }
    const a = side * 7.43;
    b.cylinder(a, 2.01, 12.48, 0.052, 0.082, 3.93, bronze);
    garland(b, kit.lamps, kit.glow, [a, 3.97, 12.48], [a, 3.86, 3.01], 0.85, 10, 0.064);
    garland(b, kit.lamps, kit.glow, [side * 3.9, 3.85, 3.02], [a, 3.96, 12.48], 1.12, 10, 0.056);
  }
  attach(parent, b, kit.material);
}

function court(parent, kit) {
  const b = solids(),
    rand = seeded(8615);
  b.box(0, 0.075, 7.44, 15.3, 0.142, 10.15, '#99766e');
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 11; j++) {
      const x = (i - 9.5) * 0.763,
        z = 2.84 + j * 0.92;
      slab(b, x, 0.126, z, 0.751, 0.063, 0.906, 0.026, limestone[Math.floor(rand() * 5)]);
    }
  // Twin rows of glazed encaustic tiles lead straight to the front step.
  for (const s of [-1, 1]) {
    const x = 1.812 * s;
    b.box(x, 0.159, 7.918, 0.325, 0.01, 9.12, '#185769');
    for (let i = 0; i < 29; i++) {
      const z = 3.54 + 0.311 * i;
      b.box(x, 0.166, z, 0.204, 0.01, 0.204, '#f3c586', [0, 0.785, 0]);
      b.box(x, 0.172, z, 0.123, 0.007, 0.123, '#437e8c');
      b.box(x, 0.177, z, 0.054, 0.007, 0.054, '#ffe3a3', [0, 0.785, 0]);
    }
  }
  attach(parent, b, kit.material);
  walls(parent, kit);
  // A soft spill across the wool comes from two lanterns at the gate.
  const runnerLight = new T.PointLight('#ffca8a', 9, 8, 2);
  runnerLight.name = 'runner'; // the night shift borrows this one for its lantern
  runnerLight.position.set(0.13, 2.66, 8.48);
  parent.add(runnerLight);
  const rug = buildItem(
    items.find((entry) => entry.id === 'olivio'),
    kit.material
  );
  const spot = exhibits.olivio;
  rug.userData.reachMark = spot;
  rug.position.set(spot.x, spot.base, spot.z);
  parent.add(rug);
  return rug;
}

export function buildPatio(parent, kit) {
  const mailbox = mail(parent, kit),
    rug = court(parent, kit);
  return { rug, items: [mailbox, rug] };
}
