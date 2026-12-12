import * as T from './vendor/three.module.min.js';
import { prints, columns } from './print-index.js';
import { panel } from './room-surfaces.js';
import { displayPose, displaySlot } from './grounds-layout.js';
import { seeded } from './geometry.js';
import { brass, bronze, ink, groupAt, paintSurface, tau } from './village-kit.js';
import { bind, labels, cropPanel } from './venue.js';

const crimson = '#aa2d33',
  berry = '#69263c',
  gold = '#ffc565',
  teal = '#146065',
  midnight = '#132336';
const rows = Math.ceil(prints.length / columns);
const serial = (i) => String(i + 1).padStart(2, '0');

function circle(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
}

function star(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      d = i % 2 ? r * 0.24 : r;
    g.lineTo(x + Math.sin(a) * d, y + Math.cos(a) * d);
  }
  g.closePath();
  g.fill();
}

function marquee({ b, lit, root, glow, pool }) {
  // A stepped proscenium, a cantilevered scalloped canopy and two bulb chases.
  b.box(0, 2.1, -0.28, 5.55, 4.2, 0.56, berry);
  for (const s of [-1, 1]) {
    b.box(s * 2.568, 1.92, 0.22, 0.46, 3.83, 0.56, teal);
    for (let i = 0; i < 3; i++) {
      const x = s * (2.44 + i * 0.143);
      b.box(x, 2.57, 0.246, 0.13, 4.76 - i * 0.29, 0.61, i % 2 ? berry : crimson);
      lit.box(x, 2.69, 0.562, 0.026, 4.14 - i * 0.28, 0.018, i % 2 ? '#ff8b38' : '#ffce87');
    }
    b.box(s * 2.57, 0.25, 0.3, 0.5, 0.5, 0.79, bronze);
    b.box(s * 2.57, 0.51, 0.31, 0.52, 0.057, 0.813, brass);
    b.box(s * 2.57, 3.92, 0.32, 0.5, 0.105, 0.73, gold);
    b.box(s * 2.57, 3.38, 0.32, 0.5, 0.105, 0.73, gold);
    glow(s * 2.51, 3.72, 0.69, 2.68, '#ff5533', 0.44);
    pool(s * 2.33, 0.68, 2.79, 4.3, '#ff4930', 0.95);
  }
  b.box(0, 3.46, 0.38, 5.96, 0.29, 1.65, teal);
  for (const [y, c] of [
    [3.295, brass],
    [3.525, crimson],
    [3.65, brass]
  ])
    b.box(0, y, 0.395, 6.03, 0.076, 1.71, c);
  for (const y of [3.325, 3.62]) lit.box(0, y, 1.261, 5.94, 0.027, 0.02, '#ffc056');
  for (let i = -16; i <= 16; i++) {
    const x = i * 0.176;
    lit.lump(x, 3.467, 1.22, 0.047, 0.047, 0.051, i % 2 ? '#ffe7a4' : '#fff9cf');
    if (i % 3 === 0) glow(x, 3.467, 1.26, 0.73, '#ff8e25', 0.68);
  }
  const header = paintSurface(1536, 370, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0c2431');
    bg.addColorStop(0.4, '#0f4b51');
    bg.addColorStop(1, '#0b2836');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffba5d';
    g.lineWidth = 5;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = '#ff522e';
    g.shadowBlur = 25;
    g.fillStyle = '#ffdb83';
    g.font = 'bold 255px "Caveat", cursive';
    g.save();
    g.translate(w / 2, h * 0.46);
    g.rotate(-0.048);
    for (let k = 0; k < 2; k++) g.fillText('Cinema', 0, 0, 840);
    g.restore();
    g.shadowBlur = 8;
    g.font = '600 35px Inter, sans-serif';
    g.fillStyle = '#fff4c8';
    g.fillText('P  R  O  J  E  C  T  S', w / 2, h * 0.86);
    g.fillStyle = '#ffaa54';
    for (const x of [180, w - 180]) {
      star(g, x, h * 0.48, 84, '#ffbd55');
      for (const y of [110, 256]) star(g, x + (x < w / 2 ? 108 : -108), y, 29, '#ffe5a7');
    }
  });
  const sign = panel(root, header, 0, 4.226, 1.173, 4.61, 1.11, 0, false);
  sign.material.color.setScalar(1.48);
  b.box(0, 4.22, 0.629, 4.78, 1.23, 1.055, crimson);
  for (let i = 0; i < 5; i++) {
    b.box(0, 4.87 + 0.083 * i, 0.51, 4.48 - i * 0.46, 0.081, 0.58, i % 2 ? teal : brass);
    if (!(i % 2)) lit.box(0, 4.88 + 0.083 * i, 0.808, 4.46 - i * 0.46, 0.023, 0.042, '#ffcd72');
  }
  for (const s of [-1, 1]) {
    b.box(s * 1.52, 1.72, 0.17, 1.53, 3.2, 0.33, berry);
    for (let i = 0; i < 12; i++) {
      const x = s * (1.71 + i * 0.067);
      b.cylinder(x, 1.754, 0.385 + 0.031 * Math.sin(i), 0.053, 0.062, 3.097, i % 2 ? crimson : '#80223b', 8);
    }
    for (let i = 0; i < 4; i++)
      b.box(0, 0.098 + i * 0.054, 0.15, 4.93, 0.059, 1.04 - 0.12 * i, i % 2 ? brass : crimson);
  }
  pool(0, 1.02, 3.78, 5.49, '#ffca91', 0.94);
}

function frames(venue, entries, source, open) {
  const { root, b, lit, glow, pool, shade } = venue;
  const wing = Math.ceil(entries.length / 6),
    pitch = 6.63 / wing;
  for (const s of [-1, 1]) {
    const x = s * 6.112;
    b.box(x, 1.68, -0.168, 7.045, 3.36, 0.41, teal);
    b.box(x, 1.655, 0.076, 6.78, 2.876, 0.088, midnight);
    b.box(x, 0.169, 0.087, 7.08, 0.343, 0.575, bronze);
    b.box(x, 0.396, 0.104, 7.053, 0.075, 0.583, brass);
    b.box(x, 3.241, 0.1, 7.08, 0.238, 0.58, crimson);
    b.box(x, 3.39, 0.036, 7.11, 0.1, 0.79, bronze);
    lit.box(x, 3.215, 0.411, 7.03, 0.034, 0.023, '#ffb251');
    for (let i = 0; i <= wing; i++) {
      const dx = s * (2.79 + i * pitch);
      b.box(dx, 1.75, 0.141, 0.032, 2.652, 0.051, '#b8814b');
      if (i % 2 !== 0) continue;
      b.rod([dx, 3.36, 0], [dx, 3.73, 0.563], 0.032, brass);
      b.cylinder(dx, 3.643, 0.57, 0.066, 0.235, 0.133, teal);
      lit.cylinder(dx, 3.563, 0.57, 0.204, 0.204, 0.036, '#ffeabe');
      glow(dx, 3.556, 0.57, 1.23, '#ffc467', 0.6);
      pool(dx, 0.43, 2.52, 3.36, '#ffbb69', 0.9);
    }
    for (let i = 0; i < 4; i++) {
      const y = 0.404 + i * 0.884;
      b.box(x, y, 0.129, 6.653, 0.086, 0.084, ink);
      for (let j = 0; j < 57; j++) b.box(s * (2.849 + j * 0.116), y, 0.179, 0.057, 0.033, 0.016, brass);
    }
    for (const y of [0.23, 3.31]) b.box(x, y, 0.404, 7.16, 0.038, 0.046, brass);
    b.box(s * 9.592, 1.731, 0.09, 0.221, 3.486, 0.654, teal);
    lit.box(s * 9.585, 1.856, 0.424, 0.032, 3.055, 0.019, '#ffbd55');
    shade(x, 0.048, 5.53, 0.61, 0.8);
  }
  const label = labels(entries.length, 480, 88, (g, w, h, i) => {
    g.fillStyle = '#151d2b';
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffe2a0';
    g.font = '600 43px Inter, sans-serif';
    g.fillText(entries[i].dataset.name, w * 0.5, h * 0.533, w - 29);
  });
  entries.forEach((article, i) => {
    const { x, y } = displaySlot('projects', i, entries.length);
    const group = groupAt(root, x, y, 0.197);
    b.box(x, y, 0.133, pitch - 0.055, 0.788, 0.094, '#d8a860');
    const index = prints.indexOf(article.id);
    const p = panel(group, source[i], 0, 0.076, 0, pitch - 0.085, 0.593, 0, false);
    // Keep the illustration part of the share print. Typeset the name at the
    // bottom, so a walk along the strip works even for tiny or very long titles.
    cropPanel(p, index < 0 ? 1 : columns, index < 0 ? 1 : rows, Math.max(0, index), 0.008, 0.627, 0.04, 0.92);
    p.material.color.setScalar(0.91);
    label(group, i, 0, -0.295, 0.002, pitch - 0.085, 0.15);
    bind(group, 'project-' + article.id, () => open('/play/' + article.id + '/'));
    group.userData.walkTo = { ...displayPose('projects', i, entries.length), title: article.dataset.name };
    group.highlight = (on) => {
      p.material.color.setScalar(on ? 1.39 : 0.91);
      group.position.z = on ? 0.23 : 0.197;
    };
  });
}

function drawFeature(g, i, entries, source, t, fade) {
  const { id, dataset } = entries[i];
  g.save();
  const isOlive = id === 'olivio' || id === 'olive',
    music = id === 'jammin',
    space = id === 'astronaut';
  const base = isOlive ? '#115658' : music ? '#592646' : space ? '#303b8b' : '#163653';
  const grad = g.createRadialGradient(729, 261, 40, 602, 280, 632);
  grad.addColorStop(0, base);
  grad.addColorStop(1, '#0e1226');
  g.fillStyle = grad;
  g.fillRect(0, 0, 960, 540);
  const rand = seeded(436);
  for (let k = 0; k < 88; k++) {
    const x = (rand() * 960 + t * 3) % 960,
      y = rand() * 540;
    star(g, x, y, 1 + rand() * 5 * (1 + Math.sin(k * 43 + t * 1.6)), '#ffe9b8');
  }
  g.save();
  g.translate(702, 259 + 7 * Math.sin(t * 1.5));
  if (isOlive) {
    // A small title sequence of its own for Oli, with a wink and orbiting sparks.
    for (let k = 0; k < 3; k++) {
      g.save();
      g.rotate(-0.8 + 0.28 * k + 0.25 * Math.sin(t * 0.68));
      g.strokeStyle = '#ffde994d';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(0, 0, 246, 97 + k * 32, 0, 0, tau);
      g.stroke();
      star(g, 246 * Math.cos(t * 0.56 + k * 2), (97 + k * 32) * Math.sin(t * 0.56 + k * 2), 14, '#ffd174');
      g.restore();
    }
    g.rotate(Math.sin(t * 1.42) * 0.14);
    const olive = g.createRadialGradient(-39, -74, 21, 0, 0, 198);
    olive.addColorStop(0, '#e1e944');
    olive.addColorStop(0.71, '#a8b932');
    olive.addColorStop(1, '#55661b');
    g.fillStyle = olive;
    g.beginPath();
    g.ellipse(0, 0, 131, 166, 0.18, 0, tau);
    g.fill();
    g.fillStyle = '#ffdf95';
    g.beginPath();
    g.ellipse(1, -11, 110, 87, -0.57, 0, tau);
    g.fill();
    g.fillStyle = '#ee532e';
    g.beginPath();
    g.ellipse(24, -153, 25, 9, 0.17, 0, tau);
    g.fill();
    for (const s of [-1, 1]) {
      g.save();
      g.translate(s * 38, -7);
      if ((t + s * 0.05) % 3.1 < 0.15) g.scale(1, 0.12);
      circle(g, 0, 0, 10, '#311e25');
      circle(g, 3, -4, 3, '#fff');
      g.restore();
    }
    g.strokeStyle = '#502932';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, 2, 23, 0.66, Math.PI - 0.66);
    g.stroke();
  } else if (music) {
    g.rotate(-0.12);
    for (let j = 0; j < 20; j++) {
      const n = 20 + Math.abs(Math.sin(j * 0.5 + t * 4) + Math.sin(j * 0.3 - t * 2.7)) * 70;
      g.fillStyle = ['#ffd076', '#f57aac', '#61d8cd', '#ef9160'][j % 4];
      for (let y = -n; y < n; y += 14) g.fillRect(j * 19 - 176, y, 15, 12);
    }
  } else if (space) {
    circle(g, 35, 3, 118, '#eacda9');
    for (let n = 0; n < 17; n++)
      circle(g, 34 + 150 * (rand() - 0.5), 130 * (rand() - 0.5), 3 + 17 * rand(), '#9c7d9238');
    g.rotate(-0.39);
    g.lineWidth = 24;
    g.strokeStyle = '#fca568';
    g.beginPath();
    g.ellipse(24, 7, 229, 35, 0, 0, Math.PI);
    g.stroke();
    star(g, 24 + 223 * Math.cos(t), 7 + 38 * Math.sin(t), 25, '#fff8c9');
  } else {
    const sourceImage = source[i].image;
    if (sourceImage?.width) {
      const k = prints.indexOf(id);
      const w = sourceImage.width / (k < 0 ? 1 : columns),
        h = sourceImage.height / (k < 0 ? 1 : rows);
      g.rotate(0.056 + 0.025 * Math.sin(t * 0.67));
      g.scale(1 + 0.016 * Math.cos(t * 1.4), 1 + 0.016 * Math.cos(t * 1.4));
      g.fillStyle = '#ffebc1';
      g.fillRect(-211, -181, 422, 363);
      g.drawImage(
        sourceImage,
        (Math.max(k, 0) % columns) * w,
        Math.floor(Math.max(k, 0) / columns) * h,
        w * 0.635,
        h,
        -203,
        -172,
        406,
        344
      );
    }
  }
  g.restore();
  g.fillStyle = '#ffd38a';
  g.font = '600 17px Inter,sans-serif';
  g.fillText('N O W    S H O W I N G', 52, 124);
  g.fillStyle = '#fff0cc';
  g.font = 'italic 118px ISerif, Georgia, serif';
  const split = dataset.name.length > 12 ? dataset.name.lastIndexOf(' ') : -1;
  const lines = split > 0 ? [dataset.name.slice(0, split), dataset.name.slice(split + 1)] : [dataset.name];
  lines.forEach((s, j) => g.fillText(s, 48, 291 + (j - (lines.length - 1) * 0.5) * 93, 424));
  g.fillStyle = '#ffba59';
  g.font = 'bold 23px Inter,sans-serif';
  g.beginPath();
  g.moveTo(55, 382);
  g.lineTo(55, 406);
  g.lineTo(74, 394);
  g.fill();
  g.fillText('Open project', 86, 402);
  g.font = '500 16px monospace';
  g.fillStyle = '#ffe9b5';
  g.fillText(serial(i) + '  /  ' + entries.length, 53, 484);
  g.strokeStyle = '#f6cc7844';
  g.lineWidth = 1.5;
  g.strokeRect(17, 17, 926, 506);
  g.fillStyle = '#06142519';
  for (let j = 0; j < 540; j += 4) g.fillRect(0, j, 960, 1);
  if (fade > 0) {
    g.globalAlpha = fade;
    g.fillStyle = '#f4bf80';
    g.fillRect(0, 0, 960, 540);
  }
  g.restore();
}

// Running at film cadence only while it can be seen. Choosing a reel by
// hand pauses the programme. The screen is one continuous, clickable print.
function screening(venue, entries, source, open, wake) {
  const { root, b, lit, glow } = venue;
  const programme = ['olivio', 'jammin', 'astronaut', 'forge', 'chess', 'wiggy', 'studio', 'smartpot']
    .map((id) => entries.findIndex((e) => e.id === id))
    .filter((i) => i >= 0);
  let current = programme[0] ?? 0,
    reel = 0,
    last = -Infinity,
    elapsed = 0,
    manual = false,
    underMouse = false;
  const screen = paintSurface(960, 540, () => {});
  screen.generateMipmaps = false;
  screen.minFilter = T.LinearFilter;
  screen.anisotropy = 1;
  const g = screen.image.getContext('2d');
  const projection = panel(root, screen, 0, 1.759, 0.502, 3.98, 2.24, 0, false);
  bind(projection, 'cinema-feature', () => open('/play/' + entries[current].id + '/'));
  projection.highlight = (on) => {
    underMouse = on;
  };
  b.box(0, 1.757, 0.413, 4.096, 2.356, 0.167, bronze);
  for (const s of [-1, 1]) {
    b.box(0, 1.758 + s * 1.155, 0.511, 4.143, 0.055, 0.048, brass);
    b.box(2.027 * s, 1.758, 0.508, 0.038, 2.346, 0.057, gold);
    const x = s * 2.278;
    b.rod([x, 1.745, 0.31], [x, 1.745, 0.641], 0.205, bronze, 24);
    lit.rod([x, 1.745, 0.635], [x, 1.745, 0.678], 0.181, '#ffc156', 28);
    const face = paintSurface(200, 200, (g, w, h) => {
      circle(g, 100, 100, 99, '#8a2c39');
      g.beginPath();
      g.moveTo(100 - 14 * s, 55);
      g.lineTo(100 + 27 * s, 100);
      g.lineTo(100 - 14 * s, 145);
      g.lineWidth = 16;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.strokeStyle = '#ffdf93';
      g.stroke();
    });
    const arrow = new T.Mesh(new T.CircleGeometry(0.164, 32), new T.MeshBasicMaterial({ map: face }));
    arrow.position.set(x, 1.745, 0.684);
    root.add(arrow);
    bind(arrow, 'cinema-' + (s < 0 ? 'prev' : 'next'), () => {
      manual = true;
      current = (current + s + entries.length) % entries.length;
      elapsed = 0;
      last = -Infinity;
      wake();
    });
    arrow.userData.control = true;
    arrow.reachGeometry = projection;
    arrow.highlight = (on) => {
      arrow.scale.setScalar(on ? 1.09 : 1);
    };
    glow(x, 1.745, 0.624, 0.76, '#ffb355', 0.31);
  }
  return (time, dt, calm, camera) => {
    if (
      last > 0 &&
      (time - last < 1000 / 24 || camera.position.x < 1 || camera.matrixWorld.elements[8] > 0.36)
    )
      return;
    if (!calm && !manual && !underMouse) elapsed += Math.min(150, Math.max(dt, time - last) || 0);
    if (elapsed > 6900 && programme.length) {
      reel = (reel + 1) % programme.length;
      current = programme[reel];
      elapsed = 0;
    }
    // A warm splice flash, with no blackout between features.
    const fade = manual || calm || (!reel && elapsed === 0) ? 0 : Math.max(0, 1 - elapsed / 195) * 0.6;
    drawFeature(g, current, entries, source, calm ? 1.4 : time / 1000, fade);
    screen.needsUpdate = true;
    last = time;
  };
}

export function cinema(venue, open, redraw) {
  const entries = [...document.querySelectorAll('#wall article[data-name]')];
  const loader = new T.TextureLoader(),
    atlas = loader.load('/assets/palace/project-prints.webp', redraw);
  const source = entries.map((article) => {
    const texture = prints.includes(article.id)
      ? atlas
      : loader.load('/play/' + article.id + '/card.jpg', redraw);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  });
  const { b, lit } = venue;
  venue.floor(19.95, 6.99, 2.954, ['#af8381', '#bb9081', '#d4a687', '#ca9075'], 0.89);
  // A crimson runner leads to the changeable central feature.
  b.box(0, 0.028, 2.57, 3.98, 0.016, 4.9, '#861d30');
  for (const s of [-1, 1]) {
    b.box(1.878 * s, 0.04, 2.57, 0.026, 0.004, 4.9, brass);
    for (let i = 0; i < 5; i++) {
      const x = 1.6 * s,
        z = 0.78 + i * 0.96;
      for (let j = 0; j < 4; j++)
        b.box(x, 0.042, z, 0.025, 0.004, j % 2 ? 0.157 : 0.246, '#ffbd5b', [0, (j * Math.PI) / 4, 0]);
    }
  }
  marquee(venue);
  frames(venue, entries, source, open);
  const feature = screening(venue, entries, source, open, redraw);
  venue.finish();
  return feature;
}
