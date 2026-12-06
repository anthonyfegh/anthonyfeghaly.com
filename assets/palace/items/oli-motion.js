import { MathUtils } from '../vendor/three.module.min.js';

export const lidWidth = 1.26;
export const oliDuration = 6.85;
// Frame layout and camera framing for the transparent still-mode poses.
export const oliAtlas = { cell: 176, columns: 12, frames: 115, fps: 20, halfSpan: .83, centerY: .74 };
const ease = MathUtils.smootherstep, mix = MathUtils.lerp;

// The live rig and the film overlay share the same blocking and hatch timing.
export function oliBeat(t) {
  const arrival = Math.min(1, t / 1.93), run = 1 - (1 - arrival) ** 1.32;
  const stride = 1 - ease(t, 1.59, 2.0);
  const look = ease(t, 1.63, 2.21) * (1 - ease(t, 3.04, 3.59));
  const pull = ease(t, 3.55, 4.41);
  const hop = MathUtils.clamp((t - 4.68) / .99, 0, 1);
  const close = ease(t, 5.79, 6.50);
  const rebound = .048 * ease(t, 6.50, 6.58) * (1 - ease(t, 6.58, 6.76));
  return {
    x: mix(-8.8, -.82, run) + .80 * ease(t, 4.65, 5.36),
    y: .036 + .84 * Math.sin(Math.PI * hop) - 1.51 * hop * hop,
    z: mix(1.68, .28, run) - .61 * pull + .28 * ease(t, 4.66, 5.36),
    stride, look, pull, hop, opening: pull * (1 - close) + rebound,
    reach: ease(t, 5.32, 5.79) * (1 - ease(t, 6.24, 6.46))
  };
}
