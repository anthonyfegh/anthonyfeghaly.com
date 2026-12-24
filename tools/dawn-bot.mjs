// Plays the night shift without a screen, to check that it can be won and that
// it isn't a walkover.
//   node tools/dawn-bot.mjs nights 48 average   plays 48 nights
//   node tools/dawn-bot.mjs bench               puts every tool to the same test
//   node tools/dawn-bot.mjs bench ships         and everything the skills ship
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createNight, STEP } from '../assets/palace/dawn/night.js';
import { HOUR, NIGHT, skills, tools as toolbook, topOf, clockAt } from '../assets/palace/dawn/rules.js';
import { ships } from '../assets/palace/dawn/projects.js';

const tau = Math.PI * 2;
export const players = {
  // How often they look up, how far ahead they think, how messy their hands are.
  novice: { react: 0.42, ahead: 0.45, noise: 1.6, dash: 0.25, cards: 0.25, lamps: 0.4 },
  average: { react: 0.24, ahead: 0.7, noise: 0.7, dash: 0.6, cards: 0.75, lamps: 0.75 },
  good: { react: 0.12, ahead: 0.9, noise: 0.25, dash: 0.95, cards: 1, lamps: 1 }
};

function danger(night, x, z, t) {
  let sum = 0;
  for (const bug of night.bugs) {
    if (bug.dead || bug.gone > 0) continue;
    const bx = bug.x + bug.vx * t,
      bz = bug.z + bug.vz * t,
      d = Math.hypot(bx - x, bz - z) - bug.r;
    if (d > 4.5) continue;
    const big = bug.boss ? 4 : bug.elite ? 2 : 1;
    sum += big * (d < 0.4 ? 9 : 1.4 / (d * d));
    if (bug.boss && (bug.mode === 'charge' || bug.mode === 'aim' || bug.mode === 'hurry' || bug.mode === 'hush')) {
      const dx = x - bug.x,
        dz = z - bug.z,
        along = dx * Math.sin(bug.goal) + dz * Math.cos(bug.goal),
        off = Math.abs(dx * Math.cos(bug.goal) - dz * Math.sin(bug.goal));
      if (along > 0 && along < 9 && off < bug.r + 0.7) sum += 14;
    }
  }
  for (const shot of night.shots) {
    if (!shot.foe) continue;
    for (const s of [t * 0.35, t * 0.7, t]) {
      const d = Math.hypot(shot.x + shot.vx * s - x, shot.z + shot.vz * s - z);
      if (d < 0.75) sum += 5;
    }
  }
  return sum;
}

export function player(night, style, random) {
  let wait = 0,
    move = { x: 0, z: 0 },
    dash = false;
  return (dt) => {
    dash = false;
    if ((wait -= dt) > 0) return { ...move, dash };
    wait = style.react * (0.7 + random() * 0.6);
    const { hero } = night;
    // Somewhere worth going: a crate, a lamp, or the richest patch of sparks.
    let goal = null,
      best = 0;
    for (const thing of night.drops) {
      const d = Math.hypot(thing.x - hero.x, thing.z - hero.z);
      const worth = { crate: 60, oil: hero.hp < hero.max * 0.6 ? 45 : 6, orange: hero.hp < hero.max * 0.7 ? 35 : 5, broom: 30, spark: thing.value * 2.2 }[thing.kind] || 0;
      if (d < 11 && worth / (d + 1.2) > best) {
        best = worth / (d + 1.2);
        goal = thing;
      }
    }
    if (!night.boss)
      for (const lamp of night.lamps)
        if (!lamp.lit && random() < style.lamps) {
          const d = Math.hypot(lamp.x - hero.x, lamp.z - hero.z);
          const worth = (hero.level > 3 ? 26 : 9) / (d * 0.35 + 1);
          if (worth > best) {
            best = worth;
            goal = lamp;
          }
        }
    const now = danger(night, hero.x, hero.z, 0.1);
    let least = Infinity,
      choice = null;
    for (let i = -1; i < 16; i++) {
      const a = (i / 16) * tau,
        ux = i < 0 ? 0 : Math.sin(a),
        uz = i < 0 ? 0 : Math.cos(a);
      let cost = 0;
      for (const t of [0.25, 0.55, 1]) {
        const s = t * style.ahead,
          x = hero.x + ux * 3.5 * s,
          z = hero.z + uz * 3.5 * s;
        if (i >= 0 && !night.ground.free(x, z, 0.27)) cost += 6 / t;
        cost += danger(night, x, z, s) * (1.2 - t * 0.4);
      }
      // Corners are where nights end.
      const x = hero.x + ux * 3,
        z = hero.z + uz * 3;
      if (!night.ground.free(x, z, 0.6)) cost += 0.9;
      if (goal) {
        const gx = goal.x - hero.x,
          gz = goal.z - hero.z,
          l = Math.hypot(gx, gz);
        const inside = goal.id && goal.ward !== undefined && l < 1.2;
        cost -= inside ? (i < 0 ? 2.2 : 0) : ((gx * ux + gz * uz) / (l || 1)) * Math.min(2.4, 0.8 + best * 0.12);
      } else if (i >= 0) cost -= 0.05 * (uz * (14 - hero.z) * 0.1 - ux * hero.x * 0.1);
      cost += random() * style.noise;
      if (cost < least) {
        least = cost;
        choice = { x: ux, z: uz };
      }
    }
    move = choice;
    if (now > 9 && hero.dashIn <= 0 && random() < style.dash) dash = true;
    return { ...move, dash };
  };
}

export function pickCard(night, style, random) {
  const { offer } = night;
  if (random() > style.cards) return Math.floor(random() * offer.length);
  const held = [...night.tools, ...night.know],
    ids = held.map((one) => one.id);
  const score = (card) => {
    if (card.team) return 1100;
    if (card.ship) return 1000;
    if (card.rest) return card.id === 'oil' && night.hero.hp < 60 ? 5 : 1;
    const useful = { multimodel: 45, simulation: 42, company: 44, local: 36, toolcalling: 36, backend: 33, shipping: 40, ui: 31, swift: 29, teaching: 27, testing: 30 }[card.id] || 20;
    // People like finishing things, and most of them try to make a pair.
    if (!card.fresh) return (toolbook[card.id] ? 40 : 30 + useful * 0.3) + (card.level / topOf(card.id)) * 24;
    const pair = night.pairs([...ids, card.id]).some(({ team }) => team.includes(card.id));
    if (toolbook[card.id]) return (night.tools.length < 3 ? 46 : 34) + (pair ? 8 : 0);
    return useful + (pair ? 14 : 0);
  };
  let best = 0;
  offer.forEach((card, i) => {
    if (score(card) > score(offer[best])) best = i;
  });
  if (score(offer[best]) < 30 && night.rerolls && random() < 0.7 && night.reroll()) return pickCard(night, style, random);
  return best;
}

export function playNight({ seed = 1, style = players.average, start = 'python', crunch = false, until = Infinity, watch } = {}) {
  let s = seed * 7919 + 13;
  const random = () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296);
  const night = createNight({ seed, crunch });
  night.begin(start);
  const steer = player(night, style, random);
  let steps = 0;
  while (night.phase !== 'over' && night.time < until && steps < (NIGHT + 240) / STEP) {
    if (night.phase === 'choose') night.choose(pickCard(night, style, random));
    else {
      night.step(steer(STEP));
      steps++;
    }
    watch?.(night, night.events);
    night.events.length = 0;
  }
  if (night.phase !== 'over') night.finish(false);
  return night;
}

// One skill on its own, with a hero who can't die, against whatever is out at that time.
function bench({ id, level, shipped, team, from, seed, seconds = 38 }) {
  const night = createNight({ seed });
  // What know-how ships is measured next to a tool that does very little.
  night.begin(toolbook[id] ? id : 'typescript');
  let one = night.tools[0];
  if (!toolbook[id]) night.know.push((one = { id, level, dealt: 0, squashed: 0, since: 0 }));
  Object.assign(one, { level, shipped, shippedAt: from - 60 });
  if (team) Object.assign(one, { team, project: ships[id].project });
  night.time = from;
  night.tune();
  const { hero } = night;
  hero.hp = hero.max = 1e9;
  hero.need = Infinity;
  const steer = player(night, players.average, night.random);
  for (let i = 0; i < seconds / STEP; i++) {
    if (night.phase === 'choose') night.choose(0);
    night.step(steer(STEP));
    night.events.length = 0;
    if (i === 8 / STEP) one.dealt = one.squashed = 0;
  }
  const taken = 1e9 - hero.hp;
  return { id, level, shipped, from, dps: one.dealt / (seconds - 8), kills: (one.squashed || 0) / (seconds - 8), taken: taken / seconds };
}
function summary({ seed, who, start, crunch }) {
  let most = 0;
  const hours = Array.from({ length: 12 }, () => ({ hurt: 0, bugs: 0, n: 0 })),
    bosses = {};
  const night = playNight({
    seed,
    start,
    crunch,
    style: players[who],
    watch(n, events) {
      const hour = hours[Math.min(10, Math.floor(n.time / HOUR))];
      hour.n++;
      hour.bugs += n.bugs.length;
      if (n.bugs.length > most) most = n.bugs.length;
      for (const e of events) {
        if (e.type === 'hurt') hour.hurt += e.amount;
        if (e.type === 'warning') bosses[e.kind] = { from: n.time };
        if (e.type === 'pop' && e.boss) bosses[e.kind].took = n.time - bosses[e.kind].from;
      }
    }
  });
  return {
    seed,
    start,
    won: night.over.won,
    time: night.over.time,
    level: night.hero.level,
    lamps: night.lamps.filter((l) => l.lit).length,
    squashed: night.squashed,
    most,
    bosses,
    hours: hours.map((h) => ({ hurt: h.hurt, bugs: h.bugs / (h.n || 1), n: h.n })),
    ships: night.shipped.map((s) => s.at),
    alone: night.shipped.filter((s) => !s.team).length,
    pairs: night.shipped.filter((s) => s.team).map((s) => s.project),
    tools: night.mine
      .filter((t) => t.stats)
      .map((t) => ({ key: t.team ? t.project + '+' : t.shipped ? t.project + '*' : t.id, dealt: t.dealt, since: t.shippedAt || t.since }))
  };
}

if (!isMainThread) {
  parentPort.on('message', (job) => {
    const run = workerData === 'bench' ? bench : summary;
    parentPort.postMessage(run(job));
  });
}
function spread(kind, jobs) {
  return new Promise((resolve, reject) => {
    const done = [],
      waiting = [...jobs],
      hands = Math.min(jobs.length, Math.max(2, availableParallelism() - 2));
    for (let i = 0; i < hands; i++) {
      const worker = new Worker(new URL(import.meta.url), { workerData: kind });
      const next = () => {
        const job = waiting.shift();
        if (job) worker.postMessage(job);
        else worker.terminate();
      };
      worker.on('error', reject);
      worker.on('message', (result) => {
        done.push(result);
        if (done.length === jobs.length) resolve(done);
        next();
      });
      next();
    }
  });
}
const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const pad = (value, n = 6) => String(value).padStart(n);

if (isMainThread && process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const [, , what = 'nights', a, b, c] = process.argv,
    ids = Object.keys(toolbook);
  if (what === 'bench' && a === 'ships') {
    const jobs = [];
    for (const id in skills) for (const seed of [3, 11]) for (const from of [150, 300, 420]) jobs.push({ id, seed, level: topOf(id), shipped: true, from });
    const all = await spread('bench', jobs);
    const at = (id, from, key) => mean(all.filter((r) => r.id === id && r.from === from).map((r) => r[key]));
    console.log('damage a second at midnight, 3 AM and 5 AM, kills a second at 5 AM, bitten for');
    for (const [title, list] of [
      ['tools', ids],
      ['know-how', Object.keys(skills).filter((id) => !toolbook[id])]
    ]) {
      console.log(`${title}: mean at 5 AM ${mean(list.map((id) => at(id, 420, 'dps'))).toFixed(0)}`);
      for (const id of [...list].sort((x, y) => at(y, 420, 'dps') - at(x, 420, 'dps')))
        console.log(`  ${ships[id].project.padEnd(13)}`, [150, 300, 420].map((from) => pad(at(id, from, 'dps').toFixed(0), 5)).join(''), pad(at(id, 420, 'kills').toFixed(1), 6), pad(at(id, 420, 'taken').toFixed(0), 5));
    }
  } else if (what === 'bench') {
    const jobs = [];
    for (const id of ids)
      for (const seed of [3, 11])
        jobs.push(
          { id, seed, level: 1, shipped: false, from: 12 },
          { id, seed, level: 3, shipped: false, from: 100 },
          { id, seed, level: 5, shipped: false, from: 200 },
          { id, seed, level: 5, shipped: true, from: 260 }
        );
    const all = await spread('bench', jobs);
    const cell = (id, level, shipped) => all.filter((r) => r.id === id && r.level === level && r.shipped === shipped);
    console.log('tool'.padEnd(15), '  L1   L3   L5  ship (damage a second)   kills a second   bitten for');
    for (const id of ids) {
      const parts = [cell(id, 1, false), cell(id, 3, false), cell(id, 5, false), cell(id, 5, true)];
      console.log(
        id.padEnd(15),
        parts.map((p) => pad(mean(p.map((r) => r.dps)).toFixed(0), 5)).join(''),
        ' '.repeat(18),
        parts.map((p) => pad(mean(p.map((r) => r.kills)).toFixed(1), 5)).join(''),
        ' ',
        parts.map((p) => pad(mean(p.map((r) => r.taken)).toFixed(0), 4)).join('')
      );
    }
  } else {
    const many = Number(a) || 24,
      who = b || 'average';
    const began = Date.now();
    const nights = await spread(
      'nights',
      Array.from({ length: many }, (_, i) => ({ seed: i + 1, who, start: ids[i % ids.length], crunch: c === 'crunch' }))
    );
    const ends = new Array(11).fill(0),
      dealt = {},
      first = nights.flatMap((n) => n.ships.slice(0, 1));
    for (const n of nights) {
      ends[n.won ? 10 : Math.min(9, Math.floor(n.time / HOUR))]++;
      for (const tool of n.tools) {
        const d = (dealt[tool.key] ||= { n: 0, rate: 0, wins: 0 });
        d.n++;
        d.rate += tool.dealt / Math.max(1, n.time - tool.since);
        d.wins += n.won ? 1 : 0;
      }
    }
    console.log(
      `${who}: won ${nights.filter((n) => n.won).length}/${many}, mean end ${clockAt(mean(nights.map((n) => n.time)))}, level ${mean(nights.map((n) => n.level)).toFixed(1)}, lamps ${mean(nights.map((n) => n.lamps)).toFixed(1)}, squashed ${mean(nights.map((n) => n.squashed)).toFixed(0)}, most bugs ${Math.max(...nights.map((n) => n.most))}, ${((Date.now() - began) / 1000).toFixed(0)} s`
    );
    console.log('ended in hour  ', ends.map((n) => pad(n, 4)).join(''), ' (last is won)');
    console.log('bitten for     ', Array.from({ length: 11 }, (_, h) => pad(mean(nights.filter((n) => n.hours[h].n).map((n) => n.hours[h].hurt)).toFixed(0), 4)).join(''));
    console.log('bugs out       ', Array.from({ length: 11 }, (_, h) => pad(mean(nights.filter((n) => n.hours[h].n).map((n) => n.hours[h].bugs)).toFixed(0), 4)).join(''));
    console.log(
      `ships: first at ${mean(first).toFixed(0)} s in ${first.length}/${many}, ${mean(nights.map((n) => n.alone)).toFixed(2)} alone and ${mean(nights.map((n) => n.pairs.length)).toFixed(2)} in pairs a night, a pair in ${nights.filter((n) => n.pairs.length).length}/${many}`
    );
    for (const boss of ['legacy', 'scope', 'deadline']) {
      const met = nights.map((n) => n.bosses[boss]).filter(Boolean),
        took = met.map((m) => m.took).filter(Boolean);
      console.log(boss.padEnd(9), 'met', pad(met.length, 3), 'beaten', pad(took.length, 3), 'in', mean(took).toFixed(0), 's, from', took.length ? Math.min(...took).toFixed(0) : '-', 'to', took.length ? Math.max(...took).toFixed(0) : '-');
    }
    if (many >= 32)
      console.log(
        Object.entries(dealt)
          .sort((x, y) => y[1].rate / y[1].n - x[1].rate / x[1].n)
          .map(([key, d]) => `${key} ${(d.rate / d.n).toFixed(0)}/s ${Math.round((d.wins / d.n) * 100)}%(${d.n})`)
          .join('  ')
      );
  }
  process.exit(0);
}
