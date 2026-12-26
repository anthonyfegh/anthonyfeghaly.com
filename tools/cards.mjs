// Takes the picture that shows up when a project's link is shared: play/<id>/card.jpg, 1200 x 630.
// It opens each project in headless Chrome, lets its toy run, and photographs it beside its name.
//
//   NODE_OPTIONS=--experimental-websocket node tools/cards.mjs            every project
//   NODE_OPTIONS=--experimental-websocket node tools/cards.mjs joker co   just these
import { spawn } from 'node:child_process'; import { createServer } from 'node:http'; import { mkdtempSync, readFileSync, writeFileSync, existsSync, statSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, extname, resolve } from 'node:path';
import { testBrowser } from './browser.cjs';
const ROOT = resolve(import.meta.dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const web = createServer((q, r) => { let f = resolve(ROOT, '.' + decodeURIComponent(q.url.split('?')[0])); if (f.startsWith(ROOT) && existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); if (!f.startsWith(ROOT) || !existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise(r => web.listen(0, '127.0.0.1', r)); const at = `http://127.0.0.1:${web.address().port}`;

// what each toy should be doing when the picture is taken: [seconds to wait, ...moves]. Moves are in fractions of the toy.
const POSE = {
  olivio: [6.5], joker: [1.2, ['js', `dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight', bubbles: true }))`], ['wait', .35], ['js', `dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }))`], ['wait', .3]],
  office: [1, ['click', .5, .5], ['move', .5, .5], ['wait', 1.2]], chess: [1, ['js', `[...document.querySelectorAll('.open .toy button')].find(b => /Explode/.test(b.textContent)).click()`], ['wait', 1.1]],
  santa: [6], council: [5], wrapped: [4], smartpot: [2.5], astronaut: [1, ['click', .2, .6], ['wait', .4], ['click', .6, .6], ['wait', 1.6]],
  tones: [.6, ['js', `[...document.querySelectorAll('.open .toy button')].find(b => /Dial/.test(b.textContent)).click()`], ['wait', 2.2]],
  odysseus: [.8, ['move', .5, .5], ['wait', 2.5]], ecomute: [.8, ['move', .48, .6], ['wait', 2.5]], brain: [1, ['move', .45, .5], ['wait', .8]], site: [.8, ['drag', .3, .8, .7, .85], ['wait', .5]],
  balatro: [1, ['click', .61, .68], ['click', .39, .68], ['click', .5, .68], ['wait', .5]],
};
const LOOK = `.do,.nx,.about dl,.go,.bt,.band,.shot{display:none!important}
.tile.open{display:grid!important;grid-template:none/776px 1fr!important;overflow:hidden!important}.tile.open .toy{height:630px!important;min-height:0!important}
.tile.open .about{height:630px!important;margin:0!important;padding:0 34px!important;display:flex!important;flex-direction:column;justify-content:center;overflow:hidden!important}
.about h2{margin:0!important;font-family:var(--ff);font-weight:var(--fw);letter-spacing:var(--ls);font-style:var(--fst);font-size:var(--fit,64px)!important;line-height:1.02!important;white-space:normal!important;overflow:visible!important;overflow-wrap:normal!important}.about .lead{font:450 25px/1.3 Inter!important;letter-spacing:-.015em!important;max-width:none!important;text-wrap:pretty!important;margin:.9em 0 0!important}`;

const dir = mkdtempSync(join(tmpdir(), 'cards-')), port = 9300 + Math.floor(Math.random() * 500);
// Without the mock one, macOS asks for your keychain in a window, and the browser waits for the answer.
const app = spawn(testBrowser(), ['--headless=new', '--use-mock-keychain', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--mute-audio', '--hide-scrollbars', '--window-size=1200,630', 'about:blank'], { stdio: 'ignore' });
let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = new WebSocket((await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(q => q.type === 'page').webSocketDebuggerUrl); } catch { await sleep(200); } }
await new Promise(r => ws.onopen = r); let n = 0; const wait = new Map(); ws.onmessage = m => { const d = JSON.parse(m.data); wait.get(d.id)?.(d.result); wait.delete(d.id); };
const send = (method, params = {}) => new Promise(r => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); }), ev = async e => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result.value;
const mouse = (type, x, y, o = {}) => send('Input.dispatchMouseEvent', { type, x, y, ...o }), L = { button: 'left', buttons: 1, clickCount: 1 };
const DO = {
  move: async (x, y) => { await mouse('mouseMoved', x * 776, y * 630); await sleep(60); },
  click: async (x, y) => { await DO.move(x, y); await mouse('mousePressed', x * 776, y * 630, L); await sleep(40); await mouse('mouseReleased', x * 776, y * 630, L); await sleep(60); },
  drag: async (a, b, c, d) => { await DO.move(a, b); await mouse('mousePressed', a * 776, b * 630, L); for (let i = 1; i <= 20; i++) { await mouse('mouseMoved', (a + (c - a) * i / 20) * 776, (b + (d - b) * i / 20) * 630, L); await sleep(16); } await mouse('mouseReleased', c * 776, d * 630, L); },
  wait: s => sleep(s * 1000), js: e => ev(e),
};
await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
const all = [...readFileSync(join(ROOT, 'index.html'), 'utf8').matchAll(/<article class="[^"]*" id="([\w-]+)"/g)].map(m => m[1]), want = process.argv.slice(2);
for (const id of want.length ? want : all) {
  if (!all.includes(id)) { console.log('no project called', id); continue; }
  await send('Page.navigate', { url: `${at}/play/${id}/` }); await sleep(500);
  await ev(`document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(LOOK)} })); document.fonts.ready.then(() => { const h = document.querySelector('.open h2'), m = document.querySelector('.open .about'); m.prepend(h); for (let s = 84; s > 30; s -= 2) { m.style.setProperty('--fit', s + 'px'); if (h.scrollWidth <= h.clientWidth && h.offsetHeight < 300) break; } })`);
  const [first = 2.5, ...moves] = POSE[id] || []; await sleep(first * 1000); for (const [k, ...a] of moves) await DO[k](...a);
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 }), jpg = Buffer.from(data, 'base64'); writeFileSync(join(ROOT, 'play', id, 'card.jpg'), jpg); console.log(id, Math.round(jpg.length / 1024) + ' KB');
}
ws.close(); app.kill(); web.close(); await sleep(300); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); console.log('now run: python3 tools/play.py');
