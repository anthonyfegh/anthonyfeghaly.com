import * as T from '../vendor/three.module.min.js';
import { clippedAt } from '../geometry.js';
import { stools } from '../grounds-layout.js';
import { rooms } from '../meridian/where.js';
import { floorHeight, onFloor } from '../walk-floor.js';
import { crowd } from './crowd.js';
import { createFolk } from './folk.js';
import { openLine } from './line.js';
import { lookOf, looks } from './looks.js';
import { companySign, side } from './sign.js';

// Everybody else who's in the village at the same time, wherever they came from. They walk
// where they walk, with a lantern of their own, and they see me doing the same. Whoever is
// playing one of the games isn't out here, except for the two who fit at the card table.
const places = ['cottage', 'patio'];

// What somebody wears stays the same from one evening to the next.
function wardrobe() {
  let look = NaN;
  try {
    look = parseInt(localStorage.getItem('palace.look'), 10);
  } catch {}
  if (look >= 0 && look < looks) return look;
  look = Math.floor(Math.random() * looks);
  try {
    localStorage.setItem('palace.look', look);
  } catch {}
  return look;
}

export function company({ root, camera, canvas, scene, calm, redraw, enabled, where, cue }) {
  const address = rooms();
  // Read from a file, there's nobody to ask.
  if (!address) return { settle() {}, frame: () => false, show() {}, play() {}, at: () => null, greet: () => false, people: () => [] };
  const look = wardrobe(),
    folk = createFolk({
      free: (room, x, z) => onFloor(places[room], x, z),
      height: (room, x, z) => floorHeight(places[room], x, z),
      seats: stools
    }),
    line = openLine(`${address.replace(/^http/, 'ws')}/village`, { look, hear, lost: () => folk.lost(performance.now()) }),
    crowds = {},
    me = { eye: camera, look, here: 1, power: 0, walker: { hello: 0, clock: 0, x: 0, y: 0, z: 0 } },
    sign = companySign(root, { enabled, greet: () => greet() });
  sign.light = lookOf(look).light;
  let how = 0,
    out = false,
    left = null,
    raised = null,
    greeted = -Infinity,
    drawn = [];

  function hear(news) {
    const now = performance.now();
    folk.hear(news, now);
    for (const [what, id] of news) {
      // The colour I came in was taken, and this is the one I have tonight.
      if (what === 'you') sign.light = lookOf((me.look = folk.you.look)).light;
      const p = what === 'hello' && folk.people.find((x) => x.id === id);
      if (!p) continue;
      sign.hello(lookOf(p.look).light);
      cue('hello', p.at ? side(where(), p.at) : 0);
    }
    redraw();
  }
  // Whoever is out here. A third one at the card table is somewhere in a game of their own.
  const outside = () => folk.people.filter(({ at, chair }) => at && (at.how !== 2 || chair));
  const say = (now) => {
    const spot = where();
    out = true;
    line.at({ ...spot, room: places.indexOf(spot.room), how }, now);
  };

  // My lantern goes up, and everybody sees it.
  function greet() {
    const now = performance.now();
    if (now - greeted < 900 || !outside().length) return false;
    greeted = now;
    raised = 0;
    line.hello();
    cue('greet');
    redraw();
    return true;
  }

  const go = () => {
    out = false;
    line.leave();
  };
  window.addEventListener('pagehide', go);

  const ray = new T.Raycaster(),
    cursor = new T.Vector2(),
    foot = new T.Vector3(),
    top = new T.Vector3(),
    onRay = new T.Vector3();
  // Who is the first one along this line, unless they're further away than `far`?
  function along({ ray: line }, far = Infinity) {
    let first = null;
    for (const p of drawn) {
      const { x, y, z } = p.walker,
        off = Math.sqrt(line.distanceSqToSegment(foot.set(x, y + 0.2, z), top.set(x, y + (p.chair ? 1.2 : 1.65), z), onRay)),
        distance = onRay.distanceTo(line.origin);
      // Somebody far away is small, and still has to be possible to hit.
      if (p.gone || p.here < 0.5 || distance > far || off > Math.max(0.3, distance * 0.022)) continue;
      if (!first || distance < first.distance) first = { p, distance };
    }
    return first;
  }
  function hidden({ distance }) {
    const solid = [];
    scene.traverseVisible((node) => node.isMesh && solid.push(node));
    ray.far = Math.max(0, distance - 0.35);
    const wall = ray.intersectObjects(solid, false).some(({ object, face, point }) => {
      const m = Array.isArray(object.material) ? object.material[face.materialIndex] : object.material;
      return m.visible && m.depthWrite && (!m.transparent || m.opacity > 0.15) && !clippedAt(m, point);
    });
    ray.far = Infinity;
    return wall;
  }

  return {
    // One of the two places has been built, and people can be in it from now on.
    settle(room, parent, atlas) {
      crowds[room] = crowd(parent, { atlas });
      crowds[room].draw(folk.people.filter((p) => p.at && p.room === places.indexOf(room)), { calm: calm.matches });
    },
    // Once for every picture. It says whether somebody is moving, and there's more to see.
    frame(time, dt) {
      const spot = where(),
        room = places.indexOf(spot.room),
        now = performance.now();
      if (root.dataset.phase === 'ready') {
        how = 0;
        say();
      }
      const all = folk.step(now, dt / 1000, { ...spot, room }, calm.matches);
      drawn = all.filter((p) => p.room === room);
      if (raised !== null && (raised += dt / 1000) > 2.7) raised = null;
      const up = raised === null ? 0 : Math.min(1, raised / 0.42, (2.7 - raised) / 0.6);
      Object.assign(me.walker, { hello: up * up * (3 - 2 * up), clock: time / 1000, x: spot.x, y: floorHeight(spot.room, spot.x, spot.z), z: spot.z });
      me.power = 1.5 * me.walker.hello;
      for (const [name, c] of Object.entries(crowds)) {
        const here = all.filter((p) => places[p.room] === name);
        c.draw(up && name === spot.room ? [me, ...here] : here, { calm: calm.matches });
      }
      sign.count(outside().length);
      return !!up || drawn.some((p) => p.path.length > 1 || p.walker.busy > 0.01 || p.walker.hello || p.gone || p.here < 1 || p.power !== (p.at.how === 1 ? 0.3 : 1));
    },
    // The village can be seen again, or it can't. For a while I'm still there, with my
    // lantern turned down, and then I've gone home.
    show(on) {
      clearTimeout(left);
      if (on) {
        if (how === 2) say(true);
        return;
      }
      if (!out) return;
      if (how !== 2) how = 1;
      say(true);
      left = setTimeout(go, document.hidden ? 18e4 : 8e3);
    },
    // One of the games has begun, or it's over.
    play(id) {
      if (id === 'meridian') {
        how = 2;
        say(true);
      } else if (id) go();
      else how = 0;
      raised = null;
    },
    along,
    // The person at this place on the screen, unless something is in front of them.
    at(clientX, clientY) {
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera(cursor.set((2 * (clientX - box.left)) / box.width - 1, 1 - (2 * (clientY - box.top)) / box.height), camera);
      const first = along(ray);
      return first && !hidden(first) ? first.p : null;
    },
    greet,
    // For the map.
    people: () => outside().map(({ room, look, walker: { x, z } }) => ({ room: places[room], x, z, light: lookOf(look).light }))
  };
}
