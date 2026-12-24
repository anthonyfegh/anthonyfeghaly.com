// Everything that isn't solid: marks on the ground, sprites, sparks, lightning.
// Each kind is one draw call, however many there are of it.
import * as T from '../vendor/three.module.min.js';

const tau = Math.PI * 2;
const blend = {
  transparent: true,
  depthWrite: false,
  blending: T.CustomBlending,
  blendSrc: T.OneFactor,
  blendDst: T.OneMinusSrcAlphaFactor,
  blendEquation: T.AddEquation
};
const quad = () => {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0], 3));
  g.setIndex([0, 1, 2, 1, 3, 2]);
  return g;
};
function instances(g, most, layout) {
  const stride = Object.values(layout).reduce((a, b) => a + b, 0),
    data = new Float32Array(most * stride),
    buffer = new T.InstancedInterleavedBuffer(data, stride).setUsage(T.DynamicDrawUsage);
  let at = 0;
  for (const name in layout) {
    g.setAttribute(name, new T.InterleavedBufferAttribute(buffer, layout[name], at));
    at += layout[name];
  }
  return { data, buffer, stride };
}
function plain(g, material, order) {
  const mesh = new T.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.raycast = () => {};
  return mesh;
}

/* ---------------- the sheet of drawings ---------------- */
const letters = 'shipbydawn';
const names = [
  ...'0123456789',
  '+', '-', '×', '!', '?', '%',
  'dot', 'spark', 'burst', 'hoop', 'smoke', 'drop', 'heart', 'note', 'quaver', 'star', 'leaf', 'zzz', 'bolt', 'diamond', 'tick', 'flame',
  ...[0, 1, 2].flatMap((weight) => [...letters].map((_, i) => `letter${weight}${i}`)),
  'happy', 'sad', 'curious', 'excited', 'surprised', 'angry', 'sleepy', 'love', 'neutral',
  'J', 'I', 'L', 'sticky', 'crumb',
  'hand', 'nope', 'germ', 'lesson',
  'charA', 'charB', 'charC', 'charD', 'char*', 'char#',
  ...[0, 1, 2, 3, 4, 5].map((seat) => `council${seat}`),
  ...[0, 1, 2, 3].map((job) => `job${job}`)
];
// The pet from Claude Buddy, letter by letter. It blinks, and it gets excited.
const pets = { pet: ['o', 'o'], petBlink: ['-', 'o'], petJump: ['^', 'O'] };
const petArt = (eye, mouth) => ['    >o<    ', '  .-----.  ', ` / ${eye}   ${eye} \\ `, ` |   ${mouth}   | `, " '~~~~~~~' ", '  ) ( ) (  '];
const suits = '♠♥♦♣';
const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

// Sixteen by sixteen lights, like the real panel.
function face(ctx, mood) {
  const on = [];
  const dot = (x, y) => on.push([x, y]);
  const row = (x, y, w) => {
    for (let i = 0; i < w; i++) dot(x + i, y);
  };
  const eye = (draw) => [3, 10].forEach((x, i) => draw(x, i));
  if (mood === 'happy') {
    eye((x) => (dot(x, 5), dot(x + 1, 4), dot(x + 2, 5)));
    row(5, 11, 6);
    dot(4, 10);
    dot(11, 10);
  } else if (mood === 'sad') {
    eye((x, i) => (dot(x + 1, 5), dot(x + 1, 6), dot(x + (i ? 2 : 0), 6), dot(x + (i ? 0 : 2), 4)));
    row(6, 10, 4);
    dot(5, 11);
    dot(10, 11);
  } else if (mood === 'curious') {
    row(3, 4, 3);
    row(3, 6, 3);
    dot(3, 5);
    dot(5, 5);
    dot(11, 5);
    dot(11, 6);
    row(6, 11, 4);
  } else if (mood === 'excited') {
    eye((x) => (row(x, 5, 3), dot(x + 1, 4), dot(x + 1, 6)));
    row(4, 10, 8);
    row(5, 11, 6);
    row(6, 12, 4);
  } else if (mood === 'surprised') {
    eye((x) => (row(x, 3, 3), row(x, 6, 3), dot(x, 4), dot(x, 5), dot(x + 2, 4), dot(x + 2, 5)));
    row(7, 10, 2);
    dot(6, 11);
    dot(9, 11);
    row(7, 12, 2);
  } else if (mood === 'angry') {
    eye((x, i) => (dot(x + (i ? 2 : 0), 3), dot(x + 1, 4), dot(x + (i ? 0 : 2), 5), dot(x + 1, 6)));
    row(5, 11, 6);
    dot(4, 12);
    dot(11, 12);
  } else if (mood === 'sleepy') {
    eye((x) => row(x, 6, 3));
    row(7, 11, 3);
    row(12, 1, 3);
    dot(13, 2);
    row(12, 3, 3);
  } else if (mood === 'love') {
    eye((x) => (dot(x, 4), dot(x + 2, 4), row(x, 5, 3), dot(x + 1, 6)));
    row(5, 11, 6);
    dot(4, 10);
    dot(11, 10);
  } else {
    eye((x) => (row(x + 1, 5, 1), row(x + 1, 6, 1)));
    row(5, 11, 6);
  }
  const tint = { happy: '#ffe14d', sad: '#5cb8ff', curious: '#7dffb0', excited: '#ff9a3d', surprised: '#ffffff', angry: '#ff4a3d', sleepy: '#a99bff', love: '#ff6fae', neutral: '#9ff5ff' }[mood];
  ctx.fillStyle = '#141a2c';
  ctx.fillRect(4, 4, 120, 120);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const lit = on.some(([a, b]) => a === x && b === y);
      ctx.fillStyle = lit ? tint : '#222b45';
      ctx.fillRect(7 + x * 7.15, 7 + y * 7.15, 5.4, 5.4);
    }
}

export function sheet(fine = true) {
  const canvas = document.createElement('canvas');
  const scale = fine ? 1 : 0.5;
  canvas.width = canvas.height = 2048 * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const cells = {};
  const paint = () => {
    ctx.clearRect(0, 0, 2048, 2048);
    names.forEach((name, i) => {
      const x = (i % 16) * 128,
        y = Math.floor(i / 16) * 128;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, 128, 128);
      ctx.clip();
      ctx.translate(x, y);
      ctx.fillStyle = ctx.strokeStyle = '#fff';
      ctx.lineCap = ctx.lineJoin = 'round';
      draw(name);
      ctx.restore();
    });
    // The pack of cards takes the bottom of the sheet.
    for (let suit = 0; suit < 4; suit++)
      for (let rank = 0; rank < 13; rank++) {
        const x = rank * 156,
          y = 1024 + suit * 220;
        const red = suit === 1 || suit === 2;
        ctx.fillStyle = '#fffaf0';
        ctx.strokeStyle = red ? '#d4402e' : '#23283a';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.roundRect(x + 10, y + 10, 130, 196, 20);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '800 82px Inter, system-ui, sans-serif';
        ctx.fillText(ranks[rank], x + 75, y + 66);
        ctx.font = '96px "Segoe UI Symbol", "Apple Symbols", system-ui, sans-serif';
        ctx.fillText(suits[suit] + '\ufe0e', x + 75, y + 150);
      }
    // And three pets fit underneath.
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.font = '700 25px ui-monospace, Menlo, Consolas, monospace';
    ctx.lineJoin = 'round';
    for (const i of [0, 1, 2]) {
      ctx.fillStyle = '#1b1035';
      ctx.beginPath();
      ctx.roundRect(i * 200 + 31, 1934, 138, 84, 26);
      ctx.fill();
    }
    for (const [color, width] of [['#1b1035', 9], ['#ffffff', 2.6]]) {
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.lineWidth = width;
      Object.values(pets).forEach(([eye, mouth], i) =>
        petArt(eye, mouth).forEach((row, k) => {
          ctx.strokeText(row, i * 200 + 100, 1916 + k * 24);
          ctx.fillText(row, i * 200 + 100, 1916 + k * 24);
        })
      );
    }
    texture.needsUpdate = true;
  };
  function star(cx, cy, r, inner, n, turn = 0) {
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * tau - Math.PI / 2 + turn,
        l = i % 2 ? inner : r;
      ctx.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l);
    }
    ctx.closePath();
  }
  function soft(r, stops) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, r);
    for (const [at, alpha] of stops) g.addColorStop(at, `rgba(255,255,255,${alpha})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  function words(text, font, x = 64, y = 68) {
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
  }
  function draw(name) {
    if (/^[0-9+\-×!?%]$/.test(name)) {
      // Numbers carry their own dark edge, so they read on anything.
      ctx.font = '800 104px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#1a1228';
      ctx.lineWidth = 17;
      ctx.strokeText(name === '-' ? '−' : name, 64, 70);
      ctx.fillText(name === '-' ? '−' : name, 64, 70);
    } else if (name === 'dot') soft(62, [[0, 1], [0.25, 0.62], [0.6, 0.14], [1, 0]]);
    else if (name === 'spark') {
      soft(60, [[0, 0.42], [0.5, 0.1], [1, 0]]);
      ctx.fillStyle = '#fff';
      star(64, 64, 52, 15, 4);
      ctx.fill();
    } else if (name === 'burst') {
      star(64, 64, 62, 26, 9);
      ctx.fill();
    } else if (name === 'hoop') {
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(64, 64, 52, 0, tau);
      ctx.stroke();
    } else if (name === 'smoke') {
      for (const [x, y, r] of [[50, 74, 34], [80, 72, 32], [64, 50, 34]]) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, tau);
        ctx.fill();
      }
    } else if (name === 'drop') {
      ctx.beginPath();
      ctx.moveTo(64, 12);
      ctx.bezierCurveTo(98, 58, 104, 74, 100, 88);
      ctx.arc(64, 82, 36, 0.15, Math.PI - 0.15);
      ctx.bezierCurveTo(24, 74, 30, 58, 64, 12);
      ctx.fill();
    } else if (name === 'heart') {
      ctx.beginPath();
      ctx.moveTo(64, 112);
      ctx.bezierCurveTo(-6, 62, 20, 8, 64, 40);
      ctx.bezierCurveTo(108, 8, 134, 62, 64, 112);
      ctx.fill();
    } else if (name === 'note' || name === 'quaver') {
      ctx.lineWidth = 10;
      const two = name === 'quaver';
      for (const x of two ? [34, 88] : [48]) {
        ctx.beginPath();
        ctx.ellipse(x, 98, 19, 14, -0.35, 0, tau);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + 16, 96);
        ctx.lineTo(x + 16, 26);
        ctx.stroke();
      }
      ctx.beginPath();
      if (two) {
        ctx.lineWidth = 17;
        ctx.moveTo(50, 30);
        ctx.lineTo(104, 30);
      } else {
        ctx.moveTo(64, 26);
        ctx.quadraticCurveTo(100, 40, 92, 72);
      }
      ctx.stroke();
    } else if (name === 'star') {
      star(64, 66, 58, 26, 5);
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.fill();
    } else if (name === 'leaf') {
      ctx.beginPath();
      ctx.moveTo(16, 112);
      ctx.bezierCurveTo(10, 40, 70, 10, 114, 14);
      ctx.bezierCurveTo(116, 70, 78, 116, 16, 112);
      ctx.fill();
    } else if (name === 'zzz') {
      words('z', '800 92px Inter, system-ui, sans-serif');
    } else if (name === 'bolt') {
      ctx.beginPath();
      for (const [x, y] of [[76, 6], [26, 70], [58, 70], [46, 122], [102, 50], [68, 50]]) ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'diamond') {
      ctx.beginPath();
      for (const [x, y] of [[64, 8], [104, 64], [64, 120], [24, 64]]) ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      for (const [x, y] of [[64, 8], [104, 64], [64, 64]]) ctx.lineTo(x, y);
      ctx.fill();
      ctx.beginPath();
      for (const [x, y] of [[64, 120], [24, 64], [64, 64]]) ctx.lineTo(x, y);
      ctx.fill();
    } else if (name === 'tick') {
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(24, 68);
      ctx.lineTo(52, 96);
      ctx.lineTo(106, 32);
      ctx.stroke();
    } else if (name === 'flame') {
      ctx.beginPath();
      ctx.moveTo(66, 6);
      ctx.bezierCurveTo(74, 44, 112, 52, 104, 90);
      ctx.bezierCurveTo(98, 118, 34, 122, 24, 90);
      ctx.bezierCurveTo(18, 66, 40, 58, 42, 38);
      ctx.bezierCurveTo(52, 46, 62, 34, 66, 6);
      ctx.fill();
    } else if (name.startsWith('letter')) {
      const weight = Number(name[6]);
      ctx.font = '800 96px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const char = letters[Number(name.slice(7))].toUpperCase();
      ctx.lineWidth = 22 + weight * 9;
      ctx.strokeStyle = '#7a1f3d';
      ctx.strokeText(char, 64, 69);
      ctx.lineWidth = weight * 8;
      ctx.strokeStyle = '#fff3df';
      if (weight) ctx.strokeText(char, 64, 69);
      ctx.fillStyle = '#fff3df';
      ctx.fillText(char, 64, 69);
    } else if (name.length === 1) {
      // J, I and L, one card each.
      ctx.fillStyle = { J: '#6a4bd8', I: '#e0554a', L: '#1f9d8b' }[name];
      ctx.strokeStyle = '#fff6df';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(22, 6, 84, 116, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff6df';
      ctx.font = '800 78px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(name, 64, 70);
    } else if (name === 'sticky') {
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(14, 14, 100, 100);
      ctx.fillStyle = '#e8b93a';
      ctx.beginPath();
      ctx.moveTo(114, 82);
      ctx.lineTo(114, 114);
      ctx.lineTo(82, 114);
      ctx.fill();
      ctx.fillStyle = '#6b4a14';
      for (const [y, w] of [[36, 74], [56, 62], [76, 48]]) ctx.fillRect(26, y, w, 7);
    } else if (name === 'crumb') {
      ctx.fillStyle = '#efe0b0';
      ctx.fillRect(22, 14, 84, 100);
      ctx.fillStyle = '#5d5843';
      for (let i = 0; i < 12; i++) ctx.fillRect(32 + (i % 3) * 24, 24 + Math.floor(i / 3) * 22, (i * 7) % 3 ? 14 : 6, 12);
    } else if (name === 'hand') {
      // A hand that has been up for a while.
      ctx.fillStyle = '#1f5bd1';
      ctx.beginPath();
      ctx.arc(64, 64, 60, 0, tau);
      ctx.fill();
      ctx.fillStyle = ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 12;
      for (const [x, y, tx, ty] of [[45, 70, 38, 36], [56, 66, 53, 25], [69, 66, 70, 25], [81, 70, 86, 36], [44, 86, 26, 66]]) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.roundRect(38, 60, 49, 46, 20);
      ctx.fill();
    } else if (name === 'nope') {
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(32, 32);
      ctx.lineTo(96, 96);
      ctx.moveTo(96, 32);
      ctx.lineTo(32, 96);
      ctx.stroke();
    } else if (name === 'germ') {
      ctx.lineWidth = 9;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * tau;
        ctx.beginPath();
        ctx.moveTo(64, 64);
        ctx.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(64 + Math.cos(a) * 51, 64 + Math.sin(a) * 51, 9, 0, tau);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(64, 64, 33, 0, tau);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      for (const [x, y, r] of [[54, 56, 7], [75, 62, 5], [60, 78, 6]]) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, tau);
        ctx.fill();
      }
    } else if (name === 'lesson') {
      // A white ball in a ring that goes from blue to pink.
      const g = ctx.createLinearGradient(14, 104, 114, 24);
      [['0', '#2f74ff'], ['.5', '#7b2ff0'], ['1', '#e6359a']].forEach(([at, tint]) => g.addColorStop(Number(at), tint));
      ctx.strokeStyle = g;
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.arc(64, 64, 48, 0, tau);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(64, 64, 27, 0, tau);
      ctx.fill();
    } else if (name.startsWith('char')) {
      ctx.font = '800 96px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#1a1228';
      ctx.lineWidth = 15;
      const y = name === 'char*' ? 88 : 70;
      ctx.strokeText(name[4], 64, y);
      ctx.fillText(name[4], 64, y);
    } else if (name.startsWith('council')) councillor(Number(name[7]));
    else if (name.startsWith('job')) badge(Number(name[3]));
    else face(ctx, name);
  }
  // What each clone chose to be: an engineer, a teacher, a cryptographer or a cartographer.
  function badge(job) {
    const tint = ['#2f7fd8', '#d85f8f', '#d98f00', '#149a70'][job];
    const disc = (x, y, r, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fill();
    };
    disc(64, 64, 58, '#fff6e4');
    disc(64, 64, 50, tint);
    ctx.fillStyle = ctx.strokeStyle = '#fffdf6';
    if (job === 0) {
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.translate(64, 64);
        ctx.rotate((i / 8) * tau);
        ctx.fillRect(-7, -35, 14, 16);
        ctx.restore();
      }
      disc(64, 64, 25, '#fffdf6');
      disc(64, 64, 10, tint);
    } else if (job === 1) {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(64 + s * 3, 44);
        ctx.quadraticCurveTo(64 + s * 18, 32, 64 + s * 35, 38);
        ctx.lineTo(64 + s * 35, 84);
        ctx.quadraticCurveTo(64 + s * 18, 78, 64 + s * 3, 90);
        ctx.fill();
      }
    } else if (job === 2) {
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(56, 56);
      ctx.lineTo(90, 90);
      ctx.moveTo(78, 78);
      ctx.lineTo(89, 67);
      ctx.stroke();
      disc(49, 49, 18, '#fffdf6');
      disc(47, 47, 7, tint);
    } else {
      ctx.beginPath();
      ctx.arc(64, 52, 23, 0.86 * Math.PI, 2.14 * Math.PI);
      ctx.quadraticCurveTo(80, 76, 64, 99);
      ctx.quadraticCurveTo(48, 76, 42.6, 61);
      ctx.fill();
      disc(64, 52, 9, tint);
    }
  }
  // The characters you invented, each with one thing you'd know them by.
  function councillor(seat) {
    ctx.fillStyle = ['#2ecc71', '#e74c3c', '#9b59b6', '#4169e1', '#f1c40f', '#1fb5b0'][seat];
    ctx.strokeStyle = '#fff6e4';
    ctx.lineWidth = 6;
    const dot = (x, y, r, tint) => {
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fill();
    };
    if (seat === 2) {
      // The devil's advocate came as himself.
      ctx.beginPath();
      for (const s of [-1, 1]) {
        ctx.moveTo(64 + s * 22, 34);
        ctx.quadraticCurveTo(64 + s * 46, 28, 64 + s * 44, 6);
        ctx.quadraticCurveTo(64 + s * 60, 32, 64 + s * 44, 46);
      }
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(64, 70, 46, 0, tau);
    ctx.fill();
    ctx.stroke();
    if (seat === 4) for (const [x, y] of [[24, 48], [38, 28], [58, 18], [80, 20], [98, 34], [106, 54]]) dot(x, y, 14, '#fdfaf2');
    if (seat === 5) {
      ctx.fillStyle = '#7c2434';
      ctx.beginPath();
      ctx.moveTo(16, 52);
      ctx.quadraticCurveTo(64, 2, 112, 52);
      ctx.quadraticCurveTo(64, 38, 16, 52);
      ctx.fill();
      dot(104, 62, 8, '#7c2434');
    }
    ctx.strokeStyle = '#1a1626';
    ctx.lineWidth = 6;
    if (seat === 1) {
      ctx.strokeRect(34, 56, 25, 22);
      ctx.strokeRect(69, 56, 25, 22);
      ctx.beginPath();
      ctx.moveTo(59, 66);
      ctx.lineTo(69, 66);
      ctx.stroke();
    }
    dot(47, 67, 6, '#1a1626');
    if (seat === 5) {
      ctx.fillStyle = '#1a1626';
      ctx.beginPath();
      ctx.ellipse(81, 66, 14, 12, 0, 0, tau);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(81, 60);
      ctx.lineTo(24, 46);
      ctx.stroke();
    } else dot(81, 67, 6, '#1a1626');
    if (seat === 2) {
      ctx.beginPath();
      ctx.moveTo(36, 52);
      ctx.lineTo(55, 60);
      ctx.moveTo(92, 52);
      ctx.lineTo(73, 60);
      ctx.stroke();
    }
    ctx.beginPath();
    if (seat === 0) ctx.arc(64, 78, 21, 0.25, Math.PI - 0.25);
    else if (seat === 1) ctx.arc(64, 106, 16, Math.PI + 0.5, tau - 0.5);
    else if (seat === 3) {
      ctx.moveTo(50, 94);
      ctx.lineTo(78, 94);
    } else ctx.arc(64, 82, 16, 0.15, Math.PI - 0.6);
    ctx.stroke();
  }
  names.forEach((name, i) => (cells[name] = [(i % 16) / 16, 1 - (Math.floor(i / 16) + 1) / 16, 1 / 16, 1 / 16]));
  Object.keys(pets).forEach((name, i) => (cells[name] = [(i * 200) / 2048, 1 - 2048 / 2048, 200 / 2048, 144 / 2048]));
  const card = ({ rank, suit }) => [(rank * 156) / 2048, 1 - (1024 + suit * 220 + 216) / 2048, 150 / 2048, 216 / 2048];
  paint();
  // The first drawing can come before the fonts do.
  document.fonts?.load?.('800 96px Inter').then(paint, () => {});
  return { texture, cells, card, index: Object.fromEntries(names.map((name, i) => [name, i])) };
}

/* ---------------- marks on the ground ---------------- */
export const marks = {
  glow: 0, shadow: 1, warning: 2, lamp: 3, coffee: 4, dirt: 5, shock: 6, shout: 7, cross: 8, board: 9,
  spot: 10, lane: 11, sound: 12, frame: 13, slot: 14, splat: 15,
  blueprint: 16, keypad: 17, tiles: 18, photo: 19, answer: 20, mood: 21, select: 22, wave: 23, felt: 24, gauge: 25,
  record: 26, cycle: 27, desk: 28
};
export function groundMarks(clock, most = 700) {
  const g = quad(),
    { data, buffer, stride } = instances(g, most, { at: 4, span: 4, wash: 4, more: 4 });
  const mesh = plain(
    g,
    new T.ShaderMaterial({
      ...blend,
      side: T.DoubleSide, // it lies on its back
      uniforms: { clock },
      vertexShader: `
      attribute vec4 at,span,wash,more;
      varying vec2 p;varying vec4 hue,extra;varying vec2 size;varying float kind;
      void main(){
        p=position.xy*2.;hue=wash;extra=more;size=span.xy;kind=span.z;
        vec2 q=p*span.xy;
        float c=cos(at.w),s=sin(at.w);
        vec4 mv=viewMatrix*vec4(at.x+q.x*c+q.y*s,at.y,at.z+q.y*c-q.x*s,1.);
        // Lie over the low steps and edgings instead of being cut by them.
        mv.xyz*=1.-.34/max(1.,-mv.z);
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader: `
      uniform float clock;
      varying vec2 p;varying vec4 hue,extra;varying vec2 size;varying float kind;
      float hash(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*43758.5453);}
      float noise(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
      float line(float v,float at,float w){return 1.-smoothstep(w*.5,w,abs(v-at));}
      void main(){
        float r=length(p),a=0.,t=extra.x,m=1./max(.1,size.x);
        vec3 c=hue.rgb;
        if(kind<.5)a=pow(max(0.,1.-r),2.);
        else if(kind<1.5)a=smoothstep(1.,.2,r);
        else if(kind<2.5){
          a=line(r,.94,.05*m+.02)*.95+step(r,t)*.3*(.6+.4*r)+step(r,.94)*.08;
        }else if(kind<3.5){
          // A lamp waiting for somebody. The arc fills while you stand there.
          float angle=atan(p.x,p.y)/6.2831853+.5;
          float dash=smoothstep(.3,.42,abs(fract(angle*14.+clock*.12)-.5));
          a=line(r,.93,.09*m)*mix(.45,.9,dash)+line(r,.8,.17*m)*step(angle,t)*1.4+pow(max(0.,1.-r),1.5)*(.06+.22*t);
        }else if(kind<4.5){
          float edge=.86+.12*sin(atan(p.x,p.y)*5.+extra.y*9.)+.07*sin(atan(p.x,p.y)*9.-extra.y*5.);
          float inside=smoothstep(edge,edge-.09,r);
          float foam=smoothstep(.12,0.,abs(r-edge+.07));
          float glint=smoothstep(.62,.72,noise(p*3.+vec2(clock*.4,extra.y*7.)));
          c=mix(vec3(.11,.042,.02),vec3(.42,.2,.09),foam*.9);c+=vec3(.55,.3,.13)*glint*.5+vec3(.5,.13,.02)*(.25+.25*sin(clock*5.+r*9.));
          a=inside*.88*t;
        }else if(kind<5.5){
          float n=noise(p*3.3+extra.y*31.);a=smoothstep(1.,.35,r+n*.45)*.62*t;c*=.65+.6*noise(p*8.+extra.y*9.);
        }else if(kind<6.5){
          a=(line(r,t*.96,.1*m+.03)+smoothstep(t-.42,t,r)*step(r,t)*.42)*(1.-t*t);
        }else if(kind<7.5){
          float angle=abs(atan(p.x,p.y));
          float wave=pow(.5+.5*cos((r-t)*24.),3.)*smoothstep(t-.62,t,r)*step(r,t);
          a=wave*smoothstep(extra.y,extra.y-.1,angle)*(1.-t*.75);
        }else if(kind<8.5){
          // A cross of flat square flames, all on the same grid.
          vec2 q=floor(p*size/.19)*.19+.095;vec2 b=abs(q);
          float arm=step(b.x,extra.y)*step(b.y,size.y)+step(b.y,extra.y)*step(b.x,size.x);
          float heat=hash(q+floor(clock*14.))*.4+1.-t*1.35-.25*max(b.x,b.y)/size.x;
          a=step(.5,arm)*step(.12,heat)*step(max(b.x,b.y),size.x-.05);
          c=heat>.85?vec3(1.9,1.8,1.35):heat>.5?vec3(1.7,.85,.2):vec3(1.05,.2,.16);
        }else if(kind<9.5){
          vec2 q=p*4.;vec2 cell=floor(q);
          float dark=mod(cell.x+cell.y,2.);
          float when=length(cell+.5)*.055;
          float here=smoothstep(when,when+.12,extra.y);
          vec2 e=abs(fract(q)-.5);
          a=step(max(abs(p.x),abs(p.y)),1.)*here*t*step(max(e.x,e.y),.47);
          c=mix(vec3(.93,.82,.62),vec3(.2,.11,.17),dark);
        }else if(kind<10.5){
          a=smoothstep(1.,.9,r)*(.5+.5*(1.-r))+line(r,.93,.035)*.4;
        }else if(kind<11.5){
          // The lane somebody is about to charge down.
          float arrow=abs(p.x)*.55+fract(p.y*size.y*.55-clock*2.6);
          a=step(abs(p.x),1.)*(.16+.4*smoothstep(.42,.5,fract(arrow))*step(fract(arrow),.75))*smoothstep(1.,.75,p.y)+line(abs(p.x),.96,.05)*.6;
          a*=t;
        }else if(kind<12.5){
          float n=0.;for(int i=0;i<3;i++)n+=line(r,t-float(i)*.055,.022*m+.008)*(1.-float(i)*.28);
          a=n*(1.-t*.7)+smoothstep(t-.3,t,r)*step(r,t)*.12*(1.-t);
        }else if(kind<13.5){
          vec2 b=abs(p);float outer=max(b.x,b.y);
          a=line(outer,.93,.1)*step(.52,min(b.x,b.y));
        }else if(kind<14.5){
          vec2 b=abs(p);float outer=max(b.x,b.y);
          a=line(outer,.9,.07)+step(outer,.9)*(.12+.3*step(p.y*.5+.5,t));
        }else if(kind<15.5){
          float n=noise(vec2(atan(p.x,p.y)*2.1+extra.y*17.,extra.y*5.));
          a=smoothstep(.62+.36*n,.5+.34*n,r)*t*.7;
          c*=.7+.5*noise(p*4.+extra.y*13.);
        }else if(kind<16.5){
          // A star chart of somebody's files, and the line that is reading it.
          float band=floor(r*4.),angle=atan(p.x,p.y)/6.2831853+.5;
          float dash=step(.36,fract(angle*(10.+band*9.)+clock*.07*(mod(band,2.)*2.-1.)));
          float ink=line(fract(r*4.),.5,.1)*dash;
          vec2 g=abs(fract(p*4.)-.5);
          ink=max(ink,max(line(g.x,.5,.035),line(g.y,.5,.035))*.28);
          vec2 cell=floor(p*2.6+.3),e=abs(fract(p*2.6+.3)-.5);
          ink=max(ink,step(.5,hash(cell+extra.w))*line(max(e.x,e.y*1.8),.27,.075));
          float seen=step(p.y,t);
          c=mix(vec3(.014,.02,.04),hue.rgb*(.4+.75*seen),clamp(ink,0.,1.));
          c=mix(c,hue.rgb*1.2,line(r,.965,.05));
          c+=hue.rgb*2.4*line(p.y,t,.07)*step(-.99,t)*step(t,.99);
          a=step(r,1.)*step(p.y,-1.+2.*extra.y)*.92;
        }else if(kind<17.5){
          // Sixteen keys. The row and the column light up, and where they meet, more so.
          vec2 q=(p+1.)*2.,cell=floor(q),e=abs(fract(q)-.5);
          float key=1.-smoothstep(.1,.14,length(max(e-.31,0.)));
          float across=step(abs(cell.y-t),.5),down=step(abs(cell.x-extra.y),.5);
          c=mix(vec3(.012,.03,.07),vec3(.05,.11,.22),key);
          c=mix(c,hue.rgb*.5,key*max(across,down)*extra.w);
          c=mix(c,hue.rgb*1.7,key*across*down*extra.w);
          a=step(max(abs(p.x),abs(p.y)),1.)*mix(.72,.9,key);
        }else if(kind<18.5){
          // An office floor, with the lights on around the edge.
          vec2 cell=floor(p*3.);
          float edge=max(abs(p.x),abs(p.y));
          c=mix(vec3(.02,.02,.05),hue.rgb*.2+.02,mod(cell.x+cell.y,2.));
          c=mix(c,hue.rgb*1.5,line(edge,.96,.05));
          a=step(edge,t)*.9;
        }else if(kind<19.5){
          // A polaroid. It takes a moment to develop.
          vec2 b=abs(p);
          float paper=step(max(b.x,b.y),1.),hole=step(b.x,.85)*step(-.87,p.y)*step(p.y,.62);
          float tape=step(b.x,.25)*step(p.y,-.84);
          vec3 shot=mix(vec3(1.6),mix(vec3(.1,.13,.26),hue.rgb*.55,noise(p*1.7+extra.y*9.)),t);
          c=mix(vec3(.9,.86,.78),shot,hole);
          c=mix(c,vec3(1.,.42,.08),tape*.85);
          a=paper*mix(1.,.78,hole);
        }else if(kind<20.5){
          // One of four answers, with the time running out along the bottom.
          float d=length(max(abs(p)-.74,0.));
          c=mix(hue.rgb*(.75-.25*p.y),vec3(1.),line(d,.19,.055)*.9);
          c=mix(c,vec3(1.),step(abs(p.y-.74),.06)*step(abs(p.x),.66)*step(p.x,.66-1.32*t));
          a=(1.-smoothstep(.22,.26,d))*.9;
        }else if(kind<21.5){
          float n=noise(p*2.1+vec2(clock*.34,-clock*.21))*.66+noise(p*5.+vec2(-clock*.3,clock*.47))*.34;
          float edge=.88+.08*sin(atan(p.x,p.y)*5.+clock*1.2);
          c*=.55+.9*n;
          a=smoothstep(edge,edge-.4,r)*(.2+.62*n)+line(r,edge-.05,.06)*.55;
        }else if(kind<22.5){
          // A line of text with marching ants around it, and a handle on every corner.
          vec2 room=(1.-abs(p))*size;
          float along=room.x<room.y?p.y*size.y:p.x*size.x;
          float ants=(1.-smoothstep(.05,.075,min(room.x,room.y)))*step(.4,fract(along*2.2-clock*1.8));
          float grip=step(max(room.x,room.y),.2);
          float v=(p.y+1.)*extra.w,word=floor(v*1.25+extra.y*7.),cut=.72+.28*hash(vec2(word,extra.y));
          float text=step(.1,fract(v*1.25+extra.y*7.))*step(fract(v*1.25+extra.y*7.),cut)*step(abs(p.x)*size.x,.2)*step(.3,room.y);
          c=mix(c,vec3(1.5),max(max(grip,text*.85),t*.7));
          a=max(max(max(ants,grip),text*.92),.36+.34*t);
        }else if(kind<23.5){
          float edge=.86+.09*sin(atan(p.x,p.y)*6.+extra.y*20.+clock*.9);
          float crest=.5+.5*sin(p.y*8.-clock*4.2+3.4*noise(p*2.+extra.y*9.));
          c=mix(vec3(.012,.055,.075),vec3(.05,.2,.24),crest);
          c+=vec3(.62,.86,.8)*(smoothstep(.9,1.,crest)*.55+line(r,edge-.07,.08)*.5);
          a=smoothstep(edge,edge-.1,r)*t*.86;
        }else if(kind<24.5){
          // A card table: green felt, a gold line and a wooden edge.
          vec2 b=abs(p)*size-(size-.55);
          float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.55;
          c=mix(vec3(.01,.1,.055),vec3(.022,.19,.105),noise(p*size*9.))*(1.25-.5*length(p));
          c=mix(c,hue.rgb,(1.-smoothstep(.018,.034,abs(d+.32)))*.75);
          c=mix(c,mix(vec3(.3,.12,.05),vec3(.14,.05,.025),smoothstep(-.17,0.,d)),smoothstep(-.18,-.155,d));
          a=(1.-smoothstep(-.03,0.,d))*.95;
        }else if(kind<25.5){
          // An olive that fills up from the bottom.
          float up=-p.y,level=-1.+2.*t;
          float top=level+(.03*sin(p.x*7.+clock*3.4)+.018*sin(p.x*13.-clock*2.3))*step(t,.995);
          float full=1.-smoothstep(-.012,.012,up-top);
          vec3 flesh=mix(vec3(.2,.27,.012),vec3(.42,.5,.03),smoothstep(-.9,.9,up+.5*p.x));
          flesh+=vec3(.35,.4,.12)*smoothstep(.2,0.,length((p-vec2(-.42,-.36))*vec2(1.,.62)));
          c=mix(vec3(.012,.018,.006),flesh,full);
          c+=vec3(.6,.72,.2)*(1.-smoothstep(.0,.035,abs(up-top)))*step(.01,t);
          c=mix(c,vec3(.72,.86,.22),1.-smoothstep(.022,.046,abs(r-.95)));
          float hole=length((p-vec2(0.,-.66))*vec2(1.,1.35));
          c=mix(c,mix(vec3(.16,.03,.015),hue.rgb,full),1.-smoothstep(.17,.19,hole));
          c+=extra.y*vec3(.5,.55,.2);
          a=(1.-smoothstep(.97,.99,r))*mix(.9,.97,full);
        }else if(kind<26.5){
          // A record that's being cut. It's still bright where the needle has just been.
          float behind=fract(extra.y-atan(p.x,p.y)/6.2831853);
          c=vec3(.012,.007,.036)+hue.rgb*(.03+.05*sin(r*122.)+.36*pow(1.-behind,6.))*step(.36,r);
          c+=hue.rgb*(1.5*line(r,.965,.03)+.6*line(r,.36,.02));
          a=(1.-smoothstep(.985,1.,r))*.93;
        }else if(kind<27.5){
          // A cycle lane. The paint stays on the ground while the bike rides on.
          float along=extra.y+p.y*size.y,across=abs(p.x);
          float worn=noise(vec2(p.x*3.,along*2.4))*.5+noise(vec2(p.x*12.,along*10.))*.5;
          float white=max(step(.45,fract(along*.8))*(1.-smoothstep(.06,.09,across)),line(across,.88,.06));
          c=mix(hue.rgb*(.42+.5*worn),vec3(1.2,1.25,1.15),white*(.72+.28*worn));
          a=(1.-smoothstep(.95,.99,across))*smoothstep(-1.,-.1,p.y)*(1.-smoothstep(.94,1.,p.y))*t*mix(.7,.95,white);
        }else{
          // Somebody's place in a pixel office: a bell, a calendar, a star or a
          // chart, nine rows of nine. It lights up while they're busy.
          ivec2 cell=ivec2(floor((p*.5+.5)*13.)),at=cell-2;
          mat3 art=t<.5?mat3(16.,56.,124.,124.,124.,254.,511.,0.,16.):
            t<1.5?mat3(130.,511.,511.,257.,341.,257.,341.,257.,511.):
            t<2.5?mat3(16.,16.,56.,511.,254.,124.,124.,198.,130.):
            mat3(3.,3.,3.,59.,59.,59.,443.,443.,443.);
          float lit=0.;
          if(at.x>=0&&at.x<9&&at.y>=0&&at.y<9)lit=float((int(art[at.y/3][at.y%3]+.5)>>(8-at.x))&1);
          vec2 far=abs(vec2(cell)-6.);
          float edge=step(5.5,max(far.x,far.y));
          c=mix(hue.rgb*mix(.07,.4,extra.y),mix(hue.rgb,hue.rgb*1.2+.4,extra.y),max(lit,edge*.4));
          a=(1.-step(11.5,far.x+far.y))*mix(.5,.95,max(lit,extra.y*.3));
        }
        a*=hue.a;
        if(a<.004)discard;
        gl_FragColor=vec4(c*a,a*(1.-extra.z));
        #include <colorspace_fragment>
      }`
    }),
    4
  );
  let count = 0;
  return {
    mesh,
    begin() {
      count = 0;
    },
    // `t` is how far along it is, `k` and `m` are spare numbers and `shine` adds light.
    put(kind, x, y, z, w, d, yaw, r, gr, b, alpha, t = 0, k = 0, shine = 0, m = 0) {
      if (count >= most) return;
      data.set([x, y, z, yaw, w, d, kind, 0, r, gr, b, alpha, t, k, shine, m], count++ * stride);
    },
    end() {
      g.instanceCount = count;
      mesh.visible = count > 0;
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, count * stride);
      buffer.needsUpdate = true;
    }
  };
}

/* ---------------- sprites ---------------- */
export function sprites(art, most = 1400) {
  const g = quad(),
    { data, buffer, stride } = instances(g, most, { at: 4, span: 4, cell: 4, wash: 4 });
  const mesh = plain(
    g,
    new T.ShaderMaterial({
      ...blend,
      uniforms: { art: { value: art.texture } },
      vertexShader: `
      attribute vec4 at,span,cell,wash;
      varying vec2 spot;varying vec4 hue;varying float shine,inked;
      void main(){
        hue=wash;inked=step(3.5,span.z);
        float mode=span.z-4.*inked;shine=span.w;
        spot=cell.xy+(position.xy+.5)*cell.zw;
        float c=cos(at.w),s=sin(at.w);
        vec2 q=position.xy*span.xy;
        vec4 mv;
        if(mode<.5||mode>1.5){
          mv=viewMatrix*vec4(at.xyz,1.);
          mv.xy+=vec2(q.x*c-q.y*s,q.y*c+q.x*s);
        }else mv=viewMatrix*vec4(at.x+q.x*c-q.y*s,at.y,at.z-q.y*c-q.x*s,1.);
        // Numbers come a little closer, so nothing stands in front of them.
        if(mode>1.5)mv.xyz*=.93;
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader: `
      uniform sampler2D art;
      varying vec2 spot;varying vec4 hue;varying float shine,inked;
      void main(){
        vec4 ink=texture2D(art,spot);
        float a=ink.a*hue.a;
        if(a<.004)discard;
        vec3 c=mix(vec3(1.),ink.rgb,inked)*hue.rgb;
        gl_FragColor=vec4(c*a,a*(1.-shine));
        #include <colorspace_fragment>
      }`
    }),
    8
  );
  let count = 0;
  const { cells } = art;
  return {
    mesh,
    begin() {
      count = 0;
    },
    // mode 0 faces the camera, 1 lies flat, 2 is a number. 4 more keeps the
    // colours it was drawn with.
    put(cell, x, y, z, w, h, spin, r, gr, b, alpha = 1, shine = 0, mode = 0) {
      if (count >= most) return;
      const [u, v, du, dv] = typeof cell === 'string' ? cells[cell] : cell;
      data.set([x, y, z, spin, w, h, mode, shine, u, v, du, dv, r, gr, b, alpha], count++ * stride);
    },
    end() {
      g.instanceCount = count;
      mesh.visible = count > 0;
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, count * stride);
      buffer.needsUpdate = true;
    }
  };
}

/* ---------------- sparks that look after themselves ---------------- */
export function particles(art, clock, most = 2400) {
  const g = quad(),
    { data, buffer, stride } = instances(g, most, { start: 4, speed: 4, wash: 4, more: 4 });
  for (let i = 0; i < most; i++) data[i * stride + 3] = -99;
  g.instanceCount = most;
  const mesh = plain(
    g,
    new T.ShaderMaterial({
      ...blend,
      uniforms: { art: { value: art.texture }, clock },
      vertexShader: `
      attribute vec4 start,speed,wash,more;
      uniform float clock;
      varying vec2 spot;varying vec4 hue;varying float shine;
      void main(){
        float age=clock-start.w,t=age/speed.w;
        if(t<0.||t>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec3 at=start.xyz+speed.xyz*(1.-exp(-more.y*age))/more.y;
        at.y=max(.06,at.y-more.x*age*age*.5);
        vec4 mv=viewMatrix*vec4(at,1.);
        float spin=age*more.y*2.+start.x*9.,c=cos(spin),s=sin(spin);
        vec2 q=position.xy*wash.w*(1.-t*t);
        mv.xy+=vec2(q.x*c-q.y*s,q.y*c+q.x*s);
        gl_Position=projectionMatrix*mv;
        float n=floor(more.w+.5);
        spot=vec2(mod(n,16.)/16.,1.-(floor(n/16.)+1.)/16.)+(position.xy+.5)/16.;
        hue=vec4(wash.rgb,1.-t*t*t);shine=more.z;
      }`,
      fragmentShader: `
      uniform sampler2D art;
      varying vec2 spot;varying vec4 hue;varying float shine;
      void main(){
        float a=texture2D(art,spot).a*hue.a;
        if(a<.01)discard;
        gl_FragColor=vec4(hue.rgb*a,a*(1.-shine));
        #include <colorspace_fragment>
      }`
    }),
    8
  );
  let head = 0,
    from = 0,
    fresh = 0;
  const tint = new T.Color();
  return {
    mesh,
    burst(x, y, z, count, { color = '#fff', speed = 2.4, up = 2, size = 0.16, life = 0.6, fall = 7, drag = 2.2, shine = 0.7, cell = 'dot', spread = tau, angle = 0, bright = 1 } = {}) {
      tint.set(color).multiplyScalar(bright);
      for (let i = 0; i < count; i++) {
        const a = angle + (Math.random() - 0.5) * spread,
          v = speed * (0.35 + Math.random() * 0.75);
        data.set(
          [
            x + Math.sin(a) * 0.06, y, z + Math.cos(a) * 0.06, clock.value,
            Math.sin(a) * v, up * (0.3 + Math.random() * 0.9), Math.cos(a) * v, life * (0.55 + Math.random() * 0.6),
            tint.r, tint.g, tint.b, size * (0.6 + Math.random() * 0.7),
            fall, drag, shine, art.index[cell]
          ],
          head * stride
        );
        head = (head + 1) % most;
        fresh++;
      }
    },
    end() {
      if (!fresh) return;
      buffer.clearUpdateRanges();
      if (fresh >= most) buffer.addUpdateRange(0, most * stride);
      else if (from + fresh <= most) buffer.addUpdateRange(from * stride, fresh * stride);
      else {
        buffer.addUpdateRange(from * stride, (most - from) * stride);
        buffer.addUpdateRange(0, (from + fresh - most) * stride);
      }
      buffer.needsUpdate = true;
      from = head;
      fresh = 0;
    },
    clear() {
      for (let i = 0; i < most; i++) data[i * stride + 3] = -99;
      buffer.clearUpdateRanges();
      buffer.needsUpdate = true;
    }
  };
}

/* ---------------- cables, beams and waves ---------------- */
export function ribbons(most = 1600) {
  const stride = 9,
    data = new Float32Array(most * 6 * stride),
    buffer = new T.InterleavedBuffer(data, stride).setUsage(T.DynamicDrawUsage);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.InterleavedBufferAttribute(buffer, 3, 0));
  g.setAttribute('wash', new T.InterleavedBufferAttribute(buffer, 4, 3));
  g.setAttribute('side', new T.InterleavedBufferAttribute(buffer, 2, 7));
  const mesh = plain(
    g,
    new T.ShaderMaterial({
      ...blend,
      side: T.DoubleSide,
      vertexShader: `
      attribute vec4 wash;attribute vec2 side;
      varying vec4 hue;varying vec2 edge;
      void main(){hue=wash;edge=side;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: `
      varying vec4 hue;varying vec2 edge;
      void main(){
        float d=abs(edge.x),a=(1.-smoothstep(.35,1.,d))*hue.a;
        vec3 c=mix(hue.rgb,hue.rgb*1.6+vec3(.35),1.-smoothstep(0.,.42,d));
        gl_FragColor=vec4(c*a,a*(1.-edge.y));
        #include <colorspace_fragment>
      }`
    }),
    7
  );
  let count = 0;
  const forward = new T.Vector3(),
    along = new T.Vector3(),
    across = new T.Vector3(),
    tint = new T.Color();
  return {
    mesh,
    begin(camera) {
      count = 0;
      camera.getWorldDirection(forward);
    },
    // Points are [x, y, z]. Width can follow the line with a function of 0..1.
    line(points, width, color, alpha = 1, shine = 0.8, bright = 1) {
      tint.set(color).multiplyScalar(bright);
      const n = points.length;
      let lx = 0,
        ly = 0,
        lz = 0;
      for (let i = 0; i < n - 1; i++) {
        if (count >= most) return;
        const [ax, ay, az] = points[i],
          [bx, by, bz] = points[i + 1];
        along.set(bx - ax, by - ay, bz - az);
        if (along.lengthSq() < 1e-7) continue;
        across.crossVectors(along, forward).normalize();
        const w0 = (typeof width === 'function' ? width(i / (n - 1)) : width) / 2,
          w1 = (typeof width === 'function' ? width((i + 1) / (n - 1)) : width) / 2;
        // Share the corner with the segment before, so bends don't open up.
        const sx = i ? lx : ax + across.x * w0,
          sy = i ? ly : ay + across.y * w0,
          sz = i ? lz : az + across.z * w0;
        const px = 2 * ax - sx,
          py = 2 * ay - sy,
          pz = 2 * az - sz;
        const ex = bx + across.x * w1,
          ey = by + across.y * w1,
          ez = bz + across.z * w1,
          fx = bx - across.x * w1,
          fy = by - across.y * w1,
          fz = bz - across.z * w1;
        const o = count++ * 6 * stride;
        const put = (k, x, y, z, s) => {
          const at = o + k * stride;
          data[at] = x;
          data[at + 1] = y;
          data[at + 2] = z;
          data[at + 3] = tint.r;
          data[at + 4] = tint.g;
          data[at + 5] = tint.b;
          data[at + 6] = alpha;
          data[at + 7] = s;
          data[at + 8] = shine;
        };
        put(0, sx, sy, sz, 1);
        put(1, px, py, pz, -1);
        put(2, ex, ey, ez, 1);
        put(3, px, py, pz, -1);
        put(4, fx, fy, fz, -1);
        put(5, ex, ey, ez, 1);
        lx = ex;
        ly = ey;
        lz = ez;
      }
    },
    end() {
      g.setDrawRange(0, count * 6);
      mesh.visible = count > 0;
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, count * 6 * stride);
      buffer.needsUpdate = true;
    }
  };
}

// The word that Wiggy swings around, long enough to hold on to both ends.
export function wordRibbon(text = 'يـــــــــلا') {
  const steps = 26,
    canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  let size = 142;
  do ctx.font = `700 ${size}px "Geeza Pro", "Noto Naskh Arabic", "Segoe UI", system-ui, sans-serif`;
  while (ctx.measureText(text).width > 960 && (size -= 6) > 40);
  const wide = ctx.measureText(text).width;
  ctx.save();
  ctx.translate(512, 88);
  ctx.scale(970 / wide, 1);
  // Thick enough to read while it's swinging.
  ctx.lineWidth = 34;
  ctx.strokeStyle = '#c93a5b';
  ctx.strokeText(text, 0, 0);
  ctx.lineWidth = 7;
  ctx.strokeStyle = ctx.fillStyle = '#fff6df';
  ctx.strokeText(text, 0, 0);
  ctx.fillText(text, 0, 0);
  ctx.restore();
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const g = new T.BufferGeometry(),
    at = new T.Float32BufferAttribute(new Float32Array((steps + 1) * 6), 3).setUsage(T.DynamicDrawUsage),
    uv = [],
    index = [];
  for (let i = 0; i <= steps; i++) {
    uv.push(1 - i / steps, 0, 1 - i / steps, 1);
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  g.setAttribute('position', at);
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  const mesh = plain(g, new T.MeshBasicMaterial({ map: texture, transparent: true, side: T.DoubleSide, depthWrite: false, color: '#ffffff', fog: false }), 7);
  mesh.visible = false;
  // Follow the same points the bugs get hit by.
  const curve = new T.CatmullRomCurve3(Array.from({ length: 9 }, () => new T.Vector3()));
  const p = new T.Vector3(),
    q = new T.Vector3();
  return {
    mesh,
    place(points, y, high) {
      points.forEach((point, i) => curve.points[i].set(point.x, y + Math.sin(i * 0.9 + points[8].x) * 0.05, point.z));
      for (let i = 0; i <= steps; i++) {
        curve.getPoint(i / steps, p);
        curve.getTangent(i / steps, q);
        const l = Math.hypot(q.x, q.z) || 1,
          nx = (q.z / l) * high * 0.5,
          nz = (-q.x / l) * high * 0.5;
        at.setXYZ(i * 2, p.x + nx, p.y, p.z + nz);
        at.setXYZ(i * 2 + 1, p.x - nx, p.y + 0.12, p.z - nz);
      }
      at.needsUpdate = true;
      mesh.visible = true;
    }
  };
}
