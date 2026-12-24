// Everything that is text or a button: the cards, the clock, the pause page and
// the morning after. The village underneath belongs to stage.js.
import { icon } from './icons.js';
import { look } from './look.js';
import { crews, partnersOf, projectOf, projects, ships, shipsHard } from './projects.js';
import { bugs, clockAt, describe, groupTint, landmarks, skills, tools, topOf } from './rules.js';

// What to say when the light goes out, depending on who did it.
const lastWords = {
  offbyone: 'You counted all of them. There was one more.',
  typo: 'It was a typo. It’s always a typo.',
  nullmoth: 'You followed a null moth, and it was pointing at nothing.',
  merge: 'The merge conflict won the argument.',
  ours: 'You kept the wrong half of a merge conflict.',
  theirs: 'You kept the wrong half of a merge conflict.',
  leak: 'A memory leak got bigger than you.',
  heisen: 'You looked straight at a Heisenbug. It had already moved.',
  race: 'A race condition got there first.',
  stack: 'The stack overflowed.',
  regress: 'You’d already fixed that one.',
  deadlock: 'You waited for the deadlock. The deadlock waited for you.',
  loop: 'You went round and round and round.',
  legacy: 'Nobody remembers who wrote it, but it remembers you.',
  scope: 'The scope crept.',
  deadline: 'The Deadline moved. Towards you.'
};
const many = {
  offbyone: 'off-by-ones', typo: 'typos', nullmoth: 'null moths', merge: 'merge conflicts', leak: 'memory leaks', heisen: 'Heisenbugs', race: 'race conditions',
  stack: 'stack overflows', regress: 'regressions', deadlock: 'deadlocks', loop: 'infinite loops', legacy: 'Legacy Code', scope: 'Scope Creep', deadline: 'The Deadline'
};
const count = (n) => Math.round(n).toLocaleString('en');
const match = () => el('i.match');

export function el(tag, more = {}, ...kids) {
  const [name, ...classes] = tag.split('.'),
    node = document.createElement(name || 'div');
  if (classes.length) node.className = classes.join(' ');
  for (const [key, value] of Object.entries(more)) {
    if (key === 'html') node.innerHTML = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key.startsWith('--')) node.style.setProperty(key, value);
    else if (value === true) node.setAttribute(key, '');
    else if (value !== false && value != null) node.setAttribute(key, value);
  }
  node.append(...kids.flat().filter((kid) => kid != null && kid !== false));
  return node;
}
const art = (tag, name, more) => el(tag, { ...more, html: icon(name) });
const strike = (text, act, more) => el('button.strike', { type: 'button', onclick: act, ...more }, match(), text);
const quiet = (text, act, more) => el('button.quiet', { type: 'button', onclick: act, ...more }, text);
// The project's own card. If it doesn't load, there's still the name.
const photo = (id, more) => el('img', { src: `/play/${id}/card.jpg`, alt: '', onerror: (event) => event.target.remove(), ...more });
// Only the picture on it, without the name next to it.
const still = (id, ...more) => el('span.still', {}, photo(id), ...more);

const chip = (id, more = '') => art(`span.chip${more}`, id, { '--tint': groupTint[skills[id].group] });
const both = ([a, b]) => `${skills[a].name} and ${skills[b].name}`;
const toGo = (n) => (n === 1 ? 'one more level' : `${n} more levels`);
// A row of matches, one for each level. The ones you've struck are burning and
// the one you're about to strike is catching.
const matches = (id, level, next) =>
  el('span.levels', { 'aria-hidden': 'true' }, Array.from({ length: topOf(id) }, (_, i) => el(i < level ? 'i.burning' : next && i === level ? 'i.burning.next' : 'i')));

// One skill as a matchbox label. Something better is on bright paper with a row
// of matches, something new is on black with a seal on it, and something ready to
// ship is gold.
function label(card, game, n) {
  const { id, level, fresh, ship, team, project, rest } = card,
    picked = n === undefined;
  const make = (kind, said, more, ...kids) =>
    el(`${picked ? 'div' : 'button'}.label${kind}`, { type: picked ? null : 'button', 'aria-label': picked ? null : said, ...more },
      ...kids,
      el('span.striker', {}, match(), picked ? null : el('b', { 'aria-hidden': 'true' }, String(n + 1))));
  if (rest) {
    const [name, does, tint, sign] = id === 'oil' ? ['Lamp oil', 'Your skills are as good as they get. Have some light.', '#ffb27a', 'oil'] : ['A quick tidy', 'Every spark on the ground comes to you.', '#7fe8cf', 'star'];
    return make('.rest', `${name}. ${does}`, { '--tint': tint }, el('span.print', {}, art('span.sun', sign), el('strong.name', {}, name), el('span.does', {}, does)));
  }
  if (ship) {
    const { name, does, line } = projectOf[project],
      [a, b] = (team || [id]).map((one) => groupTint[skills[one].group]);
    return make(team ? '.gold.team' : '.gold', `Ready to ship: ${name}. ${team ? `${both(team)} built it together. ` : ''}${does}`, { '--a': a, '--b': b || a },
      el('span.print', {},
        el('span.sun', {}, still(project)),
        el('span.band', {}, team ? el('span.duo', {}, chip(team[0]), chip(team[1])) : chip(id), el('b', {}, team ? 'Ready to ship together' : 'Ready to ship')),
        el('strong.name', {}, name),
        el('span.does', {}, does),
        el('span.used', {}, team ? [el('b', {}, both(team)), ' built this one together.'] : line)));
  }
  const skill = skills[id],
    { name } = ships[id],
    top = topOf(id),
    tool = !!tools[id],
    kind = tool ? 'tool' : 'skill';
  // What it turns into, and what else it could ship with something you have.
  const pair = game && pairFor(id, game);
  const goal = level === top ? ['Then ', el('b', {}, name), ' is ready to ship.'] : ['Level ', String(top), ' ships ', el('b', {}, name), '.'];
  const foot = el('span.goal', {}, still(ships[id].project), el('span', {}, goal, pair && el('span.pair', {}, art('i', pair.other), el('span', {}, pair.text))));
  const said = `${level === top ? `Then ${name} is ready to ship.` : `Level ${top} ships ${name}.`} ${pair ? pair.text : ''}`;
  const body = [el('strong.name', {}, skill.name), el('span.does', {}, describe(id, level)), el('span.used', {}, 'Used in ', el('b', {}, projectOf[skill.project].name), '. ', skill.line), foot];
  const more = { '--tint': groupTint[skill.group] };
  if (picked) return make('', '', more, el('span.print', {}, art('span.sun', id), ...body));
  if (fresh) {
    // Where it goes: next to what you already have.
    const mine = (tool ? game?.tools : game?.know) || [],
      room = Math.max(mine.length + 1, tool ? game?.stats.slots || 4 : 5);
    const slots = el('span.places', { 'aria-hidden': 'true' },
      mine.map((one) => art('i', one.id, { '--tint': groupTint[skills[one.id].group] })), el('i.here', {}, '+'), Array.from({ length: room - mine.length - 1 }, () => el('i')));
    return make('.fresh', `New ${kind}: ${skill.name}. ${describe(id, 1)} ${said}`, more,
      el('span.seal', { 'aria-hidden': 'true' }, el('b', {}, 'New')),
      el('span.print', {}, art('span.sun', id), el('span.band', {}, el('b', {}, `New ${kind}`), slots), ...body));
  }
  return make('.better', `Level up ${skill.name}, from ${level - 1} to ${level} of ${top}. ${describe(id, level)} ${said}`, more,
    el('span.print', {}, art('span.sun', id), el('span.band', {}, el('b', {}, `Level up to ${level}`), matches(id, level - 1, true)), ...body));
}
// The most promising project this skill could ship with one you have.
function pairFor(id, game) {
  const mine = [...game.tools, ...game.know].filter((one) => one.id !== id),
    open = game.pairs([...mine.map((one) => one.id), id]).filter(({ team }) => team.includes(id));
  const best = open
    .map(({ project, team }) => {
      const other = team.find((one) => one !== id);
      return { project, other, left: topOf(other) - mine.find((one) => one.id === other).level };
    })
    .sort((a, b) => a.left - b.left)[0];
  return best && { ...best, text: `With ${skills[best.other].name}, it also ships ${projectOf[best.project].name}.` };
}

// Projects you've shipped, each one a link to the real thing.
const showcase = (list) =>
  el('div.made', {}, list.map(({ project, name, line }) =>
    el('a', { href: `/play/${project}/`, target: '_blank', rel: 'noopener' },
      photo(project, { loading: 'lazy' }),
      el('b', {}, name), el('small', {}, line))));
// Every way to ship a project: one skill on its own, or two of a crew.
const recipes = (list) =>
  el('ul.recipes', {}, list.map(({ project, skill, name }) => {
    const crew = crews[project] || [];
    return el('li', {}, chip(skill), el('div', {}, el('b', {}, name), el('em', {}, `${skills[skill].name} at level ${topOf(skill)}`, crew.length > 0 && `, or ${crew.length > 2 ? 'two of ' : ''}${crew.map((id) => skills[id].name).join(', ').replace(/, ([^,]*)$/, crew.length > 2 ? ' and $1' : ' with $1')}`)));
  }));

export function panel(root, { data, project }) {
  const style = el('style');
  style.textContent = look;
  const field = el('div.field'),
    shade = el('div.shade'),
    flood = el('div.flood'),
    hud = el('div.hud', { hidden: true }),
    screens = el('div'),
    live = el('p.unseen', { 'aria-live': 'polite' });
  const self = el('section.dawn', { 'aria-label': 'Ship by Dawn, a game' }, field, hud, shade, screens, flood, live);

  /* ---------------- while you play ---------------- */
  const fuse = el('div.fuse', {}, el('i'), el('u'), el('b')),
    watch = el('div.watch', {}, el('strong'), el('span')),
    oil = el('div.oil', {}, art('span', 'lamp', { style: 'display:contents' }), el('div', {}, el('u'), el('i')), el('span')),
    kit = el('div.kit'),
    know = el('div.know'),
    pairs = el('div.pairs'),
    squashed = el('span'),
    lamps = el('div.lamps'),
    pause = art('button.knob', 'pause', { type: 'button', 'aria-label': 'Pause', title: 'Pause (Esc)' }),
    sound = el('button.knob', { type: 'button' }),
    boss = el('div.boss', { hidden: true }, el('b'), el('div', {}, el('i'))),
    rush = el('div.rush', {}, el('span', {}, 'Space'), art('i', 'run')),
    words = el('div'),
    ways = el('div'),
    sting = el('div.sting');
  hud.append(sting, words, ways, fuse, watch, el('div.mine', {}, oil, kit, know, pairs), el('div.tally', {}, el('div.knobs', {}, sound, pause), el('div.count', {}, art('span', 'bug', { style: 'display:contents' }), squashed), lamps), boss, rush);
  const shown = {};
  // Only touch the page when something really changed.
  const once = (key, value, act) => {
    if (shown[key] === value) return;
    shown[key] = value;
    act(value);
  };
  function slot({ id, level, shipped, project }, was) {
    const top = topOf(id),
      state = `${level}${!!shipped}`;
    // Something new lands with a bang, something better only jumps.
    const move = !was || was[id] === state ? '' : was[id] ? '.up' : '.new';
    const node = art(`div.slot${shipped ? '.gold' : ''}${move}`, id, { '--tint': groupTint[skills[id].group], '--of': 100 / top, '--got': (100 / top) * level, title: shipped ? projectOf[project].name : `${skills[id].name}, level ${level} of ${top}` });
    node.append(el('u'));
    if (was) was[id] = state;
    return node;
  }
  function fill(row, list, room) {
    row.replaceChildren(...list.map((one) => slot(one, had)), ...Array.from({ length: Math.max(0, room - list.length) }, () => el('div.slot.none')));
  }
  let had = {};
  function update(game) {
    const { hero } = game;
    once('xp', Math.round(Math.min(1, hero.sparks / hero.need) * 200) / 200, (x) => fuse.style.setProperty('--x', x));
    once('level', hero.level, (level) => (fuse.lastChild.textContent = `Level ${level}`));
    once('clock', clockAt(game.time), (time) => (watch.firstChild.textContent = time));
    const hp = Math.max(0, hero.hp / hero.max);
    once('hp', Math.round(hp * 100) / 100, (x) => oil.style.setProperty('--x', x));
    once('points', Math.max(0, Math.ceil(hero.hp)), (points) => (oil.lastChild.textContent = points));
    once('low', hp < 0.3, (low) => oil.toggleAttribute('data-low', low));
    once('kit', game.tools.map((t) => t.id + t.level + !!t.shipped).join() + game.stats.slots, () => fill(kit, game.tools, game.stats.slots));
    once('know', game.know.map((k) => k.id + k.level + !!k.shipped).join(), () => fill(know, game.know, game.know.length ? 5 : 0));
    // What two of them shipped together.
    once('pairs', game.teams.map(({ project }) => project).join(), () =>
      pairs.replaceChildren(...game.teams.map(({ project, team }) => {
        const node = el(`div.duo${had[project] ? '' : '.new'}`, { title: `${projectOf[project].name}, by ${both(team)}` }, chip(team[0]), chip(team[1]));
        had[project] = 1;
        return node;
      }))
    );
    once('squashed', game.squashed, (n) => (squashed.textContent = count(n)));
    once('lamps', game.lamps.map((l) => +l.lit).join(), () =>
      lamps.replaceChildren(...game.lamps.map((l) => art(l.lit ? 'span.glow' : 'span', 'lamp', { title: `${landmarks[l.id].name}${l.lit ? ' is lit' : ' is dark'}` })))
    );
    once('boss', game.boss?.kind || '', (kind) => {
      boss.hidden = !kind;
      if (kind) boss.firstChild.textContent = bugs[kind].name;
    });
    if (game.boss) once('bosshp', Math.round((game.boss.hp / game.boss.max) * 200) / 200, (x) => boss.style.setProperty('--x', x));
    const ready = 1 - Math.min(1, hero.dashIn / (2.6 / (1 + 0.18 * game.stats.dash)));
    once('dash', Math.round(ready * 24) / 24, (x) => {
      rush.lastChild.style.setProperty('--x', x);
      rush.toggleAttribute('data-ready', x === 1);
    });
  }
  function begin(game, title) {
    for (const key in shown) delete shown[key];
    had = {};
    words.replaceChildren();
    ways.replaceChildren();
    said.length = 0;
    for (const key in arrows) delete arrows[key];
    hint(null);
    clearNews();
    curtain(false);
    watch.lastChild.textContent = title || '';
    hud.hidden = false;
    update(game);
  }

  // The night is over: the numbers get out of the way of whatever comes next.
  function curtain(on) {
    self.toggleAttribute('data-over', on);
  }

  /* ---------------- things said in the village ---------------- */
  const said = [];
  function say(text, x, y, z, { kind = '', long = 1.1 } = {}) {
    if (said.length > 7) said.shift().node.remove();
    const node = el(`span.word${kind}`, { '--long': `${long}s` }, el('i', {}, text));
    words.append(node);
    // Measured once, so a long remark can be kept on the screen.
    said.push({ node, x, y, z, left: long, half: node.firstChild.offsetWidth / 2 + 8 });
  }
  const spot = {};
  function place(dt) {
    for (let i = said.length - 1; i >= 0; i--) {
      const one = said[i];
      one.left -= dt;
      if (one.left <= 0) {
        one.node.remove();
        said.splice(i, 1);
        continue;
      }
      const at = typeof one.x === 'object' ? one.x : one;
      one.y += dt * 0.25;
      project(at.x, one.y, at.z, spot);
      const x = Math.max(one.half, Math.min(self.clientWidth - one.half, spot.x));
      one.node.style.transform = `translate(${x.toFixed(1)}px,${spot.y.toFixed(1)}px)`;
    }
  }
  // Something worth walking to, somewhere off the edge.
  const arrows = {};
  function point(key, target, name, color, wide, high) {
    let arrow = arrows[key];
    if (!target) {
      if (arrow) arrow.style.opacity = 0;
      return;
    }
    project(target.x, 0.4, target.z, spot);
    // The corners are taken. On a phone held sideways that's most of the height.
    const flat = high < 520,
      pad = flat ? 150 : Math.min(64, wide * 0.1),
      top = flat ? 78 : 116,
      low = flat ? 58 : boss.hidden && self.dataset.hands !== 'touch' ? 74 : 132;
    const clear = flat ? 34 : pad;
    const inside = spot.x > clear && spot.x < wide - clear && spot.y > (flat ? 34 : top) && spot.y < high - (flat ? 34 : low) && !spot.hidden;
    if (!arrow) {
      if (inside) return;
      arrow = arrows[key] = el('div.way', { '--c': color }, el('u'), art('i', name));
      ways.append(arrow);
    }
    arrow.style.opacity = inside ? 0 : 1;
    if (inside) return;
    const cx = wide / 2,
      cy = (top + high - low) / 2,
      dx = spot.x - cx,
      dy = spot.y - cy;
    const k = Math.min((wide / 2 - pad) / Math.max(1, Math.abs(dx)), ((high - low - top) / 2) / Math.max(1, Math.abs(dy)));
    arrow.style.transform = `translate(${(cx + dx * k).toFixed(1)}px,${(cy + dy * k).toFixed(1)}px)`;
    arrow.style.setProperty('--a', Math.atan2(dy, dx) + 'rad');
  }

  /* ---------------- news ---------------- */
  const waiting = [];
  let current = null,
    poster = null;
  function news(title, text, { bad = false, long = 3.2 } = {}) {
    waiting.push({ title, text, bad, long });
    live.textContent = `${title}. ${text || ''}`;
  }
  function clearNews() {
    waiting.length = 0;
    current?.node.remove();
    poster?.node.remove();
    current = poster = null;
  }
  function tell(dt) {
    if (current && ((current.left -= dt) <= 0 || (waiting.length && current.age > 1.5))) {
      current.node.remove();
      current = null;
    }
    if (current) current.age += dt;
    if (!current && waiting.length) {
      const { title, text, bad, long } = waiting.shift();
      const node = el(bad ? 'div.news.alarm' : 'div.news', { '--long': `${long}s` }, el('b', {}, title), text && el('span', {}, text));
      hud.append(node);
      current = { node, left: long, age: 0 };
    }
    if (poster && (poster.left -= dt) <= 0) {
      poster.node.remove();
      poster = null;
    }
  }
  function shipped(project, team) {
    const { name, line } = projectOf[project];
    poster?.node.remove();
    const node = el('div.shipped', { '--long': '5.6s' }, el('span.snapshot', {}, still(project), team && el('span.duo', {}, chip(team[0]), chip(team[1]))), el('div', {}, el('b', {}, `${name} is live`), el('span', {}, team ? `${both(team)} shipped it together.` : line)));
    hud.append(node);
    poster = { node, left: 5.6 };
    live.textContent = `${name} is live. ${team ? `${both(team)} shipped it together. ` : ''}${line}`;
  }
  let tip = null;
  function hint(html) {
    if (tip?.dataset.text === html) return;
    tip?.remove();
    tip = null;
    if (!html) return;
    tip = el('p.hint', { html, 'data-text': html });
    hud.append(tip);
  }

  /* ---------------- pages ---------------- */
  let page = null;
  function open(node, dim, name) {
    screens.replaceChildren(node);
    page = name;
    self.dataset.shade = dim;
    node.scrollTop = 0;
    (node.querySelector('[data-first]') || node.querySelector('button'))?.focus({ preventScroll: true });
  }
  function close() {
    screens.replaceChildren();
    page = null;
    self.dataset.shade = '';
    field.focus?.({ preventScroll: true });
  }
  function title({ play, record, leave }) {
    const loud = strike('Play with sound', () => play(true), { 'data-first': data.sound !== false }),
      hush = quiet('Play without sound', () => play(false), { 'data-first': data.sound === false });
    const done = projects.filter(({ project }) => data.shipped[project]).length;
    open(
      el('div.screen.title', {},
        el('h2.unseen', {}, 'Ship by Dawn'),
        el('p', {}, 'Every bug I ever wrote is out tonight, and they went for the lights first. Take a tool off my wall, keep your flame alive and ship something before 6 AM.'),
        el('div.acts', {}, loud, hush),
        el('div.acts', {}, done > 0 && quiet(`Shipped so far: ${done} of ${projects.length}`, record), quiet('Back to the garage', leave))),
      'low',
      'title'
    );
  }
  function wall({ start, pick, first, crunch }) {
    const mine = (id) => ['python', 'javascript', 'c', 'speech'].includes(id) || data.shipped[ships[id].project];
    let chosen = mine(first) ? first : 'python',
      hard = crunch;
    const aside = el('aside');
    const pegs = Object.keys(tools).map((id) => {
      const free = mine(id),
        { name } = ships[id];
      return art('button.peg', id, {
        type: 'button',
        role: 'radio',
        '--tint': groupTint[skills[id].group],
        disabled: !free,
        'aria-checked': 'false',
        'aria-label': free ? skills[id].name : `${skills[id].name}. Ship ${name} once to start with it.`,
        title: free ? skills[id].name : `Ship ${name} once to start with ${skills[id].name}`,
        onclick: () => choose(id),
        ondblclick: () => start(chosen, hard)
      });
    });
    const go = strike('Start the night', () => start(chosen, hard), { 'data-first': true });
    const toggle = data.won > 0 && el('button.crunch', { type: 'button', role: 'switch', 'aria-checked': String(!!hard), onclick: (event) => {
      hard = !hard;
      event.currentTarget.setAttribute('aria-checked', String(hard));
    } }, el('i'), el('span', {}, 'Crunch. More bugs, and they hit harder.'));
    function choose(id) {
      chosen = id;
      Object.keys(tools).forEach((tool, i) => pegs[i].setAttribute('aria-checked', String(tool === id)));
      aside.replaceChildren(label({ id, level: 1 }), go, ...(toggle ? [toggle] : []));
      pick?.(id);
    }
    choose(chosen);
    open(
      el('div.screen', {}, el('div.rack', {},
        el('div.plain', {}, el('h2', {}, 'Take one tool off the wall'), el('p', {}, 'You’ll find more on the way. Take one to level 5 and it ships a project. After that it stays up here for you.')),
        el('div.pegs', { role: 'radiogroup', 'aria-label': 'Tools' }, pegs),
        aside)),
      'full',
      'wall'
    );
  }
  let cards = [],
    shuffle = null;
  function choice(game, { choose, reroll }) {
    const { offer, reason, hero, rerolls } = game,
      ripe = offer.filter((card) => card.ship).map(({ project }) => projectOf[project].name);
    let busy = false;
    const row = el(offer.length > 3 ? 'div.deal.four' : 'div.deal');
    cards = offer.map((card, i) => {
      const node = label(card, game, i);
      node.style.setProperty('--n', i);
      node.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        node.classList.add('struck');
        row.classList.add('done');
        choose(i);
      });
      return node;
    });
    row.append(...cards);
    shuffle = el('button', { type: 'button', disabled: rerolls < 1, onclick: () => busy || reroll() }, art('span', 'dice', { style: 'display:contents' }), rerolls ? `Shuffle, ${rerolls} left` : 'No shuffles left');
    open(
      el('div.screen.choice', {},
        el('h2', {}, reason === 'gift' ? 'A free skill' : `Level ${hero.level}`),
        el('p', {}, ripe.length > 1 ? `${ripe.length} projects are ready to ship.` : ripe.length ? `${ripe[0]} is ready to ship.` : 'Strike one.'),
        row,
        el('div.extra', {}, shuffle, el('span.keys', {}, `${offer.map((_, i) => i + 1).join(', ')} to pick, R to shuffle`))),
      'full',
      'choice'
    );
    screens.querySelector('.label').focus({ preventScroll: true });
    live.textContent = cards.map((node, i) => `${i + 1}: ${node.getAttribute('aria-label')}`).join(' ');
  }
  function paused(game, { resume, restart, leave, toggle, loud }) {
    const hush = quiet(loud() ? 'Turn the sound off' : 'Turn the sound on', () => {
      toggle();
      hush.textContent = loud() ? 'Turn the sound off' : 'Turn the sound on';
    });
    open(
      el('div.screen', {}, el('div.page.plain', {},
        el('h2', {}, `Paused at ${clockAt(game.time)}`),
        el('div.acts', {}, strike('Keep going', resume, { 'data-first': true }), quiet('Start again', restart), hush, quiet('Leave the night', leave)),
        el('section', {}, el('h3', {}, 'What you’re building'), el('p', {}, 'Every skill ships a project when it reaches its top level.'), el('ul.recipes', {}, [...game.tools, ...game.know].map(mineAs))),
        together(game))),
      'full',
      'paused'
    );
  }
  // One of your skills, and how far it is from shipping.
  function mineAs({ id, level, shipped: done }) {
    const left = topOf(id) - level;
    return el(done ? 'li.done' : 'li', {}, chip(id, done ? '.gold' : ''), el('div', {}, el('b', {}, ships[id].name), matches(id, level), el('em', {}, done ? `Shipped by ${skills[id].name}` : left ? `${skills[id].name} needs ${toGo(left)}` : `${skills[id].name} is ready. Pick it next time.`)));
  }
  // Two of yours that once built something, and who else to look out for.
  function together(game) {
    const held = [...game.tools, ...game.know],
      left = (id) => topOf(id) - held.find((one) => one.id === id).level,
      ids = held.map(({ id }) => id),
      out = new Set(game.shipped.map(({ project }) => project));
    const rows = game.teams.map(({ project, team }) => el('li.done', {}, el('span.duo', {}, chip(team[0], '.gold'), chip(team[1], '.gold')), el('div', {}, el('b', {}, projectOf[project].name), el('em', {}, `Shipped by ${both(team)}`))));
    for (const { project, team } of game.pairs(ids)) {
      const need = team.filter(left).map((id) => `${skills[id].name} needs ${toGo(left(id))}`);
      rows.push(el('li', {}, el('span.duo', {}, chip(team[0]), chip(team[1])), el('div', {}, el('b', {}, projectOf[project].name), el('em', {}, need.length ? need.join(', ') : `${both(team)} are ready. Pick it next time.`))));
    }
    const seen = new Set([...out, ...game.pairs(ids).map(({ project }) => project)]);
    const wish = held
      .flatMap(({ id }) => partnersOf(id).map((other) => ({ id, ...other })))
      .filter(({ skill, project }) => !ids.includes(skill) && !seen.has(project))
      .sort((a, b) => left(a.id) - left(b.id));
    for (const { id, skill, project } of wish) {
      if (rows.length > 8 || seen.has(project)) continue;
      seen.add(project);
      rows.push(el('li', {}, el('span.duo', {}, chip(id), chip(skill, '.off')), el('div', {}, el('b', {}, projectOf[project].name), el('em', {}, `Look out for ${skills[skill].name}`))));
    }
    return rows.length > 0 && el('section', {}, el('h3', {}, 'Better together'), el('p', {}, 'Two skills that built something together can ship that one too, once they’re both at the top.'), el('ul.recipes', {}, rows));
  }
  function record({ back }) {
    const done = projects.filter(({ project }) => data.shipped[project]),
      rest = projects.filter(({ project }) => !data.shipped[project]);
    open(
      el('div.screen', {}, el('div.page.plain', {},
        el('h2', {}, rest.length ? `${done.length} of ${projects.length} shipped` : 'You shipped everything I ever made'),
        el('div.acts', {}, strike('Back', back, { 'data-first': true })),
        done.length > 0 && el('section', {}, el('h3', {}, 'Yours to open'), el('p', {}, 'These are real things I made. Have a look.'), showcase(done)),
        rest.length > 0 && el('section', {}, el('h3', {}, 'Still to ship'), el('p', {}, 'Take a skill to its top level and its project is ready. Two skills that worked on something together can ship it as well.'), recipes(rest)))),
      'full',
      'record'
    );
  }
  function over(game, first, { again, leave }) {
    const { won, time, squashed: total, level, shipped: list, by } = game.over;
    const tonight = list.map(({ project }) => projectOf[project]);
    // Whatever was closest to going out.
    const near = [...game.tools, ...game.know].filter((one) => !one.shipped).sort((a, b) => topOf(a.id) - a.level - topOf(b.id) + b.level || shipsHard(ships[b.id].project) - shipsHard(ships[a.id].project))[0];
    const short = near && topOf(near.id) - near.level;
    const nudge = near && `${skills[near.id].name} was ${short ? `${short === 1 ? 'one level' : `${short} levels`} away from shipping` : 'ready to ship'} ${ships[near.id].name}.`;
    const notes = `Ship by Dawn: ${won ? 'I made it to 6 AM' : `my light went out at ${clockAt(time)}`}, squashed ${count(total)} bugs${tonight.length ? ` and shipped ${tonight.map(({ name }) => name).join(', ').replace(/, ([^,]*)$/, ' and $1')}` : ''}. anthonyfeghaly.com`;
    const copy = quiet('Copy my release notes', async () => {
      try {
        await navigator.clipboard.writeText(notes);
        copy.textContent = 'Copied';
      } catch {
        copy.replaceWith(el('p.small', { style: '-webkit-user-select:text;user-select:text' }, notes));
      }
    });
    const fact = (name, value) => el('div', {}, el('dt', {}, name), el('dd', {}, value));
    const kinds = Object.entries(game.tally).reduce((all, [kind, n]) => {
      const name = kind === 'ours' || kind === 'theirs' ? null : many[kind];
      if (name) all.push([name, n]);
      return all;
    }, []).sort((a, b) => b[1] - a[1]);
    open(
      el('div.screen', {}, el('div.page.plain', {},
        el('div', {}, el('h2', {}, !won ? `The light went out at ${clockAt(time)}` : list.length ? 'You shipped by dawn' : 'You made it to dawn'), el('p', { style: 'margin-top:12px;font-size:20px' }, won ? 'It’s 6 AM, the lights are back and nothing crashed.' : lastWords[by] || 'It was a long night.')),
        el('div.acts', {}, strike('Another night', again, { 'data-first': true }), copy, quiet('Back to the garage', leave)),
        first.firstWin && el('p', {}, 'Crunch is open now. You’ll find the switch next to the tools.'),
        el('dl.facts', {}, fact('Bugs squashed', count(total)), fact('Level', level), fact('Lamps lit', `${game.lamps.filter((l) => l.lit).length} of 6`), fact(first.best ? 'Longest night yet' : 'Longest night', clockAt(Math.max(data.best, time)))),
        el('section', {}, el('h3', {}, tonight.length ? 'Shipped tonight' : 'Nothing shipped tonight'), el('p', {}, tonight.length ? 'These are real. Have a look.' : nudge), tonight.length > 0 && showcase(tonight)),
        kinds.length > 0 && el('p.kinds', {}, kinds.map(([name, n]) => el('span', {}, el('b', {}, name === 'Legacy Code' || name === 'Scope Creep' || name === 'The Deadline' ? '' : count(n) + ' '), name))),
        el('p.small', {}, 'Every skill and every project in this game is real. The bugs are made up, mostly.'))),
      won ? 'dawn' : 'full',
      'over'
    );
  }

  /* ---------------- moving around the pages with keys or a pad ---------------- */
  function step(by) {
    const all = [...screens.querySelectorAll('button:not(:disabled),a[href]')].filter((node) => node.offsetParent);
    if (!all.length) return;
    const at = all.indexOf(document.activeElement);
    all[(at + by + all.length) % all.length].focus();
  }

  root.append(style, self);
  self.dataset.shade = '';
  return {
    self,
    field,
    hud,
    flood,
    pause,
    sound,
    rush,
    get page() {
      return page;
    },
    get cards() {
      return cards;
    },
    begin,
    choice,
    close,
    curtain,
    quiet: clearNews,
    // Where the words on the title start, in pixels from the top.
    words: () => (page === 'title' ? screens.querySelector('p').getBoundingClientRect().top - self.getBoundingClientRect().top : 0),
    hint,
    news,
    over,
    paused,
    point,
    record,
    reroll: () => shuffle?.click(),
    say,
    shipped,
    step,
    title,
    wall,
    update,
    frame(dt) {
      place(dt);
      tell(dt);
    },
    hour: (name) => (watch.lastChild.textContent = name),
    hurt() {
      sting.classList.remove('glow');
      void sting.offsetWidth;
      sting.classList.add('glow');
    },
    hands: (name) => (self.dataset.hands = name),
    loud(on) {
      sound.innerHTML = icon(on ? 'sound' : 'mute');
      sound.setAttribute('aria-label', on ? 'Turn the sound off' : 'Turn the sound on');
      sound.title = on ? 'Sound off (M)' : 'Sound on (M)';
    },
    stop() {
      self.remove();
      style.remove();
    }
  };
}
