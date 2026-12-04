import { solids, seeded, staticMesh } from './geometry.js';

// The front course follows the bend of the lane, with a break in the low wall.
export const patioEdge = (x) => 6.25 + 0.56 * x;
export const mailboxPosition = { x: 1.02, z: 6.35 };
export const patioTargets = {
  mailbox: { x: mailboxPosition.x, y: 1.06, z: mailboxPosition.z + 0.21, width: 0.82, height: 1.55 },
  door: { x: 0, y: 1.49, z: 2.26, width: 1.05, height: 2.08 }
};

export function buildPatio(setting, material) {
  const masonry = solids(),
    random = seeded(11591);
  const left = -3.4,
    right = 5.1,
    back = 2.31;
  const limestone = ['#c8b99f', '#d4c7b1', '#c4b8a4', '#cec0aa', '#c3b39c'];
  function quad(a, b, c, d, colour) {
    masonry.face([a, b, c, a, c, d], colour);
  }
  const corner = (x, z) => [x, 0.141, z];
  quad(
    corner(left, back),
    corner(left, patioEdge(left)),
    corner(right, patioEdge(right)),
    corner(right, back),
    '#948671'
  );
  quad(
    [left, 0.02, patioEdge(left)],
    corner(left, patioEdge(left)),
    corner(right, patioEdge(right)),
    [right, 0.02, patioEdge(right)],
    '#b2a28a'
  );
  // Stagger the joints. Clip the last stone in each column to the diagonal curb.
  for (let col = 0; col < 10; col++) {
    const x0 = left + col * 0.85 + 0.013,
      x1 = x0 + 0.824;
    let z = back + 0.012,
      row = 0;
    while (z < patioEdge(x1)) {
      const end = z + (col % 2 && row === 0 ? 0.54 : 1.04 + random() * 0.23);
      let polygon = [
        [x0, z],
        [x0, end],
        [x1, end],
        [x1, z]
      ];
      polygon = polygon.flatMap((p, i) => {
        const q = polygon[(i + 1) % 4],
          a = patioEdge(p[0]) - p[1],
          b = patioEdge(q[0]) - q[1];
        const pts = a >= 0 ? [p] : [];
        if (a >= 0 !== b >= 0) {
          const t = a / (a - b);
          pts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
        }
        return pts;
      });
      const paint = limestone[Math.floor(random() * limestone.length)];
      for (let j = 1; j < polygon.length - 1; j++)
        masonry.face(
          [polygon[0], polygon[j], polygon[j + 1]].map(([x, z]) => [x, 0.15, z]),
          paint
        );
      z = end + 0.018;
      row++;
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
    mesh.castShadow = true;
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
