// Play Meridian on the real page: there by the map, a few turns, out in the
// middle of a match, back in to carry on, and there again by its own address.
// node tools/meridian-check.cjs http://localhost:8000/  (or a local HTML file)
// WEBKIT=1 plays it in Safari's engine.
const { chromium, webkit } = require('playwright-core');
const { testBrowser } = require('./browser.cjs');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = process.argv[2] || 'http://localhost:8000/';
const url = URL.canParse(path) ? new URL(path) : pathToFileURL(path);
const local = url.protocol === 'file:',
  safari = process.env.WEBKIT === '1';
const start = { room: 'patio', x: 9.2, z: 21, yaw: 0.8, pitch: 0 };

// On every card the figure is what you see first, what a card is thrown away for is in
// the corner on the right, nothing sticks out, every number can be read, and the name is
// below its picture or beside it, never on it.
const untidy = (page) =>
  page.evaluate(() => {
    const found = [],
      box = (el) => el.getBoundingClientRect();
    for (const card of document.querySelectorAll('.m-thing :is(.m-tile,.m-small):not([data-kind=letter])')) {
      // A damaged card lies a little askew, and the box around something askew is too large.
      card.style.rotate = 'none';
      const name = card.querySelector('.m-name').textContent,
        all = box(card),
        chit = card.querySelector('.m-chit');
      if (card.dataset.kind === 'character' && box(card.querySelector('.m-pic img')).height < all.height * (chit ? 0.45 : 0.7)) found.push(name + ' is too small to see');
      if (chit && (box(chit).width < all.width / 4 || box(chit).top > all.top + all.height / 5 || box(chit).right > all.right + 3)) found.push(name + ' has its corner in the wrong place');
      const print = box(card.querySelector('.m-pic')),
        title = box(card.querySelector('.m-name'));
      if (title.top < print.bottom - 0.5 && title.left < print.right + 3) found.push(name + ' runs into its picture');
      for (const el of card.querySelectorAll('.m-name, .m-line')) if (box(el).left < all.left - 3 || box(el).right > all.right + 3 || box(el).bottom > all.bottom + 3) found.push(`${name}: “${el.textContent}” sticks out`);
      for (const el of card.querySelectorAll('.m-lines .m-disc')) {
        const size = (box(el).width * parseFloat(getComputedStyle(el.querySelector('text')).fontSize)) / 100;
        if (size && size < 7) found.push(`${name}: its ${el.textContent} is only ${size.toFixed(1)} px`);
      }
      if (/damag|discard|destroy|front/i.test([...card.querySelectorAll('.m-few')].map((el) => el.textContent).join(' ').replace('damaged', ''))) found.push(name + ' says in words what its sign says');
      card.style.rotate = '';
    }
    return found;
  });

async function check(browser, touch) {
  const page = await browser.newPage({
    viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    hasTouch: touch,
    isMobile: touch,
    offline: local && !safari
  });
  const errors = [],
    { keyboard } = page;
  page.setDefaultTimeout(20000);
  page.on('pageerror', (error) => errors.push(error.message));
  // The server that knows who else is out in the village doesn't have to run for this.
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('/village') && errors.push(m.text() + ' ' + m.location().url));
  if (local)
    page.on('request', (req) => {
      if (/^https?:/.test(req.url())) errors.push('Requested ' + req.url());
    });
  await page.addInitScript((pose) => {
    if (top === window && !history.state && !location.search) history.replaceState({ palaceRoom: 'patio', freePose: pose }, '');
  }, start);

  const press = (what) => (touch ? what.tap() : what.click()),
    act = (selector) => press(page.locator(selector).first());
  const state = () =>
    page.evaluate(() => ({ playing: document.getElementById('palace').dataset.playing || null, query: location.search, title: document.title, games: document.querySelectorAll('.meridian').length }));
  const seated = () => page.locator('#palace[data-playing=meridian] .meridian[data-scene=title] .m-big-coin').waitFor();
  const outside = async () => {
    await page.waitForFunction(() => !('playing' in document.getElementById('palace').dataset));
    await page.waitForFunction(() => !document.querySelector('.oli-camera-lock[open], .meridian'));
  };
  // Wait for your move. A card can ask something first, and any answer will do, unless it
  // would lose the match. The game asks about that once more, and then it's the next one.
  // A press on the table hurries the other side along.
  const yours = () =>
    page.evaluate(async () => {
      const wait = (ms) => new Promise((done) => setTimeout(done, ms)),
        root = document.querySelector('.meridian'),
        all = (q) => [...root.querySelectorAll(q)].filter((b) => b.getClientRects().length && !b.disabled),
        end = performance.now() + 60000;
      let n = 0;
      while (performance.now() < end) {
        if (root.dataset.scene === 'over') return 'over';
        const [no] = all('.m-dialog[data-kind=ask] .m-after button');
        if (no) no.click(), n++;
        const [answer] = all('.m-answers .m-choice'),
          free = root.querySelector('.m-dial').getAttribute('aria-label') === 'End your turn';
        if (free && !answer) return 'yours';
        const lit = all(':is(.m-lane,.m-slot,.m-ring,.m-thing)[data-lit]:not([data-lit=soft])');
        (answer || lit[n % lit.length] || root).click();
        await wait(120);
      }
      throw new Error('stuck at: ' + root.querySelector('.m-words-of-it').textContent);
    });
  // Where something is, once it has stopped moving.
  const landed = async (what) => {
    let last;
    for (;;) {
      const { x, y, width, height } = await what.boundingBox();
      if (last === [x, y].join()) return [x + width / 2, y + Math.min(height / 2, 40)];
      last = [x, y].join();
      await page.waitForTimeout(90);
    }
  };
  const table = () => page.evaluate(() => [...document.querySelectorAll('.meridian button.m-thing')].map((b) => b.getAttribute('aria-label')).sort());
  // Your projects, in the order they lie on the table.
  // By its whole name, since one of them is called co.
  const project = (name) => page.locator('.m-thing[data-time=day]:has(.m-tile[data-kind=project])').filter({ has: page.locator(`.m-name:text-is(${JSON.stringify(name)})`) });
  const order = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.m-thing[data-time=day] .m-tile[data-kind=project] .m-name')]
        .map((el) => [el.closest('.m-thing').getBoundingClientRect(), el.textContent])
        .sort(([a], [b]) => a.x + a.y - b.x - b.y)
        .map(([, name]) => name)
    );
  const becomes = async (list, what) => {
    let now;
    for (let i = 0; i < 40; i++) {
      now = await order();
      if (now.join() === list.join()) return;
      await page.waitForTimeout(100);
    }
    assert.deepEqual(now, list, what);
  };
  // A finger. In Safari's engine nothing out here can drag one, so there it's made of events.
  const session = touch && !safari && (await page.context().newCDPSession(page)),
    finger = (type, x, y) =>
      session
        ? session.send('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[type], touchPoints: type === 'up' ? [] : [{ x, y }] })
        : page.evaluate(
            ([type, x, y]) => {
              if (type === 'down') window.held = document.elementFromPoint(x, y);
              window.held.dispatchEvent(new PointerEvent('pointer' + type, { bubbles: true, cancelable: true, isPrimary: true, pointerType: 'touch', pointerId: 9, clientX: x, clientY: y }));
            },
            [type, x, y]
          );
  const drag = async (card, onto) => {
    const from = await landed(card),
      to = await landed(onto);
    if (touch) await finger('down', ...from);
    else await page.mouse.move(...from), await page.mouse.down();
    for (let i = 1; i <= 8; i++) {
      const at = from.map((v, n) => v + ((to[n] - v) * i) / 8);
      if (touch) await finger('move', ...at);
      else await page.mouse.move(...at);
      await page.waitForTimeout(16);
    }
    if (touch) await finger('up', ...to);
    else await page.mouse.up();
  };

  // An open card is put away with a key, and on a phone it's pulled down.
  const reader = page.locator('.m-reader[data-pinned]:not([hidden])');
  const close = async () => {
    if (touch) {
      const at = await landed(page.locator('.m-reader[data-pinned] .m-whole'));
      await finger('down', ...at);
      for (let i = 1; i <= 5; i++) {
        await finger('move', at[0], at[1] + i * 24);
        await page.waitForTimeout(16);
      }
      await finger('up', at[0], at[1] + 120);
    } else await keyboard.press('Escape');
    await reader.waitFor({ state: 'hidden' });
  };


  await page.goto(url.href);
  await page.waitForSelector('#palace[data-phase=ready][data-free-walk]');
  await page.locator('#launch').waitFor({ state: 'hidden' });

  // There by the map.
  await act('.grounds-map summary');
  await act('.plan-game[data-game=meridian]');
  await seated();
  assert.deepEqual(await state(), { playing: 'meridian', query: local ? '' : '?play=meridian', title: 'Meridian', games: 1 });

  // Up and down again before the picture has gone. The new one stays.
  if (!touch) {
    await page.goBack();
    await page.waitForFunction(() => !('playing' in document.getElementById('palace').dataset));
    await page.goForward();
    await seated();
    await page.waitForTimeout(700);
    assert.equal(await page.locator('.meridian .m-big-coin').count(), 1, 'one title, with its button');
  }

  // Three projects out of seven.
  await act('.m-big-coin');
  await page.locator('.m-offer').nth(6).waitFor();
  assert.equal(await page.locator('.m-offer').count(), 7);
  assert.ok(await page.locator('.m-go').isDisabled(), 'three have to be chosen first');
  for (const i of [0, 3, 6]) await press(page.locator('.m-offer').nth(i));
  await act('.m-go:not(:disabled)');
  await page.locator('.meridian[data-scene=table]').waitFor();
  assert.equal(await yours(), 'yours');

  // Cards in play can stand wherever you like. One project is dragged to another lane,
  // and another one is sent there from its open card.
  const [a, b, c] = await order();
  await drag(project(a), project(c));
  await becomes([c, b, a], 'the two that changed lanes');
  await press(project(b));
  await act('.m-reader[data-pinned] .m-moves');
  await press(project(a));
  await becomes([c, a, b], 'the two that changed lanes from an open card');

  const hand = page.locator('button.m-thing:has(.m-small)');
  // A slow phone sends the click of a tap late, when a card has opened where the finger was.
  // It isn't meant for that card, and least of all for the corner that throws it away. Some
  // browsers say that such a click is no press.
  if (touch) for (const detail of [1, 0]) {
    const cards = await hand.count();
    await page.evaluate(async ([x, y, detail]) => {
      const send = (type, el, detail = 0) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 7, clientX: x, clientY: y, detail }));
      const under = document.elementFromPoint(x, y);
      send('pointerdown', under);
      send('pointerup', under);
      await new Promise((done) => setTimeout(done, 400));
      send('click', document.querySelector('.m-reader[data-pinned] button.m-chit'), detail);
      await new Promise((done) => setTimeout(done, 400));
    }, [...(await landed(hand.last())), detail]);
    assert.equal(await hand.count(), cards, `the tap that opens a card never throws it away, with ${detail} presses`);
    assert.ok(await reader.isVisible(), `the card stays open, with ${detail} presses`);
    await close();
  }
  if (touch) {
    // The hand answers a finger on a short phone too. The corner a card is thrown away with
    // comes up from below, and the tap that opens the card may never press it on the way.
    const cards = await hand.count(),
      tap = async (x, y) => {
        await page.touchscreen.tap(x, y);
        await page.waitForTimeout(150);
        const { width, height } = page.viewportSize();
        assert.equal(await hand.count(), cards, `a tap on a card in the hand only opens it, at ${width} by ${height}`);
        await reader.waitFor({ timeout: 4000 }).catch(() => assert.fail(`a card in the hand can't be opened at ${width} by ${height}`));
      };
    for (const [width, height] of [[375, 667], [360, 640], [320, 568], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      await tap(...(await landed(hand.last())));
      const corner = await page.locator('.m-reader[data-pinned] .m-chit').first().boundingBox();
      await close();
      await landed(hand.last());
      const last = await hand.last().boundingBox();
      for (let y = last.y + 10; y < Math.min(height - 3, last.y + last.height); y += 22) {
        await tap(Math.min(corner.x + corner.width / 2, last.x + last.width - 5), y);
        await close();
      }
      assert.deepEqual(await untidy(page), [], `the cards at ${width} by ${height}`);
    }
  }

  // A few turns, with whatever is in the hand.
  let played = 0;
  for (let turn = 0; turn < 3; turn++) {
    assert.equal(await yours(), 'yours');
    for (let i = (await hand.count()) - 1, done = false; i >= 0 && !done; i--) {
      const at = await landed(hand.nth(i));
      if (touch) await page.touchscreen.tap(...at);
      else await page.mouse.click(...at);
      await reader.waitFor();
      // All of it can be reached, also when it stands right at the bottom.
      await page.waitForFunction(() => !document.querySelector('.m-reader[data-pinned]').getAnimations().length);
      const { width, height } = page.viewportSize(),
        out = await page.locator('.m-reader[data-pinned]').evaluate((el, [w, h]) => [...el.querySelectorAll('.m-whole, button:not(.m-hidden)')].filter((b) => {
          const r = b.getBoundingClientRect();
          return r.left < -1 || r.right > w + 1 || r.bottom > h + 1;
        }).map((b) => b.getAttribute('aria-label') || 'the card'), [width, height]);
      if (!touch) assert.deepEqual(out, [], 'half out of the window');
      const place = page.locator('.m-slot[data-lit]:not([data-lit=soft])').first();
      done = (await place.count()) > 0;
      if (done) {
        await press(place);
        played++;
        await reader.waitFor({ state: 'hidden' });
      } else await close();
    }
    assert.equal(await yours(), 'yours');
    if (touch) await act('.m-dial');
    else await keyboard.press('e');
    await page.waitForFunction(() => document.querySelector('.m-dial').getAttribute('aria-label') !== 'End your turn');
  }
  assert.equal(await yours(), 'yours');
  assert.ok(played, 'a character on the table');
  assert.deepEqual(await untidy(page), [], 'the cards after a few turns');

  // Whatever the table says, it covers nothing, in a window of any shape.
  if (!touch) {
    const { width, height } = page.viewportSize();
    for (const [w, h] of [[590, 702], [700, 710], [710, 600], [800, 702], [900, 560], [640, 480], [390, 700]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(300);
      const trouble = await page.evaluate(() => {
        const words = document.querySelector('.m-words-of-it'),
          said = [...words.childNodes],
          over = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1,
          found = [];
        words.replaceChildren('Choose which of your projects Rowdy takes the damage for, or leave it where it is and carry on.');
        const box = words.getBoundingClientRect();
        if (box.left < 0 || box.right > innerWidth || box.top < 0) found.push('it sticks out');
        for (const b of document.querySelectorAll('.m-corner button, .m-rival, .m-dial, .m-deck, .m-bin, .m-ring, .m-lantern, .m-thing :is(.m-tile,.m-orb)'))
          if (b.getClientRects().length && over(box, b.getBoundingClientRect())) found.push('it covers ' + (b.getAttribute('aria-label') || b.className));
        words.replaceChildren(...said);
        return found;
      });
      assert.deepEqual(trouble, [], `the sentence at ${w} by ${h}`);
      assert.deepEqual(await untidy(page), [], `the cards at ${w} by ${h}`);
    }
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
  }

  // Out in the middle of it, and in again.
  const left = await table();
  await page.goBack();
  await outside();
  const back = await state();
  assert.deepEqual([back.playing, back.query, back.games], [null, '', 0], 'nothing of the game stays behind');
  await page.goForward();
  await seated();
  assert.equal(await page.locator('.m-big-coin').textContent(), 'Carry on');
  await act('.m-big-coin');
  await page.locator('.meridian[data-scene=table]').waitFor();
  // A card stays under the pointer, even while the table is still being laid.
  if (!touch) {
    const card = page.locator('.m-thing[data-time=day]:not([data-gone]):has(.m-tile[data-kind=project])').first(),
      middle = async () => {
        const { x, y, width, height } = await card.boundingBox();
        return [x + width / 2, y + height / 2];
      },
      [x, y] = await middle();
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 6; i++) await page.mouse.move(x + 20 * i, y - 12 * i);
    const now = await middle();
    await page.mouse.move(x, y);
    await page.mouse.up();
    assert.ok(Math.hypot(now[0] - x - 120, now[1] - y + 72) < 6, `the card follows the pointer: it is at ${now.map(Math.round)} and not at ${Math.round(x + 120)},${Math.round(y - 72)}`);
  }
  assert.equal(await yours(), 'yours');
  assert.deepEqual(await table(), left, 'the match is where it was left');

  // Out through the menu this time.
  await act('.m-tool[aria-label=Menu]');
  await press(page.locator('.m-dialog[open] button', { hasText: 'Back to the village' }));
  await outside();
  assert.equal((await state()).playing, null);

  assert.deepEqual(errors, []);
  console.log((touch ? 'Phone' : 'Computer') + ` · by the map, cards moved, three turns and ${played} characters, out and in again OK`);
  await page.goto('about:blank');
  await page.close();
}

// Straight there by its address, on a connection so slow that the town takes its
// time. Nobody waits for it: the title opens, and the town comes in later.
async function straight(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } }),
    town = () => page.evaluate(() => [...document.querySelectorAll('.m-town')].map((x) => (x.naturalWidth ? getComputedStyle(x).opacity : '0')).join());
  let deliver;
  const later = new Promise((done) => (deliver = done));
  await page.route(/meridian\/art\/(title|tall)-/, async (route) => (await later, route.continue()));
  await page.goto(new URL('/?play=meridian', url).href);
  await page.locator('#palace[data-playing=meridian] .meridian[data-scene=title] .m-big-coin').waitFor();
  assert.equal(await page.title(), 'Meridian');
  // Pictures can't be held back in Safari's engine. There it only has to open.
  if (!safari) assert.equal(await town(), '0,0');
  deliver();
  await page.waitForFunction(() => [...document.querySelectorAll('.m-town')].every((x) => x.naturalWidth && getComputedStyle(x).opacity === '1'));
  console.log('By its address · opens without waiting for the town OK');
  await page.close();
}

// A match in the middle of your turn, with the cards that have the most signs. One of them
// lends something to do to everybody next to it.
async function busyTable() {
  const { EMPTY, act, kindOf, newMatch } = await import('../assets/palace/meridian/rules.js'),
    { pack } = await import('../assets/palace/meridian/desk.js'),
    S = newMatch({ seed: 80, first: 0 }),
    used = new Set(),
    take = (id) => {
      const u = Array.from({ length: 66 }, (_, i) => i).find((i) => kindOf(i) === id && !used.has(i));
      used.add(u);
      return u;
    };
  S.offers = [['brain', 'olive', 'course'], ['bondie', 'openclaw', 'voice']];
  for (const p of [0, 1]) act(S, { do: 'pick', p, list: S.offers[p] });
  [['chairman', 'intern', 'dreamer', 'frog', 'atlas', 'blob'], ['guide', 'oli', 'creed', 'intern', 'lobster', 'blob']].forEach((list, p) =>
    list.forEach((id, i) => {
      const u = take(id);
      S.side[p].lanes[i >> 1].s[i % 2] = { k: u, u, a: -1, hurt: 0, spent: 0 };
    })
  );
  S.side[0].hand = ['frog', 'creed', 'guide', 'pirate', 'aurora'].map(take);
  S.side[1].hand = [];
  S.side[1].sky = [EMPTY, take('storm'), EMPTY];
  S.bin = ['lion', 'checker'].map(take);
  S.deck = S.deck.filter((u) => !used.has(u));
  S.log = [];
  return JSON.stringify({ match: { S: pack(S), game: { mode: 'cpu', level: 0, names: ['You', 'Night'] }, tale: [], stats: { parades: 0, events: 0, letters: [] } } });
}
async function sitDown(browser, touch, saved) {
  const page = await browser.newPage({ viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 }, hasTouch: touch, isMobile: touch });
  page.setDefaultTimeout(20000);
  if (saved) await page.addInitScript((saved) => localStorage.setItem('meridian', saved), saved);
  await page.goto(new URL('/?play=meridian', url).href);
  await page.locator('.m-big-coin').waitFor();
  return page;
}

// All of those cards, in the windows with the least room.
async function crowded(browser) {
  const page = await sitDown(browser, true, await busyTable());
  await page.locator('.m-big-coin').tap();
  await page.locator('.meridian[data-scene=table]').waitFor();
  await page.waitForTimeout(1500);
  for (const [width, height] of [[390, 844], [375, 667], [360, 640], [320, 568], [844, 390], [667, 375]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(500);
    assert.equal(await page.locator('.m-thing .m-tile').count(), 18);
    assert.deepEqual(await untidy(page), [], `the widest cards at ${width} by ${height}`);
  }
  console.log('The cards with the most signs · six phones, every number can be read OK');
  await page.close();
}

// Cards speak in signs. Press one, or point at it, and it explains itself in whole
// sentences, wherever it is and whatever is going on.
async function explained(browser, touch) {
  let page;
  const press = (what) => (touch ? what.tap() : what.click()),
    // Only a mouse that moves is pointing at something.
    point = async (what) => {
      const { x, y, width, height } = await what.boundingBox();
      await page.mouse.move(x + width * 0.4, y + height * 0.3);
      await page.mouse.move(x + width * 0.5, y + height * 0.4, { steps: 4 });
      await page.waitForTimeout(700);
    },
    away = async () => {
      await page.mouse.move(3, 3, { steps: 2 });
      await page.waitForTimeout(400);
    },
    // The sentences on a card that can be read right now. One with a lot to say can be
    // larger than its place.
    told = (card) =>
      card.evaluateAll((cards) =>
        cards.flatMap((el) => {
          const all = (el.querySelector('.m-whole') || el).getBoundingClientRect();
          return [...el.querySelectorAll('.m-full, .m-notes li')]
            .filter((x) => {
              const { width, height, top, bottom } = x.getBoundingClientRect();
              return width > 60 && height > 9 && top > all.top && bottom < all.bottom + 1 && bottom <= innerHeight + 1;
            })
            .map((x) => x.textContent);
        })
      ),
    explains = async (card, what) => {
      await page.waitForTimeout(400);
      const list = await told(card);
      assert.ok(list.length && list.every((s) => /[.]$/.test(s)), `${what} explains itself: ${JSON.stringify(list)}`);
    },
    // Signs, until you point at it or press it. `where` is what you read then.
    tells = async (card, what, where = card) => {
      assert.deepEqual(await told(where), [], `${what} has only signs at first`);
      if (!touch) {
        await point(card);
        await explains(where, `${what}, pointed at,`);
        await away();
        assert.deepEqual(await told(where), [], `${what} is quiet again after that`);
      }
      await press(card);
      await explains(where, what);
    };

  // On the pages, and while you choose.
  page = await sitDown(browser, touch);
  const lifted = () => page.locator('.m-lift .m-whole');
  await press(page.locator('.m-pill', { hasText: 'All the cards' }));
  for (const tab of ['Projects', 'Characters', 'Events', 'Anomalies']) {
    await press(page.locator('.m-dialog [role=tab]', { hasText: tab }));
    const small = tab === 'Anomalies',
      [first, second] = [0, 1].map((i) => page.locator('.m-dialog .m-shelf > button').nth(i));
    await tells(first, `the first of the ${tab}`, small ? lifted() : first);
    // It stays. A small one makes room for the next one.
    if (!touch) await away();
    await explains(small ? lifted() : first, `the first of the ${tab}, once pressed,`);
    if (small) await press(first);
    await tells(second, `the second of the ${tab}`, small ? lifted() : second);
    if (small) await press(second);
    else await press(first);
    if (!touch) await away();
    await page.waitForTimeout(400);
    assert.deepEqual(await told(small ? lifted() : first), [], 'another press puts the words away');
  }
  // What's open closes before the page does.
  await press(page.locator('.m-dialog .m-shelf > button').first());
  await lifted().waitFor();
  await page.keyboard.press('Escape');
  await lifted().waitFor({ state: 'detached' });
  assert.ok(await page.locator('.m-dialog').isVisible());
  await press(page.locator('.m-dialog .m-shut'));
  await press(page.locator('.m-big-coin'));
  const offer = page.locator('.m-offer');
  await offer.nth(6).waitFor();
  await page.waitForTimeout(1200);
  for (const i of [0, 3, 6]) await tells(offer.nth(i), `project ${i + 1} of the seven`);
  // That's three. A fourth one can be read as well, but you don't get it.
  await tells(offer.nth(1), 'a fourth project');
  assert.deepEqual(await offer.evaluateAll((all) => all.map((el) => +(el.getAttribute('aria-pressed') === 'true'))), [1, 0, 0, 1, 0, 0, 1]);
  await page.close();

  // On the table.
  const pinned = () => page.locator('.m-reader[data-pinned]:not([hidden]) .m-whole'),
    glance = () => page.locator('.m-reader:not([data-pinned]):not([hidden]) .m-whole'),
    on = (time, what) => page.locator(`button.m-thing[data-time=${time}]:has(${what})`),
    play = async () => {
      page = await sitDown(browser, touch, await busyTable());
      await press(page.locator('.m-big-coin'));
      await page.locator('.meridian[data-scene=table]').waitFor();
      await page.waitForTimeout(1500);
    },
    points = async (thing, what) => {
      if (touch) return;
      await point(thing);
      assert.equal(await glance().count(), 1, `${what} opens when you point at it`);
      await explains(glance(), `${what}, pointed at,`);
      await away();
      assert.equal(await glance().count(), 0, `${what} closes again after that`);
    },
    // A finger can’t point without pressing, so it stays where it is for a moment.
    holds = async (thing, what) => {
      if (!touch) return;
      const { x, y, width, height } = await thing.boundingBox(),
        finger = (type) =>
          page.evaluate(
            ([type, clientX, clientY]) => {
              if (type === 'pointerdown') window.under = document.elementFromPoint(clientX, clientY);
              window.under.dispatchEvent(new PointerEvent(type, { clientX, clientY, pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true }));
            },
            [type, x + width * 0.3, y + height * 0.5]
          );
      await finger('pointerdown');
      await page.waitForTimeout(700);
      assert.equal(await glance().count(), 1, `${what} opens under a finger`);
      await explains(glance(), `${what}, held,`);
      await finger('pointerup');
      await page.waitForTimeout(500);
      assert.equal(await glance().count(), 0, `${what} closes as the finger lifts`);
    },
    opens = async (thing, what) => {
      await press(thing);
      await pinned().waitFor();
      await explains(pinned(), what);
    },
    shuts = async () => {
      await page.locator('.m-reader .m-close').first().evaluate((b) => b.click());
      await pinned().waitFor({ state: 'hidden' });
      if (!touch) await away();
    },
    light = () => page.locator('.m-purse .m-lights').getAttribute('aria-label');
  await play();
  const had = await light(),
    mine = () => on('day', '.m-tile[data-kind=character]').first(),
    theirs = () => on('night', '.m-tile[data-kind=character]').first();
  await points(mine(), 'a character of yours');
  await holds(mine(), 'a character of yours');
  await holds(theirs(), 'one of Night’s');
  await opens(mine(), 'a character of yours');
  // Another one can be read next to it.
  await points(theirs(), 'one of Night’s, next to an open card,');
  assert.equal(await pinned().count(), 1);
  // It's open to be read, so another press puts it away again and does nothing else.
  await page.waitForTimeout(600);
  if (!touch) {
    await mine().click();
    await pinned().waitFor({ state: 'hidden' });
    assert.equal(await light(), had, 'nothing was used');
    await away();
  } else await shuts();
  for (const [thing, what] of [
    [theirs(), 'one of Night’s'],
    [on('night', '.m-tile[data-kind=project]').first(), 'a project of Night’s'],
    [on('night', '.m-orb').first(), 'an event in the sky']
  ]) {
    await points(thing, what);
    await opens(thing, what);
    await shuts();
  }
  const held = page.locator('button.m-thing:has(.m-small)').last(),
    last = await held.boundingBox();
  await points(held, 'a card in your hand');
  await holds(held, 'a card in your hand');
  await (touch ? page.touchscreen : page.mouse)[touch ? 'tap' : 'click'](last.x + last.width / 2, last.y + 30);
  await pinned().waitFor();
  await explains(pinned(), 'a card in your hand');
  await shuts();
  await points(page.locator('.m-bin'), 'the card on top of the discards');
  await press(page.locator('.m-bin'));
  await tells(page.locator('.m-dialog .m-shelf > button').first(), 'a card that was discarded', lifted());
  await press(page.locator('.m-dialog .m-shut'));

  // While Night plays as well. It waits until you've finished reading.
  const labels = () => page.evaluate(() => [...document.querySelectorAll('.meridian button.m-thing, .m-dial, .m-words-of-it')].map((b) => b.getAttribute('aria-label') || b.textContent).join());
  await press(page.locator('.m-dial'));
  await page.waitForFunction(() => /Night/.test(document.querySelector('.m-dial').getAttribute('aria-label')));
  await opens(on('night', '.m-tile[data-kind=project]').first(), 'a card during Night’s turn');
  await page.waitForTimeout(1200);
  const then = await labels();
  await points(mine(), 'one of yours during Night’s turn');
  await page.waitForTimeout(touch ? 2500 : 1000);
  assert.equal(await labels(), then, 'Night waits while you read');
  await shuts();
  await page.waitForFunction((then) => [...document.querySelectorAll('.meridian button.m-thing, .m-dial, .m-words-of-it')].map((b) => b.getAttribute('aria-label') || b.textContent).join() !== then, then);
  await page.close();

  // And while you choose a card for something.
  if (!touch) {
    await play();
    await on('day', '.m-tile[data-plate=blob]').click();
    await pinned().locator('button.m-row[data-go]').first().click();
    await page.locator('button.m-thing[data-lit][data-time=day]').first().waitFor();
    await away();
    await points(mine(), 'one of yours, while you choose,');
    await points(theirs(), 'one of Night’s, while you choose,');
    await page.close();
  }
  console.log((touch ? 'Phone' : 'Computer') + ' · every card explains itself, wherever it is OK');
}

(async () => {
  const browser = safari
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: testBrowser(),
        args: ['--enable-unsafe-swiftshader']
      });
  try {
    await Promise.all([
      check(browser, false),
      check(browser, true),
      !local && straight(browser).then(() => explained(browser, false)),
      !local && crowded(browser).then(() => explained(browser, true))
    ]);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
