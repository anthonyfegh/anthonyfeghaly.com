import { sites } from './grounds-layout.js';

export function groundsMap(element, visit, position) {
  const canvas = element.querySelector('canvas'),
    g = canvas.getContext('2d');
  const xx = (x) => 320 + x * 13.2,
    zz = (z) => 71 + z * 8.6;
  function route(points, width, color) {
    g.beginPath();
    points.forEach(([x, z], i) => (i ? g.lineTo(xx(x), zz(z)) : g.moveTo(xx(x), zz(z))));
    g.lineWidth = width;
    g.strokeStyle = color;
    g.lineJoin = g.lineCap = 'round';
    g.stroke();
  }
  function draw() {
    const pos = position();
    g.clearRect(0, 0, 640, 420);
    g.strokeStyle = '#c6c1a6';
    g.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.ellipse(80, 387, 80 + i * 11, 45 + i * 11, -0.26, 0, 2 * Math.PI);
      g.stroke();
      g.beginPath();
      g.ellipse(552, 0, 62 + i * 13, 36 + i * 9, 0.4, 0, 2 * Math.PI);
      g.stroke();
    }
    const paths = [
      [
        [-16, 8],
        [-5, 8],
        [-5, -6],
        [5, -6],
        [5, 8],
        [15, 8]
      ],
      [
        [-5, 8],
        [5, 8]
      ],
      [
        [0, 4],
        [0, 13],
        [-0.6, 20],
        [0.8, 28]
      ],
      [
        [-16, 12],
        [-16, 19],
        [15, 19],
        [15, 8]
      ],
      [
        [-11, 28],
        [0.8, 28],
        [10, 28],
        [10, 32]
      ]
    ];
    for (const [w, c] of [
      [11, '#baa98b'],
      [7, '#f8f2df']
    ])
      for (const path of paths) route(path, w, c);
    function rect(x, z, w, d, color) {
      g.fillStyle = color;
      g.fillRect(xx(x - w / 2), zz(z - d / 2), w * 13.2, d * 9.8);
    }
    rect(0, 1.9, 6.6, 3.8, '#b67c5f');
    rect(-17, 11.8, 4, 11, '#77958a');
    rect(17, 15.5, 1.3, 18, '#927957');
    rect(9.5, 32.4, 8.6, 3.7, '#b88d68');
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.arc(xx(-13 + (i % 3) * 2.1), zz(29 + Math.floor(i / 3) * 2.1), 10, 0, 2 * Math.PI);
      g.fillStyle = '#84946c';
      g.fill();
    }
    g.fillStyle = '#555c47';
    g.font = '17px Georgia';
    g.fillText('N', 17, 23);
    route(
      [
        [-22.4, 0.15],
        [-22.4, 1.9]
      ],
      2,
      '#777a5d'
    );
    if (pos) {
      g.beginPath();
      g.arc(xx(pos.x), zz(pos.z), 8, 0, 2 * Math.PI);
      g.fillStyle = '#9e4c39';
      g.fill();
      g.strokeStyle = '#fff5d9';
      g.lineWidth = 2;
      g.stroke();
    }
  }
  const labels = {
    patio: [0, 5.5],
    skills: [-16, 15],
    projects: [16, 19],
    garden: [-10, 32.5],
    library: [9.5, 35.8]
  };
  for (const button of element.querySelectorAll('button')) {
    const key = button.dataset.place,
      [x, z] = labels[key];
    button.style.left = xx(x) / 6.4 + '%';
    button.style.top = zz(z) / 4.2 + '%';
    button.setAttribute('aria-label', 'Visit ' + sites[key].name);
    button.onclick = () => {
      element.open = false;
      element.querySelector('summary').focus({ preventScroll: true });
      visit(key);
    };
  }
  element.addEventListener('toggle', () => {
    if (element.open) draw();
  });
  element.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      element.open = false;
      element.querySelector('summary').focus();
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (element.open && !element.contains(e.target)) element.open = false;
  });
  return draw;
}
