// Which browser the scripts in this folder start. Each script runs for real, up to the
// moment it would start its browser. A stand-in prints which one that is and stops there,
// so nothing opens here, not even for a script that asks for the everyday Chrome.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const tools = fileURLToPath(new URL('.', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'browser-test-'));
after(() => rmSync(temp, { recursive: true, force: true }));

const standIn = join(temp, 'stand-in.cjs');
writeFileSync(
  standIn,
  `const Module = require('node:module'), child = require('node:child_process'), load = Module._load;
  const start = (browser, switches) => (console.log(JSON.stringify({ browser, switches })), process.exit());
  const engine = { launch: (options = {}) => start(options.executablePath) };
  Module._load = (name, ...rest) => (name === 'playwright-core' ? { chromium: engine, webkit: engine } : load(name, ...rest));
  child.spawn = start;
  Module.syncBuiltinESMExports();`
);

const scripts = readdirSync(tools, { recursive: true }).filter(
  (name) =>
    /\.[cm]js$/.test(name) &&
    !name.endsWith('.test.mjs') &&
    /\.launch\(|remote-debugging-port/.test(readFileSync(join(tools, name), 'utf8'))
);
// The only ones that do nothing until they're told what to do.
const args = { 'meridian-art/render.cjs': [join(temp, 'pictures'), 'olivio'], 'meridian-deck/check.cjs': [join(temp, 'deck.html')] };

const APP = 'Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
let homes = 0;
/** A home folder with these files in the place where Playwright keeps its browsers. */
function home(...files) {
  const dir = join(temp, 'home-' + homes++);
  mkdirSync(dir);
  for (const name of files) {
    const file = join(dir, 'Library/Caches/ms-playwright', name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, '');
  }
  return dir;
}

/** Runs a script in that home folder, and tells which browser it wanted to start. The switches
 *  are there only when it starts the browser itself, and doesn't leave that to Playwright. */
function starts(script, HOME, CHROME = '') {
  const words = ['--require', standIn, join(tools, script), ...(args[script] || [])];
  const env = { PATH: process.env.PATH, TMPDIR: temp, HOME, CHROME };
  return new Promise((done) =>
    execFile(process.execPath, words, { env, cwd: temp, timeout: 30000 }, (error, out, err) =>
      done({ ...JSON.parse(out || '{}'), failed: !!error, said: err })
    )
  );
}

// Only on a Mac does the everyday Chrome copy itself at every start. Elsewhere Playwright
// takes its own browser.
const options = { skip: process.platform !== 'darwin' && 'only for a Mac' };

test('every script starts the newest test browser that is complete', options, async () => {
  assert.ok(scripts.length >= 15, 'only found ' + scripts);
  const HOME = home(
    'chromium-900/chrome-mac-arm64/' + APP,
    'chromium-1200/chrome-mac-arm64/' + APP,
    'chromium-1300/DEPENDENCIES_VALIDATED',
    'chromium_headless_shell-1400/chrome-headless-shell-mac-arm64/chrome-headless-shell'
  );
  const want = join(HOME, 'Library/Caches/ms-playwright/chromium-1200/chrome-mac-arm64', APP);
  const got = await Promise.all(scripts.map(async (s) => [s, (await starts(s, HOME)).browser]));
  assert.deepEqual(got, scripts.map((s) => [s, want]));
});

test('CHROME chooses another browser', options, async () => {
  const HOME = home('chromium-1200/chrome-mac-arm64/' + APP);
  assert.equal((await starts('wordmark.cjs', HOME, '/my/own/browser')).browser, '/my/own/browser');
});

test('without a test browser nothing starts, and the script says how to get one', options, async () => {
  for (const HOME of [home(), home('webkit-2227/pw_run.sh')]) {
    const { browser, failed, said } = await starts('wordmark.cjs', HOME);
    assert.deepEqual({ browser, failed }, { browser: undefined, failed: true });
    assert.match(said, /npx playwright install chromium/);
  }
});

test('a browser started without Playwright leaves the keychain alone', options, async () => {
  // Or macOS asks for it in a window on the screen, and the browser waits for the answer.
  const HOME = home('chromium-1200/chrome-mac-arm64/' + APP);
  const all = await Promise.all(scripts.map(async (s) => [s, (await starts(s, HOME)).switches]));
  const direct = all.filter(([, switches]) => switches);
  assert.ok(direct.length, 'found no such script');
  for (const [s, switches] of direct) assert.ok(switches.includes('--use-mock-keychain'), s);
});
