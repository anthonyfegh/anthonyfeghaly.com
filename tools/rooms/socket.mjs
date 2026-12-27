// A line that stays open, so that both ends can talk whenever they like: a WebSocket, as in
// RFC 6455, and only as much of it as short messages need.
import { createHash } from 'node:crypto';

const magic = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function frame(kind, body) {
  const { length } = body,
    head = length < 126 ? Buffer.from([128 | kind, length]) : length < 65536 ? Buffer.from([128 | kind, 126, length >> 8, length & 255]) : Buffer.alloc(10);
  if (length >= 65536) {
    head[0] = 128 | kind;
    head[1] = 127;
    head.writeBigUInt64BE(BigInt(length), 2);
  }
  return Buffer.concat([head, body]);
}

export function refuse(socket, status, why) {
  socket.end(`HTTP/1.1 ${status} ${why}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
}

// `heard` gets every message as text. `closed` is told once that it's over, and whether one
// of them said so or the line just broke. `pulse` is how often to ask if they're still there.
export function accept(req, socket, head, { most = 512, pulse = 2e4, heard, closed }) {
  const { headers } = req,
    key = headers['sec-websocket-key'] || '';
  if (!/^websocket$/i.test(headers.upgrade || '') || headers['sec-websocket-version'] !== '13' || !/^[A-Za-z0-9+/]{22}==$/.test(key)) {
    refuse(socket, 400, 'Bad Request');
    return null;
  }
  let raw = Buffer.alloc(0),
    parts = null,
    size = 0,
    over = false,
    quiet = 0;

  const write = (bytes) => {
    if (socket.destroyed || !socket.writable) return;
    socket.write(bytes);
    // Somebody whose line is too slow for all of this gets a new one later on.
    if (socket.writableLength > 5e5) socket.destroy();
  };
  function end(said) {
    if (over) return;
    over = true;
    clearInterval(beat);
    closed(said);
  }
  function close(code = 1000) {
    if (over) return;
    write(frame(8, Buffer.from([code >> 8, code & 255])));
    end(true);
    socket.end();
    setTimeout(() => socket.destroy(), 1000).unref();
  }
  const beat = setInterval(() => {
    // Nothing came back the last two times.
    if (quiet++ > 1) socket.destroy();
    else write(frame(9, Buffer.alloc(0)));
  }, pulse);
  beat.unref();

  function take(first, body) {
    const kind = first & 15,
      last = first & 128;
    if (first & 112) return close(1002);
    if (kind > 7) {
      if (!last || body.length > 125) return close(1002);
      if (kind === 8) return close(body.length > 1 ? body.readUInt16BE(0) : 1000);
      if (kind === 9) return write(frame(10, body));
      return kind === 10 ? undefined : close(1002);
    }
    if (kind === 2) return close(1003);
    if (kind > 2 || !!parts !== (kind === 0)) return close(1002);
    parts ||= [];
    size += body.length;
    if (size > most) return close(1009);
    parts.push(body);
    if (!last) return;
    const text = Buffer.concat(parts).toString();
    parts = null;
    size = 0;
    heard(text);
  }
  function read(bit) {
    quiet = 0;
    raw = raw.length ? Buffer.concat([raw, bit]) : bit;
    while (!over && raw.length > 1) {
      let length = raw[1] & 127,
        from = 2;
      if (!(raw[1] & 128)) return close(1002);
      if (length === 127) return close(1009);
      if (length === 126) {
        if (raw.length < 4) return;
        length = raw.readUInt16BE(2);
        from = 4;
      }
      if (length > most) return close(1009);
      if (raw.length < from + 4 + length) return;
      const mask = raw.subarray(from, from + 4),
        body = Buffer.from(raw.subarray(from + 4, from + 4 + length));
      for (let i = 0; i < length; i++) body[i] ^= mask[i & 3];
      const [first] = raw;
      raw = raw.subarray(from + 4 + length);
      take(first, body);
    }
  }

  socket.setTimeout(0);
  socket.setNoDelay(true);
  socket.on('error', () => {});
  socket.on('close', () => end(false));
  // Their half of it is closed, and this server would keep its own half open for ever.
  socket.on('end', () => socket.destroy());
  socket.on('data', read);
  const answer = createHash('sha1').update(key + magic).digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${answer}\r\n\r\n`);
  if (head.length) read(head);
  return { close, say: (text) => over || write(frame(1, Buffer.from(text))) };
}
