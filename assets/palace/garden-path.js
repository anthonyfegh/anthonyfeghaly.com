import * as T from './vendor/three.module.min.js';

export const pathPoints = [
  [3.5, 29.5],
  [2, 26.1],
  [0.2, 23],
  [-0.75, 20],
  [-0.68, 17.6],
  [-0.18, 15],
  [0, 12.35]
];
const route = new T.CatmullRomCurve3(
  [[4.15, 31.25], ...pathPoints, [0, 10.1]].map(([x, z]) => new T.Vector3(x, 0, z))
);
export const exhibits = {
  mailbox: { x: -0.98, z: 24.05, base: -0.108, y: 0.99, width: 0.82, height: 1.65, depth: 0.55 },
  forge: { x: 0.86, z: 17.92, base: -0.107, y: 1.04, width: 1.36, height: 1.98, depth: 1.1 },
  olivio: { x: 0, z: 6.95, base: 0.164, y: 0.208, width: 1.8, height: 0.09, depth: 3.36 },
  door: { x: 0, z: 2.26, y: 1.49, width: 1.05, height: 2.08, depth: 0.12 }
};
export const doorApproach = 0.9;
export function gardenPose(t, aspect) {
  const eye = route.getPointAt(t);
  const narrow = 1 - T.MathUtils.smoothstep(aspect, 0.46, 1.5);
  eye.y = 1.67 + 0.13 * T.MathUtils.smoothstep(t, 0.84, 0.97);
  const towards = route.getPointAt(Math.min(1, t + 0.18));
  const lead = 1 - T.MathUtils.smoothstep(t, 0.68, 0.9);
  const at = new T.Vector3(towards.x * lead * 0.66, eye.y - 0.38 - 0.77 * (1 - lead), eye.z - 6.1);
  return { eye, at, fov: 51 + 24 * narrow, offsetX: 0, offsetY: 0 };
}
export function aimGardenCamera(camera, pose, width, height) {
  camera.aspect = width / height;
  camera.fov = pose.fov;
  camera.setViewOffset(width, height, pose.offsetX * width, pose.offsetY * height, width, height);
  camera.position.copy(pose.eye);
  camera.lookAt(pose.at);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
export function oliveLift(eye) {
  const rug = exhibits.olivio;
  return T.MathUtils.smoothstep(Math.hypot(eye.x - rug.x, eye.z - rug.z), 3.6, 18);
}
const projected = new T.Vector3();
// Both the live camera and the saved walk use the same accessible targets.
export function gardenTargets(buttons, camera, width, height, position, doorAt = doorApproach) {
  for (const link of buttons) {
    const id = link.dataset.object,
      mark = exhibits[id];
    let left = width,
      right = 0,
      top = height,
      bottom = 0;
    function project(x, y, z) {
      projected.set(x, y, z).project(camera);
      if (Math.abs(projected.z) > 1) return;
      const px = ((projected.x + 1) * width) / 2,
        py = ((1 - projected.y) * height) / 2;
      left = Math.min(left, px);
      right = Math.max(right, px);
      top = Math.min(top, py);
      bottom = Math.max(bottom, py);
    }
    if (id !== 'door' || position >= doorAt) {
      for (const x of [-0.5, 0.5])
        for (const y of [-0.5, 0.5])
          for (const z of [-0.5, 0.5]) {
            project(mark.x + x * mark.width, mark.y + y * mark.height, mark.z + z * mark.depth);
          }
      if (id === 'olivio') {
        const rise = oliveLift(camera.position);
        project(mark.x, mark.y + 2.03 * rise, mark.z);
      }
    }
    if (right > left && bottom > top) {
      const px = Math.max(0, (44 - (right - left)) / 2),
        py = Math.max(0, (44 - (bottom - top)) / 2);
      left = Math.max(0, left - px);
      right = Math.min(width, right + px);
      top = Math.max(0, top - py);
      bottom = Math.min(height, bottom + py);
    }
    link.hidden = right <= left || bottom <= top;
    if (!link.hidden) {
      link.style.left = left + 'px';
      link.style.top = top + 'px';
      link.style.width = right - left + 'px';
      link.style.height = bottom - top + 'px';
    }
  }
}

export function stillGardenTargets(marks, buttons) {
  const camera = new T.PerspectiveCamera(51, 1, 0.05, 180);
  return (position) => {
    const width = marks.clientWidth,
      height = marks.clientHeight;
    if (!width || !height) return;
    aimGardenCamera(camera, gardenPose(position, width / height), width, height);
    // The recorded doorway transition starts at the last flagstone.
    gardenTargets(buttons, camera, width, height, position, 0.995);
  };
}
