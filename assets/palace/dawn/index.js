// Ship by Dawn. world.js hands over the village when somebody steps into the oil
// in the Skills Garage, and gets it back exactly as it was when they leave.
import { createStage } from './stage.js';
import { createNight, STEP } from './night.js';
import { lampSpots } from './arena.js';
import { HOURS, bugs as kinds, landmarks, shifts, skills, topOf } from './rules.js';
import { jobs } from './forms-know.js';
import { controls } from './controls.js';
import { memory } from './save.js';
import { panel } from './panel.js';
import { lettering, titleBugs } from './title.js';
import { score } from './score.js';

const { sin, cos, min, max, hypot, exp, PI } = Math;
const smooth = (t) => t * t * (3 - 2 * t),
  settle = (t) => 1 - (1 - t) ** 3,
  mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const LENS = 2 * Math.tan((32 * PI) / 360);

// The four who work at the Gym Command Center, with things they really said.
const remarks = [
  'Morning check-in volume is 15% above average. Peak hour approaching.',
  'Saturday HIIT is full again. Adding to waitlist…',
  'Three reviews pending reply. Prioritizing the critical ones first.',
  'Wednesday 6 PM is the new peak hour, surpassing Monday evenings.'
];
// The five moods, and what each of them does.
const moods = {
  joyful: 'Joyful. Sparks come to you.',
  peaceful: 'Peaceful. It keeps them away.',
  restless: 'Restless. It jumps from bug to bug.',
  melancholic: 'Melancholic. It looks after you.',
  intense: 'Intense. It hits harder.'
};
const pressed = {
  bang: 'Everything went off at once',
  sleep: 'Everybody fell asleep',
  sweep: 'Somebody tidied up',
  tea: 'A cup of tea. Your flame feels better',
  panic: 'They panicked'
};

export function createGame(view) {
  const { root, calm, software } = view,
    save = memory(),
    { data } = save,
    stage = createStage(view),
    { rig, lights } = stage,
    sound = score();
  let state = 'asleep',
    ui,
    hands,
    lobby,
    title,
    night,
    wide = 1,
    high = 1,
    seconds = 0,
    owed = 0,
    rush = false,
    pace = 1,
    news = null,
    pointer = null,
    ready = false;

  /* ---------------- things that happen a bit later ---------------- */
  let cues = [];
  const later = (wait, act) => cues.push({ wait, act });
  function runCues(dt) {
    for (const cue of [...cues]) {
      if ((cue.wait -= dt) > 0 || !cues.includes(cue)) continue;
      cues.splice(cues.indexOf(cue), 1);
      cue.act();
    }
  }

  /* ---------------- camera moves ---------------- */
  // Seven numbers: where it is, what it looks at and how wide it sees.
  let shot = null;
  function glide(to, time, { ease = smooth, sway = 0, then } = {}) {
    shot = { from: [...stage.pose], to: typeof to === 'function' ? to : () => to, time: calm.matches ? 0 : time, age: 0, ease, sway, then };
    rig.free = move;
  }
  function move(dt) {
    shot.age += dt;
    const t = shot.time ? min(1, shot.age / shot.time) : 1,
      pose = mix(shot.from, shot.to(), shot.ease(t));
    if (shot.sway && !calm.matches) {
      pose[0] += sin(shot.age * 0.23) * shot.sway;
      pose[2] += sin(shot.age * 0.31) * shot.sway * 0.6;
    }
    if (t === 1 && shot.then) {
      const { then } = shot;
      shot.then = null;
      then();
    }
    return pose;
  }
  const tall = () => wide / high < 0.85;
  // All the letters, in whatever height the words underneath leave them.
  let room = 0,
    roomTo = 0;
  function measure() {
    const top = ui.words() / high;
    roomTo = max(0.3, min(0.62, top ? top - 0.025 : tall() ? 0.53 : high < 520 ? 0.5 : 0.6));
    room ||= roomTo;
  }
  function titleShot() {
    const plan = lettering(tall()),
      pitch = (66 * PI) / 180,
      above = tall() ? 0.05 : 0.075;
    const far = max(plan.wide / (tall() ? 0.86 : 0.76) / (LENS * (wide / high)), ((plan.bottom - plan.top + 0.6) * sin(pitch)) / (room - above) / LENS);
    const z = (plan.top + plan.bottom) / 2 + ((0.5 - (room + above) / 2) * LENS * far) / sin(pitch);
    return [0, sin(pitch) * far, z + cos(pitch) * far, 0, 0, z, 32];
  }
  // The whole village at once, however narrow the screen.
  function sky(up = 1) {
    const far = max(72, 48 / (LENS * (wide / high))) * up;
    return [0, 0.84 * far, 13 + 0.54 * far, 0, 0, 13, 32];
  }
  const garageShot = () => [-9.2, 6.4, 19.5, -14.6, 0.8, 10.2, 32];

  /* ---------------- the title ---------------- */
  function makeLobby() {
    lobby = createNight({ seed: Math.floor(Math.random() * 1e9), crowd: 260 });
    lobby.lamps.length = 0;
    idle = 0;
    Object.assign(lobby.hero, { ...reading(0), face: -PI / 2, safe: 0 });
    title = titleBugs(lobby, calm);
  }
  // While nobody is at the controls he walks up and down between the lines.
  function reading(metres) {
    const { lanes, wide: long } = lettering(tall()),
      line = long + 1.6,
      lap = Math.floor(metres / line),
      along = metres - lap * line;
    return { x: (lap % 2 ? 1 : -1) * (along - line / 2), z: lanes[lap % lanes.length] };
  }
  let idle = 0;
  // You can already walk around while the game waits for you. The light goes
  // where the pointer is, and the letters mind.
  function stroll(dt, input) {
    const { hero, ground } = lobby;
    let { x, z } = input,
      quick = 1;
    if (x || z) {
      idle = 0;
      pointer = null;
    } else if (pointer) {
      const to = stage.under(pointer.x, pointer.y),
        dx = to.x - hero.x,
        dz = to.z - hero.z,
        d = hypot(dx, dz);
      idle = 0;
      quick = 1.7;
      if (d > 0.15) {
        x = (dx / d) * min(1, d);
        z = (dz / d) * min(1, d);
      }
    } else if ((idle += dt) > 1.4 && state === 'title' && !calm.matches) {
      const to = reading((idle - 1.4) * 1.7),
        dx = to.x - hero.x,
        dz = to.z - hero.z,
        d = hypot(dx, dz) || 1;
      x = (dx / d) * min(0.62, d);
      z = (dz / d) * min(0.62, d);
    }
    const grip = min(1, dt * 12);
    hero.vx += (x * 3.55 * quick - hero.vx) * grip;
    hero.vz += (z * 3.55 * quick - hero.vz) * grip;
    const bx = hero.x,
      bz = hero.z;
    hero.x += hero.vx * dt;
    hero.z += hero.vz * dt;
    ground.settle(hero, hero.r);
    const gone = hypot(hero.x - bx, hero.z - bz);
    hero.walked += gone;
    hero.moving = gone / dt > 0.35;
    if (hypot(x, z) > 0.12) hero.face = Math.atan2(x, z);
    hero.px = undefined;
  }
  // Only the garage kept its light.
  function lightsOut(now) {
    for (const { id } of lampSpots) {
      if (id === 'skills') lights.light(id, false);
      else if (now) Object.assign(lights.wards.find((ward) => ward.id === id), { power: 0, goal: 0, leaf: 0, flicker: 0, reach: 40 });
    }
  }
  let dim = 0,
    dimTo = 0,
    sun = 0,
    sunTo = 0,
    gloom = 0,
    gloomTo = 0;
  // The village as people find it: as they left it the first time, in the dark
  // after that, and in the morning light once a night was won.
  const found = () => (!data.nights ? 'lit' : data.won ? 'morning' : 'dark');
  function asFound() {
    const how = found();
    if (how === 'dark') lightsOut(true);
    dim = dimTo = how === 'dark' ? 1 : 0;
    sun = sunTo = how === 'morning' ? 1 : 0;
    return how;
  }
  function showTitle() {
    if (state !== 'falling' && state !== 'record') return;
    state = 'title';
    sound.title();
    hands.on = true;
    ui.hud.hidden = true;
    ui.title({ play, record, leave });
    measure();
  }
  function arrive(from) {
    state = 'falling';
    room = 0;
    measure();
    makeLobby();
    title.gather(tall(), true);
    const how = asFound(),
      order = ['lookout', 'library', 'garden', 'projects', 'patio'];
    stage.look(...(from || sky(1.32)));
    sound.play('fall');
    // One switch after another.
    const switchOff = (start, gap) => order.forEach((id, i) => later(start + i * gap, () => {
      lights.out(id, 0.42);
      sound.play('clunk', i);
      dimTo = (i + 1) / order.length;
    }));
    if (how === 'lit' && !calm.matches) {
      for (const bug of lobby.bugs) bug.wait += 2.3;
      glide(sky, 1.25, { ease: settle });
      switchOff(1.15, 0.36);
      later(2.75, () => glide(titleShot, 2.1, { sway: 0.22 }));
      later(4.35, showTitle);
    } else if (how === 'morning' && !calm.matches) {
      // You had your morning. It is nine in the evening again.
      sunTo = 0;
      for (const bug of lobby.bugs) bug.wait += 0.7;
      glide(titleShot, 2.3, { ease: settle, sway: 0.22 });
      switchOff(0.3, 0.17);
      later(1.7, showTitle);
    } else {
      lightsOut(true);
      dim = dimTo = 1;
      sun = sunTo = 0;
      glide(titleShot, 1.5, { ease: settle, sway: 0.22 });
      later(calm.matches ? 0 : 0.95, showTitle);
    }
  }
  // Any key or tap gets you there faster.
  function skipArrival() {
    if (state !== 'falling') return;
    cues = [];
    lightsOut(true);
    dim = dimTo = 1;
    sun = sunTo = 0;
    for (const bug of lobby.bugs) bug.wait = min(bug.wait, 0.2);
    glide(titleShot, 0.7, { ease: settle, sway: 0.22 });
    later(0.35, showTitle);
  }
  function record() {
    state = 'record';
    ui.record({ back: showTitle });
  }

  /* ---------------- choosing a first tool ---------------- */
  function play(loud) {
    setSound(loud);
    title.scatter();
    sound.play('scatter');
    chooseTool();
  }
  function chooseTool() {
    state = 'wall';
    cues = [];
    gloomTo = 0;
    lights.light('skills');
    hands.on = true;
    ui.close();
    ui.hud.hidden = true;
    sunTo = 0;
    glide(garageShot, 1.6, { sway: 0.15 });
    later(calm.matches ? 0 : 0.5, () => ui.wall({ start: begin, first: data.start, crunch: data.hard, pick: () => sound.play('peg') }));
    sound.wall();
  }

  /* ---------------- the night ---------------- */
  function begin(tool, crunch = false) {
    if (state !== 'wall' && state !== 'over' && state !== 'paused') return;
    data.start = tool;
    data.hard = crunch;
    data.nights++;
    save.keep();
    ui.close();
    ui.hud.hidden = true;
    cues = [];
    night = createNight({ seed: Math.floor(Math.random() * 1e9), crunch, crowd: software ? 150 : 240, view: min(15.5, stage.reach() + 0.9) });
    night.begin(tool);
    stage.tricks.clear();
    stage.dust.clear();
    lightsOut(true);
    dim = dimTo = 1;
    sun = sunTo = gloom = gloomTo = 0;
    owed = 0;
    pace = 1;
    rush = false;
    stage.start(night);
    stage.remember(night);
    hints.start();
    spoken = 6;
    saidAt = {};
    glide(() => stage.seat(rig.x, rig.z, 1), 1.05, { ease: settle, then: () => (rig.free = null) });
    state = 'night';
    hands.on = true;
    ui.begin(night);
    sound.begin();
    sound.play('strike');
  }
  const at = {};
  function heroAt() {
    return stage.project(stage.hero.x, 0.5, stage.hero.z, at);
  }
  // Everything the game says happened goes to the picture, the sound and the words.
  function hear() {
    const { events } = night;
    for (const event of events) {
      stage.on(event, night);
      sound.event(event, night);
      told[event.type]?.(event);
    }
    events.length = 0;
  }
  let fixedAt = -9,
    spoken = 6,
    saidAt = {};
  // Some things happen all the time and are only worth a mention now and then.
  function often(name, gap) {
    if (night.time - (saidAt[name] ?? -99) < gap) return false;
    saidAt[name] = night.time;
    return true;
  }
  const told = {
    hour({ hour, title: name }) {
      const { boss } = shifts[hour] || {};
      // A boss announces itself. Anything else is a headline first, and then
      // the small print under the clock.
      if (boss || hour >= HOURS) return ui.hour(name);
      ui.hour('');
      ui.news(name, '');
      later(3.1, () => ui.hour(name));
    },
    warning: ({ kind }) => ui.news(kinds[kind].name, kinds[kind].about, { bad: true, long: 3.8 }),
    swarm({ kind }) {
      if (kind === 'loop') ui.news('Infinite loop', 'You’re inside it. Break out.', { bad: true, long: 2.6 });
      else if (kind === 'typo') ui.news('Typos', 'A whole page of them.', { bad: true, long: 2 });
      else ui.news('Null moths', 'They saw your light.', { bad: true, long: 2 });
    },
    noticed: ({ lamp }) => {
      const spot = lampSpots.find(({ id }) => id === lamp);
      ui.say('They noticed', spot.x, 1.9, spot.z, { long: 1.8 });
    },
    lamp({ id }) {
      lights.light(id);
      save.teach('lamp');
      ui.news(landmarks[id].name, landmarks[id].gift, { long: 4.2 });
    },
    awake: () => ui.news('Every lamp is lit', 'The whole village is behind you. You hit 15% harder.', { long: 4 }),
    ship({ project, team }) {
      save.ship(project);
      ui.shipped(project, team);
    },
    // What was new and what got better, said out loud as well.
    chose({ card: { id, level, fresh, ship, rest } }) {
      if (ship || rest) return;
      const { x, z } = night.hero;
      ui.say(fresh ? `New: ${skills[id].name}` : `${skills[id].name}, level ${level}${level === topOf(id) ? '. Ready to ship' : ''}`, x, 1.75, z, { kind: fresh ? '.new' : '.up', long: 1.9 });
    },
    // The real one once said minus 27, to a ride with a low battery.
    ride({ x, z, minutes }) {
      if (often('ride', 2.4)) ui.say(minutes < 0 ? `Minus ${-minutes} minutes?` : `${minutes} minutes`, x, 1.6, z);
    },
    dream: ({ title: name, x, z }) => ui.say(name, x, 1.7, z, { kind: '.talk', long: 2.8 }),
    called({ id, x, z }) {
      if (often('called', 5)) ui.say(`${skills[id].name}, again!`, x, 1.1, z);
    },
    mood({ mood }) {
      if (often('mood', 9)) ui.say(moods[mood], night.hero.x, 1.8, night.hero.z, { long: 2 });
    },
    lived({ job }) {
      const next = jobs[(job + 1) % jobs.length];
      if (often('lived', 4)) ui.say(`${/^[aeiou]/.test(next) ? 'An' : 'A'} ${next}, this time`, night.hero.x, 1.8, night.hero.z, { long: 1.8 });
    },
    class: ({ n, x, z }) => ui.say(`Class ${n} is over. They throw harder now.`, x, 1.8, z, { long: 2.4 }),
    restored: ({ x, z }) => ui.say('Restored from a backup', x, 1.8, z, { long: 2.2 }),
    frog: ({ x, z }) => ui.say('It’s hungry', x, 2, z, { long: 1.6 }),
    hand: ({ name, worth, x, z }) => ui.say(name, x, 1.55, z, { kind: worth > 3 ? '.big' : '', long: worth > 3 ? 1.5 : 0.95 }),
    remember: ({ kind, x, z }) => ui.say(`It knows ${kinds[kind].name.toLowerCase()}s now`, x, 1.2, z, { long: 2 }),
    caught: ({ x, z }) => ui.say('Caught it', x, 1.5, z),
    again: () => ui.news('Run it again', 'That was the spare one.', { long: 2.6 }),
    pressed: ({ does }) => ui.news(pressed[does], '', { long: 1.8 }),
    fixed({ x, z }) {
      if (night.time - fixedAt < 7) return;
      fixedAt = night.time;
      ui.say('Reopened', x, 0.9, z, { long: 1.4 });
    },
    feature: ({ x, z, number }) => ui.say(`Feature ${number}`, x, 2.6, z, { long: 1.5 }),
    hurt: () => ui.hurt(),
    dash: () => save.teach('dash'),
    choose() {
      state = 'choice';
      hands.on = false;
      hands.on = true;
      ui.hint(null);
      later(0.14, deal);
    },
    over: ({ won }) => finish(won)
  };
  function deal() {
    chosen = 0;
    ui.choice(night, {
      choose(index) {
        sound.play('strike');
        chosen = 1;
        later(calm.matches ? 0.05 : 0.25, () => {
          night.choose(index);
          ui.close();
          state = 'night';
          pace = 0.12;
          hear();
        });
      },
      reroll() {
        if (!night.reroll()) return;
        sound.play('shuffle');
        deal();
      }
    });
    dealt = seconds;
  }
  let chosen = 0,
    dealt = 0;

  // What a new player needs to know, one thing at a time.
  const hints = {
    since: 0,
    walked: 0,
    start() {
      this.walked = night.hero.walked;
      this.since = 0;
    },
    show(dt) {
      const { hero, time } = night,
        touch = hands.last === 'touch',
        { taught } = data;
      this.since += dt;
      if (!taught.walk) {
        if (hero.walked - this.walked > 7 && time > 3) save.teach('walk');
        return ui.hint(touch ? 'Drag anywhere to walk. Your tool works by itself.' : '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrows to walk. Your tool works by itself.');
      }
      if (!taught.sparks && time > 7) {
        if (hero.level > 1) save.teach('sparks');
        return ui.hint('Pick up the sparks that bugs leave behind.');
      }
      if (!taught.dash && time > 24) {
        return ui.hint(touch ? 'Tap the bolt to dash through a crowd.' : '<kbd>Space</kbd> to dash through a crowd.');
      }
      if (!taught.lamp && time > 44) return ui.hint('Stand next to a dark lamp until it lights up. It will help you.');
      ui.hint(null);
    }
  };
  // Two arrows at most: the nearest dark lamp, and whatever is most pressing.
  function arrows() {
    const { hero, lamps, drops, boss, button } = night;
    let dark = null,
      least = Infinity;
    for (const lamp of lamps) {
      const d = hypot(lamp.x - hero.x, lamp.z - hero.z);
      if (!lamp.lit && d < least) {
        least = d;
        dark = lamp;
      }
    }
    ui.point('lamp', dark, 'lamp', '#ffb84a', wide, high);
    ui.point('crate', drops.find((drop) => drop.kind === 'crate'), 'star', '#ffd051', wide, high);
    ui.point('boss', boss, 'bug', '#ff5a3c', wide, high);
    ui.point('button', button, 'fiction', '#ff5a3c', wide, high);
  }
  function talk(dt) {
    const office = night.mine.find(({ project }) => project === 'office');
    if (!office?.bits?.length || (spoken -= dt) > 0) return;
    spoken = 11;
    const person = office.bits[Math.floor(Math.random() * office.bits.length)];
    ui.say(remarks[person.who], person, 1.25, 0, { kind: '.talk', long: 3.6 });
  }
  function run(dt) {
    const input = hands.read();
    rush ||= input.dash;
    pace += (1 - pace) * (1 - exp(-dt * 5));
    if (pace > 0.98) pace = 1;
    owed = min(owed + dt * pace, STEP * 6);
    while (owed >= STEP && state === 'night') {
      owed -= STEP;
      stage.remember(night);
      night.step({ x: input.x, z: input.z, dash: rush });
      rush = false;
      hear();
    }
    stage.frame(night, dt * pace, state === 'night' ? min(1, owed / STEP) : 1);
    sound.frame(night, dt);
    ui.update(night);
    if (state === 'ending') return;
    arrows();
    hints.show(dt);
    talk(dt);
    if (hands.last !== shownHands) ui.hands((shownHands = hands.last));
  }
  let shownHands = '';

  /* ---------------- how it ends ---------------- */
  function finish(won) {
    state = 'ending';
    hands.on = false;
    ui.hint(null);
    ui.curtain(true);
    news = save.record(night.over, night.crunch);
    sound.end(won);
    for (const name of ['lamp', 'crate', 'boss', 'button']) ui.point(name, null);
    if (won) {
      pace = 0.35;
      later(0.9, () => {
        // Morning. Whatever was still dark comes back.
        sunTo = 1;
        pace = 1;
        for (const { id } of lampSpots) if (!night.lamps.find((lamp) => lamp.id === id).lit) lights.light(id);
        ui.news('6 AM', 'You made it.', { long: 4 });
        glide(dawnShot, 6.5, { sway: 0.3 });
      });
      later(6.2, results);
    } else {
      pace = 0.22;
      ui.quiet();
      // Every lamp goes with it, the furthest one first.
      const { hero, lamps } = night,
        lit = lamps.filter((lamp) => lamp.lit).sort((a, b) => hypot(b.x - hero.x, b.z - hero.z) - hypot(a.x - hero.x, a.z - hero.z));
      lit.forEach(({ id }, i) => later(0.45 + i * 0.16, () => {
        lights.out(id, 0.35);
        sound.play('clunk', i);
      }));
      later(0.5, () => (gloomTo = 1));
      glide(() => stage.seat(night.hero.x, night.hero.z, 0.62), 2.2, { ease: settle });
      later(2.3, results);
    }
  }
  // Up over the lookout, facing where the sun comes from.
  function dawnShot() {
    return tall() ? [-19, 21, 45, 11, 11.5, 9, 52] : [-21, 21, 47, 10.5, 9.6, -1, 44];
  }
  function results() {
    state = 'over';
    hands.on = true;
    ui.hud.hidden = true;
    ui.over(night, news, { again: chooseTool, leave });
  }

  /* ---------------- pausing and leaving ---------------- */
  function pause() {
    if (state !== 'night') return;
    state = 'paused';
    hands.on = false;
    hands.on = true;
    sound.hush(true);
    ui.paused(night, {
      resume,
      restart: () => {
        sound.hush(false);
        chooseTool();
      },
      leave,
      toggle: () => setSound(!sound.loud),
      loud: () => sound.loud
    });
  }
  function resume() {
    if (state !== 'paused') return;
    state = 'night';
    pace = 0.12;
    ui.close();
    sound.hush(false);
  }
  function setSound(loud) {
    data.sound = loud;
    save.keep();
    if (loud) sound.wake();
    sound.loud = loud;
    ui.loud(loud);
  }
  let shut = -1;
  function leave() {
    if (state === 'leaving') return;
    state = 'leaving';
    hands.on = false;
    ui.close();
    cues = [];
    sound.hush(false);
    sound.end();
    shut = 0;
  }
  function close() {
    if (state === 'asleep') return;
    state = 'asleep';
    shut = -1;
    cues = [];
    hands.stop();
    ui.stop();
    sound.stop();
    stage.close();
    night = lobby = title = null;
  }

  /* ---------------- buttons ---------------- */
  function press({ code, repeat, target }) {
    if (code === 'KeyM' && !repeat) {
      setSound(!sound.loud);
      return true;
    }
    const confirm = code === 'Enter' || code === 'Space' || code === 'NumpadEnter',
      back = code === 'Escape' || code === 'KeyP';
    const sideways = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[code];
    if (state === 'falling') {
      if (!repeat) skipArrival();
      return true;
    }
    if (state === 'night') {
      if (code === 'Space' || code.startsWith('Shift')) {
        if (!repeat) hands.dash();
        return true;
      }
      if (back) {
        pause();
        return true;
      }
      return false;
    }
    if (state === 'choice') {
      const n = /^(?:Digit|Numpad)([1-4])$/.exec(code);
      if (n) pickCard(n[1] - 1);
      else if (code === 'KeyR' && !repeat) reroll();
      else if (confirm) {
        // A thumb still on the dash mustn't pick a card.
        if (!repeat && seconds - dealt > 0.3) document.activeElement?.click();
      } else if (sideways || code === 'KeyA' || code === 'KeyD') ui.step(sideways || (code === 'KeyA' ? -1 : 1));
      else return code !== 'Tab';
      return true;
    }
    if (back && !repeat) {
      if (state === 'paused') resume();
      else if (state === 'record') showTitle();
      else if (state === 'title' || state === 'over') leave();
      else if (state === 'wall') toTitle();
      return true;
    }
    if (sideways && state !== 'title' && !target?.closest?.('.field')) {
      ui.step(sideways);
      return true;
    }
    return false;
  }
  function toTitle() {
    state = 'falling';
    makeLobby();
    title.gather(tall(), true);
    ui.close();
    glide(titleShot, 1.3, { sway: 0.22 });
    later(0.8, showTitle);
  }
  function pickCard(index) {
    if (!chosen && seconds - dealt > 0.12) ui.cards[index]?.click();
  }
  function reroll() {
    if (!chosen) ui.reroll();
  }
  // A gamepad does everything the keys do.
  function pad(button) {
    const code = { 0: 'Enter', 1: 'Escape', 9: 'Escape', 2: 'KeyR', 3: 'KeyR', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' }[button];
    if (state === 'night') {
      if (button === 9) return press({ code: 'Escape' });
      return false;
    }
    if (!code) return false;
    if (code === 'Enter' && state !== 'choice') document.activeElement?.click();
    else press({ code });
    return true;
  }

  /* ---------------- every frame ---------------- */
  function frame(dt) {
    if (state === 'asleep') return;
    sharpen(dt);
    dt = min(0.1, max(0.001, dt));
    seconds += dt;
    runCues(dt);
    dim += (dimTo - dim) * (1 - exp(-dt * 4));
    room += (roomTo - room) * (1 - exp(-dt * 5));
    sun += max(-dt * 1.2, min(dt / 5.5, sunTo - sun));
    lights.dim(dim);
    lights.dawn(smooth(sun));
    lights.gloom((gloom += (gloomTo - gloom) * (1 - exp(-dt * 2.6))));
    lights.rise(smooth(max(0, min(1, (stage.pose[1] - 24) / 40))));
    view.light(seconds, smooth(sun));
    if (state === 'night') run(dt);
    else {
      const input = state === 'title' || state === 'wall' || state === 'record' ? hands.read() : (hands.poll(), { x: 0, z: 0 });
      if (state === 'choice' || state === 'paused') stage.frame(night, state === 'paused' ? 0.0001 : dt * 0.1);
      else if (state === 'ending' || state === 'over') stage.frame(night, dt * (state === 'ending' ? pace : 1));
      else if (state === 'leaving' && night) stage.frame(night, dt);
      else {
        if (state !== 'wall' && state !== 'leaving') stroll(dt, input);
        title.step(dt, idle > 0);
        stage.frame(lobby, dt);
      }
      sound.frame(night, dt);
    }
    ui.frame(dt);
    if (shut >= 0) {
      shut += dt / 0.34;
      ui.flood.style.opacity = min(1, shut);
      if (shut >= 1.05) {
        // It stays dark until whoever let us in has put things away.
        shut = -1;
        view.leave();
        if (state === 'asleep') return;
      }
    }
    view.draw(stage.camera);
  }
  // A slow computer gets a softer picture rather than a slower night.
  let usual = 0.0125,
    sharp = 1,
    settling = 1.5;
  function sharpen(dt) {
    if (state !== 'night') return;
    usual += (min(dt, 0.1) - usual) * 0.025;
    if ((settling -= dt) > 0 || usual < 0.0215 || sharp <= 0.6) return;
    sharp = max(0.6, sharp - 0.14);
    usual = 0.0125;
    settling = 2;
    view.sharpen?.(sharp);
  }

  return {
    // Sculpts everybody a few milliseconds at a time. True when it's done.
    prepare(budget) {
      if (ready) return true;
      if (!stage.rehearse(budget)) return false;
      stage.warm();
      return (ready = true);
    },
    // The village from high up, for whoever looks into the oil. Says how much
    // is crawling around down there.
    glimpse(eye, target) {
      const { renderer, scene } = view,
        before = renderer.getRenderTarget();
      lights.start();
      const how = asFound();
      lights.dim(dim);
      lights.dawn(sun);
      lights.rise(1);
      view.light(seconds, sun);
      lights.advance(0);
      try {
        renderer.setRenderTarget(target);
        renderer.render(scene, eye);
      } finally {
        renderer.setRenderTarget(before);
        lights.stop();
      }
      return how === 'morning' ? 0 : 1;
    },
    // With sound from the start, if the visitor was already listening. `from` is
    // the camera's position if the visitor came falling out of the sky.
    enter({ loud = false, from } = {}) {
      while (!this.prepare(1e9));
      stage.open();
      ui = panel(root, { data, project: stage.project });
      hands = controls(ui.field, { heroAt, press, pad });
      if (loud) setSound(true);
      else ui.loud(false);
      ui.hands(matchMedia('(pointer:coarse)').matches ? 'touch' : 'keys');
      ui.pause.addEventListener('click', pause);
      ui.sound.addEventListener('click', () => setSound(!sound.loud));
      ui.rush.lastChild.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        event.stopPropagation();
        hands.dash();
      });
      ui.field.addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
        if (pointerType === 'mouse') pointer = { x: clientX, y: clientY };
      });
      ui.field.addEventListener('pointerdown', skipArrival);
      ui.field.addEventListener('pointerleave', () => (pointer = null));
      hands.on = true;
      night = null;
      shut = -1;
      sharp = 1;
      stage.resize(wide, high);
      arrive(from);
    },
    frame,
    resize(w, h) {
      wide = w;
      high = h;
      stage.resize(w, h);
      if (state === 'title' || state === 'falling' || state === 'record') {
        title.gather(tall(), false);
        measure();
      }
    },
    // Somebody looked away. The night waits for them.
    visible(on) {
      if (!on) pause();
      if (state !== 'paused') sound.hush(!on);
    },
    close,
    get state() {
      return state;
    },
    // For the tests and for playing without hands.
    get night() {
      return night;
    },
    stage,
    sound,
    data
  };
}
