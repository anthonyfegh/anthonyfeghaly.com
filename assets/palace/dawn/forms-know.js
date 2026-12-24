// What the know-how ships. It keeps doing what it did, and the project turns up
// next to you to help. Two skills that ship together use the same ones.
import { tools } from './rules.js';
import { tau, keep, angleTo, apart, crowds, fall, strip, follow, lost, toughest, hunt, jump } from './kit.js';

const ladder = [
  ['High card', 0.9],
  ['Pair', 1.25],
  ['Two pair', 1.7],
  ['Three of a kind', 2.3],
  ['Straight', 3],
  ['Flush', 3.6],
  ['Full house', 4.4],
  ['Four of a kind', 6.5],
  ['Straight flush', 10]
];
export function judge(cards) {
  const ranks = cards.map((card) => card.rank).sort((a, b) => a - b),
    counts = {};
  for (const rank of ranks) counts[rank] = (counts[rank] || 0) + 1;
  const groups = Object.values(counts).sort((a, b) => b - a);
  const flush = cards.every((card) => card.suit === cards[0].suit);
  const wheel = ranks.join() === '0,1,2,3,12'; // ace, two, three, four, five
  const straight = groups.length === 5 && (ranks[4] - ranks[0] === 4 || wheel);
  if (straight && flush) return 8;
  if (groups[0] === 4) return 7;
  if (groups[0] === 3 && groups[1] === 2) return 6;
  if (flush) return 5;
  if (straight) return 4;
  if (groups[0] === 3) return 3;
  if (groups[0] === 2 && groups[1] === 2) return 2;
  return groups[0] === 2 ? 1 : 0;
}
function draw(game, count) {
  const cards = [],
    taken = new Set();
  while (cards.length < count) {
    const n = Math.floor(game.random() * 52);
    if (taken.has(n)) continue;
    taken.add(n);
    cards.push({ rank: n % 13, suit: Math.floor(n / 13) });
  }
  const worth = judge(cards.slice(0, 5));
  return { cards, worth, name: ladder[worth][0], times: ladder[worth][1] };
}

/* ---------------- The Brain ---------------- */
// Titles it gave its own dreams, in the summer of 2026, and the mood of the day.
export const dreams = [
  ['The Interference Era Ends', 'triumph'],
  ['Honest Zeros, Restless Nights', 'grind'],
  ['The Shipping Spree', 'triumph'],
  ['A Digestion Day', 'calm'],
  ['The Thesis Switches On', 'wonder'],
  ['Green Tests, Wrong Model', 'storm'],
  ['A Decision in a Fix’s Clothes', 'calm'],
  ['Three Nights Wrong', 'grind'],
  ['Two More Hands', 'wonder'],
  ['The Replies Come Home', 'triumph'],
  ['A Bug I Had Seen Before', 'calm'],
  ['The Cleanup That Hid The Cause', 'grind'],
  ['Kill The Class, Not The Instance', 'triumph']
];

/* ---------------- The Clone Diaries ---------------- */
// What four copies of the same mind chose to become.
export const jobs = ['engineer', 'teacher', 'cryptographer', 'cartographer'];

/* ---------------- Balatro AI ---------------- */
// Where each card of a hand lies: in a row on your side of the table.
export function seatOf(hero, { cards }, i) {
  const seat = i - (cards.length - 1) / 2,
    gap = Math.min(0.84, 4 / cards.length);
  return { x: hero.x + seat * gap, z: hero.z + 1.32 + seat * seat * 0.03 };
}

export const forms = {
  balatro: {
    use(game, tool, s, dt) {
      const { hero } = game,
        { hand } = tool;
      if (hand && (hand.age += dt) > hand.show && !hand.played) {
        hand.played = true;
        hand.cards.forEach((card, i) => {
          const at = seatOf(hero, hand, i),
            way = hand.aim + (i - (hand.cards.length - 1) / 2) * 0.2,
            a = angleTo(at, { x: hero.x + Math.sin(way) * 5.5, z: hero.z + Math.cos(way) * 5.5 });
          game.shoot({
            kind: 'card',
            card,
            tool,
            ...at,
            vx: Math.sin(a) * s.pace,
            vz: Math.cos(a) * s.pace,
            damage: s.damage * hand.times,
            pierce: s.pierce,
            r: 0.3,
            life: 0.92,
            push: 2
          });
        });
      }
      game.each(
        tool,
        s.every,
        () => {
          const first = game.nearest(hero.x, hero.z, s.reach);
          if (!first) return false;
          // It plays the best of a few hands, and it gets to try more as it learns.
          const tries = 1 + Math.min(6, Math.floor((game.time - tool.shippedAt) / 32));
          let best = draw(game, s.count);
          for (let i = 1; i < tries; i++) {
            const other = draw(game, s.count);
            if (other.worth > best.worth) best = other;
          }
          // On the table first, long enough to see what it is.
          tool.hand = { ...best, aim: angleTo(hero, first), age: 0, show: Math.min(0.55, s.every * 0.48) };
          game.emit('hand', { name: best.name, worth: best.worth, x: hero.x, z: hero.z });
        },
        dt
      );
    }
  },

  olivio: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const olives = keep(tool, s.count, (i) => ({ x: hero.x + 0.8, z: hero.z + 0.4 - i, y: 0, t: 1, wait: 0.5 + i * 0.35, yaw: 0 }));
      for (const oli of olives)
        jump(
          game,
          oli,
          {
            range: 6.8,
            r: s.reach,
            every: s.every,
            home: { x: hero.x + 0.9, z: hero.z + 0.2 },
            land() {
              game.blast(oli.x, oli.z, s.reach, s.damage, tool, { push: 3.4, stun: 0.2, edge: 0.65 });
              game.emit('slam', { x: oli.x, z: oli.z, r: s.reach, kind: 'olive' });
            }
          },
          dt
        );
    },
    witness(game, tool, bug, killer) {
      if (killer !== tool) return;
      tool.saved = (tool.saved || 0) + 1;
      if (tool.saved % 10 === 0) game.drop('letter', bug.x, bug.z, 4);
    }
  },

  forge: {
    use(game, tool, s, dt) {
      const { hero } = game;
      tool.turn = (tool.turn || 0) + dt * 0.55;
      tool.globe = s.reach;
      game.each(
        tool,
        s.every,
        () => {
          game.near(hero.x, hero.z, s.reach, (bug, d, dx, dz) => {
            game.hurt(bug, s.damage, tool, { push: s.push, fx: dx, fz: dz });
          });
        },
        dt
      );
      tool.sparks ||= {};
      game.each(
        tool.sparks,
        1.15,
        () => {
          const cities = [];
          game.near(hero.x, hero.z, s.reach + 4.6, (bug, d) => {
            if (d > s.reach + 0.5) cities.push(bug);
          });
          if (!cities.length) return false;
          for (let i = 0; i < s.count && cities.length; i++) {
            const [bug] = cities.splice(Math.floor(game.random() * cities.length), 1),
              at = { x: bug.x + bug.vx * 0.35, z: bug.z + bug.vz * 0.35 };
            game.emit('arc', { x: hero.x, z: hero.z, tx: at.x, tz: at.z, time: 0.36 });
            game.later(0.36, () => {
              game.blast(at.x, at.z, 1.05, s.burst, tool, { push: 2 });
              game.emit('city', at);
            });
          }
        },
        dt
      );
    }
  },

  smartpot: {
    use(game, tool, s, dt) {
      const { hero } = game,
        pots = (tool.bits ||= []);
      game.each(
        tool,
        s.every,
        () => {
          const at = { x: hero.x - Math.sin(hero.face) * 0.7, z: hero.z - Math.cos(hero.face) * 0.7 };
          game.ground.settle(at, 0.32);
          pots.push({ ...at, yaw: hero.face, age: 0, clock: 0.35, water: 0, bloom: 0, squirt: 0 });
          if (pots.length > s.count) pots.shift();
          game.emit('plant', at);
        },
        dt
      );
      for (const pot of pots) {
        pot.age += dt;
        pot.bloom = Math.max(0, pot.bloom - dt * 0.7);
        pot.squirt = Math.max(0, pot.squirt - dt * 5);
        if ((pot.clock -= dt) > 0) continue;
        const bug = game.nearest(pot.x, pot.z, s.reach);
        if (!bug) {
          pot.clock = 0.12;
          continue;
        }
        pot.clock = s.rate;
        pot.squirt = 1;
        pot.yaw = angleTo(pot, bug);
        const pace = 10,
          lead = apart(pot, bug) / pace,
          a = Math.atan2(bug.x + bug.vx * lead - pot.x, bug.z + bug.vz * lead - pot.z);
        game.shoot({
          kind: 'water',
          tool,
          x: pot.x,
          z: pot.z,
          y: 0.7,
          vx: Math.sin(a) * pace,
          vz: Math.cos(a) * pace,
          damage: s.damage,
          push: s.push,
          pierce: 1,
          r: 0.2,
          life: (s.reach / pace) * 1.15
        });
        if (++pot.water < 15) continue;
        pot.water = 0;
        pot.bloom = 1;
        game.blast(pot.x, pot.z, 2.1, s.damage * 4.5, tool, { push: 4.5 });
        game.heal(3);
        game.emit('bloom', { x: pot.x, z: pot.z });
      }
      while (pots.length && pots[0].age > s.life) pots.shift();
    }
  },

  // Every pair has a hidden number. It grows, and at 0.85 the bond shows.
  bondie: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const bonds = (tool.bonds = (tool.bonds || []).filter(
        ({ a, b }) => !lost(a) && (b === hero || !lost(b)) && apart(a, b) < s.hop * 1.8 + a.r
      ));
      game.each(
        tool,
        s.every,
        () => {
          for (let i = bonds.length - 1; i >= 0; i--) {
            const { a, b } = bonds[i];
            bonds[i].k += 0.06;
            if (bonds[i].k < 0.85) continue;
            bonds.splice(i, 1);
            game.emit('bond', { x: a.x, z: a.z, tx: b.x, tz: b.z });
            game.hurt(a, s.damage, tool, { stun: 0.2 });
            if (b !== hero) game.hurt(b, s.damage, tool, { stun: 0.2 });
          }
          if (bonds.length >= s.count) return;
          const taken = (bug) => bonds.some((bond) => bond.a === bug || bond.b === bug),
            alone = [];
          game.near(hero.x, hero.z, s.reach, (bug) => {
            if (!taken(bug)) alone.push(bug);
          });
          if (!alone.length) return;
          const a = game.pick(alone),
            b = game.nearest(a.x, a.z, s.hop, (other) => other === a || taken(other));
          // Nobody around? You'll do.
          if (b || (!taken(hero) && apart(a, hero) < s.hop * 1.6))
            bonds.push({ a, b: b || hero, k: game.between(0.05, 0.4), tint: Math.floor(game.random() * 8) });
        },
        dt
      );
    }
  },

  clawdio: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const lobsters = keep(tool, s.count, (i) => ({ x: hero.x + 0.8, z: hero.z - 0.5 * i, yaw: 0, walked: i, snap: 0, wait: i * 0.2, pinches: 0 }));
      lobsters.forEach((bit, i) => {
        bit.snap = Math.max(0, bit.snap - dt * 4);
        bit.wait -= dt;
        const home = { x: hero.x + Math.sin(hero.face + 2.2 + i) * 1.1, z: hero.z + Math.cos(hero.face + 2.2 + i) * 1.1 };
        const bug = hunt(game, bit, lobsters, { leash: 5, pace: s.pace, gap: 0.5, home }, dt);
        if (!bug || bit.wait > 0) return;
        bit.wait = s.every;
        bit.snap = 1;
        bit.yaw = angleTo(bit, bug);
        game.blast(bit.x + Math.sin(bit.yaw) * 0.45, bit.z + Math.cos(bit.yaw) * 0.45, s.reach * 0.7, s.damage, tool, { push: 1.2, stun: 0.15 });
        game.emit('pinch', { x: bit.x, z: bit.z });
        if (++bit.pinches % 4) return;
        // Whatever is waiting for its turn doesn't have to.
        const slow = game.mine.filter((one) => one !== tool && one.clock > 0.25 && one.id in tools);
        if (!slow.length) return;
        const next = game.pick(slow);
        next.clock = 0;
        game.emit('called', { x: bit.x, z: bit.z, id: next.id });
      });
    }
  },

  // It takes a note ten times a second. Five seconds of that is a dream.
  brain: {
    use(game, tool, s, dt) {
      const { hero } = game,
        path = (tool.path ||= []);
      tool.bits ||= [];
      if ((tool.note = (tool.note || 0) - dt) <= 0) {
        tool.note = 0.1;
        path.push([hero.x, hero.z]);
        if (path.length > 50) path.shift();
      }
      game.each(
        tool,
        s.every,
        () => {
          if (path.length < 25) return false;
          let long = 0;
          for (let i = 1; i < path.length; i++) long += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
          // Stand still all day and it dreams of going round in circles.
          const spin = game.random() * tau,
            way =
              long > 3.5
                ? path.slice()
                : Array.from({ length: 50 }, (_, i) => [hero.x + Math.sin(spin + i * 0.2) * 2, hero.z + Math.cos(spin + i * 0.2) * 2]);
          const title = Math.floor(game.random() * dreams.length);
          for (let i = 0; i < s.count; i++) tool.bits.push({ x: way[0][0], z: way[0][1], yaw: 0, way, at: -i * 13, title, mood: dreams[title][1] });
          game.emit('dream', { x: way[0][0], z: way[0][1], title: dreams[title][0], mood: dreams[title][1] });
        },
        dt
      );
      for (const bit of tool.bits) {
        bit.at += dt * 27;
        const at = Math.min(bit.way.length - 1.001, Math.max(0, bit.at)),
          i = Math.floor(at),
          [x, z] = bit.way[i],
          [tx, tz] = bit.way[i + 1];
        if (Math.hypot(tx - x, tz - z) > 0.01) bit.yaw = Math.atan2(tx - x, tz - z);
        bit.x = x + (tx - x) * (at - i);
        bit.z = z + (tz - z) * (at - i);
        if (bit.at > 0 && bit.at < bit.way.length)
          game.near(bit.x, bit.z, s.reach, (bug, d, dx, dz) => {
            if (game.ready(bug, 'dream', 0.3)) game.hurt(bug, s.damage, tool, { push: 1.6, fx: dx, fz: dz });
          });
      }
      if (tool.bits.length && tool.bits[0].at > tool.bits[0].way.length + 16) tool.bits.shift();
    }
  },

  odysseus: {
    use(game, tool, s, dt) {
      const { hero } = game;
      tool.turn = (tool.turn || 0) + dt * 1.15;
      const ships = keep(tool, s.count, () => ({ x: hero.x, z: hero.z, yaw: 0 }));
      ships.forEach((bit, i) => {
        const a = tool.turn + (i / ships.length) * tau;
        bit.x = hero.x + Math.sin(a) * s.reach;
        bit.z = hero.z + Math.cos(a) * s.reach;
        bit.yaw = a + Math.PI / 2;
        game.near(bit.x, bit.z, 0.5, (bug, d, dx, dz) => {
          if (game.ready(bug, 'hull', 0.5)) game.hurt(bug, s.damage * 2, tool, { push: 4, fx: dx, fz: dz });
        });
      });
      game.each(
        tool,
        s.every,
        () => {
          for (const { x, z, yaw } of ships)
            game.zones.push({ kind: 'wave', x, z, yaw, r: s.wide, age: 0, life: s.life, damage: s.damage, every: 0.45, slow: 0.45, tool, seed: game.random() });
        },
        dt
      );
    }
  },

  // A second and a half of arguing, then the hammer.
  council: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const trials = (tool.trials = (tool.trials || []).filter((trial) => trial.age < 2.1));
      game.each(
        tool,
        s.every,
        () => {
          // Close enough to watch.
          const accused = toughest(game, hero.x, hero.z, 5.2, s.count, (bug) => trials.some((trial) => trial.bug === bug));
          if (!accused.length) return false;
          for (const bug of accused) {
            const seats = [0, 1, 2, 3, 4, 5].sort(() => game.random() - 0.5).slice(0, 4);
            trials.push({ bug, x: bug.x, z: bug.z, r: bug.r, age: 0, seats, votes: seats.map((_, i) => i < 3 || game.random() < 0.6) });
            game.emit('argue', { x: bug.x, z: bug.z });
          }
        },
        dt
      );
      for (const trial of trials) {
        const { bug } = trial;
        trial.age += dt;
        if (trial.told) continue;
        if (!lost(bug)) Object.assign(trial, { x: bug.x, z: bug.z });
        if (trial.age < 1.5) continue;
        trial.told = true;
        if (!lost(bug)) game.hurt(bug, s.damage, tool, { stun: 0.7 });
        game.blast(trial.x, trial.z, s.reach, s.damage * 0.4, tool, { push: 5 });
        game.emit('verdict', { x: trial.x, z: trial.z, r: s.reach });
      }
    }
  },

  voice: {
    use(game, tool, s, dt) {
      const { hero } = game,
        tape = (tool.tape ||= []);
      if ((tool.note = (tool.note || 0) - dt) <= 0) {
        tool.note = 0.1;
        // It doesn't record itself. That's how you get feedback.
        const all = game.dealt - tool.dealt;
        tape.push(Math.max(0, all - (tool.heard ?? all)));
        tool.heard = all;
        tool.bar = (tool.bar || 0) + 1;
        if (tape.length > 30) tape.shift();
      }
      game.each(
        tool,
        s.every,
        () => {
          if (!game.nearest(hero.x, hero.z, s.reach)) return false;
          const loud = tape.reduce((sum, n) => sum + n, 0);
          for (let i = 0; i < s.count; i++)
            game.later(i * 0.2, () => {
              game.blast(hero.x, hero.z, s.reach, s.damage + loud * s.share, tool, { push: 6 });
              game.emit('replay', { x: hero.x, z: hero.z, r: s.reach, again: i > 0 });
            });
          tool.played = game.time;
          tool.shout = tape.slice();
        },
        dt
      );
    }
  },

  // The door only opens once everything has been delivered.
  openclaw: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const rooms = (tool.rooms = (tool.rooms || []).filter((room) => room.age < room.life));
      game.each(
        tool,
        s.every,
        () => {
          const [spot] = crowds(game, hero.x, hero.z, 6.2, s.reach, 1);
          if (!spot) return false;
          const theme = Math.floor(game.random() * 6),
            room = { ...spot, half: s.reach, age: 0, life: s.life, theme, inside: new Set(), things: [] };
          game.near(room.x, room.z, room.half * 1.42, (bug, d, dx, dz) => {
            if (!bug.boss && Math.max(Math.abs(dx), Math.abs(dz)) < room.half) room.inside.add(bug.id);
          });
          rooms.push(room);
          game.emit('office', { ...spot, r: s.reach, theme });
          for (let i = 0; i < s.count; i++) {
            const at = { x: room.x + game.between(-0.72, 0.72) * room.half, z: room.z + game.between(-0.72, 0.72) * room.half },
              piece = i % 4,
              yaw = game.between(-0.5, 0.5);
            fall(
              game,
              'furniture',
              at,
              0.5 + (i * 1.25) / s.count,
              () => {
                game.blast(at.x, at.z, 1.05, s.damage, tool, { push: 1.5, stun: 0.2 });
                game.emit('slam', { ...at, r: 1.05, kind: 'furniture' });
                room.things.push({ ...at, piece, yaw, at: room.age });
              },
              { piece, theme, yaw }
            );
          }
        },
        dt
      );
      for (const room of rooms) {
        room.age += dt;
        game.near(room.x, room.z, room.half * 1.7, (bug) => {
          if (!room.inside.has(bug.id)) return;
          const wall = room.half - bug.r;
          bug.x = Math.max(room.x - wall, Math.min(room.x + wall, bug.x));
          bug.z = Math.max(room.z - wall, Math.min(room.z + wall, bug.z));
        });
      }
    }
  },

  clones: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const lives = keep(tool, s.count, (i) => ({
        x: hero.x,
        z: hero.z,
        yaw: hero.face + i * 2.1,
        walked: i,
        snap: 0,
        wait: 0,
        left: s.life * (0.55 + 0.45 * ((i + 1) / s.count)),
        job: i % jobs.length
      }));
      lives.forEach((bit, i) => {
        bit.left -= dt;
        bit.wait -= dt;
        bit.snap = Math.max(0, bit.snap - dt * 5);
        if (bit.left <= 0) {
          game.blast(bit.x, bit.z, 1.9, s.damage * 2.4, tool, { push: 5 });
          game.emit('lived', { x: bit.x, z: bit.z, job: bit.job });
          // The next life starts where you are, and chooses something else.
          Object.assign(bit, { x: hero.x, z: hero.z, left: s.life, goal: null, job: (bit.job + 1) % jobs.length });
          return;
        }
        const a = hero.face + Math.PI + (i - (s.count - 1) / 2) * 0.8;
        const bug = hunt(game, bit, lives, { leash: 7.5, pace: s.pace, gap: 0.35, home: { x: hero.x + Math.sin(a) * 1.4, z: hero.z + Math.cos(a) * 1.4 } }, dt);
        if (!bug || bit.wait > 0) return;
        bit.wait = s.every;
        bit.snap = 1;
        bit.yaw = angleTo(bit, bug);
        game.blast(bit.x + Math.sin(bit.yaw) * 0.35, bit.z + Math.cos(bit.yaw) * 0.35, s.reach, s.damage, tool, { push: 1.6 });
      });
    }
  },

  // The shy ones come over. After a while they go home, and you never hear from them again.
  co: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const friends = (tool.bits = (tool.bits || []).filter((bit) => bit.left > 0));
      game.each(
        tool,
        s.every,
        () => {
          const shy = [];
          game.near(hero.x, hero.z, s.reach, (bug, d) => {
            if (!bug.boss && !bug.elite && !bug.heavy && bug.kind !== 'loop' && !(bug.held > 0) && bug.hp < s.damage * 6) shy.push([d, bug]);
          });
          const room = s.count * 2 - friends.length;
          if (!shy.length || room < 1) return false;
          shy.sort((a, b) => a[0] - b[0]);
          for (const [, bug] of shy.slice(0, Math.min(s.count, room))) {
            friends.push({ x: bug.x, z: bug.z, yaw: bug.yaw, r: bug.r, kind: bug.kind, flies: bug.flies, walked: bug.gait, left: s.life, wait: 0.3, tint: Math.floor(game.random() * 4) });
            game.emit('friend', { x: bug.x, z: bug.z });
            tool.dealt += bug.hp;
            game.squash(bug, tool, true);
          }
        },
        dt
      );
      friends.forEach((bit, i) => {
        bit.left -= dt;
        bit.wait -= dt;
        if (bit.left <= 0) return game.emit('leaves', { x: bit.x, z: bit.z });
        const a = (i / friends.length) * tau + game.time * 0.4;
        const bug = hunt(game, bit, friends, { leash: 5.5, pace: s.pace, gap: bit.r, home: { x: hero.x + Math.sin(a) * 1.5, z: hero.z + Math.cos(a) * 1.5 } }, dt);
        if (!bug || bit.wait > 0) return;
        bit.wait = 0.5;
        game.hurt(bug, s.damage, tool, { push: 3.5, fx: bug.x - bit.x, fz: bug.z - bit.z });
        game.emit('bump', { x: (bug.x + bit.x) / 2, z: (bug.z + bit.z) / 2 });
      });
    }
  },

  quiz: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          if (!game.nearest(hero.x, hero.z, 4.6)) return false;
          const far = s.reach * 1.08;
          tool.round = {
            age: 0,
            time: 1.15,
            r: s.reach,
            right: [],
            tiles: [
              [-1, -1],
              [1, -1],
              [-1, 1],
              [1, 1]
            ].map(([x, z]) => ({ x: hero.x + x * far, z: hero.z + z * far }))
          };
          game.emit('question', { x: hero.x, z: hero.z });
        },
        dt
      );
      const { round } = tool;
      if (!round) return;
      round.age += dt;
      if (!round.right.length && round.age >= round.time) {
        // It usually knows: the answer is the one everybody is standing on.
        const votes = round.tiles.map(({ x, z }, i) => {
          let n = game.random() * 0.5;
          game.near(x, z, s.reach, (bug) => {
            n += bug.boss ? 6 : bug.elite ? 3 : 1;
          });
          return [n, i];
        });
        if (game.random() > 0.1) votes.sort((a, b) => b[0] - a[0]);
        round.right = votes.slice(0, s.count).map(([, i]) => i);
        const run = tool.streak || 0,
          times = run >= 4 ? 2 : run >= 2 ? 1.5 : 1;
        let hit = 0;
        for (const i of round.right) hit += game.blast(round.tiles[i].x, round.tiles[i].z, s.reach, s.damage * times, tool, { push: 3, stun: 0.25 });
        tool.streak = hit ? run + 1 : 0;
        const { x, z } = round.tiles[round.right[0]];
        game.emit('answer', { x, z, r: s.reach, right: hit > 0, streak: tool.streak });
      }
      if (round.age > round.time + 0.55) tool.round = null;
    }
  },

  // Select, delete. And it always makes a backup first.
  hedit: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const picks = (tool.picks = (tool.picks || []).filter((pick) => pick.age < 1.1));
      // A paragraph: a few rows next to each other, and the last one is shorter.
      const paragraph = (angle) =>
        Array.from({ length: s.count }, (_, i) => {
          const side = (i - (s.count - 1) / 2) * (s.wide * 2 + 0.16);
          return { x: hero.x + Math.cos(angle) * side, z: hero.z - Math.sin(angle) * side, reach: s.reach * (i === s.count - 1 ? 0.72 : 1 - 0.07 * (i % 2)) };
        });
      const inside = (angle, rows) => {
        const bugs = new Set();
        for (const row of rows) strip(game, row.x, row.z, angle, row.reach, s.wide, (bug) => bugs.add(bug));
        return bugs;
      };
      game.each(
        tool,
        s.every,
        () => {
          let best = null;
          for (let i = 0; i < 16; i++) {
            const angle = (i / 16) * tau,
              rows = paragraph(angle);
            let n = 0;
            for (const bug of inside(angle, rows)) n += bug.boss ? 6 : bug.elite ? 3 : 1;
            if (n > (best?.n || 0)) best = { n, angle, rows, wide: s.wide, age: 0 };
          }
          if (!best) return false;
          picks.push(best);
          game.emit('select', { x: hero.x, z: hero.z });
        },
        dt
      );
      for (const pick of picks) {
        const { angle, rows } = pick;
        pick.age += dt;
        if (pick.gone || pick.age < 0.62) continue;
        pick.gone = true;
        for (const bug of inside(angle, rows)) game.hurt(bug, s.damage, tool, { push: 2.5, fx: Math.sin(angle), fz: Math.cos(angle) });
        game.emit('deleted', { x: hero.x, z: hero.z, angle, rows });
      }
      tool.backup = Math.max(0, (tool.backup || 0) - dt);
      if (hero.hp < hero.max / 3 && !tool.backup) {
        tool.backup = 45;
        game.heal(35);
        game.emit('restored', { x: hero.x, z: hero.z });
      }
    }
  },

  // The olive is a chart. This one shows how many bugs you've squashed.
  wrapped: {
    use(game, tool, s, dt) {
      const { hero } = game;
      tool.full = Math.min(1, (tool.full || 0) + dt * 0.07);
      if (tool.full < 1 || !game.nearest(hero.x, hero.z, 6.5)) return;
      tool.full = 0;
      const spin = game.random() * tau;
      for (let i = 0; i < s.count; i++) {
        const a = spin + (i / s.count) * tau;
        game.shoot({
          kind: 'dot',
          tool,
          seed: game.random(),
          x: hero.x + Math.sin(a) * 0.4,
          z: hero.z + Math.cos(a) * 0.4,
          vx: Math.sin(a) * s.pace,
          vz: Math.cos(a) * s.pace,
          damage: s.damage,
          pierce: s.pierce,
          r: s.reach,
          life: 0.95,
          push: 2
        });
      }
      game.emit('wrapped', { x: hero.x, z: hero.z });
    },
    witness(game, tool) {
      tool.full = Math.min(1, (tool.full || 0) + 1 / 24);
    }
  },

  // It counts words. Here it counts bugs, and looks at how you're doing.
  moodscape: {
    use(game, tool, s, dt) {
      const { hero } = game;
      if ((tool.felt = (tool.felt || 0) - dt) <= 0) {
        let many = 0;
        game.near(hero.x, hero.z, s.reach + 1.4, () => {
          many++;
        });
        const calmly = Math.floor(game.time / 6.5) % 2 ? 'joyful' : 'restless';
        const mood = hero.hp < hero.max * 0.4 ? 'melancholic' : many > 15 ? 'intense' : many < 4 ? 'peaceful' : calmly;
        if (mood !== tool.mood) game.emit('mood', { mood, x: hero.x, z: hero.z });
        tool.mood = mood;
        tool.felt = 2.2;
        tool.reach = s.reach;
      }
      game.each(
        tool,
        s.every,
        () => {
          const { mood } = tool,
            hit = s.damage * (mood === 'intense' ? 1.7 : 1);
          const many = game.blast(hero.x, hero.z, s.reach, hit, tool, { push: mood === 'peaceful' ? 4.5 : 0, slow: mood === 'melancholic' ? 0.5 : 0 });
          if (!many) return false;
          if (mood === 'melancholic') hero.hp = Math.min(hero.max, hero.hp + 0.5);
          if (mood === 'restless') game.zap(game.nearest(hero.x, hero.z, s.reach + 1), hit * 1.5, 4, 2.6, tool);
          if (mood === 'joyful')
            for (const thing of game.drops) if (thing.kind === 'spark' && apart(thing, hero) < 5.5) thing.pulled = true;
        },
        dt
      );
    }
  },

  buddy: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const pets = keep(tool, s.count, (i) => ({ x: hero.x - 0.8, z: hero.z + 0.5 * i, y: 0, t: 1, wait: 0.4 + i * 0.4, yaw: 0 }));
      for (const pet of pets)
        jump(
          game,
          pet,
          {
            range: 5.8,
            r: s.reach,
            every: s.every,
            high: 0.9,
            home: { x: hero.x - Math.sin(hero.face) * 1.1, z: hero.z - Math.cos(hero.face) * 1.1 },
            land() {
              const hit = game.blast(pet.x, pet.z, s.reach, s.damage, tool, { push: 2.6, stun: 0.35 });
              if (hit) game.emit('slam', { x: pet.x, z: pet.z, r: s.reach, kind: 'pet' });
            }
          },
          dt
        );
    }
  },

  studio: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const photos = (tool.photos = (tool.photos || []).filter((photo) => photo.age < photo.life + 0.4));
      game.each(
        tool,
        s.every,
        () => {
          const spots = crowds(game, hero.x, hero.z, 6.4, s.reach, s.count);
          if (!spots.length) return false;
          for (const { bug } of spots.map((spot) => ({ bug: game.nearest(spot.x, spot.z, s.reach) || spot }))) {
            const photo = { x: bug.x, z: bug.z, r: s.reach, age: 0, life: s.life, turn: game.between(-0.22, 0.22), who: [] };
            game.blast(photo.x, photo.z, s.reach, s.damage, tool, {
              stun: s.life,
              each(who) {
                photo.who.push(who);
              }
            });
            photos.push(photo);
            game.emit('flash', { x: photo.x, z: photo.z, r: s.reach });
          }
        },
        dt
      );
      for (const photo of photos) {
        photo.age += dt;
        if (photo.faded || photo.age < photo.life) continue;
        photo.faded = true;
        for (const bug of photo.who) if (!lost(bug)) game.hurt(bug, s.damage, tool);
      }
    }
  },

  site: {
    use(game, tool, s, dt) {
      const { hero } = game;
      tool.field = s.reach;
      game.each(tool, s.every, () => game.blast(hero.x, hero.z, s.reach, s.damage, tool, { push: s.push }) > 0, dt);
    }
  },

  // Whoever it rolls over comes along for the ride.
  olive: {
    use(game, tool, s, dt) {
      const { hero } = game;
      tool.turn = (tool.turn || 0) + dt * 1.3;
      const balls = keep(tool, s.count, () => ({ x: hero.x, z: hero.z, yaw: 0, rolled: 0, stuck: [], since: 0 }));
      balls.forEach((ball, i) => {
        const a = tool.turn + (i / balls.length) * tau,
          x = hero.x + Math.sin(a) * 2.9,
          z = hero.z + Math.cos(a) * 2.9,
          dx = x - ball.x,
          dz = z - ball.z,
          go = Math.hypot(dx, dz);
        if (go > 0.004) ball.yaw = Math.atan2(dx, dz);
        Object.assign(ball, { x, z, r: s.reach, rolled: ball.rolled + Math.min(go, 0.4) });
        ball.stuck = ball.stuck.filter(({ bug }) => !lost(bug));
        game.near(x, z, s.reach, (bug, d, fx, fz) => {
          if (bug.held > 0 || bug.air > 0) return;
          if (bug.boss || bug.heavy || bug.elite || ball.stuck.length >= 9) {
            if (game.ready(bug, 'roll', 0.3)) game.hurt(bug, s.damage * 2, tool, { push: 5, fx, fz });
            return;
          }
          if (!ball.stuck.length) ball.since = game.time;
          bug.held = 0.1;
          ball.stuck.push({ bug, from: ball.rolled, side: game.between(-0.6, 0.6) });
          game.emit('stuck', { x: bug.x, z: bug.z });
        });
        const ux = Math.sin(ball.yaw),
          uz = Math.cos(ball.yaw);
        for (const { bug, from, side } of ball.stuck) {
          const turn = Math.PI / 2 - (ball.rolled - from) / s.reach,
            out = Math.sin(turn) * s.reach * 0.9;
          bug.held = 0.1;
          bug.x = x + ux * out + uz * side * s.reach;
          bug.z = z + uz * out - ux * side * s.reach;
          bug.y = Math.max(0, s.reach * (1 - Math.cos(turn) * 0.95) - bug.r);
          if (game.ready(bug, 'olive', s.every)) game.hurt(bug, s.damage, tool, { shared: true });
        }
        if (!ball.stuck.length || game.time - ball.since < s.life) return;
        game.emit('shaken', { x, z, r: s.reach });
        for (const { bug } of ball.stuck) {
          if (lost(bug)) continue;
          const l = Math.hypot(bug.x - x, bug.z - z) || 1;
          bug.held = 0;
          bug.y = bug.flies ? 0.85 : 0;
          bug.kx += ((bug.x - x) / l) * 9;
          bug.kz += ((bug.z - z) / l) * 9;
          if (bug.flies) game.hurt(bug, s.burst, tool);
          else game.launch(bug, 1.3, tool, s.burst);
        }
        ball.stuck = [];
      });
    }
  },

  house: {
    use(game, tool, s, dt) {
      const { hero } = game;
      tool.homes = (tool.homes || []).filter((home) => (home.age += dt) < home.life);
      for (const home of tool.homes) {
        if ((home.wait -= dt) > 0) continue;
        home.wait = 0.4;
        home.busy = 1;
        game.blast(home.x, home.z, s.reach, s.damage * 0.25, tool, { push: 2.6 });
      }
      game.each(
        tool,
        s.every,
        () => {
          const spots = crowds(game, hero.x, hero.z, 4.7, s.reach, s.count);
          if (!spots.length) return false;
          // Only one crowd? Then the other house goes up on your side of it.
          while (spots.length < s.count) {
            const a = angleTo(spots[0], hero) + (game.random() - 0.5) * 1.6;
            spots.push({ x: spots[0].x + Math.sin(a) * s.reach * 2, z: spots[0].z + Math.cos(a) * s.reach * 2 });
          }
          const liked = Math.floor(game.random() * spots.length);
          spots.forEach((spot, i) =>
            fall(
              game,
              'house',
              spot,
              0.62 + i * 0.15,
              () => {
                game.blast(spot.x, spot.z, s.reach, s.damage, tool, { push: 4.5, stun: 0.25 });
                // The one you like stays for a while.
                if (i === liked) tool.homes.push({ ...spot, r: s.reach, style: i % 2, age: 0, life: s.life, wait: 0.4, busy: 0 });
                game.emit('house', { ...spot, r: s.reach, style: i % 2, liked: i === liked });
              },
              { r: s.reach, style: i % 2 }
            )
          );
        },
        dt
      );
    }
  },

  santa: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const list = [];
          game.near(hero.x, hero.z, 6.5, (bug) => {
            list.push(bug);
          });
          if (!list.length) return false;
          const many = Math.min(s.count, Math.max(3, list.length)),
            lucky = Math.floor(game.random() * many);
          const give = (bug, wait, gold) => {
            const at = { x: bug.x + bug.vx * 0.45, z: bug.z + bug.vz * 0.45 };
            fall(
              game,
              'gift',
              at,
              0.5 + wait,
              () => {
                game.blast(at.x, at.z, s.reach * (gold ? 1.35 : 1), s.damage * (gold ? 2 : 1), tool, { push: 3 });
                game.emit('gift', { ...at, r: s.reach, gold });
              },
              { fromX: hero.x, fromZ: hero.z, wait, gold, seed: game.random() }
            );
          };
          for (let i = 0; i < many; i++) {
            const bug = list[Math.floor(game.random() * list.length)];
            if (list.length > many - i) list.splice(list.indexOf(bug), 1);
            give(bug, i * 0.07, false);
            if (i === lucky) give(bug, i * 0.07 + 0.25, true);
          }
        },
        dt
      );
    }
  },

  // You get ten seconds, like in the game. So does the frog.
  astronaut: {
    use(game, tool, s, dt) {
      const { hero } = game,
        frogs = (tool.bits ||= []);
      if (!frogs.length) {
        if ((tool.nap = (tool.nap ?? 0.8) - dt) > 0) return;
        for (let i = 0; i < s.count; i++) {
          const a = hero.face + 2.4 + i * 1.6;
          frogs.push({ x: hero.x + Math.sin(a) * 1.8, z: hero.z + Math.cos(a) * 1.8, y: 0, t: 1, wait: 0.3, yaw: hero.face, left: s.life, next: 0.5, tongue: 0 });
          game.emit('frog', { x: frogs[i].x, z: frogs[i].z });
        }
      }
      for (const frog of frogs) {
        frog.left -= dt;
        frog.tongue = Math.max(0, frog.tongue - dt * 4.5);
        const a = hero.face + 2.3;
        jump(game, frog, { every: 0.9, home: { x: hero.x + Math.sin(a) * 1.5, z: hero.z + Math.cos(a) * 1.5 }, high: 0.8, land() {
          game.blast(frog.x, frog.z, 0.9, s.damage * 0.3, tool, { push: 3 });
        } }, dt);
        if (frog.t < 1 || (frog.next -= dt) > 0) continue;
        const bug = game.nearest(frog.x, frog.z, s.reach);
        if (!bug) continue;
        frog.next = s.every;
        frog.tongue = 1;
        frog.yaw = angleTo(frog, bug);
        Object.assign(frog, { tx: bug.x, tz: bug.z });
        game.hurt(bug, s.damage, tool, { push: 7, fx: frog.x - bug.x, fz: frog.z - bug.z });
        game.emit('tongue', { x: frog.x, z: frog.z, tx: bug.x, tz: bug.z, ate: bug.dead });
      }
      if (frogs[0].left > 0) return;
      for (const frog of frogs) game.emit('leaves', { x: frog.x, z: frog.z, frog: true });
      frogs.length = 0;
      tool.nap = 6;
    }
  },

  course: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const lesson = Math.min(4, 1 + Math.floor((game.time - tool.shippedAt) / 45));
      if (lesson !== tool.lesson) {
        tool.lesson = lesson;
        game.emit('class', { n: lesson, x: hero.x, z: hero.z });
      }
      const students = keep(tool, s.count, (i) => ({ x: hero.x, z: hero.z, yaw: 0, walked: i, snap: 0, wait: 0.3 + (i * s.every) / s.count }));
      const sin = Math.sin(hero.face),
        cos = Math.cos(hero.face);
      students.forEach((bit, i) => {
        const back = 1.05 + Math.floor(i / 3) * 0.74,
          side = ((i % 3) - 1) * 0.76;
        bit.snap = Math.max(0, bit.snap - dt * 4);
        follow(bit, hero.x - sin * back + cos * side, hero.z - cos * back - sin * side, 4.6, dt);
        if ((bit.wait -= dt) > 0) return;
        const bug = game.nearest(bit.x, bit.z, s.reach);
        if (!bug) {
          bit.wait = 0.15;
          return;
        }
        const a = (bit.yaw = angleTo(bit, bug));
        bit.wait = s.every;
        bit.snap = 1;
        game.shoot({
          kind: 'lesson',
          tool,
          lesson,
          x: bit.x,
          z: bit.z,
          y: 0.7,
          vx: Math.sin(a) * s.pace,
          vz: Math.cos(a) * s.pace,
          damage: s.damage * (1 + (lesson - 1) * 0.42),
          pierce: s.pierce,
          r: 0.17,
          life: 0.7,
          push: 1
        });
      });
    }
  },

  // When a part of a body gets ill, the parts around it do too.
  company: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          tool.beat = game.time;
          game.blast(hero.x, hero.z, s.reach, s.damage, tool, {
            push: 1.6,
            each(bug) {
              bug.sick = game.time + s.life;
            }
          });
          game.emit('heartbeat', { x: hero.x, z: hero.z, r: s.reach });
        },
        dt
      );
      if ((tool.ache = (tool.ache || 0) - dt) > 0) return;
      tool.ache = 0.5;
      game.near(hero.x, hero.z, 9, (bug) => {
        if (bug.sick > game.time) game.hurt(bug, s.damage * 0.35, tool, { shared: true });
      });
    },
    witness(game, tool, bug) {
      if (!(bug.sick > game.time)) return;
      let caught = 0;
      game.near(bug.x, bug.z, 1.7, (other) => {
        if (other === bug || other.sick > game.time) return;
        other.sick = game.time + 4;
        caught++;
      });
      if (caught) game.emit('spread', { x: bug.x, z: bug.z });
    }
  }
};
