// What the sixteen tools ship. Same rules as the tools themselves, only bigger.
import { BEAT } from './rules.js';
import { tau, keep, angleTo, apart, crowds, fall, strip, follow, ring, watch, lost, hunt } from './kit.js';

// The nine faces the real one can make.
export const emotions = ['happy', 'sad', 'curious', 'excited', 'surprised', 'angry', 'sleepy', 'love', 'neutral'];

export const staff = ['Luna', 'Kai', 'Nova', 'Atlas'];

export const forms = {
  // Whoever has the least left goes first. What's left of the help goes to the next one.
  helpqueue: {
    use(game, tool, s, dt) {
      const { hero } = game;
      tool.queue = (tool.queue || []).filter((bug) => !lost(bug) && apart(bug, hero) < s.reach + 1);
      game.each(
        tool,
        s.every,
        () => {
          const hands = [];
          game.near(hero.x, hero.z, s.reach, (bug) => {
            hands.push(bug);
          });
          if (!hands.length) return false;
          hands.sort((a, b) => a.hp - b.hp);
          let left = s.damage;
          for (const bug of hands.slice(0, 5)) {
            // The one before may have taken this one along.
            if (lost(bug)) continue;
            const had = bug.hp,
              hit = game.hurt(bug, left, tool, { push: 1.2, fx: bug.x - hero.x, fz: bug.z - hero.z });
            game.emit('helped', { x: bug.x, z: bug.z });
            if (!bug.dead || hit <= had) break;
            left *= 1 - had / hit;
            if (left < 3) break;
          }
          tool.queue = hands.filter((bug) => !lost(bug)).slice(0, s.count);
        },
        dt
      );
    }
  },

  // A line reads the sheet from one side to the other. What it has read is explained.
  observatory: {
    use(game, tool, s, dt) {
      const { hero } = game;
      tool.sheets ||= [];
      game.each(
        tool,
        s.every,
        () => {
          const spots = crowds(game, hero.x, hero.z, 6.4, s.reach * 0.75, s.count);
          if (!spots.length) return false;
          for (const spot of spots) {
            tool.sheets.push({ ...spot, r: s.reach, age: 0, life: 1.9, angle: game.between(-0.5, 0.5) + Math.PI / 2, line: -1, read: new Set() });
            game.emit('unroll', { ...spot, r: s.reach });
          }
        },
        dt
      );
      for (const sheet of tool.sheets) {
        sheet.age += dt;
        sheet.line = Math.max(-1, Math.min(1, ((sheet.age - 0.22) / 0.9) * 2 - 1));
        if (sheet.line <= -1) continue;
        const ux = Math.sin(sheet.angle),
          uz = Math.cos(sheet.angle);
        game.near(sheet.x, sheet.z, sheet.r, (bug, d, dx, dz) => {
          if (sheet.read.has(bug.id) || dx * ux + dz * uz > sheet.line * sheet.r) return;
          sheet.read.add(bug.id);
          bug.explained = game.time + s.life;
          game.hurt(bug, s.damage, tool);
        });
      }
      tool.sheets = tool.sheets.filter((sheet) => sheet.age < sheet.life);
    }
  },

  // Fourteen metres each. Now and then the estimate is as wrong as the real one was.
  ecomute: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const spots = crowds(game, hero.x, hero.z, s.reach, 1.3, s.count);
          if (!spots.length) return false;
          for (let i = 0; i < s.count; i++) {
            const to = spots[i % spots.length],
              lane = i < spots.length ? 0 : (i % 2 ? 1 : -1) * 0.3 * Math.ceil(i / 2),
              a = angleTo(hero, to) + lane;
            game.shoot({
              kind: 'bike',
              tool,
              x: hero.x - Math.sin(a) * 1.3,
              z: hero.z - Math.cos(a) * 1.3,
              y: 0,
              vx: Math.sin(a) * s.pace,
              vz: Math.cos(a) * s.pace,
              damage: s.damage,
              pierce: s.pierce,
              memory: 60,
              r: 0.42,
              life: 14 / s.pace,
              push: s.push
            });
          }
          game.emit('ride', { x: hero.x, z: hero.z, minutes: game.random() < 0.07 ? -27 : 2 + Math.floor(game.random() * 8) });
        },
        dt
      );
    }
  },

  // One note for the row, one for the column. The key where they meet gets both.
  tones: {
    use(game, tool, s, dt) {
      const { hero } = game;
      let { pad } = tool;
      if (pad) pad.age += dt;
      if (!pad || pad.age > s.life || Math.max(Math.abs(hero.x - pad.x), Math.abs(hero.z - pad.z)) > pad.half + 0.5) {
        pad = tool.pad = { x: hero.x, z: hero.z, half: s.reach, age: 0, life: s.life, row: -1, col: -1, since: 9 };
        game.emit('pad', { x: pad.x, z: pad.z });
      }
      pad.since += dt;
      game.each(
        tool,
        s.every,
        () => {
          const size = pad.half / 2,
            keys = new Array(16).fill(0),
            on = [];
          game.near(pad.x, pad.z, pad.half * 1.42, (bug, d, dx, dz) => {
            const col = Math.floor((dx + pad.half) / size),
              row = Math.floor((dz + pad.half) / size);
            if (col < 0 || col > 3 || row < 0 || row > 3) return;
            keys[row * 4 + col] += bug.boss ? 6 : bug.elite ? 3 : 1;
            on.push({ bug, row, col });
          });
          if (!on.length) return false;
          const key = keys.indexOf(Math.max(...keys)),
            row = key >> 2,
            col = key % 4;
          Object.assign(pad, { row, col, since: 0 });
          for (const { bug, row: r, col: c } of on)
            if (r === row || c === col) game.hurt(bug, s.damage * (r === row && c === col ? 3 : 1), tool);
          game.emit('tone', { row, col, x: pad.x + (col - 1.5) * size, z: pad.z + (row - 1.5) * size });
        },
        dt
      );
    }
  },

  founders: {
    use(game, tool, s, dt) {
      const { hero } = game;
      const books = keep(tool, s.count, (i) => ({
        x: hero.x + Math.sin(i * 1.6) * 0.9,
        z: hero.z + Math.cos(i * 1.6) * 0.9,
        yaw: 0,
        walked: i,
        snap: 0,
        wait: i * 0.15
      }));
      books.forEach((book, i) => {
        book.snap = Math.max(0, book.snap - dt * 3.4);
        book.wait -= dt;
        const { goal } = book;
        if (!goal || goal.dead || goal.gone > 0 || apart(goal, hero) > 7.6)
          book.goal = game.nearest(
            book.x,
            book.z,
            6,
            (bug) => apart(bug, hero) > 7 || books.some((other) => other !== book && other.goal === bug)
          );
        const a = (i / books.length) * tau + 0.6,
          to = book.goal || { x: hero.x + Math.sin(a) * 1.2, z: hero.z + Math.cos(a) * 1.2, r: 0 };
        const far = apart(book, to);
        if (!book.goal || far > to.r + 0.42) follow(book, to.x, to.z, s.pace, dt);
        game.ground.settle(book, 0.24);
        if (!book.goal || far > to.r + 0.62 || book.wait > 0) return;
        book.wait = s.every;
        book.snap = 1;
        book.yaw = angleTo(book, to);
        game.blast(book.x + Math.sin(book.yaw) * 0.4, book.z + Math.cos(book.yaw) * 0.4, s.reach, s.damage, tool, { push: 2.4, stun: 0.12 });
        game.emit('snap', { x: book.x, z: book.z });
      });
    }
  },

  waveform: {
    use(game, tool, s, dt) {
      const { hero } = game;
      tool.turn = (tool.turn || 0) + s.pace * dt;
      tool.reach = s.reach;
      tool.wide = s.wide;
      tool.beams = s.count;
      game.each(
        tool,
        s.every,
        () => {
          for (let i = 0; i < s.count; i++) {
            const shape = i % 4,
              wide = s.wide * [1.35, 0.8, 0.9, 1][shape];
            strip(game, hero.x, hero.z, tool.turn + (i / s.count) * tau, s.reach, wide, (bug, ux, uz) => {
              // Sine is wide, triangle is hard, sawtooth cuts, square pushes.
              const cuts = shape === 2 && bug.armour ? 1 / (1 - bug.armour) : 1;
              game.hurt(bug, s.damage * [0.9, 1.5, 1.2, 0.85][shape] * cuts, tool, { push: shape === 3 ? 4 : 0.6, fx: ux, fz: uz });
            });
          }
        },
        dt
      );
    }
  },

  joker: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const first = game.nearest(hero.x, hero.z, 7.5);
          if (!first) return false;
          for (let i = 0; i < s.count; i++) {
            const a = angleTo(hero, first) + i * 2.4;
            const joker = { tool, x: hero.x, z: hero.z, damage: s.damage, tick: 0.28, r: 0.5, push: 1.6 };
            // J glides, out and around.
            game.shoot({
              ...joker,
              kind: 'joker',
              self: 'J',
              key: 'jokerJ' + i,
              life: s.life,
              turn: a,
              step(shot, step) {
                const r = 0.7 + (s.reach * 0.86 * shot.age) / shot.life;
                shot.turn += (step * s.pace * 0.72) / Math.max(1.1, r);
                shot.x = hero.x + Math.sin(shot.turn) * r;
                shot.z = hero.z + Math.cos(shot.turn) * r;
                shot.y = 0.6 + Math.sin(shot.age * 5) * 0.14;
              }
            });
            // I jumps twice, and lands on somebody both times.
            game.shoot({
              ...joker,
              kind: 'joker',
              self: 'I',
              idle: true,
              life: 3,
              jumps: 0,
              t: 1,
              step(shot, step) {
                shot.t += step / 0.46;
                if (shot.t >= 1) {
                  if (shot.jumps) {
                    game.blast(shot.toX, shot.toZ, 1.35, s.damage * 1.5, tool, { push: 3, stun: 0.16 });
                    game.emit('slam', { x: shot.toX, z: shot.toZ, r: 1.35, kind: 'joker' });
                  }
                  if (shot.jumps === 2) {
                    shot.done = true;
                    return;
                  }
                  const [to = { x: shot.x + Math.sin(a) * 2, z: shot.z + Math.cos(a) * 2 }] = crowds(game, shot.x, shot.z, 4.6, 1.35, 1);
                  Object.assign(shot, { jumps: shot.jumps + 1, t: 0, fromX: shot.x, fromZ: shot.z, toX: to.x, toZ: to.z });
                }
                shot.x = shot.fromX + (shot.toX - shot.fromX) * shot.t;
                shot.z = shot.fromZ + (shot.toZ - shot.fromZ) * shot.t;
                shot.y = 0.5 + 4 * 1.7 * shot.t * (1 - shot.t);
              }
            });
            // L climbs walls. Nothing in the village stops it.
            game.shoot({
              ...joker,
              kind: 'joker',
              self: 'L',
              key: 'jokerL' + i,
              life: 1.5,
              vx: Math.sin(a) * s.pace,
              vz: Math.cos(a) * s.pace,
              step(shot, step) {
                const over = game.ground.free(shot.x + shot.vx * 0.05, shot.z + shot.vz * 0.05, 0.3) ? 0.55 : 2.6;
                shot.y += (over - shot.y) * Math.min(1, step * 14);
              }
            });
          }
          game.emit('throw', { x: hero.x, z: hero.z });
        },
        dt
      );
    }
  },

  blobs: {
    use(game, tool, s, dt) {
      const { hero } = game,
        blobs = (tool.bits ||= [0, 1, 2].map((i) => ({
          x: hero.x + Math.sin(i * 2.1) * 0.7,
          z: hero.z + Math.cos(i * 2.1) * 0.7,
          yaw: 0,
          walked: i * 0.7,
          grow: 0.3,
          key: 'blob' + i
        })));
      tool.most = s.count + 2;
      for (const blob of blobs) {
        blob.grow = Math.min(1, blob.grow + dt * 1.6);
        const { goal } = blob;
        // They hunt whoever is closest.
        if (!goal || goal.dead || goal.gone > 0 || (blob.look = (blob.look || 0) - dt) < 0) {
          blob.look = 0.5;
          blob.goal = game.nearest(
            blob.x,
            blob.z,
            6.5,
            (bug) => apart(bug, hero) > 7.8 || blobs.some((other) => other !== blob && other.goal === bug)
          );
        }
        const a = blobs.indexOf(blob) * 0.9 + game.time * 0.5,
          to = blob.goal || { x: hero.x + Math.sin(a) * 1.5, z: hero.z + Math.cos(a) * 1.5 };
        const before = blob.walked;
        follow(blob, to.x, to.z, s.pace, dt);
        game.ground.settle(blob, 0.28);
        if (Math.floor(before / 0.55) !== Math.floor(blob.walked / 0.55)) game.emit('dirt', { x: blob.x, z: blob.z });
        game.near(blob.x, blob.z, s.reach * blob.grow, (bug, d, dx, dz) => {
          if (game.ready(bug, blob.key, s.every)) game.hurt(bug, s.damage, tool, { push: 0.8, fx: dx, fz: dz });
        });
      }
    },
    witness(game, tool, bug, killer) {
      if (killer !== tool || !tool.bits) return;
      tool.fed = (tool.fed || 0) + 1;
      if (tool.fed % 11 || tool.bits.length >= tool.most) return;
      const parent = tool.bits.reduce((a, b) => (apart(a, bug) < apart(b, bug) ? a : b));
      parent.grow = 0.45;
      tool.bits.push({ x: parent.x + 0.2, z: parent.z + 0.2, yaw: parent.yaw, walked: 0, grow: 0.45, key: 'blob' + tool.bits.length });
      game.emit('split', { x: parent.x, z: parent.z });
    }
  },

  jammin: {
    use(game, tool, s, dt) {
      const { hero } = game,
        band = keep(tool, s.count, (i) => ({ x: hero.x, z: hero.z, yaw: 0, walked: i, hop: 0 }));
      band.forEach((player, i) => {
        const a = game.time * 0.28 + (i / band.length) * tau;
        follow(player, hero.x + Math.sin(a) * 1.95, hero.z + Math.cos(a) * 1.95, 5, dt);
        player.hop = Math.max(0, player.hop - dt * 3.6);
      });
      if (!game.newBeat) return;
      tool.bar = (tool.bar ?? -1) + 1;
      if (tool.bar % 8 === 7) {
        // Everybody together. This is the drop.
        for (const player of band) player.hop = 1;
        const { x, z } = hero;
        game.blast(x, z, s.ring + 1.1, s.burst, tool, { push: 7, stun: 0.25 });
        game.emit('drop', { x, z, r: s.ring + 1.1 });
        return;
      }
      const spots = crowds(game, hero.x, hero.z, 6.3, s.reach, tool.bar % 2 ? 2 : 3);
      spots.forEach((spot, n) => {
        const who = (tool.bar * 3 + n * 2) % band.length,
          player = band[who];
        player.hop = 1;
        player.yaw = angleTo(player, spot);
        fall(
          game,
          'note',
          spot,
          0.3,
          () => {
            game.blast(spot.x, spot.z, s.reach, s.damage, tool, { push: 1.6 });
            game.emit('note', { ...spot, who, r: s.reach });
          },
          { fromX: player.x, fromZ: player.z, who }
        );
      });
    }
  },

  femme: {
    use(game, tool, s, dt) {
      const { hero } = game,
        friends = keep(tool, s.count * 2, (i) => ({ x: hero.x, z: hero.z, yaw: 0, walked: i }));
      tool.turn = (tool.turn || 0) + s.pace * dt;
      tool.out = Math.min(1, (tool.out || 0) + dt * 1.4);
      const reach = s.reach * tool.out;
      for (let p = 0; p < s.count; p++) {
        const a = tool.turn + (p / s.count) * Math.PI,
          ux = Math.sin(a),
          uz = Math.cos(a);
        [1, -1].forEach((side, i) => {
          const friend = friends[p * 2 + i];
          friend.x = hero.x + ux * reach * side;
          friend.z = hero.z + uz * reach * side;
          friend.yaw = a + (side > 0 ? Math.PI / 2 : -Math.PI / 2);
          friend.walked += s.pace * reach * dt;
          friend.moving = true;
        });
        game.near(hero.x, hero.z, reach + 0.35, (bug, d, dx, dz) => {
          const along = dx * ux + dz * uz,
            off = dx * uz - dz * ux;
          if (Math.abs(off) > bug.r + 0.17 || !game.ready(bug, 'cable' + p, s.every)) return;
          const way = along > 0 ? 1 : -1;
          game.hurt(bug, s.damage, tool, { stun: s.stun, push: 1.5, fx: uz * way, fz: -ux * way });
        });
      }
    }
  },

  robot: {
    use(game, tool, s, dt) {
      const { hero } = game,
        [bot] = keep(tool, 1, () => ({ x: hero.x, z: hero.z, yaw: 0, walked: 0, shout: 0 }));
      follow(bot, hero.x + Math.sin(hero.face - 2.3) * 1.05, hero.z + Math.cos(hero.face - 2.3) * 1.05, 4.8, dt);
      bot.shout = Math.max(0, bot.shout - dt * 2.4);
      game.each(
        tool,
        s.every,
        () => {
          if (!game.nearest(hero.x, hero.z, s.reach + 0.6)) return false;
          tool.mood = ((tool.mood ?? -1) + 1) % emotions.length;
          const emotion = (tool.emotion = emotions[tool.mood]);
          for (let i = 0; i < s.count; i++) game.later(i * 0.3, () => roar(game, tool, s, emotion, bot));
          if (emotion === 'excited') game.later(0.32, () => roar(game, tool, s, emotion, bot));
          if (emotion === 'happy') game.heal(3);
        },
        dt
      );
    }
  },

  reachy: {
    use(game, tool, s, dt) {
      const { hero } = game,
        [bot] = keep(tool, 1, () => ({ x: hero.x, z: hero.z, yaw: 0, walked: 0 }));
      follow(bot, hero.x + Math.sin(hero.face + 2.3) * 0.95, hero.z + Math.cos(hero.face + 2.3) * 0.95, 4.8, dt);
      watch(game, tool, s, dt, bot);
      if (tool.locks[0]) bot.yaw = angleTo(bot, tool.locks[0].bug);
    },
    witness(game, tool, bug) {
      if (game.known[bug.kind]) return;
      tool.seen ||= {};
      tool.seen[bug.kind] = (tool.seen[bug.kind] || 0) + 1;
      if (tool.seen[bug.kind] < 14) return;
      game.known[bug.kind] = true;
      game.emit('remember', { kind: bug.kind, x: bug.x, z: bug.z });
    }
  },

  harmonize: {
    use(game, tool, s) {
      if (!game.newBeat) return;
      ring(game, tool, s.damage, s.reach * 0.86, 'melody');
      for (let i = 1; i < s.count; i++) game.later(BEAT * 0.5 * i, () => ring(game, tool, s.damage, s.reach, i % 2 ? 'harmony' : 'melody'));
    }
  },

  wiggy: {
    use(game, tool, s, dt) {
      const { hero } = game;
      tool.turn = (tool.turn || 0) + s.pace * dt;
      const points = 9;
      tool.words = Array.from({ length: s.count }, (_, w) => {
        const word = tool.words?.[w] || [];
        for (let i = 0; i < points; i++) {
          // Two handles bend it, one early and one late, like the red and blue dots.
          const t = i / (points - 1),
            a =
              tool.turn +
              (w / s.count) * tau -
              t * 0.75 +
              Math.sin(tool.turn * 1.7 + w) * 0.55 * t * t +
              Math.sin(tool.turn * 2.6 + 1.4) * 0.35 * t * (1 - t) * 2,
            r = 0.5 + (s.reach - 0.5) * t;
          word[i] = { x: hero.x + Math.sin(a) * r, z: hero.z + Math.cos(a) * r };
        }
        return word;
      });
      tool.wide = s.wide;
      game.each(
        tool,
        0.05,
        () => {
          for (const word of tool.words)
            for (let i = 1; i < points; i++) {
              const { x, z } = word[i];
              game.near(x, z, s.wide * 0.62, (bug) => {
                if (!game.ready(bug, 'wiggy', s.every)) return;
                game.hurt(bug, s.damage * (0.8 + (i / points) * 0.5), tool, { push: 2.6, fx: z - hero.z, fz: hero.x - x });
              });
            }
        },
        dt
      );
    }
  },

  office: {
    use(game, tool, s, dt) {
      const { hero } = game,
        team = keep(tool, s.count, (i) => ({ x: hero.x, z: hero.z, yaw: 0, walked: i, work: 0, who: i % 4 }));
      team.forEach((person, i) => {
        const a = 0.78 + (i / team.length) * tau;
        follow(person, hero.x + Math.sin(a) * 1.95, hero.z + Math.cos(a) * 1.95, 4.6, dt);
        person.work = Math.max(0, person.work - dt * 2.4);
      });
      game.each(
        tool,
        s.every,
        () => {
          if (!game.nearest(hero.x, hero.z, 7)) return false;
          team.forEach((person, i) => game.later(i * 0.13, () => jobs[person.who](game, tool, s, person)));
        },
        dt
      );
    }
  },

  chess: {
    use(game, tool, s, dt) {
      const { hero } = game;
      if (tool.board && (tool.board.age += dt) > 2.1) tool.board = null;
      game.each(
        tool,
        s.every,
        () => {
          if (!game.nearest(hero.x, hero.z, s.reach)) return false;
          const at = { x: hero.x, z: hero.z };
          tool.board = { ...at, age: 0, r: s.reach, seed: game.random() };
          game.emit('board', at);
          game.later(0.34, () => {
            game.blast(at.x, at.z, s.reach, s.damage, tool, { push: s.push * 0.45, lift: 2.1 });
            game.emit('bang', { ...at, r: s.reach, chess: true });
          });
          for (let i = 0; i < s.count; i++)
            game.later(1.54 + i * 0.3, () => {
              // Everything flies home, whoever is standing in the way.
              game.blast(at.x, at.z, s.reach * 1.12, s.damage * 1.5, tool, { push: -5, stun: 0.45 });
              game.emit('home', { ...at, r: s.reach });
            });
        },
        dt
      );
    }
  }
};

function roar(game, tool, s, emotion, bot) {
  const { x, z } = game.hero;
  bot.shout = 1;
  let push = s.push * 0.6;
  if (emotion === 'curious') push = -6;
  if (emotion === 'surprised') push = 14;
  const damage = s.damage * (emotion === 'excited' ? 0.72 : emotion === 'neutral' ? 1.35 : 1);
  game.near(x, z, s.reach, (bug, d, dx, dz) => {
    game.hurt(bug, damage, tool, { push, fx: dx, fz: dz, stun: emotion === 'sleepy' ? 1.4 : 0 });
    if (bug.dead) return;
    if (emotion === 'sad') game.mire(bug, 0.6, 2.4);
    if (emotion === 'angry') {
      bug.burning = 3;
      bug.burner = tool;
    }
    if (emotion === 'love' && !bug.boss) bug.charmed = 3.2;
  });
  game.emit('shout', { x, z, angle: 0, reach: s.reach, wide: Math.PI, emotion });
}

// Luna on the front desk, Kai on bookings, Nova on reviews, Atlas on the numbers.
const jobs = [
  function luna(game, tool, s, me) {
    me.work = 1;
    game.blast(me.x, me.z, s.reach, s.damage * 0.55, tool, { push: 9 });
    game.emit('welcome', { x: me.x, z: me.z, r: s.reach });
  },
  function kai(game, tool, s, me) {
    const list = [];
    game.near(game.hero.x, game.hero.z, 6, (bug) => {
      list.push(bug);
    });
    if (!list.length) return;
    me.work = 1;
    for (let i = 0; i < 3 && list.length; i++) {
      const [bug] = list.splice(Math.floor(game.random() * list.length), 1);
      const at = { x: bug.x + bug.vx * 0.5, z: bug.z + bug.vz * 0.5 };
      fall(game, 'slot', at, 0.75, () => {
        game.blast(at.x, at.z, 0.95, s.damage, tool, { push: 1.5 });
        game.emit('booked', at);
      });
    }
  },
  function nova(game, tool, s, me) {
    const first = game.nearest(me.x, me.z, 7);
    if (!first) return;
    me.work = 1;
    me.yaw = angleTo(me, first);
    for (let i = 0; i < 5; i++) {
      const a = me.yaw + (i - 2) * 0.24;
      game.shoot({
        kind: 'star',
        tool,
        x: me.x,
        z: me.z,
        vx: Math.sin(a) * 9,
        vz: Math.cos(a) * 9,
        damage: s.damage * 0.62,
        pierce: 1,
        r: 0.2,
        life: 0.9,
        push: 1.5
      });
    }
  },
  function atlas(game, tool, s, me) {
    const first = game.nearest(me.x, me.z, 7);
    if (!first) return;
    me.work = 1;
    const a = (me.yaw = angleTo(me, first));
    for (let i = 0; i < 5; i++) {
      const at = { x: me.x + Math.sin(a) * (0.8 + i * 0.8), z: me.z + Math.cos(a) * (0.8 + i * 0.8) };
      fall(
        game,
        'bar',
        at,
        0.16 + i * 0.09,
        () => {
          game.blast(at.x, at.z, 0.62, s.damage * (0.6 + i * 0.16), tool, { lift: 0.8 });
          game.emit('bar', { ...at, high: 0.6 + i * 0.35 });
        },
        { high: 0.6 + i * 0.35 }
      );
    }
  }
];
