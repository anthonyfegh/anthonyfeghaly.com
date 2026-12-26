// The picture that a phone's camera reads. Run with: node --test tools/qr.test.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { qr } from '../assets/palace/meridian/qr.js';

// Reads one back by hand: takes the mask off, follows the zigzag, puts the blocks together
// again, checks what's there to repair them with, and says what was written.
function read(rows) {
  const n = rows.length,
    version = (n - 17) / 4,
    dark = (x, y) => rows[y][x];
  // The two bits of the level and the three of the mask, next to the corner at the top left.
  let format = 0;
  for (const [x, y] of [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]].reverse()) format = (format << 1) | dark(x, y);
  format ^= 0b101010000010010;
  const level = format >> 13,
    mask = (format >> 10) & 7;
  assert.equal(level, 0, 'level M');
  const centre = version > 1 ? 4 * version + 10 : 0,
    fixed = (x, y) =>
      (x < 9 && y < 9) || (x > n - 9 && y < 9) || (x < 9 && y > n - 9) || x === 6 || y === 6 || (centre && Math.abs(x - centre) < 3 && Math.abs(y - centre) < 3),
    flip = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2][mask],
    bits = [];
  for (let right = n - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < n; i++)
      for (const x of [right, right - 1]) {
        const y = up ? n - 1 - i : i;
        if (!fixed(x, y)) bits.push(dark(x, y) ^ (flip(x, y) === 0));
      }
  }
  const words = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) words.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  // How many blocks there are, how much is in each, and how much there is to repair it with.
  const [blocks, size, spare] = { 1: [1, 16, 10], 2: [1, 28, 16], 3: [1, 44, 26], 4: [2, 32, 18], 5: [2, 43, 24], 6: [4, 27, 16] }[version],
    data = [];
  for (let b = 0; b < blocks; b++) {
    const block = [];
    for (let i = 0; i < size + spare; i++) block.push(words[i * blocks + b]);
    // Nothing is left over if every root of the generator gives nothing.
    let a = 1;
    const times = (x, y) => {
      let r = 0;
      for (; y; y >>= 1, x = (x << 1) ^ (x & 128 ? 0x11d : 0)) if (y & 1) r ^= x;
      return r;
    };
    for (let i = 0; i < spare; i++, a = times(a, 2)) assert.equal(block.reduce((sum, w) => times(sum, a) ^ w, 0), 0, `block ${b} is broken`);
    data.push(...block.slice(0, size));
  }
  const all = data.map((w) => w.toString(2).padStart(8, '0')).join('');
  assert.equal(all.slice(0, 4), '0100', 'written as bytes');
  const length = parseInt(all.slice(4, 12), 2);
  return { version, mask, text: Buffer.from(Array.from({ length }, (_, i) => parseInt(all.slice(12 + 8 * i, 20 + 8 * i), 2))).toString() };
}

test('What’s written can be read again, at every size it needs', () => {
  for (const text of ['HI', 'https://anthonyfeghaly.com', 'https://anthonyfeghaly.com/meridian/?GATE', 'http://localhost:8000/meridian/?THEO', 'http://192.168.100.100:8000/meridian/?rooms=8790&GATE', 'x'.repeat(84), 'x'.repeat(100), 'Zoë’s table'])
    assert.equal(read(qr(text)).text, text);
  assert.equal(read(qr('https://anthonyfeghaly.com/meridian/?GATE')).version, 3);
  assert.throws(() => qr('x'.repeat(400)), /long/);
});

test('It has its three corners, and nothing else that looks like one', () => {
  const rows = qr('https://anthonyfeghaly.com/meridian/?GATE'),
    n = rows.length;
  assert.equal(n, 29);
  const corner = (x, y) => Array.from({ length: 7 }, (_, j) => Array.from({ length: 7 }, (_, i) => rows[y + j][x + i]).join('')).join(' ');
  for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]]) assert.equal(corner(x, y), '1111111 1000001 1011101 1011101 1011101 1000001 1111111');
  // About as much dark as light, as a camera likes it.
  const share = rows.flat().reduce((a, b) => a + b, 0) / n ** 2;
  assert.ok(share > 0.4 && share < 0.6, `${share}`);
});

// Apple's own reader, the one in the camera of a phone. Only on a Mac, and only when asked,
// because it takes a few seconds: QR=1 node --test tools/qr.test.mjs
test('The camera of an iPhone reads it as well', { skip: !process.env.QR || !existsSync('/usr/bin/swift') }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'qr-')),
    texts = ['https://anthonyfeghaly.com/meridian/?GATE', 'https://anthonyfeghaly.com/meridian/?THEO', 'http://192.168.100.100:8000/meridian/?LYNF', 'HI', 'x'.repeat(100)];
  try {
    texts.forEach((text, i) => {
      // Four dots of light around it and six to a dot, as it's shown.
      const rows = qr(text),
        size = (rows.length + 8) * 6,
        px = Buffer.alloc(size * size, 255);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (rows[Math.floor(y / 6) - 4]?.[Math.floor(x / 6) - 4]) px[y * size + x] = 30;
      writeFileSync(join(dir, `${i}.pgm`), Buffer.concat([Buffer.from(`P5 ${size} ${size} 255\n`), px]));
    });
    writeFileSync(
      join(dir, 'read.swift'),
      `import Foundation
import Vision
import CoreGraphics
for i in 0..<${texts.length} {
  let data = try! Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1] + "/\\(i).pgm"))
  let head = data.firstIndex(of: 10)!, size = Int(String(data: data[..<head], encoding: .ascii)!.split(separator: " ")[1])!
  let px = data[(head + 1)...]
  let image = CGImage(width: size, height: size, bitsPerComponent: 8, bitsPerPixel: 8, bytesPerRow: size, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGBitmapInfo(rawValue: 0), provider: CGDataProvider(data: Data(px) as CFData)!, decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
  let ask = VNDetectBarcodesRequest()
  ask.symbologies = [.qr]
  try! VNImageRequestHandler(cgImage: image).perform([ask])
  print(ask.results?.first?.payloadStringValue ?? "nothing")
}`
    );
    const said = execFileSync('/usr/bin/swift', [join(dir, 'read.swift'), dir], { encoding: 'utf8' });
    assert.deepEqual(said.trim().split('\n'), texts);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
