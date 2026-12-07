import { MathUtils } from './vendor/three.module.min.js';
import { walkPose } from './interior.js';

export const turnDuration = 920;
export const gateFace = { x: 2.55, z: -5.15, base: 0.64, width: 2.26, height: 2.3 };
export function stavePhase(progress, index) {
  const lag = (index / 15) * 0.38;
  return MathUtils.smootherstep(progress, lag, lag + 0.62);
}

// Recorded walks have the same front-facing camera as the model. Flip strips
// sampled from the two decoded door faces without moving any of the masonry.
export function filmedGateTurn(root, previous, next, walk) {
  const w = root.clientWidth,
    h = root.clientHeight;
  const aspect = next.videoWidth / next.videoHeight;
  const pose = walkPose(walk, aspect);
  const focal = Math.max(h, w / aspect) / (2 * Math.tan((pose.fov * Math.PI) / 360));
  function rect(x, y, z, width, height) {
    const k = focal / (pose.eye.z - z);
    return {
      x: w / 2 + (x - pose.eye.x - width / 2) * k,
      y: h / 2 - (y - pose.eye.y + height / 2) * k,
      w: width * k,
      h: height * k
    };
  }
  const { x, z, base, width, height } = gateFace;
  const open = MathUtils.smootherstep(walk, 0.7, 0.9) * 1.26;
  const leaves = [-1, 1].map((side) =>
    rect(x + side * (width / 4 + open), base + height / 2, z + 0.065, width / 2 - 0.012, height)
  );
  const sign = rect(x, 3.22, z + 0.13, 1.28, 0.27);
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d');
  if (!ctx) return;
  // WebKit can release the decoded frame as soon as the old video detaches.
  let frames = [previous, next].map((video) => {
    const image = document.createElement('canvas');
    image.width = video.videoWidth;
    image.height = video.videoHeight;
    image.getContext('2d').drawImage(video, 0, 0);
    return image;
  });
  canvas.className = 'gate-turn';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = w;
  canvas.height = h;
  next.after(canvas);
  const cover = Math.max(w / next.videoWidth, h / next.videoHeight);
  const ox = (w - next.videoWidth * cover) / 2,
    oy = (h - next.videoHeight * cover) / 2;
  function flip(r, phase, horizontal) {
    const face = frames[phase < 0.5 ? 0 : 1];
    const k = Math.abs(Math.cos(Math.PI * phase));
    const dx = horizontal ? r.w * k : r.w,
      dy = horizontal ? r.h : r.h * k;
    ctx.fillStyle = '#394337';
    ctx.fillRect(r.x, r.y, r.w + 0.5, r.h);
    if (k < 0.004) return;
    const left = r.x + (r.w - dx) / 2,
      top = r.y + (r.h - dy) / 2;
    ctx.drawImage(face, (r.x - ox) / cover, (r.y - oy) / cover, r.w / cover, r.h / cover, left, top, dx + 0.5, dy);
    ctx.fillStyle = 'rgba(27,30,19,' + 0.34 * (1 - k) + ')';
    ctx.fillRect(left, top, dx, dy);
  }
  const start = performance.now();
  let raf;
  function cancel() {
    cancelAnimationFrame(raf);
    frames = null;
    canvas.remove();
  }
  function draw(now) {
    const p = Math.min(1, (now - start) / turnDuration);
    if (p === 1 || w !== root.clientWidth || h !== root.clientHeight) {
      cancel();
      return;
    }
    ctx.clearRect(0, 0, w, h);
    leaves.forEach((leaf, side) => {
      for (let i = 0; i < 8; i++) {
        const step = leaf.w / 8;
        flip({ x: leaf.x + i * step, y: leaf.y, w: step, h: leaf.h }, stavePhase(p, side * 8 + i), true);
      }
    });
    flip(sign, MathUtils.smootherstep(p, 0.18, 1), false);
    raf = requestAnimationFrame(draw);
  }
  draw(start);
  return cancel;
}
