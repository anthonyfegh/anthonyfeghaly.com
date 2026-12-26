// Where two phones find each other: the address of the rooms, which are in tools/rooms.
// Without one, two people have to share a screen.
const out = 'https://meridian-rooms-production.up.railway.app';

// On this computer, or on another one in the same house.
const home = /^(localhost|127\.0\.0\.1|10(\.\d+){3}|192\.168(\.\d+){2}|172\.(1[6-9]|2\d|3[01])(\.\d+){2})$/,
  asked = ({ hostname, search }) => (home.test(hostname) && new URLSearchParams(search).get('rooms')) || '';

export function rooms(at = location, address = out) {
  if (!at.protocol.startsWith('http')) return '';
  return home.test(at.hostname) ? `http://${at.hostname}:${parseInt(asked(at), 10) || 8790}` : address;
}
// What to send to somebody, so that they only have to press it.
export const invitation = (code, at = location) => `${at.origin}/meridian/?${code}${asked(at) && `&rooms=${asked(at)}`}`;
// The address of the page only ever leads to the table where you're sitting, so that starting
// it again doesn't take you anywhere else.
export function uninvited(code, at = location, past = history) {
  const rest = at.search.replace(/^\?([a-z]{4})(&|$)/i, (all, old) => (old.toUpperCase() === code ? all : '?')).replace(/\?$/, '');
  if (rest !== at.search) past.replaceState(past.state, '', at.pathname + rest);
}
