(() => {
  const letters = [...'ANTHONYFEGHALY'];
  const brands = [
    'jammin',
    'co',
    'hedit',
    'observatory',
    'olivio',
    'quiz',
    'robot',
    'forge',
    'studio',
    'harmonize',
    'brain',
    'founders',
    'clones',
    'femme'
  ];
  const ink = {
    A: '7C1211127C',
    N: '7F0408107F',
    T: '03017F0103',
    H: '7F0808087F',
    O: '3E4141413E',
    Y: '0304780403',
    F: '7F09090901',
    E: '7F49494941',
    G: '3E41415173',
    L: '7F40404040'
  };
  const olive =
    '<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="58,32 45,54.5 19,54.5 6,32 19,9.5 45,9.5" fill="#A6BE39" stroke="#A6BE39" stroke-width="10" stroke-linejoin="round"/><ellipse cx="30" cy="34" rx="16" ry="20" fill="#fff" transform="rotate(-14 30 34)"/><ellipse cx="41" cy="21" rx="4.6" ry="7" fill="#F1502F" transform="rotate(35 41 21)"/></svg>';
  function pixels(ch, dot) {
    for (let col = 0; col < 5; col++) {
      const bits = parseInt(ink[ch].slice(col * 2, col * 2 + 2), 16);
      for (let row = 0; row < 7; row++) if (bits & (1 << row)) dot(col, row);
    }
  }
  function glyph(ch, color) {
    let cells = '';
    pixels(ch, (col, row) => {
      cells += '<rect x="' + (col + 0.04) + '" y="' + (row + 0.04) + '" width=".92" height=".92"/>';
    });
    return '<svg viewBox="0 0 5 7" fill="' + color + '">' + cells + '</svg>';
  }
  // The last beat of the title sequence is the logo at every size.
  window.createAnthonyMark = function (namePlate) {
    namePlate.classList.add('af-mark');
    namePlate.replaceChildren();
    const tiles = letters.map(() => {
      const tile = document.createElement('span');
      tile.setAttribute('aria-hidden', 'true');
      namePlate.append(tile);
      return tile;
    });
    let previous;
    return function paint(elapsed = Infinity) {
      const last = 12 + letters.length - 1;
      const tick = Math.min(last, Math.floor(elapsed / 49));
      if (tick === previous) return tick === last;
      previous = tick;
      tiles.forEach((tile, i) => {
        const brand = brands[(i + Math.max(0, 12 + i - tick) * 5) % brands.length];
        if (tile.dataset.brand === brand) return;
        const ch = letters[i];
        tile.dataset.brand = brand;
        tile.className = 'letter b-' + brand;
        if (brand === 'robot') tile.innerHTML = glyph(ch, '#eeff00');
        else if (brand === 'olivio' && ch === 'O') tile.innerHTML = olive;
        else {
          const span = document.createElement('span');
          span.textContent = brand === 'co' ? ch.toLowerCase() : ch;
          tile.replaceChildren(span);
        }
      });
      return tick === last;
    };
  };

  // Particle targets for the blue capsule use the same dot-matrix alphabet.
  window.createAnthonyMark.dots = () => {
    const points = [];
    letters.forEach((ch, i) =>
      pixels(ch, (col, row) => {
        points.push([((i % 7) - 3) * 7 + col - 2, (i < 7 ? 4.5 : -4.5) + 3 - row]);
      })
    );
    return points;
  };

  const masthead = document.querySelector('.catalog-masthead');
  if (!masthead || window.catalogPage?.inWalk || window.catalogPage?.wallTablet) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const actions = masthead.querySelector('.mast-actions');
  const page = window.catalogPage;
  const offline = document.getElementById('offline-patio') || page?.offline;
  const preview = offline ? page?.offline || location.pathname : masthead.dataset.preview;
  function destination(link, path) {
    link.dataset.sitePath = path;
    if (!preview) link.href = path;
    else if (path === '/?mode=immersive') link.href = preview + '?mode=immersive';
    else link.href = preview + (path === '/' ? '' : '#' + path);
  }
  for (const link of actions.querySelectorAll('a')) {
    if (link.id === 'mode-switch') continue;
    const path = link.getAttribute('href');
    destination(link, path);
    if (
      !document.documentElement.dataset.experience &&
      link.classList.contains('mast-link') &&
      path === (page?.path || location.pathname)
    )
      link.setAttribute('aria-current', 'page');
  }
  // Reader pages share the shell's room and scroll history, even in the file preview.
  if (page)
    actions.querySelector('.mast-mode').addEventListener('click', (event) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      page.immersive();
    });
  const name = masthead.querySelector('.catalog-letters');
  name.setAttribute('role', 'img');
  name.setAttribute('aria-label', 'Anthony Feghaly');
  const paint = window.createAnthonyMark(name);
  paint();
  const shell = page ? window.parent : window;
  function playMark() {
    if (calm || (shell.mastheadIntroduced && !page?.intro)) return;
    shell.mastheadIntroduced = true;
    let start;
    function frame(now) {
      start ??= now;
      if (!paint(document.hidden ? Infinity : now - start)) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  // The blue capsule reveals the first beat. Start the clock only when the
  // curtain is gone, even if the embedded page loaded almost instantly.
  if (page?.intro && !calm) {
    paint(0);
    page.startMark = () => {
      delete page.startMark;
      playMark();
    };
  } else if (!shell.mastheadIntroduced && !calm && !document.getElementById('palace')) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      playMark();
    });
    observer.observe(masthead);
  }

  if (masthead.classList.contains('masthead-hero')) fitHero();

  function fitHero() {
    let geometry, lastScroll;
    function fold() {
      if (!geometry) return;
      const { width, height, smallWidth, smallHeight } = geometry;
      const y = Math.max(0, Math.min(height, scrollY));
      if (y === lastScroll) return;
      lastScroll = y;
      const compact = y === height;
      name.classList.toggle('folded', compact);
      if (!y || compact) {
        // Render both resting sizes at native resolution.
        name.style.removeProperty('transform');
        name.style.removeProperty('--letter-shape');
        name.style.removeProperty('--mark-shape');
        return;
      }
      const progress = y / height;
      const tuck = Math.min(1, progress / 0.7);
      const rise = Math.max(0, (progress - 0.7) / 0.3);
      const w = width + (smallWidth - width) * tuck;
      const h = height * (1 - progress) + smallHeight * rise;
      const sx = w / width,
        sy = h / height;
      name.style.transform = `scale(${sx},${sy})`;
      // The tiles narrow before they tuck up beside the controls. Keep the ink
      // proportional while the rectangular backgrounds scale independently.
      function shape(widthFactor, heightFactor) {
        const ratio =
          Math.min(w * widthFactor, h * heightFactor) / Math.min(width * widthFactor, height * heightFactor);
        return `scale(${ratio / sx},${ratio / sy})`;
      }
      name.style.setProperty('--letter-shape', shape(1.18 / 7, 0.84 / 2));
      name.style.setProperty('--mark-shape', shape(0.73 / 7, 0.57 / 2));
    }
    function fit() {
      const width = masthead.clientWidth - name.offsetLeft;
      if (width <= 0) return;
      const space = Math.max(0, width - actions.offsetWidth);
      const css = getComputedStyle(masthead);
      geometry = {
        width,
        height: masthead.offsetHeight - actions.offsetHeight,
        smallWidth: Math.min(parseFloat(css.getPropertyValue('--stamp-width')), space),
        smallHeight: parseFloat(css.getPropertyValue('--mast-row'))
      };
      lastScroll = undefined;
      masthead.style.setProperty('--stamp-space', space + 'px');
      fold();
    }
    addEventListener('scroll', fold, { passive: true });
    const size = new ResizeObserver(fit);
    size.observe(masthead);
    size.observe(actions);
    fit();
  }

  // A native modal makes everything outside it inert. Carry the actual links
  // into the top layer and put them back when the last inspection closes.
  let slot;
  document.addEventListener(
    'beforetoggle',
    (event) => {
      const dialog = event.target;
      if (!dialog.matches('dialog.item-inspection, dialog.mailbag, dialog.leave-palace')) return;
      if (event.newState === 'open') {
        if (!slot) {
          slot = document.createComment('site navigation');
          masthead.before(slot);
        }
        dialog.prepend(masthead);
      } else if (slot && masthead.parentElement === dialog) {
        const underneath = [...document.querySelectorAll('dialog:modal')].find((other) => other !== dialog);
        if (underneath) underneath.prepend(masthead);
        else {
          slot.replaceWith(masthead);
          slot = null;
        }
      }
    },
    true
  );
})();
