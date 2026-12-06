import { MathUtils } from '../vendor/three.module.min.js';

export const lidWidth = 1.26;
export const oliScale = .43;
export const oliDuration = 3.55;
const ease = MathUtils.smootherstep, mix = MathUtils.lerp;
export function oliBeat(t, entryX = -3.4) {
  const arrival = Math.min(1, t / 1.08), run = 1 - (1 - arrival) ** 1.35;
  const stride = 1 - ease(t, .84, 1.08);
  const look = ease(t, .84, 1.13) * (1 - ease(t, 1.33, 1.54));
  const pull = ease(t, 1.55, 2.01);
  const hop = MathUtils.clamp((t - 2.08) / .64, 0, 1);
  const close = ease(t, 2.73, 3.13);
  const rebound = .036 * ease(t, 3.13, 3.18) * (1 - ease(t, 3.18, 3.24));
  return {
    x: mix(entryX, -.61, run) + .58 * ease(t, 2.05, 2.53),
    y: .036 + .41 * Math.sin(Math.PI * hop) - .65 * hop * hop,
    z: mix(1.05, -.13, run) - .30 * pull + .37 * ease(t, 2.08, 2.55),
    stride, look, pull, hop, opening: pull * (1 - close) + rebound,
    reach: ease(t, 2.55, 2.74) * (1 - ease(t, 2.96, 3.12))
  };
}
