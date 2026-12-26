// The rooms two people meet in when each of them has a phone of their own, over a real
// connection on this computer. Run with: node --test tools/rooms.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { letters as name } from '../assets/palace/meridian/cards.js';
import { letters, serve } from './rooms/server.mjs';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// A place with rooms for one test, where nobody has to wait for long.
async function open(options, run) {
  const { url, close, rooms } = await serve({ port: 0, hold: 400, grace: 80, free: 150, keep: 150, ...options }),
    call = async (path, body, how = {}) => {
      const res = await fetch(url + path, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), ...how });
      return { status: res.status, ...(await res.json()) };
    };
  try {
    await run({ url, call, rooms });
  } finally {
    await close();
  }
}
// Two people in one room.
async function pair(call) {
  const { code, key, seed } = await call('/open', {}),
    guest = await call('/join', { code });
  assert.equal(guest.key, key);
  assert.equal(guest.seed, seed);
  const at = (seat) => ({
    seat,
    add: (n, m) => call('/add', { code, key, seat, at: n, m }),
    hear: (from = 0, v, more) => call('/hear', { code, key, seat, from, v, tab: 'tab' + seat, ...more })
  });
  return { code, key, seed, host: at(0), guest: at(1) };
}

test('A code is four different letters of the name, and nothing rude', () =>
  open({ opens: 1e6 }, async ({ rooms }) => {
    assert.equal(letters, [...new Set(name)].join(''));
    const seen = new Set();
    for (let i = 0; i < 400; i++) {
      const [status, { code, seat }] = rooms.does.open({});
      assert.equal(status, 200);
      assert.equal(seat, 0);
      assert.match(code, /^[ANTHOYFEGL]{4}$/);
      assert.equal(new Set(code).size, 4);
      assert.doesNotMatch(code, /FAG|HOE|GAY|GOY|FAT|HATE|HANG/);
      seen.add(code);
    }
    assert.equal(seen.size, 400, 'two rooms had the same code');
  }));

test('What one of them adds, both of them hear in the same order', () =>
  open({}, async ({ call }) => {
    const { host, guest } = await pair(call);
    assert.equal((await host.add(0, { do: 'a' })).status, 200);
    assert.equal((await guest.add(1, { do: 'b' })).size, 2);
    const list = [[0, { do: 'a' }], [1, { do: 'b' }]];
    assert.deepEqual((await host.hear()).list, list);
    assert.deepEqual((await guest.hear()).list, list);
    assert.deepEqual((await guest.hear(1)).list, list.slice(1));
  }));

test('Whoever hears waits until there’s something new, and not longer than that', () =>
  open({ hold: 700, grace: 5000 }, async ({ call }) => {
    const { host, guest } = await pair(call);
    let { v } = await host.hear();
    ({ v } = await guest.hear());
    ({ v } = await host.hear());
    const since = performance.now(),
      heard = host.hear(0, v).then((said) => ({ ...said, after: performance.now() - since }));
    await wait(120);
    await guest.add(0, { do: 'hello' });
    const { list, after, v: next } = await heard;
    assert.deepEqual(list, [[1, { do: 'hello' }]]);
    assert.ok(after > 100 && after < 400, `it took ${after} ms`);
    // Nothing happens, and it says so in the end.
    await guest.hear(1);
    const again = performance.now(),
      { list: none, status } = await host.hear(1, (await host.hear(1)).v ?? next);
    assert.equal(status, 200);
    assert.deepEqual(none, []);
    assert.ok(performance.now() - again < 1500);
  }));

test('Sending something twice adds it once, and nobody can add in the wrong place', () =>
  open({}, async ({ call }) => {
    const { host, guest } = await pair(call);
    await host.add(0, { do: 'a', at: 3 });
    assert.equal((await host.add(0, { do: 'a', at: 3 })).status, 200);
    const late = await guest.add(0, { do: 'b' });
    assert.deepEqual([late.status, late.no, late.size], [409, 'late', 1]);
    const early = await guest.add(5, { do: 'b' });
    assert.deepEqual([early.status, early.no, early.size], [409, 'late', 1]);
    assert.equal((await host.hear()).list.length, 1);
  }));

test('There are two seats. The guest’s is free again once they’ve been gone for a while', () =>
  open({}, async ({ call }) => {
    const { code, guest } = await pair(call);
    await guest.hear();
    const third = await call('/join', { code });
    assert.deepEqual([third.status, third.no], [409, 'seat']);
    await wait(400);
    const back = await call('/join', { code });
    assert.deepEqual([back.status, back.seat], [200, 1]);
    // The one who opened the room keeps their seat, even if they aren't there.
    const other = await call('/join', { code });
    assert.equal(other.status, 409);
  }));

test('Somebody who asks twice, because the first answer got lost, gets the same seat', () =>
  open({ free: 5000 }, async ({ call }) => {
    const { code } = await call('/open', {});
    assert.equal((await call('/join', { code, ticket: 'mine' })).seat, 1);
    assert.equal((await call('/join', { code, ticket: 'mine' })).seat, 1);
    assert.equal((await call('/join', { code, ticket: 'yours' })).no, 'seat');
    assert.equal((await call('/join', { code })).no, 'seat');
  }));

test('Whoever has done something keeps their seat for longer, unless they leave', () =>
  open({ keep: 700 }, async ({ call }) => {
    const { code, key, guest } = await pair(call);
    await guest.hear();
    await guest.add(0, { do: 'a' });
    await wait(350);
    assert.equal((await call('/join', { code })).no, 'seat');
    await wait(500);
    assert.equal((await call('/join', { code })).seat, 1);
    assert.equal((await call('/join', { code })).no, 'seat');
    await call('/leave', { code, key, seat: 1 });
    assert.equal((await call('/join', { code })).seat, 1);
  }));

test('It says who’s there, who’s gone quiet, and who has left', () =>
  open({}, async ({ call }) => {
    const { code, key, host, guest } = await pair(call);
    let said = await host.hear();
    assert.deepEqual([said.here, said.left], [[true, false], [false, false]]);
    // The guest sits down while the host is listening.
    const arrives = host.hear(0, said.v);
    await wait(30);
    let theirs = await guest.hear();
    said = await arrives;
    assert.deepEqual(said.here, [true, true]);
    // The guest stops asking. That takes a moment to notice.
    for (let i = 0; i < 6 && said.here[1]; i++) said = await host.hear(0, said.v);
    assert.deepEqual([said.here, said.left], [[true, false], [false, false]]);
    theirs = await guest.hear();
    assert.deepEqual(theirs.here, [true, true]);
    // Leaving is noticed at once, and coming back is as well.
    said = await host.hear();
    const leaves = host.hear(0, said.v);
    await wait(20);
    assert.equal((await call('/leave', { code, key, seat: 1 })).status, 200);
    said = await leaves;
    assert.deepEqual([said.here, said.left], [[true, false], [false, true]]);
    await guest.hear();
    said = await host.hear();
    assert.deepEqual([said.here, said.left], [[true, true], [false, false]]);
  }));

test('Somebody who hangs up in the middle of hearing isn’t there any more', () =>
  open({ hold: 5000 }, async ({ call }) => {
    const { code, key, host, guest } = await pair(call),
      { v } = await guest.hear(),
      line = new AbortController();
    let said = await host.hear();
    call('/hear', { code, key, seat: 1, from: 0, v: (await guest.hear(0, v - 1)).v, tab: 'tab1' }, { signal: line.signal }).catch(() => {});
    await wait(60);
    line.abort();
    const since = performance.now();
    for (let i = 0; i < 6 && said.here[1]; i++) said = await host.hear(0, said.v);
    assert.equal(said.here[1], false);
    assert.ok(performance.now() - since < 1000);
  }));

test('The same seat in another window goes to whoever sat down last', () =>
  open({ hold: 3000 }, async ({ call }) => {
    const { host } = await pair(call),
      { v } = await host.hear(),
      first = host.hear(0, v);
    await wait(30);
    assert.equal((await host.hear(0, undefined, { tab: 'second', take: true })).status, 200);
    const old = await first;
    assert.deepEqual([old.status, old.no], [409, 'elsewhere']);
    assert.equal((await host.hear()).no, 'elsewhere');
    assert.equal((await host.hear(0, undefined, { take: true })).status, 200);
  }));

test('A room that has been forgotten comes back with everything that was in it', async () => {
  let kept;
  const said = [[0, { do: 'a' }], [1, { do: 'b' }], [0, { do: 'c' }]];
  await open({}, async ({ call }) => (kept = await call('/open', { about: { edition: 7 } })));
  await open({}, async ({ call }) => {
    const { code, key, seed } = kept,
      room = { code, key, seed, about: { edition: 7 } },
      hear = (from) => call('/hear', { code, key, seat: 1, from, tab: 'x' });
    assert.deepEqual([(await hear(0)).status, (await hear(0)).no], [404, 'room']);
    assert.equal((await call('/open', { ...room, list: said.slice(0, 2) })).status, 200);
    assert.deepEqual((await hear(0)).list, said.slice(0, 2));
    // Somebody who knows less doesn't take anything away, and somebody who knows more adds it.
    assert.equal((await hear(3)).no, 'short');
    assert.equal((await call('/open', { ...room, list: said.slice(0, 1) })).status, 200);
    assert.equal((await call('/open', { ...room, list: said })).status, 200);
    assert.deepEqual((await hear(0)).list, said);
    // Two stories that don't agree can't both be true.
    assert.equal((await call('/open', { ...room, list: [[0, { do: 'z' }]] })).no, 'apart');
    // And the code belongs to them.
    assert.equal((await call('/open', { ...room, key: 'x'.repeat(22), list: [] })).no, 'taken');
    // Somebody new still finds out what they need.
    await wait(200);
    const { status, about, seed: theirs } = await call('/join', { code });
    assert.deepEqual([status, about, theirs], [200, { edition: 7 }, seed]);
  });
});

test('A room is gone once nobody means to come back to it', () =>
  open({}, async ({ call, rooms }) => {
    // Opened, and given up before anybody came.
    const { code, key } = await call('/open', {});
    assert.equal((await call('/leave', { code, key, seat: 0 })).status, 200);
    assert.equal((await call('/join', { code })).no, 'room');
    // With two of them it's there for as long as one is.
    const both = await pair(call);
    await both.host.hear();
    await both.guest.hear();
    await call('/leave', { code: both.code, key: both.key, seat: 0 });
    assert.equal((await both.guest.hear()).left[0], true);
    await call('/leave', { code: both.code, key: both.key, seat: 1 });
    assert.equal(rooms.count, 0);
  }));

test('Nonsense gets a short answer', () =>
  open({}, async ({ url, call }) => {
    const { code, key, host } = await pair(call);
    assert.deepEqual([(await call('/join', { code: 'OOPS' })).status, (await call('/join', { code: 'OOPS' })).no], [404, 'room']);
    assert.equal((await call('/join', {})).no, 'room');
    // However somebody writes it.
    await wait(200);
    assert.equal((await call('/join', { code: ` ${code.toLowerCase()} ` })).status, 200);
    for (const body of ['', 'not json', '[]', 'null', '7']) assert.equal((await call('/add', body)).status, 400, body);
    assert.equal((await call('/add', { code, key: 'wrong', seat: 0, at: 0, m: {} })).status, 404);
    for (const m of [null, 'text', [], 7, { long: 'x'.repeat(3000) }]) assert.equal((await host.add(0, m)).status, 400);
    for (const seat of [2, -1, '0', null, undefined]) assert.equal((await call('/add', { code, key, seat, at: 0, m: {} })).status, 400);
    assert.equal((await call('/hear', { code, key, seat: 0, from: 'x', tab: 'a' })).status, 400);
    assert.equal((await call('/add', `{"code":"${'x'.repeat(5000)}"}`)).status, 413);
    assert.equal((await call('/open', { code, key, seed: 1, list: 'x'.repeat(400000) })).status, 413);
    for (const path of ['/', '/nothing', '/constructor', '/__proto__']) assert.equal((await call(path, {})).status, 404, path);
    assert.equal((await fetch(url + '/')).status, 200);
    assert.equal((await fetch(url + '/open')).status, 404);
    // Any page may ask, because there's nothing in here that belongs to a visitor.
    assert.equal((await fetch(url + '/')).headers.get('access-control-allow-origin'), '*');
    assert.equal((await host.hear()).list.length, 0);
  }));

test('Nobody can go through all the codes, or open rooms without end', () =>
  open({ opens: 5, misses: 6, minute: 300 }, async ({ call }) => {
    for (let i = 0; i < 5; i++) assert.equal((await call('/open', {})).status, 200);
    assert.deepEqual([(await call('/open', {})).status, (await call('/open', {})).no], [429, 'busy']);
    for (let i = 0; i < 6; i++) assert.equal((await call('/join', { code: 'XXXX' })).status, 404);
    assert.equal((await call('/join', { code: 'XXXX' })).no, 'busy');
    await wait(400);
    assert.equal((await call('/open', {})).status, 200);
  }));

test('An empty room goes away, and one with somebody in it stays', () =>
  open({ stale: 200, minute: 50, hold: 60 }, async ({ call, rooms }) => {
    const { host } = await pair(call),
      { code } = await call('/open', {});
    for (let i = 0; i < 6; i++) {
      await host.hear();
      await wait(60);
    }
    assert.equal((await call('/join', { code })).status, 404);
    assert.equal(rooms.count, 1);
    await wait(450);
    assert.equal(rooms.count, 0);
  }));

test('When all the rooms are taken, the emptiest one makes way', () =>
  open({ most: 3 }, async ({ call, rooms }) => {
    const { host } = await pair(call);
    await host.hear();
    const second = await call('/open', {});
    await call('/open', {});
    await wait(200);
    await host.hear();
    assert.equal((await call('/open', {})).status, 200);
    assert.equal(rooms.count, 3);
    assert.equal((await call('/join', { code: second.code })).status, 404);
    assert.equal((await host.hear()).status, 200);
  }));
