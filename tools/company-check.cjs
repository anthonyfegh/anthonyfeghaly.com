// Several people are out in the village at the same time, on a computer and on a phone. They
// see each other walk, say hello, sit down at the card table, disappear into a game, lose
// their connection and go home. The check looks for them the way anybody would: at a place
// on the screen, with the mouse or a finger, and on the map.
// It has a server of its own, so nothing goes out to the internet.
// node tools/company-check.cjs http://localhost:8000/
// WEBKIT=1 does it in Safari's engine, and ONLY=walk,games runs some parts of it.
const { chromium, webkit } = require('playwright-core');
const { testBrowser } = require('./browser.cjs');
const assert = require('node:assert/strict');
const home = new URL(process.argv[2] || 'http://localhost:8000/'),
  safari = process.env.WEBKIT === '1',
  sizes = { computer: { width: 1280, height: 800 }, phone: { width: 390, height: 844 } },
  rest = (ms) => new Promise((done) => setTimeout(done, ms));
let T, dial, floorHeight, layout, lookOf;

// What they wear, so that the colours are known.
const red = 0,
  teal = 13,
  blue = 26,
  yellow = 39;

// Somebody with a page of their own, standing at a place in the village.
async function visitor(browser, port, size, pose, { look = red, calm = false } = {}) {
  const touch = size === 'phone',
    context = await browser.newContext({ viewport: sizes[size], hasTouch: touch, isMobile: touch, reducedMotion: calm ? 'reduce' : 'no-preference' }),
    page = await context.newPage(),
    problems = [];
  page.setDefaultTimeout(15000);
  page.on('pageerror', (error) => problems.push(error.message));
  // A line that can't be opened is part of this.
  page.on('console', (m) => m.type() === 'error' && !/WebSocket|Failed to load resource|ERR_/.test(m.text()) && problems.push(m.text()));
  await page.addInitScript(
    ({ pose, look }) => {
      if (top !== window) return;
      if (!history.state) history.replaceState({ palaceRoom: pose.room === 'cottage' ? 'cottage' : 'patio', freePose: pose, pillChoice: 'immersive' }, '');
      localStorage.setItem('palace.look', look);
      sessionStorage.setItem('palace.oliEntrance.seen', '1');
    },
    { pose: { room: 'patio', yaw: 0, pitch: 0, ...pose }, look }
  );
  await page.goto(new URL('?rooms=' + port, home).href);
  await page.waitForSelector('#palace[data-phase=ready][data-free-walk]');
  await page.locator('#launch').waitFor({ state: 'hidden' });
  const sign = page.locator('.walk-company'),
    me = {
      page,
      problems,
      press: (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)),
      pose: () => page.evaluate(() => history.state.freePose),
      // Where a place in the village is on their screen, so many metres above the ground.
      async spot({ x, z, room = 'patio' }, up = 1) {
        const { width, height } = sizes[size],
          { x: ex, z: ez, yaw, pitch, room: place } = await me.pose(),
          // The same as in world.js. A narrow screen sees more of the sky.
          narrow = 1 - T.MathUtils.smoothstep(width / height, 0.55, 1.45),
          eye = new T.PerspectiveCamera(59 + (place === 'cottage' ? 22 : 25) * narrow, width / height, 0.045, 260);
        eye.position.set(ex, 1.62 + floorHeight(place, ex, ez), ez);
        eye.rotation.set(pitch, -yaw, 0, 'YXZ');
        eye.updateMatrixWorld();
        const p = new T.Vector3(x, floorHeight(room, x, z) + up, z).project(eye);
        assert.ok(p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1, 'that’s not on the screen');
        return [((p.x + 1) / 2) * width, ((1 - p.y) / 2) * height];
      },
      // With the mouse on somebody it turns into a hand.
      async somebody(at, up) {
        await page.mouse.move(3, 300);
        await page.mouse.move(...(await me.spot(at, up)));
        return page
          .waitForSelector('.walk-track[data-approach=person]', { timeout: 700 })
          .then(() => true)
          .catch(() => false);
      },
      // How many others the sign counts. It's gone when there's nobody.
      sees: (n) => page.waitForFunction((n) => (document.querySelector('.walk-company').hidden ? 0 : +document.querySelector('.walk-company span').textContent) === n, n),
      sign: () => (touch ? sign.tap() : sign.click()),
      greeted: (light) => page.waitForFunction((light) => {
        const sign = document.querySelector('.walk-company');
        return 'greeted' in sign.dataset && sign.style.getPropertyValue('--theirs') === light;
      }, lookOf(light).light),
      // Turns the sound on and writes down where every bell rings, from -1 on their left to 1
      // on their right. Chrome does that in silence, and Safari's engine would really be heard.
      async listen() {
        await page.evaluate(() => {
          window.bells = [];
          const { createStereoPanner } = BaseAudioContext.prototype,
            { setValueAtTime } = AudioParam.prototype;
          let last;
          BaseAudioContext.prototype.createStereoPanner = function () {
            return (last = createStereoPanner.call(this));
          };
          AudioParam.prototype.setValueAtTime = function (hz, at) {
            if (hz === 783.99) window.bells.push(last.pan.value);
            return setValueAtTime.call(this, hz, at);
          };
        });
        await page.locator('.sound-switch').click();
      },
      bells: () => page.evaluate(() => window.bells.map((side) => Math.sign(Math.round(side * 50)))),
      openMap: async (leaf = 'Village') => {
        await page.locator('.grounds-map summary').click();
        await page.locator('.plan-heading').getByRole('button', { name: leaf, exact: true }).click();
      },
      // Where somebody's light is on the map of the village, in metres again.
      light: (look) =>
        page.evaluate((light) => {
          const canvas = document.querySelector('.grounds-map canvas'),
            { width, height } = canvas,
            { data } = canvas.getContext('2d').getImageData(0, 0, width, height),
            [r, g, b] = [1, 3, 5].map((i) => parseInt(light.slice(i, i + 2), 16));
          let n = 0,
            x = 0,
            y = 0;
          for (let i = 0; i < data.length; i += 4)
            if (data[i] === r && data[i + 1] === g && data[i + 2] === b) {
              n++;
              x += (i / 4) % width;
              y += Math.floor(i / 4 / width);
            }
          return n > 20 ? { x: ((x / n) * (700 / width) - 350) / 14.77, z: ((y / n) * (700 / width) - 90) / 9.39 } : null;
        }, lookOf(look).light),
      close: () => context.close()
    };
  return me;
}

// Somebody without a page. They say where they are, and hear everything there is to hear.
async function listener(port, look, at) {
  const line = await dial(`ws://127.0.0.1:${port}/village`);
  let t = 0;
  line.say({ look, key: `listener-${look}`, at: [0, ...at] });
  line.go = (...at) => line.say([(t += 200), ...at]);
  // The first news of this kind about somebody, from now on.
  line.next = (look, fits, ms = 6000) => {
    const from = line.heard.length;
    return line.until(({ heard }) => heard.slice(from).find((news) => news[1] === line.who(look) && fits(news)), ms);
  };
  line.who = (look) => line.heard.find(([what, , worn]) => what === 'in' && worn === look)?.[1];
  line.comes = (look) => line.until(() => line.who(look), 6000);
  return line;
}
const far = [1, 0, 3300, 314, 0, 0],
  close = (a, b, by) => Math.hypot(a.x - b.x, a.z - b.z) < by,
  fine = (...people) => {
    for (const { problems } of people) assert.deepEqual(problems, []);
  };

const parts = {
  // Somebody on a phone walks, and it can be seen on the computer while it happens.
  async walk(browser, { port }) {
    const from = { x: 0.7, z: 12 },
      ada = await visitor(browser, port, 'computer', { x: 0, z: 21.5 });
    await ada.sees(0);
    const ear = await listener(port, blue, far);
    await ada.sees(1);
    assert.ok(!(await ada.somebody(from)), 'there’s nobody yet');
    const bo = await visitor(browser, port, 'phone', { ...from, yaw: Math.PI, pitch: -0.12 }, { look: teal });
    await ear.comes(teal);
    await Promise.all([ada.sees(2), bo.sees(2)]);
    await rest(1300);
    assert.ok(await ada.somebody(from), 'they stand where they said');

    await ada.openMap();
    await ada.page.waitForTimeout(200);
    assert.ok(close(await ada.light(teal), from, 0.4), 'their light is on the map');
    const said = ear.heard.length;
    await bo.press(...(await bo.spot({ x: -0.6, z: 17 }, 0)));
    const way = [];
    for (let i = 0; i < 45; i++) {
      way.push(await ada.light(teal));
      await rest(60);
    }
    const end = await bo.pose(),
      moves = ear.heard.slice(said).filter(([what, id]) => what === 'at' && id === ear.who(teal)),
      steps = way.slice(1).map((p, i) => Math.hypot(p.x - way[i].x, p.z - way[i].z));
    assert.ok(end.z > 15.5, 'they walked: ' + JSON.stringify(end));
    assert.ok(moves.length >= 8, `they told it ${moves.length} times on the way`);
    assert.ok(close(way.at(-1), end, 0.4), 'and that’s where their light is now');
    assert.ok(steps.filter((s) => s > 0.05).length >= 7, 'it went there bit by bit: ' + steps.map((s) => s.toFixed(1)).join(' '));
    assert.ok(Math.max(...steps) < 1.7, 'without a jump: ' + steps.map((s) => s.toFixed(1)).join(' '));
    await ada.page.locator('.map-close').click();
    assert.ok(await ada.somebody(end), 'they’re there');
    assert.ok(!(await ada.somebody(from)), 'and not where they came from');
    fine(ada, bo);
    // Closing the page is enough to be gone.
    const out = ear.next(teal, ([what]) => what === 'out', 1500);
    await bo.close();
    await out;
    await ada.sees(1);
    ear.close();
    await ada.sees(0);
  },

  // A click on somebody, a finger on the sign, and a key say the same thing.
  async greet(browser, { port }) {
    const at = { x: 0.7, z: 16.5 },
      ada = await visitor(browser, port, 'computer', { x: 0, z: 21.5 }),
      bo = await visitor(browser, port, 'phone', { ...at, yaw: Math.PI }, { look: teal }),
      ear = await listener(port, blue, far);
    await Promise.all([ada.sees(2), bo.sees(2), ear.comes(teal), ear.comes(red)]);
    if (!safari) await ada.listen();
    await rest(1200);
    let hello = ear.next(red, ([what]) => what === 'hello'),
      lit = bo.greeted(red);
    const before = await ada.pose();
    await ada.press(...(await ada.spot(at)));
    await Promise.all([hello, lit]);
    await rest(1000);
    assert.deepEqual(await ada.pose(), before, 'nobody walks into somebody they greet');
    hello = ear.next(teal, ([what]) => what === 'hello');
    lit = ada.greeted(teal);
    await bo.sign();
    await Promise.all([hello, lit]);
    hello = ear.next(red, ([what]) => what === 'hello');
    await ada.page.keyboard.press('l');
    await hello;
    if (!safari) assert.deepEqual(await ada.bells(), [0, 1, 0], 'my own bell, theirs a little to the right, and mine again');
    hello = ear.next(teal, ([what]) => what === 'hello');
    await rest(900);
    await bo.press(...(await bo.spot({ x: 0, z: 21.5 })));
    await hello;
    fine(ada, bo);
  },

  // Whoever is inside is only seen from inside.
  async room(browser, { port }) {
    const ear = await listener(port, blue, [0, 100, -100, 0, 0, 0]),
      ada = await visitor(browser, port, 'computer', { room: 'cottage', x: 0, z: 2.16 });
    await ada.sees(1);
    await ear.comes(red);
    await rest(1200);
    const inside = { room: 'cottage', x: 1, z: -1 };
    assert.ok(await ada.somebody(inside), 'they stand in the same room');
    await ada.openMap('Room');
    const lights = () => ada.page.evaluate(() => [...document.querySelectorAll('.room-drawing b')].filter((b) => !b.hidden).map(({ style }) => [parseFloat(style.left), parseFloat(style.top)]));
    await ada.page.waitForTimeout(250);
    assert.deepEqual((await lights()).map(([x, y]) => [Math.round(x), Math.round(y)]), [[60, 40]]);
    // They leave the house.
    ear.go(1, 0, 900, 0, 0, 0);
    await ada.page.waitForFunction(() => ![...document.querySelectorAll('.room-drawing b')].some((b) => !b.hidden));
    await ada.page.locator('.map-close').click();
    assert.ok(!(await ada.somebody(inside)), 'nobody is left in here');
    await ada.sees(1);
    // And I go after them.
    const out = ear.next(red, ([what, , , room]) => what === 'at' && room === 1, 9000);
    await ada.openMap('Room');
    await ada.page.locator('.room-drawing .room-passage').click();
    await out;
    fine(ada);
  },

  // Two can sit at the card table. In the other game there’s nobody to be seen.
  async games(browser, { port }) {
    const ear = await listener(port, blue, [...far.slice(0, 5), 2]),
      // The other one is taken by whoever listens.
      seat = layout.stools[1],
      view = { x: 14.6, z: 21.4, yaw: -0.55, pitch: -0.1 },
      ada = await visitor(browser, port, 'computer', view),
      // The best place for looking at the table, and close enough to press on it.
      bo = await visitor(browser, port, 'computer', layout.tableside, { look: teal });
    await ear.comes(teal);
    await rest(1000);
    const sits = ear.next(teal, ([what, ...at]) => what === 'at' && at.at(-1) === 2, 12000);
    await bo.press(...(await bo.spot(layout.cardTable, 0.8)));
    await sits;
    await rest(1500);
    assert.ok(await ada.somebody(seat), 'they sit on the chair that’s free');
    assert.ok(!(await ada.somebody(layout.tableside, 1.55)), 'and nobody stands next to it');
    // Nothing that’s behind a coat shines through it. The outline around the table did.
    const [x, y] = await ada.spot(seat, 0.36),
      picture = (await ada.page.screenshot({ type: 'png', clip: { x: x - 45, y: y - 30, width: 90, height: 60 } })).toString('base64'),
      bright = await ada.page.evaluate(async (picture) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + picture;
        await image.decode();
        const g = new OffscreenCanvas(image.width, image.height).getContext('2d');
        g.drawImage(image, 0, 0);
        const { data } = g.getImageData(0, 0, image.width, image.height);
        let n = 0;
        for (let i = 0; i < data.length; i += 4) n += data[i] > 110;
        return n;
      }, picture);
    assert.equal(bright, 0, 'something shines through their coat');
    const up = ear.next(teal, ([what, ...at]) => what === 'at' && at.at(-1) === 0, 9000);
    await bo.page.evaluate(() => history.back());
    await up;
    await rest(1200);
    assert.ok(await ada.somebody(layout.tableside, 1.55), 'they stand where they came from');
    fine(ada, bo);
    await bo.close();
    await ada.close();

    const cy = await visitor(browser, port, 'phone', layout.oilside, { look: yellow });
    await ear.comes(yellow);
    const gone = ear.next(yellow, ([what]) => what === 'out', 15000);
    await cy.press(...(await cy.spot(layout.oil, 0)));
    await gone;
    const from = ear.heard.length;
    await cy.page.evaluate(() => history.back());
    await ear.until(({ heard }) => heard.slice(from).some(([what, , look]) => what === 'in' && look === yellow), 9000);
    fine(cy);
  },

  // A look at another window turns the lantern down, and somebody who's gone for longer
  // isn't there any more.
  async away(browser, { port }) {
    const ear = await listener(port, blue, far),
      ada = await visitor(browser, port, 'phone', { x: 0, z: 15 }),
      turn = (hidden) =>
        ada.page.evaluate((hidden) => {
          Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
          document.dispatchEvent(new Event('visibilitychange'));
        }, hidden);
    await ear.comes(red);
    let news = ear.next(red, ([what, ...at]) => what === 'at' && at.at(-1) === 1, 1500);
    await turn(true);
    await news;
    news = ear.next(red, ([what, ...at]) => what === 'at' && at.at(-1) === 0, 1500);
    await turn(false);
    await news;
    // The other pill leads to the plain website.
    news = ear.next(red, ([what]) => what === 'out', 14000);
    await ada.page.locator('#mode-switch').tap();
    await news;
    fine(ada);
  },

  // The server is started again. Everybody finds everybody, without doing anything.
  async lost(browser, { port, place, again }) {
    const at = { x: 0.7, z: 16.5 },
      ada = await visitor(browser, port, 'computer', { x: 0, z: 21.5 }),
      bo = await visitor(browser, port, 'phone', { ...at, yaw: Math.PI }, { look: teal });
    await Promise.all([ada.sees(1), bo.sees(1)]);
    await rest(1200);
    await place.close();
    await rest(2500);
    assert.ok(await ada.somebody(at), 'they don’t vanish at the first trouble');
    await Promise.all([ada.sees(0), bo.sees(0)]);
    assert.ok(!(await ada.somebody(at)));
    await again();
    await Promise.all([ada.sees(1), bo.sees(1)]);
    await rest(1200);
    assert.ok(await ada.somebody(at), 'they’re back');
    fine(ada, bo);
  },

  // Without a server everything is as it always was.
  async alone(browser, { place, port }) {
    await place.close();
    const ada = await visitor(browser, port, 'phone', { x: 0, z: 21.5 }, {});
    await ada.press(...(await ada.spot({ x: 0, z: 17 }, 0)));
    await ada.page.waitForFunction(() => history.state.freePose.z < 18);
    await ada.sees(0);
    await ada.page.keyboard.press('l');
    fine(ada);
  },

  // Whoever wants less motion sees everybody too, and is seen, without having to move.
  async calm(browser, { port }) {
    const ear = await listener(port, teal, [1, 70, 1650, 314, 0, 0]),
      ada = await visitor(browser, port, 'computer', { x: 0, z: 21.5 }, { calm: true });
    await ear.comes(red);
    await ada.sees(1);
    await rest(900);
    assert.ok(await ada.somebody({ x: 0.7, z: 16.5 }));
    ear.go(1, -90, 1500, 314, 0, 0);
    await rest(900);
    assert.ok(await ada.somebody({ x: -0.9, z: 15 }), 'they went somewhere else');
    assert.ok(!(await ada.somebody({ x: 0.7, z: 16.5 })));
    const hello = ada.greeted(teal);
    ear.say('"hello"');
    await hello;
    fine(ada);
  }
};

(async () => {
  const { serve } = await import('./rooms/server.mjs');
  ({ dial } = await import('./small-socket.mjs'));
  T = await import('../assets/palace/vendor/three.module.min.js');
  ({ floorHeight } = await import('../assets/palace/walk-floor.js'));
  layout = await import('../assets/palace/grounds-layout.js');
  ({ lookOf } = await import('../assets/palace/company/looks.js'));
  const asked = (process.env.ONLY || Object.keys(parts).join()).split(','),
    browser = safari
      ? await webkit.launch()
      : await chromium.launch({ executablePath: testBrowser(), args: process.platform === 'darwin' ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader'] }),
    wrong = [];
  async function run(name) {
    const start = Date.now();
    let place = await serve();
    const port = +new URL(place.url).port;
    try {
      await parts[name](browser, { port, place, again: async () => (place = await serve({ port })) });
      console.log(`${name} OK, ${((Date.now() - start) / 1000).toFixed(1)} s`);
    } catch (error) {
      console.error(`${name} went wrong`);
      wrong.push(error);
    } finally {
      await place.close();
    }
  }
  try {
    // Two of them at a time. There are several villages in each.
    await Promise.all(
      [0, 1].map(async () => {
        while (asked.length) await run(asked.shift());
      })
    );
    for (const error of wrong) console.error(error);
    process.exitCode = wrong.length ? 1 : 0;
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
