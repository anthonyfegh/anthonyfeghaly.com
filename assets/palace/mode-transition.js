// The curtain lives above both experiences, so each destination can lay itself
// out and accept focus while the outgoing frame is still on screen.
function surface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function viewportSurface(width, height, limit) {
  const scale = Math.min(1.5, devicePixelRatio || 1, limit / Math.max(width, height));
  return surface(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
}

let lastDissolveOrigin;
function nextDissolveOrigin() {
  let x = Math.random(), y = Math.random();
  // If two picks fall in the same patch, start across the viewport instead.
  if (lastDissolveOrigin && Math.hypot(x - lastDissolveOrigin.x, y - lastDissolveOrigin.y) < 0.32) {
    x = (x + 0.5) % 1;
    y = (y + 0.5) % 1;
  }
  lastDissolveOrigin = { x, y };
  return lastDissolveOrigin;
}

// The pill curtain and the scroll selector share the same irregular ink front.
export function dissolvePattern(width, height) {
  const cell = Math.max(3, Math.max(width, height) / 300);
  const columns = Math.ceil(width / cell), rows = Math.ceil(height / cell);
  const starts = new Float32Array(columns * rows);
  const flecks = [];
  let firstChange = Infinity, lastChange = 0;
  const origin = nextDissolveOrigin();
  const ox = origin.x * width, oy = origin.y * height;
  const radius = Math.hypot(Math.max(ox, width - ox), Math.max(oy, height - oy));
  const phaseX = Math.random() * Math.PI * 2, phaseY = Math.random() * Math.PI * 2;
  for (let y = 0, i = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++, i++) {
      const px = x * cell, py = y * cell;
      const distance = Math.hypot(px - ox, py - oy) / radius;
      const wave = 0.045 * Math.sin(x / 8 + phaseX + Math.sin(y / 9 + phaseY))
        + 0.025 * Math.sin(y / 4 + x / 15 + phaseY);
      // Let the front meander while keeping the first and last flecks on time.
      starts[i] = 0.07 + 0.65 * distance + 4 * distance * (1 - distance) * wave + Math.random() * 0.15;
      firstChange = Math.min(firstChange, starts[i]);
      lastChange = Math.max(lastChange, starts[i] + .075);
      if (Math.random() < 0.012) {
        flecks.push({ px, py, time: starts[i], drift: 6 + Math.random() * 20 });
        lastChange = Math.max(lastChange, starts[i] + .13);
      }
    }
  }
  return { cell, columns, rows, starts, flecks, firstChange, lastChange };
}

function dissolve(ctx, source) {
  const { width, height } = source;
  const { cell, columns, rows, starts, flecks, firstChange, lastChange } = dissolvePattern(width, height);
  const mask = surface(columns, rows);
  const ink = mask.getContext('2d');
  const pixels = ink.createImageData(columns, rows);
  function draw(t) {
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
  }
  // The timed pill includes a short hold. On the runner, map the first
  // changing pixel and the last fleck to the two physical markers.
  return { draw, scrub: progress => draw(firstChange + progress * (lastChange - firstChange)) };
}

// The pill advances this effect with time. The patio advances the same frame
// with scroll distance and can paint it in either direction.
export function catalogDissolve(width, height, snapshot) {
  const canvas = viewportSurface(width, height, 1500);
  const ctx = canvas.getContext('2d');
  const source = surface(canvas.width, canvas.height);
  const ink = source.getContext('2d');
  const refresh = () => snapshot(ink, source.width, source.height);
  if (!ctx || !ink || !refresh()) return null;
  return { canvas, ...dissolve(ctx, source), refresh };
}

function smooth(x) {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
}

function eyelids(ctx, w, h, fromBlack) {
  const page = document.documentElement;
  const room = document.querySelector('#palace');
  // Pin the real Catalog at the coordinates it occupied on the click. The
  // room can render above it without rearranging the wall or its canvases.
  if (!fromBlack) {
    page.style.setProperty('--blink-top', -window.scrollY + 'px');
    page.style.setProperty('--blink-width', page.clientWidth + 'px');
    page.setAttribute('data-blink', '');
  }
  const panels = [room, document.querySelector('#catalog'), document.querySelector('#wall'), document.querySelector('#catalog-reader')].filter(el => !el.inert);
  for (const panel of panels) panel.inert = true;

  // This is a soft shadow in the visitor's peripheral vision. A small raster
  // scales smoothly and leaves the actual page detail at native resolution.
  const shadow = ctx.createImageData(w, h);
  if (!fromBlack) {
    for (let i = 0; i < shadow.data.length; i += 4) {
      shadow.data[i] = 27;
      shadow.data[i + 1] = 23;
      shadow.data[i + 2] = 22;
    }
  }
  function draw(t) {
    const opening = fromBlack ? t : Math.max(0, (t - 0.24) / 0.76);
    const aperture = !fromBlack && t < 0.24 ? 1 - smooth(t / 0.24) : smooth(opening / 0.89);
    const feather = 0.055 + 0.035 * aperture;
    for (let x = 0; x < w; x++) {
      const across = (2 * x + 1) / w - 1;
      const seam = 0.555 + 0.012 * across;
      const curve = 1 - 0.25 * across * across;
      // The upper lid travels further. The two edges soften and almost meet.
      const upper = seam - (0.008 + 0.85 * aperture) * curve;
      const lower = seam + (0.012 + 0.73 * aperture) * curve;
      for (let y = 0, i = 4 * x + 3; y < h; y++, i += 4 * w) {
        const v = (y + 0.5) / h;
        if (fromBlack) {
          const slit = smooth((v - (seam - .88 * aperture * curve)) / feather) *
            smooth(((seam + .76 * aperture * curve) - v) / feather);
          shadow.data[i] = 255 * (1 - slit);
          continue;
        }
        const top = smooth(0.5 + (upper - v) / feather) * (0.64 - 0.17 * v);
        const bottom = smooth(0.5 + (v - lower) / feather) * (0.33 + 0.25 * v);
        shadow.data[i] = 255 * (top + bottom);
      }
    }
    ctx.putImageData(shadow, 0, 0);
    if (fromBlack) return;
    room.style.setProperty('--room-opacity', smooth(opening / 0.66));
    room.style.setProperty('--room-aperture', (1 + 117 * (opening ? aperture : 0)) + '%');
    const blur = t < 0.24 ? 1 - aperture : 1 - smooth(opening / 0.87);
    ctx.canvas.style.backdropFilter = ctx.canvas.style.webkitBackdropFilter = 'blur(' + (2.4 * blur) + 'px)';
  }
  function release() {
    page.removeAttribute('data-blink');
    page.style.removeProperty('--blink-top');
    page.style.removeProperty('--blink-width');
    room.style.removeProperty('--room-opacity');
    room.style.removeProperty('--room-aperture');
    for (const panel of panels) panel.inert = false;
  }
  return { draw, release };
}

let stopCurtain;
export function cancelTransition() {
  stopCurtain?.();
}

export function changeExperience(toCatalog, snapshot, navigate, reducedMotion, finished = () => {}, fromBlack = false) {
  cancelTransition();
  function instant() { navigate(); finished(); }
  if (reducedMotion) return instant();
  let curtain, draw, release;
  if (toCatalog) {
    const effect = catalogDissolve(innerWidth, innerHeight, fromBlack ? (ink, w, h) => {
      ink.fillRect(0, 0, w, h);
      return true;
    } : snapshot);
    if (!effect) return instant();
    ({ canvas: curtain, draw } = effect);
  } else {
    curtain = viewportSurface(innerWidth, innerHeight, 360);
    const ctx = curtain.getContext('2d');
    if (!ctx) return instant();
    ({ draw, release } = eyelids(ctx, curtain.width, curtain.height, fromBlack));
  }
  curtain.className = 'mode-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  draw(0);
  document.body.append(curtain);
  let frame;
  stopCurtain = () => {
    cancelAnimationFrame(frame);
    curtain.remove();
    release?.();
    stopCurtain = null;
    finished();
  };
  const destination = navigate();
  const duration = toCatalog ? 940 : 820;
  // When entering directly from a catalog page, the first WebGL frame may
  // still be in flight. Hold the blink at its seam until the village exists.
  let canOpen = !destination;
  if (!canOpen) destination.then(()=>{canOpen=true;});
  let previous, elapsed = 0;
  function paint(now) {
    // Laying out the project wall or creating the 3D world can stall a frame.
    // Keep the reveal visible even on a cold first visit.
    if (previous !== undefined) elapsed += Math.min(50, now - previous);
    if (!canOpen) elapsed = Math.min(elapsed, duration*.24);
    previous = now;
    const t = Math.min(1, elapsed / duration);
    if (t === 1) return cancelTransition();
    draw(t);
    frame = requestAnimationFrame(paint);
  }
  // Hold the original image until the reader is ready, including a slow
  // first trip from the village. Never dissolve to an empty iframe.
  if ((fromBlack || toCatalog) && destination) destination.then(() => {
    if (curtain.isConnected) frame = requestAnimationFrame(paint);
  });
  else frame = requestAnimationFrame(paint);
}
