// Two people who each play on a phone of their own. This holds what the two of them share,
// the match and the line between them, and it brings the screen to wherever that match is.
//
// The table stays yours, whatever happens to the page (see seat.js). Only leaving it on
// purpose gives it up, or sitting down at another one.
import { createDuel, edition } from './duel.js';
import { mover } from './rules.js';
import { openSeat } from './seat.js';
import { invitation, rooms, uninvited } from './where.js';
import { Trouble, createWire, joinRoom, openRoom } from './wire.js';

const // How long the other one can be away before anything is made of it: once you've chosen
  // your projects, when it's their turn, and after you've said that you'll wait.
  brief = 2e4,
  long = 4e4,
  longer = 9e4,
  names = ['You', 'Night'];

// `to` are the scenes: title, share, meet, lights, choose, begin and over.
export function createPair({ sound, front, play, to }) {
  const url = rooms(),
    seat = openSeat();
  // { room, duel, wire }, as long as you're sitting at a table.
  let now = null,
    // What's on the screen: `meet`, `invite`, or `draft`, `table` and `over` with the number of
    // the match. The first two are pages where people find each other.
    seen = '',
    page = null,
    // Since when they've been away, how long that's all right, and what's said about it.
    since = 0,
    patience = long,
    asked = null,
    timer = 0,
    lock = null,
    title = null;

  const keep = () => now && seat.keep({ ...now.room, over: now.duel.S.step === 'over' }),
    // You're not at that table any more, so it's free for somebody else.
    quits = (room) => createWire({ url, room }).leave(),
    // Whether another window of this browser is sitting on the seat you have.
    taken = (room) => (seat.own ? Promise.resolve(false) : seat.taken(room));

  // --- Finding each other -----------------------------------------------------------------

  function meet(code) {
    seen = 'meet';
    to.meet(() => front.enter({ code, join, open, share: to.share, back: home }));
  }
  // Back to the table you still have, if there's one. In another window it isn't yours.
  async function home() {
    const had = seat.get();
    uninvited();
    if (!had) return to.title();
    const theirs = await taken(had);
    if (now || seen !== 'meet') return;
    theirs ? to.title() : again(had);
  }
  // `up` says whether that page is still there.
  async function join(code, up) {
    const had = seat.get();
    if (had && had.code === code && !(await taken(had))) return void (up() && again(had));
    const room = await joinRoom(url, code),
      fits = room.about.game === 'meridian' && room.about.edition === edition;
    // It's no use sitting down, or you've thought better of it in the meantime.
    if (!fits || !up()) quits(room);
    if (!fits) throw new Trouble('old');
    if (!up()) return;
    sit(room);
    follow();
  }
  function invite() {
    seen = 'invite';
    to.meet(() => (page = front.invite({ back: () => (leave(), meet()), again: open })));
    return page;
  }
  async function open() {
    const mine = invite();
    try {
      const room = await openRoom(url, { game: 'meridian', edition });
      if (!mine.up) return void quits(room);
      sit(room);
      follow();
    } catch (error) {
      if (!error.no) console.error(error);
      if (mine.up) mine.failed(error.no);
    }
  }
  // Somebody has come in. That's worth a moment before you both begin.
  function welcome() {
    const mine = page;
    if (!mine.here()) return;
    to.lights(1);
    sound.play('supply');
    call('Night is here');
    setTimeout(() => mine.up && follow(), 1300);
  }
  // Whether there's anybody to play with, or a seat to be had.
  function company() {
    const { room, wire, duel } = now;
    if (wire.here) return true;
    return !!room.met && !wire.left && (!wire.sure || !duel.S.picks[0] || Date.now() - since < brief);
  }

  // --- At the table ---------------------------------------------------------------------------

  function sit(room) {
    // There's only one table for you, so you get up from the one you had.
    const had = seat.get();
    if (had && had.code !== room.code) taken(had).then((yes) => yes || quits(had));
    uninvited(room.code);
    const duel = createDuel({ room }),
      wire = createWire({ url, room, keep, heard: duel.hear, changed, trouble });
    now = { room, duel, wire };
    since = 0;
    patience = long;
    Object.assign(duel, {
      onsay(m) {
        wire.say(m);
        look();
      },
      onnews: follow,
      onjump() {
        if (seen !== `table ${duel.n}`) return;
        if (duel.S.step === 'play') play.anew();
        else seen = '';
      },
      onapart: () => trouble('apart')
    });
    keep();
    wire.start();
    wakeful();
  }
  const again = (room) => (sit(room), follow());
  // You get up, and they're told.
  function leave() {
    if (now) {
      now.wire.leave();
      seat.keep(null);
    }
    forget();
    uninvited();
  }
  function forget() {
    clearTimeout(timer);
    if (now) now.wire.stop();
    now = asked = null;
    seen = '';
    wakeful();
  }
  const bye = () => (leave(), to.title());
  function quit() {
    if (!now || now.duel.S.step === 'over' || now.wire.left) return bye();
    front.choice('Leave the table?', 'That’s the end of the match for both of you.', [['Stay'], ['Leave', bye]]);
  }

  // Where the match is, and that's what belongs on the screen.
  function follow() {
    if (!now) return;
    const { duel, wire, room } = now,
      { S, n } = duel,
      // What the table tells about the match so far is kept with the room.
      told = (story) => ((room.told = story), keep()),
      about = { mode: 'far', names, far: { duel, wire, told } };
    if (S.step === 'draft') {
      if (!room.seat && !company()) {
        if (seen !== 'invite') invite();
        page.ready({ code: room.code, link: invitation(room.code), lost: wire.lost });
      } else {
        if (seen !== `draft ${n}`) {
          const mine = (seen = `draft ${n}`);
          to.choose(S, { chosen: S.picks[0], leave: quit }).then((list) => {
            if (!now || seen !== mine) return;
            duel.say({ do: 'pick', list });
            follow();
          });
        }
        tell();
      }
    } else if (S.step === 'play') {
      if (mover(S) === 0) call('Your turn');
      if (seen === `table ${n}`) play.news();
      else {
        // It begins now, or it was already going on when this page was opened.
        const fresh = seen === `draft ${n}`,
          T = duel.table();
        seen = `table ${n}`;
        to.begin(fresh ? T : { ...T, log: [] }, { ...about, ...(!fresh && { ...room.told, laid: true }) }, fresh);
      }
    } else if (seen === `over ${n}`) tell();
    // The table gets there by itself.
    else if (seen !== `table ${n}`) {
      seen = `over ${n}`;
      to.over({ S: duel.table(), game: about, stats: {} });
    }
    if (S.step === 'over') keep();
    look();
  }
  // How it is with the other one, in a few words.
  function tell() {
    const { wire, duel } = now,
      { S, again } = duel,
      over = S.step === 'over',
      word = () => {
        if (wire.lost) return 'You’re offline';
        if (wire.left) return 'Night has left';
        if (over && again[0]) return 'Waiting for Night';
        if (over && again[1]) return 'Night wants to play again';
        if (wire.away) return 'Night is away';
        return over ? '' : S.picks[1] ? 'Night is ready' : 'Night is choosing';
      };
    front.company({ text: word(), gone: wire.away || wire.lost, off: over && (again[0] || wire.left) });
  }

  // --- When somebody is gone -----------------------------------------------------------------

  function changed({ here, sure }) {
    if (!now) return;
    if (here) {
      now.room.met = true;
      since = 0;
      patience = long;
      keep();
    } else if (sure) since ||= Date.now();
    if (seen === 'invite' && here) return welcome();
    follow();
  }
  // They've been gone for a while, and the match can't go on without them.
  function look() {
    clearTimeout(timer);
    if (!now) return;
    const { wire, duel, room } = now,
      { S } = duel,
      gone = wire.away && !wire.lost,
      later = (ms) => void (timer = setTimeout(follow, ms));
    if (!gone && asked) {
      asked.close();
      asked = null;
    }
    // Whoever is still choosing can do that without them.
    if (!gone || asked || S.step === 'over' || seen === 'invite' || (S.step === 'draft' && !S.picks[0] && !wire.left)) return;
    const left = wire.left && patience !== longer,
      rest = (S.step === 'draft' && !room.seat ? brief : patience) - (Date.now() - since);
    if (!left && rest > 0) return later(rest + 50);
    // Not in the middle of something, and not as long as it's your turn anyway.
    if (front.opened || (S.step === 'play' && !(left ? play.still : play.waits))) return later(900);
    const wait = () => {
        asked = null;
        since = Date.now();
        patience = longer;
        look();
      },
      stay = ['Keep waiting', wait],
      home = ['Back to the title', bye],
      computer = S.step === 'play' ? [['Let the computer play on', alone]] : [];
    if (!wire.left) asked = front.choice('Night is away', 'The match goes on as soon as they’re back.', [stay, ...(computer.length ? computer : [home])], wait);
    else if (room.seat) asked = front.choice('Night has left', '', [...computer, home], wait);
    else asked = front.choice('Night has left', `They can still come back with ${room.code}.`, [...computer, stay], wait);
  }
  // Somebody has to play their cards.
  function alone() {
    const S = now.duel.table(),
      { told } = now.room;
    leave();
    to.begin({ ...S, log: [] }, { mode: 'cpu', level: front.level(), names, ...told, laid: true });
  }
  function trouble(why) {
    if (!now) return;
    const { wire, duel } = now,
      home = ['Back to the title', bye],
      computer = duel.S.step === 'play' ? [['Let the computer play on', alone]] : [];
    if (why === 'elsewhere') {
      // The other window goes on with it, so it isn't given up.
      const away = () => (forget(), seat.drop(), to.title());
      return front.choice('You’re playing in another window', '', [['Play here', wire.start], ['Back to the title', away]], away);
    }
    wire.stop();
    if (why === 'apart') front.choice('The two phones don’t agree', 'Reload the page on both of them.', [['Reload', () => location.reload()], ...(computer.length ? computer : [home])]);
    else if (why === 'full') front.choice('That was a lot of matches', 'Get a new code to play on.', [...computer, home], bye);
    else front.choice('This table is gone', 'Nobody has been here for too long.', [...computer, home], bye);
  }

  // --- The phone itself ---------------------------------------------------------------------------

  // It doesn't fall asleep while the other one thinks.
  async function wakeful() {
    if (!navigator.wakeLock || document.hidden) return;
    if (!now) {
      if (lock) lock.release().catch(() => {});
      lock = null;
      return;
    }
    if (lock && !lock.released) return;
    try {
      lock = await navigator.wakeLock.request('screen');
    } catch {}
    // You may have got up in the meantime.
    if (!now) wakeful();
  }
  // The name of the page says so when you're looking at another one.
  function call(text) {
    if (!document.hidden) return;
    title ??= document.title;
    document.title = text;
  }
  function back() {
    if (document.hidden) return;
    if (title !== null) document.title = title;
    title = null;
    if (!now) return;
    now.wire.nudge();
    wakeful();
  }
  // Somebody is waiting for you, or was a moment ago. With a code, that may be somebody else.
  // It tells you whether there's something on the screen now.
  function arrive(code) {
    const asked = code && code.toUpperCase(),
      room = url && seat.get();
    if (!url || !(room || asked)) return false;
    // This may be another table. The one you have is still yours until you sit down there.
    if (!room || (asked && asked !== room.code)) return meet(asked), true;
    if (seat.own) return again(room), true;
    // It's from another window. If that one is still open and waits for somebody, then it goes
    // on waiting there, and you can even sit down across from yourself.
    taken(room).then((yes) => {
      if (now) return;
      if (!yes || room.met || room.seat) again(room);
      else if (asked) front.choice('You opened this table', 'It’s waiting in another window.', [['Wait here instead', () => again(room)], ['Sit on the other side', () => meet(asked)]], () => again(room));
    });
    return false;
  }

  const events = [
    [document, 'visibilitychange'],
    [window, 'online'],
    [window, 'pageshow']
  ];
  for (const [on, name] of events) on.addEventListener(name, back);

  return {
    // Whether two phones can find each other at all.
    get open() {
      return !!url;
    },
    // Whether you're sitting at a table with somebody.
    get on() {
      return !!now;
    },
    get table() {
      return now;
    },
    meet,
    quit,
    bye,
    arrive,
    // How it ended is on the screen now.
    ended() {
      if (!now) return;
      seen = `over ${now.duel.n}`;
      follow();
    },
    again() {
      now.duel.say({ do: 'again' });
      follow();
    },
    // The game is put away. The table stays yours.
    rest() {
      forget();
      seat.close();
      for (const [on, name] of events) on.removeEventListener(name, back);
      if (title !== null) document.title = title;
    }
  };
}
