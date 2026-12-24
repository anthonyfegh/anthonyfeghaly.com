// The instruments. Nothing here is a recording: every string, drum and rooster
// is worked out sample by sample the first time somebody turns the sound on.
const { sin, exp, min, floor, random, tanh, PI, abs } = Math;
const tau = PI * 2;
export const pitch = (note) => 440 * 2 ** ((note - 69) / 12);

export function* instruments(ctx) {
  const rate = ctx.sampleRate;
  // Fill a buffer from a function of time and bring it up to full scale. Some
  // are pushed a little, so that the body isn't lost behind the attack.
  function cook(seconds, sound, push = 0, rate = ctx.sampleRate) {
    const buffer = ctx.createBuffer(1, floor(seconds * rate), rate),
      data = buffer.getChannelData(0);
    let top = 0;
    for (let i = 0; i < data.length; i++) {
      const v = (data[i] = sound(i / rate, i));
      if (abs(v) > top) top = abs(v);
    }
    const gain = top ? 1 / top : 1,
      tail = min(data.length, floor(rate * 0.012));
    for (let i = 0; i < data.length; i++) {
      const v = data[i] * gain;
      data[i] = (push ? tanh(v * push) / tanh(push) : v) * min(1, (data.length - i) / tail);
    }
    return buffer;
  }
  const hiss = () => random() * 2 - 1;
  // A resonance to push noise through.
  function band(hz, q = 1) {
    let low = 0,
      mid = 0;
    return (x, f = hz) => {
      const k = 2 * sin((PI * min(f, rate / 6.5)) / rate);
      low += k * mid;
      mid += k * (x - low - mid / q);
      return mid;
    };
  }
  function dull(amount) {
    let y = 0;
    return (x) => (y += (x - y) * amount);
  }
  // A phase that follows a changing pitch.
  function turning() {
    let phase = 0;
    return (hz) => (phase += (tau * hz) / rate);
  }
  // Straight lines between points in time.
  const path = (...points) => (t) => {
    for (let i = 1; i < points.length; i++)
      if (t < points[i][0]) {
        const [a, x] = points[i - 1],
          [b, y] = points[i];
        return x + ((y - x) * (t - a)) / (b - a);
      }
    return points.at(-1)[1];
  };

  /* ---------------- strings ---------------- */
  // A burst of noise going round a loop as long as one wave. The two strings of
  // a course are never quite in tune with each other, which is the whole charm.
  function string(note, seconds, { ring, bright, course }) {
    const n = floor(seconds * rate),
      out = new Float32Array(n);
    for (const [cents, loud] of course) {
      const period = rate / (pitch(note) * 2 ** (cents / 1200)),
        size = floor(period),
        part = period - size,
        keep = 10 ** (-3 / (pitch(note) * ring));
      const line = new Float32Array(n),
        soft = dull(bright),
        pick = dull(0.55);
      const burst = Float32Array.from({ length: size }, () => pick(hiss()));
      const at = floor(size * 0.17);
      for (let i = 0; i < n; i++) {
        let x = i < size ? burst[i] - 0.8 * burst[(i + size - at) % size] : 0;
        if (i > size) x += keep * soft(line[i - size] * (1 - part) + line[i - size - 1] * part);
        line[i] = x;
        out[i] += x * loud;
      }
    }
    return cook(seconds, (t, i) => out[i], 2.4);
  }
  const oud = {},
    qanun = {};
  for (const note of [40, 47, 54, 61, 68]) {
    oud[note] = string(note, note < 50 ? 2 : 1.5, { ring: note < 50 ? 1.9 : 1.25, bright: 0.62, course: [[-3, 1], [4, 0.75]] });
    yield;
  }
  for (const note of [64, 73, 82]) qanun[note] = string(note, 1.5, { ring: 1.6, bright: 0.93, course: [[-4, 0.8], [0, 1], [5, 0.7]] });
  yield;

  /* ---------------- breath ---------------- */
  const turn = turning(),
    breath = band(pitch(71), 9),
    air = band(2600, 0.7);
  const ney = cook(2.6, (t) => {
    const sway = 1 + 0.0062 * sin(tau * 5.1 * t) * min(1, t / 0.55),
      p = turn(pitch(71) * sway * (1 - 0.02 * exp(-t * 26))),
      n = hiss();
    return sin(p) + 0.36 * sin(2 * p + 0.4) + 0.15 * sin(3 * p) + 0.05 * sin(4 * p) + breath(n) * 0.5 + air(n) * (0.05 + 0.4 * exp(-t * 34));
  });
  yield;

  /* ---------------- drums ---------------- */
  const skin = turning(),
    slap = dull(0.3);
  const dum = cook(0.5, (t) => sin(skin(76 + 62 * exp(-t * 34))) * exp(-t * 9.5) + slap(hiss()) * 0.7 * exp(-t * 130));
  const edge = band(2900, 1.6),
    rim = band(980, 7);
  const tek = cook(0.16, (t) => {
    const n = hiss();
    return edge(n) * exp(-t * 58) * 1.2 + rim(n) * exp(-t * 34) * 0.7 + 0.4 * sin(tau * 1180 * t) * exp(-t * 60);
  });
  const low = band(1900, 1.8),
    low2 = band(720, 6);
  const ka = cook(0.13, (t) => {
    const n = hiss();
    return low(n) * exp(-t * 70) + low2(n) * exp(-t * 44) * 0.7;
  });
  const beat = turning();
  const kick = cook(0.42, (t) => sin(beat(47 + 128 * exp(-t * 46))) * exp(-t * 10) + hiss() * 0.25 * exp(-t * 340));
  const hall = turning(),
    hide = dull(0.05);
  const boom = cook(1.3, (t) => sin(hall(41 + 46 * exp(-t * 16))) * exp(-t * 3.6) + hide(hiss()) * 2.6 * exp(-t * 13));
  const jingles = [5130, 6720, 8290, 9410, 10870].map((hz) => [hz * (1 + random() * 0.01), random() * 6]);
  const riq = cook(0.4, (t) => jingles.reduce((sum, [hz, off], i) => sum + sin(tau * hz * t + off) * exp(-t * (13 + i * 4)), 0) + hiss() * 0.5 * exp(-t * 60));
  const grains = band(6400, 0.9);
  const shaker = cook(0.09, (t) => grains(hiss()) * min(1, t * 90) * exp(-t * 48));
  const palms = band(1500, 1.1);
  const clap = cook(0.28, (t) => palms(hiss()) * (exp(-t * 24) * 0.7 + [0, 0.011, 0.023].reduce((sum, at) => sum + (t >= at ? exp(-(t - at) * 210) : 0), 0)));
  yield;

  /* ---------------- bells and other bright things ---------------- */
  const partials = [[0.5, 0.5, 0.6], [1, 1, 1], [1.183, 0.7, 1.4], [1.506, 0.45, 1.9], [2, 0.85, 1.7], [2.514, 0.28, 3], [2.662, 0.25, 3.4], [3.011, 0.3, 3.6], [4.166, 0.2, 5], [5.43, 0.12, 7]];
  const bell = cook(4.2, (t) => partials.reduce((sum, [k, loud, fade]) => sum + loud * sin(tau * 164.8 * k * t) * exp(-t * fade), 0) + hiss() * 0.25 * exp(-t * 90), 0, 11025);
  yield;
  const glint = cook(0.5, (t) => (sin(tau * 659.3 * t) + 0.32 * sin(tau * 1318.5 * t) * exp(-t * 9) + 0.16 * sin(tau * 3480 * t) * exp(-t * 34)) * exp(-t * 10) * min(1, t * 700));
  const shards = Array.from({ length: 11 }, () => [2100 + random() * 5200, random() * 0.06, 14 + random() * 26]);
  const glass = cook(0.5, (t) => shards.reduce((sum, [hz, at, fade]) => sum + (t > at ? sin(tau * hz * t) * exp(-(t - at) * fade) : 0), 0) + hiss() * 1.4 * exp(-t * 70));
  const bit = cook(0.3, (t) => (sin(tau * 329.63 * t) >= 0.25 ? 1 : -0.7) * exp(-t * 13));
  yield;

  /* ---------------- things that happen ---------------- */
  const click = band(5200, 0.8);
  const tick = cook(0.035, (t) => click(hiss()) * exp(-t * 190) + 0.5 * sin(tau * 3100 * t) * exp(-t * 260));
  const shell = turning(),
    crisp = band(2300, 0.8);
  const pop = cook(0.13, (t) => sin(shell(118 + 420 * exp(-t * 46))) * exp(-t * 30) + crisp(hiss()) * exp(-t * 62) * 0.8);
  const rough = band(1100, 0.7);
  let grit = 0;
  const crunch = cook(0.42, (t) => {
    if (random() < 0.012) grit = 1;
    grit *= 0.994;
    return rough(hiss()) * (0.25 + grit) * exp(-t * 9) + 0.8 * sin(tau * 74 * t) * exp(-t * 16);
  });
  const fall = turning(),
    dust = dull(0.12);
  const thud = cook(0.34, (t) => sin(fall(48 + 74 * exp(-t * 26))) * exp(-t * 13) + dust(hiss()) * 1.6 * exp(-t * 30));
  const wind = band(900, 1.4);
  const whoosh = cook(0.46, (t) => wind(hiss(), 420 + 2500 * sin((PI * t) / 0.46) ** 2) * sin((PI * t) / 0.46) ** 1.5);
  const spit = band(3300, 0.9);
  const zap = cook(0.2, (t) => (spit(hiss()) * 0.8 + (((t * 121) % 1) - 0.5) * 0.9) * (sin(tau * 60 * t) > -0.2 ? 1 : 0.25) * exp(-t * 15));
  const wood = cook(0.12, (t) => (sin(tau * 418 * t) + 0.6 * sin(tau * 1090 * t) * exp(-t * 40)) * exp(-t * 42) + hiss() * 0.3 * exp(-t * 300));
  const paper = band(3600, 0.8);
  const card = cook(0.06, (t) => paper(hiss()) * min(1, t * 300) * exp(-t * 62));
  const lever = band(2700, 2.4);
  const key = cook(0.09, (t) => lever(hiss()) * (exp(-t * 170) + (t > 0.045 ? 0.5 * exp(-(t - 0.045) * 190) : 0)) + 0.5 * sin(tau * 210 * t) * exp(-t * 80));
  yield;
  // A match: the scratch along the strip, then the flare.
  const strip = band(4300, 0.8),
    flare = dull(0.2);
  let spark = 0;
  const match = cook(0.95, (t) => {
    if (random() < 0.0016 && t > 0.1) spark = 0.9;
    spark *= 0.982;
    const n = hiss();
    return strip(n) * (t < 0.13 ? 0.55 + 0.45 * sin(tau * 47 * t) : exp(-(t - 0.13) * 26)) + flare(n) * (t > 0.1 ? min(1, (t - 0.1) * 24) * exp(-(t - 0.1) * 5.2) * 2.5 : 0) + spark * n * exp(-t * 3) * 0.6;
  });
  const lungs = dull(0.06);
  const flame = cook(0.8, (t) => lungs(hiss()) * 4 * min(1, t * 16) * exp(-t * 6) + 0.5 * sin(tau * (70 + 26 * t) * t) * exp(-t * 7));
  const snuff = band(5200, 0.7);
  const out = cook(1.1, (t) => snuff(hiss(), 5600 - 4200 * min(1, t * 1.3)) * min(1, t * 60) * exp(-t * 4.4));
  yield;
  // Somebody big: two low horns that don't agree.
  const growl = dull(0.045),
    growl2 = dull(0.09);
  const horn = cook(2, (t) => {
    const f = 41.2 * (1 - 0.05 * exp(-t * 6)),
      saw = (hz) => ((hz * t) % 1) * 2 - 1;
    return growl2(growl(saw(f) + saw(f * 1.0595) * 0.8 + saw(f * 2.006) * 0.6 + saw(f * 2.99) * 0.35) * (1 + 0.35 * sin(tau * 9 * t))) * min(1, t * 9) * exp(-t * 1.5);
  });
  yield;

  /* ---------------- the village wakes up ---------------- */
  // Two throat resonances around a buzzing string, for anything with a voice.
  function throat(first, second) {
    const a = band(first, 6),
      b = band(second, 7);
    let phase = 0;
    return (hz, one = first, two = second) => {
      phase = (phase + hz / rate) % 1;
      const buzz = 2 * phase - 1 + (phase < 0.18 ? 1 : 0);
      return a(buzz, one) + b(buzz, two) * 0.8 + buzz * 0.05;
    };
  }
  const beak = throat(1150, 2700),
    tune = path([0, 430], [0.1, 560], [0.17, 520], [0.24, 590], [0.4, 610], [0.47, 640], [0.72, 880], [1.1, 850], [1.6, 480]),
    lungful = path([0, 0], [0.03, 1], [0.16, 0.8], [0.2, 0.05], [0.24, 0.9], [0.4, 0.9], [0.44, 0.1], [0.5, 1], [1.1, 1], [1.62, 0]);
  const rooster = cook(1.65, (t) => beak(tune(t) * (1 + 0.012 * sin(tau * 23 * t)), 900 + tune(t) * 0.5) * lungful(t));
  yield;
  // A zalghouta, which is what happens in a Lebanese kitchen when something ships.
  const tongue = throat(1000, 2900),
    lift = path([0, 0], [0.05, 0.8], [1.15, 1], [1.42, 0]);
  const zalghouta = cook(1.45, (t) => {
    const up = sin(tau * (10.5 + 2.2 * t) * t) > 0;
    return tongue((up ? 905 : 770) * (1 + 0.09 * t), up ? 1250 : 900, up ? 3000 : 2500) * (up ? 1 : 0.62) * lift(t);
  });
  yield;
  // A marooned frog. Two croaks, the second one more sure of itself.
  const belly = throat(520, 1500),
    puffed = path([0, 0], [0.02, 0.7], [0.13, 0.5], [0.17, 0], [0.22, 0], [0.25, 1], [0.44, 0.7], [0.52, 0]);
  const croak = cook(0.54, (t) => belly(t < 0.2 ? 96 + 60 * t : 88 + 90 * (t - 0.2), 430 + 900 * (t % 0.22), 1500) * (sin(tau * 34 * t) > -0.35 ? 1 : 0.12) * puffed(t), 1.6);
  yield;
  // A stone yard with a house on one side.
  const room = ctx.createBuffer(2, floor(rate * 1.5), rate);
  for (const side of [0, 1]) {
    const data = room.getChannelData(side),
      far = dull(0.42);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      data[i] = far(hiss()) * exp(-t * 4.6) * (t < 0.012 ? 0 : 1) * (i % 2 ? 1 : 0.98);
    }
    yield;
  }
  return { oud, qanun, ney, dum, tek, ka, kick, boom, riq, shaker, clap, bell, glint, glass, bit, tick, pop, crunch, thud, whoosh, zap, wood, card, key, match, flame, out, horn, rooster, zalghouta, croak, room };
}
