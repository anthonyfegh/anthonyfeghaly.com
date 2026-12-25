import * as T from './vendor/three.module.min.js';
import { arcade } from './arcade.js';
import { sites, groundPoint } from './grounds-layout.js';
import { readingRoom } from './reading-room.js';
import { citrusGarden } from './citrus-garden.js';
import { repairShop } from './repair-shop.js';
import { cinema } from './cinema.js';
import { stoneTable } from './stone-table.js';
import { venue } from './venue.js';
import { verandaCat } from './veranda-cat.js';
import { oscilloscope } from './oscilloscope.js';
import { oilPortal } from './oil-portal.js';

export function buildGrounds(parent, open, redraw, kit, hear = () => {}) {
  const show = cinema(venue(parent, 'projects', kit), open, redraw);
  const vent = repairShop(venue(parent, 'skills', kit), open, redraw);
  const water = citrusGarden(venue(parent, 'garden', kit), redraw);
  const library = readingRoom(venue(parent, 'library', kit), redraw);
  // A warm pool of light belongs to each destination. Static architecture shares one material.
  for (const [key, height, intensity, tint] of [
    ['projects', 3.8, 24, '#ffe1b3'],
    ['skills', 2.72, 26, '#c6f4f4'],
    ['garden', 3.28, 47, '#ffe2bb'],
    ['library', 2.87, 21, '#ffe4bf']
  ]) {
    const p = groundPoint(sites[key], 0, 2.4),
      light = new T.PointLight(tint, intensity, 14, 2);
    light.position.set(p.x, height, p.z);
    parent.add(light);
  }
  const toys = arcade(parent, kit, redraw);
  const cat = verandaCat(parent, kit, redraw);
  const scope = oscilloscope(parent, kit, open, redraw);
  const portal = oilPortal(parent, kit, hear);
  const table = stoneTable(parent, kit);
  return {
    globe: library.globe,
    portal,
    table,
    stop() {
      toys.stop();
      scope.stop();
    },
    advance(time, dt, calm, camera) {
      const eye = camera.position;
      show(time, dt, calm, camera);
      vent(calm ? 0 : time);
      const turning = library.turn(time, calm);
      const wishing = water(time, calm, eye);
      const purring = cat(time, dt, calm, eye);
      const tracing = scope.tick(time, eye, calm);
      portal.tick(time, eye, calm);
      const rising = table.tick(time, eye, calm);
      return toys.tick(time, dt, calm, eye) || wishing || turning || purring || tracing || rising;
    }
  };
}
