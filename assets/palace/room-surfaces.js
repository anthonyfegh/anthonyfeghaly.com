import * as T from './vendor/three.module.min.js';
import { seeded } from './geometry.js';

// The artwork lives on the objects, so the filmed walk and the live room see the same marks.
function surface(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
export function panel(scene, map, x, y, z, width, height, yaw = 0, lit = true) {
  const mat = lit ? new T.MeshStandardMaterial({ map, roughness: 0.8 }) : new T.MeshBasicMaterial({ map });
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), mat);
  mesh.rotation.y = yaw;
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}
function stroke(c, pts, ink, width = 3) {
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}
function oval(c, x, y, rx, ry, ink, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  c.strokeStyle = ink;
  c.stroke();
}
function words(c, text, x, y, size, colour, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.fillStyle = colour;
  c.font = size + 'px "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';
  c.fillText(text, 0, 0);
  c.restore();
}
const blue = '#254375',
  red = '#b64537',
  green = '#347763',
  ink = '#303d46';
function arrow(c, x, y, ex, ey, colour) {
  const a = Math.atan2(ey - y, ex - x);
  stroke(
    c,
    [
      [x, y],
      [(x + ex) / 2 + 1, (y + ey) / 2 - 2],
      [ex, ey]
    ],
    colour,
    3
  );
  stroke(
    c,
    [
      [ex - 14 * Math.cos(a - 0.43), ey - 14 * Math.sin(a - 0.43)],
      [ex, ey],
      [ex - 13 * Math.cos(a + 0.46), ey - 13 * Math.sin(a + 0.46)]
    ],
    colour,
    3
  );
}
function notesOlivio(c) {
  words(c, 'Olivio Labs', 39, 72, 61, green, -0.02);
  stroke(
    c,
    [
      [40, 84],
      [139, 80],
      [293, 83]
    ],
    green,
    5
  );
  words(c, 'Who needs a nudge?', 342, 70, 30, ink, 0.02);
  // A marker sketch of Oli, with the three stages of the campaign next to him.
  c.lineWidth = 5;
  oval(c, 128, 168, 45, 57, green, 0.24);
  oval(c, 141, 123, 12, 5, red, 0.2);
  for (const x of [115, 137]) {
    c.fillStyle = ink;
    c.beginPath();
    c.arc(x, 165, 3, 0, 7);
    c.fill();
  }
  stroke(
    c,
    [
      [119, 178],
      [125, 182],
      [133, 178]
    ],
    ink,
    3
  );
  stroke(
    c,
    [
      [91, 165],
      [73, 186],
      [90, 192]
    ],
    green,
    4
  );
  stroke(
    c,
    [
      [168, 171],
      [185, 160],
      [191, 142]
    ],
    green,
    4
  );
  for (const x of [111, 143])
    stroke(
      c,
      [
        [x, 218],
        [x - 3, 236],
        [x - 13, 237]
      ],
      green,
      4
    );
  words(c, 'bookings', 225, 160, 29, blue, -0.04);
  arrow(c, 338, 150, 382, 147, blue);
  words(c, 'signal', 399, 155, 30, blue);
  arrow(c, 481, 146, 534, 151, blue);
  words(c, 'draft', 553, 159, 31, blue, 0.02);
  stroke(
    c,
    [
      [539, 122],
      [646, 118],
      [649, 177],
      [540, 181],
      [539, 122]
    ],
    blue
  );
  arrow(c, 601, 186, 571, 218, red);
  words(c, 'owner approves!', 375, 250, 27, red, -0.04);
}
function notesForge(c) {
  words(c, 'IE Forge', 43, 67, 57, ink, -0.025);
  words(c, 'one city at a time', 349, 64, 28, blue, 0.02);
  c.lineWidth = 3.5;
  oval(c, 148, 169, 74, 73, blue, 0.06);
  oval(c, 148, 169, 35, 73, blue, 0.13);
  oval(c, 148, 170, 73, 23, blue, -0.09);
  stroke(
    c,
    [
      [80, 149],
      [106, 163],
      [131, 146],
      [147, 153],
      [164, 127],
      [190, 140]
    ],
    blue,
    3
  );
  arrow(c, 226, 169, 300, 149, red);
  words(c, 'meet', 323, 145, 35, ink, -0.04);
  arrow(c, 402, 137, 468, 133, ink);
  words(c, 'build', 486, 142, 36, ink);
  arrow(c, 530, 151, 506, 200, green);
  words(c, 'give an hour back', 301, 231, 31, green, -0.03);
  stroke(
    c,
    [
      [305, 242],
      [428, 237],
      [560, 239]
    ],
    green,
    3
  );
}
function notesJammin(c) {
  words(c, "Jammin'", 45, 76, 62, blue, -0.04);
  words(c, 'one prompt, separate stems', 289, 76, 27, ink, 0.02);
  const colours = [blue, green, red];
  const labels = ['bass', 'drums', 'voice'];
  for (let i = 0; i < 3; i++) {
    const y = 122 + i * 51;
    words(c, labels[i], 61, y + 8, 26, colours[i], -0.04);
    const pts = [];
    for (let n = 0; n < 200; n++)
      pts.push([160 + n * 2.35, y + Math.sin(n * (0.19 + i * 0.09)) * Math.cos(n * 0.045 + i) * 16]);
    stroke(c, pts, colours[i], 3);
  }
  stroke(
    c,
    [
      [343, 102],
      [341, 240]
    ],
    ink,
    2
  );
}
function notesCouncil(c) {
  words(c, 'LLM Council', 40, 70, 58, ink, -0.018);
  words(c, 'ask once', 45, 171, 31, blue, -0.06);
  for (const [i, name] of ['optimist', 'risk checker', 'advocate'].entries()) {
    const y = 110 + i * 55;
    arrow(c, 165, 160, 239, y, blue);
    words(c, name, 260, y + 8, 26, ink, i * 0.012 - 0.03);
    arrow(c, 435, y, 499, 166, green);
  }
  words(c, 'synthesis', 509, 177, 30, green, -0.035);
  stroke(
    c,
    [
      [501, 189],
      [561, 185],
      [650, 187]
    ],
    red
  );
}
function notesSmartPot(c) {
  words(c, 'Smart Pot', 43, 70, 59, green, -0.035);
  words(c, 'when does it need water?', 311, 66, 29, blue, 0.025);
  stroke(
    c,
    [
      [78, 160],
      [92, 223],
      [171, 220],
      [186, 157],
      [78, 160]
    ],
    ink,
    4
  );
  stroke(
    c,
    [
      [131, 160],
      [129, 128],
      [139, 111],
      [138, 93]
    ],
    green,
    4
  );
  c.lineWidth = 4;
  oval(c, 115, 128, 19, 8, green, 0.5);
  oval(c, 149, 112, 18, 8, green, -0.6);
  stroke(
    c,
    [
      [160, 181],
      [167, 137],
      [201, 119],
      [230, 117]
    ],
    blue,
    3
  );
  words(c, 'soil sensor', 243, 124, 27, blue);
  words(c, 'tank', 227, 200, 30, ink, -0.04);
  arrow(c, 300, 188, 369, 183, blue);
  words(c, 'pump', 383, 192, 32, blue);
  arrow(c, 467, 182, 525, 175, green);
  words(c, 'water!', 541, 184, 30, green, -0.06);
  stroke(
    c,
    [
      [566, 201],
      [587, 194],
      [609, 198]
    ],
    green,
    3
  );
}
export function whiteboard(kind) {
  return surface(1400, 540, (c, w, h) => {
    c.scale(w / 700, h / 270);
    c.fillStyle = '#efeeda';
    c.fillRect(0, 0, 700, 270);
    const glare = c.createLinearGradient(0, 0, 130, 270);
    glare.addColorStop(0, '#ffffffaa');
    glare.addColorStop(0.58, '#ffffff00');
    glare.addColorStop(1, '#bccdcb52');
    c.fillStyle = glare;
    c.fillRect(0, 0, 700, 270);
    const rng = seeded(71);
    for (let i = 0; i < 36; i++) {
      const x = rng() * 700,
        y = rng() * 270;
      stroke(
        c,
        [
          [x, y],
          [x + 10 + rng() * 58, y - 2]
        ],
        '#87928613',
        1 + rng() * 4
      );
    }
    c.lineCap = c.lineJoin = 'round';
    ({ olivio: notesOlivio, forge: notesForge, jammin: notesJammin, council: notesCouncil, smartpot: notesSmartPot })[
      kind
    ](c);
  });
}
export function nightGlass() {
  return surface(1024, 180, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#26344b');
    g.addColorStop(0.7, '#687b89');
    g.addColorStop(1, '#9b9091');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const rng = seeded(260);
    for (let i = 0; i < 55; i++) {
      c.fillStyle = '#dee5e888';
      c.fillRect(rng() * w, rng() * 90, 1.3, 1.3);
    }
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w; x += 8)
        c.lineTo(x, 96 + j * 21 + Math.sin(x * 0.012 + j) * 12 + Math.sin(x * 0.027 + j) * 6 - rng() * 3);
      c.lineTo(w, h);
      c.fillStyle = ['#536579', '#394d5c', '#233c47'][j];
      c.fill();
    }
    for (let i = 0; i < 20; i++) {
      c.fillStyle = '#f6d79e';
      c.fillRect(rng() * w, 143 + rng() * 23, 2, 1.2);
    }
  });
}
export function floorFinish(skills) {
  return surface(768, 1280, (c, w, h) => {
    const rng = seeded(skills ? 41 : 72);
    c.fillStyle = skills ? '#999e9c' : '#ac9c87';
    c.fillRect(0, 0, w, h);
    if (skills) {
      for (let z = 0; z < h; z += 256)
        stroke(
          c,
          [
            [0, z],
            [w, z + 1]
          ],
          '#707b7b',
          2
        );
      for (let x = 0; x < w; x += 192)
        stroke(
          c,
          [
            [x, 0],
            [x, h]
          ],
          '#818888',
          2
        );
    } else {
      for (let j = 0; j < 24; j++) {
        const x = j * 32,
          shade = rng();
        c.fillStyle = shade > 0.5 ? '#b9ad9a' : '#ab9a84';
        c.globalAlpha = 0.44;
        c.fillRect(x, 0, 31, h);
        c.globalAlpha = 1;
        stroke(
          c,
          [
            [x, 0],
            [x, h]
          ],
          '#857c6b',
          0.9
        );
        for (let z = (j % 3) * 102; z < h; z += 307)
          stroke(
            c,
            [
              [x, z],
              [x + 32, z]
            ],
            '#877e70',
            1.3
          );
        for (let n = 0; n < 13; n++) {
          const gx = x + rng() * 30,
            gy = rng() * h;
          stroke(
            c,
            [
              [gx, gy],
              [gx + 1, gy + 20],
              [gx - 0.4, gy + 55]
            ],
            '#816c5429',
            1
          );
        }
      }
    }
    for (let i = 0; i < 24000; i++) {
      c.fillStyle = i % 3 ? '#fff5dc21' : '#182b3423';
      c.fillRect(rng() * w, rng() * h, 1 + rng() * 2, rng() * 2);
    }
    // Broad contact shade directly below the conference table or service lift.
    c.save();
    c.translate(w * (skills ? 0.33 : 0.5), h * 0.51);
    c.scale(w * (skills ? 0.2 : 0.24), h * 0.32);
    const shade = c.createRadialGradient(0, 0, 0.2, 0, 0, 1);
    shade.addColorStop(0, '#17202160');
    shade.addColorStop(1, '#17202100');
    c.fillStyle = shade;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  });
}
export function instrument(kind) {
  return surface(512, 256, (c, w, h) => {
    const face = kind === 'face';
    c.fillStyle = face ? '#17232b' : '#152b36';
    c.fillRect(0, 0, w, h);
    if (face) {
      const pattern = [
        '0000000000000000',
        '0000000000000000',
        '0000000000000000',
        '0001110000111000',
        '0010001001000100',
        '0001110000111000',
        '0000000000000000',
        '0000100000010000',
        '0000011111100000',
        '0000000000000000'
      ];
      pattern.forEach((row, j) =>
        [...row].forEach((on, i) => {
          c.fillStyle = on === '1' ? '#ffcd70' : '#2f3939';
          c.beginPath();
          c.arc(40 + i * 29, 12 + j * 25, 6.6, 0, 7);
          c.fill();
        })
      );
    } else {
      for (let x = 0; x < w; x += 32)
        stroke(
          c,
          [
            [x, 0],
            [x, h]
          ],
          '#41636b',
          1.5
        );
      for (let y = 0; y < h; y += 32)
        stroke(
          c,
          [
            [0, y],
            [w, y]
          ],
          '#41636b',
          1.5
        );
      const pts = [];
      for (let x = 0; x < w; x += 2) pts.push([x, 128 + 58 * Math.sin(x * 0.042)]);
      stroke(c, pts, '#89e9c1', 5);
    }
  });
}
export function nameplate(name, ground, ink) {
  return surface(768, 160, (c, w, h) => {
    c.fillStyle = ground;
    c.fillRect(0, 0, w, h);
    c.fillStyle = ink;
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.font = '600 106px Helvetica, Arial, sans-serif';
    c.fillText(name, w / 2, h * 0.54, w * 0.9);
  });
}

export function walnutGrain() {
  return surface(640, 1280, (c, w, h) => {
    const rng = seeded(3108);
    c.fillStyle = '#986d4b';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 620; i++) {
      const x = rng() * w,
        y = rng() * h,
        len = 45 + rng() * 580,
        pts = [];
      for (let j = 0; j <= 16; j++)
        pts.push([x + 2.3 * Math.sin(j * 0.19 + x * 0.1) + 0.72 * Math.sin(j * 0.82), y + (j * len) / 16]);
      stroke(c, pts, i % 3 ? '#5c412921' : '#dfbb8528', 0.5 + rng() * 2.2);
    }
    for (let i = 1; i < 8; i++)
      stroke(
        c,
        [
          [(w * i) / 8, 0],
          [(w * i) / 8, h]
        ],
        '#624f3935',
        1
      );
  });
}
