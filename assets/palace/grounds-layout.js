// The house faces south (+Z). All destinations and all walking share this plan.
export const sites = {
  patio: { name: 'The house', x: 0, z: 8, yaw: 0 },
  projects: { name: 'Project cinema', x: 17.2, z: 15.5, yaw: -Math.PI / 2 },
  skills: { name: 'Open garage', x: -18.4, z: 12, yaw: Math.PI / 2 },
  garden: { name: 'Citrus garden', x: -10, z: 28.5, yaw: Math.PI },
  lookout: { name: 'Sea lookout', x: 0, z: 35, yaw: Math.PI },
  library: { name: 'Library', x: 9.5, z: 33, yaw: Math.PI }
};

// The spill on the garage floor, which is also where the night shift starts,
// and the best spot to look into it.
export const oil = { x: -14, z: 8.6 };
export const oilside = { room: 'patio', x: oil.x, z: oil.z + 3.6, yaw: 0, pitch: -0.15, title: 'Ship by Dawn' };

// The stone table by the cinema, and the best place to stand and look at it. The
// yaw is the way you look when you sit there.
export const cardTable = { x: 12.5, z: 18.1, yaw: -0.93 };
// The two seats, seen from the table: so far to the side, and so far back.
export const seat = [0.83, 1.02];
export const stools = [-1, 1].map((s) => {
  const { x, z, yaw } = cardTable,
    [side, back] = [s * seat[0], seat[1]];
  return { x: x + side * Math.cos(yaw) - back * Math.sin(yaw), z: z + side * Math.sin(yaw) + back * Math.cos(yaw), yaw };
});
export const tableside = { room: 'patio', x: 14.42, z: 19.53, yaw: -0.93, pitch: -0.2, title: 'Meridian' };

// Two of the places have a game in them. This is where you stand to start it.
export const games = {
  dawn: { site: 'skills', pose: oilside },
  meridian: { site: 'projects', pose: tableside }
};

export function groundPoint(site, x, z) {
  const c = Math.cos(site.yaw),
    s = Math.sin(site.yaw);
  return { x: site.x + x * c + z * s, z: site.z - x * s + z * c };
}

export function approach(key, distance = 3) {
  const site = sites[key];
  const p = groundPoint(site, 0, distance);
  return { room: 'patio', ...p, yaw: -site.yaw, pitch: 0 };
}

const viewingDistance = {
  patio: 10,
  projects: 3.95,
  skills: 3.53,
  garden: 3.32,
  library: 5.32,
  lookout: 1.65
};
export function visitPose(key) {
  const view = approach(key, viewingDistance[key]);
  view.pitch = { patio: 0, projects: 0.088, skills: 0.036, garden: -0.057, library: -0.083, lookout: -0.018 }[
    key
  ];
  return view;
}

// The same peg or frame coordinates set the visitor's view on a catalog return.
export function displaySlot(site, index, count) {
  const cols = Math.ceil(count / 3),
    row = Math.floor(index / cols);
  if (site === 'projects') {
    const wing = Math.ceil(cols / 2),
      col = index % cols;
    const sign = col < wing ? -1 : 1;
    const offset = sign === -1 ? wing - 1 - col : col - wing;
    return { x: sign * (2.79 + ((offset + 0.5) * 6.63) / wing), y: 2.614 - row * 0.884 };
  }
  return { x: (((index % cols) - (cols - 1) / 2) * 12.1) / cols, y: 2.55 - row * 0.72 };
}
export function displayPose(key, index, count) {
  if (index < 0 || !count) return approach(key);
  const slot = displaySlot(key, index, count),
    stand = 2.53;
  return {
    room: 'patio',
    ...groundPoint(sites[key], slot.x, stand),
    yaw: -sites[key].yaw,
    pitch: Math.atan2(slot.y - 1.62, stand)
  };
}

export function district(x, z) {
  if (z > 29.5 && Math.abs(x) < 3.4) return 'lookout';
  if (x > 8 && z < 25.5) return 'projects';
  if (x < -8 && z < 23) return 'skills';
  if (z > 24 && x < -3.4) return 'garden';
  if (z > 25 && x > 3.4) return 'library';
  return 'patio';
}

// Everything on the plan below is square to the village. Something that has been
// turned is covered by a few strips instead. `box` is left, far, right and near,
// from its middle.
function turned({ x, z, yaw }, [left, far, right, near], strips = 4) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    ring = [[left, far], [right, far], [right, near], [left, near]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]),
    top = Math.min(...ring.map((p) => p[1])),
    high = (Math.max(...ring.map((p) => p[1])) - top) / strips;
  return Array.from({ length: strips }, (_, i) => {
    const from = top + i * high,
      to = from + high,
      across = [];
    ring.forEach(([ax, az], j) => {
      const [bx, bz] = ring[(j + 1) % 4];
      if (az >= from && az <= to) across.push(ax);
      for (const edge of [from, to])
        if ((az - edge) * (bz - edge) < 0) across.push(ax + ((bx - ax) * (edge - az)) / (bz - az));
    });
    return [Math.min(...across), from, Math.max(...across), to];
  });
}

// The footpaths have broad grassy verges. Free walking and exact ground
// clicks can use the grass. The paper plane prefers the limestone paving.
const lane = [-3.6, 12.7, 3.8, 31],
  crossing = [-17.2, 17.4, 16.4, 21.3],
  promenade = [-15.5, 25, 14.4, 31.7];
const paving = new Map([
  [lane, [-1.38, 12.7, 1.24, 31]],
  [crossing, [-17.2, 18.58, 16.4, 20.83]],
  [promenade, [-15.5, 26.86, 14.4, 29.1]]
]);

// Floors overlap at junctions. Raised beds, bookcases and work tables have clearance.
export const groundsPlan = {
  floors: [
    lane,
    [-1.23, 31, 1.23, 34.16],
    [-1.4, 11.9, 1.4, 13.2],
    [-7.3, 3.93, 7.3, 12.12],
    [-5.98, -6.99, -4.32, 7.99],
    [4.32, -6.99, 5.98, 7.99],
    [-5.98, -6.99, 5.98, -5.29],
    [-12.05, 7.05, -6.82, 8.94],
    [6.82, 7.05, 11, 8.94],
    crossing,
    [10, 6.35, 16.8, 24.65],
    [9.18, 12.02, 10.1, 14.4],
    [-17.14, 5.6, -11.2, 21.3],
    [-11.35, 20.78, -8.65, 25.44],
    [9.18, 23.8, 11.8, 27.7],
    promenade,
    [-15.5, 24.1, -4.5, 33.15],
    [5.1, 27.2, 13.9, 32.09]
  ],
  blocks: [
    // Paired terracotta planters by the side paths and the patio rail.
    ...[-1, 1].flatMap((sign) =>
      [3.47, 11.38].map((z) => [sign * 5.13 - 0.59, z - 0.6, sign * 5.13 + 0.59, z + 0.6])
    ),
    [-3.22, 17.98, -1.98, 19.22],
    // Poles for the garlands and freestanding lanterns on the verges.
    ...[[-5, 25.15], [4.4, 25.57], [-5.6, 21.13], [5.6, 21.13],
      [-9.96, 17.87], [-3.4, 26.74], [1.84, 24.8]]
      .map(([x, z]) => [x - .27, z - .27, x + .27, z + .27]),
    [2.67, 16.9, 3.04, 17.28],
    [11.48, 11.84, 12.72, 14.11],
    [11.75, 9.45, 13.5, 11.15],
    [11.7, 20.65, 13.5, 22.35],
    ...turned(cardTable, [-1, -1, 1, 1.2]),
    [-13.98, 5.13, -12.82, 6.72],
    [-13.98, 17.27, -12.82, 18.86],
    [-14.56, 14.49, -12.14, 16.71],
    // Nobody walks into the oil by accident.
    [oil.x - 0.84, oil.z - 0.84, oil.x + 0.84, oil.z + 0.84],
    [-14.95, 29.3, -12.1, 32.7],
    [-7.9, 29.3, -5.05, 32.7],
    [-11.6, 28.29, -8.4, 31.5],
    [-15.56, 26.14, -14.67, 27.1],
    [-5.33, 26.14, -4.44, 27.1],
    [7.81, 29.99, 11.19, 31.87],
    [6.91, 26.34, 7.41, 26.84],
    [7.28, 27.42, 8.19, 28.56],
    [10.81, 27.42, 11.72, 28.56],
    [4.52, 27.1, 5.42, 28.42],
    [13.58, 27.1, 14.48, 28.42],
    [12.26, 31.28, 13.55, 32.53],
    [5.33, 30.01, 7.89, 31.42],
    [11.11, 30.01, 13.67, 31.42],
    [4.67, 28.28, 5.08, 33.2],
    [13.9, 28.28, 14.33, 33.2],
    [-17.96, 5.93, -17.24, 7.85],
    [-17.96, 16.25, -17.24, 18.05],
    [-14.94, 27.53, -12.16, 28.8],
    [-7.84, 27.53, -5.06, 28.8]
  ]
};

export const pavedPlan = {
  floors: groundsPlan.floors.map(rect => paving.get(rect) || rect),
  blocks: groundsPlan.blocks
};
