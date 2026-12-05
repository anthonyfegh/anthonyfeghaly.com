// The curtain lives above both experiences, so each destination can lay itself
// out and accept focus while the outgoing frame is still on screen.
function surface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function dissolve(ctx, source) {
  const { width, height } = source;
  const cell = Math.max(3, Math.max(width, height) / 300);
  const mask = surface(Math.ceil(width / cell), Math.ceil(height / cell));
  const ink = mask.getContext('2d');
  const pixels = ink.createImageData(mask.width, mask.height);
  const starts = new Float32Array(mask.width * mask.height);
  const flecks = [];
  const diagonal = Math.hypot(width, height);
  for (let y = 0, i = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++, i++) {
      const px = x * cell, py = y * cell;
      const wave = 0.045 * Math.sin(x / 8 + Math.sin(y / 9)) + 0.025 * Math.sin(y / 4 + x / 15);
      const distance = Math.hypot(width - px, py) / diagonal;
      starts[i] = 0.07 + 0.65 * distance + wave + Math.random() * 0.15;
      if (Math.random() < 0.012) flecks.push({ px, py, time: starts[i], drift: 6 + Math.random() * 20 });
    }
  }
  return (t) => {
    for (let i = 0; i < starts.length; i++) {
      pixels.data[i * 4 + 3] = 255 * (1 - (t - starts[i]) / 0.075);
    }
    ink.putImageData(pixels, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(source, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask, 0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
    // Tiny flecks lift away in the actual colors of the scene.
    for (const { px, py, time, drift } of flecks) {
      const age = (t - time) / 0.13;
      if (age <= 0 || age >= 1) continue;
      ctx.globalAlpha = 1 - age;
      ctx.drawImage(source, px, py, cell, cell, px + drift * age, py - 1.5 * drift * age, cell, cell);
    }
    ctx.globalAlpha = 1;
  };
}

function eyelids(ctx, w, h) {
  return (t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#181814';
    ctx.fillRect(0, 0, w, h);
    const open = t * t * (3 - 2 * t);
    const middle = h * 0.5, corner = w * (0.03 - 0.77 * open);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.moveTo(corner, middle);
    ctx.quadraticCurveTo(w * 0.48, middle - h * 1.72 * open, w - corner, middle);
    ctx.quadraticCurveTo(w * 0.52, middle + h * 1.52 * open, corner, middle);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  };
}

let stopCurtain;
export function cancelTransition() {
  stopCurtain?.();
}

export function changeExperience(toCatalog, snapshot, navigate, reducedMotion) {
  cancelTransition();
  if (reducedMotion) return navigate();
  const scale = Math.min(1.5, devicePixelRatio || 1, 1500 / Math.max(innerWidth, innerHeight));
  const w = Math.max(1, Math.round(innerWidth * scale)), h = Math.max(1, Math.round(innerHeight * scale));
  const curtain = surface(w, h);
  curtain.className = 'mode-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  const ctx = curtain.getContext('2d');
  if (!ctx) return navigate();
  let draw;
  if (toCatalog) {
    const source = surface(w, h);
    if (!snapshot(source.getContext('2d'), w, h)) return navigate();
    draw = dissolve(ctx, source);
  } else {
    draw = eyelids(ctx, w, h);
  }
  draw(0);
  document.body.append(curtain);
  let frame;
  stopCurtain = () => {
    cancelAnimationFrame(frame);
    curtain.remove();
    stopCurtain = null;
  };
  navigate();
  const duration = toCatalog ? 940 : 820;
  let previous, elapsed = 0;
  function paint(now) {
    // Laying out the project wall or creating the 3D world can stall a frame.
    // Keep the reveal visible even on a cold first visit.
    if (previous !== undefined) elapsed += Math.min(50, now - previous);
    previous = now;
    const t = Math.min(1, elapsed / duration);
    if (t === 1) return cancelTransition();
    draw(t);
    frame = requestAnimationFrame(paint);
  }
  frame = requestAnimationFrame(paint);
}
