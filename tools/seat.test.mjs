// Which seat is yours, when a page is closed and opened again, or when there are two of them.
// Run with: node --test tools/seat.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openSeat } from '../assets/palace/meridian/seat.js';

// A browser keeps one of these for all of its windows, and one for each of them.
function store() {
  const kept = new Map();
  return { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, String(v)), removeItem: (k) => void kept.delete(k) };
}
const room = (seat, more) => ({ code: 'GATE', key: 'k' + seat, seat, list: [], ...more });

function browser(t) {
  const all = store();
  let now = 1e12;
  return {
    pass: (ms) => (now += ms),
    window() {
      const own = store(),
        open = [];
      const again = () => {
        // A page that's started again isn't there any more when the new one begins.
        for (const seat of open) seat.close();
        open.push(openSeat({ own, all, time: () => now, patience: 60 }));
        return open.at(-1);
      };
      t.after(() => open.forEach((seat) => seat.close()));
      return { again };
    }
  };
}

test('A page that’s started again has its seat back, and so does one that’s opened later', async (t) => {
  const { window } = browser(t),
    one = window();
  const seat = one.again();
  assert.equal(seat.get(), null);
  seat.keep(room(0));
  assert.equal(one.again().get().key, 'k0');
  assert.equal(one.again().own, true);
  // The window is closed, and the game is opened in a new one.
  one.again().close();
  const other = window().again();
  assert.equal(other.get().key, 'k0');
  assert.equal(other.own, false);
  assert.equal(await other.taken(other.get()), false);
  other.keep(null);
  assert.equal(window().again().get(), null);
});

test('Two windows of one browser can sit across from each other', async (t) => {
  const { window } = browser(t),
    [one, two] = [window(), window()];
  one.again().keep(room(0));
  // Whoever opens a second window finds that seat taken, and sits down on the other side.
  const second = two.again();
  assert.equal(await second.taken(second.get()), true);
  second.keep(room(1));
  // Now both of them are started again.
  assert.equal(one.again().get().seat, 0);
  assert.equal(two.again().get().seat, 1);
  // Getting up on one side leaves the other one where it is.
  two.again().keep(null);
  assert.equal(two.again().get(), null);
  assert.equal(one.again().get().seat, 0);
});

test('Asking about two seats at once gets an answer for each of them', async (t) => {
  const { window } = browser(t),
    here = window().again();
  here.keep(room(0));
  const other = window().again();
  assert.deepEqual(await Promise.all([other.taken(room(0)), other.taken(room(1)), other.taken(room(0))]), [true, false, true]);
});

test('A seat is yours for an hour, and for five minutes once the match is over', (t) => {
  const { window, pass } = browser(t),
    one = window(),
    seat = one.again();
  seat.keep(room(0));
  pass(59 * 6e4);
  assert.equal(one.again().get().seat, 0);
  one.again().keep(room(0));
  pass(59 * 6e4);
  assert.ok(one.again().get(), 'every move counts');
  pass(2 * 6e4);
  assert.equal(one.again().get(), null);
  one.again().keep(room(0, { over: true }));
  pass(4 * 6e4);
  assert.ok(one.again().get());
  pass(2 * 6e4);
  assert.equal(one.again().get(), null);
});

test('A browser that keeps nothing for this page is no reason to stop', async (t) => {
  const no = () => {
      throw new Error('blocked');
    },
    blocked = { getItem: no, setItem: no, removeItem: no },
    seat = openSeat({ own: blocked, all: blocked, patience: 20 });
  t.after(() => seat.close());
  assert.equal(seat.get(), null);
  // Then the page itself is all that remembers it.
  seat.keep(room(1));
  assert.equal(seat.get().seat, 1);
  const none = openSeat({ own: null, all: null, Channel: null });
  assert.equal(none.get(), null);
  assert.equal(await none.taken(room(0)), false);
});
