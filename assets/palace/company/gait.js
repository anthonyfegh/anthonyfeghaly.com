import * as T from '../vendor/three.module.min.js';
import { shortest } from '../walk-motion.js';
import { joints, size } from './figure.js';

const { sin, cos, abs, min, max, hypot, asin, atan2, exp, PI } = Math;
const limit = (x, lo, hi) => min(hi, max(lo, x)),
  mix = (a, b, t) => a + (b - a) * t,
  soft = (x, a, b) => {
    const t = limit((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
const { tall } = size,
  leg = (size.thigh + size.shin) * tall;

// One of the people. Angles are the same as the visitor's own: 0 looks north, and they
// grow to the right and up. `odd` keeps two of them from blinking at the same moment.
export const walker = (odd = 0) => ({
  x: 0,
  y: 0,
  z: 0,
  look: 0,
  tilt: 0,
  heading: 0,
  pace: 0,
  step: odd * PI * 2,
  busy: 0,
  turning: false,
  clock: odd * 40,
  // From 0 to 1: a lantern held up to say hello, somebody who's looking at another
  // window, and somebody who sits.
  hello: 0,
  nap: 0,
  seat: 0
});

// How far one step goes. Quicker walking takes longer steps, and only a few more of them.
export const stepLength = (speed) => 0.5 + 0.18 * abs(speed);

// Take somebody to where they are now. The feet and the shoulders follow from that.
export function follow(w, { x, z, yaw, pitch }, dt, still = false) {
  w.clock += dt;
  if (dt > 0) {
    const vx = (x - w.x) / dt,
      vz = (z - w.z) / dt,
      speed = hypot(vx, vz),
      ease = 1 - exp(-dt * 11);
    let facing = w.heading,
      way = w.pace < 0 ? -1 : 1;
    if (speed > 0.3) {
      // Backwards when they look the other way, and never with a twisted neck.
      const course = atan2(vx, -vz);
      way = abs(shortest(course - yaw)) > (way < 0 ? 1.75 : 2.05) ? -1 : 1;
      facing = yaw + limit(shortest(course + (way < 0 ? PI : 0) - yaw), -0.95, 0.95);
      w.turning = false;
    } else {
      // Whoever stands and looks around only turns their head, up to a point.
      const off = shortest(yaw - w.heading);
      if (abs(off) > 0.8) w.turning = true;
      if (w.turning) facing = yaw;
      if (abs(off) < 0.06) w.turning = false;
    }
    if (w.seat > 0.5) facing = yaw;
    w.heading += shortest(facing - w.heading) * (1 - exp(-dt * (speed > 0.3 ? 9 : 6)));
    w.pace += (way * min(speed, 7) - w.pace) * ease;
    if (abs(w.pace) < 0.01) w.pace = 0;
    const shuffle = w.turning && !still ? 1 : 0;
    w.busy += (max(soft(abs(w.pace), 0.12, 0.9), shuffle * 0.3) - w.busy) * ease;
    w.step += ((speed > 0.02 ? (way * speed) / stepLength(speed) : 0) + shuffle * 2.3) * PI * dt;
  }
  Object.assign(w, { x, z, look: yaw, tilt: pitch });
  return w;
}

const m = Object.fromEntries([...joints, 'root'].map((name) => [name, new T.Matrix4()])),
  turn = new T.Matrix4(),
  angle = new T.Euler(),
  place = new T.Vector3();
// The next joint, so far from the one before in the sizes of figure.js.
function hang(from, joint, x, y, z, rx = 0, ry = 0, rz = 0) {
  turn.makeRotationFromEuler(angle.set(rx, ry, rz, 'YXZ')).setPosition(x * tall, y * tall, z * tall);
  return joint.multiplyMatrices(from, turn);
}

// Where every joint is, for one moment. `put` gets the number of the joint and its matrix.
// It answers with what the cloth and the light need to know.
export function pose(w, put, { calm = false, ground = 0 } = {}) {
  const speed = abs(w.pace),
    run = soft(speed, 1.7, 3.6) * w.busy,
    t = calm ? 0 : w.clock,
    seat = w.seat,
    up = w.hello,
    half = min(0.92 * leg, stepLength(speed) / 2),
    wide = asin(half / leg) * w.busy * (1 - seat),
    // Half a turn of `step` is one step. For as long as a foot is down it goes back as fast
    // as everybody else goes forward, so it stays where it is. Then it's thrown ahead.
    legs = [0, PI].map((late) => {
      const p = (((w.step + late) / PI) % 2 + 2) % 2,
        down = p < 1,
        u = down ? p : p - 1,
        far = down ? 1 - 2 * u : -1 + u * (-2 + u * (12 - 8 * u)),
        bend = (down ? 0.05 + 0.45 * run : 0.6 + 0.7 * run) * sin(PI * u) * w.busy,
        swing = asin(limit((far * half * w.busy) / (leg * cos(bend / 2)), -0.96, 0.96)) + bend / 2;
      return { swing: mix(swing, 1.2, seat), bend: mix(bend, 1.2, seat) };
    }),
    reach = max(...legs.map(({ swing, bend }) => size.thigh * cos(swing) + size.shin * cos(swing - bend))) * tall,
    // On the ground in a walk, and with both feet off it for a moment in a run.
    ride = mix(leg * cos(wide), leg * 0.92, run),
    breath = sin(t * 1.7) * (1 - w.busy) * (calm ? 0 : 1),
    hip = mix(max(reach, ride), 0.555, seat) + breath * 0.003,
    lean = mix(0.02 + 0.055 * w.pace * w.busy, 0.1, seat) + w.nap * 0.07,
    rock = calm ? 0 : sin(w.step) * 0.035 * w.busy + sin(t * 0.53) * 0.012 * (1 - w.busy),
    root = m.root.makeRotationY(-w.heading).setPosition(w.x, w.y + ground, w.z);

  hang(root, m.body, 0, hip / tall, 0, -lean, 0, rock);
  const neck = limit(shortest(w.look - w.heading), -1.15, 1.15);
  hang(m.body, m.head, 0, size.neck, 0, limit(w.tilt, -0.7, 0.7) * (1 - w.nap) + lean - w.nap * 0.5, -neck * (1 - w.nap * 0.7), -rock);
  // They blink every few seconds, and shut their eyes when nobody is behind them.
  const blink = calm ? 0 : max(0, 1 - abs(((t * 0.27) % 1) - 0.5) * 60);
  hang(m.head, m.eyes, 0, size.eyes, 0).scale(place.set(1, max(0.08, 1 - max(blink, w.nap * 0.92)), 1));

  legs.forEach(({ swing, bend }, i) => {
    const side = i ? 'L' : 'R',
      s = i ? -1 : 1;
    hang(root, m['leg' + side], s * size.stance, hip / tall, 0, swing, 0, seat * s * 0.12);
    hang(m['leg' + side], m['foot' + side], 0, -size.thigh, 0, -bend);
  });

  const [sx, sy] = size.shoulder,
    beat = cos(w.step) * wide,
    waving = calm ? 0 : sin(t * 10.5) * 0.42 * up;
  // The right hand carries the lantern, and the left one is free.
  hang(m.body, m.armR, sx, sy + breath * 0.004, 0, mix(mix(0.3 - beat * 0.16, 0.12, w.nap), 0.5, seat) * (1 - up) + up * 2.2, 0, mix(0.17, 0.28, up));
  hang(m.armR, m.handR, 0, -size.arm, 0, mix(mix(mix(1.02, 0.7, w.nap), 1.05, seat), 0.42, up));
  hang(m.body, m.armL, -sx, sy + breath * 0.004, 0, mix(beat * 0.75 + 0.05, 0.62, seat) * (1 - up) + up * 0.95, 0, mix(-0.13, -0.85, up));
  hang(m.armL, m.handL, 0, -size.arm, 0, mix(mix(0.22 + 0.95 * run, 0.95, seat), 1.85, up), 0, waving);

  // It hangs straight down whatever the hand does. Next to a seat it stands on the ground.
  place.set(0, -size.hand * tall, 0).applyMatrix4(m.handR);
  const down = new T.Vector3(0.42, (size.light + 0.155) * tall, 0.04).applyMatrix4(root),
    sway = calm ? 0 : 1 - seat;
  place.lerp(down, seat);
  turn.makeRotationFromEuler(
    angle.set((sin(w.step + 0.7) * 0.13 * w.busy + w.pace * 0.05 + sin(t * 1.3) * 0.02) * sway, -w.heading, (cos(w.step) * 0.1 * w.busy + sin(t * 0.9) * 0.02) * sway, 'YXZ')
  );
  m.lamp.copy(turn).setPosition(place);
  joints.forEach((name, i) => put(i, m[name]));
  place.set(0, -size.light * tall, 0).applyMatrix4(m.lamp);
  return { light: place, legs: legs.map(({ swing }) => sin(swing)), trail: limit(w.pace / 7, -0.6, 0.82), seat };
}

// My own lantern, held up in front of my own eyes. The arm comes up from below, and that's
// all of myself there is to see.
const none = new T.Matrix4().makeScale(0, 0, 0),
  hand = new T.Vector3(),
  sleeve = new T.Vector3(),
  hanging = new T.Vector3(0, -1, 0),
  one = new T.Vector3(1, 1, 1),
  longer = new T.Vector3(0.94, 2.5, 0.94),
  bend = new T.Quaternion();
export function carry(camera, up, clock, put, calm = false) {
  // On a narrow phone it's lower and smaller, so that whoever I greet can still be seen.
  const narrow = camera.aspect < 1,
    far = narrow ? 1.35 : 0.94,
    x = min(0.43, Math.tan((camera.fov * PI) / 360) * camera.aspect * far * 0.5),
    y = narrow ? mix(-1.5, -0.22, up) : mix(-1.05, 0.2, up),
    sway = calm ? 0 : sin(clock * 3.1) * 0.035 * up,
    { elements: e } = camera.matrixWorld;
  hand.set(x, y, -far).applyMatrix4(camera.matrixWorld);
  sleeve.set(-0.5, 0.67, -0.5).normalize().transformDirection(camera.matrixWorld);
  bend.setFromUnitVectors(hanging, sleeve);
  m.handR.compose(place.copy(hand).addScaledVector(sleeve, -size.hand * tall), bend, one);
  // The rest of the sleeve. It begins inside that piece, where nobody sees the elbow, and
  // it's long enough to come from outside the picture in the widest window.
  m.armR.compose(place.addScaledVector(sleeve, (0.08 - size.arm * longer.y) * tall), bend, longer);
  m.lamp.makeRotationFromEuler(angle.set(sway, atan2(e[8], e[10]), sway * 0.7, 'YXZ')).setPosition(hand);
  joints.forEach((name, i) => put(i, ['armR', 'handR', 'lamp'].includes(name) ? m[name] : none));
  return { light: place.set(0, -size.light * tall, 0).applyMatrix4(m.lamp), legs: [0, 0], trail: 0, seat: 0 };
}
