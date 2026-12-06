import * as T from './vendor/three.module.min.js';
import { oliBeat, oliDuration, oliScale } from './items/oli-motion.js';

// Both the walk and the showroom aim their ordinary camera before each frame.
// Rotate it in place towards Oli, then blend back to that exact starting view.
export function oliCameraTake(rug) {
  let start, entryX;
  const target = new T.Vector3(), direction = new T.Vector3(), inverse = new T.Matrix4();
  return (camera, time) => {
    if (start === undefined) {
      rug.updateWorldMatrix(true, false);
      const ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2(-1, 0), camera);
      ray.ray.applyMatrix4(inverse.copy(rug.matrixWorld).invert());
      const along = (oliBeat(0).z - ray.ray.origin.z) / ray.ray.direction.z;
      entryX = T.MathUtils.clamp(ray.ray.at(along, target).x, -7.5, -1.6);
      start = time;
    }
    const t = (time - start) / 1000;
    if (t >= oliDuration) return false;
    const beat = oliBeat(t, entryX);
    const follow = T.MathUtils.smootherstep(t, 0, .34) * (1 - T.MathUtils.smootherstep(t, 3.04, oliDuration));
    const hatch = T.MathUtils.smootherstep(t, 2.45, 2.76);
    target.set(beat.x * (1 - hatch), T.MathUtils.lerp(Math.max(0, beat.y + .8 * oliScale), .10, hatch),
      beat.z * (1 - hatch));
    rug.localToWorld(target);
    target.sub(camera.position).normalize();
    camera.getWorldDirection(direction).lerp(target, follow);
    camera.lookAt(direction.add(camera.position));
    const lens = 1 - .16 * follow;
    if (camera.isPerspectiveCamera) {
      camera.fov *= lens;
      if (camera.view?.enabled) camera.view.offsetX *= 1 - follow;
    } else {
      camera.left *= lens; camera.right *= lens;
      camera.top *= lens; camera.bottom *= lens;
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    rug.poseEntrance(t, camera.position, entryX);
    return true;
  };
}

export function oliCameraLock(parent) {
  const guard = document.createElement('dialog');
  guard.className = 'oli-camera-lock';
  guard.setAttribute('aria-label', 'Oli on the patio');
  parent.append(guard);
  guard.addEventListener('cancel', e => e.preventDefault());
  for (const type of ['wheel', 'touchmove']) {
    guard.addEventListener(type, e => e.preventDefault(), { passive: false });
  }
  guard.addEventListener('keydown', e => {
    if (!e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); }
  });
  return guard;
}
