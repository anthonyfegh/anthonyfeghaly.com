import * as T from './vendor/three.module.min.js';
import { beginAssembly } from './assembly.js';
import { makeHouse, makeBedroom, frontHinge, socialMarks } from './model.js';

import { seeded, staticMesh } from './geometry.js';
import { countryside, lightCountry } from './countryside.js';

const vector = (values) => new T.Vector3(...values);
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const ease = (t) => t * t * (3 - 2 * t);
const mix = T.MathUtils.lerp;

// All routes use these physical stops. The intermediate stop takes the camera
// through the open door when travelling in either direction.
const stops = {
  outside: { eye: [8.14, 1.79, 21.05], at: [0, 2.26, 0.1], fov: 40 },
  gate: { eye: [1.5, 1.76, 8.3], at: [0, 1.81, 2.1], fov: 47 },
  door: { eye: [0.24, 1.84, 5.85], at: [0, 1.65, 2.12], fov: 56 },
  entrance: { eye: [0, 1.87, 3.15], at: [0, 1.87, -1.2], fov: 65 },
  bedroom: { eye: [0.18, 2.34, 1.05], at: [0.4, 1.98, -2.57], fov: 72 },
  socials: { eye: [-2.27, 2.64, -0.15], at: [-2.27, 2.64, -2.74], fov: 59 }
};
const passages = ['outside', 'gate', 'door', 'entrance', 'bedroom', 'socials'];

// Mineral flecks and overlapping coats of limewash. The material uses a second
// UV channel so the original branded artwork can retain its own mapping.
function limewash() {
  const random = seeded(962),
    paper = document.createElement('canvas');
  paper.width = paper.height = 192;
  const ctx = paper.getContext('2d'),
    im = ctx.createImageData(192, 192);
  for (let y = 0; y < 192; y++)
    for (let x = 0; x < 192; x++) {
      const u = (x * Math.PI) / 96,
        v = (y * Math.PI) / 96;
      const wash = 246 + 2.6 * Math.sin(u + 2 * Math.sin(v)) + 2.7 * Math.cos(2 * v + Math.sin(3 * u));
      const grain = wash + (random() - 0.5) * 8 - (random() < 0.017 ? 11 : 0);
      const i = 4 * (x + y * 192);
      im.data[i] = grain;
      im.data[i + 1] = grain;
      im.data[i + 2] = grain;
      im.data[i + 3] = 255;
    }
  ctx.putImageData(im, 0, 0);
  const texture = new T.CanvasTexture(paper);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.colorSpace = T.SRGBColorSpace;
  texture.channel = 1;
  return texture;
}

function surfacePackets() {
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    side: T.DoubleSide,
    flatShading: true
  });
  const plaster = material.clone();
  plaster.map = limewash();
  return makeHouse().map((surfaces, part) => {
    const faces = [];
    function addFace(a, b, c, paint) {
      // Keep a broad roof or terrace from stretching an entire serif into
      // one long sliver. Splitting along the same plane preserves the house.
      const ab = a.distanceToSquared(b),
        bc = b.distanceToSquared(c),
        ca = c.distanceToSquared(a);
      const longest = Math.max(ab, bc, ca);
      if (longest <= 2.25) {
        faces.push({ points: [a, b, c], paint });
        return;
      }
      if (longest === bc) [a, b, c] = [b, c, a];
      else if (longest === ca) [a, b, c] = [c, a, b];
      const mid = a.clone().lerp(b, 0.5);
      addFace(a, mid, c, paint);
      addFace(mid, b, c, paint);
    }
    for (const { geometry, color } of surfaces) {
      const p = geometry.attributes.position,
        index = geometry.index,
        length = index ? index.count : p.count;
      const paint = new T.Color(color);
      for (let i = 0; i < length; i += 3) {
        const points = [0, 1, 2].map((n) =>
          new T.Vector3().fromBufferAttribute(p, index ? index.getX(i + n) : i + n)
        );
        addFace(...points, paint);
      }
      geometry.dispose();
    }
    // A pair of destination triangles starts as one patch of flat letter artwork.
    if (faces.length % 2) {
      const {
          points: [a, b, c],
          paint
        } = faces.shift(),
        mid = a.clone().lerp(b, 0.5);
      faces.push({ points: [a, mid, c], paint }, { points: [mid, b, c], paint });
    }
    const positions = [],
      colors = [];
    for (const { points, paint } of faces)
      for (const p of points) {
        positions.push(p.x, p.y, p.z);
        colors.push(paint.r, paint.g, paint.b);
      }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const weathered = [0, 1, 2, 5, 12].includes(part);
    if (weathered) {
      const uv = [];
      for (const {
        points: [a, b, c]
      } of faces) {
        const normal = T.Triangle.getNormal(a, b, c, new T.Vector3());
        for (const v of [a, b, c]) {
          if (Math.abs(normal.y) > 0.68) uv.push(v.x * 0.83, v.z * 0.83);
          else uv.push((Math.abs(normal.x) > 0.68 ? v.z : v.x) * 0.83, v.y * 0.83);
        }
      }
      geometry.setAttribute('uv1', new T.Float32BufferAttribute(uv, 2));
    }
    const mesh = new T.Mesh(geometry, weathered ? plaster : material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  });
}

function makeMark(name) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff0cc';
  if (name === 'LinkedIn') {
    ctx.font = 'bold 145px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('in', 96, 104);
  } else {
    ctx.translate(14, 14);
    ctx.scale(10.25, 10.25);
    ctx.fill(
      new Path2D(
        'M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656'
      )
    );
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return new T.Mesh(
    new T.PlaneGeometry(0.79, 0.79),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  );
}

export function createWorld(host, socialLinks) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);
  renderer.localClippingEnabled = true;
  renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  host.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.045, 260);
  const sky = new T.HemisphereLight('#fff0d9', '#948fa1', 1.72);
  const sun = new T.DirectionalLight('#fff0d8', 2.45);
  sun.position.set(-7, 15, 10);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.5, far: 51 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.027;
  sun.shadow.bias = -0.00015;
  const rim = new T.DirectionalLight('#a5c4dc', 0.72);
  rim.position.set(6, 7, -7);
  const lamp = new T.PointLight('#ffd397', 11, 6, 2);
  lamp.position.set(0.08, 2.18, -1.47);
  scene.add(sky, sun, rim, lamp);
  const packets = surfacePackets();
  const exterior = new T.Group(),
    interior = new T.Group(),
    setting = countryside();
  const haze = new T.Fog('#d7c6b5', 29, 151);
  interior.add(staticMesh(makeBedroom(), packets[3].material.clone()));
  exterior.add(...packets);
  scene.add(exterior, interior, setting.group);
  socialMarks.forEach((mark) => {
    const mesh = makeMark(mark.name);
    mesh.position.set(mark.x, mark.y, mark.z);
    mesh.name = mark.name;
    interior.add(mesh);
  });
  // While approaching the open door, only the part of the larger room
  // actually seen through the opening belongs in the exterior view.
  const opening = [
    [-0.54, 0.41, 2.42],
    [0.54, 0.41, 2.42],
    [0.54, 2.55, 2.42],
    [-0.54, 2.55, 2.42]
  ].map(vector);
  const aperture = opening.map(() => new T.Plane()),
    center = vector([0, 1.48, 2.42]);
  function frameDoorway(eye) {
    const framed = interior.visible && eye.z > 2.43;
    if (framed)
      for (let i = 0; i < 4; i++) {
        const plane = aperture[i].setFromCoplanarPoints(eye, opening[i], opening[(i + 1) % 4]);
        if (plane.distanceToPoint(center) < 0) plane.negate();
      }
    for (const mesh of interior.children) mesh.material.clippingPlanes = framed ? aperture : null;
  }
  const door = packets[7],
    hinge = vector(frontHinge);
  let progress = 1,
    angle = 0,
    view = 'outside',
    width = 1,
    height = 1;
  let pose,
    flight = null,
    route = [],
    hoverX = 0,
    hoverY = 0,
    lookX = 0,
    lookY = 0;
  let visible = false,
    dirty = true,
    frame = 0,
    lastTime = 0;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  function stop(key) {
    const data = stops[key],
      portrait = width / height <= 1.2,
      aspect = width / height;
    const eye = vector(data.eye),
      at = vector(data.at);
    let offsetX = portrait ? 0 : -0.155,
      offsetY = portrait ? 0.125 : 0,
      fov = data.fov;
    if (key === 'outside') {
      if (portrait) {
        fov = Math.max(43, T.MathUtils.radToDeg(2 * Math.atan(0.28 / aspect)));
        offsetY = 0.11;
      }
    } else if (key === 'socials' && portrait) {
      fov = 71;
      eye.z = Math.min(1.92, at.z + 2.9 / (2 * Math.tan((fov * Math.PI) / 360) * aspect));
    }
    if (key === 'entrance') {
      offsetX = 0;
      offsetY = 0;
    }
    return { eye, at, fov, offsetX, offsetY };
  }
  function blend(a, b, t) {
    return {
      eye: a.eye.clone().lerp(b.eye, t),
      at: a.at.clone().lerp(b.at, t),
      fov: mix(a.fov, b.fov, t),
      offsetX: mix(a.offsetX, b.offsetX, t),
      offsetY: mix(a.offsetY, b.offsetY, t)
    };
  }
  function aim() {
    camera.aspect = width / height;
    camera.fov = pose.fov;
    camera.setViewOffset(width, height, pose.offsetX * width, pose.offsetY * height, width, height);
    camera.position.copy(pose.eye);
    const target = pose.at.clone();
    if (progress === 1 && !flight && !calm.matches) {
      const amplitude = view === 'outside' ? 0.65 : view === 'bedroom' ? 0.98 : 0.15;
      target.x += lookX * amplitude;
      target.y -= lookY * amplitude * 0.42;
    }
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function swing(value) {
    if (angle === value) return;
    angle = value;
    door.rotation.y = angle;
    door.position.copy(hinge).sub(hinge.clone().applyQuaternion(door.quaternion));
    renderer.shadowMap.needsUpdate = true;
  }
  function startLeg(time) {
    const key = route.shift();
    if (!key) {
      flight = null;
      return;
    }
    const inside = ['entrance', 'bedroom', 'socials'].includes(key);
    flight = {
      from: pose,
      key,
      time,
      duration: key === 'outside' || key === 'gate' ? 1050 : 710,
      initialAngle: angle,
      finalAngle: inside ? 1.38 : 0
    };
  }
  let countrySeconds = 0,
    lastOutdoorFrame = null,
    tick = 0,
    shadowTime = -10;
  let previousInside = null,
    plate = null;
  function lightAndLayers(time) {
    const inside = pose.eye.z < 2.12;
    interior.visible = inside || (angle > 0.01 && pose.eye.z < 6);
    frameDoorway(pose.eye);
    exterior.visible = !inside;
    setting.group.visible = !inside && progress === 1;
    scene.fog = inside ? null : haze;
    lamp.visible = interior.visible;
    if (inside) {
      if (previousInside !== true) {
        sky.color.set('#fff0d9');
        sky.groundColor.set('#948fa1');
        sky.intensity = 1.72;
        sun.color.set('#fff0d8');
        sun.intensity = 2.45;
        sun.position.set(-7, 15, 10);
        rim.intensity = 0.72;
        rim.color.set('#a5c4dc');
        rim.position.set(6, 7, -7);
        renderer.shadowMap.needsUpdate = true;
      }
      lastOutdoorFrame = null;
    } else {
      if (!calm.matches && lastOutdoorFrame !== null && progress === 1)
        countrySeconds += Math.min(1, Math.max(0, time - lastOutdoorFrame) / 1000);
      lastOutdoorFrame = time;
      const seconds = calm.matches ? 0 : countrySeconds;
      lightCountry(setting, scene, sky, sun, rim, seconds);
      if (previousInside !== false || Math.abs(seconds - shadowTime) > 1) {
        renderer.shadowMap.needsUpdate = true;
        shadowTime = seconds;
      }
    }
    previousInside = inside;
  }
  function draw(time) {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(80, time - lastTime);
    lastTime = time;
    if (flight) {
      const t = clamp((time - flight.time) / flight.duration),
        k = ease(t);
      pose = blend(flight.from, stop(flight.key), k);
      swing(mix(flight.initialAngle, flight.finalAngle, ease(clamp(t * 1.7))));
      if (t === 1) startLeg(time);
    }
    const smoothing = 1 - Math.exp(-dt / 105);
    lookX = mix(lookX, hoverX, smoothing);
    lookY = mix(lookY, hoverY, smoothing);
    aim();
    lightAndLayers(time);
    renderer.render(scene, camera);
    if (progress === 1 && plate) {
      plate.remove();
      plate = null;
    }
    placeLinks();
    dirty = false;
    clearTimeout(tick);
    if (flight || Math.abs(lookX - hoverX) + Math.abs(lookY - hoverY) > 0.003) requestDraw();
    else if (!previousInside && progress === 1 && !calm.matches) tick = setTimeout(requestDraw, 200);
  }
  function requestDraw() {
    dirty = true;
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    if (!flight) pose = stop(view);
    aim();
    requestDraw();
  }
  resize();
  let assembly = null;
  function setGlyphs(artworks) {
    assembly?.dispose();
    aim();
    // A still of the real landscape sits behind the fading tile backings while
    // the glyphs travel. Foreground terrain cannot clip the flat starting ink.
    lightAndLayers(performance.now());
    exterior.visible = interior.visible = false;
    setting.group.visible = true;
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    plate?.remove();
    plate = document.createElement('canvas');
    plate.className = 'palace-landscape-plate';
    plate.width = renderer.domElement.width;
    plate.height = renderer.domElement.height;
    plate.getContext('2d').drawImage(renderer.domElement, 0, 0);
    host.parentElement.prepend(plate);
    setting.group.visible = false;
    exterior.visible = true;
    assembly = beginAssembly(packets, artworks, camera, host);
    assemble(0);
    // Paint the fully textured opening frame before the DOM foreground is hidden.
    renderer.render(scene, camera);
  }
  function assemble(t) {
    progress = clamp(t);
    if (progress === 1 && assembly) {
      assembly.dispose();
      assembly = null;
    } else assembly?.move(progress);
    if (progress < 1) setting.group.visible = interior.visible = false;
    if (progress === 1 || progress === 0) renderer.shadowMap.needsUpdate = true;
    requestDraw();
  }
  function go(key, instant = false) {
    if (!(key in stops)) return;
    view = key;
    hoverX = hoverY = lookX = lookY = 0;
    if (instant || calm.matches) {
      route = [];
      flight = null;
      pose = stop(key);
      swing(['bedroom', 'socials'].includes(key) ? 1.38 : 0);
    } else {
      const nearest = passages.reduce(
        (best, k) =>
          pose.eye.distanceToSquared(stop(k).eye) < pose.eye.distanceToSquared(stop(best).eye) ? k : best,
        'outside'
      );
      const i = passages.indexOf(nearest),
        j = passages.indexOf(key),
        step = Math.sign(j - i);
      route = Array.from({ length: Math.abs(j - i) }, (_, n) => passages[i + (n + 1) * step]);
      if (!route.length) route = [key];
      startLeg(performance.now());
    }
    requestDraw();
  }
  // The actual wall plaques are the focusable links. Match their hit areas to
  // the camera, including pointer look and changes in the viewport dimensions.
  const projected = new T.Vector3();
  const linksByName = new Map(socialLinks.map((link) => [link.dataset.social, link]));
  function placeLinks() {
    if (view !== 'bedroom' && view !== 'socials') return;
    for (const mark of socialMarks) {
      const link = linksByName.get(mark.name);
      let left = width,
        right = 0,
        top = height,
        bottom = 0;
      if (!flight) {
        for (const x of [-0.5, 0.5])
          for (const y of [-0.5, 0.5]) {
            projected.set(mark.x + x, mark.y + y, mark.z).project(camera);
            if (Math.abs(projected.z) > 1) continue;
            const px = ((projected.x + 1) * width) / 2,
              py = ((1 - projected.y) * height) / 2;
            left = Math.min(left, px);
            right = Math.max(right, px);
            top = Math.min(top, py);
            bottom = Math.max(bottom, py);
          }
      }
      left = Math.max(0, left);
      right = Math.min(width, right);
      top = Math.max(0, top);
      bottom = Math.min(height, bottom);
      link.hidden = right <= left || bottom <= top;
      if (!link.hidden) {
        link.style.left = left + 'px';
        link.style.top = top + 'px';
        link.style.width = right - left + 'px';
        link.style.height = bottom - top + 'px';
      }
    }
  }
  function look(x, y) {
    if (calm.matches || progress < 1) return;
    hoverX = x;
    hoverY = y;
    requestDraw();
  }
  function setVisible(on) {
    visible = on;
    if (on) requestDraw();
    else {
      clearTimeout(tick);
      lastOutdoorFrame = null;
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && (dirty || flight)) requestDraw();
  });
  return { assemble, setGlyphs, go, look, setVisible, resize };
}
