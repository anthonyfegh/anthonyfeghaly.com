// Meridian, the card game on the stone table by the cinema. This puts the pieces
// together: the place (place, table), what lies on it (board, hud, reader), what
// happens there (acts, beams, sound), whoever is playing (play, bot), and the
// pages around it (front). The village calls load, enter, frame, resize, visible
// and close.
import { createActs } from './acts.js';
import { fetchArt, file } from './art.js';
import { createBeams } from './beams.js';
import { createBoard } from './board.js';
import { pickThree } from './bot.js';
import { unpack, upcoming } from './desk.js';
import { createFront } from './front.js';
import { createHud } from './hud.js';
import { openLesson } from './lesson.js';
import { openMemory } from './memory.js';
import { createPair } from './pair.js';
import { createPlace } from './place.js';
import { createPlay } from './play.js';
import { createReader } from './reader.js';
import { act, newMatch } from './rules.js';
import { createSound } from './sound.js';
import { style } from './style.js';
import { finger, glyphs, h, svg } from './ui.js';

const faces = ['400 40px ISerif', '550 16px Manrope', '700 16px Manrope'];

// `exit` is what it says on the way out, and `leave` is what happens there.
export function createGame({ root: host, calm = matchMedia('(prefers-reduced-motion:reduce)'), exit = 'Back to the village', leave = () => {} }) {
  const memory = openMemory(),
    sound = createSound();
  let root,
    box,
    place,
    board,
    beams,
    reader,
    glance,
    hud,
    acts,
    front,
    play,
    pair,
    way,
    on = false,
    at = 'title',
    run = 0,
    clock = 0,
    sway = 0,
    want = 0;

  // The letters and the first picture. The rest is fetched while you look at it.
  // On a slow connection, the title opens without its town, and that comes in later.
  function load() {
    const tall = innerWidth / innerHeight <= 0.95,
      enough = new Promise((done) => setTimeout(done, 2500)),
      all = Promise.all([
        ...faces.map((f) => document.fonts && document.fonts.load(f).catch(() => {})),
        ...['day', 'night'].map((time) => {
          const im = new Image();
          im.src = file(`${tall ? 'tall' : 'title'}-${time}`);
          return im.decode ? im.decode().catch(() => {}) : null;
        })
      ]);
    return Promise.race([all, enough]);
  }
  // Every card there could be, a few at a time, so that none of them turns up blank.
  async function fetchAll(ids, sides = [0, 1]) {
    const mine = run,
      queue = ids.flatMap((id) => sides.map((p) => [id, p]));
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        while (queue.length && on && mine === run) await fetchArt(...queue.shift());
      })
    );
  }

  function build() {
    box = h('div', { class: 'm-table' });
    root = h('div', { class: 'meridian', 'data-time': 'day', tabindex: '-1', role: 'region', 'aria-label': 'Meridian' });
    place = createPlace();
    // One stylesheet, as long as the game is open.
    root.append(h('style', {}, style), place.el, box);
    host.append(root);
    board = createBoard({ root, box });
    hud = createHud({ root, box, calls: { onward: () => play.calls.onward(), lantern: () => play.calls.lantern(), history: () => play.calls.history(), undo: () => play.calls.undo(), hint: () => play.calls.hint(), menu, sound: toggleSound } });
    beams = createBeams({ root: box, calm });
    reader = createReader({ root: box, board, onshut: () => play.unpin() });
    glance = createReader({ root: box, board });
    way = h('div', { class: 'm-way', 'data-time': 'day' }, h('button', { class: 'm-tool', type: 'button', 'aria-label': exit, title: exit, onclick: () => leave() }, svg(glyphs.shut)));
    box.append(way);
    acts = createActs({ root: box, board, place, beams, hud, sound, calm });
    front = createFront({ root, box, sound, memory });
    play = createPlay({ root, box, board, place, reader, glance, acts, hud, sound, memory, front, over });
    pair = createPair({ sound, front, play, to: { title, share: () => match(true), meet, lights: place.turn, choose, begin: goOn, over } });
  }

  // --- The scenes ---------------------------------------------------------------------------

  function clean(scene) {
    run++;
    at = scene;
    play.clear();
    front.stop();
    acts.forget();
    beams.clear();
    board.clear();
    board.light(null);
    root.dataset.scene = scene;
  }
  // The next match is dealt while you look at the title or at how the last one
  // went, so that its projects are there as soon as you want to choose.
  let dealt = null;
  const deal = () => (dealt ??= newMatch({ seed: (Math.random() * 2 ** 31) | 0, first: Math.random() < 0.5 ? 0 : 1 }));
  function prepare(S, cards = []) {
    const mine = run,
      then = (ids, sides) => () => mine === run && fetchAll(ids, sides);
    fetchAll(S.offers[0], [0]).then(then(S.offers[1], [1])).then(then(cards));
  }
  function title() {
    clean('title');
    place.show('far', 700);
    board.wait(700).then(() => at === 'title' && place.sweep(null));
    arrange();
    front.title({ play: () => match(false), two: () => (pair.open ? pair.meet() : match(true)), resume, learn, cards: front.gallery, rules: front.rules });
    place.ahead();
    prepare(deal());
  }
  // It's all yours while you choose, and the cards you're about to draw are on their way.
  function draft(S) {
    const there = place.view === 'near';
    clean('choose');
    prepare(S, upcoming(S));
    place.turn(0);
    place.sweep(0, there && !calm.matches ? 700 : 0);
    place.show('near', 900);
    sound.play('open');
    arrange();
  }
  async function match(two) {
    const S = deal();
    dealt = null;
    draft(S);
    const mine = run;
    for (const p of two ? [0, 1] : [0]) {
      if (p) {
        const ready = front.curtain(1, 'Choose your three projects.');
        front.stop(true);
        place.sweep(1);
        place.turn(1);
        await ready;
        if (mine !== run) return;
      }
      const list = await front.choose({ offers: S.offers[p], p, two, leave: title });
      if (mine !== run) return;
      act(S, { do: 'pick', p, list });
    }
    const level = front.level();
    if (!two) act(S, { do: 'pick', p: 1, list: pickThree(S, 1, level ? 0.2 : 1.6, S.r) });
    front.stop();
    begin(S, { mode: two ? 'two' : 'cpu', level, names: two ? ['Day', 'Night'] : ['You', 'Night'], holder: two ? 1 : 0 });
  }
  function begin(S, about) {
    at = 'table';
    root.dataset.scene = 'table';
    // The projects in this match first, and then the cards as they come.
    const mine = run;
    fetchAll([...S.picks[0], ...S.picks[1]].filter(Boolean)).then(() => mine === run && fetchAll(upcoming(S)));
    talks = !!about.script;
    arrange();
    place.sweep(null, calm.matches ? 0 : 1100);
    play.begin(S, about);
  }
  let talks = false;
  // --- With somebody on another phone. `pair` knows when.
  // Where the two of you find each other. `show` puts one of its two pages there.
  function meet(show) {
    const there = at === 'meet';
    clean('meet');
    place.turn(0);
    place.show('near', 900);
    show();
    place.sweep(null);
    arrange(there && !calm.matches ? 600 : 0);
  }
  function choose(S, { chosen, leave }) {
    draft(S);
    return front.choose({ offers: S.offers[0], p: 0, far: true, already: chosen, leave });
  }
  function goOn(S, about, fresh) {
    if (fresh) front.stop();
    else {
      clean('table');
      place.show('near', 900);
    }
    begin(S, about);
  }
  function resume() {
    const saved = memory.get('match'),
      S = saved && unpack(saved.S);
    if (!S) {
      memory.keep('match', null);
      return title();
    }
    clean('table');
    place.show('near', 900);
    begin(S, { ...saved.game, tale: saved.tale, stats: saved.stats, laid: true });
  }
  function learn() {
    clean('table');
    place.show('near', 900);
    const { S, lines, rival } = openLesson();
    begin(S, { mode: 'cpu', level: 0, names: ['You', 'Night'], script: { lines, rival }, laid: true });
  }
  async function over({ S, game, stats }) {
    // Somebody closed the page after the last move, and has come back.
    if (at !== 'table') {
      clean('table');
      place.show('near');
      arrange();
    }
    const mine = run,
      two = game.mode === 'two',
      won = two ? S.win < 2 : S.win === 0;
    if (game.script) memory.keep('learned', true);
    // What counts is how you do against the computer.
    else if (game.mode === 'cpu') {
      const name = won ? 'won' : 'lost',
        tally = { ...(memory.get(name) || {}) };
      if (S.win < 2) tally[game.level] = (tally[game.level] || 0) + 1;
      memory.keep(name, tally);
    }
    await board.wait(500);
    if (mine !== run) return;
    play.stop();
    at = 'over';
    // The sun takes its time to set, however much of a hurry anybody was in.
    board.speed = 1;
    sound.play(won ? 'win' : 'lose');
    if (S.win < 2) place.sweep(S.win, calm.matches ? 1 : 1900);
    root.dataset.scene = 'over';
    await board.wait(calm.matches ? 300 : 1300);
    if (mine !== run) return;
    front.results({ S, game, stats }, game.far ? { again: pair.again, home: pair.bye } : { again: () => match(two), home: title, real: () => match(false) });
    if (game.far) pair.ended();
    prepare(deal());
    if (won && !calm.matches) for (let i = 0; i < 4; i++) board.wait(i * 380).then(() => mine === run && beams.confetti({ x: board.T.W * (0.2 + 0.2 * i), y: board.T.H * 0.24 }, 44));
  }

  // --- Fitting the window --------------------------------------------------------------------

  function arrange(ms = 0) {
    if (!root) return;
    const all = root.getBoundingClientRect(),
      r = box.getBoundingClientRect(),
      T = board.resize(r.width, r.height, talks && at === 'table'),
      dy = r.top - all.top,
      // There's no sky while you choose your projects, so that the cards can be larger.
      sky = at === 'choose' || !T.wide ? 0 : T.sky + dy,
      line = T.wide ? all.width / 2 : front.line ? all.height * front.line : T.line + dy;
    root.toggleAttribute('data-tall-title', all.width / all.height <= 0.95);
    root.style.setProperty('--sky', sky + 'px');
    root.style.setProperty('--cut', line - dy + 'px');
    place.resize({ ...T, W: all.width, H: all.height, sky, line }, ms);
    hud.resize(T);
    beams.resize(T);
    front.resize();
    play.resize();
  }

  // --- Doors -------------------------------------------------------------------------------------

  function toggleSound() {
    sound.set(!sound.on);
    memory.keep('sound', sound.on);
    hud.volume(sound.on);
    sound.play('press');
  }
  function menu() {
    if (front.opened) return;
    front.menu({
      cards: front.gallery,
      rules: front.rules,
      home: pair.on ? pair.quit : title,
      exit: [exit, () => leave()],
      loud: () => sound.on,
      sounds: toggleSound,
      quick() {
        memory.keep('fast', !memory.fast);
        board.speed = memory.fast ? 1.7 : 1;
      },
      back: at === 'table' ? (play.talks ? 'Leave the lesson' : 'Leave this match') : at !== 'title' && 'Back to the title'
    });
  }
  function keys(e) {
    if (!on) return;
    // The village walks on these too.
    e.stopPropagation();
    if (e.defaultPrevented || front.curtained) return;
    if (front.opened) return;
    if (at === 'table' ? play.key(e) : front.key(e)) return e.preventDefault();
    if (e.key === 'Escape') {
      e.preventDefault();
      at === 'title' ? leave() : at === 'meet' ? front.back() : menu();
    }
  }
  const wake = () => on && sound.wake();
  function pointed(e) {
    if (at !== 'title' || finger(e)) return;
    want = place.clampLean((e.clientX / innerWidth - 0.5) * 0.3);
  }

  return {
    load,
    // Somebody may have sent you a code. With `meet`, you're here to enter one.
    enter({ loud = false, code, meet: door = false } = {}) {
      if (!root) build();
      on = true;
      clock = sway = want = 0;
      sound.set(memory.get('sound') ?? loud);
      hud.volume(sound.on);
      sound.arrive(true);
      addEventListener('keydown', keys, true);
      root.addEventListener('pointerdown', wake, true);
      root.addEventListener('pointermove', pointed);
      // A press on nothing. Buttons take care of themselves, and so does an open card.
      root.addEventListener('click', (e) => at === 'table' && !e.target.closest('button,.m-reader') && play.outside());
      if (!pair.arrive(code)) door && pair.open ? pair.meet() : title();
      root.focus({ preventScroll: true });
      if (root.animate) root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'ease-out' });
    },
    frame(dt) {
      if (!on) return;
      // Everything waits while you're reading.
      const reads = front.opened || play.reads,
        time = reads ? 0 : dt;
      clock += dt;
      beams.speed = board.speed;
      board.frame(time);
      beams.frame(time);
      if (!reads) play.tick();
      if (at !== 'title' || calm.matches) return;
      if (!matchMedia('(hover:hover)').matches) want = Math.sin(clock * 0.4) * 0.07;
      sway += (want - sway) * Math.min(1, dt * 3.2);
      place.lean(sway);
    },
    resize() {
      if (on) arrange();
    },
    visible(is) {
      if (!is) sound.hush();
      else if (on) sound.wake();
    },
    close() {
      if (!on) return;
      on = false;
      run++;
      removeEventListener('keydown', keys, true);
      pair.rest();
      sound.arrive(false);
      sound.hush();
      // The village is already there behind it.
      const [gone, its, screens] = [root, play, front],
        end = () => {
          its.clear();
          screens.stop();
          gone.remove();
        };
      root = null;
      gone.inert = true;
      if (calm.matches || !gone.animate) return end();
      gone.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-in-out', fill: 'forwards' }).finished.then(end, end);
    },
    // For the checks.
    get state() {
      return { at, on, root, board, acts, beams, hud, reader, front, memory, sound, place, play: play && play.state, game: play, pair, scenes: { title, match, learn, resume, over } };
    }
  };
}
