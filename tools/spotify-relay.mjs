// Optional private service for the hosted gramophone. Keep this process and
// its refresh token outside the GitHub Pages document root. Node 20+.
import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readPlayback } from '../assets/palace/listening.js';

const callback = 'http://127.0.0.1:8768/callback';
const scope = 'user-read-currently-playing';
const origin = 'https://anthonyfeghaly.com';
const config = join(homedir(), '.config', 'anthony-playing');
const file = join(config, 'grant.json');
const tokenURL = 'https://accounts.spotify.com/api/token';

async function store(grant) {
  if (!grant) return rm(file, { force: true });
  await mkdir(config, { recursive: true, mode: 0o700 });
  const tmp = file + '.' + randomBytes(8).toString('hex');
  await writeFile(tmp, JSON.stringify(grant), { mode: 0o600, flag: 'wx' });
  await rename(tmp, file);
}

const post = (values, send = fetch) =>
  send(tokenURL, {
    method: 'POST',
    body: new URLSearchParams(values),
    signal: AbortSignal.timeout(4200),
    redirect: 'error'
  });

// Separate, local-only setup. The public route cannot start an account
// connection or take a visitor's token.
async function authorize(client_id) {
  if (!client_id) throw Error('Set SPOTIFY_CLIENT_ID for the connection.');
  const state = randomBytes(32).toString('base64url');
  const code_verifier = randomBytes(64).toString('base64url');
  const code_challenge = createHash('sha256').update(code_verifier).digest('base64url');
  const auth = new URL('https://accounts.spotify.com/authorize');
  auth.search = new URLSearchParams({
    response_type: 'code',
    client_id,
    redirect_uri: callback,
    state,
    scope,
    code_challenge,
    code_challenge_method: 'S256'
  });
  let used = false;
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    const url = new URL(req.url, callback);
    if (
      used ||
      req.method !== 'GET' ||
      req.headers.host !== new URL(callback).host ||
      url.origin !== new URL(callback).origin ||
      url.pathname !== '/callback' ||
      url.searchParams.get('state') !== state
    ) {
      res.writeHead(400).end('Invalid callback.');
      return;
    }
    used = true;
    try {
      const code = url.searchParams.get('code');
      if (!code) throw Error();
      const response = await post({
        grant_type: 'authorization_code',
        client_id,
        code,
        redirect_uri: callback,
        code_verifier
      });
      const grant = await response.json();
      if (!response.ok || !grant.refresh_token || grant.scope !== scope) throw Error();
      await store({ client_id, refresh_token: grant.refresh_token });
      res.end('Your gramophone is connected. You can close this tab.');
    } catch {
      process.exitCode = 1;
      res.writeHead(400).end('Connection cancelled or unavailable. No new grant saved.');
    } finally {
      server.close();
    }
  });
  server.listen(8768, '127.0.0.1', () =>
    console.log('Open the following link in your own browser.\n' + auth.href)
  );
  setTimeout(() => server.close(), 300000).unref();
}

// Visitors share one read. Keep only the current track in RAM and discard
// it immediately when Spotify says the player is paused or unavailable.
export function makeReader(grant, save = store, send = fetch, time = Date.now) {
  let access,
    expires = 0,
    current = null,
    until = 0,
    pending;
  async function check(response) {
    if (response.ok) return;
    const wait = Number(response.headers.get('retry-after')) || 30;
    until = time() + Math.max(15, wait) * 1000;
    if (response.status === 401) access = null;
    if (response.status === 400 && (await response.json()).error === 'invalid_grant') {
      grant = null;
      await save(null);
    }
    throw Error('Playback unavailable');
  }
  async function read() {
    if (!grant) return null;
    if (!access || expires <= time()) {
      const response = await post({ grant_type: 'refresh_token', ...grant }, send);
      await check(response);
      const token = await response.json();
      if (!token.access_token || !(token.expires_in > 0)) return null;
      if (token.refresh_token) {
        grant = { client_id: grant.client_id, refresh_token: token.refresh_token };
        await save(grant);
      }
      access = token.access_token;
      expires = time() + Math.max(0, token.expires_in - 60) * 1000;
    }
    const response = await send('https://api.spotify.com/v1/me/player/currently-playing', {
      headers: { Authorization: 'Bearer ' + access },
      redirect: 'error',
      signal: AbortSignal.timeout(4200)
    });
    await check(response);
    if (response.status === 204) return { playing: false };
    const data = await response.json();
    const item = data.item;
    if (
      !data.is_playing ||
      data.currently_playing_type !== 'track' ||
      item?.type !== 'track' ||
      item.is_local
    )
      return { playing: false };
    const track = readPlayback({
      playing: true,
      id: item.id,
      title: item.name,
      artist: item.artists?.map((a) => a.name).join(', ')
    });
    if (track.state !== 'playing') return { playing: false };
    return { playing: true, id: track.id, title: track.title, artist: track.artist };
  }
  return async () => {
    if (pending) return pending;
    if (time() < until) return current;
    pending = read()
      .catch(() => null)
      .then((value) => {
        current = value;
        until = Math.max(until, time() + (value ? 10000 : 30000));
        return value;
      })
      .finally(() => {
        pending = null;
      });
    return pending;
  };
}

async function serve() {
  const { client_id, refresh_token } = JSON.parse(await readFile(file, 'utf8'));
  if (!client_id || !refresh_token) throw Error();
  const read = makeReader({ client_id, refresh_token });
  createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', origin);
    if (req.url !== '/now-playing' || req.method !== 'GET') {
      res.writeHead(404).end('{}');
      return;
    }
    const track = await read();
    res.writeHead(track ? 200 : 503).end(JSON.stringify(track || {}));
  }).listen(8769, '127.0.0.1', () => console.log('Gramophone on 127.0.0.1:8769'));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    if (process.argv[2] === 'connect') await authorize(process.env.SPOTIFY_CLIENT_ID);
    else if (process.argv[2] === 'serve') await serve();
    else console.log('Use connect or serve. See README.md for private setup.');
  } catch {
    console.error('Could not start. Check the client ID or reconnect the gramophone.');
    process.exitCode = 1;
  }
}
