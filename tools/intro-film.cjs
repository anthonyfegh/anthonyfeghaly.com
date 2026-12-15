// Film the real opening and walk with the browser's clock, including the
// curtains and the catalog frame. No camera or demo hooks in shipped code.
// node tools/intro-film.cjs http://localhost:8000/ /path/to/intro.mp4
const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { mkdirSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const base = new URL(process.argv[2] || 'http://localhost:8000/');
const destination = process.argv[3] || 'mental-palace-intro.mp4';
const boards = process.env.BOARDS;
const fps = 30;
let encoder,
  closed,
  frames = 0;

function start() {
  if (boards) {
    mkdirSync(boards, { recursive: true });
    return;
  }
  encoder = spawn(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      '-an',
      '-vf',
      'fade=out:s=280:n=7:enable=between(n\\,280\\,287),fade=in:s=288:n=7:enable=between(n\\,288\\,296),fade=out:s=793:n=22,scale=out_color_matrix=bt709:out_range=tv',
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '16',
      '-pix_fmt',
      'yuv420p',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-movflags',
      '+faststart',
      destination
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] }
  );
  closed = once(encoder, 'close');
}
async function shoot(browser, mode) {
  const page = await browser.newPage({
    viewport: boards ? { width: 990, height: 600 } : { width: 1584, height: 960 },
    serviceWorkers: 'block'
  });
  const faults = [];
  page.on('pageerror', (err) => faults.push(err.message));
  page.setDefaultTimeout(4500);
  const at = Date.parse('2026-12-15T20:00:00Z');
  await page.clock.install({ time: at });
  await page.clock.pauseAt(new Date(at + 10000));
  await page.goto(new URL('#replay-intro', base).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  async function roll(seconds) {
    for (let i = 0; i < Math.round(fps * seconds); i++, frames++) {
      const dt = Math.round(((frames + 1) * 1000) / fps) - Math.round((frames * 1000) / fps);
      await page.clock.runFor(dt);
      // CSS uses the compositor clock, which otherwise runs at capture speed.
      await page.evaluate(() => {
        window.recorded ??= new WeakMap();
        for (const a of document.getAnimations()) {
          if (!recorded.has(a)) {
            a.pause();
            recorded.set(a, performance.now());
          }
          a.currentTime = performance.now() - recorded.get(a);
        }
      });
      if (boards) {
        if (frames % 12 === 0)
          await page.screenshot({ path: join(boards, String(frames).padStart(4, '0') + '.png') });
      } else {
        const jpeg = await page.screenshot({ type: 'jpeg', quality: 96 });
        if (!encoder.stdin.write(jpeg)) await once(encoder.stdin, 'drain');
      }
    }
  }
  async function target(selector, press = true) {
    const box = await page.locator(selector).first().boundingBox();
    assert.ok(box?.width, 'Missing ' + selector);
    const x = box.x + box.width * 0.5,
      y = box.y + box.height * 0.5;
    await page.mouse.move(x, y);
    if (press) await page.mouse.click(x, y);
  }
  const blue = mode === 'catalog';
  const pill = '[data-pill=' + mode + ']';
  console.log(mode, frames);
  if (blue) await roll(3.96);
  else {
    await page.clock.runFor(3580);
    await roll(0.53);
  }
  await target(pill, false);
  await roll(0.59);
  await target(pill);
  await roll(blue ? 5.03 : 3.98);
  assert.deepEqual(faults, []);
  if (blue) assert.equal(await page.evaluate(() => document.documentElement.dataset.experience), 'catalog');
  else {
    assert.equal(await page.locator('#palace').getAttribute('data-view'), 'cottage');
    console.log('Work desk', frames);
    await target('.grounds-map summary');
    await roll(0.93);
    await target('[data-furnishing=drafting]');
    await roll(2.42);
    const { width, height } = page.viewportSize();
    await page.mouse.click(width * 0.52, height * 0.34);
    await roll(2.33);
    await target('.inspect-close');
    await roll(0.81);
    console.log('Village', frames);
    await target('.grounds-map summary');
    await roll(0.78);
    await target('.room-passage');
    await page.mouse.move(0, 0);
    await roll(5.23);
    assert.equal(await page.locator('#palace').getAttribute('data-view'), 'patio');
  }
  assert.deepEqual(faults, []);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME ||
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined)
  });
  start();
  try {
    await shoot(browser, 'catalog');
    await shoot(browser, 'immersive');
  } finally {
    await browser.close();
    if (encoder) {
      encoder.stdin.end();
      const [code] = await closed;
      assert.equal(code, 0);
    }
  }
  console.log(frames, 'frames');
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
