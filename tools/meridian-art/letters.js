// The fourteen letters of the name at the top of the site, each set the way its
// project sets its own name there (assets/home.css). An anomaly is one of these,
// on a block. Change a letter there, and change it here too.
const styles = [
  ['A', '#1a1517', '#e0608a', '400', 'ISerif', 1.04],
  ['n', '#1a1a1a', ['#27ff88', '#ff9ffc'], '700', 'Inter', 1],
  ['T', '#ffffff', '#14121c', '800', 'system-ui,"Avenir Next",sans-serif', 0.8, frame],
  ['H', '#0a0c10', '#f0c060', 'italic 400', 'ISerif', 1.04],
  [olive, '#fafaf7'],
  ['N', '#6c63ff', '#ffffff', '900', 'Inter', 0.92],
  [pixels, '#000000'],
  ['F', '#000066', '#ffffff', '800', 'Manrope', 0.96, dot],
  ['E', '#f3ebdb', '#c84a2f', '700', 'Caveat', 1.1, tape],
  ['G', '#0d0d0f', '#f59e0b', '400', 'ISerif', 1.04],
  ['H', '#06090f', '#56e1f0', '300', 'Inter', 0.94],
  ['A', '#c8371f', '#ffffff', '800', 'Manrope', 0.92],
  ['L', '#0e1512', '#3e8fe8', '800', 'Bricolage', 0.98],
  ['Y', '#ff94a6', '#000000', '700', '"Helvetica Neue",Arial,sans-serif', 0.92]
];

function round(x, X, Y, rx, ry, turn, fill) {
  x.beginPath();
  x.ellipse(X, Y, rx, ry, turn, 0, 2 * Math.PI);
  x.fillStyle = fill;
  x.fill();
}
function frame(x, s) {
  x.strokeStyle = '#ff3d8b';
  x.lineWidth = s * 0.05;
  x.strokeRect(s * 0.13, s * 0.13, s * 0.74, s * 0.74);
}
function dot(x, s) {
  round(x, s * 0.82, s * 0.17, s * 0.085, s * 0.085, 0, '#ffb000');
}
function tape(x, s) {
  x.translate(s * 0.5, s * 0.05);
  x.rotate(-0.05);
  x.fillStyle = '#ffb13dbf';
  x.fillRect(-s * 0.24, -s * 0.06, s * 0.48, s * 0.12);
}
function olive(x, s) {
  const p = new Path2D('M26 0L13 22.5L-13 22.5L-26 0L-13 -22.5L13 -22.5Z');
  x.translate(s / 2, s / 2);
  x.scale(s / 76, s / 76);
  x.fillStyle = x.strokeStyle = '#a6be39';
  x.lineWidth = 10;
  x.lineJoin = 'round';
  x.fill(p);
  x.stroke(p);
  round(x, -2, 2, 16, 20, -0.244, '#ffffff');
  round(x, 9, -11, 4.6, 7, 0.61, '#f1502f');
}
function pixels(x, s) {
  const q = s * 0.112;
  x.fillStyle = '#eeff00';
  // Seven rows, and a bit for each of the five columns.
  [0b10001, 0b10001, 0b01010, 0b00100, 0b00100, 0b00100, 0b00100].forEach((row, r) => {
    for (let c = 0; c < 5; c++) if (row & (16 >> c)) x.fillRect(s / 2 + (c - 2.5) * q, s / 2 + (r - 3.5) * q, q * 0.9, q * 0.9);
  });
}

const fonts = {
  Bricolage: ['BricolageGrotesque-normal', { weight: '200 800' }],
  Inter: ['Inter-normal', { weight: '100 900' }],
  Caveat: ['Caveat-normal', { weight: '400 700' }],
  Manrope: ['Manrope-normal', { weight: '200 800' }]
};
let loading;
const load = () =>
  (loading ??= Promise.all(
    [...Object.entries(fonts), ['ISerif', ['InstrumentSerif-normal', {}]], ['ISerif', ['InstrumentSerif-italic', { style: 'italic' }]]].map(async ([family, [name, more]]) =>
      document.fonts.add(await new FontFace(family, `url(/assets/fonts/${name}.woff2)`, more).load())
    )
  ));

// Letter n of the name, as a square canvas.
export async function letter(n, s = 1024) {
  await load();
  const canvas = Object.assign(document.createElement('canvas'), { width: s, height: s }),
    x = canvas.getContext('2d'),
    [ch, paper, ink, style, family, size, more] = styles[n];
  x.fillStyle = paper;
  x.fillRect(0, 0, s, s);
  if (n === 11) {
    x.fillStyle = '#8d2413';
    x.fillRect(0, 0, s * 0.1, s);
    x.fillRect(s * 0.84, 0, s * 0.045, s);
  }
  if (typeof ch === 'function') {
    ch(x, s);
    return canvas;
  }
  x.font = style.replace(/\d+$/, (w) => `${w} ${s * size}px ${family}`);
  x.textAlign = 'center';
  const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = x.measureText(ch);
  x.fillStyle = ink;
  if (Array.isArray(ink)) {
    x.fillStyle = x.createLinearGradient(s * 0.2, s * 0.25, s * 0.8, s * 0.8);
    ink.forEach((c, i) => x.fillStyle.addColorStop(i, c));
  }
  x.fillText(ch, s / 2, s / 2 + (up - down) / 2);
  more?.(x, s);
  return canvas;
}
