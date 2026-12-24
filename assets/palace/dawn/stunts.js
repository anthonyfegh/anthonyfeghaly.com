// What happens when something happens. Every event in the night gets a bang, a
// puff or a number, and it's all gone again a second later.
import * as T from '../vendor/three.module.min.js';
import { floorAt } from './arena.js';
import { groupTint, skills } from './rules.js';

const tau = Math.PI * 2,
  { sin, cos, min, max, abs, random } = Math;
const linear = (hex, k = 1) => {
  const c = new T.Color(hex);
  return [c.r * k, c.g * k, c.b * k];
};
const inks = {
  offbyone: '#ea5140', typo: '#5a62d8', nullmoth: '#b8b2ee', merge: '#e5534b', ours: '#4cae62', theirs: '#e5534b',
  leak: '#54d3da', heisen: '#a56bff', race: '#ffd23f', stack: '#f08a3c', regress: '#b0683a', deadlock: '#b9d3d2',
  loop: '#ff6fae', legacy: '#8dc9a0', scope: '#a968d6', deadline: '#e8483d'
};
const inkTint = Object.fromEntries(Object.entries(inks).map(([kind, hex]) => [kind, linear(hex)]));
const moods = {
  happy: '#ffe14d', sad: '#5cb8ff', curious: '#7dffb0', excited: '#ff9a3d', surprised: '#ffffff', angry: '#ff4a3d',
  sleepy: '#a99bff', love: '#ff6fae', neutral: '#9ff5ff'
};
const confetti = ['#f45d48', '#ffb52e', '#58c26a', '#39b7c9', '#5b7cfa', '#a96bff', '#ff78b2'];
const cream = linear('#fff1cf'),
  small = linear('#ffe3b0'),
  sharpTint = linear('#ffc21f', 1.35),
  healTint = linear('#8dff9e', 1.2),
  gold = linear('#ffd051', 1.3),
  soil = linear('#6b4730');
const moodInk = { joyful: '#fbbf24', peaceful: '#4ade80', restless: '#a78bfa', melancholic: '#60a5fa', intense: '#f87171' },
  dreamInk = { triumph: '#47e39b', grind: '#ffc266', calm: '#56e1f0', storm: '#a594ff', wonder: '#7db2ff' },
  lifeInk = ['#3e8fe8', '#e87ba4', '#eda100', '#22b98a'],
  neon = ['#00f5ff', '#ff5fd2', '#ff9f43', '#b7f34a', '#a58bff', '#ff6b6b'];

export function stunts(stage) {
  const { dust, lines, mark, put, sign, rig, calm } = stage;
  const playing = [],
    numbers = [],
    latest = new Map();
  let hits = 0,
    puffs = 0,
    light = 0;

  const play = (life, draw, wait = 0) => {
    if (playing.length < 260) playing.push({ age: -wait, life, draw });
  };
  const shake = (amount) => {
    rig.shake = min(0.5, max(rig.shake, amount));
  };
  const glow = (amount) => {
    light = max(light, amount);
  };
  const ring = (x, z, r, hex, life = 0.42, alpha = 1, wait = 0) => {
    const tint = Array.isArray(hex) ? hex : linear(hex, 1.25);
    play(life, (t) => mark('shock', x, z, r, r, 0, tint, alpha, t, 0, 0.6), wait);
  };
  const puff = (x, z, count = 5, color = '#b9a68f', y = 0.12) =>
    dust.burst(x, floorAt(x, z) + y, z, count, { color, speed: 1.5, up: 0.9, size: 0.34, life: 0.55, fall: 0.6, drag: 4, shine: 0, cell: 'smoke' });
  const bits = (x, y, z, count, color, more) => dust.burst(x, floorAt(x, z) + y, z, count, { color, ...more });

  function number(x, y, z, text, tint, size, id) {
    if (numbers.length > 85) numbers.shift();
    const made = { x: x + (random() - 0.5) * 0.3, y, z, text, tint, size, age: 0, id };
    numbers.push(made);
    return made;
  }
  // Lots of small hits on the same bug add up to one number.
  function hurtNumber({ x, y, z, amount, sharp, id }) {
    const last = latest.get(id);
    if (last && last.age < 0.2 && !sharp && !last.sharp) {
      last.sum += amount;
      last.text = String(max(1, Math.round(last.sum)));
      last.size = 0.2 + 0.085 * Math.log10(1 + last.sum);
      last.x += (x - last.x) * 0.4;
      last.z += (z - last.z) * 0.4;
      return;
    }
    const made = number(x, floorAt(x, z) + y + 0.35, z, String(max(1, Math.round(amount))) + (sharp ? '!' : ''), sharp ? sharpTint : amount > 60 ? cream : small, (0.2 + 0.085 * Math.log10(1 + amount)) * (sharp ? 1.45 : 1), id);
    made.sum = amount;
    made.sharp = sharp;
    latest.set(id, made);
  }

  const acts = {
    hit(event) {
      hurtNumber(event);
      if (++hits > 12) return;
      bits(event.x, event.y, event.z, 2, '#ffe9b0', { speed: 2.4, up: 1.6, size: 0.1, life: 0.24, shine: 0.8, bright: 1.6 });
    },
    pop({ x, z, y, r, yaw = 0, kind, elite, boss, late }) {
      const tint = inkTint[kind],
        seed = random(),
        name = kind === 'ours' || kind === 'theirs' ? 'half' : kind === 'stack' ? 'stackHead' : kind;
      const size = boss ? 1 : r / 0.27;
      // Flat as a pancake, and then only a stain.
      if (stage.crowds[name] && !(late && calm.matches)) {
        const real = { offbyone: 0.25, typo: 0.17, nullmoth: 0.3, merge: 0.42, half: 0.26, leak: 0.32, heisen: 0.32, race: 0.3, stackHead: 0.38, regress: 0.36, deadlock: 0.6, loop: 0.32 }[name] || r;
        play(boss ? 0.7 : 0.17, (t) => put(name, x, y * (1 - t), z, yaw, { size: r / real, stretch: max(0.05, 0.72 - t * 0.7), solid: 1 - t * t * 0.9, flash: 0.75 * (1 - t), tint }));
      }
      play(boss ? 9 : 2.1, (t) => mark('splat', x, z, r * (boss ? 2.2 : 1.75), r * (boss ? 2.2 : 1.6), seed * 6, tint, 0.62, 1 - t * t, seed));
      if (++puffs > 9 && !boss && !elite) return;
      bits(x, y + r * 0.6, z, boss ? 90 : elite ? 26 : 6, inks[kind], { speed: boss ? 6 : 2.6 + size * 0.3, up: boss ? 6 : 2.6, size: boss ? 0.3 : 0.15, life: boss ? 1.3 : 0.5, shine: 0.15, cell: 'dot', bright: 1.2 });
      if (kind === 'nullmoth') bits(x, y, z, 3, '#d8d4ff', { speed: 1, up: 1.2, size: 0.2, life: 0.8, fall: 2, shine: 0, cell: 'leaf' });
      if (elite) {
        ring(x, z, 2.2, '#ffd051', 0.45);
        shake(0.13);
        glow(12);
      }
      if (!boss) return;
      shake(0.5);
      glow(60);
      for (let i = 0; i < 4; i++) ring(x, z, 4 + i * 2.2, i % 2 ? '#fff0c9' : inks[kind], 0.7, 1, i * 0.13);
      puff(x, z, 24, '#d8c6ae');
      if (kind === 'scope') bits(x, 1, z, 40, '#ffe066', { speed: 5, up: 6, size: 0.34, life: 2, fall: 4, drag: 1.6, shine: 0, cell: 'sticky' });
      if (kind === 'legacy') bits(x, 1, z, 40, '#efe0b0', { speed: 5, up: 6, size: 0.3, life: 1.8, fall: 5, drag: 1.4, shine: 0, cell: 'crumb' });
    },

    /* ---------------- the hero ---------------- */
    heal({ x, z, amount }) {
      number(x + 0.2, 1.2, z, '+' + Math.round(amount), healTint, 0.36);
      bits(x, 0.6, z, 9, '#ffd36b', { speed: 0.8, up: 2.4, size: 0.2, life: 0.8, fall: -1.4, drag: 1.4, cell: 'flame' });
      glow(9);
    },
    hurt({ x, z }) {
      stage.hurting = 1;
      shake(0.2);
      bits(x, 0.8, z, 12, '#ff8a3d', { speed: 3, up: 2.6, size: 0.14, life: 0.5, bright: 1.8, shine: 0.8 });
    },
    caught({ x, z }) {
      ring(x, z, 1.5, '#7dffd0', 0.35);
      play(0.6, (t) => sign('tick', x, 1.15 + t * 0.5, z, 0.5, 0.5, stage.mint, 1 - t * t, 0.2));
    },
    again({ x, z }) {
      for (let i = 0; i < 3; i++) ring(x, z, 5 + i, '#ffd9a0', 0.6, 1, i * 0.12);
      bits(x, 0.4, z, 60, '#ffb347', { speed: 5, up: 5, size: 0.26, life: 1.1, bright: 1.8 });
      shake(0.35);
      glow(70);
    },
    dash({ x, z }) {
      puff(x, z, 6);
      ring(x, z, 0.8, '#ffe3b0', 0.25, 0.7);
    },
    level({}, game) {
      const { x, z } = game.hero;
      ring(x, z, 2.6, '#6ff5d8', 0.5);
      bits(x, 0.3, z, 22, '#8dffe4', { speed: 1.5, up: 4.4, size: 0.2, life: 0.9, fall: 1, cell: 'spark', bright: 1.4 });
    },
    spark({ x, z, value }) {
      if (++puffs > 14) return;
      bits(x, 0.5, z, value > 3 ? 3 : 1, value >= 10 ? '#ff9be6' : value >= 3 ? '#ffe07a' : '#9dffe9', { speed: 0.8, up: 1.7, size: 0.18, life: 0.35, fall: 0, cell: 'spark', bright: 1.5, shine: 0.9 });
    },
    take({ x, z, kind }) {
      const color = { oil: '#ff9a3d', orange: '#ff9a2e', letter: '#a6be39', broom: '#6ff5d8', crate: '#ffd051' }[kind];
      ring(x, z, kind === 'broom' ? 8 : 1.5, color, kind === 'broom' ? 0.7 : 0.4);
      bits(x, 0.6, z, kind === 'crate' ? 40 : 12, color, { speed: 2.4, up: 3, size: 0.2, life: 0.8, cell: kind === 'crate' ? 'star' : 'spark', bright: 1.3 });
      if (kind === 'letter') play(0.7, (t) => sign('heart', x, 1.2 + t * 0.6, z, 0.4, 0.4, stage.leafy, 1 - t * t, 0.2));
    },
    echo({ x, z }) {
      play(0.3, (t) => sign('hoop', x, 0.6, z, 1 + t * 1.5, 1 + t * 1.5, stage.lilac, 0.8 * (1 - t), 0.6));
    },
    over({ won }, game) {
      if (won) return;
      const { x, z } = game.hero;
      for (let i = 0; i < 7; i++) play(0.01, () => puff(x, z, 3, '#7c7590', 0.9), 0.35 + i * 0.22);
      shake(0.3);
    },

    /* ---------------- shipping ---------------- */
    ship({ x, z, team }) {
      for (let i = 0; i < 4; i++) ring(x, z, 6.5 + i * 0.8, i % 2 ? (team ? '#6ff5d8' : '#fff6dc') : '#ffc53d', 0.75, 1, i * 0.1);
      play(1.5, (t) => {
        const y = floorAt(x, z),
          open = min(1, t * 7) * (1 - t * t);
        lines.line([[x, y, z], [x, y + 9, z - 2]], (k) => (1.5 - k * 0.4) * open, '#ffcf6b', 0.55, 1, 1.5);
        lines.line([[x, y, z], [x, y + 9, z - 2]], (k) => (0.55 - k * 0.2) * open, '#ffffff', 0.7, 1, 1.6);
        // Two skills, two strands, one thing.
        if (team)
          for (const s of [0, Math.PI]) {
            const strand = [];
            for (let i = 0; i <= 26; i++) {
              const k = i / 26,
                a = s + k * 9 + t * 9,
                r = (1.5 - k) * (1 - t * 0.5);
              strand.push([x + sin(a) * r, y + k * 8, z - 2 * k + cos(a) * r]);
            }
            lines.line(strand, (k) => 0.3 * open * (1 - k * 0.5), s ? '#6ff5d8' : '#ffd051', 1, 0.8, 1.8);
          }
      });
      bits(x, 0.6, z, 80, '#ffd051', { speed: 5.5, up: 7, size: 0.28, life: 1.5, fall: 6, drag: 1.5, cell: 'star', bright: 1.5 });
      confetti.forEach((color) => bits(x, 0.8, z, 11, color, { speed: 5, up: 7.5, size: 0.22, life: 1.8, fall: 5, drag: 1.5, shine: 0, cell: 'dot', bright: 1.3 }));
      shake(0.4);
      glow(85);
      rig.punch = 0.16;
    },
    lamp({ x, z }) {
      for (let i = 0; i < 3; i++) ring(x, z, 6 + i * 2, '#ffcf7a', 0.8, 1, i * 0.14);
      bits(x, 1.3, z, 44, '#ffc45e', { speed: 3.4, up: 4.6, size: 0.24, life: 1.2, fall: 2, bright: 1.7 });
      // The leaves come back with the light.
      for (let i = 0; i < 34; i++) {
        const a = random() * tau,
          d = 1.5 + random() * 6;
        play(0.01, () => bits(x + sin(a) * d, 0.3, z + cos(a) * d, 1, i % 3 ? '#4f9a7c' : '#8bc46a', { speed: 0.7, up: 4, size: 0.3, life: 1.6, fall: 1.6, drag: 1.2, shine: 0, cell: 'leaf' }), d * 0.07);
      }
      shake(0.22);
      glow(50);
    },
    awake({}, game) {
      const { x, z } = game.hero;
      for (let i = 0; i < 5; i++) ring(x, z, 5 + i * 4, '#ffe0a0', 1.1, 1, i * 0.16);
    },
    orange({ x, z }) {
      bits(x, 0.8, z, 6, '#4faa4b', { speed: 1, up: 1.6, size: 0.24, life: 0.8, shine: 0, cell: 'leaf' });
    },
    painted({ x, z }) {
      puff(x, z, 8, '#d8c7ff');
    },
    faded({ x, z, burst }) {
      puff(x, z, 8, '#d8c7ff');
      if (burst) ring(x, z, 2.4, '#a58bff', 0.4);
    },
    button({ x, z }) {
      puff(x, z, 10);
      ring(x, z, 1.4, '#ff4b3e', 0.4);
    },
    pressed({ x, z, does }) {
      const color = { bang: '#ff5a45', sleep: '#8f7dff', sweep: '#6ff5d8', tea: '#ffc45e', panic: '#ffe14d' }[does];
      for (let i = 0; i < 4; i++) ring(x, z, 5 + i * 4, color, 0.9, 1, i * 0.1);
      bits(x, 0.6, z, 40, color, { speed: 5, up: 5, size: 0.26, life: 1, bright: 1.5 });
      shake(does === 'bang' ? 0.45 : 0.18);
      glow(does === 'bang' ? 70 : 20);
    },

    /* ---------------- what the bugs do ---------------- */
    land({ x, z }) {
      if (++puffs < 16) puff(x, z, 3);
    },
    blink({ x, z, tx, tz }) {
      bits(x, 0.3, z, 9, '#b98aff', { speed: 1.4, up: 1.4, size: 0.2, life: 0.4, fall: 0, bright: 1.4 });
      bits(tx, 0.3, tz, 6, '#dcff5e', { speed: 1.2, up: 1.2, size: 0.16, life: 0.35, fall: 0, bright: 1.4 });
      play(0.16, (t) => lines.line([[x, 0.35, z], [tx, 0.35, tz]], 0.12 * (1 - t), '#b98aff', 0.7 * (1 - t), 0.9, 1.4));
    },
    sprint: ({ x, z }) => puff(x, z, 5),
    layer({ x, z }) {
      ring(x, z, 0.9, '#ffb56b', 0.28);
      bits(x, 0.6, z, 7, '#f0a43c', { speed: 3, up: 3, size: 0.18, life: 0.5, shine: 0 });
    },
    fixed({ x, z }) {
      play(0.9, (t) => sign('tick', x, 0.55 + t * 0.5, z, 0.42, 0.42, healTint, 1 - t * t, 0.1));
    },
    unlocked({ x, z }) {
      bits(x, 0.6, z, 16, '#dfe9ee', { speed: 4, up: 3.6, size: 0.17, life: 0.7, shine: 0.3 });
      ring(x, z, 1.5, '#e0a553', 0.35);
    },
    spillage({ x, z }) {
      puff(x, z, 14, '#cbbd97');
      bits(x, 1, z, 26, '#efe0b0', { speed: 4.4, up: 5, size: 0.28, life: 1.4, fall: 6, drag: 1.4, shine: 0, cell: 'crumb' });
      shake(0.25);
    },
    charge({ x, z }) {
      puff(x, z, 12);
      shake(0.12);
    },
    crash({ x, z, wall }) {
      ring(x, z, wall ? 3 : 2, '#ffd9a0', 0.45);
      puff(x, z, 14);
      bits(x, 0.5, z, 20, '#c8a27e', { speed: 4.5, up: 4, size: 0.2, life: 0.8, shine: 0 });
      shake(wall ? 0.45 : 0.2);
    },
    fling: ({ x, z }) => ring(x, z, 1.7, '#ffe066', 0.3, 0.8),
    feature({ x, z }) {
      ring(x, z, 2.1, '#c78bff', 0.4);
      play(0.55, (t) => {
        for (let i = 0; i < 5; i++) {
          const a = i * 1.26 + t * 3,
            r = 2 * (1 - t);
          sign('sticky', x + sin(a) * r, 0.9 + t * 0.4, z + cos(a) * r, 0.4, 0.4, stage.hot, 1, 0, a, 4);
        }
      });
    },
    tick({ x, z, soft }) {
      ring(x, z, soft ? 1.5 : 3.4, '#ff5a45', soft ? 0.2 : 0.4, soft ? 0.5 : 1);
      if (!soft) shake(0.1);
    },

    /* ---------------- what the tools do ---------------- */
    slam({ x, z, r, kind }) {
      if (kind === 'table') {
        play(0.42, (t) => put('table', x, 0, z, 0.12, { size: r * 0.98, solid: 1 - t * t, stretch: 1 - max(0, 0.25 - t) * 1.6 }));
        ring(x, z, r * 1.25, '#7fb4ff', 0.36);
        puff(x, z, 6);
        shake(0.09);
      } else if (kind === 'olive') {
        ring(x, z, r * 1.15, '#b9d24a', 0.38);
        bits(x, 0.2, z, 12, '#c3d94f', { speed: 3.4, up: 2.6, size: 0.18, life: 0.5, shine: 0.1, cell: 'drop' });
        shake(0.11);
      } else if (kind === 'furniture') {
        ring(x, z, r * 1.2, '#fff0d8', 0.3);
        puff(x, z, 6);
        shake(0.08);
      } else if (kind === 'pet') {
        ring(x, z, r * 1.2, '#ff9e80', 0.34);
        bits(x, 0.3, z, 7, '#ffc3ae', { speed: 3, up: 2.2, size: 0.17, life: 0.4, cell: 'star' });
        shake(0.07);
      } else {
        ring(x, z, r * 1.2, '#ff6f59', 0.34);
        bits(x, 0.3, z, 8, '#ffd9c8', { speed: 3, up: 2.4, size: 0.16, life: 0.4 });
      }
    },
    hop: ({ x, z }) => puff(x, z, 2),
    clink({ x, z }) {
      if (++puffs < 14) bits(x, 0.45, z, 4, '#a8d4ff', { speed: 2.6, up: 1.6, size: 0.12, life: 0.25, bright: 1.8, shine: 0.9 });
    },
    arc({ x, z, tx, tz, time }) {
      const y = floorAt(x, z) + 0.8,
        far = Math.hypot(tx - x, tz - z);
      play(time + 0.16, (t, age) => {
        const head = min(1, age / time),
          tail = max(0, (age - 0.16) / time),
          points = [];
        for (let i = 0; i <= 14; i++) {
          const k = tail + (head - tail) * (i / 14);
          points.push([x + (tx - x) * k, y * (1 - k) + 0.1 + 4 * far * 0.2 * k * (1 - k), z + (tz - z) * k]);
        }
        lines.line(points, (k) => 0.03 + 0.09 * k, '#ffb52e', 0.95, 0.8, 1.6);
        const [px, py, pz] = points[14];
        if (head < 1) sign('dot', px, py, pz, 0.42, 0.42, gold, 1, 0.8);
      });
    },
    city({ x, z }) {
      ring(x, z, 1.15, '#ffb52e', 0.36);
      bits(x, 0.2, z, 8, '#ffcf5e', { speed: 2.6, up: 3.4, size: 0.16, life: 0.5, bright: 1.6, shine: 0.8 });
      play(0.5, (t) => sign('dot', x, 0.25, z, 0.7 * (1 - t), 0.7 * (1 - t), cream, 1, 0.8));
    },
    bounce: ({ x, z }) => bits(x, 0.4, z, 5, '#ffe14d', { speed: 2.2, up: 1.8, size: 0.13, life: 0.3, bright: 1.4 }),
    snap({ x, z }) {
      play(0.16, (t) => sign('burst', x, 0.45, z + 0.1, 0.9 + t * 0.5, 0.9 + t * 0.5, cream, 0.85 * (1 - t), 0.2, random()));
      bits(x, 0.4, z, 4, '#f7f3e6', { speed: 2, up: 2.4, size: 0.2, life: 0.6, shine: 0, cell: 'sticky' });
    },
    spill: ({ x, z }) => bits(x, 0.15, z, 14, '#7a4526', { speed: 2.8, up: 2.8, size: 0.2, life: 0.5, shine: 0, cell: 'drop', bright: 1.2 }),
    dirt({ x, z }) {
      const seed = random();
      play(2.4, (t) => mark('dirt', x, z, 0.5, 0.5, seed * 6, soil, 0.9, 1 - t * t, seed));
    },
    split({ x, z }) {
      ring(x, z, 1.1, '#8be07a', 0.35);
      bits(x, 0.3, z, 14, '#6fd66a', { speed: 2.4, up: 3, size: 0.2, life: 0.6, shine: 0.1 });
    },
    fire({ x, z }) {
      play(0.09, (t) => sign('spark', x, 0.6, z, 0.7 * (1 - t), 0.7 * (1 - t), stage.heat[0], 1, 0.8, random() * 3));
    },
    throw({ x, z }) {
      play(0.1, (t) => sign('spark', x, 0.6, z, 0.6 * (1 - t), 0.6 * (1 - t), stage.violet, 1, 0.8, random() * 3));
    },
    plant: ({ x, z }) => puff(x, z, 5, '#8a6446'),
    bloom({ x, z }) {
      ring(x, z, 2.2, '#ff8fc4', 0.45);
      play(0.7, (t) => {
        for (let i = 0; i < 8; i++) sign('leaf', x + sin((i / 8) * tau) * t * 1.7, 1.1 + 0.6 * sin(t * Math.PI), z + cos((i / 8) * tau) * t * 1.7, 0.6, 0.6, stage.hurtPink, 1 - t * t, 0.1, -(i / 8) * tau);
      });
      bits(x, 0.8, z, 26, '#ff9ccb', { speed: 3.4, up: 3.8, size: 0.32, life: 1.1, fall: 2.4, shine: 0, cell: 'leaf', bright: 1.2 });
    },
    drop({ x, z, r }) {
      ring(x, z, r, '#ffd051', 0.5);
      ring(x, z, r * 1.15, '#ff78b2', 0.55, 0.9, 0.07);
      confetti.forEach((color, i) => bits(x, 0.6, z, 6, color, { speed: 5, up: 3.6, size: 0.3, life: 0.9, fall: 5, shine: 0.1, cell: i % 2 ? 'note' : 'quaver', bright: 1.3 }));
      shake(0.2);
      glow(26);
      rig.punch = max(rig.punch, 0.035);
    },
    note({ x, z, who, r }) {
      ring(x, z, r * 1.1, confetti[who % 7], 0.32);
      bits(x, 0.3, z, 3, confetti[who % 7], { speed: 1.8, up: 2.6, size: 0.24, life: 0.55, shine: 0.1, cell: 'note', bright: 1.3 });
    },
    lock({ x, z }) {
      play(0.22, (t) => mark('frame', x, z, 1.3 - t * 0.8, 1.3 - t * 0.8, (1 - t) * 0.9, stage.heat[0], t, 0, 0, 0.5));
    },
    remember({ x, z }) {
      ring(x, z, 1.8, '#5ff2e4', 0.5);
    },
    shout({ x, z, angle, reach, wide, emotion }) {
      const color = moods[emotion] || '#ffb08a',
        tint = linear(color, 1.3);
      play(0.42, (t) => mark('shout', x, z, reach, reach, angle, tint, 0.95, 0.12 + t * 0.95, wide >= 3 ? 9 : wide, 0.55));
      if (emotion === 'love') bits(x, 0.5, z, 14, '#ff8fc0', { speed: 5, up: 1.4, size: 0.3, life: 0.6, fall: 0, shine: 0.1, cell: 'heart', bright: 1.3 });
      if (emotion === 'sleepy') bits(x, 0.6, z, 9, '#c4baff', { speed: 3.4, up: 1.4, size: 0.34, life: 0.9, fall: -1, shine: 0.1, cell: 'zzz' });
      if (emotion === 'sad') bits(x, 0.9, z, 14, '#6cc0ff', { speed: 4, up: 2.4, size: 0.22, life: 0.6, shine: 0.2, cell: 'drop' });
      if (emotion === 'angry') bits(x, 0.4, z, 18, '#ff7a3d', { speed: 5, up: 1.6, size: 0.32, life: 0.55, fall: -1, cell: 'flame', bright: 1.6 });
      if (emotion) shake(0.09);
    },
    shatter({ x, z }) {
      bits(x, 0.4, z, 9, random() < 0.5 ? '#ffd051' : '#ff9fc4', { speed: 3.6, up: 3, size: 0.24, life: 0.5, cell: 'diamond', bright: 1.5, shine: 0.4 });
      play(0.18, (t) => sign('burst', x, 0.4, z, 0.8 + t, 0.8 + t, cream, 0.8 * (1 - t), 0.4, random()));
    },
    ring({ x, z, voice }) {
      bits(x, 0.8, z, 2, voice === 'melody' ? '#ffd051' : voice ? '#ff8fb8' : '#c6b6ff', { speed: 1.2, up: 2.4, size: 0.28, life: 0.7, fall: 1, shine: 0.2, cell: voice ? 'quaver' : 'note', bright: 1.3 });
    },
    cross({ x, z, reach, wide }) {
      play(0.5, (t) => mark('cross', x, z, reach + 0.1, reach + 0.1, 0, cream, 1, t, wide, 0.45));
      bits(x, 0.3, z, 10, '#ffcf6b', { speed: 3.4, up: 3.4, size: 0.13, life: 0.5, bright: 1.7 });
      shake(0.11);
      glow(10);
    },
    bang({ x, z, r, chess }) {
      ring(x, z, r * 1.1, chess ? '#ffd9a0' : '#8fc4ff', 0.42);
      ring(x, z, r * 0.75, '#ffffff', 0.3, 0.7, 0.05);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * tau;
        puff(x + sin(a) * r * 0.6, z + cos(a) * r * 0.6, 2);
      }
      shake(chess ? 0.32 : 0.16);
      glow(chess ? 34 : 10);
    },
    home({ x, z, r }) {
      play(0.32, (t) => mark('sound', x, z, r * 1.2, r * 1.2, 0, gold, 0.9, 1 - t, 0, 0.6));
      shake(0.12);
    },
    welcome({ x, z, r }) {
      ring(x, z, r * 1.1, '#b78bff', 0.36);
    },
    booked({ x, z }) {
      ring(x, z, 1.05, '#6fd0ff', 0.32);
      play(0.5, (t) => sign('tick', x, 0.35 + t * 0.6, z, 0.46, 0.46, stage.booking, 1 - t * t, 0.2));
    },
    bar({ x, z, high }) {
      const tall = high * 1.15;
      play(0.62, (t) => {
        const h = tall * min(1, t * 9) * (t > 0.6 ? 1 - ((t - 0.6) / 0.4) ** 2 : 1) + 0.02,
          s = ((h * 0.62) / 0.52) ** (2 / 3);
        put('bar', x, 0, z, 0, { size: h / s, stretch: s, tint: stage.leafy, solid: t > 0.7 ? 1 - (t - 0.7) * 2.4 : 1 });
      });
    },
    cable({ points, shock }) {
      const color = shock ? '#ffe06b' : '#8fd8ff';
      play(0.26, (t) => {
        const path = [];
        for (let i = 0; i < points.length - 1; i++) {
          const [ax, az] = points[i],
            [bx, bz] = points[i + 1],
            n = 6;
          for (let k = i ? 1 : 0; k <= n; k++) {
            const u = k / n,
              kick = k % n ? 0.24 : 0;
            path.push([ax + (bx - ax) * u + (random() - 0.5) * kick, floorAt(ax, az) + 0.48 + (random() - 0.5) * kick, az + (bz - az) * u + (random() - 0.5) * kick]);
          }
        }
        lines.line(path, 0.13 * (1 - t * 0.6), color, 1 - t * t, 0.75, 1.9);
      });
      for (const [x, z] of points.slice(1)) {
        if (++puffs > 18) break;
        bits(x, 0.45, z, 4, color, { speed: 2.4, up: 1.6, size: 0.13, life: 0.3, bright: 1.8, shine: 0.9 });
      }
    }
  };

  // One for everything the skills ship, unless it already makes enough of a fuss.
  Object.assign(acts, {
    // Something new arrives like a firework, something better like a flame.
    chose({ card }, { hero: { x, z } }) {
      if (card.ship || card.rest) return;
      const tint = groupTint[skills[card.id].group];
      if (card.fresh) {
        play(0.55, (t) => sign('burst', x, 1, z, 1 + t * 2.6, 1 + t * 2.6, linear(tint), 1 - t * t, 0.2, t * 0.6));
        for (let i = 0; i < 2; i++) ring(x, z, 2.4 + i, i ? '#fff6dc' : tint, 0.5, 1, i * 0.08);
        bits(x, 0.8, z, 20, tint, { speed: 4.6, up: 3.6, size: 0.24, life: 0.8, cell: 'star', bright: 1.4 });
      } else {
        ring(x, z, 1.5, tint, 0.35);
        bits(x, 0.2, z, 5 + card.level * 3, '#ffb84a', { speed: 0.9, up: 4.2, size: 0.2, life: 0.6, fall: 1, bright: 1.7 });
      }
    },
    helped({ x, z }) {
      if (++puffs > 14) return;
      play(0.42, (t) => sign('tick', x, 0.7 + t * 0.7, z, 0.62, 0.62, stage.booking, 1 - t * t, 0.15));
      ring(x, z, 0.85, '#5b97ff', 0.28);
      bits(x, 0.35, z, 3, '#7fb0ff', { speed: 2.2, up: 1.8, size: 0.13, life: 0.3, bright: 1.6 });
    },
    unroll({ x, z, r }) {
      ring(x, z, r * 1.1, '#f0c060', 0.4, 0.8);
      puff(x, z, 4, '#8b7a4c');
    },
    ride: ({ x, z }) => puff(x, z, 4),
    tone({ x, z }) {
      ring(x, z, 0.9, '#ffd23f', 0.26);
      bits(x, 0.3, z, 2, '#ffd23f', { speed: 0.8, up: 2.6, size: 0.24, life: 0.5, fall: 1, shine: 0.2, cell: 'note', bright: 1.3 });
    },
    bond({ x, z, tx, tz }) {
      play(0.34, (t) => {
        const y = floorAt(x, z) + 0.45;
        lines.line([[x, y, z], [(x + tx) / 2, y + 0.25, (z + tz) / 2], [tx, y, tz]], 0.34 * (1 - t), '#cfe0ff', 1 - t * t, 0.8, 1.8);
      });
      for (const [ax, az] of [[x, z], [tx, tz]]) {
        ring(ax, az, 0.8, '#4e8cff', 0.3);
        bits(ax, 0.5, az, 3, '#8fd0ff', { speed: 1.8, up: 2.2, size: 0.16, life: 0.4, bright: 1.6 });
      }
    },
    pinch({ x, z }) {
      play(0.14, (t) => sign('burst', x, 0.4, z, 0.55 + t * 0.6, 0.55 + t * 0.6, stage.hot, 0.8 * (1 - t), 0.3, x));
    },
    called({ x, z }) {
      play(0.6, (t) => sign('bolt', x, 0.9 + t * 0.9, z, 0.5, 0.5, sharpTint, 1 - t * t, 0.3, sin(t * 20) * 0.15));
      bits(x, 0.8, z, 5, '#ffd23f', { speed: 1.4, up: 2.4, size: 0.14, life: 0.4, cell: 'spark', bright: 1.5 });
    },
    dream({ x, z, mood }) {
      ring(x, z, 1.4, dreamInk[mood], 0.5);
      bits(x, 0.6, z, 4, dreamInk[mood], { speed: 0.5, up: 1.7, size: 0.4, life: 1.1, fall: -0.5, drag: 1.4, shine: 0, cell: 'zzz' });
    },
    argue({ x, z }) {
      for (let i = 0; i < 7; i++) play(0.42, (t) => sign(i % 2 ? '?' : '!', x + sin(i * 2.1) * 1.5, 1.6 + t * 0.5, z + cos(i * 2.1) * 1.1, 0.52, 0.52, i % 2 ? cream : sharpTint, 1 - t * t, 0, 0, 2), i * 0.2);
    },
    verdict({ x, z, r }) {
      ring(x, z, r * 1.3, '#ffe9c4', 0.45);
      ring(x, z, r * 0.8, '#ffffff', 0.3, 0.8, 0.04);
      play(0.3, (t) => sign('burst', x, 0.6, z, 1.6 + t * 2.4, 1.6 + t * 2.4, cream, 1 - t * t, 0.25, t * 0.5));
      puff(x, z, 16);
      bits(x, 0.4, z, 24, '#ffd38a', { speed: 5.6, up: 4.2, size: 0.26, life: 0.6, cell: 'star', bright: 1.4 });
      shake(0.24);
      glow(14);
    },
    replay({ x, z, r, again }) {
      for (let i = 0; i < 3; i++) ring(x, z, r * (1.08 - i * 0.12), ['#ff5fc8', '#8f6bff', again ? '#c9c2ff' : '#ffffff'][i], 0.5, 0.95, i * 0.06);
      if (!again) bits(x, 0.7, z, 14, '#c9b8ff', { speed: 4.6, up: 2.4, size: 0.3, life: 0.7, fall: 2, shine: 0.1, cell: 'note', bright: 1.4 });
      shake(0.13);
      glow(10);
    },
    office({ x, z, r, theme }) {
      ring(x, z, r * 1.45, neon[theme], 0.4);
      glow(8);
    },
    lived({ x, z, job }) {
      ring(x, z, 2.2, lifeInk[job], 0.45);
      play(0.3, (t) => sign('burst', x, 0.6, z, 1.2 + t * 2, 1.2 + t * 2, linear(lifeInk[job]), 1 - t * t, 0.35, t));
      bits(x, 0.6, z, 26, lifeInk[job], { speed: 5, up: 4.2, size: 0.27, life: 0.7, bright: 1.5 });
      puff(x, z, 10);
      shake(0.1);
    },
    friend: ({ x, z }) => bits(x, 0.6, z, 4, '#ff9ffc', { speed: 0.9, up: 2.2, size: 0.26, life: 0.7, fall: 0.6, shine: 0.1, cell: 'heart', bright: 1.2 }),
    leaves({ x, z, frog }) {
      puff(x, z, frog ? 14 : 4);
      if (frog) ring(x, z, 1.4, '#7fe07a', 0.35);
    },
    bump({ x, z }) {
      if (++puffs < 14) play(0.13, (t) => sign('burst', x, 0.4, z, 0.4 + t * 0.4, 0.4 + t * 0.4, cream, 0.75 * (1 - t), 0.3, x));
    },
    question: ({ x, z }) => play(0.9, (t) => sign('?', x, 1.5 + 0.12 * sin(t * 12), z, 0.5, 0.5, cream, 1 - t ** 4, 0, 0, 2)),
    answer({ x, z, r, right, streak }) {
      ring(x, z, r * 1.25, right ? '#2ee58a' : '#8a86a8', 0.4);
      if (!right) return;
      bits(x, 0.3, z, 14, '#7dffc0', { speed: 3.6, up: 3, size: 0.19, life: 0.5, cell: 'star', bright: 1.4 });
      if (streak >= 3) number(x, 1.5, z, streak >= 5 ? '×2' : `${streak}!`, healTint, 0.55);
      shake(0.12);
    },
    deleted({ angle, rows }) {
      for (const { x, z, reach } of rows)
        for (let d = 0.6; d < reach; d += 0.8) bits(x + sin(angle) * d, 0.25, z + cos(angle) * d, 3, d % 1.6 < 0.8 ? '#ff8fc6' : '#ffffff', { speed: 1.6, up: 3, size: 0.2, life: 0.5, bright: 1.5 });
      shake(0.14);
      glow(8);
    },
    restored({ x, z }) {
      for (let i = 0; i < 2; i++) ring(x, z, 1.8 + i, '#ff8fc6', 0.45, 1, i * 0.1);
      play(0.9, (t) => sign('tick', x, 1.4 + t * 0.4, z, 0.55, 0.55, healTint, 1 - t * t, 0.2));
    },
    wrapped({ x, z }) {
      play(0.35, (t) => mark('gauge', x, z, 1.75 + t * 2.1, 2.05 + t * 2.1, 0, linear('#ff5a2e'), (1 - t) ** 1.5, 1, 1.4 * (1 - t)));
      ring(x, z, 4.2, '#c3d64a', 0.55);
      ring(x, z, 2.6, '#f45227', 0.4, 0.8, 0.05);
      ['#c3d64a', '#f45227', '#fff6df'].forEach((color, i) => bits(x, 0.6, z, 12, color, { speed: 5.4, up: 5, size: 0.24, life: 1, fall: 6, shine: 0.1, cell: i ? 'dot' : 'leaf', bright: 1.3 }));
      shake(0.2);
      glow(22);
    },
    mood: ({ x, z, mood }) => ring(x, z, 3.4, moodInk[mood], 0.55, 0.8),
    flash({ x, z, r }) {
      play(0.16, (t) => sign('dot', x, 0.6, z, r * 5 * (1 - t), r * 5 * (1 - t), cream, 1 - t, 1));
      glow(26);
    },
    stuck({ x, z }) {
      if (++puffs < 14) bits(x, 0.3, z, 3, '#cfe07a', { speed: 1.6, up: 1.6, size: 0.15, life: 0.3, cell: 'drop' });
    },
    shaken({ x, z, r }) {
      ring(x, z, r * 2, '#b4c661', 0.4);
      puff(x, z, 9);
      shake(0.12);
    },
    house({ x, z, r, style, liked }) {
      ring(x, z, r * 1.25, style ? '#ff9fd2' : '#ffd38a', 0.4);
      puff(x, z, 14);
      shake(0.15);
      if (liked) return bits(x, r * 1.2, z, 7, '#ff7fb4', { speed: 1.5, up: 2.6, size: 0.32, life: 0.9, fall: 0.8, shine: 0.1, cell: 'heart', bright: 1.2 });
      // Not that one. It folds up again.
      play(1.05, (t) => {
        const fold = min(1, max(0, (t - 0.62) / 0.38));
        put(style ? 'dome' : 'den', x, 0, z, 0.15, { size: r * 0.82 * (1 - fold * 0.35), stretch: (1 - max(0, 0.13 - t) * 2.3) * (1 - fold * 0.9), solid: 1 - fold });
        sign('nope', x, r * 1.45 + 0.1 * sin(t * 12), z, 0.8, 0.8, cream, min(1, (1 - t) * 4), 0.15, sin(t * 26) * 0.12, 2);
      });
    },
    gift({ x, z, r, gold: lucky }) {
      ring(x, z, r * (lucky ? 1.6 : 1.1), lucky ? '#ffd051' : '#ff8a7a', 0.32);
      if (++puffs < 16 || lucky) for (const color of lucky ? ['#ffd051', '#fff2c4'] : ['#ff5a4a', '#58c26a', '#fff0d0']) bits(x, 0.4, z, lucky ? 14 : 4, color, { speed: 3.8, up: 3.6, size: 0.17, life: 0.6, shine: 0.1, cell: lucky ? 'star' : 'dot', bright: 1.3 });
      if (lucky) shake(0.12);
    },
    frog({ x, z }) {
      puff(x, z, 14);
      ring(x, z, 1.9, '#7fe07a', 0.4);
      shake(0.16);
    },
    tongue({ tx, tz, ate }) {
      if (ate) bits(tx, 0.4, tz, 5, '#ff9ab0', { speed: 2, up: 2, size: 0.17, life: 0.35, bright: 1.2 });
    },
    class({ x, z }) {
      ['#2f74ff', '#7b2ff0', '#e6359a'].forEach((color, i) => ring(x, z, 2.4 + i * 0.7, color, 0.6, 1, i * 0.09));
      bits(x, 0.8, z, 14, '#ffd051', { speed: 2.6, up: 4.4, size: 0.2, life: 0.9, cell: 'star', bright: 1.4 });
    },
    heartbeat({ x, z, r }) {
      ring(x, z, r * 1.08, '#ff7f78', 0.42, 0.9);
      glow(4);
    },
    spread({ x, z }) {
      if (++puffs < 14) bits(x, 0.4, z, 4, '#c6f25a', { speed: 2.2, up: 1.8, size: 0.24, life: 0.5, shine: 0.1, cell: 'germ' });
    }
  });

  function drawNumbers(dt) {
    for (let i = numbers.length - 1; i >= 0; i--) {
      const n = numbers[i];
      n.age += dt;
      const life = n.sharp ? 0.8 : 0.58;
      if (n.age > life) {
        if (latest.get(n.id) === n) latest.delete(n.id);
        numbers.splice(i, 1);
        continue;
      }
      const t = n.age / life,
        size = n.size * (n.age < 0.09 ? 0.6 + (n.age / 0.09) * 0.7 : 1.3 - min(0.3, (n.age - 0.09) * 4)),
        fade = t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1,
        step = size * 0.6;
      const x0 = n.x - ((n.text.length - 1) * step) / 2,
        y = n.y + 0.55 * (1 - (1 - t) ** 2);
      for (let k = 0; k < n.text.length; k++) sign(n.text[k], x0 + k * step, y, n.z, size, size, n.tint, fade, 0, 0, 2 + 4);
    }
  }

  return {
    get light() {
      return light;
    },
    on(event, game) {
      acts[event.type]?.(event, game);
    },
    // The hero is somewhere else already by the time you see this.
    after(x, z, face) {
      play(0.24, (t) => put('hero', x, 0.05, z, face, { size: 1.12, lean: 0.42, solid: 0.5 * (1 - t), glow: 1.6, flash: 0.45 }));
    },
    skid(x, z) {
      if (random() < 0.4) puff(x, z, 1);
    },
    ring,
    puff,
    bits,
    play,
    shake,
    advance(dt, game) {
      hits = puffs = 0;
      light *= Math.exp(-dt * 6);
      for (let i = playing.length - 1; i >= 0; i--) {
        const one = playing[i];
        one.age += dt;
        if (one.age < 0) continue;
        if (one.age >= one.life) {
          playing.splice(i, 1);
          // Something that waited gets its one moment, however short it was.
          if (!one.seen) one.draw(1, one.life);
          continue;
        }
        one.seen = true;
        one.draw(one.age / one.life, one.age, game);
      }
      drawNumbers(dt);
    },
    clear() {
      playing.length = numbers.length = 0;
      latest.clear();
      light = 0;
    }
  };
}
