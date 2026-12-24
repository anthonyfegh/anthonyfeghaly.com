// What the tools and the projects have in common: ways to aim, to fall on things,
// to follow somebody and to keep a few helpers around.
export const tau = Math.PI * 2;

// Things a tool keeps around: a snake's joints, four books, two friends.
export function keep(tool, count, make) {
  tool.bits ||= [];
  while (tool.bits.length < count) tool.bits.push(make(tool.bits.length));
  if (tool.bits.length > count) tool.bits.length = count;
  return tool.bits;
}
export const angleTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
export const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const swing = (a) => a - Math.round(a / tau) * tau;

// Several different bugs, nearest first.
export function some(game, x, z, range, count) {
  const list = [];
  while (list.length < count) {
    const bug = game.nearest(x, z, range, (other) => list.includes(other));
    if (!bug) break;
    list.push(bug);
  }
  return list;
}
export function crowds(game, x, z, range, r, count) {
  const list = [];
  while (list.length < count) {
    const spot = game.thickest(x, z, range, r, list);
    if (!spot) break;
    // Bugs keep walking while things fall, so aim where they'll be.
    list.push({ x: spot.x + spot.bug.vx * 0.4, z: spot.z + spot.bug.vz * 0.4 });
  }
  return list;
}
export function fall(game, kind, at, time, act, more = {}) {
  game.falls.push({ kind, x: at.x, z: at.z, age: 0, time, act, ...more });
}
// Everything in a straight strip that starts at x, z.
export function strip(game, x, z, angle, reach, wide, act) {
  const ux = Math.sin(angle),
    uz = Math.cos(angle);
  game.near(x + ux * reach * 0.5, z + uz * reach * 0.5, reach * 0.5 + wide, (bug) => {
    const dx = bug.x - x,
      dz = bug.z - z,
      along = dx * ux + dz * uz,
      off = Math.abs(dx * uz - dz * ux);
    if (along > -bug.r && along < reach + bug.r && off < wide + bug.r) act(bug, ux, uz);
  });
}
// Somebody who tags along, a step behind.
export function follow(bit, x, z, pace, dt) {
  const dx = x - bit.x,
    dz = z - bit.z,
    d = Math.hypot(dx, dz);
  if (d > 9) {
    bit.x = x;
    bit.z = z;
  } else if (d > 0.06) {
    const go = Math.min(d, pace * dt * Math.min(1.6, 0.3 + d));
    bit.x += (dx / d) * go;
    bit.z += (dz / d) * go;
    bit.walked = (bit.walked || 0) + go;
    if (d > 0.2) bit.yaw = Math.atan2(dx, dz);
  }
  bit.moving = d > 0.2;
}

export function ring(game, tool, damage, max, voice) {
  const { x, z } = game.hero;
  game.rings.push({ x, z, r: 0.2, max, pace: 8.6, age: 0, damage, tool, voice, last: new Set(), push: 2.2 });
  game.emit('ring', { x, z, voice });
}

// Stare at the toughest bugs in range, for longer and longer.
export function watch(game, tool, s, dt, from) {
  const { hero } = game;
  tool.locks = (tool.locks || []).filter(({ bug }) => !bug.dead && !(bug.gone > 0) && apart(bug, hero) < s.reach + 1.2);
  if (tool.locks.length > s.count) tool.locks.length = s.count;
  if (tool.locks.length < s.count && (tool.look = (tool.look || 0) - dt) <= 0) {
    tool.look = 0.14;
    let best = null;
    game.near(hero.x, hero.z, s.reach, (bug) => {
      if (tool.locks.some((lock) => lock.bug === bug)) return;
      if (!best || bug.hp > best.hp) best = bug;
    });
    if (best) {
      tool.locks.push({ bug: best, time: 0 });
      game.emit('lock', { x: best.x, z: best.z });
    }
  }
  tool.from = from || hero;
  game.each(
    tool,
    s.every,
    () => {
      if (!tool.locks.length) return false;
      for (const lock of tool.locks) {
        lock.time += s.every;
        game.hurt(lock.bug, s.damage * (1 + s.ramp * Math.min(1, lock.time / 3)), tool);
      }
    },
    dt
  );
}

export const lost = (bug) => bug.dead || bug.gone > 0;

// The ones with the most left in them.
export function toughest(game, x, z, range, count, skip) {
  const list = [];
  game.near(x, z, range, (bug) => {
    if (!skip?.(bug)) list.push(bug);
  });
  return list.sort((a, b) => b.hp - a.hp).slice(0, count);
}

// Somebody with a mind of their own. They pick the nearest bug that nobody else
// in the crew is after, run to it, and come home when there's nothing to do.
// Gives back the bug once it's within reach.
export function hunt(game, bit, crew, { leash, pace, gap, home }, dt) {
  const { hero } = game;
  if (!bit.goal || lost(bit.goal) || apart(bit.goal, hero) > leash + 0.6)
    bit.goal = game.nearest(
      bit.x,
      bit.z,
      6,
      (bug) => apart(bug, hero) > leash || crew.some((other) => other !== bit && other.goal === bug)
    );
  const to = bit.goal || home,
    far = apart(bit, to),
    room = bit.goal ? bit.goal.r + gap : 0;
  if (far > room * 0.7) follow(bit, to.x, to.z, pace, dt);
  game.ground.settle(bit, 0.2);
  return bit.goal && far < room + 0.2 ? bit.goal : null;
}

// Somebody who gets about in jumps, from one crowd to the next.
export function jump(game, bit, { range, r, every, home, high = 1.1, land }, dt) {
  const { hero } = game;
  if (bit.t < 1) {
    bit.t = Math.min(1, bit.t + dt / bit.time);
    bit.x = bit.fromX + (bit.toX - bit.fromX) * bit.t;
    bit.z = bit.fromZ + (bit.toZ - bit.fromZ) * bit.t;
    bit.y = 4 * bit.high * bit.t * (1 - bit.t);
    if (bit.t < 1) return;
    land(bit);
    bit.wait = Math.max(0.06, every - bit.time);
    return;
  }
  if ((bit.wait -= dt) > 0) return;
  const spot = range && crowds(game, hero.x, hero.z, range, r, 1)[0];
  const to = spot ? { x: spot.x, z: spot.z } : home;
  if (!spot && apart(bit, to) < 1.3) {
    bit.wait = 0.2;
    return;
  }
  game.ground.settle(to, 0.5);
  const far = apart(bit, to);
  Object.assign(bit, { t: 0, fromX: bit.x, fromZ: bit.z, toX: to.x, toZ: to.z, yaw: angleTo(bit, to) });
  bit.time = 0.36 + Math.min(0.3, far * 0.04);
  bit.high = high + far * 0.16;
  game.emit('hop', { x: bit.x, z: bit.z });
}
