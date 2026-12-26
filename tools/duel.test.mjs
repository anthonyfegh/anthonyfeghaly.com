// Two phones, one match. Each of them works the match out by itself, so what matters is
// that they always come to the same thing, whatever happens to the line between them.
// Run with: node --test tools/duel.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decide, levels, pickThree } from '../assets/palace/meridian/bot.js';
import { createDuel, edition, mirror, tidy } from '../assets/palace/meridian/duel.js';
import { act, clone, legal, mover, newMatch, place, whereTo } from '../assets/palace/meridian/rules.js';
import { joinRoom, openRoom, createWire } from '../assets/palace/meridian/wire.js';
import { invitation, rooms, uninvited } from '../assets/palace/meridian/where.js';
import { questions, waits } from '../assets/palace/meridian/words.js';
import { serve } from './rooms/server.mjs';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
// Chance, but the same every time.
const dice = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 2 ** 32;

// What a match looks like from one of its sides, in a way that's the same for both.
function seen(S, p) {
  const key = (k) => (typeof k === 'number' && k >= 100 && k < 106 && p ? (k < 103 ? k + 3 : k - 3) : k),
    of = (q) => (q === 2 || q == null ? q : p ? 1 - q : q);
  return {
    ...{ r: S.r, step: S.step, turn: S.turn, why: S.why, deck: S.deck, bin: S.bin, shuffles: S.shuffles, late: S.late, happened: S.happened, loose: S.loose, bag: S.bag },
    ...{ first: of(S.first), now: of(S.now), win: of(S.win) },
    side: [S.side[p], S.side[1 - p]],
    offers: [S.offers[p], S.offers[1 - p]],
    picks: [S.picks[p], S.picks[1 - p]],
    ask: S.ask && {
      who: of(S.ask.who),
      why: S.ask.why,
      may: S.ask.may,
      list: S.ask.list.map((x) => (S.ask.why === 'advance' ? (p ? (x + 3) % 6 : x) : ['mimic', 'lastWords', 'atOnce'].includes(S.ask.why) ? x : key(x))).sort()
    }
  };
}
function agree(S, T, about) {
  const [a, b] = [seen(S, 0), seen(T, 1)];
  if (JSON.stringify(a) !== JSON.stringify(b)) assert.deepEqual(a, b, about);
}

// Something that could be done now, moving cards around included. Whoever isn't so keen ends
// the turn sooner, and keeps more cards.
function anything(S, next, keen = 0.93) {
  if (!S.ask && next() < 0.15) {
    const { lanes } = S.side[S.now],
      mine = lanes.flatMap((lane, c) => [100 + S.now * 3 + c, ...lane.s.filter(Boolean).map((who) => who.k)]).filter((k) => place(S, k) >= 0),
      k = mine[Math.floor(next() * mine.length)],
      to = whereTo(S, k);
    if (to.length) return { do: 'move', steps: [{ k, at: to[Math.floor(next() * to.length)] }] };
  }
  const list = legal(S);
  const busy = list.filter((m) => m.do !== 'end');
  return busy.length && next() < keen ? busy[Math.floor(next() * busy.length)] : list[Math.floor(next() * list.length)];
}

test('A match seen from the other side is the same match, move for move', () => {
  const asked = new Set();
  for (let seed = 1; seed <= 260; seed++) {
    const next = dice(seed),
      S = newMatch({ seed, first: seed % 2, log: false }),
      T = newMatch({ seed, first: 1 - (seed % 2), offers: [S.offers[1], S.offers[0]], log: false });
    agree(S, T, 'dealt differently');
    for (const p of seed % 3 ? [0, 1] : [1, 0]) {
      const move = { do: 'pick', p, list: S.offers[p].slice(p, p + 3) };
      assert.ok(act(T, mirror(move)));
      assert.ok(act(S, move));
    }
    for (let n = 0; n < 500 && S.step !== 'over'; n++) {
      agree(S, T, `seed ${seed}, move ${n}`);
      if (S.ask) asked.add(S.ask.why);
      const move = anything(S, next, S.ask || seed % 4 ? 0.93 : 0.55),
        theirs = mirror(move, S.ask);
      assert.deepEqual(mirror(theirs, T.ask), move, 'there and back again');
      assert.ok(act(S, move), JSON.stringify(move));
      assert.ok(act(T, theirs), `seed ${seed}, move ${n}: ${JSON.stringify([move, theirs])}`);
    }
    agree(S, T, `seed ${seed}, at the end`);
  }
  // Every question that has to be turned around has come up.
  for (const why of 'damage theirPick back jab destroy spare lose fold parade thirdStop laneDamage laneDestroy heal revive rebuild shed cycle feed keep dropIn slot atOnce mimic lastWords advance pushBack either anomaly lab reveal recall keepOne'.split(' ')) assert.ok(asked.has(why), `${why} never came up`);
});

test('Only what looks like a move is one', () => {
  for (const m of [
    null, 7, 'end', [], {}, { do: 'constructor' }, { do: '__proto__' }, { do: 'pick', list: 'abc' }, { do: 'pick', list: [1, 2, 3] }, { do: 'pick', list: ['a', 'b'] },
    { do: 'play', u: 3 }, { do: 'play', u: '3', at: 1 }, { do: 'play', u: 3, at: 1.5 }, { do: 'use', k: 101, n: '__proto__' }, { do: 'use', k: 101 },
    { do: 'move' }, { do: 'move', steps: [] }, { do: 'move', steps: [null] }, { do: 'move', steps: Array(40).fill({ k: 1, at: 1 }) }, { do: 'choose' }, { do: 'choose', pick: {} }, { do: 'toss', u: null }
  ])
    assert.equal(tidy(m), null, JSON.stringify(m));
  for (const m of [
    { do: 'pick', list: ['a', 'b', 'c'] }, { do: 'play', u: 3, at: 1 }, { do: 'event', u: 60 }, { do: 'toss', u: 'lantern' }, { do: 'draw' }, { do: 'end' }, { do: 'lantern' },
    { do: 'use', k: 101, n: 0 }, { do: 'move', steps: [{ k: 1, at: 1 }] }, { do: 'choose', pick: null }, { do: 'choose', pick: 'cards' }, { do: 'choose', pick: 7 }, { do: 'undo' }, { do: 'again' }
  ])
    assert.deepEqual(tidy({ ...m, more: 1 }), m);
});

// Two duels with nothing between them but a list, to look at what one of them does.
function couple(seed) {
  const list = [],
    rooms = [0, 1].map((seat) => ({ code: 'GATE', key: 'k', seat, seed, list, wait: [] })),
    duels = rooms.map((room) => createDuel({ room }));
  // What one of them says arrives at both.
  const say = (seat, m) => {
    const said = duels[seat].say(m);
    if (!said) return null;
    list.push([seat, said]);
    duels[1 - seat].hear([[seat, said]]);
    return said;
  };
  return { list, rooms, duels, say };
}
const same = ([a, b], about) => agree(a.S, b.S, about);

test('Both of them begin with the other’s seven projects on the other side', () => {
  for (const seed of [1, 2, 3, 12345]) {
    const { duels, say } = couple(seed),
      [host, guest] = duels;
    same(duels);
    assert.equal(host.S.step, 'draft');
    assert.deepEqual(host.S.offers[0], guest.S.offers[1]);
    // You don't see what they've chosen before you have.
    say(1, { do: 'pick', list: guest.S.offers[0].slice(0, 3) });
    assert.deepEqual([host.S.step, guest.S.step], ['draft', 'draft']);
    say(0, { do: 'pick', list: host.S.offers[0].slice(0, 3) });
    same(duels);
    assert.equal(host.S.step, 'play');
    // The cards that were dealt then are still there to be shown.
    for (const { S } of duels) assert.ok(S.log.some((e) => e.t === 'draw') && S.log.some((e) => e.t === 'turn'));
  }
});

// One match between two bots, over whatever `say` does.
function begin({ duels, say }) {
  for (const p of [0, 1]) say(p, { do: 'pick', list: pickThree(duels[p].S, 0, 1, 5) });
}
function some(duels, say, next, moves) {
  for (let n = 0; n < moves && duels[0].S.step === 'play'; n++) {
    const p = mover(duels[0].S);
    say(p, duels[p].back && next() < 0.08 ? { do: 'undo' } : anything(duels[p].S, next));
  }
}

test('What the other one does comes out one after the other, as it looks from here', () => {
  const game = couple(77),
    { duels, say } = game,
    next = dice(9);
  begin(game);
  // The table each of them is looking at.
  const tables = duels.map((d) => clone(d.S));
  for (let n = 0; n < 160 && duels[0].S.step === 'play'; n++) {
    const p = mover(duels[0].S),
      move = anything(duels[p].S, next);
    act(tables[p], move);
    say(p, move);
    const did = duels[1 - p].next();
    assert.ok(act(tables[1 - p], did.move));
    assert.equal(duels[1 - p].next(), null);
    agree(tables[0], tables[1]);
    same(duels);
  }
  assert.ok(duels[0].S.turn > 4);
});

test('Taking a move back takes it back on both phones', () => {
  const game = couple(5),
    { duels, say } = game;
  begin(game);
  const p = mover(duels[0].S),
    [mine, theirs] = [duels[p], duels[1 - p]],
    k = 100,
    before = clone(mine.S);
  // Nothing has happened yet, so there's nothing to take back.
  assert.equal(mine.say({ do: 'undo' }), null);
  const [at] = whereTo(mine.S, k);
  say(p, { do: 'move', steps: [{ k, at }] });
  theirs.next();
  assert.notDeepEqual(seen(mine.S, 0), seen(before, 0));
  // The other one can't take it back for them.
  assert.equal(theirs.say({ do: 'undo' }), null);
  say(p, { do: 'undo' });
  const did = theirs.next();
  assert.equal(did.back, true);
  agree(before, did.S);
  same(duels);
  // Once a card has been drawn, what came before stays the way it is.
  say(p, { do: 'move', steps: [{ k, at }] });
  say(p, { do: 'end' });
  assert.equal(mine.say({ do: 'undo' }), null);
  same(duels);
});

test('Nobody can move for the other one, and nonsense changes nothing', () => {
  const game = couple(11),
    { duels, list } = game;
  begin(game);
  const p = mover(duels[0].S),
    before = duels.map((d) => JSON.stringify(d.S));
  for (const m of [{ do: 'end' }, { do: 'draw' }, { do: 'pick', list: ['oli', 'co', 'femme'] }, { do: 'again' }, { do: 'undo' }, { do: 'nothing' }, null, 'x']) {
    assert.equal(duels[1 - p].say(m), null);
    duels[p].hear([[1 - p, m]]);
    list.push([1 - p, m]);
  }
  assert.equal(duels[p].next(), null);
  assert.deepEqual(duels.map((d) => JSON.stringify(d.S)), before);
});

test('A phone that comes back later reads the list and stands where it did', () => {
  const game = couple(31),
    { duels, say, rooms } = game,
    next = dice(3);
  begin(game);
  for (let i = 0; i < 12 && duels[0].S.step === 'play'; i++) {
    some(duels, say, next, 9);
    agree(createDuel({ room: rooms[0] }).S, duels[1].S);
    agree(duels[0].S, createDuel({ room: rooms[1] }).S);
  }
  assert.ok(game.list.some(([, m]) => m.do === 'undo'));
});

test('When both want to play again, there’s a new match, and the other one begins', () => {
  const game = couple(21),
    { duels, say, rooms } = game,
    next = dice(8);
  begin(game);
  const { first, offers } = duels[0].S;
  some(duels, say, next, 5000);
  assert.equal(duels[0].S.step, 'over');
  say(1, { do: 'again' });
  assert.deepEqual([duels[0].again, duels[1].again], [[false, true], [true, false]]);
  assert.equal(duels[0].S.step, 'over');
  // Once is enough.
  assert.equal(duels[1].say({ do: 'again' }), null);
  say(0, { do: 'again' });
  assert.equal(duels[0].S.step, 'draft');
  assert.deepEqual([duels[0].n, duels[1].n], [1, 1]);
  assert.equal(duels[0].S.first, 1 - first);
  assert.notDeepEqual(duels[0].S.offers, offers);
  same(duels);
  begin(game);
  some(duels, say, next, 60);
  same(duels);
  agree(createDuel({ room: rooms[0] }).S, duels[1].S);
});

test('Two phones with different rules notice it', () => {
  const game = couple(41),
    { duels } = game;
  begin(game);
  const p = mover(duels[0].S);
  let apart = 0;
  duels[1 - p].onapart = () => apart++;
  const said = duels[p].say({ do: 'draw' }) || duels[p].say({ do: 'end' });
  duels[1 - p].hear([[p, { ...said, sum: 'other' }]]);
  duels[1 - p].next();
  assert.equal(apart, 1);
});

// --- Over a real line -------------------------------------------------------------------

// Two bots at a table each, with `rough` standing between them and the rooms.
async function evening({ seed, rough = (go) => go(), matches = 1, moves = 5000, during }) {
  let place = await serve({ hold: 500, grace: 200, free: 100, keep: 5000 });
  const { url } = place,
    port = +new URL(url).port,
    next = dice(seed),
    line = (...args) => rough(() => fetch(...args), next),
    quick = { fetch: line, hold: 500, pause: 15 },
    made = await openRoom(url, { edition }, quick),
    found = await joinRoom(url, ` ${made.code.toLowerCase()}`, quick);
  assert.deepEqual(found.about, { edition });
  const people = [made, found].map((room) => {
    const one = { room, kept: null, jumps: 0, apart: 0 };
    one.duel = createDuel({ room });
    one.wire = createWire({ url, room, ...quick, keep: (r) => (one.kept = JSON.stringify(r)), heard: (list) => one.duel.hear(list) });
    one.duel.onsay = (m) => one.wire.say(m);
    one.duel.onjump = () => one.jumps++;
    one.duel.onapart = () => one.apart++;
    return one;
  });
  people.forEach((one) => one.wire.start());
  // Each of them only knows what's on their own phone.
  let left = moves;
  const sit = async (one, me) => {
    const mine = dice(seed * 7 + me);
    for (let round = 0; round < matches; round++) {
      one.duel.say({ do: 'pick', list: pickThree(one.duel.S, 0, 1, seed) });
      while (one.duel.S.step === 'draft') await wait(3);
      while (one.duel.S.step === 'play' && left-- > 0) {
        while (left > 0 && one.duel.S.step === 'play' && mover(one.duel.S) !== 0) {
          one.duel.next();
          await wait(1);
        }
        if (left <= 0 || one.duel.S.step !== 'play') break;
        if (!one.duel.say(anything(one.duel.S, mine))) throw new Error('a move that can’t be made');
        if (left % 16 === 0) await wait(1);
      }
      if (round < matches - 1) {
        const { n } = one.duel;
        one.duel.say({ do: 'again' });
        while (one.duel.n === n) await wait(3);
      }
    }
  };
  let done = false;
  const all = Promise.all(people.map(sit)).finally(() => (done = true));
  if (during)
    await during({
      people,
      over: () => done,
      // The rooms are started again, and have forgotten everything.
      async restart() {
        await place.close();
        await wait(60);
        place = await serve({ port, hold: 500, grace: 200, free: 100, keep: 5000 });
      }
    });
  await all;
  for (let n = 0; n < 400 && (people.some(({ room }) => room.wait.length) || people[0].room.list.length !== people[1].room.list.length); n++) await wait(10);
  people.forEach((one) => one.wire.stop());
  await place.close();
  return { people, list: people[0].room.list };
}
function together({ people: [a, b] }) {
  assert.deepEqual(a.room.list, b.room.list);
  agree(a.duel.S, b.duel.S);
  assert.deepEqual([a.jumps, b.jumps, a.apart, b.apart], [0, 0, 0, 0]);
  // What each of them has kept is enough to go on from.
  agree(createDuel({ room: JSON.parse(a.kept) }).S, createDuel({ room: JSON.parse(b.kept) }).S);
}

test('Two people play three matches in a row, each on a phone of their own', async () => {
  const night = await evening({ seed: 4, matches: 3 });
  together(night);
  assert.equal(night.people[0].duel.n, 2);
  assert.equal(night.people[0].duel.S.step, 'over');
});

test('A bad line loses questions and answers, and the match goes on', async () => {
  let lost = 0;
  const night = await evening({
    seed: 6,
    async rough(go, next) {
      const luck = next();
      // It never gets there.
      if (luck < 0.12) throw (lost++, new TypeError('Failed to fetch'));
      const answer = await go();
      // It gets there, but nobody hears about it.
      if (luck < 0.24) throw (lost++, new TypeError('Failed to fetch'));
      if (luck < 0.28) return lost++, new Response('<h1>502 Bad Gateway</h1>', { status: 502 });
      return answer;
    }
  });
  together(night);
  assert.ok(lost > 20, `only ${lost} got lost`);
});

test('The rooms can be started again in the middle of a match', async () => {
  const night = await evening({
    seed: 9,
    moves: 150,
    async during({ over, restart }) {
      for (let i = 0; i < 3 && !over(); i++) {
        await wait(150);
        await restart();
      }
    }
  });
  together(night);
});

test('It tells you whether the other one is there, and when they leave', async () => {
  const place = await serve({ hold: 300, grace: 60, free: 50, keep: 50 }),
    quick = { hold: 300, pause: 15 },
    made = await openRoom(place.url, {}, quick),
    log = [],
    host = createWire({ url: place.url, room: made, ...quick, changed: (now) => log.push([now.here, now.left]) }),
    until = async (what) => {
      for (let n = 0; n < 300; n++) {
        if (what()) return;
        await wait(10);
      }
      assert.fail(`${what} never happened: ${JSON.stringify(log)}`);
    };
  host.start();
  await wait(60);
  assert.equal(host.here, false);
  const guest = createWire({ url: place.url, room: await joinRoom(place.url, made.code, quick), ...quick });
  guest.start();
  await until(() => host.here && guest.here);
  guest.stop();
  await until(() => !host.here && !host.left);
  guest.start();
  await until(() => host.here);
  guest.leave();
  await until(() => !host.here && host.left);
  host.stop();
  await place.close();
});

test('It says so when the line is gone, and when it’s back', async () => {
  let down = false;
  const place = await serve({ hold: 200 }),
    quick = { hold: 200, pause: 10, fetch: (...args) => (down ? Promise.reject(new TypeError('Failed to fetch')) : fetch(...args)) },
    room = await openRoom(place.url, {}, quick),
    wire = createWire({ url: place.url, room, ...quick });
  wire.start();
  await wait(80);
  assert.equal(wire.lost, false);
  down = true;
  await wait(320);
  assert.equal(wire.lost, true);
  wire.say({ do: 'later' });
  down = false;
  wire.nudge();
  await wait(120);
  assert.equal(wire.lost, false);
  assert.deepEqual(room.list, [[0, { do: 'later' }]]);
  wire.stop();
  await place.close();
});

test('The same seat in a second window makes the first one stop', async () => {
  const place = await serve({ hold: 300 }),
    quick = { hold: 300, pause: 15 },
    room = await openRoom(place.url, {}, quick),
    told = [],
    wire = () => createWire({ url: place.url, room: structuredClone(room), ...quick, trouble: (what) => told.push(what) }),
    [first, second] = [wire(), wire()];
  first.start();
  await wait(60);
  second.start();
  await wait(80);
  assert.deepEqual(told, ['elsewhere']);
  first.start();
  await wait(80);
  assert.deepEqual(told, ['elsewhere', 'elsewhere']);
  first.stop();
  await place.close();
});

// Somebody who always gives the same answers, or none at all, to see what the line makes of them.
const silence = ({ signal }) => new Promise((_, fail) => signal.addEventListener('abort', () => fail(new Error('late'))));
function parrot(answers) {
  const asked = [];
  return {
    asked,
    fetch: async (to, how) => {
      const path = new URL(to).pathname;
      asked.push(path);
      if (!answers[path]) return silence(how);
      const [status, body] = answers[path];
      return new Response(JSON.stringify(body), { status });
    }
  };
}
const room = (list = []) => ({ code: 'GATE', key: 'k', seat: 0, seed: 1, about: {}, list, wait: [] });

test('It never asks without a pause, even when a lost room can’t be opened again', async () => {
  const { asked, fetch } = parrot({ '/hear': [404, { no: 'room' }], '/open': [429, { no: 'busy' }] }),
    wire = createWire({ url: 'http://x', room: room(), pause: 20, fetch });
  wire.start();
  await wait(300);
  wire.stop();
  assert.ok(asked.length > 3 && asked.length < 16, `${asked.length} questions`);
  assert.equal(wire.lost, true);
});

test('Somebody else has the code by now, or the room can’t take any more', async () => {
  for (const [answers, why] of [
    [{ '/hear': [404, { no: 'room' }], '/open': [409, { no: 'taken' }] }, 'gone'],
    [{ '/add': [413, { no: 'full' }] }, 'full']
  ]) {
    const told = [],
      { fetch } = parrot(answers),
      wire = createWire({ url: 'http://x', room: room(), pause: 5, fetch, trouble: (what) => told.push(what) });
    wire.start();
    wire.say({ do: 'a' });
    await wait(60);
    assert.deepEqual(told, [why]);
  }
});

test('A question nobody answers is asked again', async () => {
  let n = 0;
  const made = await openRoom('http://x', {}, {
    pause: 5,
    limit: 40,
    fetch: (to, how) => (n++ ? Promise.resolve(new Response('{"code":"GATE","key":"k","seat":0,"seed":1}')) : silence(how))
  });
  assert.equal(made.code, 'GATE');
});

test('Opening and joining say what went wrong', async () => {
  const place = await serve({}),
    quick = { pause: 5, patience: 60 },
    why = (promise) => promise.then(() => 'fine', (error) => error.no);
  assert.equal(await why(joinRoom(place.url, 'FLAG', quick)), 'room');
  const room = await openRoom(place.url, {}, quick);
  assert.equal(await why(joinRoom(place.url, room.code, quick)), 'fine');
  assert.equal(await why(joinRoom(place.url, room.code, quick)), 'seat');
  await place.close();
  assert.equal(await why(openRoom(place.url, {}, quick)), 'line');
  assert.equal(await why(joinRoom(place.url, room.code, quick)), 'line');
});

test('While the other one has to choose, the table says what it’s about', () => {
  assert.deepEqual(waits({ why: 'damage', list: [3] }, 'Night'), ['{damage} Night is choosing', 'Night is choosing what to damage.']);
  assert.deepEqual(waits({ why: 'pushBack', list: ['yes'] }, 'Night'), ['{event:+1} Night is choosing', 'Night is looking up at the sky.']);
  assert.deepEqual(waits({ why: 'keep', list: [3, 4] }, 'Day'), ['Day is choosing', 'Day is choosing a card to keep.']);
  assert.deepEqual(waits(null, 'Night'), ['Night’s turn', 'Night’s turn.']);
  for (const why of Object.keys(questions)) {
    const [shown, said] = waits({ why, list: [3, 'cards'] }, 'Night');
    assert.match(shown, /^(\{[^}]+\} )?Night is choosing$/);
    assert.match(said, /^Night (is|has) [^{}]+\.$/);
  }
});

test('What the other one has done, and you haven’t seen yet, can be counted', () => {
  const game = couple(77),
    { duels, say } = game;
  begin(game);
  const p = mover(duels[0].S),
    other = duels[1 - p];
  assert.equal(other.waiting, 0);
  say(p, { do: 'move', steps: [{ k: 100, at: whereTo(duels[p].S, 100)[0] }] });
  say(p, { do: 'end' });
  assert.equal(other.waiting, 2);
  other.next();
  assert.equal(other.waiting, 1);
});

test('Good players come to an end over the line as well', () => {
  const game = couple(100),
    { duels, say } = game;
  begin(game);
  for (let n = 0; n < 900 && duels[0].S.step === 'play'; n++) {
    const p = mover(duels[0].S);
    say(p, decide(duels[p].S, 0, { ...levels[0] }, n));
  }
  assert.equal(duels[0].S.step, 'over');
  same(duels);
});

test('Out there the rooms have one address, and at home they’re on the same computer as the page', () => {
  const at = (href) => new URL(href);
  assert.equal(rooms(at('http://localhost:8000/meridian/')), 'http://localhost:8790');
  assert.equal(rooms(at('http://localhost:8000/meridian/?GATE&rooms=9001')), 'http://localhost:9001');
  assert.equal(rooms(at('http://192.168.1.20:8000/meridian/')), 'http://192.168.1.20:8790');
  // Nobody can be sent somewhere else by a link.
  assert.equal(rooms(at('https://anthonyfeghaly.com/meridian/?GATE&rooms=9001'), 'https://rooms.example'), 'https://rooms.example');
  assert.equal(rooms(at('https://anthonyfeghaly.com/'), ''), '');
  assert.equal(rooms(at('file:///Users/x/index.html'), 'https://rooms.example'), '');

  assert.equal(invitation('GATE', at('https://anthonyfeghaly.com/?play=meridian')), 'https://anthonyfeghaly.com/meridian/?GATE');
  assert.equal(invitation('GATE', at('http://localhost:8000/meridian/?rooms=9001')), 'http://localhost:8000/meridian/?GATE&rooms=9001');
});

test('The page has one address, and it only leads to the table where you’re sitting', () => {
  const after = (href, code) => {
    const past = { state: { play: 'meridian' }, to: null, replaceState: (state, _, to) => (past.to = [state, to]) };
    uninvited(code, new URL(href), past);
    return past.to && past.to[1];
  };
  // You came by a link that’s too old, and then somebody told you the right code.
  assert.equal(after('https://anthonyfeghaly.com/meridian/?GATE', 'NOTE'), '/meridian/');
  assert.equal(after('http://localhost:8000/meridian/?gate&rooms=9001', 'NOTE'), '/meridian/?rooms=9001');
  // You’ve got up.
  assert.equal(after('https://anthonyfeghaly.com/meridian/?GATE'), '/meridian/');
  // Nothing to do.
  assert.equal(after('https://anthonyfeghaly.com/meridian/?gate', 'GATE'), null);
  assert.equal(after('https://anthonyfeghaly.com/?play=meridian', 'GATE'), null);
  assert.equal(after('https://anthonyfeghaly.com/?play=meridian'), null);
});

test('A table that’s laid later doesn’t show again what has already happened', () => {
  const game = couple(77),
    { duels, say } = game;
  begin(game);
  const p = mover(duels[0].S),
    other = duels[1 - p];
  // Right after the projects have been chosen, there's the opening to look at.
  assert.ok(other.table().log.length > 0);
  say(p, { do: 'move', steps: [{ k: 100, at: whereTo(duels[p].S, 100)[0] }] });
  assert.equal(other.waiting, 1);
  const table = other.table();
  agree(p ? table : duels[0].S, p ? duels[1].S : table);
  assert.deepEqual([other.waiting, other.next(), table.log], [0, null, []]);
});

test('Nobody is away before the rooms have said so', async (t) => {
  const place = await serve({ hold: 300, grace: 60 }),
    quick = { hold: 300, pause: 15 },
    made = await openRoom(place.url, {}, quick),
    told = [],
    guest = createWire({ url: place.url, room: await joinRoom(place.url, made.code, quick), ...quick, changed: () => told.push(guest.away) }),
    host = createWire({ url: place.url, room: made, ...quick });
  t.after(() => (host.stop(), guest.stop(), place.close()));
  assert.equal(guest.away, false);
  guest.start();
  assert.equal(guest.away, false);
  for (let n = 0; n < 100 && !told.length; n++) await wait(10);
  assert.deepEqual([told, guest.away], [[true], true]);
  host.start();
  for (let n = 0; n < 100 && guest.away; n++) await wait(10);
  assert.equal(guest.away, false);
});

test('After a hiccup you’re back as soon as the line is, and not when there’s news', async (t) => {
  const place = await serve({ hold: 5000 }),
    made = await openRoom(place.url, {}),
    lost = [];
  let broken = false;
  const wire = createWire({
    url: place.url,
    room: made,
    hold: 5000,
    pause: 15,
    fetch: (...args) => (broken ? Promise.reject(new TypeError('no line')) : fetch(...args)),
    changed: (now) => lost.push(now.lost)
  });
  t.after(() => (wire.stop(), place.close()));
  wire.start();
  await wait(80);
  broken = true;
  // The question that was open breaks off as well.
  wire.nudge();
  await wait(80);
  assert.equal(wire.lost, true);
  broken = false;
  await wait(400);
  assert.equal(wire.lost, false);

  // And the same if it broke off all by itself.
  const slow = createWire({ url: place.url, room: made, hold: -5900, pause: 15 }),
    since = Date.now();
  t.after(() => slow.stop());
  slow.start();
  while (!slow.lost && Date.now() - since < 1500) await wait(5);
  assert.equal(slow.lost, true);
  await wait(60);
  assert.equal(slow.lost, false);
});

test('Once a move has got through again, nobody waits on a line that’s dead', async (t) => {
  const place = await serve({ hold: 6000, grace: 40 }),
    made = await openRoom(place.url, {}),
    other = createWire({ url: place.url, room: await joinRoom(place.url, made.code), hold: 6000 }),
    got = [];
  let dead = false;
  const wire = createWire({
    url: place.url,
    room: made,
    hold: 6000,
    pause: 15,
    heard: (list) => got.push(...list),
    // A question that's open when the line dies gets no answer any more, not even that it's dead.
    fetch: (to, how) =>
      new Promise((done, fail) => {
        const hears = to.endsWith('/hear');
        if (dead && !hears) return fail(new TypeError('no line'));
        how.signal?.addEventListener('abort', () => fail(new Error('aborted')));
        fetch(to, how).then((said) => hears && dead || done(said), fail);
      })
  });
  t.after(() => (wire.stop(), other.stop(), place.close()));
  wire.start();
  other.start();
  await wait(120);
  dead = true;
  other.say({ do: 'draw' });
  wire.say({ do: 'end' });
  await wait(120);
  assert.equal(got.length, 0);
  dead = false;
  await wait(400);
  assert.deepEqual(got, [[1, { do: 'draw' }]]);
  assert.equal(other.here, true);
});
