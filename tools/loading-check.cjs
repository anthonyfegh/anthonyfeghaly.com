// Exercise a lagging font, a missing document, and devices without WebGL.
// Use the HTTP origin of a checkout or Pages. No account or real playback.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const root = new URL(process.argv[2] || 'http://127.0.0.1:8000/');
const url = (suffix) => new URL(suffix, root).href;

async function check(browser) {
  const page = await browser.newPage({
    viewport: { width: 360, height: 780 },
    isMobile: true,
    hasTouch: true,
    serviceWorkers: 'block'
  });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.setDefaultTimeout(15500);
  const launch = page.locator('#launch');
  const release = async () => {
    await launch.waitFor({ state: 'hidden' });
    await page.locator('.mode-curtain').waitFor({ state: 'detached' });
  };
  const pick = async (mode) => {
    await page.locator('#palace[data-phase=choice]').waitFor();
    await page.tap('[data-pill=' + mode + ']');
  };
  let sendFont;
  const gate = new Promise((resolve) => (sendFont = resolve));
  await page.route('**/Caveat-normal.woff2', async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto(url('#replay-intro'), { waitUntil: 'domcontentloaded' });
  await launch.waitFor();
  assert.equal(await launch.locator('.lights i').count(), 14);
  sendFont();
  await release();
  await pick('immersive');
  await page.locator('#palace.still[data-view=cottage]').waitFor();
  await release();
  await page.tap('.grounds-map summary');
  await page.tap('[data-furnishing=telephone]');
  await page.locator('dialog[open][aria-label=Socials]').waitFor();
  await page.tap('.inspect-close');
  await page.tap('.grounds-map summary');
  await page.tap('[data-furnishing=drafting]');
  await page.locator('dialog[open] .inspect-link').first().tap();
  await page.locator('#olivio .tile.open').waitFor();
  await release();
  console.log('Late font, still room, social card and Olivio passed');

  // With reduced motion there is no dissolve to cover the iframe's initial
  // white page. Hold its first deferred script while observing every paint.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let sendCatalog;
  const pending = new Promise((resolve) => (sendCatalog = resolve));
  await page.route('**/assets/catalog/catalog.js', async (route) => {
    await pending;
    await route.continue();
  });
  await page.goto(url('#replay-intro'));
  await page.locator('#palace[data-phase=choice]').waitFor();
  await page.evaluate(() => {
    window.uncovered = false;
    function checkFrame() {
      const doc = document.querySelector('#catalog-reader iframe')?.contentDocument;
      if (doc?.querySelector('.catalog-letters .letter')) return;
      if (document.documentElement.dataset.experience === 'catalog' &&
          !document.querySelector('#launch').getClientRects().length) window.uncovered = true;
      requestAnimationFrame(checkFrame);
    }
    requestAnimationFrame(checkFrame);
  });
  try {
    await pick('catalog');
    await page.frameLocator('#catalog-reader iframe').locator('.catalog-letters').waitFor({ state: 'attached' });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await page.evaluate(() => window.uncovered), false, 'uncovered catalog frame');
  } finally {
    sendCatalog();
  }
  await release();
  assert.equal(await page.frameLocator('#catalog-reader iframe').locator('.catalog-letters .letter').count(), 14);
  console.log('Reduced-motion catalog stayed covered until ready');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // A 404 must never turn into a blank white catalog behind the curtain.
  await page.route(url('/catalog/'), (route) =>
    route.fulfill({ status: 404, contentType: 'text/html', body: 'Missing document' })
  );
  await page.goto(url('/#replay-intro'));
  await pick('catalog');
  await page.locator('html[data-launch=error] #launch p').waitFor();
  await page.tap('#launch a[href*="plain"]');
  await page.waitForURL(url('/catalog/?plain'));
  await page.locator('.catalog-masthead').waitFor();
  await page.locator('.find').waitFor();
  console.log('Interrupted catalog and plain HTML recovery passed');

  // A failed entry script still leaves a path to the catalog.
  await page.route('**/packed/entrance-*.js', (route) => route.abort());
  await page.goto(url('/'));
  await page.locator('html[data-launch=error] #launch a[href*="plain"]').waitFor();
  await page.unrouteAll({ behavior: 'wait' });
  await page.tap('#launch a:first-child, #launch a[href=""]');
  await release();
  await page.locator('#catalog-reader iframe').waitFor();
  assert.deepEqual(errors, []);
  console.log('Interrupted module and retry passed');
  await page.goto('about:blank');
  await page.close();
}

(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME ||
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined),
    args: ['--disable-webgl']
  });
  try {
    await check(browser);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
