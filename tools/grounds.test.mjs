// Run with node --test tools/grounds.test.mjs. No browser or network required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  district,
  displayPose,
  displaySlot,
  groundPoint,
  sites,
  visitPose
} from '../assets/palace/grounds-layout.js';
import { floorRoute, onFloor, floorHeight } from '../assets/palace/walk-floor.js';
import { stops } from '../assets/palace/postage.js';
import { prints } from '../assets/palace/print-index.js';
import { catalogFor, projectId, catalogAlias } from '../assets/palace/catalog-location.js';

const room = 'patio';
const html = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const page = html('index.html');
const projects = [...page.matchAll(/<article\b[^>]*\sid="([^"]+)"[^>]*\bdata-name=/g)].map((m) => m[1]);
const skills = [...html('catalog/skills/index.html').matchAll(/<a id="([^"]+)" href="\/play\//g)].map(
  (m) => m[1]
);

function walk(from, to, guided = false) {
  const route = floorRoute(room, from, to, guided);
  const paved = guided && [from, to].every((p) => onFloor('paving', p.x, p.z));
  const journey = JSON.stringify([from, to]);
  assert.ok(route?.length, 'unreachable ' + journey);
  assert.deepEqual(route.at(-1), to);
  let p = from;
  for (const q of route) {
    const steps = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) * 14));
    for (let i = 0; i <= steps; i++) {
      const x = p.x + ((q.x - p.x) * i) / steps,
        z = p.z + ((q.z - p.z) * i) / steps;
      assert.ok(onFloor(room, x, z), 'clipping an obstacle ' + journey);
      if (paved) assert.ok(onFloor('paving', x, z), 'left the guided route ' + journey);
      assert.ok(Number.isFinite(floorHeight(room, x, z)));
    }
    p = q;
  }
}
test('all map locations and stamps can be reached from one another and both starting views', () => {
  const keys = Object.keys(sites);
  const labels = [...page.matchAll(/data-place="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(labels.sort(), keys.slice().sort());
  const walks = [
    { x: 0.26, z: 22.82 },
    { x: 0.26, z: 24.42 }
  ];
  for (const key of keys) {
    const p = visitPose(key);
    assert.equal(district(p.x, p.z), key);
    walks.push(p);
  }
  assert.equal(new Set(stops.map((s) => s[0])).size, stops.length);
  for (const [id, , , x, z, yaw, pitch] of stops) {
    assert.ok([x, z, yaw, pitch].every(Number.isFinite), id);
    walks.push({ x, z });
  }
  for (const [i, p] of walks.entries()) {
    for (const q of walks.slice(i + 1)) {
      walk(p, q);
      walk(p, q, true);
      walk(q, p, true);
    }
  }
});
test('the cottage stays closed, even when crossing from the lane to the rear garden', () => {
  const front = visitPose(room);
  const blocked = [
    { x: 0, z: 0 },
    { x: -2.586, z: 18.637 },
    { x: 12.62, z: 10.3 },
    { x: -10, z: 29.9 },
    { x: 8.95, z: 30.6 }
  ];
  for (const point of blocked) assert.equal(floorRoute(room, front, point), null);
  walk(front, { x: 0, z: -6.25 });
});
test('every project has a print, and every skill and print has an unobstructed return pose', () => {
  assert.ok(projects.length > 0 && skills.length > 0);
  assert.deepEqual(projects.slice().sort(), prints.slice().sort());
  for (const [key, items] of Object.entries({ projects, skills })) {
    assert.equal(new Set(items).size, items.length);
    for (const [i, id] of items.entries()) {
      const pose = displayPose(key, i, items.length);
      const slot = displaySlot(key, i, items.length);
      const panel = groundPoint(sites[key], slot.x, 0);
      assert.equal(district(pose.x, pose.z), key, id);
      walk(visitPose(key), pose);
      walk({ x: 0.26, z: 22.82 }, pose, true);
      const dx = panel.x - pose.x,
        dz = panel.z - pose.z;
      assert.ok(Math.abs(dx * Math.cos(pose.yaw) + dz * Math.sin(pose.yaw)) < 0.001, id);
      assert.ok(dx * Math.sin(pose.yaw) - dz * Math.cos(pose.yaw) > 0, id);
    }
  }
});
test('the physical objects and the corresponding catalog addresses agree', () => {
  assert.equal(catalogFor('patio', 'mailbox'), '/catalog/#find');
  assert.equal(projectId(catalogFor('library', 'forge')), 'forge');
  assert.equal(catalogAlias('/catalog/#forge'), catalogFor('library', 'forge'));
  assert.equal(projectId(catalogFor('patio', 'olivio')), 'olivio');
  assert.equal(catalogFor('projects'), '/#catalog');
  assert.equal(catalogFor('skills'), '/catalog/skills/');
  for (const key of ['garden', 'library', 'lookout']) assert.equal(catalogFor(key), '/catalog/');
});
