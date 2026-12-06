// With the site served locally, run: node tools/bake-oli.cjs http://localhost:8787
// Requires playwright-core, Chrome (or CHROME) and ffmpeg on PATH.
const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { join } = require('node:path');
const base = process.argv[2] || 'http://localhost:8787';
const fps = 30;

async function record(browser, viewport, name) {
  const page = await browser.newPage({ viewport, reducedMotion: 'no-preference' });
  await page.route('**/__oli-camera', route => route.fulfill({ contentType: 'text/html',
    body: '<body style="margin:0"><div id="palace" data-phase="ready"><div id="stage" style="width:100vw;height:100vh"></div></div></body>' }));
  await page.goto(new URL('/__oli-camera', base).href);
  const duration = await page.evaluate(async () => {
    const { createWorld } = await import('/assets/palace/world.js');
    const { oliDuration } = await import('/assets/palace/items/oli-motion.js');
    const { greetingGate } = await import('/assets/palace/garden-path.js');
    // Drive the normal animation loop at exact film timestamps in this isolated page.
    let render;
    window.requestAnimationFrame = fn => { render = fn; return 1; };
    const host = document.getElementById('stage');
    const world = createWorld(host, [], () => {});
    world.go('patio', true, greetingGate);
    world.setVisible(true);
    if (!world.playGreeting(() => {})) throw Error('Could not start the tracked shot');
    window.captureOli = ms => {
      render(ms);
      return host.querySelector('canvas').toDataURL('image/jpeg', .98).split(',')[1];
    };
    return oliDuration;
  });
  const encoder = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg',
    '-framerate', String(fps), '-i', 'pipe:0', '-an', '-c:v', 'libx264', '-preset', 'medium',
    '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(__dirname, '../assets/palace', name)],
    { stdio: ['pipe', 'ignore', 'inherit'] });
  const exit = once(encoder, 'close');
  try {
    for (let i = 0; i <= Math.ceil(duration * fps); i++) {
      const frame = await page.evaluate(ms => window.captureOli(ms), i * 1000 / fps);
      if (!encoder.stdin.write(Buffer.from(frame, 'base64'))) await once(encoder.stdin, 'drain');
    }
  } finally {
    encoder.stdin.end();
    await page.close();
  }
  if ((await exit)[0] !== 0) throw Error('Encoding failed for ' + name);
  console.log(name);
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--enable-unsafe-swiftshader']
  });
  try {
    await record(browser, { width: 1152, height: 720 }, 'oli.mp4');
    await record(browser, { width: 420, height: 880 }, 'oli-portrait.mp4');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
