import * as T from '../vendor/three.module.min.js';
import { solids, staticMesh } from '../geometry.js';
import land from '../../dots.json' with { type: 'json' };

// Coordinates, tilt and routes from the unopened IE Forge catalog tile.
const cities = [[40.4, -3.7], [51.5, -.1], [48.9, 2.35], [25.2, 55.3],
  [19.4, -99.1], [4.7, -74.1], [-23.5, -46.6], [40.7, -74], [1.35, 103.8]];
const radians = Math.PI / 180;
const radius = .54, height = 1.39, bearing = .695;
const brass = '#ac7d46', highlight = '#dab17b', iron = '#212844';
export const forgeColors = { ocean: '#00004a', land: '#47bfff', routes: '#ffb000' };

function normal(lat, lon) {
  const phi = lat * radians, theta = lon * radians;
  return new T.Vector3(Math.cos(phi) * Math.sin(theta), Math.sin(phi), Math.cos(phi) * Math.cos(theta));
}

// Paint square marks once. Longitude spacing narrows toward the poles, so
// widen the marks in UV space to keep their physical size on the ball.
function atlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = forgeColors.ocean;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = forgeColors.land;
  const side = canvas.height * .019 / Math.PI;
  for (const [lat, lon] of land) {
    const w = side / Math.max(.03, Math.cos(lat * radians));
    const x = ((1.25 + lon / 360) % 1) * canvas.width - w / 2;
    const y = (.5 - lat / 180) * canvas.height - side / 2;
    ctx.fillRect(x, y, w, side);
    if (x < 0) ctx.fillRect(x + canvas.width, y, w, side);
    if (x + w > canvas.width) ctx.fillRect(x - canvas.width, y, w, side);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = T.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

function pedestal(material) {
  const metal = solids();
  metal.cylinder(0, .20, 0, .35, .39, .09, iron, 64);
  metal.cylinder(0, .251, 0, .336, .354, .015, highlight, 64);
  metal.cylinder(0, .282, 0, .265, .336, .05, iron, 64);
  metal.cylinder(0, .36, 0, .105, .202, .115, iron, 36);
  metal.cylinder(0, .51, 0, .09, .106, .20, iron, 36);
  for (const y of [.42, .61]) metal.cylinder(0, y, 0, .111, .111, .017, brass, 36);
  const tilt = 24 * radians;
  metal.rod([0, .57, 0], [0, height - bearing * Math.cos(tilt), -bearing * Math.sin(tilt)], .082, iron, 20, .061);
  const stand = staticMesh(metal, material);
  stand.castShadow = true;
  return stand;
}

function meridian(material) {
  const band = solids(), angle = Math.PI / 2, inner = bearing - .035;
  const profile = new T.Shape();
  profile.absarc(0, 0, bearing, angle, 3 * angle, false);
  profile.absarc(0, 0, inner, 3 * angle, angle, true);
  profile.closePath();
  const arc = new T.ExtrudeGeometry(profile, { depth: .036, bevelEnabled: false, curveSegments: 48 });
  band.place(arc, brass, 0, 0, -.018);
  for (let degree = 0; degree <= 180; degree += 5) {
    const t = degree * radians, length = degree % 15 === 0 ? .022 : .011;
    const r = bearing - .004 - length / 2;
    band.box(-Math.sin(t) * r, Math.cos(t) * r, .019, .003, length, .002, iron, [0, 0, t]);
  }
  for (const sign of [-1, 1]) {
    band.cylinder(0, sign * (radius + bearing) / 2, 0, .026, .026, bearing - radius, highlight, 16);
    band.cylinder(0, sign * (bearing + .008), 0, .037, .037, .018, iron, 20);
  }
  const rim = staticMesh(band, material);
  rim.rotation.y = .26;
  rim.castShadow = true;
  return rim;
}

export function makeForge(material) {
  const root = new T.Group(), axis = new T.Group(), earth = new T.Group();
  root.add(pedestal(material), axis);
  axis.position.y = height;
  axis.rotation.x = 24 * radians;
  axis.add(meridian(material), earth);
  earth.rotation.y = .25;

  const map = atlas();
  const enamel = new T.MeshPhongMaterial({
    map, specular: '#516175', shininess: 20, toneMapped: false
  });
  // A warm grazing reflection echoes the orange light just beyond the tile.
  // Compute it in view space so the painted land turns beneath the light.
  enamel.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 globeNormal;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nglobeNormal = normalMatrix * normal;');
    shader.fragmentShader = 'varying vec3 globeNormal;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>', `#include <map_fragment>
      vec3 n = normalize(globeNormal);
      diffuseColor.rgb *= 0.32 + 0.68 * max(0.0, n.z);
      float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.0);
      float sunlight = smoothstep(0.25, 0.95, dot(n.xy, vec2(0.68, 0.73)));
      diffuseColor.rgb += rim * mix(vec3(0.008,0.011,0.073), vec3(0.86,0.14,0.022), sunlight);`).replace(
      '#include <opaque_fragment>',
      // Preserve the luminous atlas beneath the reflections on its enamel.
      `outgoingLight = diffuseColor.rgb + .30 * reflectedLight.directDiffuse + reflectedLight.directSpecular;
       #include <opaque_fragment>`);
  };
  const ball = new T.Mesh(new T.SphereGeometry(radius, 80, 56), enamel);
  ball.castShadow = true;
  earth.add(ball);

  const routes = solids(), hub = normal(...cities[0]);
  for (const city of cities.slice(1)) {
    const end = normal(...city);
    const points = Array.from({ length: 37 }, (_, i) => {
      const t = i / 36;
      return hub.clone().lerp(end, t).normalize().multiplyScalar(radius * (1.004 + .24 * Math.sin(Math.PI * t)));
    });
    routes.place(new T.TubeGeometry(new T.CatmullRomCurve3(points), 36, radius * .009, 6, false), forgeColors.routes, 0, 0, 0);
    const pin = end.multiplyScalar(radius * 1.006);
    routes.place(new T.SphereGeometry(radius * .024, 12, 8), '#ffffff', pin.x, pin.y, pin.z);
  }
  const madrid = hub.multiplyScalar(radius * 1.013);
  routes.place(new T.SphereGeometry(radius * .042, 16, 10), forgeColors.routes, madrid.x, madrid.y, madrid.z);
  const ink = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  earth.add(staticMesh(routes, ink));

  const cruise = .132;
  let previous, velocity = cruise, held = false;
  Object.defineProperty(root, 'spinSpeed', {get: () => velocity});
  root.beginSpin = () => { held = true; velocity = 0; };
  root.spinBy = (pixels, ms) => {
    const angle = pixels * .006;
    earth.rotation.y += angle;
    velocity = T.MathUtils.clamp(angle * 1000 / Math.max(ms, 8), -5, 5);
  };
  root.endSpin = (idleMs) => {
    held = false;
    if (idleMs > 120) velocity = 0;
  };
  root.advance = (time, animate) => {
    const dt = Math.min(.09, Math.max(0, time - (previous ?? time)) / 1000);
    previous = time;
    if (!animate) velocity = 0;
    if (held || !animate) return false;
    earth.rotation.y += velocity * dt;
    velocity = T.MathUtils.lerp(velocity, cruise, 1 - Math.pow(.975, dt * 60));
    return true;
  };
  root.dispose = () => { map.dispose(); enamel.dispose(); ink.dispose(); };
  return root;
}
