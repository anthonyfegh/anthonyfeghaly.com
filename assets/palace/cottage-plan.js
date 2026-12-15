// The same pocket of floor serves free walking, the page in the map,
// and the last step of a click on an object across the room.
export const cottagePlan = {
  floors: [[-3.39, -2.61, 3.39, 2.29]],
  blocks: [
    [-3.8, -3.1, -1.47, -1.74], // gramophone and phone
    [-1.76, -3.1, 1.3, -1.66], // divan
    [1.29, -3.1, 3.8, -1.73], // hearth
    [-1.03, -1.28, 0.6, -0.15], // coffee table
    [2.54, -1.54, 3.8, 1.37], // workbench
    [-3.8, -1.42, -2.76, 1.31], // hobby shelf
    [-3.8, 1.58, -1.36, 3.1], // sports bench
    [1.61, 1.63, 3.8, 3.1] // blanket chest
  ]
};
export const cottageStart = { room: 'cottage', x: 0, z: 2.16, yaw: -0.027, pitch: -0.081 };
export const outsideStep = { room: 'patio', x: 0, z: 4.38, yaw: Math.PI, pitch: -0.053 };
export const cottageStops = {
  telephone: ['Socials', -1.97, -0.47, -0.02, -0.31],
  gramophone: ['Music', -2.04, -0.48, -0.51, -0.15],
  cup: ['Achievements', 1.91, -0.6, 0.24, 0.14],
  drafting: ['Current work', 1.38, 0.35, 1.32, -0.1],
  handheld: ['Hobbies', -1.47, 0.5, -1.24, -0.11],
  sports: ['Sports', -1.73, 0.46, -2.58, -0.35],
  outside: ['The village', 0, 0.77, Math.PI, -0.079]
};
export function roomStop(id) {
  const [title, x, z, yaw, pitch] = cottageStops[id];
  return { room: 'cottage', title, x, z, yaw, pitch };
}
