import * as T from './vendor/three.module.min.js';
import { makeHouse, socialMarks } from './model.js';

const vector = (values) => new T.Vector3(...values);
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const ease = (t) => t * t * (3 - 2 * t);
const mix = T.MathUtils.lerp;

// All routes use these physical stops. The intermediate stop takes the camera
// through the open door when travelling in either direction.
const stops = {
  outside: { eye: [15, 12, 23], at: [0, 3.0, 0], fov: 36 },
  door: { eye: [0.35, 2.38, 7.35], at: [0, 2.14, 2.12], fov: 57 },
  entrance: { eye: [0, 2.16, 3.3], at: [0, 2.04, -1.2], fov: 65 },
  bedroom: { eye: [0.18, 2.34, 1.05], at: [0.4, 1.98, -2.57], fov: 72 },
  socials: { eye: [-2.27, 2.64, -0.15], at: [-2.27, 2.64, -2.74], fov: 59 }
};
const passages = ['outside', 'door', 'entrance', 'bedroom', 'socials'];

function surfacePackets() {
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    side: T.DoubleSide,
    flatShading: true
  });
  return makeHouse().map((surfaces) => {
    const faces = [];
    for (const { geometry, color } of surfaces) {
      const p = geometry.attributes.position,
        index = geometry.index,
        length = index ? index.count : p.count;
      const paint = new T.Color(color);
      for (let i = 0; i < length; i += 3) {
        const points = [0, 1, 2].map((n) =>
          new T.Vector3().fromBufferAttribute(p, index ? index.getX(i + n) : i + n)
        );
        faces.push({ points, paint });
      }
      geometry.dispose();
    }
    // Even the smallest packet must have enough triangles to cover every ink cell.
    while (faces.length < 100) {
      const {
          points: [a, b, c],
          paint
        } = faces.shift(),
        mid = a.clone().lerp(b, 0.5);
      faces.push({ points: [a, mid, c], paint }, { points: [mid, b, c], paint });
    }
    faces.sort((a, b) => a.points[0].y - b.points[0].y || a.points[0].x - b.points[0].x);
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
    const mesh = new T.Mesh(geometry, material);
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

export function createWorld(host) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  host.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.05, 160);
  const sky = new T.HemisphereLight('#fff0d9', '#948fa1', 1.72);
  const sun = new T.DirectionalLight('#fff0d8', 2.45);
  sun.position.set(-7, 15, 10);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 42 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.027;
  sun.shadow.bias = -0.00015;
  const rim = new T.DirectionalLight('#a5c4dc', 0.72);
  rim.position.set(6, 7, -7);
  const lamp = new T.PointLight('#ffd397', 11, 6, 2);
  lamp.position.set(0.08, 2.18, -1.47);
  scene.add(sky, sun, rim, lamp);
  const packets = surfacePackets();
  scene.add(...packets);
  const plaques = socialMarks.map((mark) => {
    const mesh = makeMark(mark.name);
    mesh.position.set(mark.x, mark.y, mark.z);
    mesh.name = mark.name;
    scene.add(mesh);
    return mesh;
  });
  const door = packets[7],
    hinge = vector([-0.81, 0, 2.1]);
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
      const distance = eye.distanceTo(at) * Math.max(1, (portrait ? 1.13 : 1.54) / aspect);
      eye.sub(at).normalize().multiplyScalar(distance).add(at);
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
      duration: key === 'outside' || key === 'door' ? 1050 : 730,
      initialAngle: angle,
      finalAngle: inside ? 1.38 : 0
    };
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
    renderer.render(scene, camera);
    dirty = false;
    if (flight || Math.abs(lookX - hoverX) + Math.abs(lookY - hoverY) > 0.003) requestDraw();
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
  // Materialize the exact final SVG ink cells in the camera plane. These
  // triangles have both glyph coordinates and architectural coordinates.
  // Three caches morph buffers on first draw, so set these before that draw.
  function setGlyphs(glyphs) {
    const hostRect = host.getBoundingClientRect();
    const clipZ = vector([0, 0, -18]).applyMatrix4(camera.matrixWorld).project(camera).z;
    function worldPoint(x, y) {
      return new T.Vector3(
        ((x - hostRect.left) * 2) / width - 1,
        1 - ((y - hostRect.top) * 2) / height,
        clipZ
      ).unproject(camera);
    }
    packets.forEach((mesh, i) => {
      const cells = [...glyphs[i].querySelectorAll('rect')].map((rect) => {
        const { left, right, top, bottom } = rect.getBoundingClientRect();
        return [
          worldPoint(left, top),
          worldPoint(left, bottom),
          worldPoint(right, bottom),
          worldPoint(right, top)
        ];
      });
      const geom = mesh.geometry,
        triangles = geom.attributes.position.count / 3;
      const positions = [],
        colors = [],
        ink = new T.Color('#fff1d7');
      for (let j = 0; j < triangles; j++) {
        const cell = Math.floor((j * cells.length) / triangles);
        const first = Math.ceil((cell * triangles) / cells.length),
          corners = (j - first) % 2 ? [0, 2, 3] : [0, 1, 2];
        for (const n of corners) {
          const v = cells[cell][n];
          positions.push(v.x, v.y, v.z);
          colors.push(ink.r, ink.g, ink.b);
        }
      }
      // A replay or a resize builds a fresh GPU morph texture from this geometry.
      geom.dispose();
      geom.morphAttributes.position = [new T.Float32BufferAttribute(positions, 3)];
      geom.morphAttributes.color = [new T.Float32BufferAttribute(colors, 3)];
      mesh.updateMorphTargets();
      mesh.frustumCulled = false;
    });
  }
  function assemble(t) {
    progress = clamp(t);
    packets.forEach((mesh, i) => {
      const phase = ease(clamp((progress - i * 0.011) / 0.857));
      if (mesh.morphTargetInfluences) mesh.morphTargetInfluences[0] = 1 - phase;
      mesh.position.y = Math.sin(Math.PI * phase) * (0.65 + 0.12 * (i % 4));
    });
    plaques.forEach((m) => (m.visible = progress === 1));
    sun.castShadow = progress === 1;
    if (progress === 1) renderer.shadowMap.needsUpdate = true;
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
  function markAt(event) {
    if (flight || !['bedroom', 'socials'].includes(view)) return;
    const rect = host.getBoundingClientRect(),
      ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        ((event.clientX - rect.left) * 2) / width - 1,
        1 - ((event.clientY - rect.top) * 2) / height
      ),
      camera
    );
    return ray.intersectObjects(plaques)[0]?.object.name;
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
    else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && (dirty || flight)) requestDraw();
  });
  return { assemble, setGlyphs, go, look, markAt, setVisible, resize };
}
