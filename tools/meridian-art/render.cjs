// Paints the pictures for Meridian: every card, the town and the table, each once
// by day and once by night.
//
//   node tools/meridian-art/render.cjs <folder> olivio bert letter3    some of the cards
//   node tools/meridian-art/render.cjs <folder> all                    every card
//   node tools/meridian-art/render.cjs <folder> title tall strip stone slate
//
// Look at them there first, then copy them to assets/palace/meridian/art. SPP=40 is
// quicker and grainier, and TIMES=day leaves out the night. This needs
// playwright-core, and Chrome with a graphics card (set CHROME to say where it is).
const { chromium } = require('playwright-core'),
  fs = require('fs'),
  http = require('http'),
  path = require('path');
const root = path.join(__dirname, '../..'),
  chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  kinds = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
(async () => {
  const [to, ...ids] = process.argv.slice(2);
  if (!ids.length) throw new Error('Say where to put them, and which ones.');
  fs.mkdirSync(to, { recursive: true });
  const server = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': kinds[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => server.listen(0, r));
  const browser = await chromium.launch({ executablePath: chrome, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] }),
    page = await browser.newPage();
  page.on('pageerror', (e) => console.log('!', e.message.slice(0, 1500)));
  await page.goto(`http://localhost:${server.address().port}/tools/meridian-art/studio.html`);
  await page.waitForFunction(() => window.ready, null, { timeout: 8000 });
  const todo = await page.evaluate(async (ids) => {
    window.S = await import('./scenes.js');
    window.P = await import('./places.js');
    window.L = await import('./letters.js');
    return ids[0] === 'all' ? Object.keys(S.scenes) : ids;
  }, ids);
  let all = 0;
  for (const id of todo)
    for (const time of (process.env.TIMES || 'day,night').split(',')) {
      const got = await page.evaluate(
        async ([id, time, spp]) => {
          const { base, light, finish, scenes } = S,
            view = P.views[id],
            c = view ? (view.place === 'stone' ? P.stone(view, time) : P.townScene(view.place)) : scenes[id],
            ink = base.slice();
          for (const [k, v] of Object.entries({ ...c.ink, ...((c.inks || {})[time] || {}) })) ink[k] = v;
          const glyph = 'letter' in c ? sticker(await L.letter(c.letter)) : undefined,
            size = view ? { w: view.w, h: view.h, span: view.span, shift: view.shift, shade: 0, per: 2 } : { w: 640, h: 640 };
          return shoot({ ...light[time], ...c, ...(c.light || {})[time], ...size, glyph, sun: c.sun[time], finish: finish + (c.finish || ''), ink, spp: spp || (view ? 200 : 480), type: 'image/webp', quality: view ? 0.82 : 0.86 });
        },
        [id, time, +process.env.SPP || 0]
      );
      const bytes = Buffer.from(got.url.split(',')[1], 'base64');
      fs.writeFileSync(path.join(to, `${id}-${time}.webp`), bytes);
      all += bytes.length;
      console.log(id, time, (got.ms / 1000).toFixed(1) + ' s', Math.round(bytes.length / 1024) + ' KB', got.bad || '');
    }
  console.log(todo.length * 2, 'pictures,', Math.round(all / 1024), 'KB');
  await browser.close();
  server.close();
})().catch((e) => (console.error(e), process.exit(1)));
