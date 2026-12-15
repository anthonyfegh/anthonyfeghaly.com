import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeReader } from './spotify-relay.mjs';
import {
  cottagePlan,
  cottageStart,
  outsideStep,
  cottageStops,
  roomStop
} from '../assets/palace/cottage-plan.js';
import { catalogFor } from '../assets/palace/catalog-location.js';
import { floorRoute, onFloor } from '../assets/palace/walk-floor.js';
import { sites, visitPose } from '../assets/palace/grounds-layout.js';
import { readPlayback, listening } from '../assets/palace/listening.js';

test('both sides of the house have a walkable threshold', () => {
  assert.equal(catalogFor('cottage'), '/catalog/');
  assert.equal(catalogFor('cottage', 'telephone'), catalogFor('patio', 'mailbox'));
  assert.ok(onFloor('patio', outsideStep.x, outsideStep.z));
  for (const id of Object.keys(sites)) {
    assert.ok(floorRoute('patio', outsideStep, visitPose(id), true), id);
  }
  assert.equal(onFloor('cottage', outsideStep.x, outsideStep.z), false);
  for (const [x0, z0, x1, z1] of cottagePlan.blocks)
    assert.equal(onFloor('cottage', (x0 + x1) / 2, (z0 + z1) / 2), false);
});

test('the room map can route between every pair of objects and around the table', () => {
  const stops = [cottageStart, ...Object.keys(cottageStops).map(roomStop)];
  for (const start of stops)
    for (const finish of stops) {
      const route = floorRoute('cottage', start, finish, true);
      assert.ok(route?.length, finish.title);
      let from = start;
      for (const to of route) {
        for (let i = 0; i <= 24; i++) {
          const f = i / 24;
          assert.ok(onFloor('cottage', from.x + (to.x - from.x) * f, from.z + (to.z - from.z) * f));
        }
        from = to;
      }
    }
});

test('the gramophone renders only verified current track fields', () => {
  const track = {
    playing: true,
    id: '0123456789abcdefghijKL',
    title: ' Melody ',
    artist: ' Artist ',
    private: 'discard'
  };
  const valid = { state: 'playing', id: track.id, title: 'Melody', artist: 'Artist' };
  assert.deepEqual(readPlayback(track), valid);
  assert.deepEqual(readPlayback({ ...track, playing: false }), { state: 'idle' });
  for (const value of [
    null,
    undefined,
    {},
    17,
    'playing',
    { ...track, id: '../path' },
    { ...track, id: [track.id] },
    { ...track, title: '  ' },
    { ...track, artist: [] }
  ]) {
    assert.deepEqual(readPlayback(value), { state: 'off' });
  }
});

test('leaving the room aborts its poll and drops a late response', async () => {
  const orig = globalThis.fetch;
  globalThis.document = { querySelector: () => ({ content: '/mock-listening' }) };
  let settle,
    signal,
    calls = 0;
  const lights = [];
  globalThis.fetch = async (_, options) => {
    calls++;
    signal = options.signal;
    return new Promise((resolve) => {
      settle = resolve;
    });
  };
  try {
    const deck = { userData: {}, playing: (value) => lights.push(value) };
    const feed = listening(deck, () => {});
    feed.show(true);
    feed.show(true);
    assert.equal(calls, 1);
    feed.show(false);
    assert.equal(signal.aborted, true);
    settle({
      ok: true,
      json: async () => ({ playing: true, id: '0123456789abcdefghijKL', title: 'Late', artist: 'Artist' })
    });
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepEqual(lights, [false]);
  } finally {
    globalThis.fetch = orig;
    delete globalThis.document;
  }
});

test('the optional hosted reader shares requests, rotates tokens and only serves a current track', async () => {
  let time = 0;
  const calls = [],
    writes = [];
  const id = '0123456789abcdefghijKL';
  const audio = {
    is_playing: true,
    currently_playing_type: 'track',
    context: { private: 'discard me' },
    item: {
      type: 'track',
      id,
      name: 'Sample',
      artists: [{ name: 'One' }, { name: 'Two' }],
      uri: 'discard me'
    }
  };
  const responses = [
    Response.json({ access_token: 'access', refresh_token: 'new', expires_in: 3600 }),
    Response.json(audio),
    Response.json({ ...audio, is_playing: false }),
    Response.json({ ...audio, item: { ...audio.item, is_local: true } }),
    new Response(null, { status: 204 }),
    new Response(null, { status: 429, headers: { 'retry-after': '90' } }),
    Response.json({ error: 'invalid_grant' }, { status: 400 })
  ];
  const read = makeReader(
    { client_id: 'client', refresh_token: 'old' },
    (v) => writes.push(v),
    async (url, params) => {
      calls.push(params);
      return responses.shift();
    },
    () => time
  );
  const showing = { playing: true, id, title: 'Sample', artist: 'One, Two' };
  assert.deepEqual(await Promise.all([read(), read(), read()]), [showing, showing, showing]);
  assert.equal(calls.length, 2);
  assert.deepEqual(writes, [{ client_id: 'client', refresh_token: 'new' }]);
  assert.equal(calls[0].body.get('refresh_token'), 'old');
  assert.equal(calls[1].headers.Authorization, 'Bearer access');
  for (let i = 0; i < 3; i++) {
    time += 14000;
    assert.deepEqual(await read(), { playing: false });
  }
  time += 14000;
  assert.equal(await read(), null);
  time += 84000;
  assert.equal(await read(), null);
  assert.equal(calls.length, 6);
  time += 3650000;
  assert.equal(await read(), null);
  assert.equal(calls[6].body.get('refresh_token'), 'new');
  assert.equal(writes.at(-1), null);
  time += 140000;
  assert.equal(await read(), null);
  assert.equal(calls.length, 7);
});
