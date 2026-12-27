import { shortest } from '../walk-motion.js';

// The line to the server in tools/rooms that knows who else is out in the village. It says
// where I am, ten times a second and only when that's changed, and passes on what it hears.
// When it breaks, it's tried again quietly. Without it, everything is as it would be alone.
const every = 98;

export function openLine(
  url,
  { look, hear, lost = () => {}, Socket = globalThis.WebSocket, clock = () => performance.now(), later = (job, ms) => setTimeout(job, ms), never = (job) => clearTimeout(job), luck = Math.random }
) {
  // Known to nobody else. Whoever comes back with it is still the same person.
  const key = [...crypto.getRandomValues(new Uint8Array(12))].map((n) => n.toString(16).padStart(2, '0')).join('');
  let socket = null,
    up = false,
    out = false,
    here = null,
    sent = null,
    sentAt = 0,
    due = null,
    retry = null,
    tries = 0;

  const say = (what) => socket.send(JSON.stringify(what)),
    same = (a, b) => a.every((n, i) => n === b[i]);
  function dial() {
    retry = null;
    const line = (socket = new Socket(url));
    line.onopen = () => {
      if (line !== socket) return;
      up = true;
      sent = here;
      sentAt = clock();
      say({ look, key, at: [Math.round(sentAt), ...here] });
    };
    line.onmessage = ({ data }) => {
      if (line !== socket) return;
      tries = 0;
      hear(JSON.parse(data));
    };
    line.onclose = () => {
      if (line !== socket) return;
      socket = null;
      if (up) lost();
      up = false;
      if (out) retry = later(dial, Math.min(3e4, 1000 * 2 ** tries++) * (0.7 + 0.6 * luck()));
    };
  }
  function tell(now) {
    never(due);
    due = null;
    if (!up || same(here, sent)) return;
    const t = Math.round(now);
    // Until just now I was standing still, and that's no news until I walk on.
    if (now - sentAt > 180) say([t - 100, ...sent]);
    say([t, ...here]);
    sent = here;
    sentAt = now;
  }
  return {
    // Where I am. The first time, this also goes out and finds everybody else.
    at({ room, x, z, yaw, pitch, how }, now = false) {
      here = [room, x * 100, z * 100, shortest(yaw) * 100, pitch * 100, how].map((n) => Math.round(n) || 0);
      if (!out) {
        out = true;
        tries = 0;
        dial();
      }
      if (!up || same(here, sent)) return;
      const time = clock(),
        wait = every - (time - sentAt);
      if (wait <= 0 || now) tell(time);
      else due ??= later(() => tell(clock()), wait);
    },
    hello() {
      if (up) say('hello');
    },
    leave() {
      out = false;
      never(retry);
      never(due);
      retry = due = null;
      const line = socket;
      socket = null;
      up = false;
      line?.close(1000);
    }
  };
}
