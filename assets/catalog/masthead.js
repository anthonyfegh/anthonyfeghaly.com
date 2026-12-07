(() => {
  const masthead = document.querySelector('.catalog-masthead');
  if (!masthead || window.catalogPage?.inWalk || window.catalogPage?.wallTablet) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const actions = masthead.querySelector('.mast-actions');
  const page = window.catalogPage;
  const offline = document.getElementById('offline-patio') || page?.offline;
  const preview = offline ? (page?.offline || location.pathname) : masthead.dataset.preview;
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
    if (!document.documentElement.dataset.experience && link.classList.contains('mast-link') &&
        path === (page?.path || location.pathname)) link.setAttribute('aria-current', 'page');
  }
  // Reader pages share the shell's room and scroll history, even in the file preview.
  if (page) actions.querySelector('.mast-mode').addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    page.immersive();
  });
  // Each letter wears a project's colours and opens its story.
  const PX = { A: '7C1211127C', N: '7F0408107F', T: '03017F0103', H: '7F0808087F', O: '3E4141413E', Y: '0304780403', F: '7F09090901', E: '7F49494941', G: '3E41415173', L: '7F40404040' };
  function pixels(letter) {
    let cells = '';
    for (let column = 0; column < 5; column++) {
      const bits = parseInt(PX[letter].slice(column * 2, column * 2 + 2), 16);
      for (let row = 0; row < 7; row++) {
        if (bits & (1 << row)) cells += `<rect x="${column + .06}" y="${row + .06}" width=".88" height=".88" rx=".2"/>`;
      }
    }
    return `<svg viewBox="0 0 5 7" fill="#EEFF00" aria-hidden="true">${cells}</svg>`;
  }
  const OLI = '<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="58,32 45,54.5 19,54.5 6,32 19,9.5 45,9.5" fill="#A6BE39" stroke="#A6BE39" stroke-width="10" stroke-linejoin="round"/><ellipse cx="30" cy="34" rx="16" ry="20" fill="#fff" transform="rotate(-14 30 34)"/><ellipse cx="41" cy="21" rx="4.6" ry="7" fill="#F1502F" transform="rotate(35 41 21)"/></svg>';
  const brands = ['jammin', 'co', 'hedit', 'observatory', 'olivio', 'quiz', 'robot', 'forge', 'studio', 'harmonize', 'brain', 'founders', 'clones', 'femme'];
  const NAMES = { jammin: 'Jammin’', co: 'co', hedit: 'hedit', observatory: 'Blueprint Observatory', olivio: 'Olivio', quiz: 'QuizMaster', robot: 'The robot', forge: 'IE Forge', studio: 'The Studio', harmonize: 'Harmonize', brain: 'The Brain', founders: 'AI for Founders', clones: 'The Clone Diaries', femme: 'FemmeDyptique' };
  const name = masthead.querySelector('.catalog-letters');
  // Keep the text and the two special marks in place throughout the shuffle.
  function image(svg) {
    return `url("data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
  }
  const sprites = new Map(Object.keys(PX).map(letter => [letter, image(pixels(letter))]));
  name.style.setProperty('--olive-mark', image(OLI));
  function paint(link, index) {
    if (link.dataset.brand === String(index)) return;
    const project = brands[index];
    link.className = 'b-' + project;
    link.dataset.brand = index;
    destination(link, `/play/${project}/`);
    link.setAttribute('aria-label', NAMES[project]);
  }
  const links = [...'ANTHONYFEGHALY'].map((letter, index) => {
    const link = document.createElement('a');
    link.dataset.letter = letter;
    link.style.setProperty('--pixel-mark', sprites.get(letter));
    const glyph = document.createElement('span');
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = letter;
    link.append(glyph);
    paint(link, index);
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') {
        const advance = 1 + Math.floor(Math.random() * (brands.length - 1));
        paint(link, (Number(link.dataset.brand) + advance) % brands.length);
      }
    });
    return link;
  });
  name.replaceChildren(...links);

  // All reader frames belong to this same-origin shell. The shared stamp
  // introduces itself once, even when moving between the catalog and patio.
  const shell = page ? window.parent : window;
  if (!calm && !shell.mastheadIntroduced) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (shell.mastheadIntroduced) return;
      shell.mastheadIntroduced = true;
      // One clock for the whole grid. Skip missed beats on a busy frame.
      const start = performance.now() + 200;
      let previous = -1;
      function tick() {
        const step = document.hidden ? links.length + 1 : Math.max(0, Math.floor((performance.now() - start) / 90));
        const pointed = name.querySelector('a:hover'), focused = document.activeElement;
        links.forEach((link, index) => {
          const last = index + 2;
          if (previous >= last || link === pointed || link === focused) return;
          paint(link, step >= last ? index : (index + step * 5 + 3) % brands.length);
        });
        previous = step;
        if (step < links.length + 1) setTimeout(tick, Math.ceil(start + 90 * (step + 1) - performance.now()));
      }
      setTimeout(tick, 200);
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
      const tuck = Math.min(1, progress / .7);
      const rise = Math.max(0, (progress - .7) / .3);
      const w = width + (smallWidth - width) * tuck;
      const h = height * (1 - progress) + smallHeight * rise;
      const sx = w / width, sy = h / height;
      name.style.transform = `scale(${sx},${sy})`;
      // The tiles narrow before they tuck up beside the controls. Keep the ink
      // proportional while the rectangular backgrounds scale independently.
      function shape(widthFactor, heightFactor) {
        const ratio = Math.min(w * widthFactor, h * heightFactor) /
          Math.min(width * widthFactor, height * heightFactor);
        return `scale(${ratio / sx},${ratio / sy})`;
      }
      name.style.setProperty('--letter-shape', shape(1.18 / 7, .88 / 2));
      name.style.setProperty('--mark-shape', shape(.78 / 7, .70 / 2));
    }
    function fit() {
      const width = masthead.clientWidth - name.offsetLeft;
      if (width <= 0) return;
      const space = Math.max(0, width - actions.offsetWidth);
      const css = getComputedStyle(masthead);
      geometry = {
        width, height: masthead.offsetHeight - actions.offsetHeight,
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
  document.addEventListener('beforetoggle', event => {
    const dialog = event.target;
    if (!dialog.matches('dialog.item-inspection, dialog.mailbag, dialog.leave-palace')) return;
    if (event.newState === 'open') {
      if (!slot) {
        slot = document.createComment('site navigation');
        masthead.before(slot);
      }
      dialog.prepend(masthead);
    } else if (slot && masthead.parentElement === dialog) {
      const underneath = [...document.querySelectorAll('dialog:modal')].find(other => other !== dialog);
      if (underneath) underneath.prepend(masthead);
      else {
        slot.replaceWith(masthead);
        slot = null;
      }
    }
  }, true);
})();
