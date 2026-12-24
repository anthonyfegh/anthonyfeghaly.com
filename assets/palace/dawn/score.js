// The band. It plays at the tempo of FemmeDyptique, 116.79 beats a minute, and
// in the same Phrygian mode, which anybody in Beirut would call maqam Kurd. When
// something enormous turns up it goes over to Hijaz. The night follows the music
// instead of the other way round, so tools that play on the beat are on the beat.
import { BEAT } from './rules.js';
import { instruments, pitch } from './samples.js';

const { floor, max, min, round, random } = Math;
const TICK = BEAT / 4, // sixteenths, sixteen to a bar
  AHEAD = 0.16;

/* ---------------- what is written down ---------------- */
const names = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const read = (name) => names[name[0]] + (name[1] === '#' ? 1 : 0) + 12 * (+name.at(-1) + 1);
// One string per bar. A dot keeps the last note going and a dash is silence.
function phrase(...bars) {
  const line = Array(bars.length * 16).fill(null);
  let last = null;
  bars.forEach((bar, b) => {
    const cells = bar.split(' '),
      each = 16 / cells.length;
    cells.forEach((cell, i) => {
      if (cell === '.') last && (last.long += each);
      else if (cell === '-') last = null;
      else last = line[b * 16 + i * each] = { note: read(cell), long: each };
    });
  });
  return line;
}
const theme = phrase(
  'B4 . C5 B4 A4 . G4 .', 'A4 . B4 A4 G4 . F4 .', 'G4 . A4 G4 F4 . E4 .', 'F4 E4 . D4 E4 . . -',
  'E4 . G4 A4 B4 . . -', 'C5 . B4 A4 C5 . B4 .', 'D5 C5 B4 A4 G4 . F4 G4', 'F4 . . . E4 . . -'
);
// "You already fixed this", so you hear every bar of it twice.
const again = phrase(
  'B4 . C5 B4 A4 . G4 .', 'B4 . C5 B4 A4 . G4 .', 'A4 . B4 A4 G4 . F4 .', 'A4 . B4 A4 G4 . F4 .',
  'G4 . A4 G4 F4 . E4 .', 'G4 . A4 G4 F4 . E4 .', 'F4 E4 . D4 E4 . . -', 'F4 E4 . D4 E4 . . -'
);
const vamp = phrase('E3 . B3 . . . C4 . B3 . . A3 G3 . F3 .', 'E3 . B3 . . . A3 . G3 . F3 . E3 . D3 .');
const sparse = phrase('E3 . . . . . B3 . . . . . C4 . B3 .', '. . . . A3 . G3 . F3 . . . E3 . . .', 'E3 . . . . . G3 . . . A3 . B3 . . .', '. . . . . . C4 . B3 . A3 . F3 . . .');
const machine = phrase('E4 B4 E5 B4 G4 B4 E5 F5 E4 B4 E5 B4 D5 B4 C5 A4', 'E4 B4 E5 B4 G4 B4 E5 F5 E5 D5 C5 B4 A4 G4 F4 D4');
const runs = phrase('E5 . B4 C5 . B4 E5 . F5 . E5 . B4 . C5 D5', 'E5 . B4 C5 . B4 A4 . G4 . A4 B4 . . B4 C5');
const walk = phrase('E2 . . . . . E2 . E2 . . . . . F2 .', 'E2 . . . . . E2 . D2 . . . . . D2 F2');
const drive = phrase('E2 . . E2 . . E2 . F2 . . F2 . . D2 .', 'E2 . . E2 . . E2 . G2 . . F2 . . D2 .');
const march = phrase('E2 . . E2 F2 . E2 . G#2 . . F2 E2 . D2 .', 'E2 . . E2 F2 . G#2 . A2 . G#2 . F2 . D2 .');
const alarm = phrase('E5 F5 E5 F5 - - - - G#5 A5 G#5 A5 - - - -', 'E5 F5 E5 F5 - - - - B5 A5 G#5 F5 - - - -');
const morning = phrase(
  'E3 B3 E4 F#4 G#4 B4 E5 .', 'C#5 B4 G#4 F#4 G#4 . E4 .', 'A3 E4 A4 B4 C#5 E5 C#5 .', 'B4 A4 G#4 F#4 E4 . B3 .',
  'E3 B3 E4 F#4 G#4 B4 E5 .', 'F#5 E5 C#5 B4 G#4 . B4 .', 'A3 E4 A4 G#4 F#4 E4 D#4 F#4', 'E4 . . . . . . .'
);
// Chords for eight bars of the theme, by half bars, and for bars without it.
const Em = [52, 59, 64, 67],
  F = [53, 57, 60, 65],
  C = [48, 55, 60, 64],
  Dm = [50, 57, 62, 65],
  Am = [45, 57, 60, 64],
  G = [43, 55, 59, 62],
  E = [52, 56, 59, 64],
  A = [45, 57, 61, 64],
  B = [47, 54, 59, 63];
const under = [Em, Em, F, F, C, C, Dm, Em, Em, Em, Am, Am, G, G, F, Em],
  still = [Em, Em, Em, Em, Em, Em, F, F, Em, Em, Em, Em, Dm, Dm, F, F],
  tense = [E, E, E, F, E, E, F, E],
  sunny = [E, E, E, E, A, A, B, B, E, E, E, E, A, B, E, E];

// D and d are the deep stroke, T and t the rim, k the little one in between.
const grooves = {
  waiting: 'd...............',
  hush: 'D.......d...t...',
  maqsum: 'D.T...T.D...T...',
  busy: 'D.T.tkT.D.tkT.tk',
  malfuf: 'D..T..T.D..T..T.',
  dabke: 'D.kT.kT.D.kT.kTk',
  ayyoub: 'D..kD.T.D..kD.T.',
  storm: 'D.kkD.TkD.kkD.TT',
  fill: 'TkTkTkTkTkTkTkTT'
};
const four = 'x...x...x...x...',
  half = 'x.........x.....',
  offbeat = '..x...x...x...x.',
  backbeat = '....x.......x...';

// Who plays when. Each hour is a little fuller than the one before it.
const hours = [
  { drum: 'hush', oud: sparse, pad: 0.45 },
  { drum: 'maqsum', oud: vamp, bass: walk, pad: 0.4 },
  { drum: 'busy', oud: vamp, bass: walk, lead: 'ney', riq: 1, pad: 0.6 },
  { drum: 'busy', oud: vamp, bass: drive, lead: 'ney', riq: 1, kick: half, pad: 0.6 }, // after Legacy Code
  { drum: 'maqsum', kick: four, bit: machine, bass: drive, lead: 'bit', riq: 1, pad: 0.5 },
  { drum: 'malfuf', kick: four, qanun: runs, bass: drive, lead: 'oud', riq: 1, clap: 1, pad: 0.6 },
  { drum: 'dabke', kick: four, qanun: runs, oud: vamp, bass: drive, lead: 'ney', riq: 1, clap: 1, pad: 0.6 },
  { drum: 'busy', kick: half, oud: vamp, bass: walk, lead: 'both', tune: again, riq: 1, pad: 0.8 },
  { drum: 'dabke', kick: four, qanun: runs, oud: vamp, bass: drive, lead: 'both', riq: 1, clap: 1, pad: 1 }
];
const boss = { drum: 'ayyoub', kick: four, low: march, pad: 0.9, chords: tense, boom: 1 },
  deadline = { drum: 'storm', kick: four, low: march, alarm, pad: 1, chords: tense, boom: 1, clock: 1, clap: 1, riq: 1 };

// Small sounds: which instrument, how loud, how fast, and how many seconds to
// leave between two of them so that a hundred bugs don't all talk at once.
const small = {
  hit: ['tick', 0.18, 1, 0.05], land: ['thud', 0.22, 1.5, 0.08], throw: ['whoosh', 0.09, 1.6, 0.07], type: ['key', 0.32, 1, 0.06], bounce: ['wood', 0.25, 1.7, 0.07],
  snap: ['wood', 0.42, 1.1, 0.06], clink: ['glint', 0.09, 3, 0.05], plant: ['wood', 0.46, 0.8, 0.1], bloom: ['flame', 0.2, 1.4, 0.12], arc: ['whoosh', 0.12, 1.1, 0.1],
  board: ['wood', 0.57, 0.7, 0.2], city: ['wood', 0.57, 0.9, 0.12], bar: ['thud', 0.36, 1.25, 0.06], home: ['wood', 0.57, 1.2, 0.2], booked: ['key', 0.38, 1.2, 0.09], fling: ['whoosh', 0.13, 1.4, 0.09],
  shout: ['whoosh', 0.2, 0.85, 0.12], cross: ['whoosh', 0.2, 1.3, 0.1], hum: ['bell', 0.05, 1.5, 0.4], lock: ['tick', 0.45, 0.6, 0.1], fire: ['tick', 0.45, 0.5, 0.05],
  cable: ['zap', 0.27, 1, 0.09], split: ['pop', 0.45, 0.7, 0.1], unlocked: ['key', 0.48, 0.8, 0.1], layer: ['crunch', 0.4, 1.2, 0.1], shatter: ['glass', 0.3, 1, 0.1], dirt: ['thud', 0.22, 1.2, 0.09],
  spill: ['pop', 0.36, 0.55, 0.12], spillage: ['pop', 0.36, 0.55, 0.12], sprint: ['whoosh', 0.26, 0.9, 0.12], charge: ['whoosh', 0.2, 0.7, 0.15], crash: ['crunch', 0.5, 0.9, 0.15], blink: ['zap', 0.2, 1.8, 0.12],
  hop: ['wood', 0.27, 1.4, 0.1], orange: ['glint', 0.21, 0.75, 0.1], painted: ['glint', 0.26, 1, 0.3], faded: ['pop', 0.45, 0.6, 0.2], welcome: ['glint', 0.31, 0.84, 0.3], echo: ['whoosh', 0.1, 2, 0.1],
  caught: ['glint', 0.52, 1.5, 0.2], fixed: ['key', 0.38, 0.7, 0.3], button: ['glint', 0.39, 0.5, 0.3], feature: ['crunch', 0.3, 1.5, 0.2], spotlight: ['key', 0.64, 0.5, 0.5], heal: ['flame', 0.18, 1.5, 0.4],
  // What the skills ship. A few of them get more than one line, further down.
  helped: ['key', 0.3, 1.5, 0.07], unroll: ['card', 0.42, 0.42, 0.2], bond: ['zap', 0.24, 1.6, 0.1], pinch: ['wood', 0.34, 1.55, 0.07], called: ['glint', 0.26, 1.12, 0.2],
  office: ['zap', 0.26, 0.55, 0.3], leaves: ['out', 0.14, 1.7, 0.3], bump: ['pop', 0.27, 0.8, 0.1], question: ['glint', 0.15, 1.34, 0.3], select: ['tick', 0.3, 0.7, 0.1],
  deleted: ['card', 0.52, 0.62, 0.1], stuck: ['pop', 0.22, 1.35, 0.08], shaken: ['thud', 0.42, 1.1, 0.2], spread: ['pop', 0.2, 0.62, 0.14]
};
// The two notes behind every key of a phone: one for the row, one for the column.
const dial = [[697, 770, 852, 941], [1209, 1336, 1477, 1633]];
const ladder = [64, 67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91];

export function score() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  let ctx,
    kit = null,
    cooking = null,
    out,
    band,
    veil,
    fx,
    rooms,
    loud = false,
    quiet = false;
  let mode = '',
    plan = hours[0],
    next = 0,
    step = 0,
    since = 0,
    hour = 0,
    heat = 0,
    low = 0,
    climbing = 0,
    climbed = 0,
    birds = 0;
  const parts = {},
    seats = [],
    last = {};

  /* ---------------- the desk ---------------- */
  function gain(value, to) {
    const node = ctx.createGain();
    node.gain.value = value;
    if (to) node.connect(to);
    return node;
  }
  // A place in the room: how loud, how far to the side, how much of the yard.
  function seat(volume, side, wet, to) {
    const input = gain(volume);
    let end = input;
    if (side) {
      end = ctx.createStereoPanner();
      end.pan.value = side;
      input.connect(end);
    }
    end.connect(to);
    if (wet) end.connect(gain(wet, rooms));
    return input;
  }
  function wire() {
    ctx = new Audio();
    build();
  }
  function build() {
    const limit = ctx.createDynamicsCompressor();
    Object.assign(limit.threshold, { value: -15 });
    limit.ratio.value = 5;
    limit.knee.value = 12;
    limit.attack.value = 0.004;
    limit.release.value = 0.16;
    limit.connect(ctx.destination);
    out = gain(0, limit);
    veil = ctx.createBiquadFilter();
    veil.type = 'lowpass';
    veil.frequency.value = 18000;
    veil.Q.value = 0.4;
    veil.connect(out);
    band = gain(0.9, veil);
    fx = gain(0.9, out);
    rooms = ctx.createConvolver();
    rooms.normalize = true;
    rooms.connect(gain(1.1, veil));
    Object.assign(parts, {
      oud: seat(0.5, -0.22, 0.22, band), qanun: seat(0.3, 0.42, 0.3, band), ney: seat(0.17, 0.12, 0.6, band), bass: seat(0.2, 0, 0, band),
      drum: seat(0.68, -0.06, 0.1, band), kick: seat(0.44, 0, 0, band), riq: seat(0.2, 0.34, 0.2, band), clap: seat(0.36, 0.1, 0.35, band), pad: seat(0.045, 0, 0.7, band),
      bit: seat(0.15, 0.3, 0.12, band), low: seat(0.17, 0, 0.1, band), bell: seat(0.2, 0, 0.6, band), wild: seat(0.12, 0, 0.5, band)
    });
    for (let i = 0; i < 5; i++) seats.push(seat(1, (i - 2) * 0.32, 0.12, fx));
  }
  function play(sample, at, { level = 1, rate = 1, to = seats[2], long = 0, fade = 0.06, slow = 0, from = 0 } = {}) {
    if (!sample) return;
    const src = ctx.createBufferSource(),
      amp = ctx.createGain();
    at = max(at, ctx.currentTime);
    src.buffer = sample;
    src.playbackRate.value = rate;
    if (from) {
      src.playbackRate.setValueAtTime(from, at);
      src.playbackRate.exponentialRampToValueAtTime(rate, at + 0.07);
    }
    amp.gain.value = level;
    if (slow) {
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(level, at + slow);
    }
    if (long) {
      amp.gain.setValueAtTime(level, at + max(slow, long - fade));
      amp.gain.linearRampToValueAtTime(0, at + long);
    }
    src.connect(amp);
    amp.connect(to);
    src.start(at);
    if (long) src.stop(at + long + 0.01);
    return src;
  }
  function pluck(strings, note, at, level, to, long = 0) {
    let near = 0;
    for (const key in strings) if (Math.abs(key - note) < Math.abs(near - note)) near = +key;
    play(strings[near], at, { level: level * (0.9 + random() * 0.2), rate: 2 ** ((note - near) / 12), to, long, fade: 0.09 });
  }
  let blown = 71;
  function blow(note, at, level, long, slide = true) {
    const rate = 2 ** ((note - 71) / 12);
    play(kit.ney, at, { level, rate, to: parts.ney, long: long + 0.05, fade: 0.09, slow: 0.045, from: slide && Math.abs(blown - note) < 5 ? 2 ** ((blown - 71) / 12) : 0 });
    blown = note;
  }
  // Two buzzing strings and a filter that opens and shuts.
  function bow(note, at, level, long, to, open, close, attack = 0.01) {
    const amp = ctx.createGain(),
      tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.Q.value = 1.1;
    tone.frequency.setValueAtTime(open, at);
    tone.frequency.exponentialRampToValueAtTime(close, at + min(long, 0.5));
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(level, at + attack);
    amp.gain.setValueAtTime(level, at + max(attack, long - 0.07));
    amp.gain.linearRampToValueAtTime(0, at + long);
    for (const cents of [-7, 6]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = pitch(note);
      osc.detune.value = cents;
      osc.connect(tone);
      osc.start(at);
      osc.stop(at + long + 0.02);
    }
    tone.connect(amp);
    amp.connect(to);
  }
  function sub(note, at, level, long) {
    const osc = ctx.createOscillator(),
      amp = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = pitch(note);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(level, at + 0.012);
    amp.gain.exponentialRampToValueAtTime(level * 0.35, at + long);
    amp.gain.linearRampToValueAtTime(0, at + long + 0.05);
    osc.connect(amp);
    amp.connect(parts.bass);
    osc.start(at);
    osc.stop(at + long + 0.07);
  }

  /* ---------------- sixteen times a bar ---------------- */
  function sixteenth(n, at) {
    const bar = floor(n / 16),
      s = n % 16,
      late = at + (s % 2 ? TICK * 0.09 : 0); // a little swing
    if (mode === 'night') return perform(bar, s, at, late);
    if (mode === 'title') {
      // Crickets, a drone and somebody trying out an oud on a balcony.
      if (s === 0 && bar % 2 === 0) chord(Em, at, BEAT * 8.2, 0.42);
      const line = sparse[(bar % 4) * 16 + s];
      if (line && (bar % 8 < 4 || random() < 0.4)) pluck(kit.oud, line.note, at, 0.62, parts.oud, line.long * TICK + 0.5);
      drums('waiting', s, at, 0.4);
      if (bar % 8 > 5 && s === 0) blow([71, 69, 67, 64][floor(random() * 4)], at, 0.5, BEAT * 3.4);
    } else if (mode === 'wall') {
      if (s === 0 && bar % 2 === 0) chord(Em, at, BEAT * 8.2, 0.4);
      const line = vamp[(bar % 2) * 16 + s];
      if (line) pluck(kit.oud, line.note, late, 0.55, parts.oud, line.long * TICK + 0.2);
      drums('hush', s, late, 0.55);
      if (s % 2 === 0) play(kit.shaker, late, { level: s % 4 ? 0.5 : 0.25, to: parts.riq });
    } else if (mode === 'dawn') {
      const line = morning[(bar % 8) * 16 + s];
      if (line) {
        pluck(kit.oud, line.note, at + random() * 0.012, 0.8, parts.oud, line.long * TICK + 0.9);
        if (bar > 3) pluck(kit.qanun, line.note + 12, at + 0.02, 0.5, parts.qanun, line.long * TICK + 0.6);
      }
      if (s % 8 === 0) chord(sunny[(bar % 8) * 2 + s / 8], at, BEAT * 2.1, 0.62);
      if (bar > 1) drums('maqsum', s, late, 0.5);
      if (bar > 1 && offbeat[s] === 'x') play(kit.riq, at, { level: 0.6, to: parts.riq });
    } else if (mode === 'dark') {
      // Just the end of the tune, on its own, taking its time.
      if (s % 4 !== 0 || bar > 16) return;
      if (s === 0 && bar % 4 === 0) chord([40, 52, 59], at, BEAT * 16, 0.5);
      const slow = theme[32 + (bar % 8) * 4 + s / 4];
      if (slow && bar % 16 < 8) blow(slow.note, at, 0.6, BEAT * slow.long * 0.96);
    }
  }
  function drums(groove, s, at, level) {
    const stroke = grooves[groove][s];
    const [sample, strength] = { D: ['dum', 1], d: ['dum', 0.55], T: ['tek', 0.75], t: ['tek', 0.42], k: ['ka', 0.42] }[stroke] || [];
    if (sample) play(kit[sample], at, { level: strength * level * (0.88 + random() * 0.2), rate: 0.98 + random() * 0.04, to: parts.drum });
  }
  function chord(notes, at, long, level) {
    const open = 480 + heat * 1300;
    for (const note of notes) bow(note, at, level, long, parts.pad, open, open * 1.25, 0.24);
  }
  function perform(bar, s, at, late) {
    const into = bar - since,
      round8 = floor(into / 8),
      b = into % 8;
    const p = plan,
      // Eight bars of the riff, eight of the tune, then both.
      singing = p.lead && round8 % 3 !== 0,
      last8 = b === 7 && s >= 8;
    const chords = p.chords || (singing ? under : still);
    if (p.pad && s % 8 === 0) chord(chords[(b * 2 + s / 8) % chords.length], at, BEAT * 2.05, p.pad * (0.7 + heat * 0.5));
    drums(last8 && into > 8 && !p.low ? 'fill' : p.drum, s, late, last8 && into > 8 ? 0.4 + (s - 8) * 0.06 : 0.82 + heat * 0.18);
    if (p.kick?.[s] === 'x') play(kit.kick, at, { level: 0.85, to: parts.kick });
    if (p.boom && s === 0) play(kit.boom, at, { level: 0.8, to: parts.kick });
    if (p.riq) {
      if (offbeat[s] === 'x') play(kit.riq, late, { level: 0.75, to: parts.riq });
      else if (heat > 0.35 && s % 2 === 0) play(kit.shaker, late, { level: 0.7 * heat, to: parts.riq });
    }
    if (p.clap && backbeat[s] === 'x' && round8 % 3 !== 0) play(kit.clap, at, { level: 0.9, to: parts.clap });
    const at2 = (b % 2) * 16 + s;
    const bass = p.bass?.[at2];
    if (bass) sub(followed(bass.note, b, s, singing), at, 0.95, bass.long * TICK * 0.92);
    const deep = p.low?.[at2];
    if (deep) {
      bow(deep.note + 12, at, 0.5, deep.long * TICK * 0.9, parts.low, 1500 + heat * 900, 260);
      sub(deep.note, at, 1, deep.long * TICK * 0.9);
    }
    const oud = p.oud && !(singing && round8 % 3 === 1) && p.oud[p.oud === sparse ? (b % 4) * 16 + s : at2];
    if (oud) pluck(kit.oud, oud.note, late, 0.9, parts.oud, oud.long * TICK + 0.16);
    const qanun = p.qanun?.[at2];
    if (qanun && (!singing || b % 4 > 1)) pluck(kit.qanun, qanun.note, late, 0.8, parts.qanun, qanun.long * TICK + 0.3);
    const bit = p.bit?.[at2];
    if (bit && !(singing && round8 % 3 === 1)) play(kit.bit, late, { level: 0.5 + 0.2 * (s % 4 === 0), rate: 2 ** ((bit.note - 64) / 12), to: parts.bit, long: 0.2 });
    if (singing) sing(p, (p.tune || theme)[b * 16 + s], late);
    if (p.alarm) {
      const ring = p.alarm[at2];
      if (ring && b % 4 < 2) play(kit.bit, at, { level: 0.55, rate: 2 ** ((ring.note - 64) / 12), to: parts.bit, long: 0.13 });
      if (s % 4 === 0) play(kit.wood, at, { level: 0.5, rate: s % 8 ? 1.5 : 1.9, to: parts.clap });
    }
    // Your own heart, when there isn't much light left.
    if (low > 0.5 && s % 8 < 3 && s % 2 === 0) play(kit.thud, at, { level: s % 8 ? 0.3 : 0.5, rate: 0.8, to: parts.kick });
  }
  function sing({ lead }, line, at) {
    if (!line) return;
    const long = line.long * TICK;
    if (lead === 'ney' || lead === 'both') blow(line.note + (lead === 'both' ? 12 : 0), at, 0.85, long);
    if (lead === 'oud' || lead === 'both') pluck(kit.oud, line.note, at, 1, parts.oud, long + 0.2);
    if (lead === 'bit') play(kit.bit, at, { level: 1, rate: 2 ** ((line.note - 64) / 12), to: parts.bit, long: long * 0.9 });
  }
  // While there's a tune, the bass walks along with its chords.
  function followed(note, b, s, singing) {
    if (!singing) return note;
    const root = under[(b * 2 + (s >= 8)) % 16][0] % 12;
    return note === 40 ? 36 + root : note;
  }

  /* ---------------- keeping time ---------------- */
  function start(name, wait = 0.06) {
    mode = name;
    step = since = 0;
    if (ctx) next = ctx.currentTime + wait;
  }
  function keep(game) {
    const now = ctx.currentTime;
    // The tab was busy. Skip what was missed instead of playing it all at once.
    if (next < now - 0.05) {
      const missed = Math.ceil((now - next) / TICK);
      step += missed;
      next += missed * TICK;
    }
    while (next < now + AHEAD) {
      if (step % 16 === 0) arrange(game);
      sixteenth(step, next);
      step++;
      next += TICK;
    }
  }
  // New hour, new boss: it changes on the next bar line, never in the middle.
  function arrange(game) {
    if (mode !== 'night' || !game) return;
    const giant = game.boss?.kind;
    const wanted = giant === 'deadline' ? deadline : giant ? boss : hours[min(8, hour)];
    if (wanted === plan) return;
    plan = wanted;
    since = step / 16;
    play(kit.riq, next, { level: 1, rate: 0.8, to: parts.clap });
    play(kit.boom, next, { level: 0.6, to: parts.kick });
  }
  // How far into the current eight beats the music is.
  const place = () => (step * TICK - (next - ctx.currentTime)) / BEAT;
  function lead(game, dt) {
    if (mode !== 'night' || game.phase !== 'play') return;
    let gap = (place() - (game.time + game.shift) / BEAT) % 8;
    if (gap > 4) gap -= 8;
    if (gap < -4) gap += 8;
    game.shift += gap * BEAT * (Math.abs(gap) > 0.3 ? 1 : min(1, dt * 3));
  }

  /* ---------------- one-off sounds ---------------- */
  const free = (name, wait) => {
    const now = ctx.currentTime;
    if ((last[name] || -9) + wait > now) return false;
    last[name] = now;
    return true;
  };
  const beside = (event, game) => (event?.x === undefined || !game ? seats[2] : seats[max(0, min(4, round(2 + (event.x - game.hero.x) / 3.6)))]);
  const now = (sample, level, rate = 1, to = seats[2], wait = 0) => play(kit[sample], ctx.currentTime + wait, { level, rate: rate * (0.97 + random() * 0.06), to });
  function duck(amount, seconds) {
    band.gain.cancelScheduledValues(ctx.currentTime);
    band.gain.setTargetAtTime(amount, ctx.currentTime, 0.02);
    band.gain.setTargetAtTime(0.9, ctx.currentTime + seconds, 0.3);
  }
  const scaled = (steps) => ladder[max(0, min(ladder.length - 1, steps))];
  const special = {
    pop({ r, elite, boss: big, late }, game, to) {
      if (big) {
        now('boom', 1);
        now('crunch', 0.9, 0.6);
        now('glass', 0.4, 0.7, to, 0.1);
        return;
      }
      if (elite) now('crunch', 0.5, 0.9, to);
      if (free('pop', 0.034)) now('pop', late ? 0.3 : 0.46, min(1.7, 0.42 / r) * (0.9 + random() * 0.25), to);
    },
    hit({ sharp }, game, to) {
      if (sharp ? free('sharp', 0.06) : free('hit', 0.05)) now(sharp ? 'wood' : 'tick', sharp ? 0.3 : 0.17, sharp ? 2.1 : 0.9 + random() * 0.4, to);
    },
    spark() {
      // Every one is a step higher, as long as they keep coming.
      const t = ctx.currentTime;
      climbing = t - climbed < 0.55 ? min(ladder.length - 1, climbing + 0.5) : 0;
      climbed = t;
      if (free('spark', 0.045)) now('glint', 0.13, 2 ** ((scaled(floor(climbing)) - 76) / 12));
    },
    take({ kind }) {
      if (kind === 'oil') {
        now('flame', 0.4, 1.3);
        now('glint', 0.24, 0.75);
      } else if (kind === 'crate') [0, 4, 7, 9].forEach((up, i) => now('glint', 0.24, 2 ** ((scaled(up) - 76) / 12), seats[2], i * 0.07));
      else now('whoosh', 0.5, 0.8);
    },
    hurt({ amount }) {
      now('thud', min(1, 0.5 + amount / 40), 1.1);
      now('glass', 0.22, 1.2);
      duck(0.42, 0.12);
    },
    dash: () => now('whoosh', 0.42, 1.15),
    level() {
      [0, 2, 3, 5].forEach((up, i) => pluck(kit.qanun, ladder[up] + 12, ctx.currentTime + i * 0.055, 0.34, seats[2], 0.7));
    },
    chose({ card }) {
      // Something new sounds different from something better.
      if (card.ship) return;
      now('flame', 0.3, 1.1);
      if (card.fresh) {
        now('match', 0.34, 1.2);
        [0, 4, 7].forEach((up, i) => now('glint', 0.2, 2 ** ((scaled(up) - 76) / 12), seats[1 + i], 0.05 + i * 0.07));
      } else if (card.level) [card.level, card.level + 1].forEach((up, i) => pluck(kit.oud, ladder[up], ctx.currentTime + i * 0.08, 0.4, seats[2], 0.6));
    },
    ship() {
      duck(0.35, 1.6);
      now('boom', 0.9);
      now('match', 0.3, 0.8);
      play(kit.zalghouta, ctx.currentTime + 0.16, { level: 0.17, to: parts.wild });
      play(kit.zalghouta, ctx.currentTime + 0.42, { level: 0.1, rate: 1.12, to: parts.wild });
      [64, 71, 76, 80, 83, 88].forEach((note, i) => {
        pluck(kit.qanun, note, ctx.currentTime + i * 0.075, 0.6, seats[3], 1.4);
        pluck(kit.oud, note - 12, ctx.currentTime + i * 0.075, 0.55, seats[1], 1.4);
      });
      for (let i = 0; i < 9; i++) play(kit.riq, ctx.currentTime + i * TICK * 0.5, { level: 0.12 + i * 0.012, to: seats[3] });
    },
    lamp({ id }) {
      // Six lamps, six notes, and all six together make the chord of the last hour.
      const note = { skills: 64, patio: 67, garden: 69, projects: 71, library: 74, lookout: 76 }[id] || 64;
      now('flame', 0.75);
      play(kit.bell, ctx.currentTime + 0.05, { level: 0.42, rate: pitch(note) / 329.6, to: parts.bell });
      pluck(kit.qanun, note + 12, ctx.currentTime + 0.06, 0.5, seats[2], 1.4);
    },
    awake: () => [64, 67, 69, 71, 74, 76, 79, 83, 88].forEach((note, i) => pluck(kit.qanun, note, ctx.currentTime + 0.4 + i * 0.06, 0.36, seats[1 + (i % 3)], 1.4)),
    noticed: () => now('horn', 0.32, 1.9),
    warning() {
      now('horn', 0.95);
      now('boom', 0.9);
      duck(0.3, 1.5);
    },
    swarm({ kind }) {
      if (kind === 'loop') [0, 1, 2, 3, 4, 5].forEach((i) => now('whoosh', 0.3, 0.8 + i * 0.13, seats[i % 5], i * 0.09));
      else for (let i = 0; i < 14; i++) now('tick', 0.24, 0.7 + random() * 0.7, seats[i % 5], i * 0.04 + random() * 0.02);
    },
    hour({ hour: n }) {
      hour = n;
      if (n) play(kit.bell, ctx.currentTime, { level: 0.5, rate: n >= 9 ? 0.5 : 1, to: parts.bell });
    },
    tick: ({ soft }) => now('wood', soft ? 0.16 : 0.34, soft ? 2.4 : 1.9),
    ring({ voice }, game, to) {
      const at = under[(floor(place() / 2) + 1600) % 16],
        note = plan.chords ? 76 : at[2] + 12;
      pluck(kit.qanun, voice === 'harmony' ? note + 7 : voice === 'melody' ? note + 4 - (plan.chords ? 0 : 1) : note, ctx.currentTime, 0.42, to, 0.8);
      now('riq', 0.05);
    },
    note({ who }, game, to) {
      const at = under[(floor(place() / 2) + 1600) % 16];
      const line = at[(who || 0) % 4] + (who > 3 ? 24 : 12);
      if (who % 3 === 0) pluck(kit.oud, line - 12, ctx.currentTime, 0.4, to, 0.5);
      else if (who % 3 === 1) play(kit.bit, ctx.currentTime, { level: 0.17, rate: 2 ** ((line - 64) / 12), to, long: 0.2 });
      else now(who === 5 ? 'clap' : 'tek', 0.42, 1, to);
    },
    drop() {
      now('boom', 0.8, 1.1);
      now('riq', 0.2, 0.8);
      duck(0.5, 0.1);
    },
    slam({ kind }, game, to) {
      now('thud', kind === 'olive' ? 0.5 : 0.42, kind === 'joker' || kind === 'pet' ? 1.3 : 0.9, to);
      if (kind === 'furniture') now('wood', 0.36, 0.6 + random() * 0.3, to);
      if (kind === 'table') now('card', 0.4, 0.8, to);
    },
    bang({ chess }, game, to) {
      if (!free('bang', 0.07)) return;
      now('boom', chess ? 0.7 : 0.45, chess ? 1.1 : 1.5, to);
      now('crunch', 0.3, 1.2, to);
    },
    hand({ worth }) {
      for (let i = 0; i < 5; i++) now('card', 0.2, 0.9 + i * 0.06, seats[i], i * 0.03);
      if (worth > 0) for (let i = 0; i <= min(8, worth); i++) now('glint', 0.14, 2 ** ((scaled(i + 1) - 76) / 12), seats[2], 0.16 + i * 0.05);
    },
    remember: () => [0, 4].forEach((up, i) => now('glint', 0.26, 2 ** ((scaled(up) - 76) / 12), seats[2], i * 0.12)),
    beam: () => now('horn', 0.12, 3.6),
    pressed({ does }) {
      now('key', 0.8, 0.6);
      if (does === 'bang') now('boom', 1);
      else if (does === 'tea') now('flame', 0.5, 1.2);
      else now('whoosh', 0.5, 0.7);
    },
    ride(event, game, to) {
      // Rrring rrring.
      if (free('ride', 0.5)) [0, 0.05, 0.1, 0.24, 0.29, 0.34].forEach((wait, i) => now('glint', 0.11, i % 2 ? 3.1 : 2.75, to, wait));
      now('whoosh', 0.09, 1.3, to);
    },
    tone({ row, col }, game, to) {
      if (!free('tone', 0.09)) return;
      const t = ctx.currentTime,
        amp = gain(0, to);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(0.055, t + 0.006);
      amp.gain.setValueAtTime(0.055, t + 0.1);
      amp.gain.linearRampToValueAtTime(0, t + 0.13);
      for (const hz of [dial[0][row], dial[1][col]]) {
        const osc = ctx.createOscillator();
        osc.frequency.value = hz;
        osc.connect(amp);
        osc.start(t);
        osc.stop(t + 0.14);
      }
    },
    dream({ mood }, game, to) {
      const notes = { triumph: [76, 80, 83], grind: [64, 65, 64], calm: [71, 76, 79], storm: [77, 76, 72], wonder: [74, 79, 86] }[mood] || [76, 79, 83];
      notes.forEach((note, i) => pluck(kit.qanun, note, ctx.currentTime + i * 0.11, 0.24, to, 1.2));
    },
    argue: (event, game, to) => [0, 1, 2, 3, 4, 5].forEach((i) => now('tek', 0.12, [1.5, 0.8, 1.2, 0.6, 1.7, 0.9][i], to, 0.1 + i * 0.18)),
    verdict(event, game, to) {
      now('wood', 0.8, 0.42, to);
      now('thud', 0.7, 1.2, to);
      now('wood', 0.5, 0.42, to, 0.17);
    },
    replay({ again: more }, game, to) {
      now('whoosh', 0.32, more ? 1.5 : 0.7, to);
      now('boom', more ? 0.26 : 0.38, more ? 1.6 : 1.25, to);
    },
    lived(event, game, to) {
      now('pop', 0.5, 0.5, to);
      [4, 2, 0].forEach((up, i) => now('glint', 0.13, 2 ** ((scaled(up) - 76) / 12), to, i * 0.07));
    },
    friend: (event, game, to) => [2, 4].forEach((up, i) => now('glint', 0.16, 2 ** ((scaled(up) - 76) / 12), to, i * 0.08)),
    answer({ right, streak }, game, to) {
      if (!right) return now('wood', 0.4, 0.5, to);
      for (let i = 0; i < 2; i++) now('glint', 0.2, 2 ** ((scaled(min(9, streak) + i * 2) - 76) / 12), to, i * 0.07);
      now('thud', 0.34, 1.2, to);
    },
    restored: () => [0, 2, 4, 7].forEach((up, i) => now('glint', 0.24, 2 ** ((scaled(up) - 76) / 12), seats[2], i * 0.06)),
    wrapped(event, game, to) {
      for (let i = 0; i < 6; i++) now('pop', 0.3, 0.8 + i * 0.13, seats[i % 5], i * 0.03);
      now('glint', 0.24, 0.84, to, 0.05);
    },
    mood({ mood }) {
      const notes = { joyful: [76, 80, 83], peaceful: [71, 76, 79], restless: [70, 76, 77], melancholic: [64, 67, 71], intense: [64, 65, 71] }[mood];
      notes.forEach((note, i) => pluck(kit.oud, note, ctx.currentTime + i * 0.03, 0.3, seats[1 + i], 1.3));
    },
    flash(event, game, to) {
      now('key', 0.7, 1.35, to);
      now('zap', 0.14, 2.2, to, 0.03);
      now('key', 0.45, 0.85, to, 0.12);
    },
    house({ liked }, game, to) {
      now('wood', 0.6, 0.5, to);
      now('thud', 0.55, 0.85, to);
      if (liked) [2, 5].forEach((up, i) => now('glint', 0.2, 2 ** ((scaled(up) - 76) / 12), to, 0.12 + i * 0.08));
    },
    gift({ gold: lucky }, game, to) {
      if (lucky) [0, 2, 4, 6, 8].forEach((up, i) => now('glint', 0.2, 2 ** ((scaled(up) - 76) / 12), to, i * 0.05));
      else if (free('gift', 0.06)) {
        now('card', 0.36, 1.2, to);
        now('riq', 0.08, 1.4, to);
      }
    },
    frog(event, game, to) {
      now('thud', 0.6, 0.8, to);
      play(kit.croak, ctx.currentTime + 0.12, { level: 0.36, to });
    },
    tongue({ ate }, game, to) {
      if (free('tongue', 0.12)) now('whoosh', 0.16, 2.3, to);
      if (ate && free('gulp', 0.2)) now('pop', 0.42, 0.7, to, 0.09);
      if (free('croak', 5)) play(kit.croak, ctx.currentTime + 0.2, { level: 0.2, rate: 0.92 + random() * 0.2, to });
    },
    class() {
      duck(0.6, 0.5);
      [64, 71, 76, 80].forEach((note, i) => pluck(kit.qanun, note, ctx.currentTime + i * 0.09, 0.38, seats[2], 1.2));
      now('clap', 0.3, 1, seats[1], 0.4);
      now('clap', 0.3, 1.1, seats[3], 0.52);
    },
    heartbeat(event, game, to) {
      now('thud', 0.42, 0.72, to);
      now('thud', 0.3, 0.84, to, 0.17);
    },
    again() {
      now('match', 0.8);
      now('flame', 0.7, 0.8, seats[2], 0.12);
      duck(0.25, 1);
    }
  };
  // Sounds for the pages, by name.
  const pages = {
    clunk: (i = 0) => {
      now('key', 0.8, 0.5 - i * 0.03);
      now('boom', 0.5, 1.4 - i * 0.12);
    },
    strike: () => now('match', 0.62),
    peg: () => now('wood', 0.8, 0.9 + random() * 0.2),
    shuffle: () => [0, 1, 2, 3, 4, 5, 6].forEach((i) => now('card', 0.32, 0.85 + i * 0.05, seats[1 + (i % 3)], i * 0.032)),
    scatter: () => {
      for (let i = 0; i < 26; i++) now('tick', 0.2 * (1 - i / 34), 0.6 + random() * 0.9, seats[i % 5], i * 0.03 + random() * 0.03);
      now('whoosh', 0.3, 0.7);
    },
    fall: () => {
      now('whoosh', 0.6, 0.34);
      now('boom', 0.4, 0.8);
    }
  };

  /* ---------------- what the game calls ---------------- */
  const working = () => ctx && kit && loud && !quiet;
  function level() {
    if (!ctx) return;
    const on = loud && !quiet;
    clearTimeout(level.off);
    if (on) ctx.resume?.()?.catch?.(() => {});
    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setTargetAtTime(on ? 0.85 : 0, ctx.currentTime, on ? 0.12 : 0.04);
    if (!on) level.off = setTimeout(() => ctx.suspend?.()?.catch?.(() => {}), 260);
  }
  const self = {
    get loud() {
      return loud;
    },
    set loud(on) {
      loud = on && !!Audio;
      level();
    },
    // Has to be called from a click, or phones won't let it make a sound.
    wake() {
      if (ctx || !Audio) return;
      try {
        wire();
        cooking = instruments(ctx);
      } catch {
        ctx = null;
        loud = false;
      }
    },
    // Building the instruments takes a moment, so it's spread over some frames.
    ready(budget = 8) {
      if (kit) return true;
      if (!cooking) return false;
      const began = performance.now();
      do {
        const { done, value } = cooking.next();
        if (done) {
          kit = value;
          rooms.buffer = kit.room;
          cooking = null;
          if (mode) restart();
          return true;
        }
      } while (performance.now() - began < budget);
      return false;
    },
    title() {
      begin('title');
    },
    wall() {
      begin('wall');
    },
    begin() {
      hour = 0;
      plan = hours[0];
      heat = low = 0;
      begin('night', 0.02);
    },
    end(won) {
      begin(won ? 'dawn' : won === false ? 'dark' : '', won ? 0.9 : 1.7);
      if (!working()) return;
      if (won) {
        now('boom', 0.9);
        play(kit.rooster, ctx.currentTime + 1.9, { level: 0.36, to: parts.wild });
        play(kit.rooster, ctx.currentTime + 6.6, { level: 0.16, rate: 0.93, to: parts.wild });
        birds = 1.2;
      } else if (won === false) {
        now('out', 0.7);
        now('thud', 0.8, 0.7);
      }
    },
    event(event, game) {
      if (event.type === 'hour') hour = event.hour;
      if (!working()) return;
      const to = beside(event, game),
        simple = small[event.type];
      if (special[event.type]) special[event.type](event, game, to);
      else if (simple && free(event.type, simple[3])) now(simple[0], simple[1], simple[2], to);
    },
    play(name, more) {
      if (working()) pages[name]?.(more);
    },
    frame(game, dt) {
      if (!ctx) return;
      if (!kit) {
        this.ready();
        return;
      }
      if (!working() || ctx.state === 'suspended') return;
      const { phase, hero, bugs: crowd } = game || {};
      let open = 18000;
      if (mode === 'night' && game) {
        let close = 0;
        for (const bug of crowd) if ((bug.x - hero.x) ** 2 + (bug.z - hero.z) ** 2 < 30) close++;
        heat += (min(1, close / 26) - heat) * min(1, dt * 0.8);
        low = hero.hp < hero.max * 0.28 ? 1 : 0;
        if (phase === 'choose') open = 520;
        else if (low) open = 5200;
        lead(game, dt);
      }
      veil.frequency.setTargetAtTime(open, ctx.currentTime, phase === 'choose' ? 0.05 : 0.14);
      if (mode === 'title' || mode === 'wall' || (mode === 'night' && hour < 2 && !game?.boss)) crickets();
      if (mode === 'dawn' && (birds -= dt) < 0) {
        birds = 0.16 + random() * 0.7;
        chirp();
      }
      if (mode) keep(game);
    },
    // Paused, or looking at another tab.
    hush(on) {
      quiet = on;
      level();
    },
    stop() {
      mode = '';
      loud = false;
      level();
    }
  };
  function begin(name, wait) {
    if (mode === name && name !== 'night') return;
    start(name, wait);
  }
  function restart() {
    next = ctx.currentTime + 0.05;
    step -= step % 16;
    // Turned on in the middle of a night: pick up at the right hour.
    since = step / 16;
  }
  let cricket = 0;
  function crickets() {
    const t = ctx.currentTime;
    if (t < cricket) return;
    cricket = t + 0.55 + random() * 2.4;
    const to = seats[floor(random() * 5)],
      rate = 5.4 + random() * 1.3;
    for (let i = 0; i < 4; i++) play(kit.glint, t + 0.02 + i * 0.05, { level: 0.011, rate, to, long: 0.04, fade: 0.03 });
  }
  function chirp() {
    const t = ctx.currentTime + 0.02,
      to = seats[floor(random() * 5)],
      high = 2600 + random() * 1900,
      many = 1 + floor(random() * 4);
    for (let i = 0; i < many; i++) {
      const osc = ctx.createOscillator(),
        amp = ctx.createGain(),
        at = t + i * (0.09 + random() * 0.04);
      osc.frequency.setValueAtTime(high * (0.85 + random() * 0.3), at);
      osc.frequency.exponentialRampToValueAtTime(high * (0.8 + random() * 0.6), at + 0.07);
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(0.022 + random() * 0.018, at + 0.012);
      amp.gain.linearRampToValueAtTime(0, at + 0.08);
      osc.connect(amp);
      amp.connect(to);
      osc.start(at);
      osc.stop(at + 0.09);
    }
  }
  return self;
}
