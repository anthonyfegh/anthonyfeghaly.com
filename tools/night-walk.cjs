// Film the village in Chrome. The camera, timeline and offline audio clock exist
// only in this Playwright context, never in the browser bundle.
// node tools/night-walk.cjs http://localhost:8000 /path/to/night-walk.mp4
const { chromium } = require('playwright-core');
const { spawn, execFileSync } = require('node:child_process');
const { once } = require('node:events');
const { mkdtempSync, writeFileSync, mkdirSync, rmSync, renameSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const base = new URL(process.argv[2] || 'http://localhost:8000/');
const destination = resolve(process.argv[3] || 'night-walk.mp4');
const boards = process.env.BOARDS;
const fps = 30;
// Seconds, dolly start and end [eye, target, vertical FOV], timed interactions.
const threshold = [0, 1.681, 14.18, 0, 1.89, 3.04, 57];
const shots = [
  ['lane', 3.65, [0.26, 1.685, 22.82, -1.11, 1.845, 12.35, 59], threshold],
  ['oli', 3.63, threshold, threshold, [[0, 'oli-entrance']]],
  [
    'cat',
    2.52,
    [-1.42, 1.4, 5.2, -2.16, 0.948, 3.35, 40],
    [-2.43, 1.12, 4.96, -2.18, 0.939, 3.38, 34],
    [[0.62, 'cat']]
  ],
  ['cinema', 3.35, [8.38, 1.97, 17.92, 16.75, 2.38, 15.46, 57], [10.86, 1.61, 15.05, 16.76, 2.34, 15.52, 56]],
  [
    'chess',
    2.87,
    [10.041, 1.76, 9.56, 12.53, 1.586, 10.3, 62],
    [10.02, 1.69, 10.66, 12.56, 1.556, 10.31, 61],
    [
      [0.27, 'toy-chess'],
      [1.68, 'toy-chess']
    ]
  ],
  [
    'jammin',
    2.87,
    [9.33, 1.59, 13.43, 12.04, 1.107, 12.97, 48],
    [9.63, 1.31, 12.63, 12.1, 1.123, 13, 54],
    [
      [0.17, 'jammin-transport'],
      [0.76, 'jammin-0-6'],
      [1.39, 'jammin-2-3'],
      [1.66, 'jammin-1-2'],
      [2.72, 'jammin-transport']
    ]
  ],
  [
    'smartpot',
    2.47,
    [10.11, 1.55, 20.78, 12.61, 1.386, 21.5, 56],
    [10.138, 1.68, 21.86, 12.59, 1.405, 21.48, 57],
    [[0.28, 'toy-smartpot']]
  ],
  [
    'garage',
    2.87,
    [-8.37, 1.87, 19.5, -15.86, 2.35, 12.7, 62],
    [-10.58, 1.564, 18.64, -15.92, 1.98, 12.69, 57]
  ],
  [
    'scope',
    2.63,
    [-11.77, 1.74, 18.4, -13.31, 1.416, 15.56, 49],
    [-12.4, 1.39, 17.92, -13.34, 1.413, 15.555, 49],
    [
      [0.34, 'scope-10'],
      [0.8, 'scope-6'],
      [1.06, 'scope-3'],
      [1.42, 'scope-8'],
      [1.8, 'scope-1'],
      [2.19, 'scope-10']
    ]
  ],
  ['library', 3.7, [9.54, 2.021, 21.2, 9.5, 3.48, 31, 57], [9.53, 1.62, 27.664, 9.5, 1.619, 30.96, 53]],
  [
    'sketchbook',
    2.89,
    [9.111, 1.769, 29.064, 8.885, 1.166, 30.64, 39],
    [8.745, 1.802, 29.264, 8.938, 1.188, 30.66, 39],
    [
      [0.21, 'sketchbook'],
      [1.51, 'sketchbook']
    ]
  ],
  [
    'garden',
    4.33,
    [-10.116, 1.63, 21.59, -10, 2.116, 29.5, 57],
    [-9.77, 1.77, 26.716, -10, 1.492, 29.815, 57],
    [[2.28, 'fountain']]
  ],
  ['sea', 4.82, [-0.664, 1.68, 31.42, -0.19, 1.58, 53, 60], [0.37, 1.787, 33.928, 0.7, 1.788, 53, 48]]
];
const frames = shots.reduce((n, [, seconds]) => n + Math.round(fps * seconds), 0);
const duration = frames / fps;

// Schedule exactly the same synthetic ambience, instruments and cues offline.
// Every simulated AudioContext shares one stereo mix and film-relative time.
function setup(duration) {
  if (window !== top) return;
  history.replaceState({ palaceRoom: 'patio' }, '');
  window.seconds = 0;
  const audio = new OfflineAudioContext(2, Math.ceil(duration * 48000), 48000);
  window.AudioContext = function () {
    return new Proxy(audio, {
      get(target, key) {
        if (key === 'currentTime') return window.seconds;
        if (key === 'state') return 'running';
        if (key === 'resume' || key === 'suspend') return async () => {};
        if (key === 'createBufferSource')
          return () => {
            const source = audio.createBufferSource(),
              start = source.start.bind(source);
            source.start = (at = window.seconds, ...options) => start(at, ...options);
            return source;
          };
        const v = target[key];
        return typeof v === 'function' ? v.bind(target) : v;
      }
    });
  };
  window.synth = async () => {
    const mix = await audio.startRendering();
    const l = mix.getChannelData(0),
      r = mix.getChannelData(1);
    const stereo = new Int16Array(mix.length * 2);
    const pcm = (x) => Math.round(32767 * Math.max(-1, Math.min(1, x)));
    for (let i = 0; i < mix.length; i++) {
      stereo[i * 2] = pcm(l[i]);
      stereo[i * 2 + 1] = pcm(r[i]);
    }
    const bytes = new Uint8Array(stereo.buffer),
      out = [];
    for (let i = 0; i < bytes.length; i += 24576)
      out.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 24576))));
    return out.join('');
  };
}

// The ordinary render loop handles shaders, lighting, articulated characters,
// toy motion and physics. The recording supplies only an eye and a time.
async function enableCamera(route) {
  const response = await route.fetch();
  let body = await response.text();
  function insert(anchor, code) {
    if (!body.includes(anchor)) throw new Error('Review capture hook: ' + anchor);
    body = body.replace(anchor, code);
  }
  insert('function redraw() {', 'function redraw() {return;');
  insert(
    'walking.aim(pose);',
    `
    const [ex,ey,ez,ax,ay,az,fov]=window.framing;
    pose.eye.set(ex,ey,ez);
    pose.at.set(ax,ay,az);
    pose.fov=fov;
  `
  );
  insert('interaction.draw(time);', '');
  insert('walking.enRoute && !greeting', 'window.stepping && !greeting');
  insert('walking.pace', '3.65');
  insert(
    'import.meta.palaceReview?.(',
    `
    window.expose=({frame,at,buttons,stepping})=>{
      window.framing=at;
      window.stepping=stepping;
      window.seconds=frame/30;
      const t=1000+seconds*1000;
      performance.now=()=>t;
      if(frame===0) root.querySelector('.sound-switch').click();
      for(const id of buttons){
        ambience.cue(id);
        if(id==='oli-entrance'){greeting=oliCameraTake(setting.rug);continue;}
        let found=false;
        scene.traverse(n=>{
          if(n.userData.palaceItem===id && !found){
            found=true;
            n.userData.use();
          }
        });
        if(!found)throw new Error('Unknown subject: '+id);
      }
      draw(t);
      return renderer.domElement.toDataURL('image/jpeg',.965).split(',')[1];
    };
    import.meta.palaceReview?.(`
  );
  await route.fulfill({ response, body });
}

async function film(browser, temp) {
  const viewport = boards ? { width: 800, height: 450 } : { width: 1920, height: 1080 };
  const page = await browser.newPage({ viewport, reducedMotion: 'no-preference' });
  const faults = [];
  page.on('pageerror', (err) => faults.push(err));
  await page.addInitScript(setup, duration);
  await page.route('**/assets/palace/world.js', enableCamera);
  await page.goto(base.href, { waitUntil: 'networkidle' });
  await page.waitForFunction(
    () => window.expose && document.querySelector('#palace[data-phase=ready]'),
    null,
    { timeout: 10000 }
  );
  if (boards) mkdirSync(boards, { recursive: true });
  const video = join(temp, 'v.mp4');
  const encoder = boards
    ? null
    : spawn(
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
          'fade=in:st=0:d=0.42,fade=out:st=' +
            (duration - 0.95) +
            ':d=0.95,scale=out_color_matrix=bt709:out_range=tv',
          '-c:v',
          'libx264',
          '-preset',
          'slow',
          '-crf',
          '20',
          '-pix_fmt',
          'yuv420p',
          '-colorspace',
          'bt709',
          '-color_primaries',
          'bt709',
          '-color_trc',
          'bt709',
          video
        ],
        { stdio: ['pipe', 'ignore', 'inherit'] }
      );
  let failure;
  encoder?.stdin.on('error', (error) => {
    failure = error;
  });
  const closed = encoder && once(encoder, 'close');
  let frame = 0;
  try {
    for (const [name, seconds, from, to, events = []] of shots) {
      const count = Math.round(seconds * fps);
      console.log(name, frame + '/' + frames);
      for (let f = 0; f < count; f++, frame++) {
        const buttons = events.filter(([t]) => Math.round(t * fps) === f).map(([, id]) => id);
        if (boards && !buttons.length && f % 3 !== 0 && f !== count - 1) continue;
        const t = f / (count - 1);
        const u = (name === 'lane' ? 1 : 0.45) * t * t * (3 - 2 * t) + (name === 'lane' ? 0 : 0.55) * t;
        const at = from.map((x, i) => x + u * (to[i] - x));
        const stepping =
          ['lane', 'cinema', 'garage', 'library', 'garden'].includes(name) && t > 0.06 && t < 0.9;
        const data = await page.evaluate((opts) => window.expose(opts), { at, frame, buttons, stepping });
        if (failure) throw failure;
        if (faults.length) throw faults[0];
        const buf = Buffer.from(data, 'base64');
        if (boards) {
          if (!f || f === count - 1 || f % 15 === 0)
            writeFileSync(join(boards, name + '-' + f + '.jpg'), buf);
        } else if (!encoder.stdin.write(buf)) await once(encoder.stdin, 'drain');
      }
    }
  } finally {
    if (encoder) encoder.stdin.end();
  }
  if (boards) return;
  if ((await closed)[0]) throw new Error('H264 encoding failed');
  const sound = join(temp, 'mix.pcm');
  writeFileSync(sound, Buffer.from(await page.evaluate(() => window.synth()), 'base64'));
  const complete = join(temp, 'final.mp4');
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    video,
    '-f',
    's16le',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-i',
    sound,
    '-af',
    'loudnorm=I=-21:LRA=12:TP=-2.0,aresample=48000,afade=in:st=0:d=0.37,afade=out:st=' +
      (duration - 1.42) +
      ':d=1.42',
    '-c:v',
    'copy',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-movflags',
    '+faststart',
    complete
  ]);
  renameSync(complete, destination);
  console.log(destination, duration + 's');
}

(async () => {
  const temp = mkdtempSync(join(tmpdir(), 'night-walk-'));
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  });
  try {
    await film(browser, temp);
  } finally {
    await browser.close();
    rmSync(temp, { recursive: true, force: true });
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
