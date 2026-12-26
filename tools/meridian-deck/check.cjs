// Exercise the exact HTML we'll give to a player. No injected game state.
// node tools/meridian-deck/check.cjs '/path/to/the exported deck.html'
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium, webkit } = require('playwright-core');
const { testBrowser } = require('../browser.cjs');
const engine = process.env.WEBKIT === '1' ? webkit : chromium;
const url = pathToFileURL(process.argv[2]);

async function check() {
  const browser = await engine.launch(engine === chromium ? { executablePath: testBrowser() } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 848 }, offline: engine === chromium });
    // WebKit's offline switch blocks even the initial file URL.
    if (engine === webkit) await page.route(/^https?:/, (r) => r.abort());
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text().slice(0, 250));
    });
    page.on('request', (r) => {
      if (!/^(data|blob):/.test(r.url()) && r.url() !== url.href) errors.push(r.url().slice(0, 160));
    });
    await page.goto(url.href);
    await page.waitForSelector('#hand [data-slot="0"] [data-plate=olivio]');
    await page.evaluate(() => document.fonts.ready);
    await page.click('#browse');
    const names = await page.locator('#library .mini').evaluateAll((list) => list.map((x) => x.dataset.id));
    assert.equal(names.length, 85);
    await page.locator('#library .mini').first().click();

    // Inspect each issued face, including both tracks for cards that have two
    // powers. The live SVG should be in the very same window as the print.
    for (const hour of ['day', 'night']) {
      if (hour === 'night') await page.click('#hours [data-p="1"]');
      await page.waitForTimeout(810);
      const total = await page.evaluate(
        async ({ ids, hour }) => {
          const get = (id) => document.getElementById(id);
          let total = 0;
          const frame = () => new Promise((done) => requestAnimationFrame(done));
          for (const id of ids) {
            const face = document.querySelector('#hand [data-slot="0"]:not([data-spare]) .m-card');
            const ensure = (ok, why) => {
              if (!ok) throw Error(id + ' · ' + hour + ' · ' + why);
            };
            ensure(face.dataset.plate === id && face.dataset.time === hour, 'wrong face');
            const pic = face.querySelector('.m-pic'),
              img = pic.querySelector('img');
            await img.decode();
            ensure(img.naturalWidth && pic.clientHeight > 0, 'blank portrait');
            ensure(face.scrollHeight <= face.clientHeight + 2, 'printed text overflows');
            for (const button of [get('power'), get('second')].filter((b) => !b.hidden)) {
              button.click();
              const live = pic.querySelector('.m-live');
              ensure(live && pic.querySelectorAll('.m-live').length === 1, 'wrong number of impressions');
              ensure(live.clientWidth === img.clientWidth && live.clientHeight === img.clientHeight, 'moved picture');
              const actors = [...live.querySelectorAll('[data-act]')].flatMap((el) => el.getAnimations());
              ensure(actors.length >= 3, 'no scene');
              for (const a of actors) {
                a.pause();
                a.currentTime = a.effect.getTiming().duration * 0.47;
              }
              ensure(
                actors.some((a) => {
                  const css = getComputedStyle(a.effect.target);
                  return css.transform !== 'none' || css.opacity !== '1';
                }),
                'empty movement at midpoint'
              );
              total++;
            }
            get('explain').click();
            const guide = get('guide');
            ensure(guide.scrollHeight <= guide.clientHeight + 2, 'reading view is cut off');
            for (const replay of guide.querySelectorAll('.line-replay:not([data-cue=power])')) {
              replay.click();
              const player = guide.querySelector('.m-live');
              ensure(player?.dataset.cue === replay.dataset.cue, 'the wrong line played');
              const accent = player.querySelector('[data-act=accent]');
              ensure(accent?.getAnimations().length === 1, 'secondary movement missing');
              total++;
            }
            guide.close();
            get('next').click();
            ensure(!pic.querySelector('.m-live'), 'live ink left on previous card');
            // Let requests for the just-dealt card settle before the next Replay.
            await frame();
          }
          return total;
        },
        { ids: names, hour }
      );
      assert.equal(total, 98);
      console.log(hour, total, 'performances and', names.length, 'prints OK');
    }

    const initial = await page.locator('#count').textContent();
    await page.click('#sequence');
    await page.waitForFunction((id) => document.querySelector('#count').textContent !== id, initial);
    await page.click('#sequence');
    assert.equal(await page.locator('#sequence').getAttribute('aria-pressed'), 'false');
    await page.click('#flip');
    await page.waitForSelector('#hand [data-slot="0"] .m-back');
    await page.click('#power');
    await page.waitForSelector('#hand [data-slot="0"] .m-live');
    await page.waitForSelector('#hand .m-live', { state: 'detached' });
    await page.click('#explain');
    await page.waitForSelector('#guide[open] .m-notes');
    await page.keyboard.press('Escape');
    await page.click('#browse');
    await page.fill('#index input', 'Smart Intern');
    assert.equal(await page.locator('#library .mini').count(), 1);
    const proof = await page.evaluate(() => {
      window.dispatchEvent(new Event('beforeprint'));
      const pages = document.querySelectorAll('#sheets section');
      const result = [
        pages.length,
        pages[0].firstElementChild.dataset.plate,
        Array.from(pages[1].children).findIndex((el) => el.classList.contains('m-back'))
      ];
      window.dispatchEvent(new Event('afterprint'));
      return result;
    });
    assert.deepEqual(proof, [2, 'intern', 2], 'backs have to mirror incomplete rows');
    await page.locator('[data-id=intern]').click();
    await page.waitForTimeout(750);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.click('#next');
    await page.click('#prev');
    assert.equal(await page.locator('#hand .m-live').count(), 0);
    await page.click('#second');
    await page.waitForSelector('#hand .m-live');
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [667, 375],
      [768, 1024],
      [900, 599],
      [1280, 720]
    ]) {
      await page.setViewportSize({ width, height });
      const bad = await page.evaluate(() => {
        const targets = [
          ...document.querySelectorAll('.top h1, .top button, .bottom button:not([hidden]), #hand [data-slot="0"]')
        ];
        const boxes = targets.map((el) => el.getBoundingClientRect());
        return targets
          .filter((el, i) => {
            const r = boxes[i];
            if (r.left < 0 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1) return true;
            return boxes
              .slice(i + 1)
              .some((b) => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top);
          })
          .map((el) => el.id || el.tagName);
      });
      assert.deepEqual(bad, [], 'cut off at ' + width + '×' + height);
    }
    await page.click('#play');
    await page.waitForSelector('#match .m-big-coin');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#cabinet:not([hidden])');
    assert.deepEqual(errors, []);
    console.log('Sequence, flip, replay, read, search, duplex, six sizes, reduced motion and offline match OK');
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e.stack.slice(0, 1400));
  process.exitCode = 1;
});
