// The picture that a phone's camera reads as an address. It only does what that takes: up to
// 106 letters, and it can still be read with about a seventh of it covered.
//
// `qr(text)` gives back rows of 1 for dark and 0 for light, without the light border
// that has to be left around it.

// In sizes 1 to 6: how many blocks, how much goes in each, and how much there is to repair it with.
const sizes = [[1, 16, 10], [1, 28, 16], [1, 44, 26], [2, 32, 18], [2, 43, 24], [4, 27, 16]];

// Sums with bytes in which nothing ever carries over.
const powers = [],
  logs = [];
for (let i = 0, x = 1; i < 255; i++, x = (x << 1) ^ (x & 128 ? 0x11d : 0)) {
  powers[i] = x;
  logs[x] = i;
}
const times = (a, b) => (a && b ? powers[(logs[a] + logs[b]) % 255] : 0);
function repair(block, n) {
  let key = [1];
  for (let i = 0; i < n; i++) key = [...key, 0].map((x, j) => x ^ times(key[j - 1], powers[i]));
  const left = [...block, ...Array(n).fill(0)];
  for (let i = 0; i < block.length; i++) {
    const lead = left[i];
    if (lead) key.forEach((x, j) => (left[i + j] ^= times(x, lead)));
  }
  return left.slice(block.length);
}

const masks = [
  (x, y) => (x + y) % 2,
  (x, y) => y % 2,
  (x) => x % 3,
  (x, y) => (x + y) % 3,
  (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2,
  (x, y) => ((x * y) % 2) + ((x * y) % 3),
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2
];

// How hard it is on a camera: long stripes, large spots, and things that look like a corner.
function trouble(rows) {
  const n = rows.length,
    lines = [...rows, ...rows.map((_, x) => rows.map((row) => row[x]))].map((line) => line.join(''));
  let sum = 0;
  for (const line of lines) {
    for (const [run] of line.matchAll(/0{5,}|1{5,}/g)) sum += run.length - 2;
    for (const like of ['10111010000', '00001011101']) for (let at = line.indexOf(like); at >= 0; at = line.indexOf(like, at + 1)) sum += 40;
  }
  for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) if (rows[y][x] === rows[y][x - 1] && rows[y][x] === rows[y - 1][x] && rows[y][x] === rows[y - 1][x - 1]) sum += 3;
  const dark = rows.flat().reduce((a, b) => a + b, 0) / n ** 2;
  return sum + 10 * Math.floor(Math.abs(dark - 0.5) * 20);
}

export function qr(text) {
  const bytes = [...new TextEncoder().encode(text)],
    size = sizes.findIndex(([blocks, room]) => bytes.length + 2 <= blocks * room);
  if (size < 0) throw new Error(`Too long for a code: ${text}`);
  const [blocks, room, spare] = sizes[size],
    n = 21 + 4 * size;

  // What it says: that these are bytes, how many, the bytes, and then filling.
  const bits = ['0100', ...[bytes.length, ...bytes].map((b) => b.toString(2).padStart(8, '0')), '0000'].join(''),
    words = bits.match(/.{8}/g).map((b) => parseInt(b, 2));
  for (let i = 0; words.length < blocks * room; i++) words.push(i % 2 ? 0x11 : 0xec);
  const parts = Array.from({ length: blocks }, (_, b) => words.slice(b * room, (b + 1) * room)),
    mixed = [];
  for (const [set, length] of [[parts, room], [parts.map((part) => repair(part, spare)), spare]]) for (let i = 0; i < length; i++) for (const part of set) mixed.push(part[i]);

  // What's the same in every one: three corners, a smaller one, and two dotted lines.
  const rows = Array.from({ length: n }, () => Array(n).fill(null)),
    put = (x, y, dark) => x >= 0 && y >= 0 && x < n && y < n && (rows[y][x] = +dark),
    ring = (cx, cy, reach, light) => {
      for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) put(cx + dx, cy + dy, !light.includes(Math.max(Math.abs(dx), Math.abs(dy))));
    };
  for (let i = 0; i < n; i++) {
    put(i, 6, i % 2 === 0);
    put(6, i, i % 2 === 0);
  }
  if (size) ring(n - 7, n - 7, 2, [1]);
  for (const [x, y] of [[3, 3], [n - 4, 3], [3, n - 4]]) ring(x, y, 4, [2, 4]);
  // Which mask was used, twice.
  function label(mask) {
    let rest = mask << 10;
    for (let i = 14; i >= 10; i--) if ((rest >> i) & 1) rest ^= 0x537 << (i - 10);
    const code = ((mask << 10) | rest) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const dark = (code >> i) & 1;
      if (i < 8) put(n - 1 - i, 8, dark);
      else put(8, n - 15 + i, dark);
      if (i < 6) put(8, i, dark);
      else if (i < 8) put(8, i + 1, dark);
      else put(i === 8 ? 7 : 14 - i, 8, dark);
    }
    put(8, n - 8, 1);
  }
  label(0);

  // The rest is filled from the bottom right, up and down in columns of two.
  const free = [];
  for (let right = n - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < n; i++) for (const x of [right, right - 1]) if (rows[up ? n - 1 - i : i][x] === null) free.push([x, up ? n - 1 - i : i]);
  }
  let best = null;
  masks.forEach((mask, m) => {
    free.forEach(([x, y], i) => (rows[y][x] = (((mixed[i >> 3] ?? 0) >> (7 - (i & 7))) & 1) ^ +(mask(x, y) === 0)));
    label(m);
    const bad = trouble(rows);
    if (!best || bad < best.bad) best = { bad, rows: rows.map((row) => row.slice()) };
  });
  return best.rows;
}
