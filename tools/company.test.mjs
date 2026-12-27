// The people in the village: who's where at this moment, how they walk, and the line that
// says so. Run with: node --test tools/company.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { Matrix4, Object3D, PerspectiveCamera, Vector3 } from '../assets/palace/vendor/three.module.min.js';
import { createFolk } from '../assets/palace/company/folk.js';
import { crowd } from '../assets/palace/company/crowd.js';
import { figure, joints, size } from '../assets/palace/company/figure.js';
import { carry, follow, pose, walker } from '../assets/palace/company/gait.js';
import { openLine } from '../assets/palace/company/line.js';
import { hats, lookOf, looks } from '../assets/palace/company/looks.js';

const near = (a, b, by = 0.02, why) => assert.ok(Math.abs(a - b) <= by, `${why || 'they differ'}: ${a} and ${b}`),
  // What the server says about somebody: a clock, 1 for outside, centimetres, hundredths.
  at = (t, x = 0, z = 1000, yaw = 0, how = 0, room = 1) => [t, room, x, z, yaw, 0, how];

// Lets a village run for a while. `says` is what arrives, and when.
function evening(says, { until, me = { room: 1, x: 0, z: 3000, yaw: 0 }, seen = () => {}, folk = createFolk() } = {}) {
  const mail = [...says].sort(([a], [b]) => a - b);
  for (let now = 0; now <= until; now += 1000 / 60) {
    while (mail.length && mail[0][0] <= now) folk.hear(mail.shift()[1], now);
    seen(now, folk.step(now, 1 / 60, me), folk);
  }
  return folk;
}
const shown = (list, id) => list.find((p) => p.id === id);

test('Everybody can be told apart, and a look is only a number', () => {
  const all = new Set();
  for (let i = 0; i < looks; i++) {
    const look = lookOf(i);
    assert.ok(look.hat >= 0 && look.hat < hats.length);
    all.add(JSON.stringify(look));
  }
  assert.equal(all.size, looks);
  assert.deepEqual(lookOf(looks + 3), lookOf(3));
});

test('Somebody who walks is seen walking evenly, just a moment later', () => {
  const news = [[0, [['you', 1, 0], ['in', 2, 5, ...at(70000)]]]];
  // Two metres a second to the east, heard about ten times a second over an uneven line.
  for (let i = 0; i <= 20; i++) news.push([1000 + i * 100 + (i % 3) * 25, [...(i ? [] : [['at', 2, ...at(70900)]]), ['at', 2, ...at(71000 + i * 100, i * 20)]]]);
  const steps = [];
  let before = null;
  evening(news, {
    until: 3600,
    seen(now, list) {
      const p = shown(list, 2);
      if (now > 1400 && now < 3000) steps.push((p.walker.x - before) * 60);
      before = p.walker.x;
      if (now > 3500) near(p.walker.x, 4, 0.001, 'they arrive where they are');
    }
  });
  for (const speed of steps) near(speed, 2, 0.35, 'speed');
});

test('Standing still for a long time doesn’t make the next step slow', () => {
  const seen = [];
  evening([[0, [['you', 1, 0], ['in', 2, 5, ...at(5000)]]], [20000, [['at', 2, ...at(24900)], ['at', 2, ...at(25000, 36)]]], [20100, [['at', 2, ...at(25100, 72)]]]], {
    until: 20400,
    seen: (now, list) => seen.push([now, shown(list, 2).walker.x])
  });
  assert.equal(seen.find(([now]) => now > 20050)[1], 0);
  near(seen.at(-1)[1], 0.72, 0.001);
});

test('A phone that slept for a moment has a clock that’s behind, and still its owner walks on evenly', () => {
  const news = [[0, [['you', 1, 0], ['in', 2, 5, ...at(5000)]]]];
  for (let i = 1; i <= 5; i++) news.push([i * 100, [['at', 2, ...at(5000 + i * 100, i * 20)]]]);
  // Ten seconds went by here, and only one of them there.
  for (let i = 0; i <= 60; i++) news.push([10500 + i * 100 + (i % 3) * 25, [['at', 2, ...at(6500 + i * 100, 100 + i * 20)]]]);
  const steps = [];
  let before = null;
  evening(news, {
    until: 16400,
    seen(now, list) {
      const { x } = shown(list, 2).walker;
      if (now > 13200) steps.push((x - before) * 60);
      before = x;
    }
  });
  for (const speed of steps) near(speed, 2, 0.35, 'speed');
});

test('A turn takes the short way round', () => {
  const yaws = [];
  evening([[0, [['you', 1, 0], ['in', 2, 5, ...at(1000, 0, 1000, 310)], ['at', 2, ...at(1100, 0, 1000, -310)]]]], { until: 600, seen: (now, list) => yaws.push(shown(list, 2).walker.look) });
  for (const yaw of yaws) assert.ok(Math.abs(yaw) > 3.09, `${yaw}`);
});

test('Somebody who goes through the door doesn’t slide through the wall', () => {
  const places = new Set();
  evening([[0, [['you', 1, 0], ['in', 2, 5, ...at(1000, 0, 215, 0, 0, 0)], ['at', 2, ...at(1100, 0, 438)]]]], {
    until: 900,
    seen(now, list) {
      const p = shown(list, 2);
      places.add(`${p.room} ${p.walker.z}`);
    }
  });
  assert.deepEqual([...places], ['0 2.15', '1 4.38']);
});

test('People appear softly and go softly, and then they’re really gone', () => {
  const here = [],
    folk = evening([[0, [['you', 1, 0]]], [100, [['in', 2, 5, ...at(1000)]]], [2000, [['out', 2]]]], {
      until: 4000,
      seen: (now, list) => here.push(shown(list, 2)?.here ?? 0)
    });
  assert.equal(here[0], 0);
  assert.equal(Math.max(...here), 1);
  for (let i = 1; i < here.length; i++) assert.ok(Math.abs(here[i] - here[i - 1]) < 0.1, 'nobody pops up');
  assert.equal(here.at(-1), 0);
  assert.equal(folk.people.length, 0);
});

test('A new line brings the ones who are still there, and lets go of the others', () => {
  const folk = createFolk();
  folk.hear([['you', 1, 0], ['in', 2, 5, ...at(1000)], ['in', 3, 6, ...at(1000)]], 0);
  assert.equal(folk.people.length, 2);
  folk.hear([['you', 1, 0], ['in', 3, 6, ...at(4000, 50)]], 4000);
  assert.deepEqual(folk.people.map(({ id }) => id), [3]);
  folk.lost(5000);
  folk.step(6000, 0.1, null);
  assert.equal(folk.people.length, 1, 'a short break doesn’t matter');
  for (let now = 6000; now < 15000; now += 100) folk.step(now, 0.1, null);
  assert.equal(folk.people.length, 0);
});

test('Nobody stands inside anybody else', () => {
  const me = { room: 1, x: 0, z: 10, yaw: 0 },
    room = (x, z) => Math.abs(x) < 3 && z > 6 && z < 10.4,
    folk = createFolk({ free: (r, x, z) => room(x, z) }),
    list = evening([[0, [['you', 1, 0], ...[2, 3, 4, 5].map((id) => ['in', id, id, ...at(1000)])]]], { until: 4000, me, folk }).step(4016, 1 / 60, me),
    spots = [me, ...list.map(({ walker: w }) => w)];
  assert.equal(list.length, 4);
  for (const [i, a] of spots.entries()) for (const b of spots.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.7, 'two of them are in the same place');
  for (const { walker: w } of list) assert.ok(room(w.x, w.z), 'they stay on the floor');
  assert.ok(list.some(({ walker: w }) => w.z < 9.2 && Math.abs(w.x) < 1), 'one of them is where I can see them');
  // I walk off, and they go back to where they really are.
  evening([], { until: 3000, me: { ...me, z: 7 }, folk });
  const [first] = folk.step(9000, 1 / 60, { ...me, z: 7 });
  near(first.walker.x, 0, 0.001);
  near(first.walker.z, 10, 0.001);
});

test('Whoever walks past somebody isn’t pushed out of the way', () => {
  const news = [[0, [['you', 1, 0], ['in', 2, 5, ...at(1000, -200)], ['in', 3, 5, ...at(1000, 0)]]]];
  for (let i = 0; i <= 20; i++) news.push([1000 + i * 100, [...(i ? [] : [['at', 2, ...at(1900, -200)]]), ['at', 2, ...at(2000 + i * 100, -200 + i * 20)]]]);
  evening(news, {
    until: 3200,
    seen(now, list) {
      near(shown(list, 2).walker.z, 10, 0.001);
      if (now < 2600) near(shown(list, 3).walker.x, 0, 0.001);
    }
  });
});

test('A lantern goes up for a hello, and is dim while somebody looks elsewhere', () => {
  const up = [],
    dim = [],
    folk = createFolk();
  evening([[0, [['you', 1, 0], ['in', 2, 5, ...at(1000)], ['in', 3, 6, ...at(1000, 300, 1000, 0, 1)]]], [1000, [['hello', 2]]]], {
    until: 6000,
    folk,
    seen(now, list) {
      up.push([now, shown(list, 2).walker.hello]);
      dim.push([shown(list, 3).walker.nap, shown(list, 3).power]);
    }
  });
  assert.equal(up.find(([now]) => now > 900)[1], 0);
  assert.ok(up.find(([now]) => now > 1800)[1] > 0.95);
  assert.equal(up.at(-1)[1], 0);
  assert.equal(dim.at(-1)[0], 1);
  assert.ok(dim.at(-1)[1] < 0.4);
});

test('Two people have a seat at the card table, and everybody else plays unseen', () => {
  const seats = [{ x: 12, z: 17, yaw: 1 }, { x: 13, z: 18, yaw: 2 }],
    list = evening([[0, [['you', 1, 0], ...[4, 2, 3].map((id) => ['in', id, id, ...at(1000, 900, 1700, 0, 2)])]]], { until: 2000, folk: createFolk({ seats }) }).step(2016, 1 / 60, null);
  assert.deepEqual(list.map((p) => [p.id, p.walker.x, p.walker.z, p.walker.seat]), [[2, 12, 17, 1], [3, 13, 18, 1]]);
});

test('The feet stay where they’ve been put', () => {
  for (const speed of [1.2, 2.2, 3.65]) {
    const w = walker(),
      foot = new Matrix4(),
      sole = new Vector3(),
      drift = [];
    let low = 0,
      before = null;
    for (let i = 0; i < 240; i++) {
      follow(w, { x: 0, z: (-i * speed) / 120, yaw: 0, pitch: 0 }, 1 / 120);
      pose(w, (joint, matrix) => joints[joint] === 'footR' && foot.copy(matrix));
      sole.set(0, -size.shin * size.tall, 0).applyMatrix4(foot);
      low = Math.min(low, sole.y);
      if (i > 90 && before && sole.y < 0.03 && before.y < 0.03) drift.push(Math.abs(sole.z - before.z) * 120);
      before = sole.clone();
    }
    assert.ok(low > -0.03, `they sink ${low} m into the ground at ${speed} m/s`);
    assert.ok(drift.length > 5, 'they never touch the ground');
    drift.sort((a, b) => a - b);
    assert.ok(drift[drift.length >> 1] < speed * 0.3, `a foot on the ground slides with ${drift[drift.length >> 1]} at ${speed} m/s`);
  }
});

test('My own lantern comes up into view, on a wide screen as well as on a phone', () => {
  for (const [fov, aspect] of [[59, 1.78], [59, 1.45], [81, 0.46], [59, 2.16]])
    for (const pitch of [0, -0.5, 0.5]) {
      const camera = new PerspectiveCamera(fov, aspect, 0.045, 260);
      camera.position.set(3, 1.7, 9);
      camera.rotation.set(pitch, 2.2, 0, 'YXZ');
      camera.updateMatrixWorld();
      const { light } = carry(camera, 1, 0, () => {}),
        seen = light.clone().project(camera);
      assert.ok(seen.x > 0.1 && seen.x < 0.72 && Math.abs(seen.y) < 0.5 && seen.z < 1, `at ${aspect}: ${seen.toArray()}`);
      // On a narrow screen it would hide whoever I'm saying hello to.
      if (aspect < 1) assert.ok(seen.y < -0.2, `it hangs low: ${seen.y}`);
      const away = carry(camera, 0, 0, () => {}).light.clone().project(camera);
      assert.ok(away.y < -1.25, `and it goes away again: ${away.y}`);
    }
});

test('My own arm comes from outside the picture in a window of any shape, and it’s one sleeve', () => {
  for (const [fov, aspect] of [[84, 0.46], [70, 0.75], [59, 1.6], [59, 2.02], [59, 2.37], [59, 3.3]]) {
    const camera = new PerspectiveCamera(fov, aspect, 0.045, 260),
      at = {};
    camera.rotation.set(0.1, 2.2, 0, 'YXZ');
    camera.updateMatrixWorld();
    carry(camera, 1, 0, (i, m) => (at[joints[i]] = m.clone()));
    const shoulder = new Vector3().applyMatrix4(at.armR).project(camera);
    assert.ok(shoulder.x > 1.1 || shoulder.y < -1.1, `at ${aspect} it ends at ${shoulder.toArray().map((n) => n.toFixed(2))}`);
    // The elbow is a ball, and it has to be somewhere inside the other piece.
    const elbow = new Vector3(0, -size.arm * size.tall, 0).applyMatrix4(at.armR).applyMatrix4(at.handR.clone().invert()),
      along = -elbow.y / ((size.hand - 0.055) * size.tall),
      thick = new Vector3().setFromMatrixScale(at.armR).x * 0.05;
    assert.ok(along > 0 && along < 1 && Math.hypot(elbow.x, elbow.z) < 1e-6, `${along} of the way to the hand`);
    assert.ok(thick < (0.049 + 0.004 * along) * Math.cos(Math.PI / 9), `${thick} is too thick`);
    // Where one piece goes into the other there's hardly a step.
    const step = 0.049 - new Vector3().setFromMatrixScale(at.armR).x * 0.0502;
    assert.ok(step > 0 && step < 0.0025, `a step of ${step}`);
  }
});

test('The figure is whole: every piece hangs on a joint, and there’s a hat for every head', () => {
  const g = figure(),
    rig = g.getAttribute('rig'),
    seen = new Set(),
    worn = new Set();
  for (let i = 0; i < rig.count; i++) {
    seen.add(rig.getX(i));
    worn.add(rig.getZ(i));
  }
  assert.equal(seen.size, joints.length);
  assert.deepEqual([...worn].sort(), [0, ...hats.map((_, i) => i + 1)]);
  assert.ok([...g.getAttribute('position').array, ...g.getAttribute('normal').array].every(Number.isFinite));
  assert.ok(rig.count / 3 < 6000, `${rig.count / 3} triangles`);
});

// A line without a server behind it. Time only passes when the test says so.
function switchboard() {
  const board = { now: 0, lines: [], jobs: [], heard: [] };
  class Socket {
    constructor(url) {
      Object.assign(this, { url, said: [], readyState: 0 });
      board.lines.push(this);
    }
    send(text) {
      this.said.push(JSON.parse(text));
    }
    close(code) {
      Object.assign(this, { readyState: 3, code });
    }
    opens() {
      this.readyState = 1;
      this.onopen();
    }
    breaks(code = 1006) {
      this.readyState = 3;
      this.onclose({ code });
    }
  }
  Object.assign(board, {
    options: {
      Socket,
      clock: () => board.now,
      later: (job, ms) => board.jobs.push({ job, at: board.now + ms }) && board.jobs.at(-1),
      never: (job) => (board.jobs = board.jobs.filter((x) => x !== job)),
      luck: () => 0.5,
      hear: (news) => board.heard.push(...news),
      lost: () => board.heard.push(['lost'])
    },
    pass(ms) {
      board.now += ms;
      for (const job of board.jobs.filter((x) => x.at <= board.now)) {
        board.jobs = board.jobs.filter((x) => x !== job);
        job.job();
      }
    }
  });
  return board;
}
const spot = (x = 0, more) => ({ room: 1, x, z: 10, yaw: 0, pitch: 0, how: 0, ...more });

test('The line says where I am: ten times a second, and only when I’ve moved', () => {
  const board = switchboard(),
    line = openLine('ws://somewhere/village', { look: 7, ...board.options });
  assert.equal(board.lines.length, 0, 'nothing to say yet');
  line.at(spot(1));
  const [socket] = board.lines;
  assert.equal(socket.url, 'ws://somewhere/village');
  board.pass(80);
  socket.opens();
  const [{ look, key, at: first }] = socket.said;
  assert.equal(look, 7);
  assert.match(key, /^[\w-]{16,40}$/);
  assert.deepEqual(first, [80, 1, 100, 1000, 0, 0, 0]);
  for (let i = 0; i < 60; i++) {
    board.pass(1000 / 60);
    line.at(spot(1));
  }
  assert.equal(socket.said.length, 1, 'standing still is no news');
  for (let i = 1; i <= 60; i++) {
    board.pass(1000 / 60);
    line.at(spot(1 + i / 60));
  }
  const moves = socket.said.slice(1);
  assert.ok(moves.length >= 9 && moves.length <= 12, `${moves.length} in a second`);
  assert.deepEqual(moves[0].slice(1), first.slice(1), 'first that I was still there until now');
  assert.ok(moves[1][0] - moves[0][0] <= 101);
  assert.ok(moves.flat().every(Number.isInteger));
  for (let i = 0; i < 12; i++) {
    board.pass(1000 / 60);
    line.at(spot(2, { yaw: -7, pitch: 0.2 }));
  }
  assert.deepEqual(socket.said.at(-1).slice(1), [1, 200, 1000, -72, 20, 0], 'and in the end exactly where I stand');
});

test('A line that breaks is tried again, more and more patiently, and as the same person', () => {
  const board = switchboard(),
    line = openLine('ws://somewhere/village', { look: 7, ...board.options });
  line.at(spot());
  board.lines[0].opens();
  const { key } = board.lines[0].said[0];
  board.lines[0].breaks();
  assert.deepEqual(board.heard, [['lost']]);
  const waits = [];
  for (let n = 1; n < 9; n++) {
    let ms = 0;
    while (board.lines.length === n && ms < 1e5) board.pass(100), (ms += 100);
    waits.push(ms);
    board.lines[n].breaks();
  }
  assert.ok(waits[0] <= 1500 && waits.every((ms, i) => !i || ms >= waits[i - 1]) && waits.at(-1) <= 45e3 && waits.at(-1) >= 15e3, `${waits}`);
  board.pass(6e4);
  board.lines.at(-1).opens();
  assert.equal(board.lines.at(-1).said[0].key, key);
  assert.equal(board.heard.filter(([x]) => x === 'lost').length, 1, 'it only broke once');
});

test('Whoever leaves is really gone, and can come back', () => {
  const board = switchboard(),
    line = openLine('ws://somewhere/village', { look: 7, ...board.options });
  line.at(spot());
  board.lines[0].opens();
  line.leave();
  assert.equal(board.lines[0].code, 1000);
  board.pass(1e5);
  assert.equal(board.lines.length, 1);
  line.hello();
  line.at(spot(3));
  assert.equal(board.lines.length, 2);
  board.lines[1].opens();
  assert.equal(board.lines[1].said[0].at[2], 300);
  line.hello();
  assert.equal(board.lines[1].said.at(-1), 'hello');
  board.lines[1].onmessage({ data: '[["you",4,9]]' });
  assert.deepEqual(board.heard.at(-1), ['you', 4, 9]);
});

test('Everything is ready to be drawn before the first one comes, and an empty village costs nothing', () => {
  const place = new Object3D(),
    { group, draw } = crowd(place);
  draw([]);
  draw([]);
  assert.ok(group.visible, 'it hasn’t been drawn yet');
  // What the renderer does with each of them, even when there’s nobody to draw.
  for (const mesh of group.children) mesh.onAfterRender();
  draw([]);
  assert.equal(group.visible, false);
  draw([{ walker: walker(0.3), look: 5, here: 1, power: 1 }]);
  assert.ok(group.visible);
  assert.deepEqual(group.children.map(({ geometry }) => geometry.instanceCount), group.children.map(() => 1));
});
