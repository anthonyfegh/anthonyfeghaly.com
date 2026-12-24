import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { arena, lampSpots, portal, walls, posts, bounds } from '../assets/palace/dawn/arena.js';
import { bugs, clockAt, describe, gains, knowhow, knowSlots, knowTop, shifts, skills, toolSlots, tools, toolTop, topOf, HOURS } from '../assets/palace/dawn/rules.js';
import { crews, partnersOf, projectOf, projects, ships, teamsOf } from '../assets/palace/dawn/projects.js';
import { createNight } from '../assets/palace/dawn/night.js';
import { judge } from '../assets/palace/dawn/forms-know.js';
import { pickCard, player, players, playNight } from './dawn-bot.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const plain = (text) => text.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();

test('every skill in the game is one on the Skills page, word for word', () => {
  const page = read('catalog/skills/index.html');
  const found = {};
  for (const [, attributes, text] of page.matchAll(/<a\b([^>]*\bdata-line="[^>]*)>([\s\S]*?)<\/a>/g)) {
    const at = (name) => plain(attributes.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] || '');
    found[at('id')] = { name: plain(text), project: at('data-p'), line: at('data-line') };
  }
  assert.equal(Object.keys(found).length, 42);
  assert.deepEqual(Object.keys(skills).sort(), Object.keys(found).sort());
  for (const [id, { name, project, line }] of Object.entries(skills))
    assert.deepEqual({ name, project, line }, found[id], id);
});

test('every skill does something at every level', () => {
  for (const id in skills) assert.ok(tools[id] || knowhow[id], id);
  assert.equal(Object.keys(tools).length + Object.keys(knowhow).length, 42);
  for (const id in tools) assert.equal(topOf(id), toolTop, id);
  for (const id in knowhow) {
    assert.equal(topOf(id), knowTop, id);
    // Going up a level always gives you something you didn't have.
    for (let level = 1; level <= knowTop; level++) assert.notDeepEqual(gains(id, level), gains(id, level - 1), `${id} ${level}`);
  }
  for (const id in skills) for (let level = 1; level <= topOf(id); level++) assert.ok(describe(id, level), `${id} ${level}`);
});

test('every skill ships a project of its own, and all 42 are real pages', () => {
  assert.deepEqual(Object.keys(ships).sort(), Object.keys(skills).sort());
  assert.equal(projects.length, 42);
  assert.equal(new Set(projects.map((p) => p.project)).size, 42);
  for (const { skill, project, name, does, line } of projects) {
    assert.ok(skills[skill], skill);
    assert.ok(existsSync(new URL(`../play/${project}/index.html`, import.meta.url)), project);
    assert.ok(existsSync(new URL(`../play/${project}/card.jpg`, import.meta.url)), project);
    const page = read(`play/${project}/index.html`),
      curly = (text) => plain(text).replaceAll("'", '’');
    assert.equal(name, curly(page.match(/<title>([^<|]*)/)[1]), project);
    assert.ok(curly(page.match(/<meta name="description" content="([^"]*)"/)[1]).endsWith(line), project);
    assert.ok(does.length > 20, project);
  }
});

test('two skills ship together what they really built together', () => {
  for (const [project, crew] of Object.entries(crews)) {
    assert.ok(projectOf[project], project);
    assert.ok(crew.length > 1 && new Set(crew).size === crew.length, project);
    for (const id of crew) {
      assert.ok(skills[id], `${project} ${id}`);
      // It has to be another project, not the one a skill already ships by itself.
      assert.notEqual(ships[id].project, project, id);
    }
  }
  // Everybody the Skills page puts on a project either ships it or is in its crew.
  for (const { id, project } of Object.values(skills))
    if (crews[project]) assert.ok(ships[id].project === project || crews[project].includes(id), `${id} on ${project}`);
  assert.deepEqual(teamsOf(['typescript', 'maps', 'java']), [{ project: 'forge', team: ['typescript', 'maps'] }]);
  assert.deepEqual(teamsOf(['maps']), []);
  assert.ok(partnersOf('typescript').some(({ skill, project }) => skill === 'maps' && project === 'forge'));
  // Most skills have somebody to work with.
  assert.ok(Object.keys(skills).filter((id) => partnersOf(id).length).length >= 36);
  for (const id in tools) if (id !== 'java') assert.ok(partnersOf(id).length, id);
});

test('the village floor plan can be walked from the portal to every lamp', () => {
  const ground = arena();
  assert.ok(ground.free(portal.x, portal.z, 0.9));
  ground.chart(portal.x, portal.z);
  // A lamp is solid, and there has to be room for somebody all around it.
  for (const lamp of lampSpots) {
    assert.ok(!ground.free(lamp.x, lamp.z, 0.1), lamp.id);
    for (let i = 0; i < 8; i++) {
      const x = lamp.x + Math.sin((i * Math.PI) / 4) * 1.1,
        z = lamp.z + Math.cos((i * Math.PI) / 4) * 1.1;
      assert.ok(ground.free(x, z, 0.27), `${lamp.id} from side ${i}`);
      assert.notEqual(ground.steps[ground.cell(x, z)], 65535, `${lamp.id} from side ${i}`);
    }
  }
  // Nobody can be pushed into a wall, wherever they start.
  for (const [x0, z0, x1, z1] of walls) {
    const body = { x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
    for (let i = 0; i < 6; i++) ground.settle(body, 0.27);
    assert.ok(body.x >= bounds.x0 && body.x <= bounds.x1 && body.z >= bounds.z0 && body.z <= bounds.z1);
  }
  for (const [x, z, r] of posts) {
    const body = { x: x + 0.01, z };
    for (let i = 0; i < 6; i++) ground.settle(body, 0.27);
    assert.ok(Math.hypot(body.x - x, body.z - z) >= r + 0.2, `${x}, ${z}`);
  }
});

test('the same seed plays the same night', () => {
  const a = playNight({ seed: 5, style: players.novice, start: 'java' }),
    b = playNight({ seed: 5, style: players.novice, start: 'java' });
  assert.deepEqual(
    [a.over, a.hero.level, a.squashed, a.hero.x, a.tools.map((t) => [t.id, t.level, t.dealt])],
    [b.over, b.hero.level, b.squashed, b.hero.x, b.tools.map((t) => [t.id, t.level, t.dealt])]
  );
});

// A night with one skill in it, however far along, and nobody else around.
function night(skill, { level = topOf(skill), shipped = false, tool, seed = 4, time = 120 } = {}) {
  const game = createNight({ seed });
  game.begin(tool);
  const one = { id: skill, level, shipped, shippedAt: time, dealt: 0, squashed: 0, since: 0 };
  (tools[skill] ? game.tools : game.know).push(one);
  game.time = time;
  game.tune();
  game.hero.hp = game.hero.max = 1e9;
  game.hero.need = Infinity;
  quiet(game);
  return { game, one, hero: game.hero };
}
// Nothing walks in unless the test lets it in.
function quiet(game) {
  const { release } = game;
  game.bugs.length = 0;
  game.let = (kind, dx, dz, more = {}) => {
    const { hp, ...rest } = more;
    const bug = release(kind, { x: game.hero.x + dx, z: game.hero.z + dz }, { rise: 0, speed: 0, bite: 0, ...rest });
    if (hp) bug.hp = bug.max = hp;
    return bug;
  };
}
const around = (game, many, far, more) => Array.from({ length: many }, (_, i) => game.let('offbyone', Math.sin((i / many) * Math.PI * 2) * far, Math.cos((i / many) * Math.PI * 2) * far, more));

test('every tool hurts bugs at every level, and so does everything the 42 skills ship', () => {
  const cases = [
    ...Object.keys(tools).flatMap((id) => [1, 3, 5].map((level) => [id, level, false])),
    ...Object.keys(skills).map((id) => [id, topOf(id), true])
  ];
  for (const [id, level, shipped] of cases) {
    // What know-how ships works next to a tool, so give it one.
    const { game, one, hero } = night(id, { level, shipped, tool: tools[id] ? undefined : 'java' });
    if (!tools[id]) game.tools[0].level = 5;
    game.tune();
    let wait = 0;
    for (let i = 0; i < 60 * 14; i++) {
      // A ring of bugs, close enough for even the shortest tool.
      if ((wait -= 1) <= 0 && game.bugs.length < 16) {
        wait = 20;
        around(game, 3, 2.4 - (i % 3) * 0.4, { speed: 0.6 });
      }
      game.step({ x: Math.sin(i / 50), z: Math.cos(i / 50) });
      for (const list of [game.bugs, game.shots, game.drops, game.zones, game.fetchers, one.bits || []])
        for (const thing of list) assert.ok(Number.isFinite(thing.x + thing.z), `${id} ${level} ${shipped}`);
      game.events.length = 0;
    }
    assert.ok(Number.isFinite(hero.x + hero.z), id);
    assert.ok(one.dealt > 0, `${id} level ${level}${shipped ? ' shipped' : ''} never hit anything`);
  }
});

// A project on its own. Nothing else you have gets to help.
function alone(skill) {
  const made = night(skill, { shipped: true, tool: 'java', time: 300 });
  made.game.tools.length = 0;
  made.game.tune();
  const guests = new Set(),
    { let: welcome } = made.game;
  made.game.let = (...about) => {
    const bug = welcome(...about);
    guests.add(bug);
    return bug;
  };
  // Until something happens, or not at all. Whoever just walked in is turned away.
  made.until = (happened, seconds = 6) => {
    for (let i = 0; i < seconds * 60; i++) {
      made.game.step({});
      for (const bug of made.game.bugs) if (!guests.has(bug)) bug.gone = 99;
      const events = made.game.events.splice(0);
      if (happened(events)) return true;
    }
    return false;
  };
  return made;
}
const said = (type) => (events) => events.some((event) => event.type === type);

test('hedit selects three rows and deletes them together', () => {
  const { game, until } = alone('testing');
  const rows = [-1.25, 0, 1.25].flatMap((side) => [1.6, 3, 4.2].map((ahead) => game.let('offbyone', side, -ahead, { hp: 1e6 })));
  assert.ok(until(said('deleted')));
  for (const bug of rows) assert.ok(bug.hp < bug.max, `${bug.x} ${bug.z}`);
});

test('the council meets and the houses land where you can see them', () => {
  // An upright phone shows about five metres to either side.
  const far = alone('multimodel');
  far.game.let('offbyone', 6.3, 0, { hp: 1e6 });
  assert.equal(far.until(said('argue')), false);
  far.game.let('offbyone', 4.6, 0, { hp: 1e6 });
  assert.ok(far.until(said('argue')));
  const homes = alone('maps');
  homes.game.let('offbyone', 6.3, 0, { hp: 1e6 });
  assert.equal(homes.until(said('house')), false);
  homes.game.let('offbyone', 4.6, 0, { hp: 1e6 });
  const landed = [];
  homes.until((events) => {
    landed.push(...events.filter((event) => event.type === 'house'));
    return landed.length > 5;
  }, 20);
  assert.ok(landed.length > 5);
  for (const { x, z } of landed) assert.ok(Math.hypot(x - homes.hero.x, z - homes.hero.z) < 5.3, `${x} ${z}`);
});

test('the house you like stays for a while', () => {
  const { game, one, until } = alone('maps');
  const bug = game.let('offbyone', 3, 0, { hp: 1e6 });
  assert.ok(until(() => one.homes?.length));
  const [home] = one.homes,
    { hp } = bug;
  Object.assign(bug, { x: home.x + 0.3, z: home.z });
  until(() => false, 1.2);
  assert.ok(bug.hp < hp, 'it hurts whoever walks into it');
  assert.equal(one.homes.length, 1);
  bug.gone = 99;
  until(() => false, home.life);
  assert.ok(!one.homes.includes(home), 'and then it goes');
});

test('Balatro AI lays its hand on the table before it plays it', () => {
  const { game, one, until } = alone('rl');
  game.let('offbyone', 4, 0, { hp: 1e6 });
  const cards = () => game.shots.filter((shot) => shot.kind === 'card');
  assert.ok(until(() => one.hand));
  assert.equal(one.hand.cards.length, 5);
  assert.equal(cards().length, 0);
  assert.ok(until(() => cards().length === 5, 1));
});

test('all 42 projects can be out at the same time', () => {
  const { game, hero } = night('python', { shipped: true, time: 300 });
  for (const id in skills)
    if (id !== 'python') (tools[id] ? game.tools : game.know).push({ id, level: topOf(id), shipped: true, shippedAt: 300, dealt: 0, squashed: 0, since: 300 });
  game.tune();
  for (let i = 0; i < 60 * 25; i++) {
    game.step({ x: Math.sin(i / 70), z: Math.cos(i / 70) });
    game.events.length = 0;
    if (game.phase === 'choose') game.choose(0);
    for (const bug of game.bugs) assert.ok(Number.isFinite(bug.x + bug.z + bug.y + bug.hp), bug.kind);
  }
  assert.ok(Number.isFinite(hero.x + hero.z));
  for (const one of [...game.tools, ...game.know]) assert.ok(one.stats, one.id);
});

test('a skill that can’t get any better is always ready to ship, all by itself', () => {
  for (const id in skills) {
    const tool = tools[id] ? undefined : 'python',
      { game, one, hero } = night(id, { tool, time: 0 });
    hero.sparks = hero.need = 10;
    game.drop('spark', hero.x, hero.z, 50);
    for (let i = 0; i < 30 && game.phase === 'play'; i++) game.step({});
    assert.equal(game.phase, 'choose', id);
    assert.ok(game.offer[0].ship && game.offer[0].id === id, id);
    assert.equal(new Set(game.offer.map((card) => card.id)).size, game.offer.length);
    const before = { ...game.stats };
    game.choose(0);
    assert.equal(game.shipped[0].project, ships[id].project);
    assert.ok(one.shipped, id);
    // Nothing you had is taken away, and it doesn't ship twice.
    assert.deepEqual(game.stats, before, id);
    assert.ok(!game.deal(4).some((card) => card.id === id), id);
  }
});

test('two skills at the top ship another project, and keep what they had', () => {
  for (const [project, [a, b]] of Object.entries(crews)) {
    const first = tools[a] ? a : tools[b] ? b : 'java',
      game = createNight({ seed: 21 });
    game.begin(first);
    for (const id of [a, b])
      if (id !== first) (tools[id] ? game.tools : game.know).push({ id, level: 1, shipped: false, dealt: 0, squashed: 0, since: 0 });
    game.tune();
    const [one, two] = [a, b].map((id) => [...game.tools, ...game.know].find((x) => x.id === id));
    const together = () => game.deal(4).find((card) => card.team && card.project === project);
    assert.ok(!together(), project);
    one.level = topOf(a);
    assert.ok(!together(), `${project} needs both`);
    two.level = topOf(b);
    const card = together();
    assert.ok(card?.ship && card.team.includes(a) && card.team.includes(b), project);
    // Nobody gets offered the skill that would ship the same thing twice.
    const owner = projectOf[project].skill;
    for (let i = 0; i < 40; i++) assert.ok(!game.deal(4).some((c) => c.id === owner), owner);
    game.offer = [card];
    game.phase = 'choose';
    game.choose(0);
    assert.equal(game.teams.length, 1);
    assert.equal(game.shipped.at(-1).project, project);
    assert.deepEqual(game.shipped.at(-1).team, card.team);
    assert.ok(!one.shipped && !two.shipped && one.level === topOf(a), project);
    assert.ok(!together(), 'only once');
    // It goes to work at once, next to the other two.
    game.bugs.length = 0;
    game.hero.hp = game.hero.max = 1e9;
    game.hero.need = Infinity;
    for (let i = 0; i < 60 * 14; i++) {
      if (i % 20 === 0 && game.bugs.length < 16)
        for (let k = 0; k < 3; k++) {
          const turn = (k / 3) * Math.PI * 2 + i;
          game.release('offbyone', { x: game.hero.x + Math.sin(turn) * 2, z: game.hero.z + Math.cos(turn) * 2 }, { rise: 0, speed: 0.6 });
        }
      game.step({ x: Math.sin(i / 50), z: Math.cos(i / 50) });
      game.events.length = 0;
    }
    assert.ok(game.teams[0].dealt > 0, `${project} together never hit anything`);
  }
});

test('if you hold the skill that ships it, two others don’t ship it first', () => {
  const game = createNight({ seed: 8 });
  game.begin('typescript');
  game.tools[0].level = 5;
  game.know.push({ id: 'maps', level: 3, shipped: false }, { id: 'shipping', level: 1, shipped: false });
  game.tune();
  for (let i = 0; i < 20; i++) assert.ok(!game.deal(4).some((card) => card.team));
});

test('a card says whether it’s something new or something you have', () => {
  const game = createNight({ seed: 12 });
  game.begin('python');
  const seen = { fresh: 0, more: 0, ship: 0 };
  for (let i = 0; i < 400; i++) {
    for (const card of game.deal(4)) {
      const held = [...game.tools, ...game.know].find((one) => one.id === card.id);
      if (card.rest) continue;
      if (card.team) {
        seen.team = (seen.team || 0) + 1;
        assert.ok(card.ship && !card.fresh && card.team.every((id) => game.levelOf(id) === topOf(id)));
      } else if (card.ship) {
        seen.ship++;
        assert.ok(held && held.level === topOf(card.id) && !held.shipped);
      } else if (card.fresh) {
        seen.fresh++;
        assert.ok(!held && card.level === 1, card.id);
        // There has to be somewhere to put it.
        assert.ok(tools[card.id] ? game.tools.length < game.stats.slots : game.know.length < knowSlots, card.id);
      } else {
        seen.more++;
        assert.ok(held && card.level === held.level + 1 && card.level <= topOf(card.id), card.id);
      }
    }
    if (i % 12 === 0) {
      game.offer = game.deal();
      game.phase = 'choose';
      game.choose(i % game.offer.length);
    }
  }
  assert.ok(seen.fresh > 50 && seen.more > 50 && seen.ship > 5, JSON.stringify(seen));
  assert.equal(game.tools.length, game.stats.slots);
});

test('there is always a way to get better at something you already have', () => {
  for (let seed = 1; seed < 12; seed++) {
    const game = createNight({ seed });
    game.begin('sql');
    for (let i = 0; i < 26; i++) {
      const offer = game.deal(3),
        open = [...game.tools, ...game.know].some((one) => one.level < topOf(one.id));
      if (open && !offer.every((card) => card.ship)) assert.ok(offer.some((card) => !card.fresh && !card.rest), `seed ${seed}, pick ${i}`);
      game.offer = offer;
      game.phase = 'choose';
      game.choose(i % offer.length);
    }
  }
});

test('know-how adds up, level by level', () => {
  const at = (id, level) => night(id, { level, tool: 'python' }).game.stats;
  assert.equal(at('shipping', 1).slots, toolSlots + 1);
  assert.equal(at('shipping', 3).slots, toolSlots + 2);
  assert.equal(at('multimodel', 1).options, 4);
  assert.ok(at('swift', 3).move > at('swift', 2).move);
  // Two spare lives, and from the second level you come back with a full flame.
  const game = createNight({ seed: 3 });
  game.begin('python');
  for (const [lives, card] of [[1, 1], [1, 2], [2, 3]]) {
    game.offer = [{ id: 'simulation', level: card }];
    game.phase = 'choose';
    game.choose(0);
    assert.equal(game.hero.lives, lives);
  }
  game.hero.safe = 0;
  game.bite(null, 500);
  assert.equal(game.hero.lives, 1);
  assert.equal(game.hero.hp, game.hero.max);
});

test('every bug can be met, squashed and survived', () => {
  for (const kind in bugs) {
    const night = createNight({ seed: 2 });
    night.begin('c');
    night.hero.hp = night.hero.max = 1e9;
    night.hero.need = Infinity;
    const bug = night.release(kind, { x: -8, z: 9.6 }, { center: { x: -10, z: 9 }, turn: 0, spin: 1 });
    for (let i = 0; i < 60 * 8; i++) night.step({ x: Math.sin(i / 90), z: Math.cos(i / 90) });
    assert.ok(Number.isFinite(bug.x + bug.z + bug.r), kind);
    for (let i = 0; i < 400 && !bug.dead; i++) {
      bug.gone = 0;
      night.hurt(bug, 1e5);
    }
    assert.ok(bug.dead, kind);
  }
  for (const shift of shifts) for (const kind of [...Object.keys(shift.mix), shift.boss, shift.swarm].filter(Boolean)) assert.ok(bugs[kind], kind);
  assert.equal(shifts.length, HOURS);
});

test('poker hands are worth what they should be', () => {
  const hand = (text) => text.split(' ').map((card) => ({ rank: '23456789TJQKA'.indexOf(card[0]), suit: 'shdc'.indexOf(card[1]) }));
  const expected = ['2s 5h 9d Jc Ks', '2s 2h 9d Jc Ks', '2s 2h 9d 9c Ks', '2s 2h 2d 9c Ks', '4s 5h 6d 7c 8s', '2s 5s 9s Js Ks', '2s 2h 2d 9c 9s', '2s 2h 2d 2c 9s', '4s 5s 6s 7s 8s'];
  expected.forEach((cards, worth) => assert.equal(judge(hand(cards)), worth, cards));
  assert.equal(judge(hand('As 2h 3d 4c 5s')), 4);
  assert.equal(judge(hand('Ts Jh Qd Kc As')), 4);
});

test('bugs get tougher through the night, and with every release', () => {
  const night = createNight({ seed: 4 }),
    hp = () => night.release('leak', { x: night.hero.x + 5, z: night.hero.z }).max;
  night.begin('python');
  const fresh = hp();
  night.time = 200;
  const later = hp();
  assert.ok(later > fresh * 1.5);
  night.shipped.push({ project: 'helpqueue', team: null, skill: 'python', at: 190 });
  const once = hp();
  assert.ok(once > later && once < later * 1.15, `${later} to ${once}`);
  // Bosses are as big as they are.
  const boss = () => night.release('legacy', { x: night.hero.x + 9, z: night.hero.z }).max;
  assert.equal(boss(), bugs.legacy.hp);
});

test('there is time to enjoy a new thing before the next one comes', () => {
  // Twelve average players, up to midnight. The first level still comes quickly.
  const firsts = [],
    levels = Array.from({ length: 12 }, (_, i) => {
      let first = Infinity;
      const { hero } = playNight({
        seed: i * 17 + 5,
        start: ['python', 'javascript', 'c', 'speech'][i % 4],
        until: 150,
        watch(night) {
          if (night.hero.level > 1) first = Math.min(first, night.time);
        }
      });
      firsts.push(first);
      return hero.level;
    }),
    mean = levels.reduce((a, b) => a + b, 0) / levels.length,
    soon = firsts.sort((a, b) => a - b)[6];
  assert.ok(soon < 60, `half of them wait ${soon.toFixed(0)} seconds for their first card`);
  assert.ok(mean > 6.5 && mean < 8.4, `level ${mean.toFixed(1)} by midnight`);
});

test('the clock runs from nine to six', () => {
  assert.equal(clockAt(0), '9:00 PM');
  assert.equal(clockAt(150), '12:00 AM');
  assert.equal(clockAt(300), '3:00 AM');
  assert.equal(clockAt(1000), '6:00 AM');
});

test('a whole night can be played to the end', () => {
  const night = playNight({ seed: 3, style: players.good, start: 'javascript' });
  assert.equal(night.phase, 'over');
  assert.ok(night.over.time > 120, 'a good player should see midnight');
  assert.ok(night.squashed > 200);
  assert.ok(typeof player === 'function' && typeof pickCard === 'function');
});
