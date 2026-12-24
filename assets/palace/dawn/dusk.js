// Putting the village's lights out, and back on. Six parts of the site each
// hang on one lamp. Everything here is undone when the visitor goes home.
import * as T from '../vendor/three.module.min.js';
import { lampSpots, wardAt } from './arena.js';

const GRID = 64,
  SPAN = 56;
const ease = (t) => t * t * (3 - 2 * t);

export function dusk({ setting, hemi, moon, rim, mist, renderer }) {
  const { mood, lampMaterial } = setting.kit;
  const wards = lampSpots.map((spot) => ({ ...spot, power: 1, goal: 1, leaf: 1, flicker: 0, reach: 40 }));

  // One small picture of the whole site: red is electricity, green is leaves.
  const data = new Uint8Array(GRID * GRID * 4),
    map = new T.DataTexture(data, GRID, GRID);
  map.minFilter = map.magFilter = T.LinearFilter;
  const cells = [];
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const x = ((i + 0.5) / GRID - 0.5) * SPAN,
        z = (0.75 - (j + 0.5) / GRID) * SPAN,
        ward = wardAt(x, z);
      cells.push({ ward, d: Math.hypot(x - lampSpots[ward].x, z - lampSpots[ward].z) });
      data[(j * GRID + i) * 4 + 3] = 255;
    }
  function draw() {
    for (let k = 0; k < cells.length; k++) {
      const { ward, d } = cells[k],
        w = wards[ward];
      // Light and leaves run outwards from the lamp that was lit.
      const near = Math.max(0, Math.min(1, (w.reach - d) / 2.4));
      data[k * 4] = 255 * w.power * near;
      data[k * 4 + 1] = 255 * Math.min(w.leaf, Math.max(0, Math.min(1, (w.reach * 0.8 - d) / 3)));
    }
    map.needsUpdate = true;
  }

  // Bulbs, screens and painted glass that aren't on the shared lamp material.
  const lights = [],
    glass = new Map(),
    box = new T.Box3(),
    at = new T.Vector3();
  let flame;
  const ridges = setting.group.getObjectByName('ridges')?.material,
    sky = setting.sky.uniforms.dawn,
    sunlit = new T.Color(1.75, 1.18, 0.98),
    plain = new T.Color(1, 1, 1);
  setting.group.updateWorldMatrix(true, true);
  setting.group.traverse((part) => {
    if (part.isPointLight || part.isSpotLight) {
      part.getWorldPosition(at);
      const light = { part, power: part.intensity, ward: wardAt(at.x, at.z) };
      if (part.name === 'runner') {
        flame = part;
        light.home = part.position.clone();
        light.tint = part.color.clone();
        light.far = part.distance;
      }
      lights.push(light);
      return;
    }
    if (!part.isMesh || !part.material?.isMeshBasicMaterial || part.material === lampMaterial) return;
    if (part.geometry.attributes.sway || glass.has(part.material)) return;
    box.setFromObject(part).getCenter(at);
    // Hills, sea and sky stay as they are.
    if (at.x < -26 || at.x > 26 || at.z < -14 || at.z > 40 || box.max.x - box.min.x > 40) return;
    glass.set(part.material, { tint: part.material.color.clone(), ward: wardAt(at.x, at.z) });
  });

  const kept = { fog: mist.color.clone(), thick: mist.density, sky: hemi.color.clone(), earth: hemi.groundColor.clone(), key: moon.color.clone(), fill: rim.color.clone() };
  const morning = { fog: new T.Color('#e8a98c'), sky: new T.Color('#ffd9b0'), earth: new T.Color('#c98a7a'), key: new T.Color('#ffc58a'), fill: new T.Color('#ff9f86') };
  let on = false,
    dark = 0,
    dawn = 0,
    dirty = true,
    height = 0,
    lost = 0,
    shade = 0,
    due = 0;
  const steady = mood.lampPower.value;

  return {
    wards,
    flame,
    get dark() {
      return dark;
    },
    start() {
      on = true;
      dirty = true;
      mood.lampPower.value = map;
      draw();
    },
    // How far the night has closed in, from 0 to 1.
    dim(amount) {
      dark = amount;
    },
    dawn(amount) {
      dawn = amount;
    },
    // When your own flame goes out, there's hardly anything left to see by.
    gloom(amount) {
      lost = amount;
    },
    // From high up you'd see nothing but haze, so it thins as the camera climbs.
    rise(amount) {
      height = amount;
    },
    out(id, seconds = 0.5) {
      const ward = wards.find((w) => w.id === id);
      ward.goal = 0;
      ward.over = seconds;
      ward.flicker = 0.55;
    },
    // Lit from the lamp outwards, or everywhere at once.
    light(id, spread = true) {
      const ward = wards.find((w) => w.id === id);
      ward.goal = 1;
      ward.over = 0.5;
      ward.flicker = spread ? 0.35 : 0;
      ward.growing = 1;
      if (spread) ward.reach = 1;
      else ward.reach = 40;
      if (!spread) ward.power = ward.leaf = 1;
    },
    advance(dt) {
      if (!on) return;
      for (const ward of wards) {
        const before = ward.power + ward.leaf * 7 + ward.reach * 31;
        ward.flicker = Math.max(0, ward.flicker - dt);
        const step = dt / (ward.over || 0.5);
        ward.power += Math.max(-step, Math.min(step, ward.goal - ward.power));
        ward.leaf += Math.max(-dt * 1.4, Math.min(dt * 1.4, ward.goal - ward.leaf));
        if (ward.goal && ward.reach < 40) ward.reach = Math.min(40, ward.reach + dt * 15);
        if (before !== ward.power + ward.leaf * 7 + ward.reach * 31) dirty = true;
      }
      if (dirty) draw();
      dirty = false;
      // Shadows lose their leaves too, a few times a second while it happens.
      const leaves = wards.reduce((sum, ward) => sum + ward.leaf + Math.min(ward.reach, 20), 0);
      if ((due -= dt) <= 0 && Math.abs(leaves - shade) > 0.01) {
        due = 0.2;
        shade = leaves;
        renderer.shadowMap.needsUpdate = true;
      }
      const strength = (ward) => {
        const w = wards[ward];
        // A bulb that's going stutters first.
        const stutter = w.flicker > 0 && Math.sin(w.flicker * 71) + Math.sin(w.flicker * 43) > 0.2 ? 0.25 : 1;
        return ease(w.power) * stutter;
      };
      for (const light of lights) if (light.part !== flame) light.part.intensity = light.power * strength(light.ward);
      for (const [material, { tint, ward }] of glass) material.color.copy(tint).multiplyScalar(0.06 + 0.94 * strength(ward));
      // lightCountry has just set these for a normal night.
      sky.value = dawn;
      ridges?.color.lerpColors(plain, sunlit, dawn);
      hemi.intensity *= (1 + dark * 0.06 + dawn * 0.75) * (1 - lost * 0.62);
      moon.intensity *= (1 + dark * 0.12 + dawn * 0.95) * (1 - lost * 0.78);
      rim.intensity *= (1 + dawn * 1.4) * (1 - lost * 0.6);
      for (const [light, name] of [[hemi.color, 'sky'], [hemi.groundColor, 'earth'], [moon.color, 'key'], [rim.color, 'fill'], [mist.color, 'fog']])
        light.copy(kept[name]).lerp(morning[name], dawn);
      mist.density = kept.thick * (1 - dark * 0.55) * (1 - dawn * 0.35) * (1 - height * 0.72);
    },
    // The camera looks down through roofs and branches that hide the hero.
    see(x, y, r, depth) {
      mood.roofOpening.value.set(x, y, r, depth);
    },
    stop() {
      on = false;
      dark = dawn = height = lost = 0;
      sky.value = 0;
      ridges?.color.copy(plain);
      mood.lampPower.value = steady;
      mood.roofOpening.value.set(0, 0, 0, 0);
      for (const ward of wards) Object.assign(ward, { power: 1, goal: 1, leaf: 1, flicker: 0, reach: 40 });
      for (const light of lights) {
        light.part.intensity = light.power;
        if (light.home) {
          light.part.position.copy(light.home);
          light.part.color.copy(light.tint);
          light.part.distance = light.far;
        }
      }
      for (const [material, { tint }] of glass) material.color.copy(tint);
      hemi.color.copy(kept.sky);
      hemi.groundColor.copy(kept.earth);
      moon.color.copy(kept.key);
      rim.color.copy(kept.fill);
      mist.color.copy(kept.fog);
      mist.density = kept.thick;
      renderer.shadowMap.needsUpdate = true;
    }
  };
}
