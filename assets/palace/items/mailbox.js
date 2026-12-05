import { Group } from '../vendor/three.module.min.js';
import { solids, staticMesh } from '../geometry.js';

export const mailboxColors = {
  metal: '#834c40',
  trim: '#5d3933',
  brass: '#ba985f',
  post: '#59625a'
};

export function makeMailbox(material) {
  const group = new Group();
  const box = solids();
  const { metal, trim, brass, post } = mailboxColors;
  box.box(0, 0.23, 0, 0.4, 0.16, 0.37, '#a89980');
  box.box(0, 0.66, 0, 0.13, 0.86, 0.14, post);
  box.rod([0, 0.69, 0], [0, 0.97, 0.17], 0.035, post);
  box.box(0, 1.3, 0, 0.64, 0.76, 0.44, metal);
  for (const sign of [-1, 1]) {
    box.box(sign * 0.17, 1.727, 0, 0.38, 0.06, 0.52, trim, [0, 0, -sign * 0.29]);
    box.box(sign * 0.3, 1.29, 0.225, 0.024, 0.72, 0.02, '#b0765e');
  }
  box.box(0, 1.715, 0, 0.65, 0.085, 0.44, metal);
  box.box(0, 1.31, 0.225, 0.53, 0.59, 0.026, '#9b6150');
  box.box(0, 1.49, 0.247, 0.46, 0.085, 0.018, '#302e29');
  box.box(0, 1.55, 0.269, 0.51, 0.052, 0.09, trim, [-0.16, 0, 0]);
  box.box(0, 1.19, 0.25, 0.32, 0.165, 0.019, brass);
  for (const sign of [-1, 1])
    box.rod([sign * 0.145, 1.25, 0.262], [0, 1.16, 0.264], 0.011, trim, 5);
  box.cylinder(0, 0.933, 0, 0.31, 0.29, 0.06, trim, 12);
  const shell = staticMesh(box, material);
  shell.castShadow = true;
  group.add(shell);
  const paper = solids();
  paper.box(0, 0, 0, 0.37, 0.22, 0.012, '#f1deb8', [0, 0, -0.07]);
  paper.box(0.12, 0.066, 0.01, 0.063, 0.05, 0.008, '#697d75', [0, 0, -0.07]);
  const letter = staticMesh(paper, material);
  letter.position.set(0, 1.49, 0.27);
  letter.visible = false;
  letter.name = 'postcard';
  group.add(letter);
  group.setInspection = amount => {
    letter.visible = amount > .005;
    letter.scale.y = amount;
    letter.position.y = 1.49 + amount * .13;
  };
  return group;
}
