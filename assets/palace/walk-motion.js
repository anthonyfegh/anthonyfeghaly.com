// Distances are in scene units. Turns are in radians, positive to the right
// and up. These functions are shared by the desktop and phone controls.
const limit = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const rad = Math.PI / 180;
export const limitTilt = (angle) => limit(angle, -66 * rad, 62 * rad);
export const shortest = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function dragScale(width, touch, sensitivity = 1) {
  // A turn across a phone takes about two comfortable swipes. Keep a wide
  // monitor from asking for a longer drag just because it has more pixels.
  const scale = touch ? limit(2.94 / width, 0.0053, 0.0083) : limit(5 / width, 0.0037, 0.0052);
  // A finger points where to look, like in any game with a thumbstick. A mouse
  // has hold of the picture and pulls it along, so the view turns the other way.
  const way = touch ? sensitivity : -sensitivity;
  return { x: scale * way, y: -Math.min(scale * 0.68, touch ? 0.004 : 0.003) * way };
}

export function thumbVector(x, y, radius) {
  const d = Math.hypot(x, y);
  // A small dead zone lets the thumb rest on the brass stud. Half travel
  // is deliberately slow, for lining up with the instruments and shelves.
  const k = Math.pow(limit((d / radius - 0.105) / 0.895, 0, 1), 1.28) / (d || 1);
  return { right: x * k, forward: -y * k };
}

// Integrate the exponential exactly so a stop takes the same distance at
// 30, 60 or 120 Hz. The fraction after release is about 17 cm at a walk.
function axis() {
  let velocity = 0;
  return {
    step(target, dt, tau) {
      const delta = velocity - target;
      const change = delta * -Math.expm1(-dt / tau);
      velocity -= change;
      if (!target && Math.abs(velocity) < 0.004) velocity = 0;
      return target * dt + change * tau;
    },
    reset() {
      velocity = 0;
    },
    get active() {
      return velocity !== 0;
    }
  };
}

export function walkMotor() {
  const right = axis(),
    forward = axis(),
    pan = axis(),
    tilt = axis();
  let coast = 0,
    fling = 0,
    scrollAngle = 0;
  const step = { right: 0, forward: 0, yaw: 0, pitch: 0 };
  return {
    roll(pixels) {
      const d = limit(pixels * 0.0088, -1.32, 1.32);
      coast = limit((coast * d < 0 ? 0 : coast) + d, -1.1, 1.1);
    },
    panBy(angle) {
      scrollAngle = limit((scrollAngle * angle < 0 ? 0 : scrollAngle) + angle, -0.39, 0.39);
    },
    flick(rate) {
      fling = Math.sign(rate) * Math.min(0.38, Math.max(0, Math.abs(rate) - 2) * 0.052);
    },
    stopTurn() {
      fling = scrollAngle = 0;
      pan.reset();
      tilt.reset();
    },
    stopFeet() {
      coast = 0;
      forward.reset();
      right.reset();
    },
    get stepping() {
      return Boolean(coast || right.active || forward.active);
    },
    get turning() {
      return Boolean(fling || scrollAngle || pan.active || tilt.active);
    },
    advance(dt, { x, y, turn, lift, running, thumb }) {
      const mag = Math.hypot(x, y);
      const speed = (running ? 6.05 : thumb ? 4.65 : 3.65) / Math.max(1, mag);
      if (mag) coast = 0;
      if (turn) fling = scrollAngle = 0;
      const roll = coast * -Math.expm1(-dt / 0.14);
      const spin = fling * -Math.expm1(-dt / 0.068);
      const sweep = scrollAngle * -Math.expm1(-dt / 0.053);
      coast -= roll;
      fling -= spin;
      scrollAngle -= sweep;
      if (Math.abs(coast) < 0.001) coast = 0;
      if (Math.abs(fling) < 0.0004) fling = 0;
      if (Math.abs(scrollAngle) < 0.0004) scrollAngle = 0;
      step.right = right.step(x * speed, dt, x ? 0.078 : 0.045);
      step.forward = forward.step(y * speed, dt, y ? 0.078 : 0.045) + roll;
      step.yaw = pan.step(turn * 2.12, dt, turn ? 0.074 : 0.048) + spin + sweep;
      step.pitch = tilt.step(lift * 1.25, dt, lift ? 0.074 : 0.048);
      return step;
    }
  };
}

// A phone looks out through the back of the display. Start with that normal
// in device coordinates and rotate Z, X', Y'' into east, north, up. Rolling
// between portrait and landscape doesn't change the normal. Ignore compass
// noise when the phone is lying nearly flat.
export function phoneAngles({ alpha, beta, gamma }) {
  if (![alpha, beta, gamma].every(Number.isFinite)) return null;
  const x = -Math.sin(gamma * rad),
    y = Math.sin(beta * rad) * Math.cos(gamma * rad);
  if (Math.hypot(x, y) < 0.16) return null;
  return {
    yaw: shortest(Math.atan2(x, y) - alpha * rad),
    pitch: Math.asin(-Math.cos(beta * rad) * Math.cos(gamma * rad))
  };
}

// The path is sampled densely along curves and sparsely on straights. Slow
// before a bend, then accelerate out. Work backwards from rest at the end so
// the walker always has the braking distance needed for the following bend.
// The entries are squared speeds indexed by the number of legs left.
export function cornerSpeeds(origin, path, braking) {
  const limits = new Float64Array(path.length + 1);
  for (let i = path.length - 2; i >= 0; i--) {
    const a = path[i - 1] || origin,
      b = path[i],
      c = path[i + 1];
    const left = Math.atan2(b.x - a.x, b.z - a.z);
    const right = Math.atan2(c.x - b.x, c.z - b.z);
    const turn = Math.abs(Math.sin((right - left) / 2));
    const leg = Math.hypot(c.x - b.x, c.z - b.z);
    const k = path.length - i;
    limits[k] = Math.min(3.35 / turn, limits[k - 1] + 2 * braking * leg);
  }
  return limits;
}
