import assert from 'node:assert/strict';
import test from 'node:test';
import { serve } from './rooms/server.mjs';
import { colours, hats } from './rooms/village.mjs';
import { colours as painted, hats as worn } from '../assets/palace/company/looks.js';
import { dial, frame } from './small-socket.mjs';

// Out in front of the house, and in the sitting room.
const outside = (t, x = 0, z = 500, how = 0) => [t, 1, x, z, 0, 0, how],
  inside = (t, x = 0, z = 200, how = 0) => [t, 0, x, z, 0, 0, how],
  rest = (ms) => new Promise((done) => setTimeout(done, ms));
let keys = 0;

async function village(t, options) {
  const server = await serve(options);
  t.after(server.close);
  const url = `${server.url}/village`,
    come = async (look = 0, { at = outside(1000), key = `somebody-${++keys}`, ...how } = {}) => {
      const line = await dial(url, how);
      line.key = key;
      line.say({ look, key, at });
      [, line.id, line.look] = await line.until(({ heard }) => heard.find(([what]) => what === 'you'));
      return line;
    };
  return { ...server, village: url, come };
}
const news = (line, what, id) => line.heard.filter(([a, b]) => a === what && (id === undefined || b === id));

test('two people in the village hear where the other one is, and nothing about themselves', async (t) => {
  const { come } = await village(t),
    ada = await come(3, { at: outside(1000, 120, 640) }),
    bo = await come(16, { at: inside(5000) });
  assert.deepEqual(await bo.until((l) => news(l, 'in')[0]), ['in', ada.id, 3, 1000, 1, 120, 640, 0, 0, 0]);
  assert.deepEqual(await ada.until((l) => news(l, 'in')[0]), ['in', bo.id, 16, 5000, 0, 0, 200, 0, 0, 0]);
  ada.say([1100, 1, 130, 600, -157, 20, 0]);
  ada.say([1200, 1, 140, 560, -157, 20, 0]);
  await bo.until((l) => news(l, 'at').length === 2);
  assert.deepEqual(news(bo, 'at'), [['at', ada.id, 1100, 1, 130, 600, -157, 20, 0], ['at', ada.id, 1200, 1, 140, 560, -157, 20, 0]]);
  await rest(80);
  assert.deepEqual(ada.heard.filter(([, id]) => id === ada.id), [['you', ada.id, 3]]);
  const cy = await come(30);
  await cy.until((l) => news(l, 'in').length === 2);
  assert.deepEqual(news(cy, 'in', ada.id)[0].slice(3), [1200, 1, 140, 560, -157, 20, 0], 'somebody who comes later hears where they are now');
});

test('somebody who leaves is gone at once', async (t) => {
  const { come } = await village(t),
    ada = await come(1),
    bo = await come(2);
  await ada.until((l) => news(l, 'in')[0]);
  bo.close();
  assert.deepEqual(await ada.until((l) => news(l, 'out')[0], 400), ['out', bo.id]);
  await bo.until((l) => l.closed);
  assert.equal(bo.code, 1000);
});

test('a line that breaks is taken up again, and nobody else notices', async (t) => {
  const { come } = await village(t, { patience: 300 }),
    ada = await come(1),
    bo = await come(2);
  await ada.until((l) => news(l, 'in')[0]);
  bo.drop();
  await rest(100);
  const again = await come(2, { key: bo.key, at: outside(2500, 50) });
  assert.equal(again.id, bo.id);
  assert.equal((await again.until((l) => news(l, 'in')[0]))[1], ada.id);
  await rest(400);
  assert.equal(news(ada, 'out').length, 0);
  assert.equal(news(ada, 'in').length, 1);
  assert.deepEqual(news(ada, 'at', bo.id)[0].slice(2, 5), [2500, 1, 50]);
  again.drop();
  await ada.until((l) => news(l, 'out', bo.id)[0], 800);
});

test('a server that starts again gives nobody the number somebody else had', async (t) => {
  const ada = await (await village(t)).come(1),
    bo = await (await village(t)).come(2);
  assert.notEqual(ada.id, bo.id);
  assert.ok(Number.isSafeInteger(ada.id + 1e9));
});

test('the same window on a second line hangs up the first one', async (t) => {
  const { come } = await village(t),
    ada = await come(1),
    bo = await come(2),
    again = await come(2, { key: bo.key, at: outside(1500) });
  assert.equal(again.id, bo.id);
  await bo.until((l) => l.closed);
  await rest(100);
  assert.equal(news(ada, 'out').length, 0);
});

test('no two people have the same light, for as long as there are enough of them', async (t) => {
  assert.equal(colours, painted.length);
  assert.equal(hats, worn.length);
  const { come } = await village(t),
    all = [];
  for (let i = 0; i < colours + 3; i++) all.push(await come(5 + colours * 2));
  const lights = all.map(({ look }) => look % colours);
  assert.equal(all[0].look, 5 + colours * 2);
  assert.equal(new Set(lights.slice(0, colours)).size, colours);
  assert.ok(all.slice(0, colours).every(({ look }) => Math.floor(look / colours) === 2), 'they keep their hat');
  assert.equal(new Set(all.map(({ look }) => look)).size, all.length, 'and later on at least nobody has a twin');
});

test('a hello reaches everybody, but nobody can go on and on', async (t) => {
  const { come } = await village(t, { polite: 200 }),
    ada = await come(1),
    bo = await come(2, { at: inside(1000) });
  await ada.until((l) => news(l, 'in')[0]);
  for (let i = 0; i < 5; i++) bo.say('"hello"');
  assert.deepEqual(await ada.until((l) => news(l, 'hello')[0]), ['hello', bo.id]);
  await rest(230);
  bo.say('"hello"');
  await ada.until((l) => news(l, 'hello').length === 2);
  assert.equal(news(bo, 'hello').length, 0);
});

test('nonsense ends the line it came from, and nobody else hears of it', async (t) => {
  const { come, village: url } = await village(t),
    ada = await come(1),
    bad = [
      'hello',
      '{}',
      '[]',
      '"goodbye"',
      [1100, 2, 0, 0, 0, 0, 0],
      [1100, 1, 1e6, 0, 0, 0, 0],
      [1100, 1, 0.5, 0, 0, 0, 0],
      [1100, 1, 0, 0, 0, 0, 9],
      [1100, 1, 0, 0, 0, 0],
      [null, 1, 0, 0, 0, 0, 0],
      [1100, 1, 0, 0, 0, 0, 0, 'more'],
      `"${'x'.repeat(3000)}"`
    ];
  await Promise.all(
    bad.map(async (what, i) => {
      const line = await come(i + 2);
      line.say(what);
      await line.until((l) => l.closed);
      assert.ok([1008, 1009].includes(line.code), `${JSON.stringify(what).slice(0, 40)}: ${line.code}`);
    })
  );
  for (const first of ['nothing', [1100, 1, 0, 0, 0, 0, 0], { look: 1 }, { look: 'red', key: 'somebody-else', at: outside(1) }, { look: 1, key: '<b>', at: outside(1) }, { look: 1, key: 'somebody-else', at: [] }]) {
    const line = await dial(url);
    line.say(first);
    await line.until((l) => l.closed);
    assert.equal(line.code, 1008);
  }
  await rest(80);
  assert.equal(news(ada, 'at').length, 0);
  assert.equal(news(ada, 'out').length, bad.length);
  assert.equal(ada.closed, null);
});

test('somebody who never stops talking is cut off, and quick walking is fine', async (t) => {
  const { come } = await village(t),
    ada = await come(1),
    bo = await come(2);
  for (let i = 0; i < 25; i++) ada.say(outside(1100 + i * 40, i));
  await bo.until((l) => news(l, 'at').length === 25);
  for (let i = 0; i < 400; i++) bo.say(outside(1100 + i, i));
  await bo.until((l) => l.closed);
  assert.equal(bo.code, 1008);
  assert.equal(ada.closed, null);
});

test('a time that runs backwards is left out', async (t) => {
  const { come } = await village(t),
    ada = await come(1),
    bo = await come(2);
  for (const at of [1500, 1200, 1600]) ada.say(outside(at));
  await bo.until((l) => news(l, 'at').length === 2);
  assert.deepEqual(news(bo, 'at').map(([, , at]) => at), [1500, 1600]);
});

test('a full village sends whoever comes next to another one', async (t) => {
  const { come } = await village(t, { crowded: 2 }),
    ada = await come(1),
    bo = await come(2),
    cy = await come(3),
    di = await come(4);
  await cy.until((l) => news(l, 'in', di.id)[0]);
  assert.equal(news(cy, 'in').length, 1);
  assert.equal(news(ada, 'in').length, 1);
  bo.close();
  await ada.until((l) => news(l, 'out')[0]);
  const eve = await come(5);
  assert.equal((await eve.until((l) => news(l, 'in')[0]))[1], ada.id, 'the first one fills up again');
});

test('a phone that went quiet is let go, and one that answers stays', async (t) => {
  const { come } = await village(t, { pulse: 60, patience: 50 }),
    ada = await come(1),
    bo = await come(2, { deaf: true });
  await ada.until((l) => news(l, 'in')[0]);
  await ada.until((l) => news(l, 'out', bo.id)[0], 900);
  await rest(200);
  assert.equal(ada.closed, null);
});

test('frames may come in pieces, together, or with a question in between', async (t) => {
  const { come } = await village(t),
    ada = await come(1),
    bo = await come(2),
    first = JSON.stringify(outside(1100, 7)),
    second = JSON.stringify(outside(1200, 8)),
    whole = Buffer.concat([frame(1, first.slice(0, 5), { last: false }), frame(9, 'are you there'), frame(0, first.slice(5)), frame(1, second)]);
  for (const byte of whole.subarray(0, 40)) {
    ada.raw(Buffer.from([byte]));
    await rest(1);
  }
  ada.raw(whole.subarray(40));
  await bo.until((l) => news(l, 'at').length === 2);
  assert.deepEqual(news(bo, 'at').map((x) => x[4]), [7, 8]);
  assert.deepEqual(ada.pongs, ['are you there']);
  for (const [bytes, code] of [[frame(1, first, { masked: false }), 1002], [frame(2, first), 1003], [Buffer.from([0xf1, 0x80, 0, 0, 0, 0]), 1002], [frame(0, first), 1002]]) {
    const line = await come(9);
    line.raw(bytes);
    await line.until((l) => l.closed);
    assert.equal(line.code, code);
  }
});

test('one address can’t fill the village on its own', async (t) => {
  const { village: url, come } = await village(t, { household: 3 }),
    all = [await come(1), await come(2), await come(3)],
    more = await dial(url);
  assert.equal(more.refused, 429);
  assert.equal((await dial(url, { headers: { 'x-real-ip': '198.51.100.7' } })).refused, null);
  all[0].close();
  await all[0].until((l) => l.closed);
  await rest(30);
  assert.equal((await dial(url)).refused, null);
});

test('whoever only looks is told what this is, and the rooms stay as they were', async (t) => {
  const { url, come } = await village(t);
  assert.equal((await dial(`${url}/elsewhere`)).refused, 404);
  assert.equal((await fetch(`${url}/village`)).status, 426);
  await come(1);
  assert.deepEqual(await (await fetch(url)).json(), { rooms: 0, people: 1 });
  const room = await (await fetch(`${url}/open`, { method: 'POST', body: '{}' })).json();
  assert.match(room.code, /^[A-Z]{4}$/);
});
