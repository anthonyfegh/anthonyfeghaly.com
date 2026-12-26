// The place you play in: a stone table by the water, across from a town where
// it's always day on one side of the clock tower and always night on the other.
//
// Everything is there twice, once by day and once by night, and the night lies on
// top as a window that can slide. That's the line. Moving it is only ever moving
// two layers against each other, so it stays smooth on a phone.
import { file, times } from './art.js';
import { letters } from './name.js';
import { sign } from './table.js';
import { clamp, h, softly, svg } from './ui.js';

function lettering(word) {
  let x = 0;
  const paths = [...word].map((c) => {
    const [w, d] = letters[c],
      at = x;
    x += w + 11;
    return `<path transform="translate(${at})" fill-rule="evenodd" d="${d}"/>`;
  });
  return svg(paths.join(''), `0 0 ${x - 11} 100`, 'm-word');
}
const stars = () => {
  let r = 7;
  const next = () => (r = (r * 16807) % 2147483647) / 2147483647,
    dots = Array.from({ length: 90 }, () => `<circle cx="${(next() * 1440).toFixed(1)}" cy="${(next() ** 1.4 * 560).toFixed(1)}" r="${(0.5 + next() ** 3 * 1.5).toFixed(2)}" opacity="${(0.35 + next() * 0.65).toFixed(2)}"/>`);
  return svg(dots.join(''), '0 0 1440 900', 'm-stars');
};

export function createPlace() {
  const half = (time, ...kids) => {
      const inner = h('div', { class: 'm-in' }, kids);
      return { el: h('div', { class: 'm-half', 'data-time': time }, inner), inner };
    },
    town = times.map(() => softly(h('img', { class: 'm-town', alt: '', draggable: 'false' }))),
    words = [0, 1].map(() => h('div', { class: 'm-name-of-it', 'aria-hidden': 'true' }, lettering('MERI'), lettering('DIAN'))),
    far = times.map((time, p) => half(time, h('i', { class: 'm-air' }), p && stars(), h('i', { class: p ? 'm-moon' : 'm-sun' }), town[p], words[p])),
    // The town goes on to both sides, mirrored and mirrored back, without a second tower.
    more = [[-68.1, 0, 1], [-34, 0, -1], [99.9, 100, -1], [134, 100, 1]],
    strip = times.map(() => h('i', { class: 'm-strip' }, more.map(([l, p, f]) => h('i', { style: `--l:${l}%;--p:${p}%;--f:${f}` })))),
    stone = times.map(() => h('i', { class: 'm-stone' })),
    warmth = times.map(() => h('i', { class: 'm-warmth' })),
    near = times.map((time, p) => half(time, h('i', { class: 'm-air' }), strip[p], stone[p], warmth[p])),
    seam = h('i', { class: 'm-seam' }),
    views = {
      far: h('div', { class: 'm-view m-far' }, far.map((x) => x.el)),
      near: h('div', { class: 'm-view m-near', hidden: true }, near.map((x) => x.el), seam)
    },
    el = h('div', { class: 'm-place' }, views.far, views.near);
  let T = { W: 1, H: 1, wide: true, line: 0.5, sky: 0 },
    at = 'far',
    sway = 0,
    // Whoever has the whole table for now, or null when it's shared.
    all = null;

  // Where the night begins: to the right of x, or above y.
  const shift = (halves, x, y) => [
    [halves[1].el, `translate(${x}px,${y}px)`],
    [halves[1].inner, `translate(${-x}px,${-y}px)`]
  ];
  const put = (list) => list.forEach(([node, t]) => (node.style.transform = t));
  const lineAt = (share) => (T.wide ? [T.W * share, 0] : [0, T.H * share - T.H]);
  const home = () => (all == null ? (T.wide ? 0.5 : T.line / T.H) : T.wide === (all === 0) ? 1 : 0);
  // The line goes to where it belongs now.
  function slide(from, ms) {
    const to = home(),
      a = shift(near, ...lineAt(from)),
      b = shift(near, ...lineAt(to)),
      // With the whole table on one side, the line itself is out of sight.
      d = (to - (T.wide ? 0.5 : T.line / T.H)) * (T.wide ? T.W : T.H) + (all == null ? 0 : to ? 20 : -20),
      d0 = (from - (T.wide ? 0.5 : T.line / T.H)) * (T.wide ? T.W : T.H),
      at = (x) => (T.wide ? `translateX(${x}px)` : `translateY(${x}px)`),
      how = { duration: ms, easing: 'cubic-bezier(.6,0,.2,1)' };
    if (ms && seam.animate && from !== to) {
      a.forEach(([node, t], i) => node.animate([{ transform: t }, { transform: b[i][1] }], how));
      seam.animate([{ transform: at(d0) }, { transform: at(d) }], how);
    }
    put(b);
    seam.style.transform = at(d);
  }

  return {
    el,
    // What the table is made of, fetched while the title is still showing.
    ahead() {
      for (const name of T.wide ? ['strip', 'stone'] : ['slate']) for (const time of times) new Image().src = file(`${name}-${time}`);
    },
    // With `ms`, the line goes to its new place instead of just being there.
    resize(next, ms = 0) {
      const from = home();
      T = next;
      const tall = T.W / T.H <= 0.95;
      views.far.toggleAttribute('data-tall', tall);
      views.near.toggleAttribute('data-wide', T.wide);
      times.forEach((time, p) => {
        const src = file(`${tall ? 'tall' : 'title'}-${time}`);
        if (town[p].getAttribute('src') !== src) town[p].src = src;
        strip[p].style.backgroundImage = T.wide ? `url(${file(`strip-${time}`)})` : 'none';
        stone[p].style.backgroundImage = `url(${file(`${T.wide ? 'stone' : 'slate'}-${time}`)})`;
      });
      const { tall: size, at, gap, orb } = sign(T.W, T.H);
      for (const [name, v] of Object.entries({ size, at, gap, 'orb-x': orb.x, 'orb-y': orb.y, orb: orb.w })) views.far.style.setProperty(`--${name}`, `${v.toFixed(1)}px`);
      // Without a sky, the edge of the stone is out of sight too.
      el.style.setProperty('--sky', (T.wide ? T.sky || -4 : T.sky) + 'px');
      this.lean(sway);
      seam.style.cssText = T.wide ? `left:${T.W / 2}px;top:0;bottom:0;width:0` : `top:${T.line}px;left:0;right:0;height:0`;
      slide(ms ? from : home(), ms);
    },
    // On the title, the line leans towards whoever is pointing at it.
    lean(x) {
      sway = x;
      put(shift(far, T.W * (0.5 + x), 0));
    },
    get view() {
      return at;
    },
    show(view, ms = 0) {
      if (view === at) return;
      const [from, to] = [views[at], views[view]],
        rise = view === 'near';
      at = view;
      to.hidden = false;
      for (const v of [from, to]) for (const run of v.getAnimations()) run.cancel();
      if (!ms || !to.animate) return void (from.hidden = true);
      const up = rise ? to : from;
      views.near.style.zIndex = 1;
      up.animate(
        [
          { transform: 'translateY(62%)', opacity: 0 },
          { opacity: 1, offset: 0.35 },
          { transform: 'none', opacity: 1 }
        ],
        { duration: ms, easing: 'cubic-bezier(.22,.8,.24,1)', direction: rise ? 'normal' : 'reverse', fill: 'both' }
      ).finished.then(
        (run) => {
          from.hidden = true;
          run.cancel();
        },
        () => {}
      );
      views.far.animate([{ transform: 'none' }, { transform: 'translateY(-16%) scale(.94)' }], { duration: ms, easing: 'cubic-bezier(.22,.8,.24,1)', direction: rise ? 'normal' : 'reverse' });
    },
    // Whose turn it is: that half is lit, and the other rests.
    turn(p) {
      warmth.forEach((w, i) => w.toggleAttribute('data-on', p === i));
    },
    // One time of day takes everything: while you choose your projects, and at the
    // end. With null, the table is shared again.
    sweep(p, ms = 0) {
      const from = home();
      all = p;
      slide(from, ms);
    },
    clampLean: (x) => clamp(x, -0.12, 0.12)
  };
}
