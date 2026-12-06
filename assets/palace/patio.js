import { items, buildItem } from './items/index.js';
import { gardenLight } from './garden-light.js';
import { exhibits } from './garden-path.js';
import { solids, seeded, staticMesh } from './geometry.js';

// A level court faces the facade. The center aisle leads from the lane to the
// door. Either side is usable floor for Anthony's rotating selection of work.
export const court = { left: -7.65, right: 7.65, back: 2.31, front: 12.51, gateHalfWidth: 1.7 };
export function buildPatio(setting, material) {
  const masonry = solids(),
    random = seeded(11591);
  const { left, right, front, back } = court;
  const flagstones = [];
  const limestone = ['#c8b99f', '#d4c7b1', '#c4b8a4', '#cec0aa', '#c3b39c'];
  function quad(a, b, c, d, colour) {
    masonry.face([a, b, c, a, c, d], colour);
  }
  function paving(x0, z0, x1, z1, y, colour) {
    quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], colour);
  }
  masonry.box(0, 0.08, (front + back) / 2, right - left, 0.14, front - back, '#a89b84');
  // Continue the staggered flagstones at their original human scale. Two
  // strips of muted cement tile frame a clear walk to the door.
  const course = 0.85;
  const columns = Math.round((right - left) / course);
  for (let col = 0; col < columns; col++) {
    const x0 = left + col * course + 0.012,
      x1 = x0 + course - 0.024;
    let z = back + 0.01,
      row = 0;
    while (z < front - 0.018) {
      const length = col % 2 && row === 0 ? 0.54 : 1.04 + random() * 0.23;
      const end = Math.min(z + length, front - 0.01);
      const paint = limestone[Math.floor(random() * limestone.length)];
      if (Math.abs((x0 + x1) / 2) < 3.2 && row > 0 && (col + 2 * row) % 5 === 0) {
        const slab = solids();
        slab.box(0, 0, 0, x1 - x0, .068, end - z, paint);
        const stone = staticMesh(slab, material);
        stone.position.set((x0 + x1) / 2, .121, (z + end) / 2);
        stone.castShadow = true;
        flagstones.push(stone);
      } else paving(x0, z, x1, end, 0.155, paint);
      z = end + 0.016;
      row++;
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * court.gateHalfWidth;
    paving(x - 0.049, back + 0.02, x + 0.049, front - 0.02, 0.16, '#938c76');
    for (const z of [back + 1.4, front - 1.4]) {
      quad([x - 0.13, 0.164, z], [x, 0.164, z + 0.2], [x + 0.13, 0.164, z], [x, 0.164, z - 0.2], '#987564');
    }
  }

  setting.add(staticMesh(masonry, material));
  const mailbox = buildItem(items.find(item => item.id === 'mailbox'), material);
  mailbox.position.set(exhibits.mailbox.x, exhibits.mailbox.base, exhibits.mailbox.z);
  mailbox.rotation.y = exhibits.mailbox.yaw;
  const forge = buildItem(items.find(item => item.id === 'forge'), material);
  forge.position.set(exhibits.forge.x, exhibits.forge.base, exhibits.forge.z);
  const rug = buildItem(items.find(item => item.id === 'olivio'), material);
  // Prepare the cloth before the first patio render so its first lift is smooth.
  rug.setPassageBend(0);
  rug.position.set(exhibits.olivio.x, exhibits.olivio.base, exhibits.olivio.z);
  setting.add(mailbox, forge, rug, ...flagstones);
  const postLight = gardenLight(setting, material, {
    x: mailbox.position.x + .05, z: mailbox.position.z + .93, y: .029,
    aim: [mailbox.position.x + .10, 1.26, mailbox.position.z + .20], color: '#ffc28b', power: 11
  });
  const atlasLight = gardenLight(setting, material, {
    x: forge.position.x + .57, z: forge.position.z + .98, y: .157,
    aim: [forge.position.x, 1.22, forge.position.z], color: '#c4ddff', power: 10
  });
  return {
    rug, letter: mailbox.getObjectByName('postcard'), items: [mailbox, forge, rug], passageItems: [forge, rug], flagstones,
    setGardenLights(level) { postLight(level); atlasLight(level); }
  };
}
