// What the sixteen tools do. Each one gets its numbers from rules.js, and leaves
// what it made where the stage can see it: `bits` that walk or orbit, shots,
// puddles, rings and falling things. What they turn into is in forms-tool.js.
import { BEAT } from './rules.js';
import { tau, keep, angleTo, apart, swing, some, crowds, fall, strip, follow, ring, watch } from './kit.js';

export const acts = {
  python: {
    use(game, tool, s, dt) {
      const { hero } = game,
        joints = keep(tool, s.count * s.length, () => ({ x: hero.x, z: hero.z, yaw: 0 }));
      tool.turn = (tool.turn || 0) + s.pace * dt;
      tool.odd = !tool.odd;
      const gap = 0.24 / s.reach;
      joints.forEach((joint, n) => {
        const k = n % s.length,
          a = tool.turn - k * gap + (Math.floor(n / s.length) / s.count) * tau,
          r = s.reach * (1 + 0.1 * Math.sin(a * 3 + tool.turn * 0.4));
        joint.x = hero.x + Math.sin(a) * r;
        joint.z = hero.z + Math.cos(a) * r;
        joint.yaw = a + Math.PI / 2;
        joint.k = k / s.length;
        if ((n % 2 === 0) === tool.odd) return;
        game.near(joint.x, joint.z, k ? 0.16 : 0.24, (bug, d, dx, dz) => {
          if (game.ready(bug, 'python', s.every))
            game.hurt(bug, s.damage * (k ? 1 : 1.5), tool, { push: 1.3, fx: joint.x - hero.x, fz: joint.z - hero.z });
        });
      });
    }
  },

  sql: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const spots = crowds(game, hero.x, hero.z, 6.2, s.reach, s.count);
          if (!spots.length) return false;
          spots.forEach((spot, i) =>
            fall(
              game,
              'table',
              spot,
              0.48 + i * 0.13,
              () => {
                game.blast(spot.x, spot.z, s.reach, s.damage, tool, { push: 2.4, stun: 0.14 });
                game.emit('slam', { ...spot, r: s.reach, kind: 'table' });
              },
              { r: s.reach }
            )
          );
        },
        dt
      );
    }
  },

  typescript: {
    use(game, tool, s, dt) {
      const { hero } = game,
        brackets = keep(tool, s.count, () => ({ x: hero.x, z: hero.z, yaw: 0 }));
      tool.turn = (tool.turn || 0) + s.pace * dt;
      brackets.forEach((bit, i) => {
        const a = tool.turn + (i / brackets.length) * tau;
        bit.x = hero.x + Math.sin(a) * s.reach;
        bit.z = hero.z + Math.cos(a) * s.reach;
        bit.yaw = a;
        bit.close = i % 2 === 1;
        game.near(bit.x, bit.z, 0.36, (bug) => {
          if (!game.ready(bug, 'types', s.every)) return;
          game.hurt(bug, s.damage, tool, { push: s.push, fx: bug.x - hero.x, fz: bug.z - hero.z, stun: s.stun });
          game.emit('clink', { x: bit.x, z: bit.z });
        });
      });
    }
  },

  javascript: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const list = some(game, hero.x, hero.z, 7.2, s.count);
          if (!list.length) return false;
          for (let i = 0; i < s.count; i++) {
            const bug = list[i % list.length],
              a = angleTo(hero, bug) + (i >= list.length ? (i % 2 ? 0.5 : -0.5) : 0);
            game.shoot({
              kind: 'callback',
              tool,
              x: hero.x,
              z: hero.z,
              vx: Math.sin(a) * s.pace,
              vz: Math.cos(a) * s.pace,
              damage: s.damage,
              pierce: s.bounces,
              memory: 2,
              r: 0.24,
              life: 6,
              push: 1.5,
              home: bug,
              struck(hit, shot) {
                const next = game.nearest(shot.x, shot.z, s.reach, (other) => shot.last.includes(other.id));
                game.emit('bounce', { x: shot.x, z: shot.z });
                if (!next) {
                  shot.done = true;
                  return;
                }
                const b = angleTo(shot, next);
                shot.home = next;
                shot.age = 0;
                shot.vx = Math.sin(b) * s.pace;
                shot.vz = Math.cos(b) * s.pace;
              }
            });
          }
        },
        dt
      );
    }
  },

  java: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const spots = crowds(game, hero.x, hero.z, 5, s.reach, s.count);
          if (!spots.length) return false;
          for (const spot of spots)
            fall(
              game,
              'cup',
              spot,
              0.42,
              () => {
                game.zones.push({
                  kind: 'coffee',
                  ...spot,
                  r: s.reach,
                  age: 0,
                  life: s.life,
                  damage: s.damage,
                  every: 0.4,
                  slow: 0.38,
                  tool,
                  seed: game.random()
                });
                game.emit('spill', spot);
              },
              { fromX: hero.x, fromZ: hero.z }
            );
        },
        dt
      );
    }
  },

  c: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const list = some(game, hero.x, hero.z, s.reach, s.count);
          if (!list.length) return false;
          for (let i = 0; i < s.count; i++) {
            const a = angleTo(hero, list[i % list.length]) + (i >= list.length ? (i - 1) * 0.22 : 0);
            game.shoot({
              kind: 'pointer',
              tool,
              x: hero.x + Math.sin(a) * 0.3,
              z: hero.z + Math.cos(a) * 0.3,
              vx: Math.sin(a) * s.pace,
              vz: Math.cos(a) * s.pace,
              damage: s.damage,
              pierce: s.pierce,
              r: 0.18,
              life: (s.reach / s.pace) * 1.3,
              push: 1.4
            });
          }
          game.emit('fire', { x: hero.x, z: hero.z });
        },
        dt
      );
    }
  },

  csharp: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const spots = crowds(game, hero.x, hero.z, s.reach + 0.8, 0.8, s.count);
          if (!spots.length) return false;
          for (let i = 0; i < s.count; i++) {
            const spot = spots[i % spots.length],
              a = angleTo(hero, spot) + (i >= spots.length ? 1.3 * (i % 2 ? 1 : -1) : 0),
              go = Math.max(1.2, Math.min(s.reach, apart(hero, spot))) * 3.4;
            game.shoot({
              kind: 'sharp',
              tool,
              x: hero.x,
              z: hero.z,
              vx: Math.sin(a) * go,
              vz: Math.cos(a) * go,
              damage: s.damage,
              tick: 0.25,
              key: 'sharp',
              r: 0.5,
              life: s.life + 0.45,
              push: 0.9,
              // It runs out of push and spins on the spot for a while.
              step(shot, step) {
                const slow = Math.exp(-step * 3.4);
                shot.vx *= slow;
                shot.vz *= slow;
              }
            });
          }
          game.emit('throw', { x: hero.x, z: hero.z });
        },
        dt
      );
    }
  },

  orchestration: {
    use(game, tool, s, dt) {
      const { hero } = game,
        helpers = keep(tool, s.count, (i) => ({ x: hero.x, z: hero.z, yaw: 0, walked: i, clock: 0.2 + i * 0.21, work: 0 }));
      helpers.forEach((helper, i) => {
        const a = hero.face + Math.PI + (i - (helpers.length - 1) / 2) * 0.95;
        follow(helper, hero.x + Math.sin(a) * 1.15, hero.z + Math.cos(a) * 1.15, 4.6, dt);
        helper.work = Math.max(0, helper.work - dt * 4);
        if ((helper.clock -= dt) > 0) return;
        const bug = game.nearest(helper.x, helper.z, s.reach, (other) => helpers.some((h) => h !== helper && h.goal === other && !other.boss));
        helper.goal = bug;
        if (!bug) {
          helper.clock = 0.14;
          return;
        }
        helper.clock = s.every;
        helper.work = 1;
        helper.yaw = angleTo(helper, bug);
        game.shoot({
          kind: 'job',
          tool,
          x: helper.x,
          z: helper.z,
          vx: Math.sin(helper.yaw) * s.pace,
          vz: Math.cos(helper.yaw) * s.pace,
          damage: s.damage,
          r: 0.16,
          life: 0.9,
          push: 1.2,
          home: bug
        });
      });
    }
  },

  mcp: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const list = some(game, hero.x, hero.z, s.reach, s.count);
          for (const bug of list) game.zap(bug, s.damage, s.chain + 1, s.hop, tool, s.stun || 0);
          return list.length > 0;
        },
        dt
      );
    }
  },

  vision: {
    use(game, tool, s, dt) {
      watch(game, tool, s, dt);
    }
  },

  speech: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const bug = game.nearest(hero.x, hero.z, s.reach + 0.4);
          if (!bug) return false;
          const angle = angleTo(hero, bug);
          for (let i = 0; i < s.count; i++)
            game.later(i * 0.24, () => {
              const { x, z } = hero,
                way = angle + (i % 3 === 2 ? Math.PI : 0);
              game.near(x, z, s.reach, (other, d, dx, dz) => {
                if (d > 0.5 && Math.abs(swing(Math.atan2(dx, dz) - way)) > s.wide) return;
                game.hurt(other, s.damage * (i ? 0.75 : 1), tool, { push: s.push, fx: dx, fz: dz });
              });
              game.emit('shout', { x, z, angle: way, reach: s.reach, wide: s.wide });
            });
        },
        dt
      );
    }
  },

  dsp: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const bug = game.nearest(hero.x, hero.z, s.reach + 0.5);
          if (!bug) return false;
          tool.wave = { angle: angleTo(hero, bug), left: s.life, full: s.life, age: 0, ticks: {} };
          game.emit('hum', { x: hero.x, z: hero.z });
        },
        dt
      );
      const { wave } = tool;
      if (!wave) return;
      wave.age += dt;
      wave.reach = s.reach;
      wave.wide = s.wide;
      wave.count = s.count;
      if ((wave.left -= dt) <= 0) {
        tool.wave = null;
        return;
      }
      // It follows the crowd, slowly enough that you can lead it.
      const bug = game.nearest(hero.x, hero.z, s.reach);
      const turn = swing((bug ? angleTo(hero, bug) : hero.face) - wave.angle);
      wave.angle += Math.max(-2.1 * dt, Math.min(2.1 * dt, turn));
      if ((wave.next || 0) > wave.age) return;
      wave.next = wave.age + 0.15;
      for (let i = 0; i < s.count; i++)
        strip(game, hero.x, hero.z, wave.angle + (i / s.count) * tau, s.reach, s.wide, (other, ux, uz) =>
          game.hurt(other, s.damage, tool, { push: 0.7, fx: ux, fz: uz })
        );
    }
  },

  music: {
    use(game, tool, s) {
      if (!game.newBeat || game.beat % Math.max(1, Math.round(s.every))) return;
      for (let i = 0; i < s.count; i++) game.later(i * BEAT * 0.5, () => ring(game, tool, s.damage, s.reach));
    }
  },

  type: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const list = some(game, hero.x, hero.z, s.reach, s.count);
          if (!list.length) return false;
          for (let i = 0; i < s.count; i++) {
            tool.typed = (tool.typed || 0) + 1;
            const bug = list[i % list.length],
              a = angleTo(hero, bug) + game.between(-0.7, 0.7);
            game.shoot({
              kind: 'letter',
              char: 'shipbydawn'[tool.typed % 10],
              weight: tool.level,
              tool,
              x: hero.x,
              z: hero.z,
              vx: Math.sin(a) * s.pace,
              vz: Math.cos(a) * s.pace,
              damage: s.damage,
              pierce: s.pierce,
              r: 0.22,
              life: 2.2,
              push: 1.2,
              home: bug
            });
          }
          game.emit('type', { x: hero.x, z: hero.z });
        },
        dt
      );
    }
  },

  pixel: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          const spots = crowds(game, hero.x, hero.z, 4.2, 1.2, s.count);
          if (!spots.length) return false;
          for (const spot of spots) {
            game.ground.settle(spot, 0.2);
            fall(
              game,
              'pixel',
              spot,
              s.fuse,
              () => {
                game.near(spot.x, spot.z, s.reach, (bug, d, dx, dz) => {
                  const ax = Math.abs(dx),
                    az = Math.abs(dz),
                    wide = s.wide + bug.r;
                  if ((ax < wide && az < s.reach + bug.r) || (az < wide && ax < s.reach + bug.r))
                    game.hurt(bug, s.damage, tool, { push: 2, fx: dx, fz: dz, stun: 0.1 });
                });
                game.emit('cross', { ...spot, reach: s.reach, wide: s.wide });
              },
              { fromX: hero.x, fromZ: hero.z }
            );
          }
        },
        dt
      );
    }
  },

  physics: {
    use(game, tool, s, dt) {
      const { hero } = game;
      game.each(
        tool,
        s.every,
        () => {
          if (!game.nearest(hero.x, hero.z, s.reach * 0.8)) return false;
          for (let i = 0; i < s.count; i++)
            game.later(i * 0.5, () => {
              const { x, z } = hero,
                r = s.reach * (i ? 1.2 : 1);
              game.blast(x, z, r, s.damage, tool, { push: s.push, lift: 1.05, edge: 0.7 });
              game.emit('bang', { x, z, r });
            });
        },
        dt
      );
    }
  }
};
