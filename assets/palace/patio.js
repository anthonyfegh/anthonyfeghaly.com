import { solids, seeded, staticMesh } from './geometry.js';

// A level court faces the facade. The center aisle leads from the lane to the
// door. Either side is usable floor for Anthony's rotating selection of work.
export const court = { left: -7.65, right: 7.65, back: 2.31, front: 12.51, gateHalfWidth: 1.7 };
export const mailboxPosition = { x: -2.25, z: 6.6 };
export const patioTargets = {
  mailbox: { x: mailboxPosition.x, y: 1.06, z: mailboxPosition.z + 0.21, width: 0.82, height: 1.55 },
  door: { x: 0, y: 1.49, z: 2.26, width: 1.05, height: 2.08 }
};

export function buildPatio(setting, material) {
  const masonry = solids(),
    random = seeded(11591);
  const { left, right, front, back } = court;
  const limestone = ['#c8b99f', '#d4c7b1', '#c4b8a4', '#cec0aa', '#c3b39c'];
  function quad(a, b, c, d, colour) {
    masonry.face([a, b, c, a, c, d], colour);
  }
  function paving(x0, z0, x1, z1, y, colour) {
    quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], colour);
  }
  masonry.box(0, 0.08, (front + back) / 2, right - left, 0.14, front - back, '#a89b84');
  // Continue the staggered flagstones at their original human scale. Two
  // strips of muted cement tile frame a clear walk to the door.
  const course = 0.85;
  const columns = Math.round((right - left) / course);
  for (let col = 0; col < columns; col++) {
    const x0 = left + col * course + 0.012,
      x1 = x0 + course - 0.024;
    let z = back + 0.01,
      row = 0;
    while (z < front - 0.018) {
      const length = col % 2 && row === 0 ? 0.54 : 1.04 + random() * 0.23;
      const end = Math.min(z + length, front - 0.01);
      const paint = limestone[Math.floor(random() * limestone.length)];
      paving(x0, z, x1, end, 0.155, paint);
      z = end + 0.016;
      row++;
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * court.gateHalfWidth;
    paving(x - 0.049, back + 0.02, x + 0.049, front - 0.02, 0.16, '#938c76');
    for (const z of [back + 1.4, front - 1.4]) {
      quad([x - 0.13, 0.164, z], [x, 0.164, z + 0.2], [x + 0.13, 0.164, z], [x, 0.164, z - 0.2], '#987564');
    }
  }

  const { x, z } = mailboxPosition,
    box = solids();
  const metal = '#834c40',
    trim = '#5d3933',
    brass = '#ba985f',
    post = '#59625a';
  box.box(x, 0.23, z, 0.4, 0.16, 0.37, '#a89980');
  box.box(x, 0.66, z, 0.13, 0.86, 0.14, post);
  box.rod([x, 0.69, z], [x, 0.97, z + 0.17], 0.035, post);
  box.box(x, 1.3, z, 0.64, 0.76, 0.44, metal);
  for (const sign of [-1, 1]) {
    box.box(x + sign * 0.17, 1.727, z, 0.38, 0.06, 0.52, trim, [0, 0, -sign * 0.29]);
    box.box(x + sign * 0.3, 1.29, z + 0.225, 0.024, 0.72, 0.02, '#b0765e');
  }
  box.box(x, 1.715, z, 0.65, 0.085, 0.44, metal);
  box.box(x, 1.31, z + 0.225, 0.53, 0.59, 0.026, '#9b6150');
  box.box(x, 1.49, z + 0.247, 0.46, 0.085, 0.018, '#302e29');
  box.box(x, 1.55, z + 0.269, 0.51, 0.052, 0.09, trim, [-0.16, 0, 0]);
  box.box(x, 1.19, z + 0.25, 0.32, 0.165, 0.019, brass);
  for (const sign of [-1, 1])
    box.rod([x + sign * 0.145, 1.25, z + 0.262], [x, 1.16, z + 0.264], 0.011, trim, 5);
  box.cylinder(x, 0.933, z, 0.31, 0.29, 0.06, trim, 12);
  for (const b of [masonry, box]) {
    const mesh = staticMesh(b, material);
    mesh.castShadow = b === box;
    setting.add(mesh);
  }
  const paper = solids();
  paper.box(0, 0, 0, 0.37, 0.22, 0.012, '#f1deb8', [0, 0, -0.07]);
  paper.box(0.12, 0.066, 0.01, 0.063, 0.05, 0.008, '#697d75', [0, 0, -0.07]);
  const letter = staticMesh(paper, material);
  letter.position.set(x, 1.49, z + 0.27);
  letter.visible = false;
  setting.add(letter);
  return letter;
}
