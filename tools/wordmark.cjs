// Export the same settled letters the visitor sees, with square cells.
// node tools/wordmark.cjs http://localhost:8000/ [output directory]
const { chromium } = require('playwright-core');
const { join } = require('node:path');
const { homedir } = require('node:os');
const { execFileSync } = require('node:child_process');
const { writeFileSync } = require('node:fs');
const root = new URL(process.argv[2] || 'http://localhost:8000/');
const output = join(process.argv[3] || join(homedir(), 'Downloads'), 'anthony-feghaly-logo');

async function exportMark() {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME ||
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined)
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 400 }, deviceScaleFactor: 3 });
    const route = new URL('__print-mark', root).href;
    await page.route(route, (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: `<!doctype html>
      <title>Anthony Feghaly</title>
      <link rel="stylesheet" href="/assets/catalog/masthead.css">
      <style>@page{size:1400px 400px;margin:0}body{margin:0;print-color-adjust:exact;-webkit-print-color-adjust:exact}
      .af-mark{display:grid;grid-template:repeat(2,200px)/repeat(7,200px)}</style>
      <div role="img" aria-label="Anthony Feghaly"></div>
      <script src="/assets/catalog/masthead.js"></script>
      <script>createAnthonyMark(document.querySelector('div'))()</script>`
      })
    );
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    if ((await page.locator('.letter').count()) !== 14) throw Error('Missing letters');
    await page.screenshot({ path: output + '.png' });
    // Printing clipped gradient text bakes a small bitmap into the PDF.
    // Ask for its outline, then give that one glyph its gradient back.
    await page.addStyleTag({ content: '.af-mark .b-co span {background:none;color:lime}' });
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    const outputSVG = execFileSync('pdftocairo', ['-svg', '-', '-'], { input: pdf, encoding: 'utf8' });
    const svg = await page.evaluate((source) => {
      const ns = 'http://www.w3.org/2000/svg';
      const root = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
      const ink = root.querySelector('[fill="rgb(0%, 100%, 0%)"]');
      if (!ink || root.querySelector('image,text')) throw Error('Logo could not be outlined');
      const gradient = document.createElementNS(ns, 'linearGradient');
      gradient.id = 'mint';
      gradient.setAttribute('x1', '-10%');
      gradient.setAttribute('x2', '114%');
      gradient.setAttribute('y1', '-8%');
      gradient.setAttribute('y2', '75%');
      gradient.innerHTML = '<stop stop-color="#27ff88"/><stop offset=".7" stop-color="#ff9ffc"/>';
      root.querySelector('defs').prepend(gradient);
      ink.setAttribute('fill', 'url(#mint)');
      root.setAttribute('width', '1400');
      root.setAttribute('height', '400');
      const title = document.createElementNS(ns, 'title');
      title.textContent = 'Anthony Feghaly';
      root.prepend(title);
      return new XMLSerializer().serializeToString(root);
    }, outputSVG);
    writeFileSync(output + '.svg', svg);
    console.log(output + '.png', output + '.svg');
  } finally {
    await browser.close();
  }
}
exportMark().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
