import { roomLeaf } from './cottage-map.js';
import { outsideStep } from './cottage-plan.js';
import { games, sites } from './grounds-layout.js';
import { floorRoute } from './walk-floor.js';
import { stampBook } from './postage.js';
import { walkGuide } from './walk-guide.js';

const width = 700,
  height = 500,
  xx = (x) => 350 + x * 14.77,
  zz = (z) => 90 + z * 9.39;
const green = '#294c47',
  gold = '#e5b870',
  cream = '#fff0ce',
  red = '#aa4233',
  walnut = '#734434',
  tau = Math.PI * 2;
const labels = {
  patio: [0, 5.48],
  skills: [-15.31, 15.31],
  projects: [15, 18.6],
  garden: [-11.84, 33.67],
  library: [11.72, 33.9],
  lookout: [0, 39.16]
};

// A small illustrated field map. Buildings are drawn once, with the current
// bearing and walkable route overprinted when the visitor picks a destination.
function artwork() {
  const page = document.createElement('canvas');
  page.width = width * 2;
  page.height = height * 2;
  const g = page.getContext('2d');
  g.scale(2, 2);
  let seed = 273;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  function rect(x, y, w, h, tint) {
    g.fillStyle = tint;
    g.fillRect(x, y, w, h);
  }
  function disk(x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
  }
  function line(points, w, c, fill = false) {
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineJoin = g.lineCap = 'round';
    if (fill) {
      g.fillStyle = fill;
      g.closePath();
      g.fill();
    }
    g.stroke();
  }
  function tree(x, y, s, kind) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = '#77563729';
    g.beginPath();
    g.ellipse(-3, 4, 10, 3, -0.25, 0, tau);
    g.fill();
    rect(-1, -10, 2.4, 15, walnut);
    if (kind === 1) {
      line(
        [
          [-5, -6],
          [-1, -28],
          [2, -22],
          [5, -5],
          [0, -3]
        ],
        1,
        green,
        '#30574c'
      );
      line(
        [
          [-3, -7],
          [-1, -23],
          [0.5, -8]
        ],
        1,
        '#76814b',
        '#76814b'
      );
    } else {
      disk(2, -7, 9, '#496950');
      disk(-3, -8, 8, '#71874d');
      disk(0, -14, 7, '#71874d');
      disk(-3, -15, 4, '#a1a654');
      disk(-6, -9, 4, '#a1a654');
      if (kind === 2) for (let i = 0; i < 5; i++) disk(-6 + rand() * 12, -15 + rand() * 9, 2.26, '#ffb048');
    }
    g.restore();
  }
  rect(0, 0, width, height, '#eddbad');
  for (let i = 0; i < 98; i++) {
    const x = rand() * width,
      y = rand() * height;
    disk(x, y, rand() * 42, rand() > 0.5 ? '#ae9a5215' : '#fff7dd2b');
  }
  for (const s of [-1, 1]) {
    const x = s > 0 ? 700 : 0;
    for (let i = 0; i < 5; i++) {
      g.strokeStyle = '#aa8b506b';
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(x, -8, 174 + i * 11, 71 + i * 10, s * -0.17, 0, tau);
      g.stroke();
    }
  }
  // The paths use the same coordinates as the walkable courtyards.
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
      [-0.42, 19.5],
      [0.09, 33.7]
    ],
    [
      [-16, 8],
      [-16, 19.5],
      [14.5, 19.5],
      [14.5, 8]
    ],
    [
      [-10, 19.5],
      [-10, 28.2],
      [10.4, 28.2],
      [10.4, 19.5]
    ]
  ];
  for (const [w, c] of [
    [16, '#a08158'],
    [14, '#ffefd0'],
    [10, '#f8eaca']
  ])
    for (const path of paths)
      line(
        path.map(([x, z]) => [xx(x), zz(z)]),
        w,
        c
      );
  for (let i = 0; i < 6; i++)
    line(
      [
        [0, 40 + i * 11],
        [22, 14 + i * 11],
        [48, 40 + i * 11],
        [77, 21 + i * 11],
        [103, 40 + i * 11],
        [136, 0 + i * 11],
        [167, 36 + i * 11],
        [205, 21 + i * 11],
        [241, 38 + i * 11]
      ],
      1.2,
      '#ac8c5782'
    );
  for (let i = 0; i < 150; i++) {
    const x = rand() * width,
      y = rand() * height;
    if (
      x < 26 ||
      x > 673 ||
      y < 18 ||
      (Math.abs(x - 350) > 105 && Math.abs(x - 350) < 158 && y < 149) ||
      (y > 341 && y < 412 && Math.abs(x - 350) > 289)
    )
      tree(x, y, 0.49 + 0.48 * rand(), i % 3);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) tree(350 + s * (61 + rand() * 36), 178 + i * 13, 0.72 + rand() * 0.45, i % 2);
    for (let j = 0; j < 4; j++) tree(350 + s * (125 + j * 11), 310 + rand() * 24, 0.91 + rand() * 0.44, 2);
    for (let j = 0; j < 3; j++) tree(350 + s * (92 + j * 15), 54 + rand() * 19, 1, 1);
  }
  for (let i = 0; i < 6; i++) {
    const x = i * 149 - 44;
    for (let j = 0; j < 2; j++)
      line(
        [
          [x, 440 + j * 12],
          [x + 69, 423 + j * 12],
          [x + 146, 446 + j * 12]
        ],
        1.7,
        '#438a88'
      );
  }
  g.beginPath();
  g.moveTo(0, 429);
  g.quadraticCurveTo(180, 446, 350, 421);
  g.quadraticCurveTo(420, 417, 700, 438);
  g.lineTo(700, 500);
  g.lineTo(0, 500);
  g.fillStyle = '#6bafaa';
  g.fill();
  for (let i = 0; i < 118; i++) {
    const x = rand() * width,
      y = 442 + rand() * 55;
    line(
      [
        [x, y],
        [x + rand() * 17, y]
      ],
      1.8,
      rand() < 0.52 ? '#468989' : '#acd5bb'
    );
  }
  // A small lateen sail on each side of the landing.
  for (const x of [105, 567]) {
    line(
      [
        [x, 463],
        [x + 4, 470],
        [x + 35, 470],
        [x + 41, 463]
      ],
      1,
      walnut,
      red
    );
    line(
      [
        [x + 21, 437],
        [x + 4, 459],
        [x + 20, 459]
      ],
      1,
      walnut,
      cream
    );
    line(
      [
        [x + 24, 440],
        [x + 36, 460],
        [x + 24, 459]
      ],
      1,
      walnut,
      gold
    );
  }
  function vignette(key, draw) {
    const [x, z] = labels[key];
    g.save();
    g.translate(xx(x), zz(z) - 21);
    g.fillStyle = '#5e402d4a';
    g.beginPath();
    g.ellipse(1, -4, 69, 11, 0, 0, tau);
    g.fill();
    draw();
    g.restore();
  }
  vignette('patio', () => {
    for (const s of [-1, 1]) {
      tree(s * 72, 2, 1.52, 1);
      tree(s * 56, 1, 1.53, 0);
    }
    rect(-52, -53, 104, 51, walnut);
    rect(-50, -45, 100, 41, '#ffe9b6');
    rect(-12, -34, 24, 31, green);
    disk(0, -32, 12, green);
    rect(-1, -39, 2, 36, '#477464');
    for (const s of [-1, 1]) {
      const x = s * 32;
      rect(x - 13, -34, 26, 23, '#4e8174');
      rect(x - 7, -34, 14, 23, walnut);
      rect(x - 5, -32, 10, 19, '#ffbd5d');
      for (let j = 0; j < 11; j++)
        disk(s * (48 - rand() * 12), -46 + rand() * 29, 3.8, rand() < 0.6 ? '#b93449' : '#8c344c');
    }
    rect(-30, -75, 11, 21, red);
    line(
      [
        [-60, -46],
        [-35, -66],
        [35, -66],
        [60, -46]
      ],
      2,
      walnut,
      '#c85738'
    );
    for (let i = -5; i <= 5; i++)
      line(
        [
          [i * 6, -64],
          [i * 9, -47]
        ],
        1.9,
        '#f1925f'
      );
    rect(-56, -46, 112, 3, walnut);
  });
  vignette('skills', () => {
    rect(-64, -60, 128, 56, green);
    rect(-59, -51, 118, 46, '#41736b');
    for (let i = -3; i <= 3; i++) {
      const x = i * 16;
      rect(x - 7, -18, 14, 11, red);
      rect(x - 6, -15, 12, 1.4, gold);
      line(
        [
          [x, -24],
          [x + 4, -40]
        ],
        3,
        cream
      );
      line(
        [
          [x - 1, -40],
          [x + 8, -38]
        ],
        4,
        cream
      );
    }
    line(
      [
        [-73, -56],
        [0, -85],
        [73, -56]
      ],
      3,
      green,
      '#4e9690'
    );
    rect(-70, -57, 140, 5, gold);
    disk(-43, 0, 8, '#353733');
    disk(-43, 0, 4, '#75664d');
    disk(-25, 0, 8, '#353733');
    disk(-25, 0, 4, '#75664d');
  });
  vignette('projects', () => {
    rect(-76, -50, 152, 45, walnut);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) {
          rect(s * 54 + i * 11 - 16, -45 + j * 13, 8, 10, [gold, cream, red, '#569795'][(i + j) % 4]);
        }
    rect(-40, -63, 80, 60, red);
    rect(-33, -45, 66, 34, green);
    line(
      [
        [-6, -38],
        [-6, -18],
        [11, -28]
      ],
      1,
      cream,
      gold
    );
    rect(-49, -57, 98, 9, walnut);
    for (let i = -6; i <= 6; i++) disk(i * 7, -52, 2.39, '#ffde81');
    rect(-30, -77, 60, 18, green);
    for (let i = -2; i <= 2; i++) {
      disk(i * 12, -68, 4, gold);
      disk(i * 12, -68, 1.7, green);
    }
  });
  vignette('library', () => {
    rect(-65, -57, 130, 54, walnut);
    rect(-63, -55, 126, 49, cream);
    disk(0, -53, 32, green);
    for (let i = -2; i <= 2; i++)
      line(
        [
          [0, -84],
          [i * 13, -55]
        ],
        1.6,
        gold
      );
    disk(0, -85, 4, gold);
    for (let i = -1; i <= 1; i++) {
      const x = i * 40;
      rect(x - 16, -32, 32, 27, green);
      disk(x, -31, 16, green);
      for (let j = 0; j < 6; j++) rect(x - 13 + j * 4.5, -27, 3, 19, [gold, red, cream][j % 3]);
      rect(x - 14, -19, 28, 2, walnut);
    }
    rect(-69, -56, 138, 7, green);
    rect(-65, -50, 130, 3, gold);
  });
  vignette('garden', () => {
    for (const s of [-1, 1]) {
      tree(s * 42, -15, 1.87, 2);
      tree(s * 67, -3, 1.267, 1);
      g.beginPath();
      g.moveTo(0, -44);
      g.quadraticCurveTo(s * 21, -49, s * 20, -18);
      g.strokeStyle = '#34999c';
      g.lineWidth = 4;
      g.stroke();
    }
    for (const [y, r, c] of [
      [-13, 40, walnut],
      [-17, 40, cream],
      [-18, 34, '#5fc7bf'],
      [-19, 20, green],
      [-41, 14, green]
    ]) {
      g.beginPath();
      g.ellipse(0, y, r, r * 0.244, 0, 0, tau);
      g.fillStyle = c;
      g.fill();
    }
    rect(-4, -41, 8, 24, gold);
    disk(0, -49, 5, green);
  });
  for (let i = 0; i < 5000; i++) rect(rand() * width, rand() * height, rand() * 1.7 + 1, 1.2, '#663f2415');
  return page;
}

export function groundsMap(element, visit, position, visitPose, others) {
  const canvas = element.querySelector('canvas'),
    g = canvas.getContext('2d');
  const summary = element.querySelector('summary');
  const guide = walkGuide(element);
  const pages = element.querySelectorAll('.plan-heading button[aria-controls]');
  const objects = element.querySelector('.stamp-book'),
    plan = element.querySelector('.plan-drawing');
  const room = element.querySelector('#walk-room'),
    drawRoom = roomLeaf(element, enter);
  const keyText = element.querySelector('.plan-key span');
  const palace = element.closest('#palace');
  const status = element.querySelector('.map-action');
  const buttons = [...element.querySelectorAll('[data-place]')];
  let page,
    aim,
    seen = 0;
  function draw(key) {
    if (!element.open) return;
    const here = position(),
      people = others();
    aim = key;
    seen = people.length;
    if (!room.hidden) {
      drawRoom(here, people);
      status.textContent = here?.room === 'cottage' ? 'Choose an object' : 'Visit the sitting room';
      return;
    }
    if (plan.hidden) return;
    page ??= artwork();
    const pos = here?.room === 'cottage' ? outsideStep : here || { x: 0.26, z: 22.82, yaw: -0.13 };
    const still = element.closest('.still');
    status.textContent = key ? 'Visit ' + sites[key].name : still ? 'Choose a view' : 'Choose where to walk';
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(page, 0, 0);
    g.scale(2, 2);
    if (key && !still) {
      const route = floorRoute('patio', pos, visitPose(key), true) || [];
      g.beginPath();
      g.moveTo(xx(pos.x), zz(pos.z));
      for (const p of route) g.lineTo(xx(p.x), zz(p.z));
      g.strokeStyle = red;
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.setLineDash([3, 8]);
      g.stroke();
      g.setLineDash([]);
    }
    // Everybody else is a light in their own colour. Whoever's inside is on the house.
    for (const { x, z, light } of people)
      for (const [r, tint, alpha] of [[15, light, 0.4], [8.5, '#263b38', 1], [6.5, light, 1]]) {
        g.globalAlpha = alpha;
        g.fillStyle = tint;
        g.beginPath();
        g.arc(xx(x), zz(z), r, 0, tau);
        g.fill();
      }
    g.globalAlpha = 1;
    g.save();
    g.translate(xx(pos.x), zz(pos.z));
    g.rotate(pos.yaw);
    g.fillStyle = red;
    g.strokeStyle = cream;
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(0, -21);
    g.lineTo(12, 11);
    g.lineTo(0, 7);
    g.lineTo(-12, 11);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
  function close() {
    element.open = false;
    summary.focus({ preventScroll: true });
  }
  function enter(key, object) {
    close();
    visit(key, object);
    element.parentElement.querySelector('.walk-track')?.focus({ preventScroll: true });
  }
  function describe(where) {
    if (!objects.hidden) status.textContent = where || '';
  }
  function showPage(page) {
    if (!palace.hasAttribute('data-free-walk') && page !== room) page = plan;
    for (const leaf of [plan, objects, guide, room]) leaf.hidden = leaf !== page;
    element.toggleAttribute(
      'data-objects',
      page === objects || (page === room && position()?.room !== 'cottage')
    );
    keyText.parentElement.hidden = page === guide;
    keyText.textContent =
      page === objects
        ? 'Pick a stamp to walk there'
        : page === room && position()?.room !== 'cottage'
          ? 'Inside the house'
          : 'You’re here';
    for (const tab of pages)
      tab.setAttribute('aria-pressed', String(tab.getAttribute('aria-controls') === page.id));
    if (page === objects) describe();
    else draw();
  }
  for (const tab of pages)
    tab.onclick = () => showPage(element.querySelector('#' + tab.getAttribute('aria-controls')));
  stampBook(objects, (pose) => enter(null, pose), describe);
  // The games aren't places on the plan. Their labels walk you there and start
  // them, and hang over the building they belong to.
  const above = { dawn: [games.dawn.pose.x - 1.1, 0.5], meridian: [labels.projects[0], 4.6] };
  for (const button of element.querySelectorAll('.plan-game')) {
    const id = button.dataset.game,
      [x, z] = above[id],
      { site, pose } = games[id];
    button.style.left = (xx(x) / width) * 100 + '%';
    button.style.top = (zz(z) / height) * 100 + '%';
    button.onclick = () => enter(site, { ...pose, play: id });
  }
  new MutationObserver(() => {
    if (plan.hidden) showPage(plan);
  }).observe(palace, { attributes: true, attributeFilter: ['data-free-walk'] });
  for (const button of buttons) {
    const key = button.dataset.place,
      [x, z] = labels[key];
    button.style.left = (xx(x) / width) * 100 + '%';
    button.style.top = (zz(z) / height) * 100 + '%';
    button.setAttribute('aria-label', 'Visit ' + sites[key].name);
    button.onclick = () => enter(key);
    button.onpointerenter = button.onfocus = () => draw(key);
    button.onpointerleave = button.onblur = () => draw();
  }
  // The illustrated façades and their typeset labels are both targets.
  let preview = null;
  function nearest(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * width) / rect.width,
      y = ((e.clientY - rect.top) * height) / rect.height;
    return Object.keys(labels).find((key) => {
      const [a, b] = labels[key],
        dy = y - zz(b);
      return Math.abs(x - xx(a)) < 78 && dy > (key === 'lookout' ? -47 : -105) && dy < 20;
    });
  }
  canvas.onpointermove = (e) => {
    const key = nearest(e);
    if (key === preview) return;
    preview = key;
    canvas.style.cursor = key ? 'pointer' : 'default';
    draw(key);
  };
  canvas.onpointerleave = () => {
    preview = null;
    draw();
  };
  canvas.onclick = (e) => {
    const key = nearest(e);
    if (key) enter(key);
  };
  element.querySelector('.map-close').onclick = close;
  // The others walk on while I'm looking at it.
  let watch;
  element.addEventListener('toggle', () => {
    clearInterval(watch);
    if (element.open) watch = setInterval(() => (seen || others().length) && draw(aim), 120);
  });
  element.addEventListener('toggle', () => {
    if (element.open)
      showPage(
        !guide.hidden ? guide : position()?.room === 'cottage' ? room : objects.hidden ? plan : objects
      );
    else if (!guide.hidden) showPage(plan);
  });
  document.addEventListener('keydown', (e) => {
    if (
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.repeat ||
      element.hidden ||
      document.querySelector('dialog[open],.mode-curtain')
    )
      return;
    if (e.key === 'Escape' && element.open) {
      close();
      e.preventDefault();
    }
    if (e.key === '?' && palace.hasAttribute('data-free-walk')) {
      if (element.open && !guide.hidden) close();
      else {
        element.open = true;
        showPage(guide);
        element.querySelector('[aria-controls="walk-guide"]').focus({ preventScroll: true });
      }
      e.preventDefault();
    }
    if (e.key.toLowerCase() === 'm' && !e.target.closest('input,textarea,[contenteditable]')) {
      if (element.open) close();
      else {
        element.open = true;
        summary.focus({ preventScroll: true });
      }
      e.preventDefault();
    }
  });
  // Let the closed state take effect after the ground's own click handler.
  // Dismissing the map should never also start a walk.
  document.addEventListener('click', (e) => {
    if (element.open && !element.contains(e.target)) element.open = false;
  });
  return draw;
}
