// Run against a local checkout, with Chrome and playwright-core installed.
// All fallback frames come from the normal scene, without the HTML controls.
const { chromium } = require('playwright-core');
const { join } = require('node:path');
const { writeFileSync } = require('node:fs');
const base = new URL(process.argv[2] || 'http://localhost:8000/');
const palace = join(__dirname, '../assets/palace');

function save(dir, name, url) {
  if (!url.startsWith('data:image/webp;base64,')) throw new Error('WebP export failed');
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  if (bytes.length < 8000) throw new Error(name + ' has an empty image');
  writeFileSync(join(dir, name + '.webp'), bytes);
  console.log(name, bytes.length);
}

async function grounds(browser, onlyRoom = false) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    if (self === top) history.replaceState({ palaceRoom: 'cottage' }, '');
  });
  await page.goto(base.href);
  await page.waitForSelector('#palace[data-free-walk] .palace-stage canvas');
  await page.addStyleTag({
    content:
      '#palace :is(.grounds-map,.walk-hint,.walk-tools,.sound-switch,.world-control),.catalog-masthead,#mode-switch {visibility:hidden!important}'
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const views = {
    cottage: [],
    patio: [],
    projects: [10.08, 17.4, 1.4, 0.05],
    skills: [-10.12, 18.64, -0.94, 0.04],
    garden: [-10, 22, Math.PI, 0.04],
    library: [9.5, 21.21, Math.PI, 0.249],
    lookout: [0, 33.35, Math.PI, -0.018]
  };
  for (const [name, view] of Object.entries(views)) {
    if (onlyRoom && name !== 'cottage') continue;
    await page.evaluate(
      async ([area, x, z, yaw, pitch]) => {
        if (area !== 'cottage') {
          const freePose = x == null ? undefined : { room: 'patio', x, z, yaw, pitch };
          history.replaceState({ palaceRoom: 'patio', freePose }, '', '');
          window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
        }
        for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame);
      },
      [name, ...view]
    );
    const png = await page.screenshot({ type: 'png' });
    const webp = await page.evaluate(async (data) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + data;
      await img.decode();
      const sheet = document.createElement('canvas');
      sheet.width = img.width;
      sheet.height = img.height;
      sheet.getContext('2d').drawImage(img, 0, 0);
      return sheet.toDataURL('image/webp', 0.86);
    }, png.toString('base64'));
    save(palace, 'grounds-' + name, webp);
  }
  await page.close();
}

async function choices(browser) {
  for (const [name, width, height] of [
    ['wide', 1440, 900],
    ['square', 850, 800],
    ['portrait', 390, 844]
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await page.route('**/__choice_posters', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0">' })
    );
    // Capture all five states synchronously before Chrome discards the frame.
    await page.route('**/assets/palace/interrogation.js', async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        'host.append(canvas);',
        'window.trays={doses,renderer,draw}; host.append(canvas);'
      );
      await route.fulfill({ response, body });
    });
    await page.goto(new URL('/__choice_posters', base).href);
    const webp = await page.evaluate(async () => {
      const { interrogationRoom } = await import('/assets/palace/interrogation.js');
      const buttons = [document.createElement('button'), document.createElement('button')];
      interrogationRoom(
        document.documentElement,
        document.body,
        buttons,
        matchMedia('(prefers-reduced-motion: reduce)'),
        new AbortController().signal
      );
      const { doses, renderer, draw } = window.trays;
      const sheet = document.createElement('canvas');
      sheet.width = innerWidth * 5;
      sheet.height = innerHeight;
      const ctx = sheet.getContext('2d');
      for (let i = 0; i < 5; i++) {
        doses.forEach(({ capsule, light, shaft, specks }, j) => {
          const selected = j === (i - 1) % 2;
          shaft.visible = specks.visible = i === 0 || selected;
          light.intensity = shaft.visible ? 18 : 0;
          capsule.visible = i < 3 || !selected;
          capsule.position.y = selected ? (i >= 3 ? 0.48 : 0.113) : 0.089;
        });
        renderer.shadowMap.needsUpdate = true;
        draw();
        ctx.drawImage(renderer.domElement, innerWidth * i, 0);
      }
      return sheet.toDataURL('image/webp', 0.84);
    });
    save(palace, 'interview-' + name, webp);
    await page.close();
  }
}

async function itemSheet(browser, id) {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.goto(new URL('/showroom/#' + id, base).href);
  await page.waitForFunction(() =>
    document.querySelector('.contact-sheet .thumb')?.style.backgroundImage.includes('data:image')
  );
  const sheet = await page.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext('2d');
    const thumbs = document.querySelectorAll('.contact-sheet .thumb');
    if (thumbs.length !== 4) throw new Error('Expected four views of this object');
    for (const [i, t] of thumbs.entries()) {
      const img = new Image();
      img.src = t.style.backgroundImage.split('"')[1];
      await img.decode();
      ctx.drawImage(img, 256 * i, 0);
    }
    return c.toDataURL('image/webp', 0.91);
  });
  save(join(__dirname, '../showroom/previews'), id, sheet);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  });
  try {
    const onlyRoom = process.argv.includes('--cottage');
    await grounds(browser, onlyRoom);
    for (const id of ['telephone', 'gramophone', 'cup', 'drafting', 'handheld', 'sports'])
      await itemSheet(browser, id);
    if (onlyRoom) return;
    await choices(browser);
    await itemSheet(browser, 'mailbox');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
