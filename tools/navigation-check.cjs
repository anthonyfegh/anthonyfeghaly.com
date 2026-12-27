// Exercise the real controls and saved viewpoints without any render hooks.
// node tools/navigation-check.cjs http://localhost:8000/  (or a local HTML file)
const { chromium } = require('playwright-core');
const { testBrowser } = require('./browser.cjs');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = process.argv[2] || 'http://localhost:8000/';
const url = URL.canParse(path) ? new URL(path) : pathToFileURL(path);
const start = { room: 'patio', x: 0, z: 22.82, yaw: 0, pitch: 0 };

async function check(browser, touch) {
  const page = await browser.newPage({
    viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    hasTouch: touch,
    isMobile: touch,
    offline: url.protocol === 'file:'
  });
  const errors = [];
  page.setDefaultTimeout(15000);
  page.on('pageerror', (error) => errors.push(error.message));
  if (url.protocol === 'file:')
    page.on('request', (req) => {
      if (/^https?:/.test(req.url())) errors.push('Requested ' + req.url());
    });
  // Enter on a repeat visit so both inputs start at exactly the same spot.
  await page.addInitScript((pose) => {
    if (top === window) history.replaceState({ palaceRoom: 'patio', freePose: pose }, '');
  }, start);
  await page.goto(url.href);
  await page.waitForSelector('#palace[data-phase=ready][data-free-walk]');
  await page.locator('#launch').waitFor({ state: 'hidden' });
  const act = (selector) => (touch ? page.locator(selector).tap() : page.locator(selector).click());
  const pose = () => page.evaluate(() => history.state.freePose);
  // On a busy computer a drag can pause for long enough to be saved halfway. So wait for a
  // new view that then stays the same for a while.
  const waitForSave = async (prior) => {
    await page.waitForFunction((old) => {
      const current = history.state?.freePose;
      return current && ['x', 'z', 'yaw', 'pitch'].some((k) => Math.abs(current[k] - old[k]) > 0.002);
    }, prior);
    for (let last = await pose(); ; ) {
      await page.waitForTimeout(500);
      const now = await pose();
      if (JSON.stringify(now) === JSON.stringify(last)) return now;
      last = now;
    }
  };
  if (touch) {
    // Two actual contacts. The pointer being released need not be primary.
    const input = await page.context().newCDPSession(page);
    const contact = new Map();
    async function finger(id, x, y) {
      const was = contact.get(id);
      if (x == null) contact.delete(id);
      else contact.set(id, { x, y, id });
      await input.send('Input.dispatchTouchEvent', {
        type: x == null ? 'touchEnd' : was ? 'touchMove' : 'touchStart',
        touchPoints: x == null ? [was] : [...contact.values()]
      });
    }
    const pad = await page.locator('.thumb-stick').boundingBox();
    const x = pad.x + pad.width / 2,
      y = pad.y + pad.height / 2;
    await finger(0, x, y);
    await finger(0, x, y - 50);
    // Right and up with the other thumb, and that's where you look.
    await finger(1, 256, 312);
    await finger(1, 326, 280);
    await page.waitForTimeout(300);
    await finger(1);
    await page.waitForTimeout(210);
    await finger(0);
    // Opening the map saves the actual place and releases all controls.
    await act('.grounds-map summary');
    await page.locator('.grounds-map[open]').waitFor();
    await page.waitForTimeout(120);
    const p = await pose();
    assert.ok(p.x > 0.2 && p.z < start.z - 0.4 && p.yaw > 0.4 && p.pitch > 0.06, JSON.stringify(p));
    await act('.map-close');
    await page.touchscreen.tap(x, y);
    const level = await waitForSave(p);
    assert.ok(Math.abs(level.pitch) < 0.005 && Math.abs(level.yaw - p.yaw) < 0.005);
    await act('.walk-reverse');
    const back = await waitForSave(level);
    assert.ok(Math.abs(back.yaw - level.yaw - Math.PI) < 0.005);
  } else {
    const { keyboard, mouse } = page;
    await mouse.move(1260, 430);
    await page.waitForTimeout(300);
    assert.equal((await pose()).yaw, 0);
    await mouse.move(850, 320);
    await mouse.down();
    await mouse.move(670, 350, { steps: 7 });
    await mouse.up();
    const turned = await waitForSave(start);
    assert.ok(turned.yaw > 0.6 && turned.yaw < 0.8 && turned.pitch > 0, JSON.stringify(turned));
    await keyboard.down('w');
    await page.waitForTimeout(425);
    await keyboard.up('w');
    const walked = await waitForSave(turned);
    assert.ok(walked.x > turned.x + 0.3 && walked.z < turned.z - 0.4);
    await keyboard.press('Space');
    assert.ok(Math.abs((await waitForSave(walked)).pitch) < 0.005);
    await keyboard.press('?');
    await page.locator('#walk-guide').waitFor();
    await page.locator('.look-speed').focus();
    await keyboard.press('ArrowRight');
    assert.equal(await page.locator('.look-speed').inputValue(), '1.05');
    await keyboard.press('Escape');
  }
  await act('.grounds-map summary');
  await act('[data-place=library]');
  await act('.walk-stop');
  const stopped = await pose();
  await page.waitForTimeout(340);
  assert.deepEqual(await pose(), stopped);
  await act('.grounds-map summary');
  await act('[aria-controls=walk-objects]');
  await act('button[data-stop=socials]');
  await page.waitForFunction(() => {
    const p = history.state?.freePose;
    return (
      p &&
      Math.hypot(p.x + 1.21, p.z - 20.746) < 0.01 &&
      Math.abs(p.pitch + 0.237) < 1e-6 &&
      Math.abs(Math.sin(p.yaw + 0.582)) < 1e-6
    );
  });
  assert.equal(await page.locator('dialog[open]').count(), 0, 'a walk should not activate the mailbox');
  const saved = await pose();
  await act('#mode-switch');
  const catalog = page.frameLocator('#catalog-reader iframe').locator('.mast-mode');
  if (touch) await catalog.tap();
  else await catalog.click();
  await page.locator('#palace[data-phase=ready][data-free-walk]').waitFor();
  await page.locator('.mode-curtain').waitFor({ state: 'detached' });
  assert.deepEqual(await pose(), saved);
  assert.deepEqual(errors, []);
  console.log((touch ? 'Two thumbs' : 'Mouse and keyboard') + ' · stop, map, mailbox, catalog return OK');
  await page.goto('about:blank');
  await page.close();
}

(async () => {
  const browser = await chromium.launch({
    executablePath: testBrowser(),
    args: ['--enable-unsafe-swiftshader']
  });
  try {
    await check(browser, false);
    await check(browser, true);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
