import { MathUtils } from './vendor/three.module.min.js';

const maxPitch = MathUtils.degToRad(30);
export function clampPitch(angle) {
  return MathUtils.clamp(angle, -maxPitch, maxPitch);
}

// Keep the picked surface point fixed in the world, even during a walk.
export function turnToItem(point, yaw, pitch, reducedMotion) {
  const target = point.clone(), start = performance.now();
  return (eye, time) => {
    const dx = target.x - eye.x, dz = target.z - eye.z;
    const distance = Math.hypot(dx, dz);
    const bearing = distance > .001 ? Math.atan2(dx, -dz) : yaw;
    const turn = Math.atan2(Math.sin(bearing - yaw), Math.cos(bearing - yaw));
    const elevation = clampPitch(Math.atan2(target.y - eye.y, distance));
    const t = reducedMotion ? 1 : MathUtils.smoothstep(time - start, 0, 420);
    return { yaw: yaw + turn * t, pitch: MathUtils.lerp(pitch, elevation, t), done: t === 1 };
  };
}
