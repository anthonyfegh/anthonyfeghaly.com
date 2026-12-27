import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onFloor, slide, freeStep } from '../assets/palace/walk-floor.js';
import {
  cornerSpeeds,
  dragScale,
  limitTilt,
  phoneAngles,
  shortest,
  thumbVector,
  walkMotor
} from '../assets/palace/walk-motion.js';
import { visitPose, sites } from '../assets/palace/grounds-layout.js';

const close = (x, y, eps = 1e-6) => assert.ok(Math.abs(x - y) < eps, x + ' != ' + y);
const idle = { x: 0, y: 0, turn: 0, lift: 0 };
function run(hz, keys, wheel = 0) {
  const motor = walkMotor(),
    sum = { right: 0, forward: 0, yaw: 0, pitch: 0 };
  motor.roll(wheel);
  for (let i = 0; i < 2 * hz; ++i) {
    const step = motor.advance(1 / hz, i < hz ? { ...idle, ...keys } : idle);
    for (const key in sum) sum[key] += step[key];
  }
  assert.ok(!motor.stepping && !motor.turning);
  return sum;
}

test('identical braking, turning and wheel travel at low and high refresh rates', () => {
  const keys = { x: -1, y: 1, turn: 1 };
  for (const hz of [20, 30, 60, 90, 120, 165]) {
    const walk = run(hz, keys);
    close(walk.yaw, run(60, keys).yaw, 0.0005);
    close(Math.hypot(walk.forward, walk.right), run(60, { y: 1 }).forward, 0.0005);
    close(run(hz, {}, 100).forward, 0.88, 0.0011);
    assert.ok(run(hz, { y: 1, running: true }).forward > 5.6);
  }
});

test('joystick rests in the center and never speeds up diagonally or outside the ring', () => {
  assert.equal(thumbVector(2, -1, 35).forward, 0);
  const mid = thumbVector(0, -17.5, 35);
  assert.ok(mid.forward > 0 && mid.forward < 0.49);
  const edge = thumbVector(-700, -700, 35);
  close(edge.forward, Math.SQRT1_2);
  close(edge.right, -Math.SQRT1_2);
  const thumb = run(60, { x: edge.right, y: edge.forward, thumb: true });
  assert.ok(Math.hypot(thumb.right, thumb.forward) < 4.65);
});

test('drag gain is bounded on large and small displays and pitch reverses immediately', () => {
  for (const width of [320, 390, 768, 980, 1920, 5000]) {
    const mouse = dragScale(width, false),
      phone = dragScale(width, true);
    const [turn, swing] = [mouse, phone].map(({ x }) => Math.abs(x));
    assert.ok(turn * 430 > Math.PI / 2 && turn * 430 < Math.PI);
    assert.ok(swing * 300 > Math.PI / 2 && swing * 300 < Math.PI);
    assert.ok(Math.abs(phone.y) < swing && Math.abs(mouse.y) < turn);
    assert.ok(limitTilt(9) < 1.25 && limitTilt(-9) > -1.25);
    close(limitTilt(limitTilt(9) - 0.1), limitTilt(9) - 0.1);
  }
});

test('a finger points where to look, and a mouse takes hold of the picture', () => {
  // On a screen x grows to the right and y grows down. Turns grow to the right and up.
  const phone = dragScale(390, true),
    mouse = dragScale(1280, false);
  assert.ok(60 * phone.x > 0, 'swiping right looks right');
  assert.ok(-60 * phone.y > 0, 'swiping up looks up');
  assert.ok(60 * mouse.x < 0, 'dragging the picture right shows what is on the left');
  assert.ok(-60 * mouse.y < 0, 'dragging the picture up shows what is below');
  const slow = dragScale(390, true, 0.5);
  close(slow.x, phone.x / 2);
  close(slow.y, phone.y / 2);
});

test('phone follows the back of the display in portrait and landscape, even across north', () => {
  const f = (alpha, beta = 90, gamma = 0) => phoneAngles({ alpha, beta, gamma });
  close(f(0).pitch, 0);
  close(f(0, 60).pitch, -Math.PI / 6);
  close(f(0, 120).pitch, Math.PI / 6);
  close(shortest(f(359).yaw - f(1).yaw), (2 * Math.PI) / 180);
  close(f(270, 0, 90).yaw, 0);
  close(f(90, 0, -90).yaw, 0);
  assert.equal(f(0, 0), null);
  assert.equal(f(null), null);
});

test('a diagonal that reaches a wall slides along it without tunnelling', () => {
  const p = { x: 1, z: 5 };
  slide('patio', p, 1, -1.9);
  close(p.x, 2);
  close(p.z, 3.93);
  slide('patio', p, -1, -0.72);
  close(p.x, 1);
  close(p.z, 3.93);
  const q = { x: -1.6, z: 18.6 };
  slide('patio', q, -2.16, 0);
  close(q.x, -1.98);
  slide('patio', q, -0.1, 0.19);
  close(q.x, -1.98);
  close(q.z, 18.79);
  slide('patio', q, 0.3, 0.15);
  close(q.x, -1.68);
});

test('straight ahead from either opening shot clears the gate at walking and running speeds', () => {
  for (const [z, yaw] of [
    [22.82, -0.13011083],
    [24.42, -0.1464177]
  ]) {
    for (const step of [0.016, 0.055, 0.116, 0.34, 0.45]) {
      const p = { x: 0.26, z };
      for (let d = 0; d < 16; d += step) {
        freeStep('patio', p, Math.sin(yaw) * step, -Math.cos(yaw) * step);
        assert.ok(onFloor('patio', p.x, p.z));
      }
      assert.ok(p.z < 9, JSON.stringify(p));
    }
  }
});

test('a free walk stays on the floor, including narrow corners and long frames', () => {
  let seed = 7331;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5;
  for (const key of Object.keys(sites)) {
    const p = visitPose(key);
    for (let i = 0; i < 3000; i++) {
      const dx = rand(),
        dz = rand();
      assert.ok(freeStep('patio', p, dx, dz) <= Math.hypot(dx, dz) + 1e-8);
      assert.ok(onFloor('patio', p.x, p.z), JSON.stringify(p));
    }
  }
});

test('steering eases off before a tight turn and leaves room to brake', () => {
  const origin = { x: 0, z: 0 };
  const braking = 8.6;
  const straight = [
    { x: 0, z: 3 },
    { x: 0, z: 3.3 },
    { x: 0, z: 10 }
  ];
  const turn = [...straight.slice(0, 2), { x: 6.7, z: 3.3 }];
  const through = cornerSpeeds(origin, straight, braking);
  const bend = cornerSpeeds(origin, turn, braking);
  close(through[3], 2 * braking * 7);
  assert.ok(bend[3] < through[3]);
  close(bend[3], bend[2] + 2 * braking * 0.3);
  assert.ok(bend[2] > 0 && bend[2] < 3 * 3);
  close(bend[1], 0);
});

test('one trackpad sweep has the same bearing at different display rates', () => {
  for (const hz of [24, 60, 120, 165]) {
    const motor = walkMotor();
    motor.panBy(0.34);
    let angle = 0;
    for (let i = 0; i < hz; i++) angle += motor.advance(1 / hz, idle).yaw;
    close(angle, 0.34, 0.0005);
    assert.ok(!motor.stepping && !motor.turning);
    motor.roll(125);
    motor.panBy(-0.3);
    motor.flick(7);
    motor.stopTurn();
    motor.stopFeet();
    assert.deepEqual(motor.advance(1 / hz, idle), { right: 0, forward: 0, yaw: 0, pitch: 0 });
  }
});
