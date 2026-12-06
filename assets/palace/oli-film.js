// Machines without WebGL seek a recorded garden walk. Project the hatch over
// that frame and play the rig's transparent poses on a separate clock, so a
// person can keep walking, stop, or reverse in the middle of the encounter.
import * as T from './vendor/three.module.min.js';
import { aimGardenCamera, exhibits, gardenPose, gardenGreeting } from './garden-path.js';
import { lidWidth, oliBeat, oliDuration, oliAtlas } from './items/oli-motion.js';
import logo from './items/olivio-logo.json' with { type: 'json' };

const depth = lidWidth * logo.height / logo.width;
const stitch = logo.layers.map(layer => layer.path.match(/[-\d.]+,[-\d.]+/g).map(pair => {
  const [x, z] = pair.split(',').map(Number);
  return [(x / logo.width - .5) * lidWidth, (z / logo.height - .5) * depth];
}));

export function oliFilm(track) {
  const layer = document.createElement('canvas'), ctx = layer.getContext('2d');
  layer.className = 'walk-film';
  layer.hidden = true;
  layer.setAttribute('aria-hidden', 'true');
  track.before(layer);
  const atlas = new Image(), camera = new T.PerspectiveCamera(51, 1, .05, 180);
  const rug = exhibits.olivio, point = new T.Vector3(), greet = gardenGreeting();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let phase = null, position = 0, last = null, raf = 0;
  function project(x, y, z) {
    point.set(rug.x + x, rug.base + y, rug.z + z).project(camera);
    return [(point.x + 1) * layer.width / 2, (1 - point.y) * layer.height / 2];
  }
  function polygon(points, color, angle, scale = 1, shift = 0) {
    ctx.beginPath();
    for (const [px, pz] of points) {
      const along = pz * scale + depth / 2;
      ctx.lineTo(...project(px * scale, .051 + along * Math.sin(angle), -.5 * depth + along * Math.cos(angle) + shift));
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function paint() {
    ctx.clearRect(0, 0, layer.width, layer.height);
    const t = phase, { x, y, z, opening, reach } = oliBeat(t);
    const angle = 1.68 * opening, aspect = layer.width / layer.height;
    aimGardenCamera(camera, gardenPose(position, aspect), layer.width, layer.height);
    if (opening > .0001) {
      polygon(stitch[0], '#756748', 0, 1.035);
      polygon(stitch[0], '#151610', 0);
      polygon(stitch[0], '#24251a', 0, .94, -.019);
      polygon(stitch[0], '#100f0d', 0, .88, -.036);
      const above = Math.atan2(camera.position.y - rug.base, camera.position.z - rug.z + depth / 2);
      if (above > angle) {
        for (const [i, color] of ['#889528', '#bfc1b6', '#bc542e'].entries()) polygon(stitch[i], color, angle);
      } else {
        polygon(stitch[0], '#494539', angle);
        polygon([[-.415,-.036],[.415,-.036],[.415,.036],[-.415,.036]], '#807354', angle);
      }
    }
    if (t < 5.67 && atlas.naturalWidth) {
      const foot = project(x, .038, z), side = project(x + oliAtlas.halfSpan, y + oliAtlas.centerY, z);
      const center = project(x, y + oliAtlas.centerY, z), half = Math.abs(side[0] - center[0]);
      const tile = Math.min(oliAtlas.frames - 1, Math.round(t * oliAtlas.fps)), { cell, columns } = oliAtlas;
      if (t < 5.4) {
        ctx.fillStyle = 'rgba(24,18,12,.22)';
        ctx.beginPath();
        ctx.ellipse(...foot, half * .49, half * .10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.drawImage(atlas, tile % columns * cell, Math.floor(tile / columns) * cell, cell, cell,
        center[0] - half, center[1] - half, 2 * half, 2 * half);
    }
    if (reach > .01) {
      const a = project(-.34, .033, -.27), b = project(-.51, .076 + (depth/2-.075)*Math.sin(angle), -depth/2+(depth/2-.075)*Math.cos(angle));
      const size = Math.max(2, Math.abs(project(.05, 0, 0)[0] - project(0, 0, 0)[0]));
      ctx.strokeStyle = '#4c3b2b'; ctx.lineWidth = size * 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(T.MathUtils.lerp(a[0], b[0], reach), T.MathUtils.lerp(a[1], b[1], reach)); ctx.stroke();
    }
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0; phase = last = null; layer.hidden = true;
  }
  function tick(now) {
    if (calm.matches || phase === null) { stop(); return; }
    if (last !== null) phase += Math.min(.12, (now - last) / 1000);
    if (phase >= oliDuration) { stop(); return; }
    last = now;
    paint();
    layer.hidden = false;
    raf = requestAnimationFrame(tick);
  }
  return {
    frame(value, w, h) {
      position = value;
      if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; }
      if (!calm.matches && !atlas.src) atlas.src = '/assets/palace/oli-stride.webp';
      if (greet(value) && !calm.matches && phase === null) { phase = 0; last = null; raf = requestAnimationFrame(tick); }
    },
    capture(context, x, y, w, h) { if (!layer.hidden) context.drawImage(layer, x, y, w, h); },
    remove() { stop(); layer.remove(); }
  };
}
