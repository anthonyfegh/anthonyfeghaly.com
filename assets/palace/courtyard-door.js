import * as T from './vendor/three.module.min.js';
import { solids, seeded } from './geometry.js';
import { attach, pivot, jambs } from './door-joinery.js';

const iron = '#46433c',
  brass = '#bd9656';
// Geometry is authored in hinge coordinates. A scrub and a reverse pass
// evaluate precisely the same pose as playback.
function parts() {
  const stone = solids(),
    leaf = solids(),
    handle = solids();
  const random = seeded(5721);
  jambs(stone, 0.63, 2.26);
  leaf.box(0.62, 1.09, -0.015, 1.24, 2.18, 0.085, '#394e48');
  for (let i = 0; i < 8; i++) {
    const x = (i + 0.5) * 0.155;
    leaf.box(x, 1.093, 0.042, 0.149, 2.18, 0.052, ['#5a7768', '#648170', '#527061', '#718877'][i % 4]);
    for (let j = 0; j < 11; j++) {
      const y = 0.04 + random() * 2.06,
        len = Math.min(0.09 + random() * 0.23, 2.18 - y);
      leaf.box(
        x + (random() - 0.5) * 0.124,
        y + len / 2,
        0.069,
        0.002 + random() * 0.004,
        len,
        0.003,
        j % 4 === 0 ? '#ada185' : '#496758'
      );
    }
  }
  for (const y of [0.23, 1.65, 2.01]) {
    leaf.box(0.62, y, -0.078, 1.18, 0.095, 0.055, '#78674e');
    leaf.box(0.22, y, 0.077, 0.42, 0.04, 0.016, iron);
    for (const x of [0.06, 0.21, 0.38]) leaf.lump(x, y, 0.089, 0.012, 0.012, 0.006, '#ac9272');
    leaf.cylinder(0.002, y, 0.001, 0.038, 0.038, 0.14, iron, 12);
  }
  leaf.rod([0.13, 0.31, -0.116], [1.11, 1.56, -0.116], 0.044, '#766650', 4);
  leaf.box(1.075, 1.05, 0.081, 0.093, 0.23, 0.023, iron);
  handle.rod([0, 0, 0], [0, 0, 0.068], 0.02, brass);
  handle.rod([0, 0, 0.068], [-0.17, 0, 0.068], 0.023, brass, 12);
  return { stone, leaf, handle };
}

const hingeAt = [-0.62, 0.057, -0.02],
  leverAt = [1.075, 1.09, 0.106];
const step = T.MathUtils.smoothstep;
export function courtyardDoor(material) {
  const { stone, leaf, handle } = parts(),
    root = new T.Group();
  attach(root, stone, material);
  const hinge = pivot(root, ...hingeAt);
  attach(hinge, leaf, material);
  const lever = pivot(hinge, ...leverAt);
  attach(lever, handle, material);
  root.setOpening = (t) => {
    lever.rotation.z = 0.43 * (step(t, 0, 0.13) - step(t, 0.28, 0.52));
    hinge.rotation.y = 1.57 * step(t, 0.12, 0.98);
  };
  return root;
}

// The intro needs baked triangles in house coordinates; the installed door
// uses the very same closed pose, then takes over with its working joints.
export function fitHouseDoor(object) {
  object.position.set(0, 0.404, 2.408);
  object.scale.set(0.54 / 0.63, 0.95, 0.9);
  object.updateMatrixWorld(true);
  return object;
}
export function closedDoorSurfaces() {
  const { stone, leaf, handle } = parts();
  const house = fitHouseDoor(new T.Object3D());
  const hinge = pivot(house, ...hingeAt),
    lever = pivot(hinge, ...leverAt);
  house.updateMatrixWorld(true);
  for (const [part, joint] of [
    [stone, house],
    [leaf, hinge],
    [handle, lever]
  ]) {
    for (const { geometry } of part.surfaces) geometry.applyMatrix4(joint.matrixWorld);
  }
  return [...stone.surfaces, ...leaf.surfaces, ...handle.surfaces];
}
