// The house faces south (+Z). All destinations and all walking share this plan.
export const sites = {
  patio: { name: 'The house', x: 0, z: 8, yaw: 0 },
  projects: { name: 'Project wall', x: 17.2, z: 15.5, yaw: -Math.PI / 2 },
  skills: { name: 'Open garage', x: -18.4, z: 12, yaw: Math.PI / 2 },
  garden: { name: 'Citrus garden', x: -10, z: 28.5, yaw: Math.PI },
  library: { name: 'Library', x: 9.5, z: 33, yaw: Math.PI }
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

// The same peg or frame coordinates set the visitor's view on a catalog return.
export function displaySlot(site, index, count) {
  const cols = Math.ceil(count / 3),
    row = Math.floor(index / cols);
  const x = ((index % cols) - (cols - 1) / 2) * (site === 'projects' ? 1.24 : 12.1 / cols);
  return { x, y: site === 'projects' ? 2.57 - row * 0.849 : 2.55 - row * 0.72 };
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
  if (x > 8 && z < 25.5) return 'projects';
  if (x < -8 && z < 23) return 'skills';
  if (z > 24 && x < -3.4) return 'garden';
  if (z > 25 && x > 3.4) return 'library';
  return 'patio';
}

// Floors overlap at junctions. Raised beds, bookcases and work tables have clearance.
export const groundsPlan = {
  floors: [
    [-3.6, 12.7, 3.8, 31],
    [-1.4, 11.9, 1.4, 13.2],
    [-7.3, 3.93, 7.3, 12.12],
    [-5.98, -6.99, -4.32, 7.99],
    [4.32, -6.99, 5.98, 7.99],
    [-5.98, -6.99, 5.98, -5.29],
    [-12.05, 7.05, -6.82, 8.94],
    [6.82, 7.05, 11, 8.94],
    [-17.2, 17.4, 16.4, 21.3],
    [10, 6.35, 16.8, 24.65],
    [-17.92, 5.6, -11.2, 21.3],
    [-11.35, 20.78, -8.65, 25.44],
    [9.18, 23.8, 11.8, 27.7],
    [-15.5, 25, 14.4, 31.7],
    [-15.5, 24.1, -4.5, 33.15],
    [5.1, 27.2, 13.9, 32.43]
  ],
  blocks: [
    [-3.22, 17.98, -1.98, 19.22],
    [2.67, 16.9, 3.04, 17.28],
    [12.15, 14.36, 13.09, 16.64],
    [11.75, 9.45, 13.5, 11.15],
    [11.7, 20.65, 13.5, 22.35],
    [-14.95, 29.3, -12.1, 32.7],
    [-7.9, 29.3, -5.05, 32.7],
    [-11.4, 28.5, -8.6, 31.3],
    [7.95, 30.13, 11.02, 31.78],
    [5.46, 30.3, 7.77, 31.25],
    [11.24, 30.3, 13.5, 31.25],
    [4.67, 28.28, 5.08, 33.2],
    [13.9, 28.28, 14.33, 33.2],
    [-17.96, 5.93, -17.24, 7.85],
    [-17.96, 16.25, -17.24, 18.05],
    [-14.75, 27.7, -12.43, 28.55],
    [-7.58, 27.7, -5.22, 28.55]
  ]
};
