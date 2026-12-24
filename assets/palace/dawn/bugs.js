// How each bug behaves. night.js moves them around the village. These say where
// they'd rather go, what happens when they're hit, and what they leave behind.
import { bugs as kinds } from './rules.js';

const tau = Math.PI * 2;

function bend(aim, angle) {
  const s = Math.sin(angle),
    c = Math.cos(angle),
    { ax, az } = aim;
  aim.ax = ax * c + az * s;
  aim.az = az * c - ax * s;
}
function fan(game, bug, { count, angle = 0, spread = tau, speed = 3.4, damage = 9, look = 'crumb', life = 5.5, from = bug.r }) {
  for (let i = 0; i < count; i++) {
    const a = angle + (spread >= tau ? (i / count) * tau : (i - (count - 1) / 2) * (spread / Math.max(1, count - 1)));
    game.shoot({
      foe: true,
      kind: look,
      by: bug.kind,
      x: bug.x + Math.sin(a) * from,
      z: bug.z + Math.cos(a) * from,
      vx: Math.sin(a) * speed,
      vz: Math.cos(a) * speed,
      r: 0.15,
      damage: damage * (1 + game.time / 900),
      life
    });
  }
}
const mood = (bug, mode, timer) => {
  bug.mode = mode;
  bug.timer = timer;
};

export const habits = {
  offbyone: {
    move(game, bug, aim) {
      bend(aim, Math.sin(game.time * 2.6 + bug.seed * 20) * 0.3);
    }
  },
  ours: { move: (game, bug, aim) => bend(aim, 0.35 * Math.sin(bug.age * 4)) },
  theirs: { move: (game, bug, aim) => bend(aim, -0.35 * Math.sin(bug.age * 4)) },
  typo: {
    move(game, bug, aim, dt) {
      // They never go where you meant them to.
      if ((bug.timer -= dt) < 0) {
        bug.timer = game.between(0.16, 0.5);
        bug.slip = game.between(-1.15, 1.15);
      }
      bend(aim, bug.slip || 0);
    }
  },
  nullmoth: {
    move(game, bug, aim) {
      bend(aim, Math.sin(bug.age * 2.2 + bug.seed * 9) * 0.85);
      const height = 0.42 + Math.min(1, aim.far / 5) * 0.5 + Math.sin(bug.age * 5 + bug.seed * 7) * 0.12;
      bug.y += (height - bug.y) * 0.08;
    }
  },
  merge: {
    squashed(game, bug) {
      const a = Math.atan2(game.hero.x - bug.x, game.hero.z - bug.z) + Math.PI / 2;
      for (const [kind, side] of [['ours', 1], ['theirs', -1]]) {
        const half = game.release(kind, { x: bug.x + Math.sin(a) * 0.2 * side, z: bug.z + Math.cos(a) * 0.2 * side }, { rise: 0.05 });
        if (!half) continue;
        half.kx = Math.sin(a) * 5.5 * side;
        half.kz = Math.cos(a) * 5.5 * side;
        half.stun = 0.25;
      }
    }
  },
  leak: {
    born(game, bug) {
      bug.base = bug.r;
      bug.size = 1;
      bug.fresh = bug.max;
    },
    move(game, bug, aim, dt) {
      if (bug.size >= 2.7) return;
      const more = dt * 0.075;
      bug.size += more;
      bug.r = bug.base * bug.size;
      bug.max += bug.fresh * more * 1.35;
      bug.hp += bug.fresh * more * 1.35;
      bug.sparks = Math.round(3 + (bug.size - 1) * 5);
      aim.speed *= 1 - (bug.size - 1) * 0.13;
    }
  },
  heisen: {
    stung(game, bug) {
      if ((bug.next.blink || 0) > game.time) return;
      const { x, z } = bug;
      for (let i = 0; i < 8; i++) {
        const a = game.random() * tau,
          d = game.between(1.5, 2.7),
          tx = x + Math.sin(a) * d,
          tz = z + Math.cos(a) * d;
        if (!game.ground.free(tx, tz, 0.35) || Math.hypot(tx - game.hero.x, tz - game.hero.z) < 1.35) continue;
        bug.next.blink = game.time + 1.15;
        bug.gone = 0.2;
        bug.x = tx;
        bug.z = tz;
        bug.kx = bug.kz = 0;
        game.emit('blink', { x, z, tx, tz });
        return;
      }
    }
  },
  race: {
    born(game, bug) {
      mood(bug, 'walk', 0.8 + (bug.lane || 0) * 0.35);
    },
    move(game, bug, aim, dt) {
      bug.timer -= dt;
      if (bug.mode === 'walk') {
        // The pair closes in from both sides.
        bend(aim, (bug.lane ? 0.55 : -0.55) * Math.min(1, aim.far / 5));
        if (bug.timer < 0 && aim.far < 5.2 && aim.far > 1.2) mood(bug, 'aim', 0.6);
      } else if (bug.mode === 'aim') {
        aim.speed = 0;
        bug.goal = Math.atan2(aim.dx + game.hero.vx * 0.35, aim.dz + game.hero.vz * 0.35);
        aim.yaw = bug.goal;
        if (bug.timer < 0) {
          mood(bug, 'dash', 0.55);
          game.emit('sprint', { x: bug.x, z: bug.z, angle: bug.goal });
        }
      } else if (bug.mode === 'dash') {
        aim.ax = Math.sin(bug.goal);
        aim.az = Math.cos(bug.goal);
        aim.speed = 8.6;
        bug.vx = aim.ax * aim.speed;
        bug.vz = aim.az * aim.speed;
        if (bug.timer < 0) mood(bug, 'rest', 0.7);
      } else {
        aim.speed = 0;
        if (bug.timer < 0) mood(bug, 'walk', 1.5);
      }
    }
  },
  stack: {
    born(game, bug) {
      bug.layers = 4;
      bug.base = bug.r;
    },
    stung(game, bug) {
      const left = Math.max(1, Math.ceil((bug.hp / bug.max) * 4));
      if (left >= bug.layers) return;
      bug.layers = left;
      bug.speed *= 1.13;
      bug.r = bug.base * (0.76 + left * 0.06);
      game.emit('layer', { x: bug.x, z: bug.z, left });
    }
  },
  regress: {
    spare(game, bug) {
      if (bug.back) return false;
      bug.back = true;
      bug.gone = 1.7;
      bug.hp = bug.max *= 0.7;
      bug.kx = bug.kz = 0;
      game.emit('fixed', { x: bug.x, z: bug.z });
      return true;
    }
  },
  deadlock: {
    born(game, bug) {
      bug.armour = 0.6;
    },
    move(game, bug, aim) {
      const { mate } = bug;
      if (!mate || mate.dead) {
        if (!bug.loose) {
          bug.loose = true;
          bug.armour = 0;
          bug.speed *= 1.7;
          game.emit('unlocked', { x: bug.x, z: bug.z });
        }
        return;
      }
      bend(aim, (bug.lane ? 0.6 : -0.6) * Math.min(1, aim.far / 4));
      const dx = mate.x - bug.x,
        dz = mate.z - bug.z,
        d = Math.hypot(dx, dz) || 1;
      if (d > 3.1) {
        aim.ax += (dx / d) * (d - 3.1) * 1.4;
        aim.az += (dz / d) * (d - 3.1) * 1.4;
      } else if (d < 1.9) {
        aim.ax -= (dx / d) * 0.8;
        aim.az -= (dz / d) * 0.8;
      }
      // The chain between them is as bad as they are.
      if (bug.id > mate.id || bug.air > 0 || mate.air > 0) return;
      const hx = game.hero.x - bug.x,
        hz = game.hero.z - bug.z,
        t = Math.max(0, Math.min(1, (hx * dx + hz * dz) / (d * d)));
      if ((hx - dx * t) ** 2 + (hz - dz * t) ** 2 < 0.13) game.bite(bug, bug.bite * 0.5);
    }
  },
  loop: {
    move(game, bug, aim, dt) {
      if (bug.free) return;
      const { center } = bug;
      // All of them share the centre, so only one of them has to move it.
      if (!center.keeper || center.keeper.dead) center.keeper = bug;
      if (center.keeper === bug) {
        center.x += (game.hero.x - center.x) * dt * 0.5;
        center.z += (game.hero.z - center.z) * dt * 0.5;
      }
      const t = bug.age,
        r = t < 1.6 ? 9 - 3.2 * (t / 1.6) : 4.3 + 1.5 * Math.cos((t - 1.6) * 0.72);
      bug.turn += (bug.spin * dt * 2.3) / Math.max(2, r);
      const x = center.x + Math.sin(bug.turn) * r,
        z = center.z + Math.cos(bug.turn) * r;
      bug.x += (x - bug.x) * Math.min(1, dt * 9);
      bug.z += (z - bug.z) * Math.min(1, dt * 9);
      bug.vx = Math.cos(bug.turn) * bug.spin * 2.3;
      bug.vz = -Math.sin(bug.turn) * bug.spin * 2.3;
      aim.placed = true;
      aim.yaw = Math.atan2(bug.vx, bug.vz);
      if (t > 19) {
        bug.free = true;
        bug.speed = 1.3 * game.between(0.9, 1.2);
      }
    }
  },

  // Midnight. It walks, it aims, it charges, and then it's dizzy.
  legacy: {
    born(game, bug) {
      bug.armour = 0.45;
      bug.spilled = 0;
      mood(bug, 'walk', 3);
    },
    stung(game, bug) {
      const spill = bug.hp < bug.max * 0.33 ? 2 : bug.hp < bug.max * 0.66 ? 1 : 0;
      if (spill <= bug.spilled) return;
      bug.spilled = spill;
      game.emit('spillage', { x: bug.x, z: bug.z, kind: 'legacy' });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * tau;
        const old = game.release('offbyone', { x: bug.x + Math.sin(a) * 1.4, z: bug.z + Math.cos(a) * 1.4 }, { rise: 0.1 });
        if (old) {
          old.kx = Math.sin(a) * 5;
          old.kz = Math.cos(a) * 5;
        }
      }
    },
    move(game, bug, aim, dt) {
      bug.timer -= dt;
      if (bug.mode === 'walk') {
        if (bug.timer < 0 && aim.far < 8.5) mood(bug, 'aim', bug.spilled ? 0.85 : 1.05);
      } else if (bug.mode === 'aim') {
        aim.speed = 0;
        if (bug.timer > 0.32) bug.goal = Math.atan2(aim.dx, aim.dz);
        aim.yaw = bug.goal;
        if (bug.timer < 0) {
          mood(bug, 'charge', 1.25);
          bug.armour = 0.7;
          game.emit('charge', { x: bug.x, z: bug.z, angle: bug.goal });
        }
      } else if (bug.mode === 'charge') {
        aim.ax = Math.sin(bug.goal);
        aim.az = Math.cos(bug.goal);
        aim.speed = 8.2;
        bug.vx = aim.ax * 8.2;
        bug.vz = aim.az * 8.2;
        const ahead = 1.5;
        const wall = !game.ground.free(bug.x + aim.ax * ahead, bug.z + aim.az * ahead, 0.5);
        if (wall || bug.timer < 0) {
          mood(bug, 'dizzy', wall ? 2.6 : 1.5);
          bug.armour = 0;
          bug.vx = bug.vz = 0;
          fan(game, bug, { count: 10 + bug.spilled * 3, angle: game.random(), speed: 2.9, damage: 9, look: 'crumb' });
          game.emit('crash', { x: bug.x, z: bug.z, wall });
        }
      } else {
        aim.speed = 0;
        if (bug.timer < 0) {
          bug.armour = 0.45;
          mood(bug, 'walk', 2.4 - bug.spilled * 0.4);
        }
      }
    }
  },

  // Three in the morning. Every few seconds, somebody adds a feature.
  scope: {
    born(game, bug) {
      bug.base = bug.r;
      bug.size = 1;
      bug.features = 0;
      bug.fresh = bug.max;
      mood(bug, 'walk', 3.6);
      bug.throwIn = 4.5;
    },
    move(game, bug, aim, dt) {
      bug.timer -= dt;
      bug.throwIn -= dt;
      const goal = 1 + Math.min(12, bug.features) * 0.075;
      bug.size += (goal - bug.size) * Math.min(1, dt * 3);
      bug.r = bug.base * bug.size;
      aim.speed *= 1 - Math.min(0.3, bug.features * 0.03);
      if (aim.far < 2.6) aim.speed *= 0.6;
      if (bug.throwIn < 0) {
        bug.throwIn = Math.max(1.9, 3.4 - bug.features * 0.12);
        fan(game, bug, {
          count: 5 + Math.floor(bug.features / 3),
          angle: Math.atan2(aim.dx, aim.dz),
          spread: 1.25,
          speed: 3.7,
          damage: 11,
          look: 'note'
        });
        game.emit('fling', { x: bug.x, z: bug.z });
      }
      if (bug.timer < 0) {
        bug.timer = 4.4;
        bug.features++;
        const more = bug.fresh * 0.035;
        bug.max += more;
        bug.hp += more;
        game.emit('feature', { x: bug.x, z: bug.z, number: bug.features });
        const back = bug.yaw + Math.PI;
        for (let i = 0; i < 3; i++) {
          const a = back + (i - 1) * 0.7;
          const egg = game.release(
            game.pick(['offbyone', 'nullmoth', 'merge', 'leak', 'race', 'typo']),
            { x: bug.x + Math.sin(a) * (bug.r + 0.5), z: bug.z + Math.cos(a) * (bug.r + 0.5) },
            { rise: 1.1, egg: true }
          );
          if (egg) game.ground.settle(egg, egg.r, egg.flies);
        }
      }
    }
  },

  // Six in the morning. A moth with a clock for wings. It fires on the tick.
  deadline: {
    born(game, bug) {
      mood(bug, 'tick', 7);
      bug.hand = 0;
      bug.tickIn = 1.6;
      bug.shedIn = 0;
      bug.round = 0;
    },
    move(game, bug, aim, dt) {
      const late = 1 - bug.hp / bug.max; // the less time left, the worse it gets
      bug.timer -= dt;
      bug.tickIn -= dt;
      bug.y += (1.1 + Math.sin(bug.age * 2.3) * 0.16 - bug.y) * 0.06;
      if (bug.mode === 'tick') {
        // The hands go round, and every tick leaves along them.
        aim.speed *= aim.far < 3.4 ? 0.2 : 0.75;
        if (bug.tickIn < 0) {
          bug.tickIn = 0.4 - late * 0.12;
          bug.hand += tau / 24 + late * 0.04;
          const arms = late > 0.6 ? 4 : late > 0.3 ? 3 : 2;
          fan(game, bug, { count: arms, angle: bug.hand, speed: 3.5, damage: 15, look: 'tick', from: 0.9 });
          game.emit('tick', { x: bug.x, z: bug.z, soft: true });
        }
        if (bug.timer < 0) mood(bug, 'hush', 0.85);
      } else if (bug.mode === 'hush') {
        aim.speed = 0;
        if (bug.timer > 0.25) bug.goal = Math.atan2(aim.dx + game.hero.vx * 0.3, aim.dz + game.hero.vz * 0.3);
        aim.yaw = bug.goal;
        if (bug.timer < 0) {
          mood(bug, 'hurry', 0.8);
          game.emit('charge', { x: bug.x, z: bug.z, angle: bug.goal });
        }
      } else if (bug.mode === 'hurry') {
        aim.ax = Math.sin(bug.goal);
        aim.az = Math.cos(bug.goal);
        aim.speed = 9;
        bug.vx = aim.ax * 9;
        bug.vz = aim.az * 9;
        // Once it's worried, it sheds minutes on both sides as it goes.
        if (late > 0.3 && (bug.shedIn -= dt) < 0) {
          bug.shedIn = 0.15;
          for (const side of [-1, 1])
            fan(game, bug, { count: 1, angle: bug.goal + (side * tau) / 4, speed: 2.7, damage: 13, look: 'tick', from: 0.6 });
        }
        if (bug.timer < 0) {
          bug.round++;
          if (bug.round % 3) mood(bug, 'hush', 0.6 - late * 0.15);
          else mood(bug, 'alarm', 2.6);
          bug.rings = 0;
          bug.tickIn = 0.5;
        }
      } else {
        // The alarm goes off, twelve numbers at a time.
        aim.speed = 0;
        if (bug.tickIn < 0 && bug.rings < 3) {
          bug.tickIn = 0.62;
          bug.rings++;
          fan(game, bug, { count: 12 + Math.round(late * 6), angle: bug.rings * 0.26, speed: 3.1 + bug.rings * 0.25, damage: 16, look: 'tick', from: 1 });
          game.emit('tick', { x: bug.x, z: bug.z });
        }
        if (bug.timer < 0) mood(bug, 'tick', 5.5);
      }
    }
  }
};

export const bossKinds = Object.keys(kinds).filter((id) => kinds[id].boss);
