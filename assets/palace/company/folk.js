import { shortest } from '../walk-motion.js';
import { follow, walker } from './gait.js';

// Where everybody is right now, from what the server says about them ten times a second.
// They're shown a moment later than it's heard, so that the next step is already known when
// somebody takes it, and an uneven line doesn't make them stumble.
const behind = 190,
  // After a line breaks, they stay for as long as it usually takes to come back.
  patience = 7000;
const { abs, min, max, hypot, sin, cos } = Math,
  limit = (x, lo, hi) => min(hi, max(lo, x)),
  toward = (a, b, step) => (a < b ? min(b, a + step) : max(b, a - step));

export function createFolk({ free = () => true, height = () => 0, seats = [] } = {}) {
  const people = new Map(),
    self = { room: null, x: 0, z: 0, yaw: 0, still: 0 };
  let broken = null,
    last = null,
    you = null;

  const read = ([t, room, x, z, yaw, pitch, how]) => ({ t, room, x: x / 100, z: z / 100, yaw: yaw / 100, pitch: pitch / 100, how });
  function arrive(p, news, now) {
    const at = read(news);
    // The quickest news of the last two seconds tells how far apart the two clocks are. A
    // phone that slept has one that's behind.
    p.lags.push(now - at.t);
    if (p.lags.length > 20) p.lags.shift();
    p.lag = min(...p.lags);
    if (p.path.length === 1) p.clock = max(p.clock, now - p.lag - behind);
    p.path.push(at);
    // Nobody has been looking for a while.
    if (p.path.length > 50) p.clock = max(p.clock, p.path.splice(0, 25)[24].t);
  }
  function hear(news, now) {
    let there = null;
    for (const [what, id, ...more] of news) {
      const p = people.get(id);
      if (what === 'you') {
        you = { id, look: more[0] };
        there = new Set();
        broken = null;
      } else if (what === 'in') {
        const [look, ...at] = more;
        there?.add(id);
        if (p && !p.gone) {
          p.look = look;
          arrive(p, at, now);
        } else {
          const lag = now - at[0];
          people.set(id, { id, look, path: [read(at)], lags: [lag], lag, clock: at[0] - behind, walker: walker(((id * 0.618) % 1) + 0.01), room: null, at: null, off: { x: 0, z: 0 }, side: null, still: 0, here: 0, power: 0, greets: null, gone: false });
        }
      } else if (!p) continue;
      else if (what === 'at') arrive(p, more, now);
      else if (what === 'hello') p.greets = 0;
      else if (what === 'out') p.gone = true;
    }
    if (there) for (const p of people.values()) if (!there.has(p.id)) p.gone = true;
  }

  function place(p, now, ms) {
    const { path } = p,
      want = now - p.lag - behind,
      gap = want - p.clock;
    // A little faster or slower until it's right again, and only then a jump.
    p.clock += path.length === 1 ? max(0, gap) : abs(gap) > 1500 ? gap : limit(gap, ms * 0.5, ms * 1.5);
    while (path.length > 1 && path[1].t <= p.clock) path.shift();
    const [a, b] = path,
      together = b && a.room === b.room && a.how === b.how && hypot(b.x - a.x, b.z - a.z) < 2.5,
      k = together ? limit((p.clock - a.t) / max(1, b.t - a.t), 0, 1) : 0;
    if (!k) return a;
    return { ...a, x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: a.yaw + shortest(b.yaw - a.yaw) * k, pitch: a.pitch + (b.pitch - a.pitch) * k };
  }

  // Whoever rests where somebody else already is takes a step to the side. For me that's
  // to where I can see them, because everybody starts in the same place.
  const close = (a, b) => a.room === b.room && hypot(a.x - b.x, a.z - b.z) < 0.75;
  function beside(p, other, taken) {
    const mine = other === self,
      fits = (side) => {
        const spot = { room: p.room, x: p.at.x + side.x, z: p.at.z + side.z };
        return free(p.room, spot.x, spot.z) && !taken.some((o) => close(o, spot)) && side;
      };
    if (p.side && fits(p.side)) return p.side;
    for (const far of mine ? [2, 1.5, 1] : [0.8, 1.4, 2.1])
      for (let i = 0; i < 12; i++) {
        const a = mine ? other.yaw + (i % 2 ? -1 : 1) * (0.5 + 0.45 * (i >> 1)) : p.id * 2.4 + i * 0.52,
          side = fits({ x: other.x + sin(a) * far - p.at.x, z: other.z - cos(a) * far - p.at.z });
        if (side) return side;
      }
    return null;
  }

  return {
    hear,
    lost(now) {
      broken ??= now;
    },
    get you() {
      return you;
    },
    get people() {
      return [...people.values()].filter(({ gone }) => !gone);
    },
    // Everybody who can be seen now, in the order they came. `me` is where I am.
    step(now, dt, me, still = false) {
      const ms = last === null ? 0 : max(0, now - last),
        list = [...people.values()].sort((a, b) => a.id - b.id),
        chairs = [...seats],
        taken = [];
      last = now;
      if (broken !== null && now - broken > patience) for (const p of list) p.gone = true;
      if (me) {
        const moved = me.room !== self.room || hypot(me.x - self.x, me.z - self.z) > 0.002;
        self.still = moved ? 0 : self.still + dt;
        // Looking around doesn't make anybody walk around me.
        if (moved) self.yaw = me.yaw;
        Object.assign(self, { room: me.room, x: me.x, z: me.z });
        if (self.still > 0.7) taken.push(self);
      }
      const seen = list.filter((p) => {
        const at = p.gone && p.at ? p.at : place(p, now, ms),
          { walker: w } = p,
          chair = at.how === 2 ? chairs.shift() : null,
          spot = chair ? { ...at, ...chair, pitch: -0.25 } : at,
          moved = p.at ? hypot(spot.x - p.at.x, spot.z - p.at.z) : 0;
        // Through a door, onto a chair, or somewhere else altogether.
        if (!p.at || spot.room !== p.room || moved > 2.5 || !chair !== !p.chair) {
          Object.assign(p, { room: spot.room, chair, here: 0, power: 0, side: null, off: { x: 0, z: 0 }, still: 0 });
          Object.assign(w, { x: spot.x, z: spot.z, heading: spot.yaw, pace: 0, busy: 0, seat: chair ? 1 : 0, turning: false });
        } else p.still = moved > 0.002 ? 0 : p.still + dt;
        p.at = spot;
        const other = p.still > 0.7 && !chair && taken.find((o) => close(o, { room: p.room, x: spot.x, z: spot.z }));
        p.side = other ? beside(p, other, taken) : null;
        const { x: sx, z: sz } = p.side || { x: 0, z: 0 },
          way = hypot(sx - p.off.x, sz - p.off.z),
          go = way ? min(1, (dt * 1.4) / way) : 0;
        p.off = go === 1 ? { x: sx, z: sz } : { x: p.off.x + (sx - p.off.x) * go, z: p.off.z + (sz - p.off.z) * go };
        if (p.still > 0.7) taken.push({ room: p.room, x: spot.x + sx, z: spot.z + sz });

        const x = spot.x + p.off.x,
          z = spot.z + p.off.z;
        follow(w, { x, z, yaw: spot.yaw, pitch: spot.pitch }, dt, still);
        w.y = height(p.room, x, z);
        // Up in a third of a second, down again after two.
        if (p.greets !== null) p.greets += dt;
        if (p.greets > 2.4) p.greets = null;
        const up = p.greets === null ? 0 : limit(min(p.greets / 0.34, (2.4 - p.greets) / 0.5), 0, 1),
          away = at.how === 1 ? 1 : 0;
        w.hello = up * up * (3 - 2 * up);
        w.nap = toward(w.nap, away, dt / 0.8);
        // First there's a light, and then somebody is behind it.
        p.power = toward(p.power, p.gone ? 0 : (away ? 0.3 : 1) + 0.7 * w.hello, dt * 2.6);
        p.here = p.gone ? max(0, p.here - (p.power < 0.45 ? dt / 0.6 : 0)) : min(1, p.here + (p.power > 0.2 ? dt / 0.7 : 0));
        if (p.gone && !p.here) people.delete(p.id);
        // There are only so many chairs. Everybody else is somewhere in a game of their own.
        return at.how !== 2 || chair;
      });
      return seen;
    }
  };
}
