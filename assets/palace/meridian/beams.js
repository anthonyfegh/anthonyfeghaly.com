// Everything made of light and weather: the beam when a card is damaged, the
// pieces when one is destroyed, and the ten things that can happen in the sky.
// One canvas over the table, and nothing at all is drawn while nothing happens.
import { h } from './ui.js';

const { PI, sin, cos, min, max, random, hypot, atan2 } = Math,
  out = (t) => 1 - (1 - t) ** 3,
  into = (t) => t * t,
  swell = (t) => sin(PI * min(1, max(0, t))),
  mix = (a, b, t) => a + (b - a) * t,
  part = (t, a, b) => min(1, max(0, (t - a) / (b - a)));
// Day shines gold, night shines silver.
const shine = [
  { core: '#fffbe6', glow: '#ffb13d', soft: '#ffe1a0' },
  { core: '#ffffff', glow: '#8f9bff', soft: '#cfd6ff' }
];

export function createBeams({ root, calm }) {
  const canvas = h('canvas', { class: 'm-beams', 'aria-hidden': 'true' }),
    x = canvas.getContext('2d'),
    live = [];
  root.append(canvas);
  let W = 1,
    H = 1,
    u = 1,
    line = 0,
    wide = true,
    dirty = false,
    speed = 1;

  const add = (ms, draw, delay = 0) => new Promise((done) => live.push({ at: -delay, ms, draw, done }));
  const disc = (X, Y, r, fill, a = 1) => {
    if (r <= 0) return;
    x.globalAlpha = a;
    x.fillStyle = fill;
    x.beginPath();
    x.arc(X, Y, r, 0, 2 * PI);
    x.fill();
  };
  const glowAt = (X, Y, r, color, a) => {
    if (r <= 0) return;
    const g = x.createRadialGradient(X, Y, 0, X, Y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color + '00');
    x.globalAlpha = a;
    x.fillStyle = g;
    x.fillRect(X - r, Y - r, 2 * r, 2 * r);
  };
  const stroke = (points, color, w, a = 1) => {
    x.globalAlpha = a;
    x.strokeStyle = color;
    x.lineWidth = w;
    x.beginPath();
    points.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y)));
    x.stroke();
  };

  const beams = {
    canvas,
    set speed(s) {
      speed = s;
    },
    get busy() {
      return live.length > 0;
    },
    resize(T) {
      W = T.W;
      H = T.H;
      u = max(0.55, T.wide ? T.u : T.u * 0.62);
      wide = T.wide;
      line = T.line;
      const d = min(2, devicePixelRatio || 1);
      canvas.width = W * d;
      canvas.height = H * d;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      x.setTransform(d, 0, 0, d, 0, 0);
      x.lineCap = x.lineJoin = 'round';
    },
    frame(dt) {
      if (!live.length) {
        if (dirty) x.clearRect(0, 0, W, H);
        dirty = false;
        return;
      }
      dirty = true;
      x.clearRect(0, 0, W, H);
      for (const e of [...live]) {
        e.at += dt * 1000 * speed;
        if (e.at < 0) continue;
        const t = min(1, e.at / e.ms);
        x.save();
        e.draw(t);
        x.restore();
        if (t === 1) {
          live.splice(live.indexOf(e), 1);
          e.done();
        }
      }
    },
    clear() {
      for (const e of live.splice(0)) e.done();
    },

    // A ray from one card to another.
    beam(a, b, p) {
      const { core, glow } = shine[p];
      return add(300, (t) => {
        const head = out(min(1, t * 1.7)),
          tail = into(part(t, 0.4, 1)),
          from = [mix(a.x, b.x, tail), mix(a.y, b.y, tail)],
          to = [mix(a.x, b.x, head), mix(a.y, b.y, head)];
        stroke([from, to], glow, 17 * u, 0.28);
        stroke([from, to], glow, 9 * u, 0.55);
        stroke([from, to], core, 4 * u);
        glowAt(...to, 46 * u, glow, 0.8);
        disc(...to, 7 * u, core);
      });
    },
    // Where it lands.
    hit(at, p) {
      const { core, glow } = shine[p],
        rays = Array.from({ length: 12 }, (_, i) => [(i / 12) * 2 * PI + random() * 0.3, 0.6 + random() * 0.7]);
      return add(420, (t) => {
        const r = (at.h || 120) * 0.5;
        glowAt(at.x, at.y, r * 1.5, glow, (1 - t) * 0.85);
        for (const [a, n] of rays) {
          const r0 = r * mix(0.15, 1.05 * n, out(t)),
            r1 = r * mix(0.3, 1.25 * n, out(min(1, t * 1.4)));
          stroke([[at.x + cos(a) * r0, at.y + sin(a) * r0], [at.x + cos(a) * r1, at.y + sin(a) * r1]], core, 3 * u * (1 - t), 1 - t);
        }
      });
    },
    // A card goes to pieces, in the colors it had.
    shatter(r, colors, n = 5) {
      const cols = n,
        rows = n,
        P = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) P.push([r.x + (r.w * (i + (i % cols ? random() * 0.6 - 0.3 : 0))) / cols, r.y + (r.h * (j + (j % rows ? random() * 0.6 - 0.3 : 0))) / rows]);
      const bits = [];
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const a = P[j * (cols + 1) + i],
            b = P[j * (cols + 1) + i + 1],
            c = P[(j + 1) * (cols + 1) + i + 1],
            d = P[(j + 1) * (cols + 1) + i];
          for (const tri of random() < 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
            const X = (tri[0][0] + tri[1][0] + tri[2][0]) / 3,
              Y = (tri[0][1] + tri[1][1] + tri[2][1]) / 3,
              away = atan2(Y - r.y - r.h / 2, X - r.x - r.w / 2);
            bits.push({ X, Y, tri: tri.map(([px, py]) => [px - X, py - Y]), vx: cos(away) * (40 + random() * 150) * u, vy: (sin(away) * 110 - 70 - random() * 60) * u, spin: (random() - 0.5) * 7, color: colors[min(colors.length - 1, Math.floor(((Y - r.y) / r.h) * colors.length))] });
          }
        }
      return add(900, (t) => {
        for (const b of bits) {
          const s = t * 0.9;
          x.save();
          x.translate(b.X + b.vx * s * (2 - s), b.Y + b.vy * s + 560 * u * s * s);
          x.rotate(b.spin * s);
          x.globalAlpha = 1 - into(part(t, 0.45, 1));
          x.fillStyle = b.color;
          x.beginPath();
          b.tri.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
          x.fill();
          x.restore();
        }
      });
    },
    // Warmth, for something that's whole again.
    mend(at) {
      const dots = Array.from({ length: 14 }, () => [(random() - 0.5) * 0.8, random() * 0.5, 1.5 + random() * 3, random() * 0.35]);
      return add(760, (t) => {
        const r = (at.h || 120) * 0.62;
        x.globalAlpha = (1 - t) * 0.9;
        x.strokeStyle = '#c9ffe4';
        x.lineWidth = 3 * u;
        x.beginPath();
        x.arc(at.x, at.y, r * mix(1.25, 0.35, out(t)), 0, 2 * PI);
        x.stroke();
        glowAt(at.x, at.y, r * 1.2, '#b6ffd9', swell(t) * 0.5);
        for (const [dx, dy, s, late] of dots) {
          const k = part(t, late, late + 0.65);
          disc(at.x + dx * (at.w || 120), at.y + (dy + 0.35 - k * 0.9) * (at.h || 120), s * u, '#efffe9', swell(k));
        }
      });
    },
    // Light on its way to whoever gained it.
    motes(a, b, n, p) {
      const { core, glow } = shine[0];
      const bend = (b.x - a.x) * 0.12 * (p ? -1 : 1);
      return Promise.all(
        Array.from({ length: n }, (_, i) =>
          add(
            520,
            (t) => {
              const k = t * t * (3 - 2 * t),
                X = mix(a.x, b.x, k) + sin(PI * k) * bend,
                Y = mix(a.y, b.y, k) - sin(PI * k) * 60 * u;
              glowAt(X, Y, 34 * u, glow, 0.7);
              disc(X, Y, 9 * u, core);
            },
            i * 110
          )
        )
      );
    },
    // The clock strikes, or something crosses the line.
    ring(at, p, size = 1) {
      const { core } = shine[p];
      return add(700, (t) => {
        for (const late of [0, 0.18]) {
          const k = out(part(t, late, 1));
          x.globalAlpha = (1 - k) * 0.9;
          x.strokeStyle = core;
          x.lineWidth = 3 * u * (1 - k) + 0.5;
          x.beginPath();
          x.arc(at.x, at.y, mix(20, 130 * size, k) * u, 0, 2 * PI);
          x.stroke();
        }
      });
    },
    confetti(at, n = 60, colors = ['#e8483f', '#f3b13c', '#1f8f86', '#6a3fa0', '#fff3d6']) {
      const bits = Array.from({ length: n }, () => ({ a: random() * 2 * PI, v: 90 + random() * 330, s: 4 + random() * 6, spin: random() * 9, color: colors[(random() * colors.length) | 0], sway: random() * 6 }));
      return add(2100, (t) => {
        for (const b of bits) {
          const s = t * 1.9,
            slow = 1 - Math.exp(-2.2 * s);
          x.save();
          x.translate(at.x + cos(b.a) * b.v * slow * u + sin(s * 3 + b.sway) * 14 * u, at.y + sin(b.a) * b.v * 0.7 * slow * u + 95 * s * s * u);
          x.rotate(b.spin * s);
          x.globalAlpha = 1 - part(t, 0.7, 1);
          x.fillStyle = b.color;
          x.fillRect(-b.s * u * 0.5, -b.s * u * 0.3 * cos(s * 5 + b.sway), b.s * u, b.s * u * 0.62);
          x.restore();
        }
      });
    },

    // What an event does to the whole sky, and to the table under it.
    sky(id, p, targets = []) {
      const mid = wide ? [W / 2, 40 * u] : [W / 2, line],
        veil = (color, a) => {
          x.globalAlpha = a;
          x.fillStyle = color;
          x.fillRect(0, 0, W, H);
        };
      const many = (n) => Math.round(n * (calm.matches ? 0.4 : 1));
      switch (id) {
        case 'eclipse':
          return add(1700, (t) => {
            const a = swell(t),
              r = 46 * u * (1 + 0.05 * sin(t * 30));
            veil('#07051c', a * 0.62);
            glowAt(...mid, 420 * u * a, '#ffcf6b', a * 0.6);
            for (let i = 0; i < 24; i++) {
              const q = (i / 24) * 2 * PI + t * 0.5;
              stroke([[mid[0] + cos(q) * r * 1.12, mid[1] + sin(q) * r * 1.12], [mid[0] + cos(q) * r * (1.5 + (i % 2) * 0.3), mid[1] + sin(q) * r * (1.5 + (i % 2) * 0.3)]], '#ffe6a6', 3 * u, a);
            }
            disc(...mid, r * 1.08, '#fff1c4', a);
            disc(mid[0] + mix(r * 2.4, 0, out(min(1, t * 2))), mid[1], r, '#0a0826', a);
          });
        case 'noon':
          return add(1500, (t) => {
            const a = swell(t);
            veil('#fff4d2', a * 0.38);
            for (let i = 0; i < 18; i++) {
              const q = (i / 18) * 2 * PI + t * 0.7,
                far = hypot(W, H);
              x.globalAlpha = a * 0.3;
              x.fillStyle = '#fff0b8';
              x.beginPath();
              x.moveTo(...mid);
              x.lineTo(mid[0] + cos(q - 0.06) * far, mid[1] + sin(q - 0.06) * far);
              x.lineTo(mid[0] + cos(q + 0.06) * far, mid[1] + sin(q + 0.06) * far);
              x.fill();
            }
            glowAt(...mid, 260 * u, '#fffbe2', a);
            disc(...mid, 52 * u, '#fff7d6', a);
          });
        case 'meteors': {
          const rocks = Array.from({ length: many(16) }, () => ({ X: random() * W * 1.2 - W * 0.1, Y: random() * H * 0.9 + H * 0.12, late: random() * 0.5, s: 4 + random() * 7 }));
          return add(1600, (t) => {
            veil('#2a0a24', swell(t) * 0.3);
            for (const m of rocks) {
              const k = part(t, m.late, m.late + 0.42);
              if (!k) continue;
              const D = 720 * u * (1 - k),
                X = m.X + D * 0.62,
                Y = m.Y - D;
              if (k < 1) {
                const g = x.createLinearGradient(X, Y, X + 120 * u, Y - 194 * u);
                g.addColorStop(0, '#ffd27a');
                g.addColorStop(1, '#ff6a3d00');
                stroke([[X, Y], [X + 120 * u, Y - 194 * u]], g, m.s * u * 1.5, 0.95);
                disc(X, Y, m.s * u, '#fff0c4');
              } else {
                const q = part(t, m.late + 0.42, m.late + 0.6);
                glowAt(m.X, m.Y, 70 * u * out(q), '#ff9a4d', (1 - q) * 0.9);
              }
            }
          });
        }
        case 'lightning': {
          const at = targets.length ? targets : [{ x: W * (p ? 0.25 : 0.75), y: H * 0.5 }],
            bolts = at.map((b) => {
              const pts = [[b.x + (random() - 0.5) * 120 * u, -10]];
              for (let i = 1; i < 9; i++) pts.push([mix(pts[0][0], b.x, i / 9) + (random() - 0.5) * 74 * u, (b.y * i) / 9]);
              return [...pts, [b.x, b.y]];
            });
          return add(1000, (t) => {
            veil('#0a0a2e', swell(t) * 0.45);
            for (const [i, pts] of bolts.entries()) {
              const k = part(t, 0.12 + i * 0.1, 0.5 + i * 0.1),
                a = k > 0 && k < 1 ? (k < 0.2 || (k > 0.34 && k < 0.6) ? 1 : 0.25 * (1 - k)) : 0;
              if (!a) continue;
              if (k < 0.12) veil('#fffbe0', 0.4);
              stroke(pts, '#ffd76f', 13 * u, a * 0.4);
              stroke(pts, '#fffdf0', 4.5 * u, a);
            }
          });
        }
        case 'lion': {
          // A lion made of stars, drawn a line at a time.
          const S = [[0, 0], [22, -26], [50, -34], [66, -16], [56, 8], [30, 14], [96, 12], [150, 8], [186, 24], [214, -4], [150, 52], [152, 84], [92, 50], [88, 86], [184, 58], [190, 86]],
            L = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6], [6, 7], [7, 8], [8, 9], [6, 12], [12, 13], [7, 10], [10, 11], [8, 14], [14, 15]],
            k = 2.5 * u,
            [ox, oy] = [W / 2 - 104 * k, H * 0.42 - 26 * k],
            at = ([a, b]) => [ox + a * k, oy + b * k];
          return add(1700, (t) => {
            const a = swell(t) ** 0.5;
            veil('#0a0d2c', a * 0.5);
            L.forEach(([a0, b0], i) => {
              const q = part(t, 0.04 + i * 0.03, 0.12 + i * 0.03);
              if (!q) return;
              const [A, B] = [at(S[a0]), at(S[b0])];
              stroke([A, [mix(A[0], B[0], q), mix(A[1], B[1], q)]], '#ffe6a6', 2 * u, a * 0.8);
            });
            S.forEach((s, i) => {
              const q = part(t, i * 0.03, i * 0.03 + 0.1);
              glowAt(...at(s), 24 * u, '#ffd98a', q * a * 0.8);
              disc(...at(s), 4.5 * u * q, '#fffbe6', a);
            });
          });
        }
        case 'hail': {
          const drops = Array.from({ length: many(120) }, () => ({ X: random() * W, Y: H * (0.15 + random() * 0.85), late: random() * 0.62, s: 2.5 + random() * 4 }));
          return add(1500, (t) => {
            veil('#b9cfee', swell(t) * 0.2);
            for (const d of drops) {
              const k = part(t, d.late, d.late + 0.2),
                q = part(t, d.late + 0.2, d.late + 0.36);
              if (k > 0 && k < 1) {
                const Y = mix(-20, d.Y, k);
                stroke([[d.X, Y], [d.X + 3, Y - 26 * u]], '#ffffff', d.s * u * 0.5, 0.35);
                disc(d.X, Y, d.s * u, '#f7fbff');
              } else if (q > 0 && q < 1) disc(d.X + (d.s - 4) * 12 * q, d.Y - sin(PI * q) * 24 * u, d.s * u * (1 - q * 0.5), '#f7fbff', 1 - q);
            }
          });
        }
        case 'dusk':
          return add(1700, (t) => {
            const a = swell(t),
              g = x.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, '#2b1247');
            g.addColorStop(mix(0.2, 0.75, t), '#a13a5b');
            g.addColorStop(1, '#ffb45e');
            x.globalAlpha = a * 0.56;
            x.fillStyle = g;
            x.fillRect(0, 0, W, H);
            const Y = mix(H * 0.3, H * 0.86, into(t));
            glowAt(W / 2, Y, 300 * u, '#ffcf7a', a * 0.8);
            disc(W / 2, Y, 64 * u, '#fff0c0', a);
          });
        case 'storm': {
          const rain = Array.from({ length: many(170) }, () => [random() * W * 1.3, random() * H, 0.6 + random() * 0.8]);
          return add(1500, (t) => {
            const a = swell(t);
            veil('#131a3f', a * 0.52);
            for (const [X, Y, v] of rain) {
              const y = (Y + t * 2600 * v * u) % (H + 80) - 40,
                X1 = X - (t * 620 * v * u) % (W * 0.3);
              stroke([[X1, y], [X1 - 11 * u * v, y + 44 * u * v]], '#cfe0ff', 1.6 * u, a * 0.6);
            }
          });
        }
        case 'aurora':
          return add(1900, (t) => {
            const a = swell(t);
            veil('#071a2c', a * 0.42);
            for (const [i, color] of ['#5ff2b4', '#58c8ff', '#a97bff'].entries()) {
              x.beginPath();
              const base = H * (0.2 + i * 0.12),
                tall = H * 0.34;
              for (let X = -20; X <= W + 20; X += 24) x.lineTo(X, base + sin(X / (170 * u) + t * 5 + i * 1.7) * 30 * u);
              for (let X = W + 20; X >= -20; X -= 24) x.lineTo(X, base - tall + sin(X / (120 * u) - t * 3 + i) * 44 * u);
              const g = x.createLinearGradient(0, base - tall, 0, base + 30 * u);
              g.addColorStop(0, color + '00');
              g.addColorStop(0.8, color);
              g.addColorStop(1, color + '00');
              x.globalAlpha = a * 0.5;
              x.fillStyle = g;
              x.fill();
            }
          });
        case 'wish': {
          const dust = Array.from({ length: many(46) }, () => [random(), (random() - 0.5) * 60, 1 + random() * 3]);
          return add(1500, (t) => {
            veil('#0b0e30', swell(t) * 0.36);
            const at = (k) => [mix(W * 1.05, W * 0.12, k), mix(H * 0.02, H * 0.62, k) - sin(PI * k) * H * 0.1],
              k = out(min(1, t * 1.35)),
              tail = max(0, k - 0.34);
            for (let i = 0; i < 14; i++) stroke([at(mix(tail, k, i / 14)), at(mix(tail, k, (i + 1) / 14))], '#ffe7ab', (1 + i * 0.75) * u, (i / 14) * (1 - part(t, 0.75, 1)));
            const [X, Y] = at(k);
            glowAt(X, Y, 90 * u, '#fff0c4', (1 - part(t, 0.7, 1)) * 0.9);
            disc(X, Y, 11 * u, '#fffdf2', 1 - part(t, 0.7, 1));
            for (const [q, dy, s] of dust) if (q < k) {
              const [dx, y] = at(q),
                old = part(t, q * 0.74, q * 0.74 + 0.5);
              disc(dx, y + (dy + old * 80) * u, s * u, '#fff2c8', swell(old));
            }
          });
        }
        default:
          return Promise.resolve();
      }
    }
  };
  return beams;
}
