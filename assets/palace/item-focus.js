import { MathUtils } from './vendor/three.module.min.js';

// At an exact pole the look direction is parallel to world up and yaw is undefined.
const maxPitch = Math.PI / 2 - .0001;
export function clampPitch(angle) {
  return MathUtils.clamp(angle, -maxPitch, maxPitch);
}

export function focusProgress(time, start, reducedMotion) {
  return reducedMotion ? 1 : MathUtils.smoothstep(time - start, 0, 420);
}

export function blendHeading(yaw, pitch, dx, dy, dz, t) {
  const distance = Math.hypot(dx, dz);
  const bearing = distance > .001 ? Math.atan2(dx, -dz) : yaw;
  const turn = Math.atan2(Math.sin(bearing - yaw), Math.cos(bearing - yaw));
  const elevation = clampPitch(Math.atan2(dy, distance));
  return { yaw: yaw + turn * t, pitch: MathUtils.lerp(pitch, elevation, t), done: t === 1 };
}

// Keep the item's center fixed in the world, even during a walk.
export function turnToItem(point, yaw, pitch, reducedMotion, start) {
  const target = point.clone();
  return (eye, time) => {
    const t = focusProgress(time, start, reducedMotion);
    return blendHeading(yaw, pitch, target.x - eye.x, target.y - eye.y, target.z - eye.z, t);
  };
}
