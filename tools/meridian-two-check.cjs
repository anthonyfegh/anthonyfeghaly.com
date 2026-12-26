// Two people play Meridian, each on a page of their own, a computer and a phone. They find
// each other with a code, play whole matches, and then everything goes wrong that goes wrong
// with phones: one is started again, loses its connection, or its owner simply leaves.
// It has rooms of its own, so nothing goes out to the internet.
// node tools/meridian-two-check.cjs http://localhost:8000/
// WEBKIT=1 plays it in Safari's engine, and ONLY=lost runs one part of it.
const { chromium, webkit } = require('playwright-core');
const { testBrowser } = require('./browser.cjs');
const assert = require('node:assert/strict');
const { AsyncLocalStorage } = require('node:async_hooks');
const home = new URL(process.argv[2] || 'http://localhost:8000/'),
  safari = process.env.WEBKIT === '1';

const here = new AsyncLocalStorage(),
  sizes = { computer: { width: 1280, height: 800 }, phone: { width: 390, height: 844 } };

// Somebody with a page of their own. `problems` is whatever went wrong on it.
async function person(browser, size, address, { clock, same, rooms } = {}) {
  const touch = size === 'phone',
    // In a second window of the same browser, if there's one already.
    context = same ? same.context : await browser.newContext({ viewport: sizes[size], hasTouch: touch, isMobile: touch }),
    page = await context.newPage(),
    problems = [],
    game = (does, ...args) => page.evaluate(`(${does})(document.getElementById('meridian').game, ...${JSON.stringify(args)})`),
    press = (what) => (touch ? what.tap() : what.click()),
    button = (name) => page.locator('.meridian').getByRole('button', { name, exact: true });
  page.setDefaultTimeout(15000);
  if (rooms)
    await page.addInitScript((port) => {
      const ask = window.fetch;
      window.fetch = (to, how) => ask(String(to).replace(':8790/', `:${port}/`), how);
    }, rooms);
  page.on('pageerror', (error) => problems.push(error.message));
  // A question that gets no answer is part of this.
  page.on('console', (m) => m.type() === 'error' && !/Failed to load resource|ERR_|access control/.test(m.text()) && problems.push(m.text()));
  if (clock) await page.clock.install();
  // What they were looking at, in case something goes wrong.
  here.getStore()?.push(async () => `${size}: ${await page.evaluate(() => [...document.querySelectorAll('.m-dialog h2, .m-screen, .m-words-of-it')].map((el) => el.innerText.replace(/\s+/g, ' ').slice(0, 160)).join(' | ')).catch(() => 'closed')} ${problems.join(' ')}`);
  await page.goto(new URL(address, home).href);
  return {
    page,
    context,
    problems,
    game,
    size,
    button,
    press: (name) => press(typeof name === 'string' ? button(name) : name),
    says: (text) => page.locator('.meridian').getByText(text, { exact: true }).first().waitFor(),
    // What the table says, or something like it.
    async hears(...texts) {
      await page.waitForFunction((texts) => texts.some((text) => document.querySelector('.meridian .m-words-of-it')?.textContent.includes(text)), texts);
    },
    async code() {
      const row = page.locator('.m-code[aria-label^="The code is "][aria-label*=","]');
      await row.waitFor();
      return (await row.getAttribute('aria-label')).replace(/The code is |[,. ]/g, '');
    },
    async type(code) {
      for (const c of code) touch ? await button(c).tap() : await page.keyboard.press(c);
    },
    async choose() {
      const offers = page.locator('.m-offer');
      await offers.first().waitFor();
      for (const n of [1, 3, 5]) await press(offers.nth(n));
      await press(button('Begin'));
    },
    table: () => page.locator('.meridian[data-scene=table]').waitFor(),
    // The other one is gone, whoever's turn it is.
    misses: () => page.locator('.m-rival[data-away]').waitFor(),
    // A dialog that asks something, and the answer to it.
    asks: (text) => page.locator('.m-dialog[data-kind=ask] h2', { hasText: text }).waitFor(),
    // The match as this page has it, with the one who opened the table first.
    match: () =>
      game(({ state: { play, pair } }) => {
        const { S } = play,
          seats = pair.table && pair.table.room.seat ? [1, 0] : [0, 1],
          side = ({ hand, light, lantern, sky, lanes }) => [hand, light, lantern, sky, lanes.map(({ id, hp, spent, s }) => [id, hp, spent, s.map((who) => who && [who.u, who.hurt, who.spent])])];
        return JSON.stringify([S.r, S.turn, S.step, seats[S.now], S.deck.length, S.bin, !!S.ask, seats.map((n) => side(S.side[n]))]);
      }),
    // One of their cards goes somewhere else.
    shift: () =>
      game(async ({ state: { game, play } }) => {
        const { whereTo } = await import('/assets/palace/meridian/rules.js'),
          k = [100, 101, 102].find((k) => whereTo(play.S, k).length);
        game.make({ do: 'move', steps: [{ k, at: whereTo(play.S, k)[0] }] }, true);
      }),
    answer: () =>
      game(async (game) => {
        const [{ decide, levels }, { mover }] = await Promise.all(['bot', 'rules'].map((x) => import(`/assets/palace/meridian/${x}.js`))),
          { S } = game.state.play;
        if (!S.ask || mover(S) !== 0) return false;
        while (game.state.play.busy) await new Promise((then) => setTimeout(then, 10));
        game.state.game.make(decide(S, 0, levels[1], 1), true);
        return true;
      }),
    // The computer plays for them, with every move made the way a press makes it. It stops
    // once somebody has won, or from that turn on, when it's up to whoever was invited.
    play: (until = 1e9) =>
      game(
        async (game, until) => {
          const [{ decide, levels }, { mover }] = await Promise.all(['bot', 'rules'].map((x) => import(`/assets/palace/meridian/${x}.js`)));
          let done = 0;
          for (const end = performance.now() + 60000; performance.now() < end; await new Promise((then) => setTimeout(then, 4))) {
            const { at, play, board, front, pair } = game.state,
              { S } = play;
            if (at === 'over') return done;
            if (at !== 'table') continue;
            board.speed = 40;
            if (!S || S.step !== 'play') continue;
            if (S.turn >= until && !S.ask && S.now !== pair.table.room.seat) return done;
            if (play.busy || mover(S) !== 0) continue;
            if (front.opened) front.opened.close();
            game.state.game.make(decide(S, 0, levels[1], done), true);
            done++;
          }
          throw new Error('stuck at: ' + document.querySelector('.m-words-of-it').textContent);
        },
        until
      )
  };
}
const fine = (...people) => {
  for (const { problems, size } of people) assert.deepEqual(problems, [], size);
};
// Both pages stand in the same place.
async function agree(a, b) {
  let one, two;
  for (let i = 0; i < 100; i++) {
    [one, two] = await Promise.all([a.match(), b.match()]);
    if (one === two) return one;
    await a.page.waitForTimeout(60);
  }
  assert.equal(one, two, 'the two of them don’t agree');
}

// Two people at a table. One of them opened it, and the other one was sent the link.
async function together(browser, port, sizes, options = []) {
  const a = await person(browser, sizes[0], `meridian/?rooms=${port}`, options[0]);
  await a.press('Get a code');
  const code = await a.code(),
    b = await person(browser, sizes[1], `meridian/?${code}&rooms=${port}`, options[1]);
  await Promise.all([a.choose(), b.choose()]);
  await Promise.all([a.table(), b.table()]);
  return { a, b, code };
}
// They play for a few turns, until it's up to `b`.
async function some(a, b, turns) {
  const [, now] = JSON.parse(await agree(a, b));
  await Promise.all([a, b].map((one) => one.play(now + turns)));
  await settle(a, b);
}
// Whatever the cards have brought, they're in the middle of a match and nobody has to choose
// anything. With a lot of luck somebody has won by now, and then there's another match.
async function settle(a, b) {
  for (;;) {
    const [, , step] = JSON.parse(await agree(a, b));
    if (step === 'over') {
      for (const one of [a, b]) await one.press('Play again');
      await Promise.all([a.choose(), b.choose()]);
      await Promise.all([a.table(), b.table()]);
      return some(a, b, 2);
    }
    const asked = await Promise.all([a, b].map((one) => one.answer()));
    if (!asked.includes(true)) return;
  }
}

const parts = {
  // From the code to the end of a match, and another one after that.
  async match(browser, { port }) {
    const at = `meridian/?rooms=${port}`,
      [a, b] = await Promise.all([person(browser, 'computer', at), person(browser, 'phone', at)]);
    // Whoever comes here has a code, or gets one.
    await Promise.all([a.says('Enter a code'), b.says('Enter a code')]);
    await a.press('Get a code');
    await a.says('Waiting for Night');
    const code = await a.code();
    assert.match(code, /^[ANTHOYFEGL]{4}$/);
    // A wrong one, taken back letter by letter, and then the right one.
    const wrong = [...code].reverse().join('');
    await b.type(wrong);
    await b.says('There’s no table with that code.');
    await b.type(code);
    await a.says('Night is here');
    await Promise.all([a.says('Choose three projects'), b.says('Choose three projects')]);
    await b.choose();
    await Promise.all([b.says('Waiting for Night'), a.says('Night is ready')]);
    await a.choose();
    await Promise.all([a.table(), b.table()]);
    for (const round of [1, 2]) {
      const moves = await Promise.all([a.play(), b.play()]);
      const ends = await Promise.all([a, b].map(({ page }) => page.locator('.m-end h2').textContent()));
      assert.ok(['Night wins,You win', 'You win,Night wins', 'Nobody wins,Nobody wins'].includes(ends.join()), ends.join());
      console.log(`Match ${round} · ${moves.join(' and ')} moves · ${ends.join(' / ')}`);
      if (round === 2) break;
      // Whoever wants another one waits until the other one does.
      await b.press('Play again');
      await b.says('Waiting for Night');
      await a.says('Night wants to play again');
      await a.press('Play again');
      await Promise.all([a.choose(), b.choose()]);
      await Promise.all([a.table(), b.table()]);
    }
    await a.press('Back to the title');
    await a.page.locator('.m-big-coin').waitFor();
    await b.says('Night has left');
    assert.equal(await b.button('Play again').isDisabled(), true);
    fine(a, b);
  },

  // Phones that are started again, or lose their connection, and rooms that forget everything.
  async lost(browser, { port, place, again }) {
    const { a, b } = await together(browser, port, ['phone', 'computer']);
    await some(a, b, 2);
    // Without a connection you can still move, and it arrives later.
    await b.context.setOffline(true);
    await a.hears('Night is away');
    const before = await b.match();
    await b.press('End your turn');
    assert.notEqual(await b.match(), before);
    while (await b.answer());
    await b.hears('You’re offline');
    await b.context.setOffline(false);
    await agree(a, b);
    await a.page.locator('.m-rival[data-away]').waitFor({ state: 'detached' });
    console.log('lost · the line was gone, and nothing got lost');
    await settle(a, b);
    await b.page.reload();
    await b.table();
    await agree(a, b);
    await a.page.reload();
    await a.table();
    console.log('lost · both pages were started again');
    // Now the rooms are started again, in the middle of everything.
    const more = some(a, b, 4);
    await a.page.waitForTimeout(300);
    await place.close();
    await a.page.waitForTimeout(700);
    await again();
    await more;
    console.log('lost · the rooms were started again');
    // The same seat in a second window.
    const c = await person(browser, 'computer', `meridian/?rooms=${port}`, { same: b });
    await c.table();
    await agree(a, c);
    await b.asks('You’re playing in another window');
    await b.press('Play here');
    await c.asks('You’re playing in another window');
    await agree(a, b);
    await c.page.close();
    console.log('lost · one seat, two windows');
    // A card is moved, and moved back.
    const was = await agree(a, b);
    await b.shift();
    assert.notEqual(await agree(a, b), was);
    await b.press('Undo');
    await a.hears('Night takes it back');
    assert.equal(await agree(a, b), was);
    await Promise.all([a.play(), b.play()]);
    await Promise.all([a, b].map(({ page }) => page.locator('.m-end h2').waitFor()));
    fine(a, b, c);
  },

  // Somebody leaves, and may come back.
  async gone(browser, { port }) {
    const at = `meridian/?rooms=${port}`,
      [a, b] = await Promise.all([person(browser, 'computer', at), person(browser, 'phone', at)]);
    // A code that's given back doesn't lead anywhere.
    await a.press('Get a code');
    const old = await a.code();
    await a.press('Back');
    await a.says('Enter a code');
    await b.page.goto(new URL(`meridian/?${old}&rooms=${port}`, home).href);
    await b.says('There’s no table with that code.');
    await a.press('Get a code');
    const code = await a.code();
    await b.type(code);
    await b.says('Choose three projects');
    await a.says('Choose three projects');
    // Before it has begun, the seat is simply free again.
    await b.press('Back');
    await b.asks('Leave the table?');
    await b.press('Leave');
    await b.page.locator('.m-big-coin').waitFor();
    await a.says('Waiting for Night');
    assert.equal(await a.code(), code);
    await b.press('Two players');
    await b.type(code);
    await a.says('Night is here');
    await Promise.all([a.choose(), b.choose()]);
    await Promise.all([a.table(), b.table()]);
    await some(a, b, 2);
    await b.press('Menu');
    await b.press('Leave this match');
    await b.asks('Leave the table?');
    await b.press('Leave');
    await b.page.locator('.m-big-coin').waitFor();
    await a.asks('Night has left');
    await a.press('Keep waiting');
    await a.hears('Night has left');
    await b.press('Two players');
    await b.type(code);
    await b.table();
    await some(a, b, 2);
    console.log('gone · Night left, and came back with the same code');
    // An old link, pressed by accident, doesn't cost anybody their seat.
    const link = (code) => new URL(`meridian/?${code}&rooms=${port}`, home).href;
    await b.page.goto(link(old));
    await b.says('There’s no table with that code.');
    await b.press('Back');
    await b.table();
    await agree(a, b);
    await b.page.reload();
    await b.table();
    console.log('gone · an old link led nowhere, and Night was still at the table');
    // Somebody else has a table as well. Whoever sits down there gets up here.
    const c = await person(browser, 'computer', at);
    await c.press('Get a code');
    await b.page.goto(link(await c.code()));
    await Promise.all([b.says('Choose three projects'), c.says('Choose three projects')]);
    await a.asks('Night has left');
    await a.press('Let the computer play on');
    await a.play();
    await a.page.locator('.m-end h2').waitFor();
    await a.press('Back to the title');
    await a.page.locator('.m-big-coin').waitFor();
    assert.equal(await a.game(({ state }) => state.pair.on || !!localStorage.getItem('meridian-seat')), false);
    fine(a, b, c);
  },

  // One of them is in the village, at the table by the cinema. The other one only has the link.
  async village(browser, { port }) {
    const at = { rooms: port },
      a = await person(browser, 'computer', '?play=meridian', at);
    await a.page.locator('.meridian[data-scene=title] .m-big-coin').waitFor();
    await a.press('Two players');
    await a.press('Get a code');
    const b = await person(browser, 'phone', `meridian/?${await a.code()}`, at);
    await Promise.all([a.choose(), b.choose()]);
    await Promise.all([a.table(), b.table()]);
    // Whoever begins ends the turn, and then it's up to the other one.
    const turn = async () => {
      for (let i = 0; i < 150; i++) {
        for (const one of [a, b]) if (await one.button('End your turn').isVisible()) return one;
        await a.page.waitForTimeout(100);
      }
      throw new Error('nobody can move');
    };
    const first = await turn();
    await first.press('End your turn');
    await first.button('End your turn').waitFor({ state: 'hidden' });
    assert.notEqual(await turn(), first);
    // Back in the village, the table is still there.
    await a.press('Menu');
    await a.press('Back to the village');
    await a.page.locator('.meridian').waitFor({ state: 'detached' });
    await b.misses();
    await a.page.goForward();
    await a.table();
    await b.page.locator('.m-rival[data-away]').waitFor({ state: 'detached' });
    // On a page of its own, the way out says where it leads.
    await b.press('Menu');
    await b.button('Go to anthonyfeghaly.com').waitFor();
    fine(a, b);
  },

  // Somebody tries it out without anybody else, with two windows of one browser.
  async alone(browser, { port }) {
    const at = `meridian/?rooms=${port}`,
      a = await person(browser, 'computer', at);
    await a.press('Get a code');
    const code = await a.code(),
      b = await person(browser, 'computer', at, { same: a });
    await b.says('Enter a code');
    await b.type(code);
    await a.says('Night is here');
    await Promise.all([a.choose(), b.choose()]);
    await Promise.all([a.table(), b.table()]);
    await some(a, b, 2);
    const seat = (one) => one.game(({ state }) => state.pair.table.room.seat);
    for (const one of [a, b]) {
      await one.page.reload();
      await one.table();
    }
    await agree(a, b);
    assert.deepEqual([await seat(a), await seat(b)], [0, 1]);
    console.log('alone · two windows, and each of them kept its seat');
    // Somebody comes back after it has ended, and there's another match in it.
    await Promise.all([a.play(), b.play()]);
    await Promise.all([a, b].map(({ page }) => page.locator('.m-end h2').waitFor()));
    await b.page.reload();
    await b.page.locator('.m-end h2').waitFor();
    await b.page.waitForTimeout(1500);
    assert.equal(await b.page.locator('.m-end').count(), 1);
    await b.press('Play again');
    await a.says('Night wants to play again');
    await a.press('Play again');
    await Promise.all([a.says('Choose three projects'), b.says('Choose three projects')]);
    // One window gets up, and looks for another table. The seat in the other window isn't its own.
    await b.press('Back');
    await b.press('Leave');
    await b.press('Two players');
    await b.says('Enter a code');
    await b.press('Back');
    await b.page.locator('.m-big-coin').waitFor();
    await b.page.waitForTimeout(600);
    assert.equal(await b.page.locator('.m-big-coin').count(), 1);
    await a.says('Waiting for Night');
    fine(a, b);
    await a.context.close();
    // The same with the link instead of the code.
    const c = await person(browser, 'computer', at);
    await c.press('Get a code');
    const link = `meridian/?${await c.code()}&rooms=${port}`,
      d = await person(browser, 'computer', link, { same: c });
    await d.asks('You opened this table');
    await d.press('Sit on the other side');
    await Promise.all([c.says('Choose three projects'), d.says('Choose three projects')]);
    fine(c, d);
  },

  // Somebody's phone is in a pocket for a while.
  async away(browser, { port }) {
    const { a, b } = await together(browser, port, ['phone', 'phone'], [{ clock: true }]);
    await some(a, b, 2);
    await b.page.close();
    await a.hears('Night is away');
    await a.page.clock.fastForward(41e3);
    await a.asks('Night is away');
    // It goes away by itself as soon as they're back.
    const c = await person(browser, 'phone', `meridian/?rooms=${port}`, { same: b });
    await c.table();
    await a.page.locator('.m-dialog').waitFor({ state: 'detached' });
    await agree(a, c);
    await some(a, c, 2);
    console.log('away · the match waited');
    await c.page.close();
    await a.hears('Night is away');
    await a.page.clock.fastForward(41e3);
    await a.asks('Night is away');
    await a.press('Keep waiting');
    await a.page.clock.fastForward(5e4);
    await a.page.waitForTimeout(400);
    assert.equal(await a.page.locator('.m-dialog').count(), 0, 'it asks again too soon');
    await a.page.clock.fastForward(45e3);
    await a.asks('Night is away');
    await a.press('Let the computer play on');
    await a.play();
    await a.page.locator('.m-end h2').waitFor();
    fine(a, b, c);
  }
};

(async () => {
  const { serve } = await import('./rooms/server.mjs'),
    asked = (process.env.ONLY || Object.keys(parts).join()).split(','),
    browser = safari ? await webkit.launch() : await chromium.launch({ executablePath: testBrowser(), args: ['--enable-unsafe-swiftshader'] }),
    run = (name) =>
      here.run([], async () => {
        // Out there it takes them longer to notice that somebody's gone.
        const quick = { hold: 3000, grace: 1500 };
        let place = await serve(quick);
        const port = +new URL(place.url).port,
          again = async () => (place = await serve({ ...quick, port }));
        try {
          await parts[name](browser, { port, place, again });
          console.log(`${name} OK`);
        } catch (error) {
          console.error(`${name} went wrong, and this is what they saw:`);
          for (const look of here.getStore()) console.error('  ' + (await look()));
          throw error;
        } finally {
          await place.close();
        }
      });
  try {
    // Two of them at a time, or there are too many pages for one computer. If something goes
    // wrong in one of them, the others still go on.
    const wrong = [];
    await Promise.all(
      [0, 1].map(async () => {
        while (asked.length) await run(asked.shift()).catch((error) => wrong.push(error));
      })
    );
    for (const error of wrong) console.error(error);
    process.exitCode = wrong.length ? 1 : 0;
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
