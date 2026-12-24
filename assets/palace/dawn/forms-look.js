// What everything the skills ship looks like. Like the stage it only reads the
// game: every look is called once a frame with the thing itself, its numbers
// and the night it's in.
import { floorAt } from './arena.js';
import { BEAT, bugs as kinds } from './rules.js';
import { seatOf } from './forms-know.js';
import { wordRibbon } from './ink.js';

const tau = Math.PI * 2,
  { sin, cos, min, max, abs, floor, ceil, hypot, atan2, exp } = Math;
const figureOf = (kind) => (kind === 'ours' || kind === 'theirs' ? 'half' : kind === 'stack' ? 'stackHead' : kind);
const keypad = [...'123A456B789C*0#D'].map((key) => (/\d/.test(key) ? key : `char${key}`));
const furniture = ['desk', 'chair', 'rack', 'oven'];

export function formLooks({ art, beside, calm, clock, dust, globe, group, hue, lasers, lines, mark, put, shadow, sign, sound, stage, tints, waveTint, where }) {
  const H = stage.hero,
    list = (hexes, k = 1) => hexes.map((hex) => hue(hex, k));
  const { white, gold, danger } = tints;
  const chart = hue('#f0c060', 1.25),
    helpBlue = hue('#4f8dff', 1.2),
    phone = hue('#ffd23f', 1.25),
    phonePale = hue('#a8c4e8'),
    bond = ['#4e8cff', '#ff8a5c', '#00b3ff', '#ffd166', '#b28dff', '#3ddc97', '#ff6fae', '#9be15d'],
    bondTint = list(bond, 1.2),
    court = hue('#ffe9c4'),
    neon = ['#00f5ff', '#ff5fd2', '#ff9f43', '#b7f34a', '#a58bff', '#ff6b6b'],
    neonTint = list(neon, 1.1),
    lifeTint = list(['#3e8fe8', '#e87ba4', '#eda100', '#22b98a'], 1.1),
    donut = ['#27ff88', '#ff9ffc', '#ff4b4b', '#ffffff'],
    donutTint = list(donut, 1.1),
    classTint = list(['#2f74ff', '#7b2ff0', '#b832c8', '#e6359a'], 1.3),
    quizTint = list(['#7a5cff', '#a04df0', '#5a78ff', '#c24fd8']),
    right = hue('#2ee58a', 1.15),
    wrong = hue('#4b4668'),
    pick = hue('#ff4fa3', 1.3),
    vinyl = hue('#8a5cff', 1.1),
    tapeInk = ['#5f7bff', '#8f6bff', '#c65bff', '#ff5fc8'],
    brass = hue('#ffce5a', 1.1),
    cycleGreen = hue('#3ddc84', 1.1),
    pimento = hue('#ff5a2e', 1.25),
    sepia = hue('#7f8fd0'),
    petTint = hue('#ff9e80', 1.35),
    sickly = hue('#b6f04a', 1.2),
    giftTint = list(['#e23c3c', '#2f9d5a', '#2f6fd6', '#a24bd8']),
    goldGift = hue('#ffc53d', 1.25),
    bubble = hue('#fff0c0', 1.2);
  const dream = { triumph: '#47e39b', grind: '#ffc266', calm: '#56e1f0', storm: '#a594ff', wonder: '#7db2ff' },
    dreamTint = Object.fromEntries(Object.entries(dream).map(([mood, hex]) => [mood, hue(hex, 1.3)]));
  const mood = Object.fromEntries(
    Object.entries({ joyful: '#fbbf24', peaceful: '#4ade80', restless: '#a78bfa', melancholic: '#60a5fa', intense: '#f87171' }).map(([name, hex]) => [name, hue(hex, 1.1)])
  );
  const words = [],
    shade = [...mood.peaceful];
  // Squashed for a moment after a jump.
  const landed = (bit, every) => {
    const t = bit.t < 1 ? 0 : 1 - (every - bit.time - bit.wait) / 0.16;
    return Number.isFinite(t) ? max(0, min(1, t)) : 0;
  };

  const looks = {
    /* ---------------- what the tools ship ---------------- */
    helpqueue(tool) {
      tool.queue?.forEach((bug, i) => {
        if (bug.dead || i > 8) return;
        const { x, y, z } = where(bug),
          size = i ? 0.5 : 0.92,
          up = floorAt(x, z) + y + bug.r * 1.7 + 0.32 + size * 0.36 + 0.05 * sin(clock.value * 8 + bug.seed * 9);
        // The first one has been waving the longest.
        sign('hand', x, up, z, size, size, white, 1, 0, sin(clock.value * (i ? 7 : 13) + bug.seed * 9) * 0.26, 4);
        sign(String(i + 1), x + size * 0.56, up + size * 0.36, z, size * 0.6, size * 0.6, i ? white : phone, 1, 0, 0, 2);
        if (i) return;
        // It's their turn, and you're already on your way.
        const r = bug.r + 0.34 + 0.05 * sin(clock.value * 6);
        mark('spot', x, z, r * 1.5, r * 1.3, 0, helpBlue, 0.6, 0, 0, 0.5);
        mark('frame', x, z, r, r, 0, helpBlue, 1, 0, 0, 0.3);
        lines.line([[H.x, floorAt(H.x, H.z) + 0.62, H.z], [(H.x + x) / 2, floorAt(x, z) + 0.95, (H.z + z) / 2], [x, floorAt(x, z) + y + bug.r, z]], (t) => 0.06 + 0.09 * t, '#5b97ff', 0.6 + 0.2 * sin(clock.value * 17), 0.75, 1.5);
      });
    },
    observatory(tool, s, game) {
      for (const { x, z, r, age, life, angle, line } of tool.sheets || []) mark('blueprint', x, z, r, r, angle, chart, min(1, (life - age) * 3), line, min(1, age / 0.2), 0, angle * 7);
      for (const bug of game.bugs) {
        if (bug.dead || !(bug.explained > game.time)) continue;
        const { x, z } = where(bug),
          r = bug.r * 1.25 + 0.1;
        mark('frame', x, z, r, r, clock.value * 0.7 + bug.seed, chart, min(1, (bug.explained - game.time) * 2), 0, 0, 0.35);
      }
    },
    founders(tool) {
      tool.bits?.forEach((book, i) => {
        const { x, z } = where(book);
        mark('spot', x, z, 0.85, 0.75, 0, tints.page[i % 5], 0.6, 0, 0, 0.4);
        put('book', x, abs(sin((book.walked || 0) * 6)) * 0.1, z, book.yaw || 0, { size: 2.1, glow: 1.2 + book.snap, gait: (book.walked || 0) * 12, pose: book.snap > 0.35 ? 0 : 0.62 + 0.3 * sin(clock.value * 9 + i * 2), tint: tints.page[i % 5], stretch: 1 + book.snap * 0.12 });
        shadow(x, z, 0.5);
      });
    },
    blobs(tool) {
      tool.bits?.forEach((blob, i) => {
        const { x, z } = where(blob),
          hop = sin((blob.walked || 0) * 7 + i);
        put('blob', x, max(0, hop) * 0.1, z, blob.yaw || 0, { size: 0.75 + blob.grow * 1.05, stretch: 1 + hop * 0.13, glow: 1.2 });
        mark('glow', x, z, 1.15 * blob.grow, 1.05 * blob.grow, 0, stage.leafy, 0.6, 0, 0, 0.7);
        shadow(x, z, 0.55 * blob.grow);
      });
    },
    jammin(tool) {
      tool.bits?.forEach((player, i) => {
        const { x, z } = where(player);
        put('player', x, player.hop * player.hop * 0.42, z, player.yaw, { tint: tints.band[i % 9], gait: (player.walked || 0) * 9, size: 1.5, glow: 1.15 + player.hop, stretch: 1 + player.hop * 0.08 });
        // Everybody gets their own light, and it opens up when they play.
        const r = 0.5 + 0.45 * player.hop;
        mark('spot', x, z, r, r * 0.9, 0, tints.band[i % 9], 0.75, 0, 0, 0.45);
        shadow(x, z, 0.26, 0.45);
      });
      if (tool.bits?.length) mark('sound', H.x, H.z, 2.6, 2.6, 0, gold, 0.55, (clock.value % (BEAT * 2)) / (BEAT * 2), 0, 0.6);
    },
    femme(tool, s, { hero }) {
      for (let i = 0; i < (tool.bits?.length || 0); i += 2) {
        const a = beside(tool.bits[i], hero),
          b = beside(tool.bits[i + 1], hero);
        [a, b].forEach(([x, z], k) => {
          put('friend', x, abs(sin(tool.bits[i + k].walked * 4)) * 0.05, z, tool.bits[i + k].yaw, { tint: tints.friend[(i + k) % 4], gait: tool.bits[i + k].walked * 7, size: 1.65, glow: 1.2 });
          mark('spot', x, z, 0.62, 0.55, 0, tints.friend[(i + k) % 4], 0.6, 0, 0, 0.4);
          shadow(x, z, 0.32, 0.45);
        });
        const y = floorAt(H.x, H.z) + 0.55,
          points = [],
          hot = [],
          wild = [];
        mark('glow', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.75, hypot(a[0] - b[0], a[1] - b[1]) / 2 + 0.4, atan2(a[0] - b[0], a[1] - b[1]), tints.pink, 0.75, 0, 0, 0.75);
        for (let k = 0; k <= 18; k++) {
          const t = k / 18,
            sag = 4 * t * (1 - t);
          const x = a[0] + (b[0] - a[0]) * t,
            z = a[1] + (b[1] - a[1]) * t;
          points.push([x, y - sag * 0.2, z]);
          for (const [arc, kick] of [[hot, sag * 0.3], [wild, sag * 0.75]]) arc.push([x + (Math.random() - 0.5) * kick, y - sag * 0.2 + 0.03 + (Math.random() - 0.5) * kick * 0.4, z + (Math.random() - 0.5) * kick]);
        }
        lines.line(points, 0.15, '#241733', 1, 0, 1);
        lines.line(hot, 0.14, '#ff8fd0', 1, 0.7, 1.8);
        lines.line(wild, 0.05, '#ffe6ff', 0.8, 0.9, 2);
      }
    },
    reachy(tool) {
      const [bot] = tool.bits || [];
      lasers(tool);
      if (!bot) return;
      const { x, z } = where(bot);
      put('reachy', x, 0, z, bot.yaw || 0, { size: 1.6, gait: clock.value * 6, glow: 1.15 });
      shadow(x, z, 0.3, 0.45);
    },
    robot(tool) {
      const [bot] = tool.bits || [];
      if (!bot) return;
      const { x, z } = where(bot),
        loud = bot.shout,
        y = floorAt(x, z) + 0.05 * sin(clock.value * 5) + loud * 0.12;
      // The face is the point of this robot, so it looks at you.
      put('robot', x, 0.05 * sin(clock.value * 5) + loud * 0.12, z, 0, { size: 1.5, stretch: 1 + loud * 0.12 });
      sign(tool.emotion || 'neutral', x, y + 0.613 * (1 + loud * 0.12), z + 0.12, 0.613 + loud * 0.07, 0.613 + loud * 0.07, stage.face, 1, 0, sin(clock.value * 40) * 0.05 * loud, 4);
      shadow(x, z, 0.31, 0.45);
      // Every shout is one of its nine faces, as loud as a face can be.
      if (loud > 0.02) sign(tool.emotion || 'neutral', x, y + 1.35 + (1 - loud) * 0.55, z + 0.1, 1.55 * min(1, (1 - loud) * 7 + 0.3), 1.55 * min(1, (1 - loud) * 7 + 0.3), stage.face, min(1, loud * 2.2), 0, sin(clock.value * 46) * 0.09 * loud, 4);
    },
    waveform(tool) {
      if (!tool.reach) return;
      for (let i = 0; i < tool.beams; i++) {
        const shape = i % 4;
        sound(shape, tool.turn + (i / tool.beams) * tau, tool.reach, tool.wide * [1.35, 0.8, 0.9, 1][shape], 1, waveTint[shape]);
      }
    },
    wiggy(tool, s, { hero }) {
      tool.words?.forEach((word, i) => {
        if (i > 2) return;
        words[i] ||= wordRibbon();
        if (!words[i].mesh.parent) group.add(words[i].mesh);
        words[i].place(word.map((p) => ({ x: H.x + p.x - hero.x, z: H.z + p.z - hero.z })), floorAt(H.x, H.z) + 0.4, tool.wide * 3);
        const end = word[8],
          mid = word[4];
        // The red dot and the blue one that bend it on the real page.
        sign('dot', H.x + end.x - hero.x, 0.6, H.z + end.z - hero.z, 0.36, 0.36, stage.fire, 1, 0.6);
        sign('dot', H.x + mid.x - hero.x, 0.6, H.z + mid.z - hero.z, 0.36, 0.36, stage.typeBlue, 1, 0.6);
      });
    },
    office(tool) {
      tool.bits?.forEach((person) => {
        const { x, z } = where(person);
        put('staff', x, abs(sin((person.walked || 0) * 5)) * 0.04 + person.work * 0.16, z, person.yaw || 0, { tint: tints.staff[person.who], gait: person.moving ? (person.walked || 0) * 9 : 0, size: 1.55, glow: 1.15 + person.work });
        shadow(x, z, 0.29, 0.45);
      });
    },
    chess(tool) {
      const { board } = tool;
      if (!board) return;
      const { age, r, seed } = board,
        side = r * 0.92,
        cell = side / 4;
      mark('board', board.x, board.z, side, side, 0, white, 1, min(1, max(0, (2.1 - age) * 4)), age);
      for (let i = 0; i < 32; i++) {
        const black = i > 15,
          col = i % 8,
          row = black ? 7 - floor((i - 16) / 8) : floor(i / 8);
        const x = (col - 3.5) * cell,
          z = (3.5 - row) * cell,
          a = atan2(x, z) + sin(i * 7.3 + seed * 9) * 0.5;
        // Out with a bang, then exactly back where it was.
        const out = age < 0.34 ? 0 : age < 1.54 ? 1 - exp(-(age - 0.34) * 4) : max(0, 1 - (age - 1.54) / 0.3);
        const far = out * (2.2 + 1.8 * abs(sin(i * 3.1))),
          t = min(1, max(0, (age - 0.34) / 1.2));
        const y = age < 1.54 ? 4 * (1.2 + abs(sin(i * 5.7))) * t * (1 - t) : 0;
        put('piece', board.x + x + sin(a) * far, y, board.z + z + cos(a) * far, a, { size: 0.95 * min(1, max(0, age * 9 - row * 0.2)), lean: out * sin(i * 2.7) * 4 * t, tint: black ? stage.ebony : stage.ivory, solid: min(1, max(0, (2.1 - age) * 5)) });
      }
    },
    tones(tool) {
      const { pad } = tool;
      if (!pad) return;
      const show = min(1, pad.age * 7, 0.2 + (pad.life - pad.age) * 5),
        flash = max(0, 1 - pad.since / 0.28),
        key = pad.half / 2;
      mark('keypad', pad.x, pad.z, pad.half, pad.half, 0, phone, show, pad.row, pad.col, 0, flash);
      keypad.forEach((cell, i) => {
        const row = i >> 2,
          col = i % 4,
          lit = flash > 0 && (row === pad.row || col === pad.col),
          x = pad.x + (col - 1.5) * key,
          z = pad.z + (row - 1.5) * key;
        sign(cell, x, floorAt(x, z) + 0.1, z, key * 0.62, key * 0.62, lit ? phone : phonePale, show * (lit ? 1 : 0.7), 0, 0, 1);
      });
    },

    /* ---------------- what the know-how ships ---------------- */
    bondie(tool, s, { hero }) {
      for (const { a, b, k, tint } of tool.bonds || []) {
        const from = where(a),
          ax = from.x,
          az = from.z,
          ay = floorAt(ax, az) + from.y + a.r + 0.12;
        const you = b === hero,
          to = you ? H : where(b),
          bx = to.x,
          bz = to.z,
          by = floorAt(bx, bz) + (you ? 0.6 : to.y + b.r + 0.12);
        const near = min(1, k / 0.85),
          hex = bond[tint % 8];
        // Dotted while it's only a chance.
        const n = 7;
        for (let i = 1; i < n; i++) {
          const t = i / n;
          sign('dot', ax + (bx - ax) * t, ay + (by - ay) * t + 0.22 * 4 * t * (1 - t), az + (bz - az) * t, 0.2 + 0.16 * near, 0.2 + 0.16 * near, bondTint[tint % 8], 0.5 + 0.5 * near, 0.5);
        }
        if (near > 0.55) lines.line([[ax, ay, az], [(ax + bx) / 2, (ay + by) / 2 + 0.22, (az + bz) / 2], [bx, by, bz]], 0.1 + 0.4 * (near - 0.55), hex, min(1, (near - 0.55) * 2.6), 0.6, 1.5);
        mark('spot', ax, az, (a.r + 0.34) * near + 0.15, (a.r + 0.3) * near + 0.13, 0, bondTint[tint % 8], 0.75 * near, 0, 0, 0.4);
        sign('hoop', ax, ay, az, a.r * 2 + 0.42, a.r * 2 + 0.42, bondTint[tint % 8], near, 0.3);
        if (you) continue;
        mark('spot', bx, bz, (b.r + 0.34) * near + 0.15, (b.r + 0.3) * near + 0.13, 0, bondTint[tint % 8], 0.75 * near, 0, 0, 0.4);
        sign('hoop', bx, by, bz, b.r * 2 + 0.42, b.r * 2 + 0.42, bondTint[(tint + 3) % 8], near, 0.3);
      }
    },
    clawdio(tool) {
      tool.bits?.forEach((bit) => {
        const { x, z } = where(bit);
        put('lobster', x, abs(sin(bit.walked * 9)) * 0.03, z, bit.yaw, { size: 2.05, gait: bit.walked * 14, pose: bit.snap > 0.45 ? -0.25 : 0.75 + 0.3 * sin(clock.value * 5), stretch: 1 + bit.snap * 0.14, glow: 1 + bit.snap });
        shadow(x, z, 0.5);
      });
    },
    brain(tool, s) {
      // Every half a second it knows about is a star.
      tool.path?.forEach(([x, z], i) => {
        if (i % 5 === 0) sign('dot', x, floorAt(x, z) + 0.14, z, 0.2, 0.2, dreamTint.wonder, 0.15 + (0.45 * i) / 50, 0.8);
      });
      for (const { x: bx, z: bz, way, at, yaw, mood: feel, px, pz } of tool.bits || []) {
        if (at <= 0) continue;
        const last = way.length - 1,
          head = min(at, last),
          fade = at > last ? max(0, 1 - (at - last) / 16) : 1,
          points = [];
        for (let i = max(0, floor(head) - 30); i <= floor(head); i++) points.push([way[i][0], floorAt(way[i][0], way[i][1]) + 0.3 + 0.07 * sin(i * 0.8), way[i][1]]);
        lines.line(points, (t) => 0.06 + 0.5 * t, dream[feel], 0.75 * fade, 0.75, 1.5);
        for (let i = 0; i <= head; i += 6) sign('spark', way[i][0], floorAt(way[i][0], way[i][1]) + 0.34 + 0.07 * sin(i * 0.8), way[i][1], 0.52, 0.52, dreamTint[feel], fade, 0.6, clock.value + i);
        if (fade < 1) continue;
        const { x, z } = where({ x: bx, z: bz, px, pz });
        put('hero', x, 0.1 + 0.06 * sin(clock.value * 9), z, yaw, { size: 1.75, gait: at * 0.8, lean: 0.25, solid: 0.6, glow: 2.2, flash: 0.22 });
        mark('glow', x, z, s.reach * 1.8, s.reach * 1.8, 0, dreamTint[feel], 0.8, 0, 0, 0.7);
      }
    },
    odysseus(tool, s, { hero }) {
      tool.bits?.forEach((bit) => {
        const [x, z] = beside(bit, hero);
        put('ship', x, 0.05 + 0.05 * sin(clock.value * 3 + bit.yaw), z, bit.yaw, { size: 1.65, lean: 0.07 * sin(clock.value * 2.3), gait: clock.value * 5 });
        shadow(x, z, 0.62);
      });
    },
    council(tool, s) {
      for (const { bug, x: tx, z: tz, age, seats, votes, told } of tool.trials || []) {
        const spot = told || bug.dead ? { x: tx, z: tz } : where(bug),
          { x, z } = spot,
          y = floorAt(x, z),
          leave = told ? max(0, 1 - (age - 1.55) / 0.5) : 1;
        mark('spot', x, z, 2.35, 1.95, 0, court, 0.5 * min(1, age * 5) * leave, 0, 0, 0.5);
        const speaker = floor(age * 5.5) % 4;
        seats.forEach((seat, i) => {
          const a = (i / 4) * tau + tau / 8,
            show = min(1, max(0, age * 8 - i * 0.6)),
            talks = !told && speaker === i,
            size = (talks ? 1.2 : 1) * show,
            sx = x + sin(a) * 2.05,
            sz = z + cos(a) * 1.6,
            sy = y + 0.8 + (talks ? 0.2 : 0) + 0.04 * sin(clock.value * 5 + i * 2);
          sign(`council${seat}`, sx, sy, sz, size, size, tints.paper, leave, 0, talks ? sin(clock.value * 34) * 0.12 : 0, 4);
          shadow(sx, sz, 0.34, 0.4 * leave);
          if (age > 0.72 + i * 0.17) sign(votes[i] ? 'tick' : 'nope', sx + 0.46, sy + 0.46, sz, 0.56, 0.56, votes[i] ? stage.mint : danger, leave, 0.15, 0, 2);
        });
        if (age < 0.95) continue;
        const t = min(1, max(0, (age - 1.2) / 0.3));
        put('gavel', x + 1.95, 0.72 + (1 - t) * 0.4, z, -Math.PI / 2, { size: 2.05, lean: -1.35 * (1 - t * t * t) * min(1, (age - 0.95) * 6), solid: leave * min(1, (age - 0.95) * 8) });
      }
    },
    voice(tool, s, game) {
      const { tape = [], shout, bar = 0, played = -9 } = tool,
        n = 30,
        y = floorAt(H.x, H.z) + 0.07,
        since = game.time - played;
      // A sound wave bent into a ring around you, one bar for every tenth of a second.
      const ring = (levels, from, r, high, alpha, wide) => {
        const loud = max(60, ...levels);
        levels.forEach((level, i) => {
          const a = ((from + i) / n) * tau,
            up = high * (0.12 + 0.88 * Math.sqrt(level / loud)),
            old = (levels.length - i) / n;
          lines.line([[H.x + sin(a) * r, y, H.z + cos(a) * r], [H.x + sin(a) * (r + up), y, H.z + cos(a) * (r + up)]], wide, tapeInk[min(3, floor((up / high) * 4))], alpha * (1 - 0.6 * old * old), 0.2, 1.7);
        });
      };
      const shouting = shout && since < 0.6 ? since / 0.6 : 1;
      mark('record', H.x, H.z, 2.75, 2.75, 0, vinyl, 1, 0, bar / n);
      ring(tape, bar - tape.length, 1.05, 1.5, 0.35 + 0.65 * shouting, 0.17);
      // The needle writes over what it heard three seconds ago.
      const a = (bar / n) * tau;
      lines.line([[H.x + sin(a) * 0.95, y + 0.02, H.z + cos(a) * 0.95], [H.x + sin(a) * 2.6, y + 0.02, H.z + cos(a) * 2.6]], 0.08, '#ffffff', 0.95, 0.5, 1.5);
      sign('dot', H.x + sin(a) * 2.68, y + 0.12, H.z + cos(a) * 2.68, 0.42, 0.42, danger, sin(clock.value * 8) > -0.3 ? 1 : 0.35, 0.3);
      if (shouting === 1) return;
      // Everything it heard, all at once, and the voice it learned it from.
      const out = 1 - (1 - shouting) ** 2;
      ring(shout, bar - shout.length, 1.05 + (s.reach - 1.4) * out, 1.9, 1 - shouting ** 3, 0.3);
      for (const side of [-1, 1]) put('hero', H.x + side * (0.45 + 0.75 * out), 0.04, H.z, stage.head.face, { size: 1.12 + 0.35 * out, solid: 0.6 * (1 - shouting), glow: 2.4, flash: 0.3 });
    },
    openclaw(tool) {
      for (const { x, z, half, age, life, theme, things } of tool.rooms || []) {
        const open = 1 - (1 - min(1, age * 4)) ** 3,
          fade = min(1, (life - age) * 4),
          y = floorAt(x, z),
          h = half * open;
        mark('tiles', x, z, half * 1.02, half * 1.02, 0, neonTint[theme], fade, open);
        const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([i, k]) => [x + i * h, z + k * h]);
        const buzz = 1.6 + 0.35 * sin(clock.value * 47) * sin(clock.value * 13);
        lines.line(corners.map(([i, k]) => [i, y + 0.1, k]), 0.11, neon[theme], fade, 0.7, buzz);
        lines.line(corners.map(([i, k]) => [i, y + 0.72, k]), 0.07, neon[(theme + 1) % 6], fade * 0.9, 0.8, buzz);
        for (const [i, k] of corners.slice(1)) lines.line([[i, y, k], [i, y + 0.75, k]], 0.08, neon[theme], fade * 0.9, 0.7, buzz);
        for (const thing of things) {
          put(furniture[thing.piece], thing.x, 0, thing.z, thing.yaw, { size: 1.15, tint: neonTint[theme], solid: fade, stretch: 1 - max(0, 0.22 - (age - thing.at)) });
          shadow(thing.x, thing.z, 0.42, 0.45 * fade);
        }
      }
    },
    clones(tool) {
      tool.bits?.forEach((bit) => {
        const { x, z } = where(bit),
          going = bit.left < 1.1;
        put('clone', x, abs(sin(bit.walked * 7)) * 0.04, z, bit.yaw, { size: 1.6, gait: bit.walked * 8, tint: lifeTint[bit.job], glow: 1 + bit.snap + (going ? 1 + sin(clock.value * 30) : 0), stretch: 1 + bit.snap * 0.12, flash: going ? 0.25 + 0.25 * sin(clock.value * 30) : 0 });
        shadow(x, z, 0.34);
        mark('spot', x, z, 0.72, 0.62, 0, lifeTint[bit.job], 0.7, 0, 0, 0.5);
        sign(`job${bit.job}`, x, floorAt(x, z) + 2.05 + 0.05 * sin(clock.value * 5 + bit.job), z, 0.66, 0.66, tints.paper, 1, 0, 0.12 * sin(clock.value * 3 + bit.job), 4);
        // How far along this life is.
        mark('warning', x, z, 0.8, 0.7, 0, lifeTint[bit.job], going ? 1 : 0.55, going ? 1.1 - bit.left : 0, 0, 0.4);
      });
    },
    co(tool) {
      const spots = [];
      for (const bit of tool.bits || []) {
        const { x, z } = where(bit),
          name = figureOf(bit.kind),
          size = bit.r / kinds[bit.kind].r,
          y = bit.flies ? 0.85 : abs(sin(bit.walked * 8)) * 0.06;
        put(name, x, y, z, bit.yaw, { size, gait: bit.walked * 14 + clock.value * (bit.flies ? 17 : 0), glow: 1.3, solid: min(1, bit.left * 2), tint: donutTint[bit.tint] });
        shadow(x, z, bit.r, 0.4);
        mark('spot', x, z, bit.r + 0.5, bit.r + 0.44, 0, donutTint[bit.tint], 0.7 * min(1, bit.left * 2), 0, 0, 0.4);
        sign('hoop', x, floorAt(x, z) + y + bit.r, z, bit.r * 2 + 0.6, bit.r * 2 + 0.6, donutTint[bit.tint], min(1, bit.left * 2), 0.3, clock.value);
        if (bit.left > 4.8) sign('heart', x, floorAt(x, z) + y + 1.05, z, 0.62, 0.62, donutTint[1], 1, 0.15);
        spots.push([x, floorAt(x, z) + y + bit.r, z]);
      }
      // Everybody who knows you knows each other now.
      spots.forEach((at, i) => {
        lines.line([[H.x, floorAt(H.x, H.z) + 0.5, H.z], at], 0.085, '#ffffff', 0.55, 0.6);
        if (i) lines.line([spots[i - 1], at], 0.1, donut[i % 4], 0.75, 0.6, 1.3);
      });
    },
    quiz({ round }) {
      if (!round) return;
      const t = min(1, round.age / round.time),
        after = max(0, round.age - round.time),
        done = round.right.length;
      round.tiles.forEach(({ x, z }, i) => {
        const good = round.right.includes(i),
          show = min(1, round.age * 6) * (done && !good ? max(0, 1 - after * 3.4) : min(1, max(0, 0.55 - after) * 6)),
          size = round.r * (0.9 + (good ? 0.12 * sin(min(1, after * 5) * Math.PI) : 0));
        mark('answer', x, z, size, size, 0, done ? (good ? right : wrong) : quizTint[i], show, t);
        sign(`char${'ABCD'[i]}`, x, floorAt(x, z) + 0.12, z, 0.95, 0.95, white, show, 0, 0, 1);
      });
    },
    hedit(tool) {
      for (const { angle, rows, wide, age, gone } of tool.picks || []) {
        const left = gone ? max(0, 1 - (age - 0.62) / 0.36) ** 1.5 : 1,
          ux = sin(angle),
          uz = cos(angle);
        let tip = null;
        rows.forEach(({ x, z, reach }, i) => {
          const grow = 1 - (1 - min(1, max(0, (age - i * 0.13) / 0.2))) ** 2,
            half = (reach / 2) * grow;
          if (grow <= 0) return;
          mark('select', x + ux * half, z + uz * half, wide * (gone ? left : 1), half, angle, pick, min(1, left * 1.6), gone ? left : 0, i + 0.3, 0.3, half);
          tip = [x + ux * half * 2, z + uz * half * 2];
        });
        // The cursor drags it out, a line at a time.
        if (tip && !gone) put('pointer', tip[0] + 0.45, 0.45, tip[1] + 0.72, Math.PI + 0.56, { size: 2.8 });
      }
    },
    wrapped(tool) {
      const full = tool.full || 0,
        close = max(0, (full - 0.8) / 0.2),
        swell = 1 + 0.05 * close * sin(clock.value * 24),
        text = `${floor(full * 100)}%`,
        y = floorAt(H.x, H.z) + 0.06;
      mark('gauge', H.x, H.z, 1.75 * swell, 2.05 * swell, 0.08 * sin(clock.value * 34) * close, pimento, 0.95, full, close * (0.25 + 0.25 * sin(clock.value * 24)));
      // A year at the gym, as one number.
      [...text].forEach((char, i) => sign(char, H.x + (i - (text.length - 1) / 2) * 0.6, y, H.z + 1.2, 1, 1.12, white, 1, 0, 0, 5));
    },
    moodscape(tool) {
      if (!tool.mood) return;
      mood[tool.mood].forEach((v, i) => (shade[i] += (v - shade[i]) * 0.07));
      mark('mood', H.x, H.z, tool.reach * 1.12, tool.reach * 1.12, 0, shade, 0.72, 0, 0, 0.4);
    },
    buddy(tool, s) {
      tool.bits?.forEach((pet, i) => {
        const { x, y, z } = where(pet),
          sat = landed(pet, s.every),
          up = pet.t < 1,
          h = 1.6 * (1 - sat * 0.32 + (up ? 0.1 : 0)),
          blinks = sin(clock.value * 1.9 + i * 2) > 0.97;
        sign(up ? 'petJump' : blinks ? 'petBlink' : 'pet', x, floorAt(x, z) + y + h * 0.5 + 0.03 * sin(clock.value * 3), z, 2.13 * (1 + sat * 0.2), h, petTint, 1, 0, 0, 4);
        mark('glow', x, z, 1.35, 1.35, 0, petTint, 0.55, 0, 0, 0.8);
        shadow(x, z, 0.6 * (1 - min(0.5, y * 0.25)));
        if (up) mark('warning', pet.toX, pet.toZ, s.reach, s.reach, 0, petTint, 0.4, pet.t);
      });
    },
    studio(tool) {
      for (const { x, z, r, age, life, turn, faded } of tool.photos || [])
        mark('photo', x + sin(turn) * r * 0.16, z + cos(turn) * r * 0.16, r * 1.08 * min(1, 0.6 + age * 5), r * 1.24 * min(1, 0.6 + age * 5), turn, sepia, faded ? max(0, 1 - (age - life) / 0.4) : 1, min(1, max(0, age - 0.08) / 0.8), turn);
    },
    site(tool, s) {
      const R = s.reach,
        gap = max(0.56, R * 0.2);
      mark('spot', H.x, H.z, R * 1.02, R * 1.02, 0, stage.oli, 0.3, 0, 0, 0.4);
      for (let i = ceil((H.x - R) / gap); i * gap <= H.x + R; i++)
        for (let k = ceil((H.z - R) / gap); k * gap <= H.z + R; k++) {
          const x = i * gap,
            z = k * gap,
            d = hypot(x - H.x, z - H.z);
          if (d > R || d < 0.42) continue;
          // They stand on their own spot and turn as you go past.
          const wave = sin(clock.value * 3.4 - d * 2.4);
          put('needle', x, 0.02, z, atan2(x - H.x, z - H.z) + 0.5 * wave, { size: 1.75 + 0.4 * wave, solid: min(1, (R - d) * 2.6), glow: 1.3 + 0.8 * max(0, wave) });
        }
    },
    olive(tool) {
      for (const ball of tool.bits || []) {
        const { x, z } = where(ball);
        put('bigOlive', x, ball.r * 0.98, z, ball.yaw, { size: ball.r, lean: ball.rolled / ball.r });
        shadow(x, z, ball.r * 1.05, 0.6);
      }
    },
    house(tool) {
      for (const { x, z, r, style, age, life, busy } of tool.homes || []) {
        const settle = max(0, 0.16 - age),
          leave = min(1, (life - age) * 3.5),
          jolt = max(0, 1 - (busy ? (age % 0.4) * 5 : 1));
        mark('spot', x, z, r * 1.12, r * 1.05, 0, style ? tints.pink : gold, 0.4 * leave, 0, 0, 0.5);
        put(style ? 'dome' : 'den', x, 0, z, 0.15 + 0.03 * sin(clock.value * 30) * jolt, { size: r * 0.82 * (0.4 + 0.6 * leave), stretch: 1 - settle * 1.9 + jolt * 0.05, solid: leave, glow: 1.25 });
        // That's how it learns what you like.
        const beat = 1 + 0.13 * abs(sin(clock.value * 5));
        sign('heart', x, floorAt(x, z) + r * 1.45 + 0.08 * sin(clock.value * 4), z, 0.85 * beat, 0.85 * beat, stage.hurtPink, leave, 0.15, 0, 2);
      }
    },
    balatro({ hand }) {
      const showing = hand && !hand.played;
      mark('felt', H.x, H.z + 0.62, 2.5, 1.72, 0, brass, showing ? 1 : 0.8);
      if (!showing) return;
      const { cards, age } = hand;
      cards.forEach((card, i) => {
        // Dealt from where you stand, one by one.
        const t = min(1, max(0, (age - i * 0.05) / 0.13)),
          at = seatOf(H, hand, i),
          go = 1 - (1 - t) ** 3;
        if (t <= 0) return;
        const x = H.x + (at.x - H.x) * go,
          z = H.z + (at.z - H.z) * go,
          y = floorAt(H.x, H.z) + 0.12 + 0.5 * sin(go * Math.PI) + i * 0.004;
        sign(art.card(card), x, y, z, 0.88, 1.26, tints.paper, 1, 0, (i - (cards.length - 1) / 2) * -0.05 + (1 - go) * 2.4, 5);
      });
    },
    santa() {
      const { x, y, z, lean, bob, face } = stage.head;
      put('santaHat', x + sin(face) * sin(lean) * y, cos(lean) * y + bob, z + cos(face) * sin(lean) * y, face, { size: 1.6, lean, gait: clock.value * 7 });
    },
    astronaut(tool, s) {
      for (const frog of tool.bits || []) {
        const { x, y, z } = where(frog),
          up = frog.t < 1,
          size = 2.3 * min(1, 0.2 + max(0, s.life - frog.left) * 4);
        put('frog', x, y, z, frog.yaw, { size, stretch: up ? 1.16 : 1 + 0.035 * sin(clock.value * 5), solid: min(1, frog.left * 2.5) });
        mark('glow', x, z, 1.5, 1.4, 0, stage.leafy, 0.6, 0, 0, 0.7);
        shadow(x, z, 0.85 * (1 - min(0.5, y * 0.2)));
        if (!frog.tongue || !Number.isFinite(frog.tx)) continue;
        const out = frog.tongue > 0.6 ? (1 - frog.tongue) / 0.4 : frog.tongue / 0.6,
          fy = floorAt(x, z) + y + 0.42 * size;
        const mx = x + sin(frog.yaw) * 0.3 * size,
          mz = z + cos(frog.yaw) * 0.3 * size,
          ex = mx + (frog.tx - mx) * out,
          ez = mz + (frog.tz - mz) * out,
          ey = fy + (floorAt(ex, ez) + 0.25 - fy) * out;
        lines.line([[mx, fy, mz], [(mx + ex) / 2, (fy + ey) / 2 + 0.1, (mz + ez) / 2], [ex, ey, ez]], (t) => 0.19 + 0.08 * t, '#ff7d9c', 1, 0.05, 1.2);
        sign('dot', ex, ey, ez, 0.6, 0.6, tints.pink, 1, 0.1);
      }
    },
    course(tool) {
      tool.bits?.forEach((bit) => {
        const { x, z } = where(bit);
        mark('spot', x, z, 0.5 + 0.2 * bit.snap, 0.45 + 0.18 * bit.snap, 0, classTint[(tool.lesson || 1) - 1], 0.8, 0, 0, 0.4);
        put('student', x, abs(sin((bit.walked || 0) * 9)) * 0.05, z, bit.yaw || 0, { size: 1.85, gait: (bit.walked || 0) * 13, stretch: 1 + bit.snap * 0.18, glow: 1.15 + bit.snap });
        shadow(x, z, 0.28, 0.45);
      });
    },
    company(tool, s, game) {
      const beat = max(0, 1 - (game.time - (tool.beat ?? -9)) / 0.55),
        y = floorAt(H.x, H.z) + 0.12,
        skin = [];
      // Not a machine, so it isn't quite round.
      for (let i = 0; i <= 44; i++) {
        const a = (i / 44) * tau,
          r = 1.5 + 0.13 * sin(a * 3 + clock.value * 1.7) + 0.08 * sin(a * 5 - clock.value * 2.3) + beat * beat * 0.5;
        skin.push([H.x + sin(a) * r, y, H.z + cos(a) * r]);
      }
      mark('spot', H.x, H.z, 1.62 + beat * 0.5, 1.62 + beat * 0.5, 0, tints.pink, 0.2 + 0.25 * beat, 0, 0, 0.4);
      lines.line(skin, 0.11 + 0.1 * beat, '#ff8f86', 0.95, 0.35, 1.3);
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4 + clock.value * (0.35 + 0.05 * i),
          r = 0.55 + 0.68 * abs(sin(i * 1.7 + clock.value * 0.4));
        sign('dot', H.x + sin(a) * r, y + 0.05, H.z + cos(a) * r, 0.34, 0.34, i % 3 ? tints.teal : tints.pink, 0.8, 0.3);
      }
      for (const bug of game.bugs) {
        if (bug.dead || !(bug.sick > game.time)) continue;
        const { x, y: up, z } = where(bug);
        sign('germ', x + 0.12 * sin(clock.value * 3 + bug.seed * 9), floorAt(x, z) + up + bug.r + 0.42, z, 0.27, 0.27, sickly, 0.95, 0.1, clock.value * 1.6 + bug.seed * 9);
        mark('glow', x, z, bug.r * 1.7, bug.r * 1.7, 0, sickly, 0.5, 0, 0, 0.5);
      }
    },
    olivio(tool, s) {
      tool.bits?.forEach((oli) => {
        const { x, y, z } = where(oli),
          up = oli.t < 1;
        put('olive', x, y, z, oli.yaw || 0, { size: 1.55, stretch: up ? 1.14 : 1 - landed(oli, s.every) * 0.34, gait: up ? clock.value * 18 : 0 });
        shadow(x, z, 0.56 * (1 - min(0.5, y * 0.2)), 0.55);
        if (up) mark('warning', oli.toX, oli.toZ, s.reach, s.reach, 0, stage.oli, 0.4, oli.t);
      });
    },
    forge(tool) {
      globe.visible = true;
      const y = floorAt(H.x, H.z) + 0.55;
      globe.position.set(H.x, y, H.z);
      globe.rotation.set(0.42, tool.turn * 1.4, 0);
      globe.scale.setScalar(tool.globe);
      mark('spot', H.x, H.z, tool.globe * 1.04, tool.globe * 1.04, 0, stage.typeBlue, 0.42, 0, 0, 0.6);
    },
    smartpot(tool, s) {
      for (const pot of tool.bits || []) {
        const { x, z } = pot,
          fresh = min(1, pot.age * 6),
          going = min(1, max(0, s.life - pot.age) * 2);
        // The bed gets wetter as it waters, and then the plant shoots up.
        const wet = min(1, pot.water / 14);
        mark('spot', x, z, (0.95 + 0.4 * wet) * fresh, (0.82 + 0.35 * wet) * fresh, 0, stage.water, 0.75 * going, 0, 0, 0.1);
        mark('sound', x, z, 1.5 * fresh, 1.3 * fresh, 0, stage.water, 0.8 * going, (clock.value * 0.9 + pot.yaw) % 1, 0, 0.4);
        if (pot.bloom) mark('sound', x, z, 2.1, 2.1, 0, tints.pink, pot.bloom, 1 - pot.bloom, 0, 0.5);
        put('plantPot', x, 0, z, pot.yaw, { size: fresh * (1.55 + 0.3 * wet + pot.bloom * 1.1), stretch: 1 + pot.squirt * 0.1, lean: pot.squirt * 0.16, glow: 1 + pot.bloom * 1.5, solid: going });
        shadow(x, z, 0.4);
        mark('glow', x, z, 0.9, 0.9, 0, stage.leafy, (0.3 + wet * 0.35) * going, 0, 0, 0.6);
      }
    }
  };

  /* ---------------- things in the air ---------------- */
  const shots = {
    bike(shot, { x, z, floorY, going, leaving }) {
      const ux = sin(going),
        uz = cos(going),
        tail = min(1.9, shot.age * 11),
        lane = min(5, shot.age * 11);
      // It paints its own cycle lane as it goes.
      mark('cycle', x - ux * lane * 0.5, z - uz * lane * 0.5, 0.66, lane * 0.5 + 0.3, going, cycleGreen, 1, leaving, shot.age * 11 - lane * 0.5, 0.12);
      put('bike', x, abs(sin(shot.age * 24)) * 0.035, z, going, { size: 1.95, solid: leaving, lean: -0.05, glow: 1.35 });
      shadow(x, z, 0.46);
      for (const s of [-0.13, 0.13]) lines.line([[x - ux * tail + uz * s, floorY + 0.4, z - uz * tail - ux * s], [x - ux * 0.4 + uz * s, floorY + 0.4, z - uz * 0.4 - ux * s]], (t) => 0.03 + 0.1 * t, '#a8ffcf', 0.7 * leaving, 0.8, 1.3);
      mark('glow', x + ux * 1.5, z + uz * 1.5, 0.7, 1.3, going, bubble, 0.75 * leaving, 0, 0, 0.8);
    },
    dot(shot, { x, z, floorY, leaving }) {
      const olive = shot.seed > 0.3,
        size = 0.22 + 0.14 * shot.seed;
      sign('dot', x, floorY + 0.5, z, size * 2.6, size * 2.6, olive ? stage.oli : tints.pimento, leaving, 0.2);
      sign('dot', x, floorY + 0.5, z, size, size, white, leaving, 0.4);
    },
    lesson(shot, { x, z, floorY, going, leaving }) {
      const size = 0.4 + 0.1 * shot.lesson,
        ux = sin(going),
        uz = cos(going),
        tail = min(0.35 + 0.16 * shot.lesson, shot.age * 9);
      lines.line([[x - ux * tail, floorY + 0.62, z - uz * tail], [x, floorY + 0.62, z]], (t) => 0.03 + 0.19 * t, ['#2f74ff', '#7b2ff0', '#b832c8', '#e6359a'][shot.lesson - 1], 0.8 * leaving, 0.8, 1.7);
      sign('lesson', x, floorY + 0.62, z, size, size, stage.hot, leaving, 0, shot.age * 9, 4);
    }
  };
  const falls = {
    furniture(drop, t) {
      const { x, z } = drop;
      if (t <= 0) return;
      mark('warning', x, z, 1.05, 1.05, 0, neonTint[drop.theme], 0.6, t);
      put(furniture[drop.piece], x, (1 - t * t) * 6.5, z, drop.yaw + (1 - t) * 2, { size: 1.15, tint: neonTint[drop.theme], solid: min(1, t * 5) });
    },
    house(drop, t) {
      const { x, z, r } = drop;
      mark('warning', x, z, r, r, 0, drop.style ? tints.pink : gold, 0.6, t);
      put(drop.style ? 'dome' : 'den', x, (1 - t * t) * 8, z, 0.15, { size: r * 0.82, solid: min(1, t * 5) });
    },
    gift(drop) {
      const go = min(1, max(0, (drop.age - drop.wait) / 0.5)),
        x = drop.fromX + (drop.x - drop.fromX) * go,
        z = drop.fromZ + (drop.z - drop.fromZ) * go;
      if (go <= 0) return;
      const size = drop.gold ? 2.2 : 1.55;
      put('gift', x, 0.5 * (1 - go) + 4 * 1.6 * go * (1 - go), z, go * 5, { size, lean: go * tau, tint: drop.gold ? goldGift : giftTint[floor(drop.seed * 4)], glow: drop.gold ? 2 : 1 });
      shadow(x, z, 0.22 * size, 0.45);
      if (drop.gold) mark('warning', drop.x, drop.z, 1.2, 1.2, 0, gold, 0.6, go);
      if (drop.gold && !calm.matches && Math.random() < 0.5) dust.burst(x, floorAt(x, z) + 0.6, z, 1, { color: '#ffd051', speed: 0.6, up: 0.8, size: 0.2, life: 0.5, cell: 'spark', bright: 1.5 });
    }
  };

  // What lies on the floor and may never cover a warning.
  const under = {
    // Everybody's own tile, with their job on it.
    office(tool) {
      tool.bits?.forEach((person) => {
        const { x, z } = where(person),
          busy = person.work * person.work;
        mark('desk', x, z + 0.68, 0.58, 0.58, 0, tints.staff[person.who], 1, person.who, busy, 0.1 + 0.2 * busy);
      });
    }
  };

  return {
    looks,
    under,
    shots,
    falls,
    begin() {
      for (const word of words) word.mesh.visible = false;
    }
  };
}
