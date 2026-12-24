// One night, without a screen. It moves in fixed steps from a seed, so a test
// or a bot can play it, and the stage only has to draw whatever it finds here.
import { arena, lampSpots, portal, wardAt } from './arena.js';
import {
  climb,
  BEAT,
  HOUR,
  HOURS,
  NIGHT,
  bugs as kinds,
  gains,
  knowSlots,
  rungs,
  shifts,
  skills,
  step as gain1,
  tools as toolbook,
  toolSlots,
  toolStats,
  topOf
} from './rules.js';
import { partnersOf, projectOf, ships, shipsHard, teamsOf } from './projects.js';
import { acts } from './tools.js';
import { forms as toolForms } from './forms-tool.js';
import { forms as knowForms } from './forms-know.js';
import { habits } from './bugs.js';

const forms = { ...toolForms, ...knowForms };

export const STEP = 1 / 60;
const tau = Math.PI * 2;

export function dice(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Sparks needed for the next level.
export const sparksFor = (level) => Math.round(rungs.start + level * rungs.each + level ** rungs.bend * rungs.more);

export function createNight({ seed = 1, crowd = 240, crunch = false, view = 12.5 } = {}) {
  const random = dice(seed),
    ground = arena();
  const between = (a, b) => a + (b - a) * random();
  const pick = (list) => list[Math.floor(random() * list.length)];
  const hero = {
    x: portal.x,
    z: portal.z + 1.5,
    vx: 0,
    vz: 0,
    face: Math.PI / 2,
    r: 0.27,
    hp: 100,
    max: 100,
    safe: 1.2,
    dash: 0,
    dashIn: 0,
    dashX: 0,
    dashZ: 0,
    walked: 0,
    learned: 0,
    lives: 0,
    level: 1,
    sparks: 0,
    need: sparksFor(1)
  };
  const game = {
    time: 0,
    shift: 0, // nudged by the music, so that tools on the beat are on its beat
    phase: 'ready',
    seed,
    crunch,
    hero,
    ground,
    random,
    between,
    pick,
    bugs: [],
    shots: [],
    zones: [],
    rings: [],
    drops: [],
    falls: [],
    tools: [],
    know: [],
    teams: [], // what two skills shipped together
    mine: [], // all of the above, in one list
    lamps: lampSpots.map((spot, ward) => ({ ...spot, ward, lit: spot.id === 'skills', charge: 0, called: false })),
    events: [],
    offer: null,
    known: {},
    squashed: 0,
    dealt: 0,
    tally: {},
    shipped: [],
    boss: null,
    spotlight: 0,
    beam: null,
    button: null,
    fetchers: [],
    decoy: null,
    rerolls: 2,
    gifts: 0,
    over: null,
    culprit: null, // whoever bit last
    stats: null
  };
  const { bugs, shots, zones, rings, drops, lamps, events } = game;
  let serial = 1,
    due = 0,
    owed = 0,
    raised = 0,
    netIn = 0,
    paintIn = 6,
    orangeIn = 14,
    spotIn = 8,
    beamIn = 5,
    buttonIn = 12,
    widest = 0.6;
  const queue = [];
  const emit = (type, data = {}) => {
    if (events.length < 900) events.push({ type, ...data });
  };
  const later = (seconds, act) => queue.push({ at: game.time + seconds, act });

  /* ---------------- what the know-how adds up to ---------------- */
  function tune() {
    const stats = {
      might: 1,
      haste: 1,
      area: 1,
      last: 1,
      pace: 1,
      extra: 0,
      pierce: 0,
      echo: 0,
      move: 1,
      pull: 1,
      regen: 0,
      wisdom: 1,
      lag: 0,
      share: 0,
      hidden: 0,
      options: 3,
      slots: toolSlots,
      learn: 0,
      net: 0,
      paint: 0,
      shock: 0,
      fetch: 0,
      dash: 0,
      survey: 0,
      luck: 0,
      full: 0,
      button: 0
    };
    for (const { id, level } of game.know) {
      const sum = gains(id, level);
      for (const key in sum) if (key in stats) stats[key] += sum[key];
    }
    if (lamps.find((lamp) => lamp.id === 'library').lit) stats.wisdom += 0.2;
    if (lamps.every((lamp) => lamp.lit)) stats.might += 0.15;
    game.stats = stats;
    game.mine = [...game.tools, ...game.know, ...game.teams];
    for (const one of game.mine) {
      // Know-how doesn't attack anybody until it has shipped something.
      if (!one.shipped && !toolbook[one.id]) continue;
      one.project = one.shipped ? one.project || ships[one.id].project : null;
      const s = one.shipped ? { ...projectOf[one.project].stats } : toolStats(one.id, one.level);
      if (one.team) {
        const more = shipsHard(one.project) ? 1.15 : 1.7;
        s.damage *= more;
        if (s.burst) s.burst *= more;
      }
      // What plays on the beat can't be hurried, so it gets louder.
      if (one.project ? one.project === 'harmonize' || one.project === 'jammin' : one.id === 'music') s.damage *= stats.haste;
      else if (s.every) s.every /= stats.haste;
      if (s.reach) s.reach *= stats.area;
      if (s.wide) s.wide *= stats.area;
      if (s.life) s.life *= stats.last;
      if (s.pace && 'pierce' in s) s.pace *= stats.pace;
      if ('pierce' in s) s.pierce += stats.pierce;
      if ('count' in s) s.count += stats.extra;
      one.stats = s;
    }
    game.fetchers.length = Math.min(game.fetchers.length, stats.fetch >= 3 ? 2 : stats.fetch ? 1 : 0);
    while (game.fetchers.length < (stats.fetch >= 3 ? 2 : stats.fetch ? 1 : 0))
      game.fetchers.push({ x: hero.x - 0.8, z: hero.z + 0.6 * game.fetchers.length, face: 0, walked: 0, goal: null });
  }
  const holds = (id) => game.tools.some((t) => t.id === id) || game.know.some((k) => k.id === id);
  const levelOf = (id) => (game.tools.find((t) => t.id === id) || game.know.find((k) => k.id === id))?.level || 0;

  /* ---------------- finding bugs ---------------- */
  const wide = 40,
    deep = 45,
    heads = new Int32Array(wide * deep).fill(-1),
    links = new Int32Array(1024);
  const column = (x) => Math.max(0, Math.min(wide - 1, Math.floor(x + 20)));
  const line = (z) => Math.max(0, Math.min(deep - 1, Math.floor(z + 8)));
  function sortBugs() {
    heads.fill(-1);
    widest = 0.45;
    for (let i = 0; i < bugs.length; i++) {
      const bug = bugs[i],
        at = line(bug.z) * wide + column(bug.x);
      links[i] = heads[at];
      heads[at] = i;
      if (bug.r > widest) widest = bug.r;
    }
  }
  // Calls back for every live bug whose body touches the circle.
  function near(x, z, r, act) {
    const far = r + widest;
    const x0 = column(x - far),
      x1 = column(x + far),
      z0 = line(z - far),
      z1 = line(z + far);
    for (let j = z0; j <= z1; j++)
      for (let i = x0; i <= x1; i++)
        for (let k = heads[j * wide + i]; k !== -1; k = links[k]) {
          const bug = bugs[k];
          if (!bug || bug.dead || bug.gone > 0) continue;
          const dx = bug.x - x,
            dz = bug.z - z,
            reach = r + bug.r,
            d2 = dx * dx + dz * dz;
          if (d2 < reach * reach && act(bug, Math.sqrt(d2), dx, dz) === false) return;
        }
  }
  function nearest(x, z, range, skip) {
    let best = null,
      least = range;
    near(x, z, range, (bug, d) => {
      const gap = d - bug.r;
      if (gap < least && !skip?.(bug)) {
        least = gap;
        best = bug;
      }
    });
    return best;
  }
  // The middle of the thickest crowd in range. Sampling is plenty here.
  function thickest(x, z, range, r, avoid = []) {
    let best = null,
      most = 0;
    const seen = [];
    near(x, z, range, (bug) => {
      seen.push(bug);
    });
    if (!seen.length) return null;
    const tries = Math.min(14, seen.length);
    for (let i = 0; i < tries; i++) {
      const bug = seen.length <= 14 ? seen[i] : pick(seen);
      if (avoid.some((p) => (p.x - bug.x) ** 2 + (p.z - bug.z) ** 2 < r * r)) continue;
      let n = 0;
      near(bug.x, bug.z, r, (other) => {
        n += other.boss ? 6 : other.elite ? 3 : 1;
      });
      if (n > most) {
        most = n;
        best = bug;
      }
    }
    return best && { x: best.x, z: best.z, bug: best, many: most };
  }
  const ready = (bug, key, gap) => {
    if ((bug.next[key] || 0) > game.time) return false;
    bug.next[key] = game.time + gap;
    return true;
  };

  /* ---------------- hurting and squashing ---------------- */
  function power() {
    const { stats } = game;
    return stats.might * (1 + hero.learned) * (game.spotlight > 0 ? 1.5 : 1);
  }
  function hurt(bug, amount, tool, { push = 0, fx = 0, fz = 0, stun = 0, shared = false } = {}) {
    if (bug.dead || bug.gone > 0 || game.phase === 'over') return 0;
    if (bug.shield?.(amount)) return 0;
    let hit = amount * power();
    const sharp = !shared && random() < 0.07;
    if (sharp) hit *= 2;
    if (game.known[bug.kind]) hit *= 1.4;
    if (bug.armour) hit *= 1 - bug.armour;
    if (bug.charmed > 0) hit *= 1.4;
    if (bug.explained > game.time) hit *= 1.35;
    bug.hp -= hit;
    bug.flash = 1;
    const done = Math.min(hit, hit + bug.hp);
    game.dealt += done;
    if (tool) tool.dealt = (tool.dealt || 0) + done;
    if (push && !bug.boss) {
      const l = Math.hypot(fx, fz) || 1,
        force = push * (bug.heavy ? 0.16 : bug.elite ? 0.4 : 1) * Math.min(1.25, 0.32 / bug.r);
      bug.kx += (fx / l) * force;
      bug.kz += (fz / l) * force;
    }
    if (stun) bug.stun = Math.max(bug.stun, bug.boss ? stun * 0.15 : bug.elite ? stun * 0.5 : stun);
    if (!shared) emit('hit', { x: bug.x, z: bug.z, y: bug.y + bug.r, amount: hit, sharp, id: bug.id });
    if (bug.hp <= 0) squash(bug, tool);
    else habits[bug.kind]?.stung?.(game, bug, hit);
    const { share } = game.stats;
    if (share && !shared)
      near(bug.x, bug.z, 1.15, (other) => {
        if (other !== bug) hurt(other, amount * share, tool, { shared: true });
      });
    return hit;
  }
  function blast(x, z, r, amount, tool, { push = 0, stun = 0, lift = 0, edge = 1, slow = 0, each } = {}) {
    let count = 0;
    near(x, z, r, (bug, d, dx, dz) => {
      const fade = edge < 1 ? 1 - (1 - edge) * Math.min(1, d / r) : 1;
      if (lift) launch(bug, lift, tool, amount * 0.5);
      if (slow) mire(bug, slow, 1.6);
      hurt(bug, amount * fade, tool, { push, fx: dx, fz: dz, stun });
      each?.(bug);
      count++;
    });
    return count;
  }
  // Up it goes. It can't bite in the air, and the landing hurts too.
  function launch(bug, height, tool, landing = 0) {
    if (bug.boss || bug.heavy || bug.flies || bug.air > 0) return;
    bug.air = bug.airFor = 0.32 + height * 0.34;
    bug.lift = height;
    bug.landing = landing;
    bug.thrower = tool;
  }
  function mire(bug, amount, seconds) {
    bug.slow = Math.max(bug.slow, bug.boss ? amount * 0.3 : amount);
    bug.slowFor = Math.max(bug.slowFor, seconds);
  }
  function squash(bug, tool, quietly = false) {
    if (bug.dead) return;
    const habit = habits[bug.kind];
    if (habit?.spare?.(game, bug)) return;
    bug.dead = true;
    game.squashed++;
    game.tally[bug.kind] = (game.tally[bug.kind] || 0) + 1;
    if (tool) tool.squashed = (tool.squashed || 0) + 1;
    if (!quietly) emit('pop', { x: bug.x, z: bug.z, y: bug.y, r: bug.r, yaw: bug.yaw, kind: bug.kind, elite: bug.elite, boss: bug.boss });
    scatter(bug.x, bug.z, Math.round(bug.sparks * (bug.elite ? 5 : 1)));
    if (bug.elite) drop('crate', bug.x, bug.z);
    else if (!bug.boss && random() < 0.0075) drop('oil', bug.x, bug.z, 18);
    else if (!bug.boss && random() < 0.0022) drop('broom', bug.x, bug.z);
    habit?.squashed?.(game, bug);
    for (const one of game.mine) if (one.shipped) forms[one.project].witness?.(game, one, bug, tool);
    if (bug === game.boss) {
      game.boss = null;
      if (bug.kind === 'deadline') return dawn();
      for (let i = 0; i < 2; i++) drop('crate', bug.x + (i - 0.5) * 1.6, bug.z + 0.5);
    }
  }
  function scatter(x, z, value) {
    while (value > 0) {
      const size = value >= 12 ? 10 : value >= 4 ? 3 : 1;
      value -= size;
      const a = random() * tau,
        r = random() * 0.42;
      const sparks = drops.length;
      if (sparks > 230) {
        // Too much on the ground to draw. Add it to one that's already there.
        const other = drops[Math.floor(random() * sparks)];
        if (other.kind === 'spark') {
          other.value += size;
          continue;
        }
      }
      drop('spark', x + Math.sin(a) * r, z + Math.cos(a) * r, size);
    }
  }
  function drop(kind, x, z, value = 0) {
    const at = { x, z };
    ground.settle(at, 0.3);
    const thing = { id: serial++, kind, x: at.x, z: at.z, value, age: 0, pulled: false, pace: 0 };
    drops.push(thing);
    return thing;
  }
  function heal(amount) {
    const before = hero.hp;
    hero.hp = Math.min(hero.max, hero.hp + amount);
    if (hero.hp - before > 0.9) emit('heal', { amount: hero.hp - before, x: hero.x, z: hero.z });
  }
  function bitten(bug, amount, by = bug?.kind) {
    if (hero.safe > 0 || hero.dash > 0 || game.phase !== 'play') return;
    const { stats } = game;
    if (stats.net && netIn <= 0) {
      netIn = [14, 10, 7][stats.net - 1];
      hero.safe = 0.6;
      emit('caught', { x: hero.x, z: hero.z });
      if (bug) hurt(bug, 8, null, { push: 6, fx: bug.x - hero.x, fz: bug.z - hero.z });
      return;
    }
    amount *= crunch ? 1.35 : 1;
    hero.hp -= amount;
    if (by) game.culprit = by;
    hero.safe = 0.5 + stats.hidden;
    if (stats.learn) hero.learned = Math.min([0.3, 0.48, 0.66][stats.learn - 1], hero.learned + 0.03);
    emit('hurt', { amount, x: hero.x, z: hero.z, fx: bug ? bug.x - hero.x : 0, fz: bug ? bug.z - hero.z : 0 });
    if (stats.shock && bug) {
      const jolt = 14 * stats.shock * (1 + game.time / 260);
      hurt(bug, jolt, null, { push: 5, fx: bug.x - hero.x, fz: bug.z - hero.z, stun: 0.5 });
      if (stats.shock > 2) zap(bug, jolt, 4, 2.6, null, 0.3);
      else emit('cable', { points: [[hero.x, hero.z], [bug.x, bug.z]], shock: true });
    }
    if (hero.hp > 0) return;
    if (hero.lives > 0) {
      hero.lives--;
      hero.hp = hero.max * (stats.full ? 1 : 0.6);
      hero.safe = 2.4;
      emit('again', { x: hero.x, z: hero.z });
      blast(hero.x, hero.z, 5, 60 + game.time * 0.5, null, { push: 11 });
      return;
    }
    hero.hp = 0;
    finish(false);
  }
  // A current that hops from bug to bug.
  function zap(first, amount, hops, hop, tool, stun = 0, from = hero) {
    const points = [[from.x, from.z]],
      done = [];
    let bug = first,
      force = amount;
    while (bug && hops-- > 0) {
      points.push([bug.x, bug.z]);
      done.push(bug);
      const { x, z } = bug;
      hurt(bug, force, tool, { stun });
      force *= 0.94;
      bug = nearest(x, z, hop, (other) => done.includes(other));
    }
    emit('cable', { points, shock: !tool });
  }

  /* ---------------- throwing things ---------------- */
  function shoot(shot) {
    if (shots.length > 420) return null;
    const made = {
      id: serial++,
      vx: 0,
      vz: 0,
      y: 0.5,
      r: 0.16,
      age: 0,
      life: 1.4,
      pierce: 0,
      push: 0,
      stun: 0,
      spin: 0,
      last: [],
      ...shot
    };
    shots.push(made);
    return made;
  }
  // Fire when the clock says so. Déjà vu lives here: now and then it happens twice.
  function each(tool, seconds, act, dt) {
    tool.clock = (tool.clock ?? Math.min(0.35, seconds)) - dt;
    if (tool.clock > 0) return;
    tool.clock += seconds;
    if (tool.clock < 0) tool.clock = seconds;
    if (act() === false) {
      tool.clock = 0.12;
      return;
    }
    if (random() < game.stats.echo) {
      later(0.17, act);
      emit('echo', { x: hero.x, z: hero.z });
    }
  }

  /* ---------------- letting bugs in ---------------- */
  // Bugs get tougher through the night, faster than you'd like. And every
  // release brings new ones, as anybody who has shipped something knows.
  const toughness = () => {
    const h = game.time / HOUR;
    return (1 + h * climb.line + h * h * climb.curve) * (1 + game.shipped.length * climb.ship) * (crunch ? 1.6 : 1);
  };
  function doorway(min = view, flies = false) {
    for (let i = 0; i < 18; i++) {
      const a = random() * tau,
        d = min + random() * 1.8 - Math.max(0, i - 9) * 0.45;
      const x = hero.x + Math.sin(a) * d,
        z = hero.z + Math.cos(a) * d;
      if (flies ? x > -19 && x < 18 && z > -7.4 && z < 33.9 : ground.free(x, z, 0.4)) return { x, z };
    }
    return null;
  }
  function release(kind, at, more = {}) {
    if (!at || bugs.length >= Math.min(crowd, 1000)) return null;
    const book = kinds[kind];
    const tough = book.boss ? (crunch ? 1.6 : 1) : toughness();
    const elite = !!more.elite;
    const hp = book.hp * tough * (elite ? 11 : 1);
    const bug = {
      id: serial++,
      kind,
      x: at.x,
      z: at.z,
      y: book.flies ? 0.85 : 0,
      vx: 0,
      vz: 0,
      kx: 0,
      kz: 0,
      r: book.r * (elite ? 1.55 : 1),
      hp,
      max: hp,
      speed: book.speed * (elite ? 0.88 : between(0.9, 1.12)) * (1 + Math.min(0.24, game.time / 1900)),
      bite: book.bite * (elite ? 1.5 : 1) * (1 + game.time / 700),
      sparks: book.sparks,
      flies: !!book.flies,
      heavy: !!book.heavy,
      boss: !!book.boss,
      elite,
      yaw: Math.atan2(hero.x - at.x, hero.z - at.z),
      gait: random() * 10,
      age: 0,
      rise: 0.45,
      flash: 0,
      stun: 0,
      slow: 0,
      slowFor: 0,
      air: 0,
      airFor: 1,
      lift: 0,
      charmed: 0,
      scared: 0,
      burning: 0,
      gone: 0,
      held: 0, // by an olive
      sick: 0, // until when
      explained: 0, // until when
      timer: random() * 2,
      mode: 'walk',
      seed: random(),
      armour: 0,
      next: {},
      dead: false,
      ...more
    };
    habits[kind]?.born?.(game, bug);
    bugs.push(bug);
    return bug;
  }
  const alive = () => bugs.length;
  let nextGroup = 0,
    hourShown = -1,
    plans = [];
  function plan(hour) {
    const shift = shifts[hour];
    emit('hour', { hour, title: shift.title });
    plans = [];
    if (shift.boss) plans.push([2.4, () => arrive(shift.boss)]);
    if (hour > 0) plans.push([shift.boss ? 34 : 11, () => captain(hour)]);
    if (hour > 4) plans.push([31, () => captain(hour)]);
    if (shift.swarm) plans.push([shift.ring ? 19 : 25, () => swarm(shift.swarm, hour)]);
    if (shift.ring) plans.push([36, () => encircle(hour)]);
    plans = plans.map(([after, act]) => ({ at: hour * HOUR + after, act }));
  }
  function arrive(kind) {
    const at = doorway(10.5, true) || { x: 0, z: 14 };
    ground.settle(at, kinds[kind].r);
    emit('warning', { kind });
    game.boss = release(kind, at, { rise: 1.2 });
    if (!game.boss) {
      bugs.splice(0, 1);
      game.boss = release(kind, at, { rise: 1.2 });
    }
  }
  function captain(hour) {
    const mix = Object.keys(shifts[hour].mix).filter((kind) => !['deadlock'].includes(kind));
    release(pick(mix), doorway(), { elite: true });
  }
  function swarm(kind, hour) {
    const side = random() * tau,
      many = 13 + hour * 2.6;
    emit('swarm', { kind });
    for (let i = 0; i < many; i++)
      later(i * 0.06, () => {
        const a = side + between(-0.28, 0.28),
          d = view + between(0, 2.4);
        const at = { x: hero.x + Math.sin(a) * d, z: hero.z + Math.cos(a) * d };
        ground.settle(at, 0.3, kinds[kind].flies);
        if (Math.hypot(at.x - hero.x, at.z - hero.z) > 5.5) release(kind, at);
      });
  }
  function encircle(hour) {
    const many = 22 + hour,
      center = { x: hero.x, z: hero.z },
      spin = random() < 0.5 ? 1 : -1;
    emit('swarm', { kind: 'loop' });
    for (let i = 0; i < many; i++) {
      const turn = (i / many) * tau;
      release('loop', { x: center.x + Math.sin(turn) * 9, z: center.z + Math.cos(turn) * 9 }, { center, turn, spin, rise: 0 });
    }
  }
  function admit(dt) {
    if (game.time >= NIGHT) {
      if (!game.called) {
        game.called = true;
        emit('hour', { hour: HOURS, title: 'The Deadline' });
        for (const bug of bugs) if (!bug.elite && random() < 0.5) bug.scared = 5;
        later(1.6, () => arrive('deadline'));
      }
      nextGroup -= dt;
      if (nextGroup <= 0 && alive() < 46) {
        nextGroup = 0.7;
        release(pick(['offbyone', 'nullmoth', 'theirs', 'ours']), doorway());
      }
      return;
    }
    const hour = Math.min(HOURS - 1, Math.floor(game.time / HOUR)),
      shift = shifts[hour];
    if (hour !== hourShown) {
      hourShown = hour;
      plan(hour);
    }
    for (const item of plans)
      if (!item.done && game.time >= item.at) {
        item.done = true;
        item.act();
      }
    const into = (game.time % HOUR) / HOUR,
      before = shifts[hour - 1] || { crowd: 7, rate: 1.3 };
    const wanted = (before.crowd + (shift.crowd - before.crowd) * Math.min(1, into * 1.5)) * (crunch ? 1.3 : 1);
    const rate = before.rate + (shift.rate - before.rate) * Math.min(1, into * 1.5);
    owed = Math.min(12, owed + rate * dt * (crunch ? 1.3 : 1) * (alive() < wanted * 0.4 ? 1.7 : 1));
    if (owed < 1 || alive() >= wanted) return;
    let roll = random() * Object.values(shift.mix).reduce((a, b) => a + b, 0),
      kind;
    for (const id in shift.mix) if ((roll -= shift.mix[id]) < 0 && !kind) kind = id;
    kind ||= 'offbyone';
    // The first few are already close, so the night starts right away.
    const at = doorway(game.time < 3 ? 7.5 : view, kinds[kind].flies);
    if (!at) return;
    // Off-by-ones always bring one more than planned.
    let many = kind === 'offbyone' ? 2 + Math.floor(random() * 3) + 1 : kind === 'nullmoth' ? 2 : 1;
    if (kind === 'race') many = 2;
    if (kind === 'deadlock') many = 2;
    owed -= many * (kind === 'offbyone' ? 1 : 1.3);
    let mate = null;
    for (let i = 0; i < many; i++) {
      const spot = { x: at.x + between(-0.8, 0.8), z: at.z + between(-0.8, 0.8) };
      ground.settle(spot, kinds[kind].r, kinds[kind].flies);
      const bug = release(kind, spot, { lane: i });
      if (bug && mate) {
        bug.mate = mate;
        mate.mate = bug;
      }
      mate = bug;
    }
  }

  /* ---------------- bugs, every step ---------------- */
  function crawl(dt) {
    const { stats } = game,
      lag = stats.lag;
    const lure = game.decoy;
    for (let i = 0; i < bugs.length; i++) {
      const bug = bugs[i];
      if (bug.dead) continue;
      bug.age += dt;
      bug.flash = Math.max(0, bug.flash - dt * 7.5);
      if (bug.gone > 0) bug.gone -= dt;
      if (bug.charmed > 0) bug.charmed -= dt;
      if (bug.scared > 0) bug.scared -= dt;
      if (bug.slowFor > 0) {
        bug.slowFor -= dt;
        if (bug.slowFor <= 0) bug.slow = 0;
      }
      if (bug.burning > 0) {
        bug.burning -= dt;
        if (ready(bug, 'burn', 0.4)) hurt(bug, 8 + game.time * 0.03, bug.burner, { shared: true });
        if (bug.dead) continue;
      }
      if (bug.rise > 0) {
        bug.rise -= dt;
        continue;
      }
      if (bug.held > 0) {
        bug.held -= dt;
        if (bug.held <= 0) bug.y = bug.flies ? 0.85 : 0;
        continue;
      }
      if (bug.air > 0) {
        bug.air -= dt;
        const t = 1 - Math.max(0, bug.air) / bug.airFor;
        bug.y = 4 * bug.lift * t * (1 - t);
        bug.x += bug.kx * dt * 0.7;
        bug.z += bug.kz * dt * 0.7;
        if (bug.air <= 0) {
          bug.y = 0;
          emit('land', { x: bug.x, z: bug.z, r: bug.r });
          if (bug.landing) hurt(bug, bug.landing, bug.thrower);
        }
        ground.settle(bug, bug.r * 0.8);
        continue;
      }
      let tx = hero.x,
        tz = hero.z;
      if (lure && !bug.boss && (lure.x - bug.x) ** 2 + (lure.z - bug.z) ** 2 < 42) {
        tx = lure.x;
        tz = lure.z;
      }
      const dx = tx - bug.x,
        dz = tz - bug.z,
        far = Math.hypot(dx, dz) || 0.001;
      // Too far behind to matter. Come back in through another door.
      if (far > view + 8 && !bug.boss && !bug.elite && bug.kind !== 'loop') {
        const at = doorway(view, bug.flies);
        if (at) {
          bug.x = at.x;
          bug.z = at.z;
          bug.kx = bug.kz = 0;
        }
        continue;
      }
      let ax = dx / far,
        az = dz / far;
      if (!bug.flies && tx === hero.x) {
        const way = ground.toward(bug.x, bug.z, tx, tz);
        ax = way.x;
        az = way.z;
      }
      let speed = bug.speed * (1 - Math.min(0.75, bug.slow));
      if (lag && far < 3.8) speed *= 1 - lag;
      if (bug.scared > 0) {
        ax = -ax;
        az = -az;
        speed *= 1.25;
      }
      if (bug.stun > 0) {
        bug.stun -= dt;
        speed = 0;
      }
      const habit = habits[bug.kind];
      const aim = { ax, az, speed, far, dx, dz };
      if (habit?.move) habit.move(game, bug, aim, dt);
      const turn = Math.min(1, dt * (bug.flies ? 3.4 : 7));
      bug.vx += (aim.ax * aim.speed - bug.vx) * turn;
      bug.vz += (aim.az * aim.speed - bug.vz) * turn;
      if (!aim.placed) {
        bug.x += (bug.vx + bug.kx) * dt;
        bug.z += (bug.vz + bug.kz) * dt;
      }
      const calm = Math.exp(-dt * 6.5);
      bug.kx *= calm;
      bug.kz *= calm;
      const going = Math.hypot(bug.vx, bug.vz);
      bug.gait += going * dt;
      if (going > 0.08 || aim.placed) {
        const yaw = aim.yaw ?? Math.atan2(bug.vx, bug.vz);
        let bend = yaw - bug.yaw;
        bend -= Math.round(bend / tau) * tau;
        bug.yaw += bend * Math.min(1, dt * 9);
      }
      if (!aim.placed) ground.settle(bug, Math.min(1.2, bug.r * 0.82), bug.flies);
      // The hero has to be close, the bug awake, and nobody in the air.
      const hx = hero.x - bug.x,
        hz = hero.z - bug.z,
        gap = hero.r + bug.r * 0.86;
      if (hx * hx + hz * hz < gap * gap && bug.stun <= 0 && bug.charmed <= 0 && !(bug.gone > 0))
        bitten(bug, bug.bite);
      if (game.phase === 'over') return;
    }
    // Personal space. Half of them make room on each step.
    const odd = Math.round(game.time / STEP) % 2;
    for (let i = odd; i < bugs.length; i += 2) {
      const bug = bugs[i];
      if (bug.dead || bug.kind === 'loop' || bug.air > 0 || bug.held > 0) continue;
      let n = 0;
      near(bug.x, bug.z, bug.r * 0.9, (other, d, dx, dz) => {
        if (other === bug || other.flies !== bug.flies || other.kind === 'loop' || other.held > 0) return;
        const want = (bug.r + other.r) * 0.92;
        if (d >= want) return;
        const l = d || 0.01,
          give = ((want - d) / l) * 0.32,
          mine = bug.heavy && !other.heavy ? 0.1 : other.heavy && !bug.heavy ? 0.9 : 0.5;
        const ux = d ? dx : 0.01 * (bug.id - other.id),
          uz = d ? dz : 0.01;
        bug.x -= ux * give * mine;
        bug.z -= uz * give * mine;
        other.x += ux * give * (1 - mine);
        other.z += uz * give * (1 - mine);
        if (++n > 7) return false;
      });
    }
  }

  /* ---------------- everything that flies ---------------- */
  function fly(dt) {
    for (const shot of shots) {
      shot.age += dt;
      if (shot.foe) {
        shot.x += shot.vx * dt;
        shot.z += shot.vz * dt;
        const dx = hero.x - shot.x,
          dz = hero.z - shot.z;
        if (dx * dx + dz * dz < (hero.r + shot.r) ** 2) {
          if (hero.safe <= 0 && hero.dash <= 0) shot.done = true;
          bitten(null, shot.damage, shot.by);
        }
        if (shot.age > shot.life) shot.done = true;
        continue;
      }
      if (shot.step) shot.step(shot, dt);
      if (shot.home) {
        if (shot.home.dead || shot.home.gone > 0) shot.home = nearest(shot.x, shot.z, 5, (b) => shot.last.includes(b.id));
        if (shot.home) {
          const dx = shot.home.x - shot.x,
            dz = shot.home.z - shot.z,
            l = Math.hypot(dx, dz) || 1,
            pace = Math.hypot(shot.vx, shot.vz),
            pull = Math.min(1, dt * (5 + shot.age * 12));
          shot.vx += ((dx / l) * pace - shot.vx) * pull;
          shot.vz += ((dz / l) * pace - shot.vz) * pull;
          const now = Math.hypot(shot.vx, shot.vz) || 1;
          shot.vx *= pace / now;
          shot.vz *= pace / now;
        }
      }
      shot.x += shot.vx * dt;
      shot.z += shot.vz * dt;
      shot.spin += dt;
      if (shot.age > shot.life) shot.done = true;
      if (shot.done || shot.idle) continue;
      near(shot.x, shot.z, shot.r, (bug, d, dx, dz) => {
        if (shot.tick) {
          if (!ready(bug, shot.key || shot.kind, shot.tick)) return;
        } else if (shot.last.includes(bug.id)) return;
        shot.last.push(bug.id);
        if (shot.last.length > (shot.memory || 24)) shot.last.shift();
        hurt(bug, shot.damage, shot.tool, {
          push: shot.push,
          fx: shot.vx || dx,
          fz: shot.vz || dz,
          stun: shot.stun
        });
        if (shot.struck) shot.struck(bug, shot);
        if (!shot.tick && --shot.pierce < 0) {
          shot.done = true;
          return false;
        }
      });
    }
    sweep(shots, (shot) => shot.done);
    // Rings of sound catch each bug once, as they pass.
    for (const ring of rings) {
      ring.age += dt;
      const before = ring.r;
      ring.r = Math.min(ring.max, ring.r + ring.pace * dt);
      if (ring.r >= ring.max) ring.done = true;
      near(ring.x, ring.z, ring.r, (bug, d, dx, dz) => {
        if (d + bug.r < before - 0.35 || ring.last.has(bug.id)) return;
        ring.last.add(bug.id);
        let hit = ring.damage;
        if (ring.voice) {
          const other = ring.voice === 'melody' ? 'harmony' : 'melody';
          if (game.time - (bug.next[other + '-at'] ?? -9) < 0.9) {
            hit *= 3;
            emit('shatter', { x: bug.x, z: bug.z, r: bug.r });
          }
          bug.next[ring.voice + '-at'] = game.time;
        }
        hurt(bug, hit, ring.tool, { push: ring.push || 2, fx: dx, fz: dz });
      });
    }
    sweep(rings, (ring) => ring.done);
    for (const zone of zones) {
      zone.age += dt;
      if (zone.age > zone.life) {
        zone.done = true;
        continue;
      }
      if (zone.damage)
        near(zone.x, zone.z, zone.r, (bug) => {
          if (bug.flies || bug.air > 0) return;
          mire(bug, zone.slow || 0, 0.3);
          if (ready(bug, zone.kind, zone.every)) hurt(bug, zone.damage, zone.tool);
        });
    }
    sweep(zones, (zone) => zone.done);
    for (const fall of game.falls) {
      fall.age += dt;
      if (fall.age >= fall.time && !fall.landed) {
        fall.landed = true;
        fall.act();
      }
    }
    sweep(game.falls, (fall) => fall.landed);
  }

  /* ---------------- things on the ground ---------------- */
  function gather(dt) {
    const { stats } = game,
      reach = 1.5 * stats.pull;
    for (const thing of drops) {
      thing.age += dt;
      const dx = hero.x - thing.x,
        dz = hero.z - thing.z,
        d = Math.hypot(dx, dz) || 0.001;
      const pullable = thing.kind === 'spark' || thing.kind === 'oil' || thing.kind === 'letter';
      if (pullable && (d < reach || thing.kind === 'letter')) thing.pulled = true;
      if (thing.pulled) {
        thing.pace = Math.min(17, thing.pace + 34 * dt);
        const go = Math.min(d, thing.pace * dt);
        thing.x += (dx / d) * go;
        thing.z += (dz / d) * go;
      }
      if (d < hero.r + 0.3 && thing.age > 0.15) take(thing);
      else if (thing.kind === 'orange' && thing.age > 40) thing.done = true;
    }
    for (const bot of game.fetchers) {
      if (!bot.goal || bot.goal.done) {
        let least = 144;
        bot.goal = null;
        for (const thing of drops) {
          if (thing.kind !== 'spark' || thing.pulled || game.fetchers.some((b) => b !== bot && b.goal === thing)) continue;
          const d = (thing.x - bot.x) ** 2 + (thing.z - bot.z) ** 2;
          if (d < least && (thing.x - hero.x) ** 2 + (thing.z - hero.z) ** 2 < 100) {
            least = d;
            bot.goal = thing;
          }
        }
      }
      const to = bot.goal || { x: hero.x - Math.sin(hero.face) * 0.9, z: hero.z - Math.cos(hero.face) * 0.9 };
      const dx = to.x - bot.x,
        dz = to.z - bot.z,
        d = Math.hypot(dx, dz);
      if (d > 0.12) {
        const go = Math.min(d, (3.6 + stats.fetch * 1.3) * dt);
        bot.x += (dx / d) * go;
        bot.z += (dz / d) * go;
        bot.walked += go;
        bot.face = Math.atan2(dx, dz);
        ground.settle(bot, 0.18);
      } else if (bot.goal) take(bot.goal);
      if (bot.goal) bot.stuck = (bot.stuck || 0) + dt;
      else bot.stuck = 0;
      if (bot.stuck > 3.5) {
        bot.goal = null;
        bot.stuck = 0;
      }
    }
    sweep(drops, (thing) => thing.done);
  }
  function take(thing) {
    if (thing.done) return;
    thing.done = true;
    if (thing.kind === 'spark') {
      gain(thing.value);
      emit('spark', { x: hero.x, z: hero.z, value: thing.value });
    } else if (thing.kind === 'oil' || thing.kind === 'orange' || thing.kind === 'letter') {
      heal(thing.value);
      emit('take', { kind: thing.kind, x: hero.x, z: hero.z });
    } else if (thing.kind === 'broom') {
      for (const other of drops) if (other.kind === 'spark') other.pulled = true;
      emit('take', { kind: 'broom', x: hero.x, z: hero.z });
    } else if (thing.kind === 'crate') {
      game.gifts++;
      emit('take', { kind: 'crate', x: hero.x, z: hero.z });
    }
  }
  function gain(value) {
    hero.sparks += value * game.stats.wisdom;
    while (hero.sparks >= hero.need) {
      hero.sparks -= hero.need;
      hero.level++;
      hero.need = sparksFor(hero.level);
      raised++;
    }
  }

  /* ---------------- choosing ---------------- */
  const held = () => [...game.tools, ...game.know];
  const topped = (one) => one.level >= topOf(one.id);
  const out = (project) => game.shipped.some((one) => one.project === project);
  // Two skills can ship what they built together, unless it's out already or
  // you hold the skill that ships it by itself.
  const open = (project) => !out(project) && !holds(projectOf[project].skill);
  const teams = (ids) => teamsOf(ids).filter(({ project }) => open(project));
  // Whatever can't get any better is ready to go out.
  function finished() {
    const done = held().filter(topped);
    return [
      ...done.filter((one) => !one.shipped).map(({ id }) => ({ id, project: ships[id].project, ship: true })),
      ...teams(done.map(({ id }) => id)).map(({ project, team }) => ({ id: project, project, team, ship: true }))
    ];
  }
  function deal(count = game.stats.options) {
    const offer = finished().slice(0, count),
      { luck, slots } = game.stats,
      mine = held(),
      ids = mine.map(({ id }) => id),
      promised = teams(ids).map(({ project }) => projectOf[project].skill),
      pool = [];
    for (const one of mine) {
      if (topped(one)) continue;
      const last = topOf(one.id) - one.level === 1;
      pool.push({ id: one.id, level: one.level + 1, weight: ((toolbook[one.id] ? 2.7 : 1.9) + one.level * 0.5 + (last ? 1 : 0)) * (1 + luck * 0.3) });
    }
    for (const id in skills) {
      if (ids.includes(id) || promised.includes(id) || out(ships[id].project)) continue;
      if (toolbook[id] ? game.tools.length >= slots : game.know.length >= knowSlots) continue;
      // Somebody your skills have built something with turns up more often.
      const close = Math.max(
        0,
        ...partnersOf(id)
          .filter(({ skill, project }) => ids.includes(skill) && open(project))
          .map(({ skill }) => levelOf(skill) / topOf(skill))
      );
      pool.push({ id, level: 1, fresh: true, weight: (toolbook[id] ? (game.tools.length < 2 ? 1.5 : 0.75) : 0.62) + close * 1.2 });
    }
    const draw = (from) => {
      let roll = random() * from.reduce((sum, item) => sum + item.weight, 0),
        at = 0;
      while (at < from.length - 1 && (roll -= from[at].weight) >= 0) at++;
      const { weight, ...card } = from[at];
      pool.splice(pool.indexOf(from[at]), 1);
      offer.push(card);
    };
    // There's always a way to get better at something you have.
    const better = pool.filter((item) => !item.fresh);
    if (better.length && offer.length < count) draw(better);
    while (offer.length < count && pool.length) draw(pool);
    if (!offer.length) offer.push({ id: 'oil', rest: true }, { id: 'sparks', rest: true });
    // What you have on the left, what's new on the right.
    const place = (card) => (card.ship ? 0 : card.fresh ? 2 : 1);
    return offer.sort((a, b) => place(a) - place(b));
  }
  function ask(reason) {
    game.offer = deal();
    game.reason = reason;
    game.phase = 'choose';
    emit('choose', { reason });
  }
  function choose(index) {
    const card = game.offer?.[index];
    if (!card) return null;
    game.offer = null;
    game.phase = 'play';
    hero.safe = Math.max(hero.safe, 0.7);
    if (card.rest) {
      if (card.id === 'oil') heal(35);
      else for (const thing of drops) thing.pulled ||= thing.kind === 'spark';
    } else if (card.ship) ship(card);
    else {
      const list = toolbook[card.id] ? game.tools : game.know;
      let one = list.find(({ id }) => id === card.id);
      if (one) one.level++;
      else list.push((one = start(card.id)));
      if (!toolbook[card.id]) {
        const { lives = 0, rerolls = 0 } = gain1(card.id, one.level);
        hero.lives += lives;
        game.rerolls += rerolls;
      }
    }
    tune();
    emit('chose', { card });
    return card;
  }
  const start = (id) => ({ id, level: 1, shipped: false, dealt: 0, squashed: 0, since: game.time });
  function ship({ id, project, team }) {
    let one;
    if (team) {
      // The two of them carry on as they were. This is something extra.
      one = { ...start(project), team, project, shipped: true, shippedAt: game.time };
      game.teams.push(one);
    } else {
      one = held().find((other) => other.id === id);
      const { level, dealt, squashed, since } = one;
      for (const key in one) delete one[key];
      Object.assign(one, { id, project, level, dealt, squashed, since, shipped: true, shippedAt: game.time });
    }
    game.shipped.push({ project, team, skill: team ? null : id, at: game.time });
    heal(20);
    hero.safe = 2;
    emit('ship', { id, project, team, x: hero.x, z: hero.z });
    blast(hero.x, hero.z, 6.5, 70 + game.time * 0.6, one, { push: 10 });
  }
  function reroll() {
    if (game.phase !== 'choose' || game.rerolls < 1) return false;
    game.rerolls--;
    game.offer = deal();
    return true;
  }

  /* ---------------- the village helps ---------------- */
  function relight(dt) {
    const { stats } = game,
      quick = 1 + 0.35 * stats.survey;
    for (const lamp of lamps) {
      const d2 = (lamp.x - hero.x) ** 2 + (lamp.z - hero.z) ** 2;
      if (lamp.lit) {
        // Lit lamps are rough on bugs.
        lamp.heat = (lamp.heat || 0) - dt;
        if (lamp.heat <= 0) {
          lamp.heat = 0.5;
          near(lamp.x, lamp.z, 2.3 + 0.7 * stats.survey, (bug) => {
            hurt(bug, 3.5 + game.time * 0.02 + 5 * stats.survey, null, { shared: true });
            mire(bug, 0.25, 0.6);
          });
        }
        continue;
      }
      if (d2 < 1.75 ** 2) {
        lamp.charge = Math.min(1, lamp.charge + (dt * quick) / 5.5);
        lamp.near = true;
        if (!lamp.called && lamp.charge > 0.12) {
          lamp.called = true;
          emit('noticed', { lamp: lamp.id });
          const many = 5 + Math.floor(game.time / 38);
          for (let i = 0; i < many; i++)
            later(i * 0.13, () => release(pick(['offbyone', 'offbyone', 'typo']), doorway(8.2)));
        }
        if (lamp.charge >= 1) wake(lamp);
      } else {
        lamp.near = false;
        lamp.charge = Math.max(0, lamp.charge - dt * 0.05);
      }
    }
  }
  function wake(lamp) {
    lamp.lit = true;
    lamp.near = false;
    emit('lamp', { id: lamp.id, x: lamp.x, z: lamp.z });
    blast(lamp.x, lamp.z, 6, 45 + game.time * 0.7, null, { push: 11, stun: 0.6 });
    if (lamp.id === 'patio') {
      hero.max += 30;
      heal(hero.max);
    } else heal(16);
    if (lamp.id === 'library') game.gifts++;
    if (lamp.id === 'garden') orangeIn = 1;
    if (lamp.id === 'projects') spotIn = 1;
    if (lamp.id === 'lookout') beamIn = 1;
    tune();
    if (lamps.every((other) => other.lit)) emit('awake');
  }
  const isLit = (id) => lamps.find((lamp) => lamp.id === id).lit;
  function favours(dt) {
    const { stats } = game;
    if (isLit('garden') && (orangeIn -= dt) <= 0) {
      orangeIn = 20;
      const a = random() * tau,
        r = between(2.5, 5),
        thing = drop('orange', hero.x + Math.sin(a) * r, hero.z + Math.cos(a) * r, 13);
      emit('orange', { x: thing.x, z: thing.z });
    }
    if (game.spotlight > 0) game.spotlight -= dt;
    if (isLit('projects') && (spotIn -= dt) <= 0) {
      spotIn = 24;
      game.spotlight = 7;
      emit('spotlight');
    }
    // The lighthouse stands in the sea, south of everything.
    if (game.beam) {
      const beam = game.beam;
      beam.age += dt;
      const t = beam.age / 2.8;
      beam.angle = beam.spin * (-0.72 + 1.44 * t);
      const ux = Math.sin(beam.angle),
        uz = -Math.cos(beam.angle);
      for (const bug of bugs) {
        if (bug.dead || beam.last.has(bug.id)) continue;
        const dx = bug.x + 7.2,
          dz = bug.z - 53.9,
          along = dx * ux + dz * uz,
          off = Math.abs(dx * uz - dz * ux);
        if (off > 0.5 + along * 0.016 + bug.r) continue;
        beam.last.add(bug.id);
        hurt(bug, 40 + game.time * 0.35, null, { push: 2.5, fx: ux, fz: uz, stun: 0.3 });
      }
      if (t >= 1) game.beam = null;
    } else if (isLit('lookout') && (beamIn -= dt) <= 0) {
      beamIn = 13;
      game.beam = { age: 0, angle: 0, spin: random() < 0.5 ? 1 : -1, last: new Set() };
      emit('beam');
    }
    if (stats.paint) {
      if (game.decoy) {
        game.decoy.left -= dt;
        if (game.decoy.left <= 0) {
          if (stats.paint > 2) blast(game.decoy.x, game.decoy.z, 2.4, 40 + game.time * 0.3, null, { push: 6 });
          emit('faded', { x: game.decoy.x, z: game.decoy.z, burst: stats.paint > 2 });
          game.decoy = null;
        }
      } else if ((paintIn -= dt) <= 0) {
        paintIn = [13, 10, 8][stats.paint - 1];
        game.decoy = { x: hero.x, z: hero.z, face: hero.face, left: 3.4 * stats.last, full: 3.4 * stats.last };
        emit('painted', { x: hero.x, z: hero.z });
      }
    }
    if (stats.button) {
      if (game.button) {
        const button = game.button;
        button.age += dt;
        if ((button.x - hero.x) ** 2 + (button.z - hero.z) ** 2 < 0.62 ** 2) press(button);
        else if (button.age > 16) game.button = null;
      } else if ((buttonIn -= dt) <= 0) {
        buttonIn = [34, 25, 17][stats.button - 1];
        const at = { x: hero.x, z: hero.z };
        for (let i = 0; i < 10; i++) {
          const a = random() * tau,
            r = between(3, 5.4);
          if (!ground.free(hero.x + Math.sin(a) * r, hero.z + Math.cos(a) * r, 0.5)) continue;
          at.x = hero.x + Math.sin(a) * r;
          at.z = hero.z + Math.cos(a) * r;
          break;
        }
        game.button = { ...at, age: 0 };
        emit('button', at);
      }
    }
    if (stats.regen) hero.hp = Math.min(hero.max, hero.hp + stats.regen * dt);
    if (netIn > 0) netIn -= dt;
    game.netReady = stats.net > 0 && netIn <= 0;
  }
  function press(button) {
    game.button = null;
    const does = pick(['bang', 'sleep', 'sweep', 'tea', 'panic']);
    emit('pressed', { x: button.x, z: button.z, does });
    if (does === 'bang')
      for (const bug of [...bugs]) hurt(bug, 90 + game.time * 0.9, null, { shared: true });
    else if (does === 'sleep') for (const bug of bugs) bug.stun = Math.max(bug.stun, bug.boss ? 0.8 : 3.6);
    else if (does === 'sweep') for (const thing of drops) thing.pulled ||= thing.kind === 'spark';
    else if (does === 'tea') heal(28);
    else for (const bug of bugs) if (!bug.boss) bug.scared = 4;
  }

  /* ---------------- the hero ---------------- */
  function walk(input, dt) {
    const { stats } = game;
    let ix = input.x || 0,
      iz = input.z || 0;
    const l = Math.hypot(ix, iz);
    if (l > 1) {
      ix /= l;
      iz /= l;
    }
    hero.dashIn = Math.max(0, hero.dashIn - dt);
    if (input.dash && hero.dashIn <= 0 && hero.dash <= 0) {
      const go = l > 0.15 ? Math.atan2(ix, iz) : hero.face;
      hero.dash = 0.2;
      hero.dashIn = 2.6 / (1 + 0.18 * stats.dash);
      hero.dashX = Math.sin(go);
      hero.dashZ = Math.cos(go);
      hero.dashed = new Set();
      hero.safe = Math.max(hero.safe, 0.3);
      emit('dash', { x: hero.x, z: hero.z, face: go });
    }
    const pace = 3.55 * stats.move;
    if (hero.dash > 0) {
      hero.dash -= dt;
      hero.vx = hero.dashX * 13;
      hero.vz = hero.dashZ * 13;
      if (stats.dash)
        near(hero.x, hero.z, 0.7, (bug, d, dx, dz) => {
          if (hero.dashed.has(bug.id)) return;
          hero.dashed.add(bug.id);
          hurt(bug, (16 + game.time * 0.12) * stats.dash, null, { push: 6, fx: dx, fz: dz });
        });
    } else {
      const grip = Math.min(1, dt * 15);
      hero.vx += (ix * pace - hero.vx) * grip;
      hero.vz += (iz * pace - hero.vz) * grip;
    }
    const x = hero.x,
      z = hero.z;
    hero.x += hero.vx * dt;
    hero.z += hero.vz * dt;
    ground.settle(hero, hero.r);
    const gone = Math.hypot(hero.x - x, hero.z - z);
    hero.walked += gone;
    hero.moving = gone / dt > 0.35;
    if (l > 0.15) hero.face = Math.atan2(ix, iz);
    hero.safe = Math.max(0, hero.safe - dt);
  }

  /* ---------------- the end of the night ---------------- */
  function finish(won) {
    game.phase = 'over';
    game.over = { won, time: game.time, squashed: game.squashed, shipped: [...game.shipped], level: hero.level, by: won ? null : game.culprit };
    emit('over', { won });
  }
  function dawn() {
    for (const bug of bugs)
      if (!bug.dead) {
        bug.dead = true;
        emit('pop', { x: bug.x, z: bug.z, y: bug.y, r: bug.r, yaw: bug.yaw, kind: bug.kind, late: true });
      }
    finish(true);
  }

  function step(input = {}) {
    if (game.phase !== 'play') return;
    const dt = STEP;
    game.time += dt;
    for (let i = 0; i < queue.length; i++)
      if (queue[i].at <= game.time) {
        const [{ act }] = queue.splice(i--, 1);
        act();
      }
    walk(input, dt);
    if ((due = (due + 1) % 5) === 0) ground.chart(hero.x, hero.z);
    admit(dt);
    sortBugs();
    crawl(dt);
    if (game.phase !== 'play') return;
    sweep(bugs, (bug) => bug.dead);
    sortBugs();
    const beat = Math.floor((game.time + game.shift) / BEAT);
    game.newBeat = beat !== game.beat;
    game.beat = beat;
    for (const one of game.mine) {
      if (one.shipped) forms[one.project].use(game, one, one.stats, dt);
      else acts[one.id]?.use(game, one, one.stats, dt);
    }
    fly(dt);
    gather(dt);
    relight(dt);
    favours(dt);
    sweep(bugs, (bug) => bug.dead);
    if (game.phase !== 'play') return;
    // One choice at a time, and never in the middle of a dash.
    if (hero.dash <= 0 && raised > 0) {
      raised--;
      emit('level', { level: hero.level });
      ask('level');
    } else if (hero.dash <= 0 && game.gifts > 0) {
      game.gifts--;
      ask('gift');
    }
  }
  function sweep(list, gone) {
    let kept = 0;
    for (let i = 0; i < list.length; i++) if (!gone(list[i])) list[kept++] = list[i];
    list.length = kept;
  }

  // The first tool comes off the garage wall before anything else happens.
  function begin(tool) {
    if (tool) game.tools.push(start(tool));
    tune();
    ground.chart(hero.x, hero.z);
    game.phase = 'play';
  }
  Object.assign(game, {
    alive,
    begin,
    between,
    bite: bitten,
    blast,
    choose,
    deal,
    doorway,
    drop,
    each,
    finished,
    emit,
    finish,
    heal,
    holds,
    hurt,
    later,
    launch,
    levelOf,
    mire,
    near,
    nearest,
    ready,
    release,
    reroll,
    shoot,
    squash,
    step,
    pairs: teams,
    thickest,
    toughness,
    tune,
    wardAt,
    zap
  });
  tune();
  return game;
}
