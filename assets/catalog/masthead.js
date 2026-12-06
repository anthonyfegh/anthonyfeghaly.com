(() => {
  const masthead = document.querySelector('.catalog-masthead');
  if (!masthead) return;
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
  name.replaceChildren();
  function paint(link, index) {
    const letter = link.dataset.letter, project = brands[index];
    link.className = 'b-' + project;
    link.dataset.brand = index;
    destination(link, `/play/${project}/`);
    link.setAttribute('aria-label', NAMES[project]);
    if (project === 'robot') link.innerHTML = pixels(letter);
    else if (project === 'olivio' && letter === 'O') link.innerHTML = OLI;
    else {
      const glyph = document.createElement('span');
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = project === 'co' ? letter.toLowerCase() : letter;
      link.replaceChildren(glyph);
    }
  }
  const links = [...'ANTHONYFEGHALY'].map((letter, index) => {
    const link = document.createElement('a');
    link.dataset.letter = letter;
    paint(link, index);
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') {
        const advance = 1 + Math.floor(Math.random() * (brands.length - 1));
        paint(link, (Number(link.dataset.brand) + advance) % brands.length);
      }
    });
    name.append(link);
    return link;
  });

  if (!calm) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      links.forEach((link, index) => {
        const last = 2 + index;
        for (let step = 0; step <= last; step++) {
          const brand = step === last ? index : (index + step * 5 + 3) % brands.length;
          setTimeout(() => paint(link, brand), 200 + step * 90);
        }
      });
    });
    observer.observe(masthead);
  }

  const manualFold = masthead.classList.contains('masthead-hero') &&
    !CSS.supports('(animation-timeline: scroll(root block)) and (animation-range: 0px 10px)');
  function fit() {
    const width = masthead.clientWidth - name.offsetLeft;
    if (!width) return;
    const space = Math.max(0, width - actions.offsetWidth);
    masthead.style.setProperty('--stamp-space', space + 'px');
    if (!manualFold) return;
    const height = masthead.offsetHeight, compact = actions.offsetHeight;
    const folded = Math.min(1, scrollY / Math.max(1, height - compact));
    const small = Math.min(parseFloat(getComputedStyle(masthead).getPropertyValue('--stamp-width')), space);
    // Narrow the artwork below the controls first, then bring it up beside them.
    const tuck = Math.min(1, folded / .7), rise = Math.max(0, (folded - .7) / .3);
    name.style.width = (width + (small - width) * tuck) + 'px';
    const available = height - folded * (height - compact);
    const topInset = actions.clientHeight - parseFloat(getComputedStyle(masthead).getPropertyValue('--mast-row'));
    name.style.height = Math.max(1, available - compact * (1 - rise) - topInset * rise) + 'px';
  }
  if (manualFold) addEventListener('scroll', fit, { passive: true });
  const size = new ResizeObserver(fit);
  size.observe(masthead);
  size.observe(actions);
  fit();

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
