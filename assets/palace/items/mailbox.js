import { Group, MathUtils } from '../vendor/three.module.min.js';
import { solids, staticMesh } from '../geometry.js';

export const mailboxColors = {
  metal: '#b63e2d',
  trim: '#67292b',
  brass: '#f3bd61',
  post: '#254644'
};

// The cedar is struck in brass on the casting, and printed again on the stamp.
function cedar(batch, x, y, z, size, color) {
  batch.box(x, y - 0.22 * size, z, size * 0.094, size * 0.54, 0.003, color);
  for (let i = 0; i < 4; i++) {
    const r = (0.24 + 0.092 * i) * size,
      h = y + (0.5 - 0.18 * i) * size;
    batch.face(
      [
        [x - r, h - 0.3 * size, z],
        [x + r, h - 0.3 * size, z],
        [x, h, z]
      ],
      color
    );
  }
}

export function makeMailbox(material) {
  const group = new Group();
  const box = solids();
  const { metal, trim, brass, post } = mailboxColors;
  const edge = '#d6743e',
    light = '#ffe2a2';
  // Fluted cast iron pedestal and brass ferrules.
  box.box(0, 0.224, 0, 0.39, 0.148, 0.356, '#846054');
  for (const [h, r, base, len, color] of [
    [0.33, 0.115, 0.16, 0.08, post],
    [0.382, 0.102, 0.127, 0.046, post],
    [0.42, 0.089, 0.092, 0.032, brass],
    [0.649, 0.073, 0.085, 0.452, post],
    [0.849, 0.098, 0.094, 0.035, brass],
    [0.89, 0.16, 0.09, 0.07, post],
    [0.931, 0.266, 0.164, 0.035, trim]
  ]) {
    box.cylinder(0, h, 0, r, base, len, color, 16);
  }
  for (let i = 0; i < 10; i++) {
    const a = (2 * Math.PI * i) / 10;
    box.rod(
      [Math.cos(a) * 0.083, 0.424, Math.sin(a) * 0.083],
      [Math.cos(a) * 0.074, 0.832, Math.sin(a) * 0.074],
      0.007,
      '#52706a',
      5
    );
  }
  box.box(0, 1.31, 0, 0.64, 0.76, 0.44, metal);
  box.box(0, 0.937, 0, 0.687, 0.055, 0.483, trim);
  box.box(0, 0.977, 0, 0.665, 0.014, 0.47, edge);
  box.box(0, 1.687, 0, 0.68, 0.071, 0.471, trim);
  for (const sign of [-1, 1]) {
    const x = sign * 0.176;
    box.box(x, 1.744, 0, 0.387, 0.079, 0.551, metal, [0, 0, -sign * 0.301]);
    box.box(x, 1.769, 0, 0.405, 0.038, 0.574, trim, [0, 0, -sign * 0.301]);
    box.box(x, 1.747, 0.285, 0.387, 0.013, 0.011, brass, [0, 0, -sign * 0.301]);
    box.box(sign * 0.289, 1.31, 0.224, 0.022, 0.643, 0.03, edge);
    for (const y of [1.029, 1.61]) {
      box.rod([sign * 0.289, y, 0.237], [sign * 0.289, y, 0.25], 0.012, light, 9);
    }
    for (let i = 0; i < 5; i++) box.box(sign * 0.321, 1.42 - 0.074 * i, 0, 0.024, 0.024, 0.296, trim);
    box.box(sign * 0.324, 1.58, 0, 0.024, 0.015, 0.466, brass);
    box.box(sign * 0.324, 1.054, 0, 0.024, 0.015, 0.466, brass);
    box.face(
      [
        [-0.325, 1.677, 0.224 * sign],
        [0.325, 1.677, 0.224 * sign],
        [0, 1.81, 0.224 * sign]
      ],
      metal
    );
  }
  cedar(box, 0, 1.684, 0.293, 0.123, brass);
  box.box(0, 1.313, 0.224, 0.542, 0.617, 0.017, trim);
  box.box(0, 1.311, 0.235, 0.516, 0.593, 0.02, '#c94a31');
  // A deep slot, a weather lip, and a stamped envelope with a wax seal.
  box.box(0, 1.482, 0.249, 0.482, 0.111, 0.018, brass);
  box.box(0, 1.482, 0.261, 0.446, 0.076, 0.013, '#2e1724');
  box.box(0, 1.56, 0.267, 0.518, 0.044, 0.099, trim, [-0.22, 0, 0]);
  box.box(0, 1.556, 0.319, 0.501, 0.012, 0.007, brass);
  box.box(0, 1.232, 0.25, 0.372, 0.214, 0.014, trim);
  box.box(0, 1.232, 0.262, 0.342, 0.185, 0.021, brass);
  for (const s of [-1, 1]) {
    box.rod([s * 0.163, 1.313, 0.276], [0, 1.216, 0.277], 0.0075, trim, 6);
    box.rod([s * 0.162, 1.148, 0.276], [s * 0.07, 1.236, 0.277], 0.005, edge, 5);
    box.box(s * 0.166, 1.065, 0.255, 0.142, 0.008, 0.01, brass);
  }
  box.rod([0, 1.217, 0.276], [0, 1.217, 0.29], 0.026, metal, 12);
  box.rod([0, 1.067, 0.244], [0, 1.067, 0.265], 0.034, brass, 12);
  box.rod([0, 1.072, 0.26], [0, 1.072, 0.268], 0.012, trim, 8);
  box.box(0, 1.06, 0.269, 0.012, 0.017, 0.007, trim);
  box.rod([0.31, 1.36, 0.127], [0.375, 1.36, 0.127], 0.047, trim, 12);
  const shell = staticMesh(box, material);
  shell.castShadow = true;
  group.add(shell);

  const brassFlag = solids();
  brassFlag.rod([0, 0, 0], [0, 0.622, 0], 0.0145, brass);
  brassFlag.box(0.082, 0.55, 0, 0.178, 0.124, 0.026, metal);
  brassFlag.box(0.082, 0.55, 0.014, 0.165, 0.027, 0.005, light);
  brassFlag.rod([0, 0, -0.015], [0, 0, 0.029], 0.038, brass, 12);
  const flag = staticMesh(brassFlag, material);
  flag.position.set(0.366, 1.36, 0.127);
  group.add(flag);

  const paper = solids();
  paper.box(0, 0.104, 0, 0.377, 0.216, 0.012, '#fae3b2');
  for (let i = 0; i < 14; i++) {
    paper.box((i - 6.5) * 0.026, 0.202, 0.007, 0.013, 0.014, 0.002, i % 2 ? metal : post, [0, 0, -0.42]);
  }
  paper.box(0.121, 0.145, 0.007, 0.07, 0.07, 0.003, '#b04436');
  paper.box(0.121, 0.145, 0.009, 0.061, 0.047, 0.003, light);
  cedar(paper, 0.121, 0.145, 0.012, 0.041, post);
  for (let i = 0; i < 3; i++)
    paper.box(-0.071, 0.144 - i * 0.029, 0.01, 0.154 + i * 0.013, 0.006, 0.003, post);
  const letter = staticMesh(paper, material);
  letter.position.set(0, 1.488, 0.29);
  letter.visible = false;
  letter.name = 'postcard';
  group.add(letter);
  let hover = false,
    amount = 0,
    lift = 0,
    previous;
  function pose(t) {
    flag.rotation.z = -0.109 - lift * 0.203 + Math.sin(t * 0.0024) * 0.018 - 0.95 * amount;
    const exposed = Math.max(lift * 0.27, amount);
    letter.visible = exposed > 0.003;
    letter.scale.y = Math.max(0.001, exposed);
    letter.rotation.set(0.67, -0.03, -0.104 * exposed);
  }
  group.highlight = (on) => {
    hover = on;
  };
  group.setInspection = (value) => {
    amount = value;
    if (!value) lift = 0;
    pose(0);
  };
  group.advance = (time, animate) => {
    const target = hover ? 1 : 0;
    const dt = Math.max(0, Math.min(90, time - (previous ?? time)));
    previous = time;
    lift = animate ? MathUtils.lerp(lift, target, 1 - Math.exp(-dt * 0.015)) : target;
    pose(animate ? time : 0);
    return Math.abs(lift - target) > 0.01;
  };
  pose(0);
  return group;
}
