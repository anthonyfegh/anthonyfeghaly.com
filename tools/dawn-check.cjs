// Fall into the oil, play a little of the night and climb back out, with the
// real controls. The rules have their own tests in dawn.test.mjs.
// node tools/dawn-check.cjs http://localhost:8000/  (or a local HTML file)
// WEBKIT=1 plays it in Safari's engine.
const { chromium, webkit } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = process.argv[2] || 'http://localhost:8000/';
const url = URL.canParse(path) ? new URL(path) : pathToFileURL(path);
const file = url.protocol === 'file:',
  safari = process.env.WEBKIT === '1';
// On the garage floor, with the puddle in sight.
const start = { room: 'patio', x: -14, z: 13.6, yaw: 0, pitch: -0.1 };

async function open(browser, touch) {
  const context = await browser.newContext({
    viewport: touch ? { width: 390, height: 664 } : { width: 1280, height: 800 },
    hasTouch: touch,
    isMobile: touch,
    offline: file && !safari,
    serviceWorkers: 'block'
  });
  const page = await context.newPage(),
    errors = [];
  page.setDefaultTimeout(20000);
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (line) => {
    if (/Ship by Dawn/.test(line.text())) errors.push(line.text());
  });
  if (file)
    page.on('request', (req) => {
      if (/^https?:/.test(req.url())) errors.push('Requested ' + req.url());
    });
  const button = (name) => page.locator('.dawn button', { hasText: name });
  return {
    page,
    errors,
    press: (name) => (touch ? button(name).tap() : button(name).click()),
    title: () => page.locator('.dawn .title').waitFor(),
    clock: () => page.locator('.dawn .watch strong').textContent(),
    // The game writes down which hints have done their job.
    taught: (name) =>
      page.waitForFunction((hint) => JSON.parse(localStorage.getItem('shipByDawn') || '{}').taught?.[hint], name),
    async garage() {
      await page.locator('.dawn').waitFor({ state: 'detached' });
      await page.locator('#palace[data-free-walk]:not([data-playing])').waitFor();
      await page.locator('dialog[open]').waitFor({ state: 'detached' });
      assert.equal(await page.title(), 'Anthony Feghaly');
      assert.equal(new URL(page.url()).search, '');
      return page.evaluate(() => history.state.freePose);
    }
  };
}

// Something new has a seal and a slot, and something you have gets one more match.
async function levels(page) {
  const cards = page.locator('.dawn .deal .label'),
    limit = Date.now() + 90000;
  // Nobody levels up standing still: the sparks stay where the bugs fell. So walk in a loop.
  for (let side = 0; !(await cards.count()); side++) {
    assert.ok(Date.now() < limit, 'a minute and a half of walking should be enough for a level');
    const key = 'dsaw'[side % 4];
    await page.keyboard.down(key);
    await cards.first().waitFor({ timeout: 3000 }).catch(() => {});
    await page.keyboard.up(key);
  }
  do {
    const seen = await cards.evaluateAll((all) =>
      all.map((card) => ({
        fresh: card.classList.contains('fresh') && !!card.querySelector('.seal') && !!card.querySelector('.places .here'),
        better: card.classList.contains('better') && card.querySelectorAll('.levels .burning').length,
        band: card.querySelector('.band b')?.textContent
      }))
    );
    assert.ok(seen.length >= 3, JSON.stringify(seen));
    for (const { fresh, better, band } of seen) {
      assert.notEqual(!!fresh, !!better, JSON.stringify(seen));
      if (fresh) assert.match(band, /^New (tool|skill)$/);
      else assert.equal(band, `Level up to ${better}`);
    }
    await page.keyboard.press('1');
    await page.waitForTimeout(1200);
  } while (await cards.count());
}

// By way of the map, with a keyboard, and through the browser's own buttons.
async function keyboard(browser) {
  const { page, errors, press, title, clock, taught, garage } = await open(browser, false);
  await page.addInitScript((pose) => {
    if (top === window && !history.state) history.replaceState({ palaceRoom: 'patio', freePose: pose }, '');
  }, start);
  await page.goto(url.href);
  await page.locator('#palace[data-phase=ready][data-free-walk]').waitFor();
  await page.locator('#launch').waitFor({ state: 'hidden' });
  await page.locator('.grounds-map summary').click();
  await page.locator('.plan-game[data-game="dawn"]').click();
  await title();
  assert.equal(await page.title(), 'Ship by Dawn');
  if (!file) assert.equal(new URL(page.url()).search, '?play=dawn');
  await press('Play without sound');
  await page.locator('.dawn .peg[aria-label=JavaScript]').click();
  await press('Start the night');
  await page.locator('.dawn .watch').waitFor();
  // Out of the garage, and then along the front of it.
  await page.keyboard.down('d');
  await page.waitForTimeout(900);
  await page.keyboard.down('s');
  await page.keyboard.up('d');
  await taught('walk');
  await page.keyboard.up('s');
  await page.waitForFunction(() => document.querySelector('.dawn .watch strong').textContent !== '9:00 PM');
  await levels(page);
  await page.keyboard.press('Escape');
  await page.locator('.dawn h2', { hasText: 'Paused' }).waitFor();
  const paused = await clock();
  await page.waitForTimeout(4600);
  assert.equal(await clock(), paused, 'the night should wait while it is paused');
  await press('Leave the night');
  const pose = await garage();
  assert.ok(Math.hypot(pose.x + 14, pose.z - 12.2) < 0.1, JSON.stringify(pose));
  await page.goForward();
  await title();
  await page.goBack();
  assert.deepEqual(await garage(), pose);
  assert.deepEqual(errors, []);
  console.log('Keyboard · map, fall, night, level up, pause, garage, forward and back OK');
}

// Straight from a link, with two thumbs.
async function thumbs(browser) {
  const { page, errors, press, title, taught, garage } = await open(browser, true);
  await page.goto(new URL('?play=dawn', url).href);
  await title();
  await press('Play without sound');
  await press('Start the night');
  await page.locator('.dawn .watch').waitFor();
  const input = safari ? null : await page.context().newCDPSession(page),
    down = new Map();
  async function finger(id, x, y) {
    const was = down.get(id);
    if (x == null) down.delete(id);
    else down.set(id, { x, y, id });
    // WebKit can't hold a finger down from here, so the page only hears of one.
    if (safari)
      return page.evaluate(
        ([type, spot]) =>
          document.elementFromPoint(spot.x, spot.y).dispatchEvent(
            new PointerEvent(type, {
              pointerId: 40 + spot.id,
              pointerType: 'touch',
              clientX: spot.x,
              clientY: spot.y,
              bubbles: true,
              cancelable: true
            })
          ),
        [x == null ? 'pointerup' : was ? 'pointermove' : 'pointerdown', x == null ? was : down.get(id)]
      );
    await input.send('Input.dispatchTouchEvent', {
      type: x == null ? 'touchEnd' : was ? 'touchMove' : 'touchStart',
      touchPoints: x == null ? [was] : [...down.values()]
    });
  }
  await finger(0, 120, 430);
  await finger(0, 170, 430);
  await page.waitForTimeout(900);
  await finger(0, 120, 480);
  await taught('walk');
  await finger(0);
  const dash = await page.locator('.dawn .rush i').boundingBox();
  await finger(0, dash.x + dash.width / 2, dash.y + dash.height / 2);
  await finger(0);
  await page.locator('.dawn .rush:not([data-ready])').waitFor();
  await page.locator('.dawn [aria-label="Pause"]').tap();
  await press('Leave the night');
  await garage();
  const ring = await page.locator('.walk-track').evaluate((track) => getComputedStyle(track).boxShadow);
  assert.equal(ring, 'none', 'a tap should not leave a focus ring');
  assert.deepEqual(errors, []);
  console.log('Two thumbs · link, night, dash, pause, garage OK');
}

(async () => {
  const browser = safari
    ? await webkit.launch()
    : await chromium.launch({
        executablePath:
          process.env.CHROME ||
          (process.platform === 'darwin'
            ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
            : undefined),
        args: ['--enable-unsafe-swiftshader']
      });
  const results = await Promise.allSettled([keyboard(browser), thumbs(browser)]);
  await browser.close();
  for (const { reason } of results) {
    if (!reason) continue;
    console.error(reason);
    process.exitCode = 1;
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
