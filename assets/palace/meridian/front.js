// Everything around a match: the title, choosing three projects, how it ended,
// and the pages with all the cards and the rules.
import { card, cast, events, letters, programme, projects } from './cards.js';
import { back as turned, chit, face, fit, icon, inWords, orb, say, shows, sign, small, stand, stock, tile, unfold, whole } from './card.js';
import { picture, times } from './art.js';
import { createMeet } from './meet.js';
import { impress } from './press/performance.js';
import { edition } from './press/plates.js';
import { kindOf } from './rules.js';
import { signs } from './signs.js';
import { lift, offer } from './table.js';
import { glyphs, h, rest, svg } from './ui.js';
import { corners, spoken } from './words.js';

// How well Night plays.
const levels = ['Easy', 'Fair', 'Hard'],
  sides = ['Day', 'Night'];

// The field guide, project offers and offline collector all read the same print.
export function bookCard(what, p, more) {
  const { cost, toss } = what.card ? card(what.card) : {};
  const corner = what.project ? stock(projects[what.project].draw) : toss && chit(toss);
  return whole(what, p, { cost, corner, notes: corners(what), ...more });
}

export function createFront({ root, box, sound, memory }) {
  const stage = h('div', { class: 'm-screen' });
  box.append(stage);
  let now = null,
    page = null,
    curtained = null;

  const pill = (text, go, first) => h('button', { class: 'm-pill', type: 'button', 'data-first': first, onclick: () => (sound.play('press'), go()) }, text),
    coin = (text, go) => h('button', { class: 'm-big-coin', type: 'button', onclick: () => (sound.play('open'), go()) }, h('b', {}, text));
  function screen(name, ...inside) {
    stop();
    now = { name };
    stage.dataset.screen = name;
    stage.replaceChildren(...inside);
    if (stage.animate) stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    return now;
  }
  // With `keep`, whatever hangs in front of the screen stays there.
  function stop(keep) {
    now = null;
    stage.replaceChildren();
    delete stage.dataset.screen;
    // Nobody has to answer what it asked any more.
    if (page) (page.answered = true), page.close();
    if (curtained && !keep) {
      curtained.remove();
      curtained = null;
    }
  }

  // Back to where you came from.
  const way = (go) => h('div', { class: 'm-way', 'data-time': 'day' }, h('button', { class: 'm-tool', type: 'button', 'aria-label': 'Back', title: 'Back', onclick: () => (sound.play('press'), go()) }, svg(glyphs.left))),
    meet = createMeet({ screen, pill, way, sound });
  // What the one on the other phone is doing, in a few words.
  function chip() {
    const text = h('span', {}),
      el = h('p', { class: 'm-company', role: 'status', hidden: true }, h('i', {}), text);
    return [
      el,
      (next, gone) => {
        if (text.textContent !== next) text.textContent = next;
        el.hidden = !next;
        el.toggleAttribute('data-gone', !!gone);
      }
    ];
  }

  // --- Reading a card that isn't on the table -------------------------------------------

  // A small one opens next to itself, while you point at it or once you've pressed it.
  let lifted = null;
  function lower() {
    if (!lifted) return;
    const { el, layer } = lifted;
    lifted = null;
    layer.remove();
    if (el.type === 'button') el.setAttribute('aria-expanded', 'false');
  }
  function raise(el, what, p, more) {
    lower();
    const [W, H] = [innerWidth, innerHeight],
      from = el.getBoundingClientRect(),
      r = lift(W, H, from),
      layer = h('div', { class: 'm-lift', 'aria-hidden': 'true', style: `--em:${r.em}px` }, bookCard(what, p, { ...more, full: true }));
    page.append(layer);
    stand(layer, r, r.em, { W, H }, { up: 0.5, dir: r.x > from.right ? 1 : r.x + r.w < from.x ? -1 : 0 });
    if (layer.animate) layer.animate([{ opacity: 0, transform: `translateX(${Math.sign(from.x - r.x) * 14}px) scale(.96)` }, { opacity: 1, transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.2,.8,.2,1)' });
    impress(layer.firstElementChild, { delay: 90, cue: 'book' });
    lifted = { el, layer, kept: false };
  }
  function readable(el, what, p, more) {
    const mine = () => lifted && lifted.el === el;
    rest(el, (on) => (on ? mine() || raise(el, what, p, more) : mine() && !lifted.kept && lower()));
    el.addEventListener('click', () => {
      sound.play('pick');
      if (mine() && lifted.kept) return lower();
      if (!mine()) raise(el, what, p, more);
      lifted.kept = true;
      if (el.type === 'button') el.setAttribute('aria-expanded', 'true');
    });
    return el;
  }
  // A whole one says it all right where it is.
  function telling(what, p) {
    const front = bookCard(what, p),
      el = h('button', { class: 'm-telling', type: 'button', 'aria-expanded': 'false', onclick: () => (sound.play('pick'), turn({ kept: !is.kept })) }, front),
      is = { kept: false, over: false, count: 0 };
    function turn(next) {
      Object.assign(is, next);
      el.setAttribute('aria-expanded', String(is.kept));
      const show = is.kept || is.over;
      if (show && (!front.hasAttribute('data-full') || next.kept)) {
        const { readings } = edition(front.dataset.plate, p);
        impress(front, { delay: 120, ...readings[is.count++ % readings.length] });
      }
      unfold(front, show);
    }
    rest(el, (over) => turn({ over }));
    return el;
  }

  // --- The title --------------------------------------------------------------------

  function title({ play, resume, learn, two, cards, rules }) {
    const saved = memory.get('match'),
      learned = memory.get('learned') || memory.get('won') || memory.get('lost');
    screen(
      'title',
      h('h1', { class: 'm-hidden' }, 'Meridian'),
      h(
        'div',
        { class: 'm-gate' },
        h('div', { class: 'm-wing' }, pill('Learn to play', learn, !learned && !saved), pill('Two players', two)),
        h('div', { class: 'm-axis' }, coin(saved ? 'Carry on' : 'Play', saved ? resume : play), saved && pill('New match', play)),
        h('div', { class: 'm-wing' }, pill('The rules', rules), pill('All the cards', cards))
      )
    );
  }

  // --- Three out of seven --------------------------------------------------------------

  // With `far`, the other one chooses at the same time, on another phone. `already` is what
  // you've chosen before, and then all there is left to do is wait.
  function choose({ offers, p, two, far, already, leave }) {
    return new Promise((done) => {
      const chosen = [...(already || [])],
        // The one you point at, and the last one you pressed with a finger.
        look = { over: null, last: null },
        // Three places to fill, and how many cards that gives you.
        pips = h('span', { class: 'm-pips' }, [0, 1, 2].map(() => h('i', {}))),
        gives = h('span', {}),
        heard = h('p', { class: 'm-hidden', 'aria-live': 'polite' }),
        go = h('button', { class: 'm-pill m-go', type: 'button', 'data-first': true, disabled: true, onclick: finish }, 'Begin'),
        head = h('h2', {}, two ? `${sides[p]}, choose three projects` : 'Choose three projects'),
        [company, update] = chip(),
        cards = offers.map((id) => {
          const el = h('button', { class: 'm-offer', type: 'button', 'aria-pressed': 'false', onclick: () => toggle(id) }, bookCard({ project: id }, p));
          rest(el, (on) => {
            if (on || look.over === id) Object.assign(look, { over: on ? id : null, last: null });
            tell();
          });
          return el;
        }),
        late = h(
          'div',
          { class: 'm-hours', role: 'radiogroup', 'aria-label': 'How well Night plays' },
          levels.map((name, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(i === level()), onclick: () => setLevel(i) }, name))
        );
      function setLevel(i) {
        memory.keep('hour', i);
        sound.play('pick');
        [...late.children].forEach((el, n) => el.setAttribute('aria-checked', String(n === i)));
      }
      function toggle(id) {
        const at = chosen.indexOf(id),
          full = at < 0 && chosen.length === 3,
          took = at < 0 && !full;
        if (took) {
          chosen.push(id);
          impress(cards[offers.indexOf(id)].firstElementChild, { duration: 860, cue: 'choose' });
        }
        else if (at >= 0) chosen.splice(at, 1);
        if (look.over !== id) look.over = null;
        // You can read a fourth one, but you can't have it.
        look.last = took || (look.last !== id && !(at >= 0 && listed())) ? id : null;
        if (!full) sound.play(took ? 'stand' : 'card', p);
        else if (look.over === id || look.last === id) {
          sound.play('no');
          heard.textContent = 'That’s three already. Press one of them to put it back.';
          if (pips.animate) pips.animate([0, -7, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 260 });
        }
        full ? tell() : count();
        if (listed()) cards[offers.indexOf(id)].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      // The one you point at says what it does, or the last one you've pressed. In a list
      // there's room for all the ones you've chosen.
      const listed = () => shelf.hasAttribute('data-list');
      function tell() {
        cards.forEach((el, i) => {
          const id = offers[i],
            mine = chosen.includes(id),
            open = (look.over ?? look.last) === id || (mine && listed());
          el.toggleAttribute('data-rest', chosen.length === 3 && !mine && !open);
          unfold(el.firstChild, open);
        });
        more();
      }
      function count() {
        const hand = chosen.reduce((n, id) => n + projects[id].draw, 0);
        cards.forEach((el, i) => el.setAttribute('aria-pressed', String(chosen.includes(offers[i]))));
        tell();
        [...pips.children].forEach((el, i) => el.toggleAttribute('data-on', i < chosen.length));
        const tip = `You start with ${hand || 'no'} ${hand === 1 ? 'card' : 'cards'}`;
        gives.replaceChildren(stock(hand, tip));
        heard.textContent = chosen.length < 3 ? `Choose ${3 - chosen.length}${chosen.length ? ' more' : ''}.` : `${tip}.`;
        go.disabled = chosen.length < 3;
      }
      function finish() {
        if (chosen.length < 3) return;
        sound.play('press');
        if (far) settle();
        done(offers.filter((id) => chosen.includes(id)));
      }
      // Your three are chosen, and now it's up to the other one.
      function settle() {
        head.textContent = 'Waiting for Night';
        shelf.parentNode.toggleAttribute('data-settled', true);
        for (const el of cards) el.disabled = true;
        look.over = look.last = null;
        tell();
      }
      const shelf = h('div', { class: 'm-offers', onscroll: more }, cards);
      // Whether there's more of the list further down.
      function more() {
        shelf.toggleAttribute('data-more', shelf.scrollHeight - shelf.clientHeight - shelf.scrollTop > 6);
      }
      screen(
        'choose',
        h('div', { class: 'm-choose', 'data-time': times[p] },
          leave && way(leave),
          h('header', {}, head),
          shelf,
          h('footer', {}, far ? h('div', { class: 'm-with-them' }, company) : two ? h('span', {}) : late, h('div', { class: 'm-tally' }, pips, gives), go, heard))
      );
      now.back = leave;
      now.company = ({ text, gone }) => update(text, gone);
      now.fit = () => {
        const W = shelf.parentNode.clientWidth;
        shelf.parentNode.classList.toggle('m-narrow', W < 560);
        shelf.removeAttribute('data-list');
        const { list, cols, em } = offer(shelf.clientWidth, shelf.clientHeight, cards.length);
        shelf.toggleAttribute('data-list', !!list);
        shelf.style.setProperty('--em', em.toFixed(2) + 'px');
        shelf.style.setProperty('--cols', cols);
        // An open one takes more room, and in the last row it takes it above itself.
        cards.forEach((el, i) => el.toggleAttribute('data-low', i >= cols && Math.floor(i / cols) === Math.ceil(cards.length / cols) - 1));
        tell();
      };
      count();
      now.fit();
      if (already) settle();
      cards.forEach((el, i) => el.animate && el.animate([{ opacity: 0, transform: 'translateY(46px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 160 + i * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    });
  }
  const level = () => memory.get('hour') ?? 0;

  // --- How it ended ------------------------------------------------------------------------

  function results({ S, game }, { again, home, real }) {
    const [company, update] = chip(),
      more = pill('Play again', again, true),
      two = game.mode === 'two',
      p = S.win === 2 ? 0 : S.win,
      head = S.win === 2 ? 'Nobody wins' : two ? `${sides[S.win]} wins` : S.win ? 'Night wins' : 'You win',
      // Everybody saw the third project go. The other ways to end need a word, and so do
      // the two things the lesson has no room for.
      why = game.script ? 'In a match you can also {draw} for 2 {light}, or keep 1 {light} in the lantern.' : { eleven: 'The deck was down to 11 cards', deck: 'The deck ran out twice' }[S.why];
    screen(
      'over',
      h(
        'div',
        { class: 'm-end', 'data-time': times[p] },
        h('div', { class: 'm-three', 'aria-hidden': 'true' }, S.side[p].lanes.map((l) => h('span', { 'data-gone': !l.hp }, h('i', {}, h('img', { src: picture(l.id, p), alt: '' }))))),
        h('h2', {}, head),
        why && h('p', { class: 'm-why-it' }, face(why, spoken)),
        game.far && company,
        h('div', { class: 'm-after' }, game.script ? pill('Play a whole match', real, true) : more, pill('Back to the title', home))
      )
    );
    now.company = ({ text, gone, off }) => {
      update(text, gone);
      more.disabled = !!off;
    };
  }

  // --- Pages ----------------------------------------------------------------------------------

  function dialog(kind, name, { tools, quiet } = {}, ...inside) {
    if (page) page.close();
    const d = h(
      'dialog',
      { class: 'm-dialog', 'data-kind': kind, 'data-time': 'night', 'aria-label': name, tabindex: '-1' },
      h('header', {}, h('h2', {}, name), tools, h('button', { class: 'm-shut', type: 'button', 'aria-label': 'Close', onclick: () => d.close() }, svg(glyphs.shut))),
      h('div', { class: 'm-page' }, inside)
    );
    d.addEventListener('close', () => {
      if (lifted && d.contains(lifted.el)) lower();
      d.remove();
      if (page === d) page = null;
    });
    // A card that's open goes first, and then the page. It also goes when the page moves
    // away under it, or when you press anywhere else.
    d.addEventListener('cancel', (e) => lifted && (e.preventDefault(), lower()));
    d.addEventListener('scroll', lower, true);
    d.addEventListener('click', (e) => lifted && !lifted.el.contains(e.target) && lower(), true);
    for (const n of ['click', 'pointerdown']) d.addEventListener(n, (e) => (e.stopPropagation(), n === 'click' && e.target === d && d.close()));
    root.append(d);
    page = d;
    d.showModal();
    d.focus({ preventScroll: true });
    // How much of its line a small card can show depends on how large it is here.
    if (window.ResizeObserver) new ResizeObserver(() => d.querySelectorAll('.m-small').forEach(fit)).observe(d.querySelector('.m-page'));
    if (!quiet) sound.play('card');
    return d;
  }

  const one = (what, p, el) => readable(h('button', { class: 'm-one', type: 'button', 'aria-label': inWords(what), 'aria-expanded': 'false' }, el), what, p);

  function gallery() {
    const sets = {
        Projects: programme.map((id) => ({ project: id })),
        Characters: Object.keys(cast).map((id) => ({ card: id })),
        Events: [...Object.keys(events).map((id) => ({ card: id })), { parade: true }],
        Anomalies: letters.map((_, i) => ({ letter: i }))
      },
      met = memory.get('letters') || [],
      shelf = h('div', { class: 'm-shelf' }),
      tabs = h('div', { class: 'm-tabs', role: 'tablist' }),
      light = h('div', { class: 'm-tabs', role: 'radiogroup', 'aria-label': 'Which side of the cards' });
    let set = 'Projects',
      p = 0;
    const draw = (what) => (what.letter == null ? telling(what, p) : one(what, p, sign(what.letter, p, met.includes(what.letter))));
    function fill() {
      [...tabs.children].forEach((b) => b.setAttribute('aria-selected', String(b.textContent === set)));
      [...light.children].forEach((b, i) => b.setAttribute('aria-checked', String(i === p)));
      shelf.classList.toggle('m-low', set === 'Anomalies');
      shelf.classList.toggle('m-letters', set === 'Anomalies');
      shelf.replaceChildren(...sets[set].map(draw));
      for (const im of shelf.querySelectorAll('img')) im.loading = 'lazy';
    }
    for (const name of Object.keys(sets)) tabs.append(h('button', { type: 'button', role: 'tab', onclick: () => ((set = name), sound.play('pick'), fill(), (shelf.parentNode.scrollTop = 0)) }, name));
    sides.forEach((name, i) => light.append(h('button', { type: 'button', role: 'radio', onclick: () => ((p = i), sound.play('pick'), fill()) }, name)));
    fill();
    return dialog('cards', 'All the cards', { tools: h('div', { class: 'm-choices' }, tabs, light) }, shelf);
  }

  function rules() {
    const show = (...els) => h('div', { class: 'm-show-it', 'aria-hidden': 'true' }, els),
      part = (name, text, ...pics) => h('section', {}, pics.length > 0 && show(...pics), h('div', {}, h('h3', {}, name), [].concat(text).map((t) => h('p', {}, say(t))))),
      lying = (what, p, props = {}) => readable(h('span', { class: 'm-lying', ...props }, tile(what, p)), what, p, { hurt: props['data-hurt'], gone: props['data-gone'] }),
      passing = (what, p, left) => readable(h('span', { class: 'm-round' }, orb(what, p, left)), what, p),
      lit = () => h('i', { 'data-on': true });
    return dialog(
      'rules',
      'The rules',
      {},
      part('The goal', 'Destroy all three of their projects.', lying({ project: 'olive' }, 1), lying({ project: 'harmonize' }, 1), lying({ project: 'jammin' }, 1, { 'data-gone': true })),
      part('Your turn', 'You draw a card and get 3 light. Spend it in any order you like. Whatever is left at the end is lost.', h('span', { class: 'm-lights' }, lit(), lit(), lit())),
      part(
        'Lanes',
        ['Two characters fit in front of each project, and only the front card can be hit, unless a card says “any”.', 'Characters rest for the turn they arrive in. Projects never do.'],
        lying({ project: 'co' }, 0),
        lying({ card: 'grandma' }, 0),
        lying({ card: 'bert' }, 0, { 'data-lit': 'harm' })
      ),
      part('Moving', 'On your turn, drag your cards wherever you want them, for free. If there’s a card there already, the two change places.', h('span', { class: 'm-round m-plain' }, icon('shift'))),
      part(
        'Damage',
        'The first hit breaks off a corner, and the second one destroys the card. Without that corner a character can’t do anything until it’s healed. A project still can.',
        lying({ card: 'pirate' }, 1),
        lying({ card: 'pirate' }, 1, { 'data-hurt': true })
      ),
      part('Events', 'The number says in how many of your turns it happens.', passing({ card: 'meteors' }, 1, 2), passing({ card: 'lion' }, 1, 1)),
      part('The Parade', 'Cheer, and it sets off or moves a step closer. When it arrives, it damages one of their projects. They choose which.', passing({ parade: true }, 0, 1)),
      part('Discarding', 'What’s in the corner of a card is what you get for discarding it from your hand. That’s free.', h('span', { class: 'm-round m-plain m-corner-of' }, chit('jab')), h('span', { class: 'm-round m-plain m-corner-of' }, chit('light'))),
      part('Anomalies', 'A card from the deck, face down. It can’t do anything, and one hit destroys it.', lying({ letter: 0 }, 0), lying({ letter: 5 }, 1)),
      part('The deck', 'Another card costs 2 light. When the deck runs out, the discards are shuffled. When it runs out again, nobody wins.', h('span', { class: 'm-lying' }, turned())),
      part('The lantern', 'It keeps 1 light for you until a later turn.', h('span', { class: 'm-round m-lit', 'data-held': '2' }, svg(glyphs.lamp))),
      h('section', { class: 'm-key-to' }, h('h3', {}, 'The signs'), h('p', {}, `${matchMedia('(hover: hover)').matches ? 'Point at any card or press it' : 'Press any card'}, and it says what they mean in words. The ones on this page as well.`), h('ul', {}, Object.entries(signs).map(([id, { name, about }]) => h('li', {}, icon(id), h('div', {}, h('b', {}, name), h('span', {}, about)))))),
      matchMedia('(hover: hover)').matches &&
        h(
          'section',
          { class: 'm-key-to' },
          h('h3', {}, 'On a keyboard'),
          h('ul', { class: 'm-keys' }, Object.entries({ 1: 'A card in your hand', E: 'End your turn', D: 'Draw', L: 'The lantern', Z: 'Undo', H: 'Hint', Esc: 'Close' }).map(([k, does]) => h('li', {}, h('kbd', {}, k), h('span', {}, does))))
        ),
      h('p', { class: 'm-thanks' }, 'Meridian is played by the rules of Radlands, a card game by Daniel Piechnick, published by Roxley.')
    );
  }

  function menu({ home, exit: [away, leave], cards, rules: how, loud, sounds, quick, back }) {
    const d = dialog('menu', 'Meridian', { quiet: true }),
      list = h('div', { class: 'm-list' }),
      item = (text, go, note) => h('button', { type: 'button', onclick: go }, h('span', {}, text), note && h('small', {}, note));
    const fill = () =>
      list.replaceChildren(
        item(back ? 'Carry on' : 'Close', () => d.close()),
        item('The rules', how),
        item('All the cards', cards),
        item('Sound', () => (sounds(), fill()), loud() ? 'On' : 'Off'),
        item('Pace', () => (quick(), sound.play('pick'), fill()), memory.fast ? 'Brisk' : 'Calm'),
        ...(back ? [item(back, () => (d.close(), home()))] : []),
        item(away, () => (d.close(), leave()))
      );
    fill();
    d.querySelector('.m-page').append(list);
    return d;
  }
  function tale(lines) {
    return dialog('tale', 'What happened', {}, lines.length ? h('ol', { class: 'm-tale' }, lines.slice().reverse().map((e) => h('li', { 'data-of': times[e.p] || times[0] }, e.face ? [shows(e.face), h('span', { class: 'm-hidden' }, e.text)] : e.text))) : h('p', {}, 'Nothing yet.'));
  }
  function pile(bin) {
    return dialog('pile', 'The discards', {}, h('div', { class: 'm-shelf m-low' }, bin.slice().reverse().map((u) => one({ card: kindOf(u) }, u % 2, small(kindOf(u), u % 2)))));
  }
  // A question with a few answers, [what it says, what it does]. The first one is the one to
  // press if you don't know, and `otherwise` is what happens if you just close it.
  function choice(name, text, list, otherwise) {
    const end = () => ((d.answered = true), d.close()),
      d = dialog('ask', name, {}, text && h('p', {}, text), h('div', { class: 'm-after' }, list.map(([says, go], i) => pill(says, () => (end(), go && go()), !i))));
    d.addEventListener('close', () => d.answered || !otherwise || otherwise());
    return { close: end };
  }
  const ask = (name, text, no, yes, go) => choice(name, text, [[no], [yes, go]]);

  // Two people, one screen. This hangs between them while it changes hands.
  function curtain(p, text) {
    return new Promise((done) => {
      const go = h('button', { class: 'm-pill', type: 'button', 'data-first': true, onclick: open }, 'I’m ready');
      curtained = h(
        'div',
        { class: 'm-curtain', role: 'dialog', 'aria-label': `${sides[p]}. ${text}`, 'data-time': times[p], 'data-sky': 'a' },
        h('span', { class: 'm-emblem' }),
        h('div', {}, h('h2', {}, `${sides[p]}, ${text[0].toLowerCase()}${text.slice(1)}`), h('p', {}, `${sides[1 - p]}, look away.`), go)
      );
      const el = curtained;
      for (const n of ['click', 'pointerdown']) el.addEventListener(n, (e) => e.stopPropagation());
      function open() {
        sound.play('press');
        curtained = null;
        const away = el.animate && el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
        away ? away.finished.finally(() => el.remove()) : el.remove();
        done();
      }
      root.append(el);
      if (el.animate) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
      go.focus({ preventScroll: true });
    });
  }

  return {
    title,
    enter: meet.enter,
    invite: meet.invite,
    choose,
    results,
    company: (what) => now && now.company && now.company(what),
    gallery,
    rules,
    menu,
    tale,
    pile,
    ask,
    choice,
    curtain,
    stop,
    level,
    // How much of a window that stands upright belongs to the other side, if this page says so.
    get line() {
      return now && now.line;
    },
    // A key for the page itself, and the way back from it.
    key: (e) => !!(now && now.key && now.key(e)),
    get back() {
      return now && now.back;
    },
    get opened() {
      return page;
    },
    get curtained() {
      return curtained;
    },
    resize() {
      if (now && now.fit) now.fit();
    }
  };
}
