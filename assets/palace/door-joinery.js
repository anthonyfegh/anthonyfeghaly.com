import * as T from './vendor/three.module.min.js';
import { staticMesh } from './geometry.js';

export function attach(parent, batch, material) {
  const mesh = staticMesh(batch, material);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
export function pivot(parent, x, y, z) {
  const group = new T.Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}
export function jambs(batch, half, height, arched = false) {
  const width = 0.18;
  for (const sign of [-1, 1]) {
    const x = sign * (half + width / 2);
    batch.box(x, height / 2, 0, width - 0.01, height, 0.27, '#998e7c');
    for (let i = 0; i < 7; i++) {
      const row = height / 7;
      batch.box(
        x,
        (i + 0.5) * row,
        0.003,
        width + (i === 0 ? 0.045 : 0),
        row - 0.009,
        0.31,
        ['#cebea4', '#d6c6a9', '#c5b69d', '#ddcdb0'][i % 4]
      );
    }
  }
  batch.box(0, 0.027, 0.04, 2 * (half + width) + 0.13, 0.054, 0.49, '#aaa08c');
  if (!arched) {
    batch.box(0, height + 0.09, 0, half * 2 + 0.43, 0.18, 0.34, '#d6c6a9');
    batch.box(0, height + 0.197, 0, half * 2 + 0.5, 0.045, 0.37, '#b8aa91');
  }
}
