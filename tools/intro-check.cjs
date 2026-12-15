// End-to-end checks for either the local server or the exported HTML.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = process.argv[2] || 'http://localhost:8000/';
const root = URL.canParse(path) ? new URL(path) : pathToFileURL(path);
const file = root.protocol === 'file:';
const useWebkit = process.env.WEBKIT === '1';

async function check(browser, touch) {
  const size = touch ? { width: 390, height: 844 } : { width: 1320, height: 800 };
  const page = await browser.newPage({
    viewport: size,
    hasTouch: touch,
    isMobile: touch,
    offline: file && !useWebkit,
    reducedMotion: touch ? 'reduce' : 'no-preference',
    serviceWorkers: 'block'
  });
  const faults = [];
  page.on('pageerror', (e) => faults.push(e.message));
  if (file && useWebkit) await page.route(/^https?:/, (request) => request.abort());
  if (file)
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) faults.push(r.url());
    });
  page.setDefaultTimeout(12800);
  const act = async (target) => {
    const loc = typeof target === 'string' ? page.locator(target).first() : target;
    if (touch) await loc.tap();
    else await loc.click();
  };
  const hit = async (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
  const ready = async () => {
    await page.locator('#palace[data-view=cottage][data-phase=ready][data-free-walk]').waitFor();
    await page.locator('#launch').waitFor({ state: 'hidden' });
    await page.locator('.mode-curtain').waitFor({ state: 'detached' });
  };
  const choose = async (mode) => {
    await page.locator('#palace[data-phase=choice]').waitFor();
    await act('[data-pill=' + mode + ']');
  };
  const stamp = async (place) => {
    await act('.grounds-map summary');
    await act('[data-furnishing=' + place + ']');
  };

  await page.goto(new URL('#replay-intro', root).href);
  await page.locator('#palace[data-phase=choice]').waitFor();
  const logo = await page.locator('#name').innerHTML();
  assert.equal(await page.locator('#name .letter').count(), 14);
  await choose('catalog');
  const reader = page.frameLocator('#catalog-reader iframe');
  const mark = reader.locator('.catalog-letters.af-mark');
  await mark.waitFor();
  // The text node exists before deferred scripts have built the mark. Test
  // the actual first exposed frame when motion is reduced.
  await page.locator('#launch').waitFor({ state: 'hidden' });
  assert.equal(await mark.getAttribute('aria-label'), 'Anthony Feghaly');
  if (!touch) assert.notEqual(await mark.innerHTML(), logo, 'the catalog must play the credit');
  await page.locator('.mode-curtain').waitFor({ state: 'detached' });
  await page.waitForFunction(
    (expected) =>
      document.querySelector('#catalog-reader iframe')?.contentDocument?.querySelector('.catalog-letters')
        ?.innerHTML === expected,
    logo
  );
  assert.equal(await mark.locator('a,button,[tabindex]').count(), 0);
  const landing = page.url();
  for (let i = 0; i < 14; i++) {
    const box = await mark.locator('.letter').nth(i).boundingBox();
    assert.ok(box.width > 0 && box.height > 0);
    await hit(box.x + box.width / 2, box.y + box.height / 2);
    assert.equal(await mark.innerHTML(), logo);
    assert.equal(page.url(), landing);
  }
  await page.reload();
  await mark.waitFor();
  await page.locator('#launch').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('#palace').getAttribute('data-phase'), 'ready');
  await act(reader.locator('.mast-mode'));
  await ready();
  if (file) await page.keyboard.press('Shift+I');
  else await page.goto(new URL('#replay-intro', root).href);
  await choose('immersive');
  await ready();
  await page.reload();
  await ready();
  await stamp('telephone');
  await page.waitForFunction(() => Math.abs((history.state?.freePose?.x || 0) + 1.97) < 0.015);
  await page.waitForTimeout(600);
  await hit(size.width * 0.49, size.height * 0.554);
  const card = page.locator('dialog.item-inspection[open]');
  await card.waitFor();
  assert.equal(await card.getAttribute('aria-label'), 'Socials');
  await act(card.locator('.inspect-link').first());
  assert.equal(await card.getAttribute('aria-label'), 'Leave for GitHub?');
  await act(card.locator('.inspect-stay'));
  await act(card.locator('.inspect-close'));
  await page.waitForTimeout(380);
  await stamp('drafting');
  await page.waitForFunction(() => Math.abs((history.state?.freePose?.x || 0) - 1.38) < 0.015);
  await page.waitForTimeout(680);
  const seat = await page.evaluate(() => history.state.freePose);
  await hit(size.width * 0.52, size.height * (touch ? 0.4 : 0.33));
  await card.waitFor();
  assert.equal(await card.getAttribute('aria-label'), 'Current work');
  await act(card.locator('.inspect-link').first());
  await page.locator('#olivio .tile.open').waitFor();
  await page.locator('.mode-curtain').waitFor({ state: 'detached' });
  assert.equal(await page.locator('#olivio .af-mark').innerHTML(), logo);
  await act('#mode-switch');
  await ready();
  assert.deepEqual(await page.evaluate(() => history.state.freePose), seat);
  await act('.grounds-map summary');
  await act('.room-passage');
  await page.locator('#palace[data-view=patio]').waitFor();
  await page.locator('dialog[open]').waitFor({ state: 'detached' });
  await act('.grounds-map summary');
  await act('[aria-controls=walk-room]');
  await act('.room-passage');
  await ready();
  assert.deepEqual(faults, []);
  console.log(
    touch ? 'Touch, reduced motion' : 'Mouse, full motion',
    '· static mark, both pills, refresh, telephone, project return, both doors passed'
  );
  // Release the active WebGL context before closing the browser on macOS.
  await page.goto('about:blank');
  await page.close();
}

(async () => {
  const browser = useWebkit
    ? await webkit.launch()
    : await chromium.launch({
        executablePath:
          process.env.CHROME ||
          (process.platform === 'darwin'
            ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
            : undefined),
        args: ['--enable-unsafe-swiftshader']
      });
  try {
    await check(browser, false);
    await check(browser, true);
  } finally {
    await browser.close();
  }
})().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  }
);
