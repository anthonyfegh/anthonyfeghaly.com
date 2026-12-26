// The browser that the scripts in this folder start: the newest Chrome for Testing that
// Playwright keeps on this Mac. Never the everyday Chrome. That one copies itself at every
// start, and when many start close together some crash, each with a window on the screen.
// Set CHROME to the path of another browser to use that instead.
// A script that starts it without Playwright has to add --use-mock-keychain, see cards.mjs.
const { existsSync, readdirSync } = require('node:fs');
const { homedir } = require('node:os');
const { join } = require('node:path');

exports.testBrowser = () => {
  if (process.env.CHROME) return process.env.CHROME;
  if (process.platform !== 'darwin') return undefined; // Playwright takes its own
  const cache = join(homedir(), 'Library/Caches/ms-playwright');
  const app = 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
  const newest = (existsSync(cache) ? readdirSync(cache) : [])
    .filter((name) => /^chromium-\d+$/.test(name))
    .sort((a, b) => b.slice(9) - a.slice(9))
    .map((name) => join(cache, name, app))
    .find((file) => existsSync(file));
  if (newest) return newest;
  throw new Error(
    'No test browser found. Install one with "npx playwright install chromium", or set CHROME to the path of a browser.'
  );
};
