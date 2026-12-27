// A small WebSocket client for the tests, because Node 20 has none. It follows RFC 6455 on
// its own and shares nothing with the server in tools/rooms, so that a mistake there shows.
import { createHash, randomBytes } from 'node:crypto';
import { connect } from 'node:net';

export function frame(kind, data = '', { last = true, masked = true } = {}) {
  const body = Buffer.from(data),
    mask = randomBytes(4),
    size = body.length < 126 ? [body.length] : body.length < 65536 ? [126, body.length >> 8, body.length & 255] : [127, 0, 0, 0, 0, ...[24, 16, 8, 0].map((n) => (body.length >>> n) & 255)];
  size[0] |= masked ? 128 : 0;
  return Buffer.concat([Buffer.from([(last ? 128 : 0) | kind, ...size]), masked ? mask : Buffer.alloc(0), masked ? body.map((x, i) => x ^ mask[i % 4]) : body]);
}

// Resolves once the line is open, or with `refused` when the server doesn't want to.
export function dial(url, { headers = {}, deaf = false } = {}) {
  const { hostname, port, pathname } = new URL(url),
    key = randomBytes(16).toString('base64'),
    socket = connect(+port, hostname),
    heard = [],
    line = { heard, socket, closed: null, code: null, refused: null };
  let raw = Buffer.alloc(0),
    open = false,
    waiting = [];
  const tell = () => {
    waiting = waiting.filter((look) => !look());
  };
  // The first thing that fits, also if it's already been said.
  line.until = (fits, ms = 1500) =>
    new Promise((done, fail) => {
      const look = () => {
          const found = fits(line);
          if (found) {
            clearTimeout(enough);
            done(found);
          }
          return found;
        },
        enough = setTimeout(() => {
          waiting = waiting.filter((x) => x !== look);
          fail(new Error(`Nothing came that fits ${fits}. Heard: ${JSON.stringify(heard).slice(0, 600)}`));
        }, ms);
      if (!look()) waiting.push(look);
    });
  line.say = (what) => socket.write(frame(1, typeof what === 'string' ? what : JSON.stringify(what)));
  line.raw = (bytes) => socket.write(bytes);
  line.close = (code = 1000) => socket.write(frame(8, Buffer.from([code >> 8, code & 255])));
  line.drop = () => socket.destroy();
  socket.on('error', () => {});
  socket.on('close', () => {
    line.closed = true;
    tell();
  });
  return new Promise((done, fail) => {
    socket.on('connect', () =>
      socket.write(
        [`GET ${pathname} HTTP/1.1`, `Host: ${hostname}:${port}`, 'Upgrade: websocket', 'Connection: Upgrade', `Sec-WebSocket-Key: ${key}`, 'Sec-WebSocket-Version: 13', ...Object.entries(headers).map(([k, v]) => `${k}: ${v}`), '', ''].join('\r\n')
      )
    );
    socket.once('close', () => fail(new Error('closed before it was open')));
    socket.on('data', (bit) => {
      raw = Buffer.concat([raw, bit]);
      if (!open) {
        const end = raw.indexOf('\r\n\r\n');
        if (end < 0) return;
        const top = raw.subarray(0, end).toString();
        raw = raw.subarray(end + 4);
        if (!top.startsWith('HTTP/1.1 101')) {
          line.refused = +top.split(' ')[1];
          done(line);
          return;
        }
        const right = createHash('sha1').update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest('base64');
        if (!top.toLowerCase().includes(`sec-websocket-accept: ${right.toLowerCase()}`)) return fail(new Error(`wrong key in ${top}`));
        open = true;
        done(line);
      }
      while (raw.length >= 2) {
        const [first, second] = raw;
        let size = second & 127,
          from = 2;
        if (size === 126) (size = raw.length < 4 ? Infinity : raw.readUInt16BE(2)), (from = 4);
        else if (size === 127) (size = raw.length < 10 ? Infinity : Number(raw.readBigUInt64BE(2))), (from = 10);
        if (raw.length < from + size) break;
        if (second & 128) throw new Error('A server never masks');
        const body = raw.subarray(from, from + size),
          kind = first & 15;
        raw = raw.subarray(from + size);
        if (kind === 1) heard.push(...JSON.parse(body.toString()));
        if (kind === 8) line.code = body.length > 1 ? body.readUInt16BE(0) : 1005;
        if (kind === 9 && !deaf) socket.write(frame(10, body));
        if (kind === 10) (line.pongs ||= []).push(body.toString());
        tell();
      }
    });
  });
}
