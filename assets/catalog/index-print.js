// Five print plates, sized for both the fanned invitation and the wide index samples.
(() => {
  const tau = Math.PI * 2;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function drawLine(ctx, points) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
  }

  const plates = {
    projects(ctx, w, h, phase, second) {
      // Repeating isometric blocks, as on a sheet of architectural graph paper.
      const unit = Math.max(19, Math.min(w, h) * .32);
      const rise = unit * .55;
      const shift = Math.sin(phase) * unit * .18;
      ctx.translate(shift, second ? rise * .28 : 0);
      for (let row = -2; row <= h / (rise * 3) + 1; row++) {
        for (let col = -2; col <= w / (unit * 2) + 2; col++) {
          const x = col * unit * 2 + (row % 2) * unit, y = row * rise * 3;
          drawLine(ctx, [[x-unit,y],[x,y-rise],[x+unit,y],[x,y+rise],[x-unit,y]]);
          drawLine(ctx, [[x,y+rise],[x,y+3*rise]]);
          if (!second) {
            for (let n = 1; n < 7; n++) {
              const u = n / 7;
              drawLine(ctx, [[x+unit*u,y+rise*(1-u)], [x+unit*u,y+rise*(3-u)]]);
            }
          }
        }
      }
    },
    people(ctx, w, h, phase, second) {
      // Two off-centre whorls overlap like a pair of fingerprints.
      const scale = Math.max(w, h);
      const x = w * (second ? .7 : .29) + Math.sin(phase) * w * .045;
      for (let n = 1; n < 42; n++) {
        const radius = n * scale / 38;
        ctx.beginPath();
        ctx.ellipse(x, h * (second ? .75 : .36), radius * .9, radius * 1.23, second ? -.36 : .32, 0, tau);
        ctx.stroke();
      }
    },
    resume(ctx, w, h, phase, second) {
      // A sequence of parallel lines changes level at successive stops.
      const pitch = Math.max(4, Math.min(w, h) * .074);
      const shift = Math.sin(phase) * w * .04 + (second ? pitch * .6 : 0);
      for (let y = -h; y < h * 2; y += pitch) {
        drawLine(ctx, [[-w,y+h*.32],[w*.16+shift,y+h*.32],[w*.35+shift,y-h*.13],
          [w*.56+shift,y-h*.13],[w*.72+shift,y+h*.16],[w*2,y+h*.16]]);
      }
    },
    skills(ctx, w, h, phase, second) {
      // A woven field, with alternate courses passing over and under.
      const pitch = Math.max(11, Math.min(w, h) * .14);
      ctx.translate(w/2,h/2);
      ctx.rotate(-.27 + Math.sin(phase) * .035);
      const count = Math.ceil(Math.hypot(w,h) / (2 * pitch)) + 1;
      const extent = count * pitch;
      ctx.lineWidth = pitch * .43;
      if (second) ctx.setLineDash([pitch * 1.48, pitch * .52]);
      for (let i = -count; i <= count; i++) {
        const pos = i * pitch;
        ctx.lineDashOffset = (i % 2) * pitch + pitch * .24;
        drawLine(ctx, second ? [[pos,-extent],[pos,extent]] : [[-extent,pos],[extent,pos]]);
      }
    },
    music(ctx, w, h, phase, second) {
      // Stacked waveforms split and converge across the paper.
      for (let line = -5; line < 39; line++) {
        const points = [];
        for (let step = -1; step <= 85; step++) {
          const x = step / 84;
          const envelope = .48 + .52 * Math.cos(x * tau - .45);
          const wave = Math.sin(x * 9 + line * .105 + phase + (second ? .48 : 0));
          points.push([x * w, h * (line / 33 + wave * envelope * .17)]);
        }
        drawLine(ctx, points);
      }
    }
  };

  // The actual ink from the invitation travels to its matching index row. Fade
  // from that impression to the new wide crop as the sheet straightens out.
  function unfold(sample, origin, destination) {
    const box = sample.getBoundingClientRect();
    if (!box.width || !box.height || !sample.animate) return;
    const print = document.createElement('div');
    print.className = 'moving-print';
    print.setAttribute('aria-hidden', 'true');
    Object.assign(print.style, {
      left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px',
      background: getComputedStyle(sample).backgroundColor
    });
    const finalInk = document.createElement('canvas');
    finalInk.width = destination.width;
    finalInk.height = destination.height;
    finalInk.getContext('2d').drawImage(destination, 0, 0);
    print.append(finalInk, origin.bitmap);
    document.body.append(print);
    sample.style.visibility = 'hidden';
    const dx = origin.x - box.left - box.width / 2;
    const dy = origin.y - box.top - box.height / 2;
    const start = `translate(${dx}px,${dy}px) rotate(${origin.angle}rad) scale(${origin.width/box.width},${origin.height/box.height})`;
    const timing = { duration: 540, easing: 'cubic-bezier(.22,.75,.22,1)', fill: 'both' };
    const travel = print.animate([{ transform: start }, { transform: 'none' }], timing);
    origin.bitmap.animate([{ opacity: 1 }, { opacity: 0 }], timing);
    function finish() { travel.finish(); }
    function clean() {
      sample.style.removeProperty('visibility');
      print.remove();
      window.removeEventListener('scroll', finish);
      window.removeEventListener('resize', finish);
      motion.removeEventListener('change', finish);
    }
    window.addEventListener('scroll', finish, { passive: true });
    window.addEventListener('resize', finish);
    motion.addEventListener('change', finish);
    travel.finished.then(clean, clean);
  }
  const origins = window.catalogPage?.prints;
  if (origins?.length) {
    delete window.catalogPage.prints;
    document.documentElement.classList.add('unfolding-index');
  }

  document.querySelectorAll('[data-ink]').forEach(sample => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    sample.append(canvas);
    const style = getComputedStyle(sample);
    const ink = style.getPropertyValue('--ink').trim();
    const overprint = style.getPropertyValue('--overprint').trim();
    const draw = plates[sample.dataset.ink];
    const trigger = sample.closest('.index-row, .index-open');
    let width, height, density, phase = 0, frame = 0, last = 0;
    function print() {
      if (!width || !height) return;
      ctx.setTransform(density,0,0,density,0,0);
      ctx.clearRect(0,0,width,height);
      ctx.lineWidth = Math.max(1, Math.min(width,height) / 85);
      for (const second of [false, true]) {
        ctx.save();
        ctx.strokeStyle = second ? overprint : ink;
        ctx.globalAlpha = second ? .72 : 1;
        draw(ctx, width, height, phase, second);
        ctx.restore();
      }
    }
    function fit() {
      width = sample.clientWidth; height = sample.clientHeight;
      density = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(width * density); canvas.height = Math.round(height * density);
      print();
    }
    function tick(time) {
      phase += Math.min(60, time - (last || time)) * .0016;
      last = time;
      print();
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame); last = 0;
      if (!motion.matches && !document.hidden && trigger.matches(':hover, :focus-visible')) frame = requestAnimationFrame(tick);
    }
    new ResizeObserver(fit).observe(sample);
    for (const event of ['pointerenter','pointerleave','focus','blur']) trigger.addEventListener(event, sync);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    fit();
    const origin = origins?.find(sheet => sheet.section === sample.dataset.ink);
    if (origin && !motion.matches) unfold(sample, origin, canvas);
  });
})();
