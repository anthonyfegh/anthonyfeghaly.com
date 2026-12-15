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
