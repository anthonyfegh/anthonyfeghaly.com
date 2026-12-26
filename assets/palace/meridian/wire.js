// The line between two phones, by way of the rooms (tools/rooms/server.mjs). You say things,
// and you hear what the other one says, in one order that's the same for both.
//
// Phones fall asleep, trains go into tunnels, and the rooms themselves may be started again in
// between. All of that stays in here: whatever you say is kept until it has arrived, and a room
// that has been forgotten is opened again with everything that was said in it.
//
// It knows nothing about the game. Anything that two people do in turns could go over it.

// Whatever stands in the way, in one word: `room` (there isn't one with that code), `seat`
// (somebody is sitting there), `busy` (too many tries), or `line` (nobody answers). Later on
// it can be `elsewhere` (you're sitting there in another window), `gone` (somebody else has
// the code by now) or `full`.
export class Trouble extends Error {
  constructor(no) {
    super(no);
    this.no = no;
  }
}
const sleep = (ms) => new Promise((done) => setTimeout(done, ms)),
  name = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(36).padStart(2, '0')).join('');

// As plain text, because then a browser doesn't have to ask first whether it may.
async function post(fetch, to, body, { limit, stop = new AbortController() }) {
  const late = setTimeout(() => stop.abort(), limit);
  try {
    const res = await fetch(to, { method: 'POST', body: JSON.stringify(body), signal: stop.signal }),
      said = await res.json();
    if (res.status >= 500) throw new Error(said.no);
    return { ...said, status: res.status };
  } finally {
    clearTimeout(late);
  }
}
// The first question can take a while, because the rooms go to sleep when nobody's there.
async function insist(to, body, { fetch = globalThis.fetch, pause = 400, limit = 1e4, patience = 2e4 } = {}) {
  const until = Date.now() + patience;
  for (let n = 0; ; n++) {
    let said = null;
    try {
      said = await post(fetch, to, body, { limit: Math.min(limit, Math.max(500, until - Date.now())) });
    } catch {}
    if (said && said.status === 200) return said;
    if (said) throw new Trouble(said.no);
    const rest = Math.min(4000, pause * 2 ** n);
    if (Date.now() + rest > until) throw new Trouble('line');
    await sleep(rest);
  }
}
export async function openRoom(url, about = {}, how) {
  const { code, key, seat, seed } = await insist(url + '/open', { about }, how);
  return { code, key, seat, seed, about, list: [], wait: [] };
}
export async function joinRoom(url, code, how) {
  const { code: real, key, seat, seed, about } = await insist(url + '/join', { code, ticket: name() }, how);
  return { code: real, key, seat, seed, about, list: [], wait: [] };
}

// `room` is what you get from one of those two, or what you kept of it. It's all there is to
// know, so `keep` is called with it whenever something in it has changed.
export function createWire({ url, room, fetch = globalThis.fetch, hold = 2e4, pause = 500, keep = () => {}, heard = () => {}, changed = () => {}, trouble = () => {} }) {
  const tab = name(),
    // The other one: whether they're there, or have left for good, once you've been told.
    // And whether you are.
    now = { sure: false, here: false, left: false, lost: false },
    lines = new Set(),
    naps = new Set();
  let run = 0,
    on = false,
    v,
    take = true,
    hurried = false,
    hearing = null,
    sending = 0,
    mending = null,
    // The list is being read again from the beginning.
    all = false;

  const tell = (next) => {
    const news = Object.keys(next).some((k) => now[k] !== next[k]);
    Object.assign(now, next);
    if (news) changed(now);
  };
  async function ask(path, body, limit, stop = new AbortController()) {
    lines.add(stop);
    try {
      return await post(fetch, url + path, { code: room.code, key: room.key, seat: room.seat, ...body }, { limit, stop });
    } finally {
      lines.delete(stop);
    }
  }
  const nap = (ms) =>
    new Promise((done) => {
      const up = () => (clearTimeout(timer), naps.delete(up), done()),
        timer = setTimeout(up, ms);
      naps.add(up);
    });
  const wake = () => [...naps].forEach((up) => up()),
    longer = (n) => Math.min(4000, pause * 2 ** n);

  // What's in the room's list from number `from` on. Some of it may be here already.
  function absorb(from, list) {
    const news = [],
      had = room.list.length;
    list.forEach(([seat, m], i) => {
      if (from + i < room.list.length) return;
      room.list.push([seat, m]);
      if (seat === room.seat && room.wait.length && JSON.stringify(room.wait[0]) === JSON.stringify(m)) room.wait.shift();
      else news.push([seat, m]);
    });
    if (room.list.length > had) keep(room);
    const again = all && from === 0;
    if (again) all = false;
    if (news.length || again) heard(news, again);
  }
  // The rooms have forgotten this one, or a part of what was said in it.
  function mend(mine) {
    return (mending ??= (async () => {
      const said = await ask('/open', { seed: room.seed, about: room.about, list: room.list }, 1e4);
      if (mine !== run) return;
      if (said.no === 'taken') return end('gone');
      // They have another story there, and that's the one both can read.
      if (said.no === 'apart') {
        room.list = [];
        all = true;
      } else if (said.no) throw new Error(said.no);
    })().finally(() => (mending = null)));
  }
  function end(why) {
    stop();
    trouble(why);
  }

  async function listen(mine) {
    for (let failed = 0; mine === run; ) {
      hurried = false;
      const from = room.list.length;
      try {
        hearing = new AbortController();
        const said = await ask('/hear', { from, v, tab, take }, hold + 6000, hearing);
        if (mine !== run) return;
        if (said.no === 'elsewhere') return end('elsewhere');
        if (said.no === 'room' || said.no === 'short') await mend(mine);
        else if (said.no) throw new Error(said.no);
        else {
          take = false;
          v = said.v;
          absorb(from, said.list);
          if (mine !== run) return;
          tell({ sure: true, here: said.here[1 - room.seat], left: said.left[1 - room.seat], lost: false });
        }
        failed = 0;
        tell({ lost: false });
      } catch {
        if (mine !== run) return;
        // Then the next question isn't one that waits for news, but only whether anybody answers.
        v = undefined;
        if (hurried) continue;
        tell({ lost: true });
        await nap(longer(failed++));
      }
    }
  }
  async function send(mine) {
    if (sending === mine) return;
    sending = mine;
    for (let failed = 0; mine === run && room.wait.length; ) {
      const at = room.list.length,
        [m] = room.wait;
      try {
        const said = await ask('/add', { at, m }, 8000);
        if (mine !== run) break;
        // The line was dead a moment ago, so whatever was open on it won't be answered.
        if (failed) nudge();
        if (said.status === 200) absorb(at, [[room.seat, m]]);
        else if (said.no === 'full') return end('full');
        else if (said.no === 'room' || said.size < at) await mend(mine);
        // Somebody was quicker. It goes in once you've heard what they said.
        else if (said.no === 'late') for (let i = 0; i < 40 && mine === run && room.list.length <= at; i++) await nap(25);
        else throw new Error(said.no);
        failed = 0;
      } catch {
        if (mine !== run) break;
        tell({ lost: true });
        await nap(longer(failed++));
      }
    }
    if (sending === mine) sending = 0;
  }
  // The phone is awake again, or has found another network. A line that was open before
  // may be dead without anybody having noticed, so it's better to ask again right away.
  function nudge() {
    if (!on) return;
    hurried = true;
    v = undefined;
    hearing?.abort();
    wake();
  }
  function stop() {
    on = false;
    run++;
    for (const line of lines) line.abort();
    wake();
  }

  return {
    get here() {
      return now.here;
    },
    get away() {
      return now.sure && !now.here;
    },
    get left() {
      return now.left;
    },
    get lost() {
      return now.lost;
    },
    // Sit down. If you're sitting there in another window as well, that one is told.
    start() {
      stop();
      on = take = true;
      v = undefined;
      listen(run);
      send(run);
    },
    stop,
    say(m) {
      room.wait.push(m);
      keep(room);
      if (on) send(run);
    },
    nudge,
    // Get up, and say so. It still arrives if the page is closed at the same moment.
    leave() {
      stop();
      return fetch(url + '/leave', { method: 'POST', body: JSON.stringify({ code: room.code, key: room.key, seat: room.seat }), keepalive: true }).catch(() => {});
    }
  };
}
