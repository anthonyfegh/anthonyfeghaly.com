import * as T from './vendor/three.module.min.js';
import { capsuleLight } from './capsule.js';
import { seeded } from './geometry.js';

function texture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

function wornSurface(metal) {
  const random = seeded(metal ? 194 : 816);
  return texture(512, (ctx, n) => {
    const grain = ctx.createImageData(n, n);
    for (let i = 0; i < grain.data.length; i += 4) {
      const shade = (metal ? 179 : 155) + (random() - 0.5) * (metal ? 19 : 38);
      grain.data.set([shade, shade, shade, 255], i);
    }
    ctx.putImageData(grain, 0, 0);
    for (let i = 0; i < 80; i++) {
      const x = n * random(),
        y = n * random(),
        radius = n * (0.025 + random() * 0.3);
      const wash = ctx.createRadialGradient(x, y, 0, x, y, radius);
      wash.addColorStop(0, 'rgba(27,30,25,.085)');
      wash.addColorStop(1, 'transparent');
      ctx.fillStyle = wash;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    ctx.lineWidth = 0.65;
    for (let i = 0; i < (metal ? 950 : 140); i++) {
      const x = random() * n,
        y = random() * n;
      const length = (metal ? 100 : 7) * random() ** 3 + 1;
      ctx.strokeStyle = i % 3 ? 'rgba(10,14,12,.13)' : 'rgba(243,239,222,.26)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + length, y + length * (metal ? (random() - 0.5) * 0.12 : random() - 0.3));
      ctx.stroke();
    }
  });
}

// Long white cards reflected in the pill shells and the rolled edges of the steel.
function reflectionMap() {
  const map = texture(256, (ctx, n) => {
    ctx.fillStyle = '#343d3a';
    ctx.fillRect(0, 0, n, n);
    ctx.fillStyle = '#92918a';
    ctx.fillRect(0, 0, n, n * 0.25);
    ctx.fillStyle = '#faffeb';
    ctx.fillRect(n * 0.22, n * 0.27, n * 0.34, n * 0.055);
    ctx.fillStyle = '#bbd7e2';
    ctx.fillRect(n * 0.7, n * 0.42, n * 0.15, n * 0.2);
    ctx.fillStyle = '#131917';
    ctx.fillRect(0, n * 0.68, n, n * 0.32);
  });
  map.mapping = T.EquirectangularReflectionMapping;
  return map;
}

export function interrogationRoom(root, host, buttons, motion, signal) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({ canvas, context: gl });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  scene.background = new T.Color(0x080c10);
  scene.fog = new T.FogExp2(0x0d1318, 0.084);
  const camera = new T.PerspectiveCamera(45, 1, 0.05, 22);
  const concrete = wornSurface(false),
    steel = wornSurface(true),
    environment = reflectionMap();
  scene.environment = environment;
  scene.environmentIntensity = 0.195;
  function paint(color, props = {}) {
    return new T.MeshStandardMaterial({ color, ...props });
  }
  const plaster = paint(0x92978a, { map: concrete, roughness: 0.97 });
  const dado = paint(0x667772, { map: concrete, roughness: 0.88 });
  const frame = paint(0x313d39, { roughness: 0.5, metalness: 0.6 });
  const edge = paint(0x888e83, { roughness: 0.32, metalness: 0.73 });
  const dark = paint(0x232925);
  const top = paint(0x8e958b, { map: steel, roughness: 0.55, metalness: 0.36 });
  function mesh(geo, material, x, y, z, parent = scene) {
    const object = new T.Mesh(geo, material);
    object.position.set(x, y, z);
    object.receiveShadow = object.castShadow = true;
    parent.add(object);
    return object;
  }
  function box(x, y, z, w, h, d, m, parent) {
    return mesh(new T.BoxGeometry(w, h, d), m, x, y, z, parent);
  }
  function rod(a, b, r, m, parent) {
    const start = new T.Vector3(...a),
      delta = new T.Vector3(...b).sub(start);
    const mid = start.addScaledVector(delta, 0.5);
    const part = mesh(new T.CylinderGeometry(r, r, delta.length(), 12), m, mid.x, mid.y, mid.z, parent);
    part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
    return part;
  }
  // Upper plaster and an enamel wainscot run around all three visible walls.
  box(0, 1.8, -2.62, 7.6, 3.6, 0.12, plaster);
  box(0, 0.52, -2.53, 7.6, 1.04, 0.08, dado);
  box(0, 1.04, -2.46, 7.6, 0.023, 0.04, edge);
  box(0, -0.045, 0, 7.6, 0.08, 8, dado);
  for (const side of [-1, 1]) {
    box(side * 3.48, 1.8, 0.4, 0.12, 3.6, 6.1, plaster);
    box(side * 3.4, 0.52, 0.4, 0.08, 1.04, 6.1, dado);
    box(side * 3.34, 1.04, 0.4, 0.04, 0.023, 6.1, edge);
  }
  // A one-way window with an inset gasket and distant reflected blinds.
  box(-0.48, 1.86, -2.47, 2.95, 1.22, 0.13, frame);
  box(-0.48, 1.86, -2.39, 2.82, 1.09, 0.04, dark);
  const mirror = paint(0x243b3b, { metalness: 0.62, roughness: 0.24, map: concrete });
  box(-0.48, 1.86, -2.36, 2.77, 1.04, 0.01, mirror);
  const slat = paint(0x3e5553, { metalness: 0.56, roughness: 0.36 });
  for (let i = 0; i < 9; i++) box(-0.48, 1.42 + i * 0.106, -2.35, 2.75, 0.026, 0.008, slat);
  box(-0.48, 1.24, -2.38, 3.06, 0.046, 0.15, edge);
  // A shut steel door, conduit and vent leave the rest of the set quiet.
  box(2.07, 1.12, -2.46, 1.09, 2.25, 0.14, frame);
  box(2.07, 1.08, -2.372, 0.97, 2.16, 0.045, dado);
  box(1.76, 0.94, -2.31, 0.04, 0.16, 0.03, edge);
  box(1.82, 0.97, -2.27, 0.14, 0.026, 0.036, edge);
  box(2.07, 1.64, -2.337, 0.38, 0.28, 0.03, dark);
  for (let i = 0; i < 7; i++) box(2.07, 1.53 + i * 0.036, -2.308, 0.355, 0.014, 0.025, frame);
  rod([-2.63, 0, -2.42], [-2.63, 2.82, -2.42], 0.019, edge);
  rod([-2.63, 2.82, -2.42], [3.36, 2.82, -2.42], 0.019, edge);
  box(-2.63, 1.03, -2.39, 0.14, 0.2, 0.09, frame);
  // The small CCTV housing is trained back on the visitor.
  const cctv = new T.Group();
  cctv.position.set(1.33, 2.1, -2.14);
  cctv.rotation.set(0.16, -0.48, 0, 'YXZ');
  scene.add(cctv);
  box(1.33, 2.15, -2.33, 0.07, 0.07, 0.25, edge);
  box(0, 0, 0, 0.19, 0.132, 0.29, dado, cctv);
  box(0, -0.002, 0.149, 0.158, 0.104, 0.016, dark, cctv);
  rod([0.018, 0, 0.153], [0.018, 0, 0.175], 0.038, frame, cctv);
  rod([0.018, 0, 0.176], [0.018, 0, 0.179], 0.025, mirror, cctv);
  const led = new T.MeshBasicMaterial({ color: 0xf16a48 });
  box(-0.057, -0.028, 0.161, 0.014, 0.009, 0.009, led, cctv);
  // The chair faces the visitor across the table.
  const chair = new T.Group();
  scene.add(chair);
  chair.position.set(-0.2, 0, -1.13);
  chair.rotation.y = -0.12;
  for (const x of [-0.224, 0.224]) {
    rod([x, 0.03, 0.19], [x, 0.48, 0.17], 0.016, edge, chair);
    rod([x, 0.03, -0.21], [x, 1.07, -0.29], 0.017, edge, chair);
  }
  box(0, 0.46, 0, 0.5, 0.045, 0.45, frame, chair);
  const back = box(0, 0.965, -0.273, 0.515, 0.225, 0.048, dado, chair);
  back.rotation.x = -0.1;
  box(0, 0.73, 0.45, 2.68, 0.083, 2.05, edge);
  box(0, 0.778, 0.45, 2.66, 0.018, 2.04, top);
  box(0, 0.66, 0.45, 2.49, 0.105, 1.91, frame);
  for (const x of [-1.22, 1.22]) for (const z of [-0.45, 1.34]) box(x, 0.34, z, 0.048, 0.68, 0.048, frame);

  // A wired desk microphone on its weighted base, on the interviewer's side.
  const mic = new T.Group();
  mic.position.set(-0.86, 0.79, -0.26);
  scene.add(mic);
  mesh(new T.CylinderGeometry(0.101, 0.119, 0.034, 32), frame, 0, 0.017, 0, mic);
  const neck = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.026, 0),
    new T.Vector3(0, 0.112, 0),
    new T.Vector3(0.025, 0.2, 0.024),
    new T.Vector3(0.083, 0.247, 0.067)
  ]);
  mesh(new T.TubeGeometry(neck, 16, 0.009, 8, false), edge, 0, 0, 0, mic);
  rod([0.071, 0.238, 0.058], [0.152, 0.291, 0.113], 0.024, dark, mic);
  for (let i = 0; i < 5; i++) {
    const a = i / 6;
    rod(
      [0.092 + 0.048 * a, 0.252 + 0.032 * a, 0.073 + 0.033 * a],
      [0.095 + 0.048 * a, 0.254 + 0.032 * a, 0.075 + 0.033 * a],
      0.0245,
      frame,
      mic
    );
  }
  const cable = new T.CatmullRomCurve3(
    [
      [0, 0.01, -0.05],
      [-0.12, 0.008, -0.15],
      [-0.21, 0.008, -0.16],
      [-0.28, 0.008, -0.3],
      [-0.3, -0.015, -0.327],
      [-0.3, -0.24, -0.35]
    ].map((p) => new T.Vector3(...p))
  );
  mesh(new T.TubeGeometry(cable, 32, 0.005, 6, false), dark, 0, 0, 0, mic);

  scene.add(new T.HemisphereLight(0xb1c5d3, 0x343b37, 0.26));
  function spot(x, y, z, target, color, strength, angle) {
    const light = new T.SpotLight(color, strength, 12, angle, 0.7);
    light.position.set(x, y, z);
    light.target.position.set(...target);
    scene.add(light, light.target);
    return light;
  }
  spot(-1.28, 2.5, -1.65, [-0.5, 1.35, -2.55], 0x9eaeb1, 0.52, 1.18);
  spot(2.8, 2.12, -0.9, [2, 1.2, -2.55], 0x91aab8, 1.25, 1.2);
  spot(-1.6, 1.9, -1.7, [-0.25, 0.78, -0.32], 0xb7c9cd, 1.35, 1.06);
  function projector(color) {
    const light = spot(0, 0, 0, [0, 0, 0], color, 18, 0.32);
    light.castShadow = true;
    light.penumbra = 0.47;
    light.shadow.mapSize.set(512, 512);
    light.shadow.bias = -0.00015;

    // A trace of haze makes the direction of the off-camera source visible.
    const haze = new T.ShaderMaterial({
      uniforms: { tint: { value: new T.Color(color) }, density: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
        varying float rise;
        varying vec3 surface, eye;
        void main() {
          vec4 view = modelViewMatrix * vec4(position, 1.);
          rise = position.y + .5;
          surface = normalMatrix * normal;
          eye = -view.xyz;
          gl_Position = projectionMatrix * view;
        }`,
      fragmentShader: `
        uniform vec3 tint;
        uniform float density;
        varying float rise;
        varying vec3 surface, eye;
        void main() {
          float core = pow(max(dot(normalize(surface), normalize(eye)), 0.), 1.9);
          float fade = smoothstep(0., .14, rise) * (1. - smoothstep(.44, .96, rise));
          gl_FragColor = vec4(tint, .086 * core * fade * density);
          #include <colorspace_fragment>
        }`
    });
    const shaft = new T.Mesh(new T.ConeGeometry(1, 1, 48, 1, true), haze);
    scene.add(shaft);
    // Slow airborne dust is local to each cone. Turning off that projector
    // also extinguishes its particles, even midway through the lift.
    const grain = new T.BufferGeometry(),
      random = seeded(color);
    const seeds = Float32Array.from({ length: 3 * 135 }, random);
    grain.setAttribute('position', new T.BufferAttribute(seeds, 3));
    const specks = new T.Points(
      grain,
      new T.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          glow: haze.uniforms.density,
          tint: haze.uniforms.tint,
          scale: { value: 1 }
        },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `
        uniform float time, scale;
        varying float spark;
        void main(){
          float a=position.x*6.283+sin(time*.24+position.z*58.)*.31;
          float y=fract(position.y-time*(.017+.012*position.z));
          float r=(1.-y)*sqrt(position.z)*.84;
          vec3 p=vec3(r*cos(a), y-.5, r*sin(a));
          spark=smoothstep(.04,.18,y)*(1.-smoothstep(.48,.84,y))*(.36+.3*sin(1.7*time+52.*position.x));
          gl_PointSize=scale*(1.15+1.6*pow(position.z,3.));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
        fragmentShader: `
        uniform float glow;
        uniform vec3 tint;
        varying float spark;
        void main(){
          gl_FragColor=vec4(tint,glow*spark*(1.-smoothstep(.02,.5,length(gl_PointCoord-.5)))*.74);
          #include <colorspace_fragment>
        }`
      })
    );
    specks.frustumCulled = false;
    shaft.add(specks);
    return { light, shaft, specks };
  }
  const trayMetal = paint(0xa6afa6, { metalness: 0.84, roughness: 0.29 });
  // Soft reflection of the real capsule on the brushed steel. The tray
  // samples the closest point on its axis along the reflected viewing ray.
  function traySurface(index) {
    const material = paint(0xaeb5a8, { map: steel, metalness: 0.58, roughness: 0.42 });
    const uniforms = {
      start: { value: new T.Vector3() },
      span: { value: new T.Vector3() },
      capColor: { value: new T.Color(index ? 0x1042ed : 0xd10912) },
      baseColor: { value: new T.Color(index ? 0x459def : 0xff4c25) },
      gloss: { value: 1 },
      radius: { value: 0.065 }
    };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader =
        'varying vec3 trayPosition;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\ntrayPosition=(modelMatrix*vec4(position,1.)).xyz;'
        );
      shader.fragmentShader =
        'varying vec3 trayPosition; uniform vec3 start,span,capColor,baseColor; uniform float radius,gloss;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec3 ray=reflect(normalize(trayPosition-cameraPosition),vec3(0.,1.,0.));
        vec3 across=span-dot(span,ray)*ray;
        vec3 a=start-trayPosition;
        float u=clamp(-dot(a,across)/max(dot(across,across),.00001),0.,1.);
        a+=span*u;
        float travel=dot(ray,a);
        float d=length(a-max(travel,0.)*ray)/radius;
        vec3 reflection=mix(capColor,baseColor,smoothstep(.31,.67,u));
        outgoingLight+=reflection*gloss*exp(-1.25*d*d)*(.055+.48*max(ray.y,.05))*smoothstep(-.05,.05,travel);
        #include <opaque_fragment>
      `
        );
    };
    function reflectPill({ capsule, tray, light }) {
      const { start, span, gloss, radius } = uniforms;
      capsule.localToWorld(start.value.set(0, -0.074, 0));
      capsule.localToWorld(span.value.set(0, 0.074, 0)).sub(start.value);
      radius.value = 0.066 * tray.scale.x;
      gloss.value = (light.intensity / 18) * (1 - T.MathUtils.smoothstep(capsule.position.y, 0.1, 0.36));
    }
    return { material, reflectPill };
  }
  function turned(profile, material, parent) {
    return mesh(
      new T.LatheGeometry(
        profile.map(([r, y]) => new T.Vector2(r, y)),
        64
      ),
      material,
      0,
      0,
      0,
      parent
    );
  }
  // Each pill has two independently coloured shells with a small overlapping cap.
  function makeDose(index) {
    const tray = new T.Group();
    scene.add(tray);
    const dish = turned(
      [
        [0, 0.008],
        [0.86, 0.008],
        [0.94, 0.014],
        [0.985, 0.048],
        [1, 0.052],
        [0.998, 0.059],
        [0.979, 0.06],
        [0.94, 0.042],
        [0.89, 0.025],
        [0.84, 0.022],
        [0, 0.022]
      ],
      trayMetal,
      tray
    );
    dish.scale.set(0.36, 1, 0.237);
    const { material, reflectPill } = traySurface(index);
    const bed = mesh(new T.CylinderGeometry(1, 1, 0.002, 64), material, 0, 0.023, 0, tray);
    bed.scale.set(0.298, 1, 0.195);
    const capsule = new T.Group();
    tray.add(capsule);
    capsule.position.y = 0.089;
    capsule.rotation.set(0.16, index ? -0.33 : 0.37, Math.PI / 2 + 0.025, 'YXZ');
    const colors = index ? [0x1042a2, 0x439ce5] : [0xa90f18, 0xed3d2c];
    for (let half = 0; half < 2; half++) {
      const radius = half ? 0.065 : 0.063,
        profile = [
          [0, 0],
          [radius, 0],
          [radius, 0.075]
        ];
      for (let j = 1; j <= 16; j++) {
        const theta = (j * Math.PI) / 32;
        profile.push([radius * Math.cos(theta), 0.075 + radius * Math.sin(theta)]);
      }
      const shell = turned(
        profile,
        paint(colors[half], {
          roughness: 0.235,
          metalness: 0.085,
          envMapIntensity: 0.34
        }),
        capsule
      );
      if (!half) shell.rotation.z = Math.PI;
      shell.position.y = half ? -0.004 : 0;
    }
    return { tray, capsule, reflectPill, ...projector(index ? 0xc3e6ff : 0xffe0b0) };
  }
  const doses = buttons.map((_, i) => makeDose(i));
  const spill = capsuleLight(scene, camera, renderer);
  let active = false,
    raf,
    highlighted,
    lifting,
    needsDraw = true,
    lost = false;
  const ray = new T.Vector3();
  function resize() {
    const width = root.clientWidth,
      height = root.clientHeight;
    if (lost || !width || !height) return;
    const aspect = width / height;
    camera.aspect = aspect;
    const compact = T.MathUtils.clamp((1.22 - aspect) / 0.84, 0, 1);
    camera.fov = 45 + compact * 11;
    camera.position.set(0, 1.58, 2.16 + compact * 0.16);
    camera.lookAt(0, 1.16, -0.78);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderer.setSize(width, height, false);
    doses.forEach(({ tray, light, shaft, specks }, i) => {
      specks.material.uniforms.scale.value = renderer.getPixelRatio() * Math.min(1.4, height / 665);
      const scale = 1 - compact * 0.49;
      const spread = Math.min(0.54, aspect * (0.4 + compact * 0.19));
      tray.position.set((i ? 1 : -1) * spread, 0.788, 0.34);
      tray.scale.setScalar(scale);
      light.target.position.copy(tray.position);
      light.position.set(tray.position.x + (i ? 0.52 : -0.52), 2.46, 0.67);
      const axis = light.position.clone().sub(light.target.position);
      const radius = 0.49 * scale;
      light.angle = Math.atan2(radius, axis.length());
      shaft.position.copy(light.target.position).addScaledVector(axis, 0.5);
      shaft.scale.set(radius, axis.length(), radius);
      shaft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
      ray.set(tray.position.x, 0.788 + 0.082 * scale, 0.34).project(camera);
      const b = buttons[i];
      b.style.setProperty('--pin-x', (ray.x + 1) * 50 + '%');
      b.style.setProperty('--pin-y', (1 - ray.y) * 50 + '%');
      const middle = ray.x;
      ray.set(tray.position.x + 0.36 * scale, 0.788 + 0.082 * scale, 0.34).project(camera);
      b.style.setProperty('--hit-width', Math.max(58, (ray.x - middle) * width) + 'px');
    });
    renderer.shadowMap.needsUpdate = true;
    needsDraw = true;
    draw();
  }
  const center = new T.Vector3(),
    pillWorld = new T.Vector3();
  function lift(mode, t, opening) {
    if (lost) return;
    if (!lifting) {
      const i = buttons.findIndex((button) => button.dataset.pill === mode);
      const dose = doses[i];
      lifting = {
        ...dose,
        side: i ? 1 : -1,
        from: dose.capsule.position.clone(),
        roll: dose.capsule.rotation.z,
        yaw: dose.capsule.rotation.y
      };
      // Draw the two real shells above the blackout, so a nearby edge of the
      // desk can never cut through the image on a portrait screen.
      for (const shell of dose.capsule.children) {
        shell.material.transparent = true;
        shell.renderOrder = 2;
      }
      for (const other of doses) {
        other.light.intensity = other === dose ? 18 : 0;
        other.shaft.visible = other === dose;
      }
    }
    const { capsule, tray, light, shaft, from, roll, side } = lifting;
    // Lift off the tray on an arc, turn broadside and let the two shells
    // peel away in depth. The gap stays on the optical axis on narrow screens.
    const red = mode === 'immersive';
    const curve = Math.sin(Math.PI * t);
    const crack = T.MathUtils.smoothstep(opening, 0.025, 0.28);
    const fly = opening ** 3;
    const spread = 0.034 * crack + (red ? 1.9 : 4.3) * fly;
    const front = 0.93 - 0.38 * opening * opening;
    center.set(0, 0, -front).applyMatrix4(camera.matrixWorld);
    tray.worldToLocal(center);
    capsule.position.lerpVectors(from, center, t);
    capsule.position.y += 0.24 * curve;
    capsule.position.x += 0.093 * side * curve;
    capsule.rotation.z =
      T.MathUtils.lerp(roll, Math.PI / 2, t) + side * (3.46 * t + 0.24 * curve + 0.48 * opening);
    capsule.rotation.y = lifting.yaw * (1 - t) + 0.62 * side * curve;
    capsule.rotation.x = 0.16 + 0.34 * curve;
    capsule.scale.setScalar(1 + t * 0.18);
    capsule.children.forEach((shell, i) => {
      const sign = i ? 1 : -1;
      shell.position.y = (i ? -0.004 : 0) + sign * spread;
      shell.rotation.x = -sign * (crack * 0.21 + 1.8 * fly);
      shell.rotation.y = sign * opening;
      shell.material.emissive.setHex(red ? 0xff4711 : 0x155dff);
      shell.material.emissiveIntensity = crack * 0.17 + t * 0.075;
    });
    spill(t, opening, red);
    capsule.getWorldPosition(pillWorld);
    light.intensity = 18 - 12 * t;
    light.target.position.copy(pillWorld);
    light.target.position.y -= from.y * tray.scale.y * (1 - t);
    light.position.x = T.MathUtils.lerp(tray.position.x + side * 0.52, side * 0.12, t);
    light.position.z = 0.67 + 1.15 * t;
    const pool = T.MathUtils.lerp(0.49, 0.38, t) * tray.scale.x;
    light.angle = Math.atan2(pool, light.position.distanceTo(light.target.position));
    shaft.material.uniforms.density.value = Math.max(0, 1 - 4 * t);
    renderer.shadowMap.needsUpdate = true;
    draw();
  }
  function draw() {
    if (lost || document.hidden) return;
    for (const dose of doses) dose.reflectPill(dose);
    renderer.render(scene, camera);
    needsDraw = false;
  }
  function loop(now) {
    if (!active || lifting || lost || document.hidden) return;
    const t = now * 0.001;
    // A ballast briefly loses power, with long intervals of steady illumination.
    const beat = (t % 8.7) - 1.4;
    const strength = motion.matches
      ? 1
      : 1 - 0.22 * Math.exp(-((beat / 0.115) ** 2)) - 0.065 * Math.exp(-(((beat - 0.41) / 0.16) ** 2));
    doses.forEach(({ capsule, light, shaft, specks }, i) => {
      const selected = highlighted === buttons[i].dataset.pill;
      const lit = !highlighted || selected;
      const power = lit ? 18 * strength : 0;
      if (Math.abs(light.intensity - power) > 0.04) {
        light.intensity = power;
        needsDraw = true;
      }
      shaft.visible = lit;
      const dust = specks.material.uniforms.time;
      if (!motion.matches && lit && t - dust.value > 1 / 24) {
        dust.value = t;
        needsDraw = true;
      }
      const y = selected ? 0.113 : 0.089;
      if (Math.abs(capsule.position.y - y) > 0.0005) {
        capsule.position.y = motion.matches ? y : T.MathUtils.lerp(capsule.position.y, y, 0.16);
        needsDraw = true;
        renderer.shadowMap.needsUpdate = true;
      }
    });
    if (needsDraw) draw();
    if (!motion.matches) raf = requestAnimationFrame(loop);
  }
  function start() {
    active = true;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      lost = true;
      canvas.remove();
      for (const b of buttons) b.removeAttribute('style');
    },
    { signal }
  );
  motion.addEventListener(
    'change',
    () => {
      if (active) start();
    },
    { signal }
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (active && !document.hidden) start();
    },
    { signal }
  );
  host.append(canvas);
  const watcher = new ResizeObserver(resize);
  watcher.observe(root);
  resize();
  return {
    start,
    lift,
    setHighlight(mode) {
      highlighted = mode;
      if (active && motion.matches) start();
    },
    dispose() {
      active = false;
      cancelAnimationFrame(raf);
      watcher.disconnect();
      const materials = new Set();
      scene.traverse((obj) => {
        if (obj.isMesh || obj.isPoints) {
          obj.geometry.dispose();
          materials.add(obj.material);
        }
      });
      for (const material of materials) material.dispose();
      for (const map of [concrete, steel, environment]) map.dispose();
      for (const { light } of doses) light.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }
  };
}
