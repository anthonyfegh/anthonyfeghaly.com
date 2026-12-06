import * as T from './vendor/three.module.min.js';

const gardenLeg = [
  [-0.75, 20],
  [-0.68, 17.6],
  [-0.18, 15],
  [0, 12.35]
];
// The footpath and its two grassy banks meet the road on this line.
export const pathStart = { x: .345, y: .095, z: 23.202 };
export const vergeSlope = .27;
export const vergeZ = x => pathStart.z + (x - pathStart.x) * vergeSlope;
export const pathPoints = [[pathStart.x, pathStart.z], ...gardenLeg];
const route = new T.CatmullRomCurve3(
  [[4.15, 31.25], [3.5, 29.5], [2, 26.1], [.2, 23], ...gardenLeg, [0, 10.1]]
    .map(([x, z]) => new T.Vector3(x, 0, z))
);
export const exhibits = {
  // The bottom of the stone footing is .15 above the model origin.
  mailbox: { x: -2.586, z: 18.637, base: .025 - .15, y: .91, yaw: .62, width: .82, height: 1.74, depth: .55 },
  olivio: { x: 0, z: 7.84, base: 0.164, y: 0.208, width: 3.22, height: 0.09, depth: 9.28 }
};
export const greetingGate = .82;
export const patioArrival = .32;
// The original garden film ends on frame 200. Its following frames carry the
// viewer across the runner to the pinned flagstone, short of the front steps.
export const patioWalkLastFrame = 200;
export const porchBulb = [-.88, 2.35, 2.663];
export function gardenPose(t, aspect, approach = 0) {
  const eye = route.getPointAt(t);
  const narrow = 1 - T.MathUtils.smoothstep(aspect, 0.46, 1.5);
  const roadside = 1 - T.MathUtils.smootherstep(t, 0, .24);
  eye.x += .35 * roadside;
  eye.z += 1.50 * roadside;
  const terrace = T.MathUtils.smoothstep(t, 0.73, 1);
  // Keep the near edge of the runner in frame on portrait screens.
  eye.z += (0.78 + 0.37 * narrow) * terrace;
  eye.y = 1.67 + 0.13 * T.MathUtils.smoothstep(t, 0.84, 0.97);
  const towards = route.getPointAt(Math.min(1, t + 0.18));
  const lead = 1 - T.MathUtils.smoothstep(t, 0.68, 0.9);
  const at = new T.Vector3(towards.x * lead * 0.66, eye.y - 0.38 - 0.77 * (1 - lead), eye.z - 6.1);
  // Keep the roadside composition fixed as exhibits move around the garden.
  const openingYaw = T.MathUtils.degToRad(-20.379);
  at.x = T.MathUtils.lerp(at.x, eye.x + Math.tan(openingYaw) * (eye.z - at.z), roadside);
  const pathFov = 51 + 24 * narrow;
  const openingFov = Math.max(pathFov, T.MathUtils.radToDeg(2 * Math.atan(.44 / aspect)));
  const terraceFov = Math.max(pathFov + 7, T.MathUtils.radToDeg(2 * Math.atan(0.56 / aspect)));
  // Keep the post and the cottage in frame together on narrow screens.
  const entryFov = Math.max(pathFov, T.MathUtils.radToDeg(2 * Math.atan(.52 / aspect)));
  const entry = 1 - T.MathUtils.smootherstep(Math.abs(t - patioArrival), 0, .13);
  const fov = T.MathUtils.lerp(pathFov, terraceFov, terrace) + (openingFov - pathFov) * roadside + (entryFov - pathFov) * entry;
  if (approach > 0) {
    // Stay on the runner. Raise the sightline from the rug to the lamp as the
    // windows, jamb and chair separate in parallax on the last few steps.
    eye.x = T.MathUtils.lerp(eye.x, .015, approach);
    eye.z = T.MathUtils.lerp(eye.z, 3.915, approach);
    eye.y += .045 * approach;
    const turn = T.MathUtils.smoothstep(approach, .08, .96);
    at.x = T.MathUtils.lerp(at.x, -.58, turn);
    at.y = T.MathUtils.lerp(at.y, 1.99, turn);
    at.z = T.MathUtils.lerp(eye.z - 6.1, 2.41, turn);
  }
  return { eye, at, fov, offsetX: (0.035 + 0.115 * narrow) * terrace * (1 - approach), offsetY: 0 };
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
const projected = new T.Vector3();
// Both the live camera and the saved walk use the same accessible targets.
export function gardenTargets(buttons, camera, width, height) {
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
    const cos = Math.cos(mark.yaw || 0), sin = Math.sin(mark.yaw || 0);
    for (const x of [-0.5, 0.5])
      for (const y of [-0.5, 0.5])
        for (const z of [-0.5, 0.5]) {
          const across = x * mark.width, depth = z * mark.depth;
          project(mark.x + across * cos + depth * sin, mark.y + y * mark.height, mark.z - across * sin + depth * cos);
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
    gardenTargets(buttons, camera, width, height);
  };
}
