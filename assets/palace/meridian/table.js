// Where everything lies, in a window of any size. Only numbers here: the board
// reads them, and the tests check that nothing ever lies on top of anything else.
//
// The line runs down the middle of a wide window, with Day on the left. In an
// upright one it runs across, with Day below. Every lane crosses it, and has three
// seats on each side: 0 at the edge of the table, 2 at the line.
//
// The lesson says more than a match does, so `talk` makes room for it.
import { clamp } from './ui.js';

const box = (x, y, w, h) => ({ x: Math.round(x), y: Math.round(y), w: Math.floor(w), h: Math.floor(h) });

export function arrange(W, H, talk = false) {
  const T = W / H > 1.1 ? across(W, H, talk) : upright(W, H, talk);
  return { W, H, ...T };
}

function across(W, H, talk) {
  const u = clamp(Math.min(W / 1440, H / 900), 0.34, 2),
    sky = Math.max(38, 118 * u),
    held = Math.max(62, 172 * u),
    gap = Math.max(4, 9 * u),
    edge = Math.max(6, 18 * u),
    middle = Math.max(46, 128 * u),
    top = sky + Math.max(4, 12 * u),
    th = Math.floor((H - top - held - Math.max(6, 10 * u) - 2 * gap) / 3),
    tw = Math.floor(Math.min((W - 2 * edge - middle - 6 * gap) / 6, th * 1.5)),
    left = (W - middle) / 2 - 3 * (tw + gap),
    places = [];
  for (const p of [0, 1])
    for (let c = 0; c < 3; c++)
      for (let s = 0; s < 3; s++) {
        const x = left + s * (tw + gap);
        places.push(box(p ? W - x - tw : x, top + c * (th + gap), tw, th));
      }
  const row = (c) => top + c * (th + gap) + th / 2,
    dial = clamp(118 * u, 44, Math.min(middle, th)),
    pile = Math.min(th, Math.max(48, 126 * u)),
    centred = (c, w, h) => box((W - w) / 2, row(c) - h / 2, w, h),
    d = Math.max(28, 62 * u),
    arc = Math.max(0, sky - d - 10 * u),
    station = (at, i) => box(W * at - d / 2, 5 * u + arc * [0, 0.38, 1][i], d, d),
    small = u < 0.55,
    button = small ? 38 : clamp(42 * u, 38, 52),
    foot = H - held - Math.max(3, 5 * u),
    voice = small ? (talk ? 236 : 140) : Math.max(190, (talk ? 316 : 248) * u),
    purse = small ? 178 : Math.max(190, (talk ? 316 : 248) * u),
    side = tw / th > 1.25 || (th < 112 && tw > th),
    lines = side ? tw >= 165 && th >= 84 : th >= 128,
    card = { w: Math.max(56, 138 * u), h: held };
  return {
    wide: true,
    u,
    small,
    sky,
    line: W / 2,
    places,
    stations: [...[0.4, 0.28, 0.16].map(station), ...[0.6, 0.72, 0.84].map(station)],
    deck: centred(0, pile * 0.73, pile),
    dial: centred(1, dial, dial),
    bin: centred(2, pile * 0.73, pile),
    corner: box(Math.max(5, 14 * u), Math.max(2, 12 * u), small ? button : button * 2 + 6, Math.min(button, sky - 2)),
    rival: box(W * 0.84 + d / 2 + 6, Math.max(2, 8 * u), W * 0.16 - d / 2 - 6 - Math.max(5, 16 * u), sky - Math.max(4, 14 * u)),
    voice: box(edge, foot, voice, held),
    hand: { ...box(edge + voice + 8, foot, W - 2 * edge - voice - purse - 16, held), card, gap: 8 * u },
    purse: box(W - edge - purse, foot, purse, held),
    tile: { side, lines, em: clamp(side && lines ? Math.min(th / 12.6, tw / 19.5) : 12.5 * u, 11.2, 21) },
    em: clamp(14 * u, 11.4, 26)
  };
}

function upright(W, H, talk) {
  const s = clamp(Math.min(W / 390, H / 760), 0.8, 1.8),
    short = H < 560,
    edge = clamp(6 * s, 5, 14),
    gap = short ? 3 : 5 * s,
    bar = clamp(44 * s, 36, 64),
    say = talk ? (short ? 43 : clamp(64 * s, 50, 92)) : clamp(31 * s, 24, 46),
    purse = clamp(46 * s, 40, 66),
    held = short ? (talk ? 48 : 56) : clamp(112 * s, 78, 200),
    band = short ? (talk ? 50 : 58) : clamp(92 * s, 74, 156),
    th = Math.floor((H - bar - say - purse - held - band - 5 * gap - 6) / 6),
    tw = Math.floor((W - 2 * edge - 2 * gap) / 3),
    shore = bar + 3 * th + 2.5 * gap,
    places = [];
  for (const p of [0, 1])
    for (let c = 0; c < 3; c++)
      for (let i = 0; i < 3; i++) {
        const y = p ? bar + i * (th + gap) : shore + band + gap / 2 + (2 - i) * (th + gap);
        places.push(box(edge + c * (tw + gap), y, tw, th));
      }
  const line = shore + band / 2,
    d = Math.min(38 * s, band / 2 - 4),
    dial = Math.min(88 * s, band - 6),
    pile = Math.min(72 * s, band - 8),
    thrown = pile * 0.74,
    parts = pile * 0.73 + thrown * 0.73 + 3 * d + 8 * s + Math.max(dial, 46),
    air = Math.min(26 * s, (W - 2 * edge - parts) / 3),
    x0 = (W - parts - 3 * air) / 2,
    x1 = x0 + pile * 0.73 + air,
    x2 = x1 + thrown * 0.73 + air,
    station = (p, i) => box(x2 + (2 - i) * (d + 4 * s), p ? line - d - 2 : line + 2, d, d),
    foot = H - purse - held,
    button = clamp(40 * s, 36, 56);
  return {
    wide: false,
    u: s,
    small: W < 520,
    sky: 0,
    line,
    places,
    stations: [0, 1, 2].map((i) => station(0, i)).concat([0, 1, 2].map((i) => station(1, i))),
    deck: box(x0, line - pile / 2, pile * 0.73, pile),
    bin: box(x1, line - thrown / 2, thrown * 0.73, thrown),
    dial: box(x2 + 3 * d + 8 * s + air, line - dial / 2, Math.max(dial, 46), dial),
    corner: box(edge, (bar - Math.min(button, bar - 2)) / 2, button * 2 + 4, Math.min(button, bar - 2)),
    rival: box(edge + button * 2 + 12, 2, W - 2 * edge - button * 2 - 12, bar - 5),
    voice: box(edge, foot - say, W - 2 * edge, say),
    hand: { ...box(edge, foot, W - 2 * edge, held), card: { w: held * 0.77, h: held - 3 }, gap: 6 * s },
    purse: box(edge, H - purse, W - 2 * edge, purse),
    tile: { side: true, lines: tw >= 165 && th >= 84, em: tw >= 165 ? clamp(th / 7.4, 11, 16) : clamp(tw / 11, 9.4, 12) },
    em: clamp(14 * s, 13, 21)
  };
}

// EcoMute walks towards the line, and whoever was in front of it is then behind.
export const seat = (rides, spot) => (spot === 2 ? rides : spot + (spot >= rides ? 1 : 0));

// The cards in your hand, side by side while there's room, and then closer together.
export function fan(hand, n) {
  const { w, h } = hand.card,
    step = n > 1 ? Math.min(w + hand.gap, (hand.w - w) / (n - 1)) : 0,
    x0 = hand.x + (hand.w - w - step * (n - 1)) / 2;
  return Array.from({ length: n }, (_, i) => ({ x: x0 + i * step, y: hand.y + hand.h - h, w, h }));
}
export function pointed(hand, n, x) {
  const cards = fan(hand, n);
  return clamp(Math.floor((x - cards[0].x) / (n > 1 ? cards[1].x - cards[0].x : 1)), 0, n - 1);
}

// Where a card opens for reading: next to the one it's about and above your hand,
// over the one in your hand, in the middle, or on the other half of the table while
// you choose a place for it. On a phone held upright it comes up from below instead.
// Where another card is open already, at `taken`, it opens on its other side.
export function open({ W, H, u, em, wide, hand, dial }, at, r, p, taken) {
  if (!wide) return null;
  const w = 18.72 * em,
    h = 26.2 * em,
    low = H - h - 8 * u,
    most = W - w - 6,
    card = (x, y) => ({ x, y, w, h });
  if (at === 'middle') return card((W - w) / 2, (H - h) / 2);
  if (at === 'over') return card(clamp(r.x + r.w / 2 - w / 2, 6, most), low);
  if (at === 'aside') {
    const gap = dial.w / 2 + 14 * u;
    return card(clamp(p ? W / 2 - gap - w : W / 2 + gap, 6, most), low);
  }
  const above = hand.y - h + 2,
    y = clamp(r.y + r.h / 2 - h / 2, 4, above > 4 ? above : H - h - 4),
    sides = [r.x + r.w + 12, r.x - 12 - w].filter((x) => x >= 4 && x <= most).map((x) => card(x, y)),
    clear = (a) => a.x + a.w <= taken.x || a.x >= taken.x + taken.w || a.y + a.h <= taken.y || a.y >= taken.y + taken.h;
  return (taken && sides.find(clear)) || sides[0] || card(r.x - 12 - w, y);
}

// A card with more to say than it has room for. It gets taller, with `up` of that above
// itself and the rest below once there's no more window there, and wider to the right, to
// the left (`dir` is -1), or to both sides.
export function roomier(r, { tall = 0, wide = 0 }, W, H, { up = 1, dir = 0 } = {}) {
  const h = Math.min(r.h + tall, H - 8),
    w = Math.min(r.w + wide, dir > 0 ? W - 4 - r.x : dir < 0 ? r.x + r.w - 4 : W - 8);
  return { x: clamp(r.x - (w - r.w) * (dir > 0 ? 0 : dir < 0 ? 1 : 0.5), 4, W - 4 - w), y: clamp(r.y - (h - r.h) * up, 4, H - 4 - h), w, h };
}

// A small card on one of the pages, lifted off it to read. It opens next to itself, or in
// the middle where there's no room for that.
export function lift(W, H, r) {
  const em = Math.min(15, (W - 16) / 18.72, (H - 16) / 26.2),
    w = 18.72 * em,
    h = 26.2 * em,
    x = [r.x + r.w + 12, r.x - 12 - w].find((x) => x >= 8 && x + w <= W - 8) ?? (W - w) / 2;
  return { x, y: clamp(r.y + r.h / 2 - h / 2, 8, H - 8 - h), w, h, em };
}

// The name on the title stands on both sides of the clock tower, or above it where
// there's enough sky, with the sun and the moon next to it or over it. The numbers
// are measured in the two pictures of the town: their size, how far down they're
// shown, where the dome begins, how far the tower reaches to each side, how large
// one step in the town is, and where the tower stands.
export function sign(W, H) {
  const upright = W / H <= 0.95,
    [w, h, lift, post, step, foot] = upright ? [1080, 1920, 0.6, 68, 117.4, 1408.6] : [2400, 1500, 0.34, 58, 100, 1155.3],
    scale = Math.max(W / w, H / h),
    above = (h * scale - H) * lift,
    dome = h * scale * 0.215 - above,
    town = { step: step * scale, foot: foot * scale - above },
    size = (gap) => Math.min(H * 0.12, (W / 2 - gap - Math.max(14, W * 0.02)) / 3.01),
    round = Math.min(H, W) * 0.13;
  let gap = Math.max(7, 3 * scale + 5),
    tall = size(gap),
    at = dome - 10 - tall;
  if (at < round + 26) {
    gap = post * scale + Math.max(5, W * 0.006);
    tall = size(gap);
    at = H * 0.165;
    const free = W / 2 - gap - 2.91 * tall;
    if (free >= round + 40) return { tall, at, gap, town, orb: { x: Math.min(W * 0.09, (free - round) / 2), y: Math.max(62, H * 0.15), w: round } };
  }
  const orb = Math.min(round, at - 24);
  return { tall, at, gap, town, orb: { x: Math.max(62, W * 0.21), y: at - 14 - orb, w: orb } };
}

// The projects you choose from: whole cards in as many rows as makes them largest.
// Where those would be too small to read, they lie on their side, in as many columns
// as there's room for.
export function offer(W, H, n) {
  let best = null;
  for (const rows of [1, 2, 3]) {
    const cols = Math.ceil(n / rows),
      em = Math.min((W - (cols - 1) * 16) / cols / 18.72, (H - (rows - 1) * 16 - 14) / rows / 24, clamp(H / 48, 17, 22));
    if (!best || em > best.em * 1.06) best = { cols, em };
  }
  if (W >= 560 && best.em >= 10.4) return best;
  const cols = clamp(Math.floor((W + 10) / 262), 1, 3),
    rows = Math.ceil(n / cols),
    wide = (W - (cols - 1) * 10) / cols,
    tall = (H - (rows - 1) * 10) / rows;
  return { list: true, cols, em: cols > 1 ? clamp(Math.min(tall / 12.6, wide / 24), 12, 15) : 13.5 };
}
