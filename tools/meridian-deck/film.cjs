// Direct capture of the issued prints and performances, laid out three at a time.
const { chromium } = require('playwright-core'),
  { testBrowser } = require('../browser.cjs'),
  { spawn } = require('node:child_process'),
  { once } = require('node:events');
// With ffmpeg on PATH, playwright-core available and the site served locally,
// node tools/meridian-deck/film.cjs http://127.0.0.1:8000/ motion.mp4
const url = new URL('/tools/meridian-deck/viewer.html', process.argv[2] || 'http://127.0.0.1:8000/');
if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw Error('Use the local checkout');
const output = process.argv[3] || 'motion.mp4',
  tempo = 30,
  seconds = 13.2;
(async () => {
  const b = await chromium.launch({
    executablePath: testBrowser(),
    args: ['--hide-scrollbars', '--force-color-profile=srgb']
  });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => console.log('ERROR', e.stack.slice(0, 250)));
    await p.goto(url.href);
    await p.waitForFunction(() => document.getElementById('hand')?.children.length >= 5);
    await p.evaluate(async () => {
      const { bookCard } = await import('/assets/palace/meridian/front.js');
      const { back } = await import('/assets/palace/meridian/card.js');
      const { impress } = await import('/assets/palace/meridian/press/performance.js');
      const { projects } = await import('/assets/palace/meridian/cards.js');
      const cabinet = document.getElementById('cabinet'),
        stage = document.getElementById('hand');
      stage.removeAttribute('id');
      stage.replaceChildren();
      stage.className = 'meridian demonstration';
      document.querySelector('.bottom').remove();
      const sheet = document.createElement('style');
      sheet.textContent = [
        '#cabinet{grid-template-rows:133px 1fr}.top button{display:none!important}.top h1{grid-column:2;font-size:66px}.top small{font-size:11px;letter-spacing:.34em}',
        '#cabinet .top{padding-top:39px}.space .demonstration.meridian{background:transparent;perspective:2400px;overflow:visible;position:absolute;inset:0}',
        '#dial{translate:0 -18px}#dial svg{height:123%;width:125%}',
        '.stock{--em:21.66px;width:18.72em;height:26.2em;display:block;font-size:var(--em);position:absolute;left:50%;top:50%;translate:-50% -50%;border-radius:.92em;box-shadow:0 .15em .15em #0a040a6b,0 .24em 0 -.02em #886742,0 .31em 0 -.04em #352216,0 1.68em 1.7em -.64em #02040a9e;isolation:isolate;}',
        '.stock .m-card{position:absolute;inset:0;border-radius:inherit}.stock::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(110deg,transparent 12%,#fff8cc62 44%,#ffffedf0 46%,#fae4cb30 53%,transparent 62%) var(--sheen,30%) center/270% 100%;mix-blend-mode:screen;opacity:var(--lustre,.12);pointer-events:none;z-index:4}',

        '.stock [hidden]{display:none!important}'
      ].join('\n');
      document.head.append(sheet);
      const piles = [];
      for (let n = 0; n < 3; n++) {
        const section = document.createElement('section');
        section.className = 'stock';
        stage.append(section);
        const rear = back();
        section.append(rear);
        const display = [];
        for (const [i, row] of [
          ['forge', 'olivio', 'joker'],
          ['queen', 'lobster', 'intern'],
          ['storm', 'lion', 'meteors']
        ].entries()) {
          const id = row[n],
            what = projects[id] ? { project: id } : { card: id };
          const face = bookCard(what, i > 0 ? 1 : 0);
          section.append(face);
          impress(face, { cue: 'power', duration: 2000, alternate: id === 'intern', requested: true });
          const motion = face.getAnimations({ subtree: true });
          if (motion.length < 4) throw new Error('Inactive shot ' + id);
          motion.forEach((a) => {
            a.pause();
            a.currentTime = 0;
          });
          display.push({ face, motion });
        }
        piles.push({ rear, section, display });
      }
      await Promise.all([...stage.querySelectorAll('img')].map((im) => im.decode()));
      await document.fonts.ready;
      let smooth = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
      const interval = (t, s, d) => smooth((t - s) / d);
      const frame = (t) => {
        const sky = interval(t, 3.73, 1.38) - interval(t, 11.7, 1.4);
        const mix = (a, b, u) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',') + ')';
        cabinet.style.setProperty('--field', mix([25, 60, 61], [35, 49, 86], sky));
        cabinet.style.setProperty('--base', mix([7, 23, 27], [8, 12, 30], sky));
        for (const [n, { rear, section, display }] of piles.entries()) {
          const k = n - 1,
            lead = n === 1 ? 0 : n === 0 ? 0.14 : 0.25;
          const deal = interval(t, Math.abs(k) * 0.03, 0.67) - interval(t, 12.46 - Math.abs(k) * 0.04, 0.68);
          const timings = [0.56, 4.45, 8.38],
            end = [3.77, 7.71, 11.68];
          let spin = 0,
            raised = 0,
            phase = -1;
          for (let i = 0; i < 3; i++) {
            const open = interval(t, timings[i] + lead, 0.51),
              close = interval(t, end[i] + lead * 0.73, 0.54);
            const a = (open + close) * 180;
            raised += Math.abs(Math.sin((a * Math.PI) / 180));
            spin += a;
            if (a > 90 && a < 270) phase = i;
          }
          const pivot = spin % 180,
            turn = pivot > 90 ? pivot - 180 : pivot;
          const x = k * (432 * deal + 35 * (1 - deal)),
            y = -21 + Math.abs(k) * (21 * deal + 5) - raised * 28;
          const scale = 1.0 + 0.032 * raised;
          section.style.zIndex = String(n === 1 ? 3 : 1);
          section.style.transform =
            'translate3d(' +
            x +
            'px,' +
            y +
            'px,0) rotate(' +
            k * (3.5 * deal + 9 * (1 - deal)) +
            'deg) scale(' +
            scale +
            ') perspective(1900px) rotateY(' +
            turn +
            'deg)';
          section.style.setProperty('--sheen', 50 + turn * 0.56 + '%');
          section.style.setProperty('--lustre', 0.035 + raised * 0.36);
          rear.hidden = phase >= 0;
          for (const [i, plate] of display.entries()) {
            const show = phase === i;
            plate.face.style.visibility = show ? 'visible' : 'hidden';
            if (show) {
              const clock = t - timings[i] - 0.63 - (n === 1 ? 0 : n === 0 ? 0.36 : 0.72);
              for (const a of plate.motion) a.currentTime = Math.max(0, Math.min(1999, (clock / 1.81) * 2000));
            }
          }
        }
      };
      window.drawFrame = frame;
      frame(0);
    });
    const show = (t) => p.evaluate((t) => window.drawFrame(t), t);
    if (process.env.PREVIEW) {
      for (const t of [0, 1.04, 2.3, 4.4, 6.08, 10.13, 12.96]) {
        await show(t);
        await p.waitForTimeout(64);
        await p.screenshot({ path: 'motion-' + t + '.png' });
      }
      return;
    }
    if (require('node:fs').existsSync(output)) throw Error('The output file already exists');
    const out = spawn(
      'ffmpeg',
      [
        '-n',
        '-v',
        'error',
        '-f',
        'image2pipe',
        '-framerate',
        String(tempo),
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        '-an',
        '-c:v',
        'libx264',
        '-crf',
        '15',
        '-preset',
        'fast',
        '-profile:v',
        'high',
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
        output
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] }
    );
    const exited = once(out, 'exit');
    for (let i = 0; i < seconds * tempo; i++) {
      await show(i / tempo);
      const snapshot = await p.screenshot({ type: 'jpeg', quality: 97 });
      if (!out.stdin.write(snapshot)) await once(out.stdin, 'drain');
      if (i % 45 === 0) console.log(i + '/' + seconds * tempo);
    }
    out.stdin.end();
    const [status] = await exited;
    if (status) throw Error('encoder ' + status);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 650));
  process.exitCode = 1;
});
