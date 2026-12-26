// Test the link from the rule log to the card that actually moves.
// node tools/meridian-deck/powers.cjs http://127.0.0.1:8000/
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright-core');
const { testBrowser } = require('../browser.cjs');
(async () => {
  const web = process.env.WEBKIT === '1';
  const browser = web ? await webkit.launch() : await chromium.launch({ executablePath: testBrowser() });
  try {
    const errors = [];
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 180));
    });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(new URL('/tools/meridian-deck/viewer.html', process.argv[2] || 'http://localhost:8000/').href);
    await page.waitForSelector('#hand [data-slot="0"] .m-whole');
    const res = await page.evaluate(async () => {
      const { newMatch, act, EMPTY, PARADE, cannot, clone, projectKey } = await import('/assets/palace/meridian/rules.js');
      const { createBoard } = await import('/assets/palace/meridian/board.js');
      const { createActs } = await import('/assets/palace/meridian/acts.js');
      const { projects, cast, events, letters, deck } = await import('/assets/palace/meridian/cards.js');
      document.getElementById('cabinet').hidden = true;
      const root = document.createElement('div');
      root.className = 'meridian';
      root.dataset.scene = 'table';
      document.body.append(root);
      const board = createBoard({ root });
      // No sounds, confetti or camera work in this test.
      const noop = () => {};
      const acts = createActs({
        root,
        board,
        place: { el: root },
        beams: { ring: noop, confetti: noop, sky: noop },
        sound: { play: noop },
        calm: { matches: false },
        hud: {}
      });
      board.resize(innerWidth, innerHeight);
      board.sit(0);
      // Listen where the player sees the ink. No hooks on the renderer.
      const actions = [],
        issues = [];
      const observer = new MutationObserver((ms) => {
        for (const m of ms)
          for (const n of m.addedNodes)
            if (n.classList?.contains('m-live')) {
              let print = m.target.closest('.m-card'),
                id = print?.dataset.plate;
              actions.push([id, n.dataset.cue, n.querySelectorAll('[data-act]').length, print?.dataset.time]);
            }
      });
      observer.observe(root, { childList: true, subtree: true });
      // Create a new position for each legal ability. The friendly wounded
      // character, the anomaly, and a scheduled event give it possible targets.
      function make(id, p) {
        const offered = [...new Set([id, 'olive', 'olivio', 'co', 'hedit'])].slice(0, 3);
        const S = newMatch({ seed: 104, first: p });
        S.offers[p] = offered;
        S.offers[1 - p] = ['joker', 'studio', 'clawdio'];
        for (const i of [0, 1]) act(S, { do: 'pick', p: i, list: [...S.offers[i]] });
        S.log = [];
        S.bin = [];
        S.deck = deck.map((_, i) => i);
        S.side.forEach((side) => {
          side.hand = [];
          side.light = 6;
        });
        const take = (id) => {
          const idx = S.deck.findIndex((n) => deck[n] === id);
          if (idx < 0) throw Error('missing ' + id);
          return S.deck.splice(idx, 1)[0];
        };
        const who = (id, x = 0, i = p, hurt = 0) => {
          let letter = typeof id === 'number',
            u = take(letter ? 'blob' : id),
            k = letter ? S.loose++ : u;
          S.side[i].lanes[x >> 1].s[x % 2] = { k, u, a: letter ? id : -1, hurt, spent: 0 };
          return k;
        };
        return { S, take, who, mine: S.side[p], them: S.side[1 - p] };
      }
      // Only the relevant part of the log is needed. Advance the game clock
      // past the waits without waiting for each animation in wall-clock time.
      async function perform(before, log, id, cue) {
        acts.forget();
        board.clear();
        acts.set(before);
        const a = actions.length;
        let playing = true,
          t = 0;
        acts.play(log).then(() => (playing = false));
        while (playing && t++ < 70) {
          board.frame(0.16);
          await Promise.resolve();
        }
        await Promise.resolve();
        const live = actions.slice(a);
        if (
          playing ||
          !live.some((x) => x[0] === id && x[1] === cue && x[2] >= 3 && x[3] === (before.now ? 'night' : 'day'))
        )
          issues.push([id, cue, live, log.map((x) => x.t)]);
        return live;
      }
      let count = 0;
      for (let p of [0, 1]) {
        for (const [id, c] of Object.entries({ ...projects, ...cast })) {
          for (let n = 0; n < c.does.length; n++) {
            const { S, take, who, mine, them } = make(projects[id] ? id : 'co', p);
            const k = projects[id] ? projectKey(p, 0) : who(id);
            if (id !== 'wiggy') {
              who(id === 'nova' ? 'optimist' : 'nova', 2, p, 1);
              who(3, 4);
            }
            if (id === 'office') {
              who('steff', 1);
              who('dreamer', 0);
            }
            if (id === 'hedit') mine.lanes[1].hp = 0;

            them.lanes[0].hp = 1;
            who(id === 'frog' ? 'oli' : 'frog', 0, 1 - p);
            who(id === 'intern' ? 'bert' : 'intern', 4, 1 - p, 1);
            them.sky[1] = take('storm');
            S.happened = true;
            mine.played = 2;
            mine.hand = [take(id === 'lucky' ? 'lobster' : 'lucky')];
            const start = clone(S);
            if (cannot(S, k, n)) {
              issues.push([id, n, 'rule', cannot(S, k, n)]);
              continue;
            }
            act(S, { do: 'use', k, n });
            await perform(start, S.log.filter((x) => x.t === 'use').slice(0, 1), id, 'power');
            count++;
          }
        }
        for (const id of ['bert', 'lobster', 'chairman', 'guide', 'steff', 'rowdy', 'pirate', 'oli']) {
          const { S, take, who, mine } = make('co', p);
          const u = take(id);
          mine.hand = [u];
          if (id === 'steff') mine.lanes[1].hp = 1;
          if (id === 'pirate') mine.lanes[0].hp = 0;
          const start = clone(S);
          act(S, { do: 'play', u, at: 0 });
          await perform(
            start,
            S.log.filter((e) => e.t === 'play' || e.t === 'join'),
            id,
            id === 'pirate' || id === 'oli' ? 'trait' : 'arrive'
          );
          count++;
        }
        for (const id of ['atlas', 'chairman', 'dreamer']) {
          const { S, take, who, mine } = make('co', p);
          who(id);
          const k = who('frog', 2);
          const u = take('storm');
          mine.hand = [u];
          const start = clone(S);
          const move = id === 'dreamer' ? { do: 'event', u } : { do: 'use', k, n: id === 'chairman' ? 1 : 0 };
          act(S, move);
          await perform(
            start,
            S.log.filter((e) => e.t === 'book' || e.t === 'use'),
            id,
            'trait'
          );
          count++;
        }
        for (const [id, c] of Object.entries(events)) {
          const { S, take, who, mine } = make('co', p),
            u = take(id);
          mine.hand = [u];
          who('dreamer');
          const start = clone(S);
          act(S, { do: 'event', u });
          await perform(
            start,
            S.log.filter((x) => x.t === 'book' || x.t === 'event'),
            id,
            'resolve'
          );
          count++;
        }
        const { S, mine } = make('co', p);
        mine.sky[0] = PARADE;
        const P = clone(S);
        P.side[p].sky[0] = EMPTY;
        await perform(S, [{ t: 'parade', p, S: P }], 'parade', 'resolve');
        count++;
        // The Parade and letter payloads are public table events. Give the
        // renderer every letter explicitly instead of waiting for shuffled draws.
        for (const [a] of letters.entries()) {
          const { S, who } = make('co', p),
            start = clone(S);
          const k = who(a);
          await perform(start, [{ t: 'join', p, k, u: -1, a, S }], 'letter' + a, 'anomaly');
          count++;
        }
        for (const id of ['course', 'wrapped']) {
          const { S, take, mine } = make(id, p);
          if (id === 'course') {
            const u = take('nova');
            mine.hand = [u];
            const start = clone(S);
            act(S, { do: 'play', u, at: 0 });
            await perform(start, S.log, id, 'discount');
          } else {
            S.deck = S.deck.slice(0, 12);
            const start = clone(S);
            act(S, { do: 'draw' });
            await perform(
              start,
              S.log.filter((e) => e.t === 'over'),
              id,
              'eleven'
            );
          }
          count++;
        }
      }
      observer.disconnect();
      acts.forget();
      board.clear();
      return { count, issues: issues.slice(0, 15), parts: new Set(actions.map((x) => x[0])).size, tested: actions.length };
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(res.issues, []);
    assert.equal(res.count, 196);
    assert.equal(res.parts, 85);
    console.log(res.count, 'table cues across', res.parts, 'cards OK');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 1000));
  process.exitCode = 1;
});
