// Take the foreground from the final branded tile, in its actual screen rectangle.
// The browser supplies the loaded font, baseline, icon, clipping and accent sizes.
function drawType(ctx, span, box) {
  const style = getComputedStyle(span);
  const marker = document.createElement('i');
  marker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  span.append(marker);
  const baseline = marker.getBoundingClientRect().bottom - box.top;
  marker.remove();
  const rect = span.getBoundingClientRect();
  const x = rect.left - box.left,
    y = rect.top - box.top;
  ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
  ctx.fillStyle = style.color;
  if (span.parentElement.dataset.brand === 'co') {
    // Match the CSS gradient clipped to the lowercase letter.
    const angle = (120 * Math.PI) / 180;
    const dx = Math.sin(angle),
      dy = -Math.cos(angle);
    const length = Math.abs(rect.width * dx) + Math.abs(rect.height * dy);
    const cx = x + rect.width / 2,
      cy = y + rect.height / 2;
    const gradient = ctx.createLinearGradient(
      cx - (dx * length) / 2,
      cy - (dy * length) / 2,
      cx + (dx * length) / 2,
      cy + (dy * length) / 2
    );
    gradient.addColorStop(0, '#27ff88');
    gradient.addColorStop(0.7, '#ff9ffc');
    ctx.fillStyle = gradient;
  }
  ctx.fillText(span.textContent, x, baseline);
}

async function drawIcon(ctx, svg, box, scale) {
  const rect = svg.getBoundingClientRect();
  const copy = svg.cloneNode(true);
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', Math.round(rect.width * scale));
  copy.setAttribute('height', Math.round(rect.height * scale));
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(copy.outerHTML);
  await image.decode();
  ctx.drawImage(image, rect.left - box.left, rect.top - box.top, rect.width, rect.height);
}

function drawAccent(ctx, tile) {
  const style = getComputedStyle(tile, '::after');
  if (style.content === 'none') return;
  const x = parseFloat(style.left),
    y = parseFloat(style.top);
  const border = parseFloat(style.borderTopWidth);
  const extra = style.boxSizing === 'content-box' ? 2 * border : 0;
  const w = parseFloat(style.width) + extra,
    h = parseFloat(style.height) + extra;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (style.transform !== 'none') {
    const m = new DOMMatrix(style.transform);
    ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
  }
  if (border) {
    ctx.strokeStyle = style.borderTopColor;
    ctx.lineWidth = border;
    ctx.strokeRect((-w + border) / 2, (-h + border) / 2, w - border, h - border);
  } else {
    ctx.fillStyle = style.backgroundColor;
    if (style.borderTopLeftRadius === '50%') {
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, 2 * Math.PI);
      ctx.fill();
    } else ctx.fillRect(-w / 2, -h / 2, w, h);
  }
  ctx.restore();
}

export async function letterArtwork(tile) {
  const box = tile.getBoundingClientRect();
  const scale = Math.min(2, devicePixelRatio || 1);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(box.width * scale));
  canvas.height = Math.max(1, Math.round(box.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / box.width, canvas.height / box.height);
  const foreground = tile.firstElementChild;
  if (foreground instanceof SVGElement) await drawIcon(ctx, foreground, box, scale);
  else drawType(ctx, foreground, box);
  drawAccent(ctx, tile);
  return { canvas, tile };
}
