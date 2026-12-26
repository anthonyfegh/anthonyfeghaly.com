// What lies around the lanes: the line that says what's going on, your light and the
// lantern, what the other side has, and a few small buttons. Whatever there's a sign
// for is shown with it, and whoever has it read out hears a whole sentence.
import { disc, face, shows } from './card.js';
import { glyphs, h, svg } from './ui.js';
import { aloud, spoken } from './words.js';

export function createHud({ root, box = root, calls }) {
  const words = h('p', { class: 'm-words-of-it', 'aria-hidden': 'true' }),
    heard = h('p', { class: 'm-hidden', 'aria-live': 'polite' }),
    next = h('button', { class: 'm-next', type: 'button', hidden: true, onclick: () => calls.onward() }, 'Next'),
    voice = h('div', { class: 'm-voice', 'data-time': 'day' }, words, next),
    lights = h('div', { class: 'm-lights', role: 'img' }),
    pays = h('span', { class: 'm-pays' }),
    gives = h('span', { class: 'm-gives' }),
    lantern = h('button', { class: 'm-lantern', type: 'button', onclick: () => calls.lantern() }, pays, svg(glyphs.lamp), gives),
    tool = (name, glyph, label) => h('button', { class: 'm-tool', type: 'button', 'data-tool': name, 'aria-label': label, title: label, onclick: () => calls[name]() }, svg(glyphs[glyph])),
    tools = { history: tool('history', 'tale', 'What happened'), undo: tool('undo', 'back', 'Undo'), hint: tool('hint', 'idea', 'Hint') },
    purse = h('div', { class: 'm-purse', 'data-time': 'night' }, lights, lantern, h('div', { class: 'm-tools' }, Object.values(tools))),
    menu = h('button', { class: 'm-tool', type: 'button', 'aria-label': 'Menu', title: 'Menu', onclick: () => calls.menu() }, svg(glyphs.menu)),
    loud = h('button', { class: 'm-tool', type: 'button', 'aria-label': 'Sound', title: 'Sound', onclick: () => calls.sound() }, svg(glyphs.loud)),
    corner = h('div', { class: 'm-corner', 'data-time': 'day' }, menu, loud),
    foeLights = h('span', { class: 'm-lights' }),
    foeName = h('span', { class: 'm-foe-name' }),
    foeLamp = h('span', { class: 'm-foe-lamp' }, svg(glyphs.lamp)),
    rival = h('div', { class: 'm-rival', 'data-time': 'night', role: 'img' }, h('span', { class: 'm-foe' }, foeName, foeLights, foeLamp));
  // The answers to a question that can't be answered on the table.
  const answers = h('div', { class: 'm-answers', hidden: true });
  box.append(voice, heard, purse, corner, rival, answers);

  let big = 26,
    said = '',
    asked = '';
  const put = (el, r) => (el.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`);
  // As large as fits. Most lines are short, and the lesson's are not. One that's a little
  // too long gets smaller, because "The" shouldn't be left on a line of its own.
  function fit() {
    let size = big;
    words.style.fontSize = big + 'px';
    words.style.whiteSpace = 'nowrap';
    const wide = voice.clientWidth - parseFloat(getComputedStyle(voice).paddingRight),
      much = words.scrollWidth / wide;
    words.style.whiteSpace = '';
    if (much > 1 && much < 1.4) size = Math.max(13, Math.floor((big / much) * 10 - 1) / 10);
    const least = Math.min(12.5, big);
    words.style.fontSize = size + 'px';
    while (size > least && voice.scrollHeight > voice.clientHeight + 1) words.style.fontSize = (size -= 0.5) + 'px';
  }
  function glow(el, have, usual) {
    const n = Math.max(have, usual);
    if (el.childElementCount !== n) el.replaceChildren(...Array.from({ length: n }, () => h('i', {})));
    [...el.children].forEach((x, i) => x.toggleAttribute('data-on', i < have));
    el.style.setProperty('--n', n);
  }

  return {
    words,
    purse,
    lights,
    lantern,
    rival,
    foeLights,
    foeLamp,
    foeName,
    tools,
    loud,
    menu,
    next,
    resize(T) {
      put(voice, T.voice);
      put(purse, T.purse);
      put(corner, T.corner);
      put(rival, T.rival);
      const bottom = T.wide ? 'night' : 'day';
      purse.dataset.time = bottom;
      corner.dataset.time = T.wide ? 'day' : 'night';
      big = T.wide ? Math.max(14, 27 * T.u) : Math.min(21, Math.max(15, 16.5 * T.u));
      // Where your hand is, or in place of the row under it.
      const { hand, purse: row } = T;
      answers.style.cssText = T.wide ? `left:${hand.x}px;top:${hand.y}px;width:${hand.w}px;height:${hand.h}px` : `left:${row.x}px;bottom:${T.H - row.y - row.h}px;width:${row.w}px;min-height:${row.h}px`;
      answers.dataset.time = bottom;
      fit();
    },
    // `text` is what you see, and `sentence` what you hear, if that says more.
    say(text, { sentence, more = false } = {}) {
      const loud = sentence ?? (text ? aloud(text) : '');
      if (loud && heard.textContent !== loud) heard.textContent = loud;
      if (!text || (text === said && next.hidden === !more)) return;
      said = text;
      words.replaceChildren(...face(text, spoken).filter(Boolean));
      next.hidden = !more;
      fit();
      if (words.animate) words.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 220 });
    },
    get said() {
      return said;
    },
    // It can't be done, and this is why.
    no(text, sentence) {
      if (text || sentence) this.say(text, { sentence, more: !next.hidden });
      if (words.animate) words.animate([0, -7, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 260 });
    },
    // { face, name, go, first }, side by side.
    answer(list) {
      const sig = JSON.stringify(list);
      if (sig === asked) return;
      asked = sig;
      answers.hidden = !list.length;
      root.toggleAttribute('data-asking', list.length > 0);
      answers.replaceChildren(...list.map((a) => h('button', { class: 'm-choice', type: 'button', 'data-first': a.first, 'aria-label': a.name, title: a.name, onclick: a.go }, shows(a.face))));
      if (list.length && answers.animate) answers.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
    },
    // Your light, and what the lantern would do: 0 is empty, 1 is lit for later, 2 can be used.
    mine({ light, held, can, open }) {
      glow(lights, light, 3);
      lights.setAttribute('aria-label', `You have ${light || 'no'} light.`);
      lantern.disabled = !(can || open);
      if (lantern.dataset.held === String(held)) return;
      lantern.dataset.held = held;
      pays.replaceChildren(...(held ? [] : [disc(1)]));
      gives.replaceChildren(...(held === 2 ? [shows('{light:+1}')] : []));
      const tip = held === 2 ? 'Take the light out of the lantern' : held === 1 ? 'The lantern is lit. You can use it next turn.' : 'Pay 1 light to keep 1 for a later turn';
      lantern.setAttribute('aria-label', tip);
      lantern.title = tip;
    },
    theirs({ name, light, held, cards, away }) {
      foeName.textContent = name;
      rival.toggleAttribute('data-away', !!away);
      glow(foeLights, light, 3);
      foeLamp.dataset.held = held;
      rival.setAttribute('aria-label', `${name} holds ${cards === 1 ? '1 card' : cards + ' cards'} and has ${light || 'no'} light${held ? ', and a lit lantern' : ''}.${away ? ` ${name} isn’t here at the moment.` : ''}`);
    },
    tool(name, on) {
      tools[name].disabled = !on;
    },
    // Looking for a good move takes a moment.
    seek(on) {
      tools.hint.toggleAttribute('data-busy', on);
    },
    volume(on) {
      loud.replaceChildren(svg(glyphs[on ? 'loud' : 'quiet']));
      loud.setAttribute('aria-pressed', String(on));
    }
  };
}
