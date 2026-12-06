import * as T from './vendor/three.module.min.js';
import { itemHover } from './item-hover.js';
import { itemInspection } from './item-inspect.js';
import { items } from './items/index.js';
import { beginAssembly } from './assembly.js';
import { makeHouse } from './model.js';
import { makeInterior, entranceLight, portalFocus, walkPose } from './interior.js';

import { seeded, staticMesh } from './geometry.js';
import { court, patioTargets } from './patio.js';
import { countryside, lightCountry } from './countryside.js';
import { courtyardDoor, fitHouseDoor } from './courtyard-door.js';
import { doorPassage, takeFrame } from './door-passage.js';
import { nightClock } from './night.js';

const vector = (values) => new T.Vector3(...values);
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const ease = (t) => t * t * (3 - 2 * t);
const mix = T.MathUtils.lerp;

// The patio and Bedroom are separate viewpoints. Only the name assembly
// travels along the lane.
const stops = {
  lane: { eye: [10.8, 1.79, 30.5], at: [0, 2.12, 1.25], fov: 46, halfWidth: 9 },
  patio: { eye: [0, 1.84, court.front + 3.8], at: [0, 1.84, 2.26], fov: 47, halfWidth: 5.2 }
};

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

function surfacePackets(fittings) {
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
    const loose = new Map();
    for (const { geometry, color, fitting } of surfaces) {
      if (fitting) {
        if (!loose.has(fitting)) loose.set(fitting, []);
        loose.get(fitting).push({ geometry: geometry.clone(), color });
      }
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
    // The name animation needs one porch mesh. At the door, exchange it for
    // the same chair and pots with individual pivots at their centres.
    for (const [name, surfaces] of loose) {
      const fitting = staticMesh({ surfaces }, material);
      fitting.geometry.computeBoundingBox();
      fitting.geometry.boundingBox.getCenter(fitting.position);
      fitting.geometry.translate(-fitting.position.x, -fitting.position.y, -fitting.position.z);
      fitting.name = name;
      fitting.castShadow = true;
      fittings.add(fitting);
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

// Moonlight from the high side windows falls across the floor. All
// distances use room coordinates so the light stays put during travel.
function roomMaterial(base, elapsed) {
  const material = base.clone();
  material.onBeforeCompile = (shader) => {
    shader.uniforms.nightTime = elapsed;
    shader.vertexShader =
      'varying vec3 roomPosition;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nroomPosition=position;'
      );
    shader.fragmentShader =
      'uniform float nightTime; varying vec3 roomPosition;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec3 p=roomPosition;
      float side=p.z>-5.15 ? min(p.x+3.9,4.79-p.x) :
        p.z>-18.65 ? 2.12-abs(p.x-2.55) : min(p.x+1.04,6.14-p.x);
      float edge=min(side,p.z+24.85);
      float contact=smoothstep(-.05,.72,edge+max(0.,p.y-.65)*1.25);
      diffuseColor.rgb*=mix(.67,1.,contact);
      float wash=sin(2.4*p.x+.8*sin(p.y*4.2)+p.z*.5)*sin(p.y*3.1+p.z*1.1);
      float grain=fract(sin(dot(floor(p*95.),vec3(19.73,68.21,31.29)))*4313.57)-.5;
      diffuseColor.rgb*=1.+wash*.042+grain*.035;
      if(p.y<.69 && p.z < -6.){
        float band=abs(mod(p.z+.42*p.x+.22*sin(nightTime*.012),4.37)-2.185);
        float shaft=1.-smoothstep(.25,.78,band);
        diffuseColor.rgb+=vec3(.039,.066,.11)*shaft*smoothstep(.15,3.8,p.x);
      }
    `
      );
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      if(roomPosition.z < -25.08 || (roomPosition.x > 5.045 && roomPosition.z < -5.3 && roomPosition.z > -18.5)) {
        vec2 w=roomPosition.z < -25.08 ? roomPosition.xy : vec2(roomPosition.z,roomPosition.y);
        float hill=2.13+.16*sin(w.x*2.7)+.21*cos(w.x*1.62);
        float sky=smoothstep(hill,hill+.012,w.y);
        float moon=1.-smoothstep(.113,.122,length(w-vec2(2.59,3.47)));
        diffuseColor.rgb*=.09;
        float ridge=smoothstep(hill-.21,hill-.19,w.y+.10*sin(3.1*w.x+.8));
        vec3 valley=mix(vec3(.012,.022,.028),vec3(.033,.050,.065),ridge);
        vec2 cell=w*16.;
        float seed=fract(sin(dot(floor(cell),vec2(57.21,17.87)))*1513.23);
        float star=step(.987,seed)*(1.-smoothstep(.025,.135,length(fract(cell)-.5)));
        totalEmissiveRadiance+=mix(valley,mix(vec3(.074,.112,.156),vec3(.025,.048,.095),smoothstep(2.,4.,w.y))+star*.24,sky)
          +vec3(.70,.77,.71)*moon;
      }
    `
      );
  };
  return material;
}

export function createWorld(host, targets, arrived) {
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
  const sky = new T.HemisphereLight('#a1b4d7', '#796d70', .5);
  const keyLight = new T.DirectionalLight('#b6c9eb', .8);
  keyLight.position.set(-7, 15, 10);
  keyLight.castShadow = true;
  Object.assign(keyLight.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.5, far: 51 });
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.normalBias = 0.027;
  keyLight.shadow.bias = -0.00015;
  const rim = new T.DirectionalLight('#a5c4dc', 0.72);
  rim.position.set(6, 7, -7);
  const lamp = new T.PointLight('#ffcb88', 14, 9, 2);
  lamp.position.set(...entranceLight);
  lamp.intensity = 15;
  scene.add(sky, keyLight, rim, lamp);
  const fittings = new T.Group();
  const packets = surfacePackets(fittings);
  const exterior = new T.Group(),
    interior = new T.Group(),
    setting = countryside();
  const haze = new T.Fog('#323748', 29, 151);
  const hallLights = new T.Group();
  for (const [x,y,z,colour,power] of [[3.30,2.8,-7.15,'#ecd2b2',5],[3.58,2.68,-10.82,'#a4c4e7',4],[2.35,2.45,-14.9,'#edc69c',6],[2.4,3.0,-22.2,'#b3ccdf',9]]) {
    const light = new T.PointLight(colour,power,10,2);
    light.position.set(x,y,z);
    hallLights.add(light);
  }
  scene.add(hallLights);
  interior.add(staticMesh(makeInterior(), roomMaterial(packets[3].material, setting.sky.uniforms.elapsed)));
  fittings.visible = false;
  exterior.add(...packets, fittings);
  scene.add(exterior, interior, setting.group);
  // From the patio, clip the larger Bedroom to the opening behind the leaf.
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
  const closedDoor = packets[7];
  const door = fitHouseDoor(courtyardDoor(closedDoor.material));
  exterior.add(door);
  closedDoor.visible = false;
  let progress = 1,
    doorOpen = 0,
    view = 'patio',
    width = 1,
    height = 1;
  let pose,
    passage = null;
  let visible = false,
    frame = 0;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const root = host.parentElement;
  for (const link of targets) {
    const item = items.find(entry => entry.id === link.dataset.object);
    link.toggleAttribute('data-item', Boolean(item));
    if (item?.hoverLabel) link.setAttribute('aria-description', item.hoverLabel);
  }
  const inspection = itemInspection(renderer.domElement, camera, requestDraw);
  const hover = itemHover({
    surface: root, renderer, scene, camera, redraw: requestDraw,
    activate: inspection.open,
    enabled: () => visible && view === 'patio' && !passage && !inspection.active && root.dataset.phase === 'ready' &&
      !root.querySelector('dialog[open]') && !document.querySelector('.mode-curtain')
  });
  let walked = 0, walkTarget = 0, lastStep = null;
  function stop(key) {
    if (key === 'bedroom') return walkPose(walked, width / height);
    const data = stops[key],
      eye = vector(data.eye),
      at = vector(data.at);
    // Keep the doorway and mailbox reachable on narrow displays.
    const fit = T.MathUtils.radToDeg(2 * Math.atan(data.halfWidth / (eye.distanceTo(at) * width / height)));
    return { eye, at, fov: Math.max(data.fov, fit), offsetX: 0, offsetY: key === 'patio' ? 0.045 : 0 };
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
  function approach(t) {
    return blend(stop('lane'), stop('patio'), ease(t));
  }
  function aim() {
    camera.aspect = width / height;
    camera.fov = pose.fov;
    camera.setViewOffset(width, height, pose.offsetX * width, pose.offsetY * height, width, height);
    camera.position.copy(pose.eye);
    camera.lookAt(pose.at);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function setDoor(value) {
    if (doorOpen === value) return;
    doorOpen = value;
    door.setOpening(value);
    renderer.shadowMap.needsUpdate = true;
  }
  const nightTime = nightClock();
  let tick = 0, shadowTime = -10;
  let previousInside = null;
  const interiorLight = {
    sky: new T.Color('#b6c1dc'),
    bounce: new T.Color('#887b70'),
    keyLight: new T.Color('#a6bfe6'),
    fill: new T.Color('#e6bc9d'),
    direction: vector([7, 13, 9]),
    fillDirection: vector([-7, 5, -4])
  };
  function lightAndLayers(time) {
    const inside = pose.eye.z < 2.12;
    interior.visible = inside || doorOpen > .1;
    frameDoorway(pose.eye);
    exterior.visible = !inside;
    setting.group.visible = !inside;
    scene.fog = haze;
    lamp.visible = interior.visible;
    hallLights.visible = inside;
    const seconds = calm.matches ? 0 : nightTime(time);
    lightCountry(setting, scene, sky, keyLight, rim, seconds);
    const assembled = T.MathUtils.smoothstep(progress, .8, 1);
    const exhibitsLeaving = passage ? T.MathUtils.smoothstep(passage.elapsed, openingTime, openingTime + 510) : 0;
    setting.setGardenLights(assembled * (1 - exhibitsLeaving));
    setting.lamps.visible = assembled > 0;
    setting.glow.opacity *= assembled;
    setting.porchLight.intensity = 7.8 * assembled;
    const indoor = ease(clamp((2.85 - pose.eye.z) / 1.65));
    if (indoor > 0) {
      sky.color.lerp(interiorLight.sky, indoor);
      sky.groundColor.lerp(interiorLight.bounce, indoor);
      sky.intensity = mix(sky.intensity, .53, indoor);
      keyLight.color.lerp(interiorLight.keyLight, indoor);
      keyLight.position.lerp(interiorLight.direction, indoor);
      keyLight.intensity = mix(keyLight.intensity, .52, indoor);
      rim.color.lerp(interiorLight.fill, indoor);
      rim.position.lerp(interiorLight.fillDirection, indoor);
      rim.intensity = mix(rim.intensity, .24, indoor);
    }
    if (inside) scene.fog = null;
    if (previousInside !== inside || (!inside && Math.abs(seconds - shadowTime) > .75) || (indoor > 0 && indoor < 1)) {
      renderer.shadowMap.needsUpdate = true;
      shadowTime = seconds;
    }
    previousInside = inside;
  }
  let mailPose = 0,
    mailFlight = null;
  function setMailOpen(open) {
    hover.reset();
    mailFlight = { from: mailPose, to: open ? 1 : 0, start: performance.now() };
    requestDraw();
  }
  function draw(time) {
    frame = 0;
    if (!visible || document.hidden) return;
    clearTimeout(tick);
    if (passage) {
      if (passage.last !== null) passage.elapsed += Math.min(85, Math.max(0, time - passage.last));
      passage.last = time;
      if (passage.elapsed < openingTime) setDoor(clamp(passage.elapsed / 820));
      else {
        const t = clamp((passage.elapsed - openingTime) / absorptionTime);
        if (t < 1) {
          if (!passage.effect) preparePassage(time);
          lightAndLayers(time);
          passage.effect.draw(t);
          requestDraw();
          return;
        }
        finishPassage();
        pose = stop('bedroom');
        arrived();
      }
    }
    if (mailFlight) {
      const t = calm.matches ? 1 : clamp((time - mailFlight.start) / 320);
      mailPose = mix(mailFlight.from, mailFlight.to, ease(t));
      setting.letter.parent.setInspection(mailPose);
      if (t === 1) mailFlight = null;
    }
    if (view === 'bedroom' && !passage && walked !== walkTarget) {
      const dt = lastStep === null ? 16 : clamp(time - lastStep, 0, 100);
      walked = mix(walked, walkTarget, 1 - Math.exp(-dt / 58));
      if (calm.matches || Math.abs(walkTarget - walked) < .00004) walked = walkTarget;
      lastStep = walked === walkTarget ? null : time;
      pose = stop('bedroom');
    }
    aim();
    lightAndLayers(time);
    let itemsMoving = false;
    if (!previousInside) {
      for (const item of setting.items) {
        if (item.advance?.(time, !calm.matches)) itemsMoving = true;
      }
    }
    renderer.render(scene, inspection.frame(time));
    const flashing = hover.draw(time);
    placeLinks();
    if (passage || mailFlight || flashing || inspection.moving || walked !== walkTarget) requestDraw();
    else if (progress === 1 && !calm.matches) tick = setTimeout(requestDraw, previousInside ? 360 : itemsMoving ? 24 : 65);
  }
  function requestDraw() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    if (passage) {
      passage.effect?.dispose();
      passage.effect = null;
      pose = stop('patio');
    } else pose = progress < 1 ? approach(progress) : stop(view);
    aim();
    requestDraw();
  }
  resize();
  let assembly = null;
  function setGlyphs(artworks) {
    assembly?.dispose();
    aim();
    lightAndLayers(performance.now());
    assembly = beginAssembly(packets, artworks, camera, host, scene);
    assemble(0);
    // Paint the fully textured opening frame before the DOM foreground is hidden.
    renderer.render(scene, camera);
  }
  function assemble(t) {
    const approaching = progress < 1 || t < 1;
    progress = clamp(t);
    closedDoor.visible = progress < 1;
    door.visible = !closedDoor.visible;
    if (approaching) pose = approach(progress);
    if (progress === 1 && assembly) {
      assembly.dispose();
      assembly = null;
    } else assembly?.move(progress);
    if (progress === 1 || progress === 0) renderer.shadowMap.needsUpdate = true;
    requestDraw();
  }
  const openingTime = 940, absorptionTime = 2140;
  function screenPoint(point) {
    const p = point.clone().project(camera);
    return new T.Vector2(.5 + p.x / 2, .5 + p.y / 2);
  }
  function preparePassage(time) {
    pose = stop('bedroom');
    aim();
    lightAndLayers(time);
    renderer.render(scene, camera);
    const room = takeFrame(renderer), focusUV = screenPoint(vector(portalFocus));
    pose = stop('patio');
    setDoor(1);
    aim();
    passage.effect = doorPassage({
      renderer, scene, camera, opening, room, focusUV, interior,
      items: setting.items, flagstones: setting.flagstones, fittings, porch: packets[11]
    });
  }
  function finishPassage() {
    passage?.effect?.dispose();
    passage = null;
  }
  function setWalk(value) {
    if (view !== 'bedroom' || passage) return;
    walkTarget = clamp(value);
    requestDraw();
  }
  function go(key, instant = false, position = 0) {
    if (!(key in stops) && key !== 'bedroom') return;
    walked = walkTarget = clamp(position);
    lastStep = null;
    inspection.reset();
    hover.reset();
    const entering = key === 'bedroom' && view === 'patio' && progress === 1;
    finishPassage();
    view = key;
    for (const target of targets) target.hidden = true;
    if (entering && visible && !instant && !calm.matches) {
      pose = stop('patio');
      setDoor(0);
      passage = { elapsed: 0, last: null, effect: null };
    } else {
      pose = stop(key);
      setDoor(key === 'bedroom' ? 1 : 0);
    }
    requestDraw();
  }
  // Project the visible face of each object onto the viewport.
  const projected = new T.Vector3();
  function placeLinks() {
    if (view !== 'patio') return;
    for (const link of targets) {
      const mark = patioTargets[link.dataset.object];
      let left = width,
        right = 0,
        top = height,
        bottom = 0;
      if (!passage) {
        for (const x of [-0.5, 0.5])
          for (const y of [-0.5, 0.5]) {
            for (const z of mark.depth ? [-mark.depth / 2, mark.depth / 2] : [0]) {
              projected.set(mark.x + x * mark.width, mark.y + y * mark.height, mark.z + z).project(camera);
              if (Math.abs(projected.z) > 1) continue;
              const px = ((projected.x + 1) * width) / 2,
                py = ((1 - projected.y) * height) / 2;
              left = Math.min(left, px);
              right = Math.max(right, px);
              top = Math.min(top, py);
              bottom = Math.max(bottom, py);
            }
          }
      }
      if (right > left && bottom > top) {
        const padX = Math.max(0, (44 - (right - left)) / 2);
        const padY = Math.max(0, (44 - (bottom - top)) / 2);
        left -= padX;
        right += padX;
        top -= padY;
        bottom += padY;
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
  function setVisible(on) {
    visible = on;
    if (on) requestDraw();
    else {
      hover.reset();
      if (passage && document.documentElement.dataset.experience === 'catalog') {
        finishPassage();
        pose = stop(view);
        setDoor(view === 'bedroom' ? 1 : 0);
      } else if (passage) passage.last = null;
      clearTimeout(tick);
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  document.addEventListener('visibilitychange', requestDraw);
  calm.addEventListener('change', requestDraw);
  // Copy in the same frame as the render. WebGL can discard its buffer after presentation.
  function capture(context, w, h) {
    if (passage?.effect) passage.effect.draw(clamp((passage.elapsed-openingTime)/absorptionTime));
    else renderer.render(scene, inspection.frame(performance.now()));
    context.drawImage(renderer.domElement, 0, 0, w, h);
  }
  function inspect(id) {
    const item = setting.items.find(object => object.userData.palaceItem === id);
    if (!item) return;
    scene.updateMatrixWorld(true);
    inspection.open(item, targets.find(button => button.dataset.object === id));
  }
  return { setWalk, get canWalk() { return view === 'bedroom' && !passage; }, inspect, get inspectedItem() { return inspection.id; }, capture, assemble, setGlyphs, go, setMailOpen, setVisible, resize, resetInspection: inspection.reset };
}
