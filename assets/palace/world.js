import { clickWalk } from './click-walk.js';
import { floorHeight } from './walk-floor.js';
import { buildHouseRoom, houseRoomPose, isHouseRoom, roomDoors } from './house-rooms.js';
import * as T from './vendor/three.module.min.js';
import { itemInteraction } from './item-interaction.js';
import { itemInspection } from './item-inspect.js';
import { items } from './items/index.js';
import { beginAssembly } from './assembly.js';
import { makeHouse } from './model.js';
import { hallGate } from './hall-gate.js';
import { makeInterior, entranceLight, walkPose, hallExit, tabletStop } from './interior.js';

import { seeded, staticMesh } from './geometry.js';
import { gardenPose, aimGardenCamera, greetingGate, gardenTargets } from './garden-path.js';
import { countryside, lightCountry } from './countryside.js';
import { courtyardDoor, fitHouseDoor } from './courtyard-door.js';
import { oliCameraTake } from './oli-camera.js';
import { nightClock } from './night.js';

const vector = (values) => new T.Vector3(...values);
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const ease = (t) => t * t * (3 - 2 * t);
const mix = T.MathUtils.lerp;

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

// The filmed walk uses this same geometry when the offline preview picks a surface.
export function buildPalaceGeometry() {
  const fittings = new T.Group(), exterior = new T.Group(), interior = new T.Group();
  const packets = surfacePackets(fittings), setting = countryside();
  interior.add(staticMesh(makeInterior(), roomMaterial(packets[3].material, setting.sky.uniforms.elapsed)));
  const gate = hallGate();
  interior.add(gate.root);
  fittings.visible = false;
  const closedDoor = packets[7];
  const door = fitHouseDoor(courtyardDoor(closedDoor.material));
  closedDoor.visible = false;
  exterior.add(...packets, fittings, door);
  return { exterior, interior, packets, fittings, setting, door, closedDoor, gate };
}

export function createWorld(host, targets, navigation) {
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
  const { exterior, interior, packets, fittings, setting, door, closedDoor, gate } = buildPalaceGeometry();
  const haze = new T.Fog('#323748', 29, 151);
  const hallLights = new T.Group();
  for (const [x,y,z,colour,power] of [[-1.85,3.15,-3.3,'#ffcb86',12],[3.64,3.42,-3.65,'#ffe0ab',16],[.75,2.5,-4.25,'#dbe9df',2]]) {
    const light = new T.PointLight(colour,power,10,2);
    light.position.set(x,y,z);
    hallLights.add(light);
  }
  scene.add(hallLights);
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
  const thresholdSlice = [new T.Plane(new T.Vector3(0, 0, 1), -1.10)];
  const shellCutout = [...opening.map(() => new T.Plane()), ...thresholdSlice];
  function frameDoorway(eye) {
    const framed = interior.visible && eye.z > 2.43;
    if (framed)
      for (let i = 0; i < 4; i++) {
        const plane = aperture[i].setFromCoplanarPoints(eye, opening[i], opening[(i + 1) % 4]);
        if (plane.distanceToPoint(center) < 0) plane.negate();
        shellCutout[i].copy(plane).negate();
      }
    interior.traverseVisible(mesh => { if (mesh.material) mesh.material.clippingPlanes = framed ? aperture : null; });
    // Outside, remove the shallow shell only along sightlines through the door.
    // At the sill the camera is inside that opening, so only its depth cut remains.
    const cut = framed ? shellCutout : interior.visible ? thresholdSlice : null;
    for (const material of exteriorMaterials) {
      material.clippingPlanes = cut;
      material.clipIntersection = framed;
    }
  }
  let progress = 1,
    doorOpen = 0,
    view = 'patio',
    width = 1,
    height = 1;
  let pose, greeting = null;
  const roomScenes = new Map();
  let activeScene = scene, destination = null;
  const destinationCamera = camera.clone(), upAxis = new T.Vector3(0, 1, 0);
  const gateSlice = [new T.Plane()];
  const exteriorMaterials = new Set(packets.map(mesh => mesh.material));
  setting.group.traverse(node => {
    if (node.isMesh && (node.material.isMeshStandardMaterial || node.material.isMeshLambertMaterial)) {
      exteriorMaterials.add(node.material);
    }
  });
  function roomScene(key) {
    if (!roomScenes.has(key)) {
      roomScenes.set(key, buildHouseRoom(key));
      renderer.shadowMap.needsUpdate = true;
    }
    return roomScenes.get(key);
  }
  function setDestination(key, animate = false) {
    const next = isHouseRoom(key) ? key : null;
    if (animate && !calm.matches && view === 'bedroom') gate.change(destination, next);
    destination = next;
    if (next) roomScene(next);
    gate.update(view === 'bedroom' ? walked : 0, destination);
    requestDraw();
  }
  const optics = camera.clone(), crop = new T.Matrix4();
  let lensScale=1,lensX=0,lensY=0;
  function setTabletLens(scale,x,y) {
    if(scale===lensScale && x===lensX && y===lensY)return;
    lensScale=scale;lensX=x;lensY=y;requestDraw();
  }
  function present(cam) {
    if(view==='bedroom' && lensScale!==1) {
      optics.copy(cam);
      crop.set(lensScale,0,0,lensScale-1+2*lensX/width, 0,lensScale,0,1-lensScale-2*lensY/height, 0,0,1,0, 0,0,0,1);
      optics.projectionMatrix.premultiply(crop);optics.projectionMatrixInverse.copy(optics.projectionMatrix).invert();
      cam=optics;
    }
    if(view==='bedroom' && destination && walked>.70) {
      // Draw the adjoining room from the matching side of the threshold. The solid
      // foreground walls and moving leaves reveal it only through the actual opening.
      const start = houseRoomPose(destination,0,width/height);
      destinationCamera.copy(cam);
      destinationCamera.position.copy(start.eye);
      destinationCamera.lookAt(start.at);
      if (roaming) {
        const heading = Math.atan2(start.eye.x - start.at.x, start.eye.z - start.at.z);
        destinationCamera.quaternion.setFromAxisAngle(upAxis, heading);
        destinationCamera.position.y = floorHeight(destination, start.eye.x, start.eye.z) + 1.62;
      }
      // Cut away the destination's near wall at the threshold. This plane stays
      // on the doorway when the visitor looks sideways or approaches at an angle.
      const plane = gateSlice[0];
      plane.normal.set(0, 0, -1).applyQuaternion(destinationCamera.quaternion);
      plane.constant = -plane.normal.dot(destinationCamera.position);
      const delta = cam.position.clone().sub(hallExit).applyQuaternion(destinationCamera.quaternion);
      destinationCamera.position.add(delta);
      if (roaming) destinationCamera.quaternion.multiply(cam.quaternion);
      destinationCamera.updateMatrixWorld();
      const previousClip = renderer.clippingPlanes;
      renderer.clippingPlanes = gateSlice;
      try { renderer.render(roomScene(destination),destinationCamera); }
      finally { renderer.clippingPlanes = previousClip; }
      renderer.clearDepth();
      renderer.autoClear=false;
      try { renderer.render(scene,cam); } finally { renderer.autoClear=true; }
    } else renderer.render(activeScene,cam);
  }
  let requestedItem = null;
  let visible = false,
    frame = 0;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const root = host.parentElement;
  for (const link of targets) {
    const item = items.find(entry => entry.id === link.dataset.object);
    link.toggleAttribute('data-item', Boolean(item || roomDoors[link.dataset.object]));
    if (item?.itemLabel) link.setAttribute('aria-description', item.itemLabel);
  }
  const inspection = itemInspection(renderer.domElement, camera, requestDraw);
  const available = () => visible && !document.hidden && !root.hasAttribute('data-tablet-focus') &&
    !greeting && !inspection.active && root.dataset.phase === 'ready' && !document.querySelector('dialog[open], .mode-curtain, [data-tablet-passage]');
  const roaming = navigation && matchMedia('(hover: hover) and (pointer: fine)').matches
    ? clickWalk({ root, camera, canvas:renderer.domElement, scene:() => activeScene, room:() => view,
        enabled:available, portal:passageAt, changed:walkedTo, save:navigation.save, redraw:requestDraw, calm })
    : null;
  root.toggleAttribute('data-free-walk', Boolean(roaming));
  if (roaming) scene.add(door);
  function passageAt(ray, hit) {
    if (isHouseRoom(view) || Math.abs(ray.direction.z) < .001) return null;
    const atGate = view === 'bedroom' && ray.direction.z < 0 && destination;
    const z = atGate ? -5.15 : 2.43, x = atGate ? hallExit.x : 0;
    const d = (z - ray.origin.z) / ray.direction.z;
    if (d <= 0 || (hit && hit.distance + .45 < d)) return null;
    const p = ray.at(d, new T.Vector3());
    if (Math.abs(p.x - x) > (atGate ? .94 : .48) || p.y < .41 || p.y > 2.56) return null;
    const endZ = atGate ? hallExit.z : view === 'patio' ? 1.5 : 4.35;
    return new T.Vector3(x, floorHeight(view, x, endZ), endZ);
  }
  function walkedTo(eye) {
    if (isHouseRoom(view)) return;
    if (view === 'patio' && eye.z < 2.44) navigation.enter('bedroom', 0, true);
    else if (view === 'bedroom' && eye.z > 2.46) navigation.enter('patio', 1, true);
    else if (view === 'bedroom' && destination && eye.z <= hallExit.z + .07) {
      const start = houseRoomPose(destination, 0, width/height);
      const entryYaw = Math.atan2(start.at.x - start.eye.x, start.eye.z - start.at.z);
      const arrival = eye.clone().sub(hallExit).applyAxisAngle(upAxis, -entryYaw).add(start.eye);
      const next = roaming.snapshot();
      next.room = destination;
      next.x = arrival.x;
      next.z = arrival.z;
      next.yaw += entryYaw;
      navigation.enter(destination, 0, false, next);
    }
    if (view === 'patio' && eye.z > 12.5 && eye.z < 14.4 && Math.abs(eye.x) < 1.55)
      navigation.greet();
  }
  const interaction = itemInteraction({
    surface: root, renderer, scene, camera, redraw: requestDraw,
    focus: roaming?.focusOn,
    activeScene: () => activeScene,
    itemRoot: () => view === 'bedroom' ? interior : view === 'patio' ? setting.group : activeScene,
    activate(item,button,point) {
      roaming?.cancel();
      if(item.userData.palaceItem==='tablet')root.dispatchEvent(new Event('palace:tablet'));
      else if (roomDoors[item.userData.palaceItem]?.room === view) root.dispatchEvent(new Event('palace:exit-room'));
      else inspection.open(item,button,point);
    },
    enabled: available
  });
  let walked = 0, walkTarget = 0, lastStep = null, approachPosition = 0, porchApproach = 0;
  // Only the standalone HTML exporter supplies this import.meta binding.
  import.meta.palaceReview?.(() => visible && !root.hasAttribute('data-tablet-focus') && !greeting && !inspection.active
    ? { scene: activeScene, camera, walk: walked } : null);
  function stop(key) {
    const aspect = width / height;
    let frame;
    if (isHouseRoom(key)) frame = houseRoomPose(key, walked, aspect);
    else if (key === 'bedroom') frame = walkPose(walked, aspect);
    else frame = gardenPose(approachPosition, aspect, porchApproach);

    // On larger windows, keep the focal length near 640 CSS pixels so extra
    // screen height reveals more scenery. Compact views use their authored lens.
    const desktop = T.MathUtils.smoothstep(width, 700, 1200) * T.MathUtils.smoothstep(height, 440, 620);
    const desktopFov = T.MathUtils.clamp(T.MathUtils.radToDeg(2 * Math.atan(height / (2 * 640))), 65, 78);
    frame.fov = T.MathUtils.lerp(frame.fov, Math.max(frame.fov, desktopFov), desktop);
    return frame;
  }
  function aim() {
    roaming?.aim(pose);
    aimGardenCamera(camera, pose, width, height);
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
    const inHall = view === 'bedroom';
    if (roaming) {
      const doorDistance = Math.hypot(pose.eye.x, pose.eye.z - 2.43);
      setDoor(1 - T.MathUtils.smoothstep(doorDistance, .95, 2.65));
      if (inHall) {
        const distance = Math.hypot(pose.eye.x - hallExit.x, pose.eye.z + 5.15);
        walked = walkTarget = .7 + .28 * (1 - T.MathUtils.smoothstep(distance, .6, 3.2));
        gate.update(walked, destination, time);
      }
    } else if(inHall) {
      setDoor(T.MathUtils.smoothstep(walked,0,.135));
      gate.update(walked, destination, time);
    }
    const inside = pose.eye.z < 2.12;
    interior.visible = inside || doorOpen > 0;
    frameDoorway(pose.eye);
    exterior.visible = !inside;
    // The sky is opaque. Draw it indoors only when looking back out is possible,
    // otherwise it paints over the destination rendered behind the hall gate.
    setting.group.visible = roaming ? !inside || doorOpen > 0 : !inside && !(inHall && pose.eye.z < 2.9);
    scene.fog = haze;
    lamp.visible = interior.visible;
    hallLights.visible = interior.visible;
    const seconds = calm.matches ? 0 : nightTime(time);
    lightCountry(setting, scene, sky, keyLight, rim, seconds);
    const assembled = T.MathUtils.smoothstep(progress, .8, 1);
    setting.setGardenLights(assembled);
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
  function endGreeting() {
    if (!greeting) return;
    const { done } = greeting;
    greeting = null;
    setting.rug.resetEntrance();
    roaming?.showMark(true);
    pose = stop(view);
    done();
    requestDraw();
  }
  function playGreeting(done, started) {
    if (!visible || calm.matches || view !== 'patio' || inspection.active) return false;
    interaction.reset();
    if (roaming) roaming.showMark(false);
    else walkTarget = greetingGate;
    greeting = { render: oliCameraTake(setting.rug), done, started };
    requestDraw();
    return true;
  }
  let mailPose = 0,
    mailFlight = null;
  function setMailOpen(open) {
    interaction.reset();
    mailFlight = { from: mailPose, to: open ? 1 : 0, start: performance.now() };
    requestDraw();
  }
  function draw(time) {
    frame = 0;
    if (!visible || document.hidden) return;
    clearTimeout(tick);
    if (mailFlight) {
      const t = calm.matches ? 1 : clamp((time - mailFlight.start) / 320);
      mailPose = mix(mailFlight.from, mailFlight.to, ease(t));
      setting.letter.parent.setInspection(mailPose);
      if (t === 1) mailFlight = null;
    }
    if (roaming && !greeting && !inspection.active) roaming.update(time);
    if (!roaming && walked !== walkTarget) {
      const dt = lastStep === null ? 16 : clamp(time - lastStep, 0, 100);
      walked = mix(walked, walkTarget, 1 - Math.exp(-dt / 58));
      if (calm.matches || Math.abs(walkTarget - walked) < (greeting ? .002 : .00004)) walked = walkTarget;
      lastStep = walked === walkTarget ? null : time;
      if (view === 'patio') approachPosition = walked;
      pose = stop(view);
    }
    aim();
    if (greeting && walked === walkTarget) {
      if (!greeting.render(camera, time)) endGreeting();
      else if (greeting.started) {
        greeting.started();
        greeting.started = null;
      }
    }
    if (roaming && view === 'bedroom') navigation.tablet(camera, () => {
      // A focused Index restored on a narrower display still needs the glass in view.
      roaming.setPose(walkPose(tabletStop, width / height));
      requestDraw();
    });
    if (activeScene === scene) lightAndLayers(time);
    if (requestedItem) {
      // A Catalog return can move the camera and change visible rooms in the same frame.
      const item = requestedItem;
      requestedItem = null;
      if (interaction.inReach(item)) {
        scene.updateMatrixWorld(true);
        inspection.open(item, targets.find(button => button.dataset.object === item.userData.palaceItem));
      }
    }
    let itemsMoving = false;
    if (activeScene === scene && !previousInside) {
      for (const item of setting.items) {
        if (item.advance?.(time, !calm.matches, camera.position)) itemsMoving = true;
      }
    }
    present(inspection.frame(time));
    interaction.draw(time);
    placeLinks();
    if (roaming?.moving || greeting || mailFlight || inspection.moving || gate.moving && view === 'bedroom' || walked !== walkTarget) requestDraw();
    else if (activeScene === scene && progress === 1 && !calm.matches) tick = setTimeout(requestDraw, previousInside ? 360 : itemsMoving ? 24 : 65);
  }
  function requestDraw() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    pose = stop(view);
    aim();
    requestDraw();
  }
  roaming?.setPose(stop(view));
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
    progress = clamp(t);
    closedDoor.visible = progress < 1;
    door.visible = !closedDoor.visible;

    if (progress === 1 && assembly) {
      assembly.dispose();
      assembly = null;
    } else assembly?.move(progress);
    if (progress === 1 || progress === 0) renderer.shadowMap.needsUpdate = true;
    requestDraw();
  }
  function setWalk(value) {
    if (roaming || greeting || inspection.active) return;
    walkTarget = clamp(value);
    if(view==='bedroom') { walked=walkTarget; pose=stop(view); }
    requestDraw();
  }
  function setPorchApproach(value) {
    if (roaming || view !== 'patio' || porchApproach === value) return;
    porchApproach = value;
    if (value > 0) walked = walkTarget = approachPosition = 1;
    pose = stop(view);
    aim(); // A scroll-driven capture can happen before the next render.
    requestDraw();
  }
  function go(key, instant = true, position = 0, preserve = false, saved) {
    if (key !== 'patio' && key !== 'bedroom' && !isHouseRoom(key)) return;
    activeScene = isHouseRoom(key) ? roomScene(key) : scene;
    if (key !== view || position < 1) porchApproach = 0;
    if (key === 'patio') approachPosition = clamp(position);
    endGreeting();
    walked = walkTarget = clamp(position);
    lastStep = null;
    inspection.reset();
    interaction.reset();
    requestedItem = null;
    view = key;
    for (const target of targets) target.disabled = target.hidden = true;
    pose = stop(key);
    if (!preserve) roaming?.setPose(pose, saved);
    aim();
    setDoor(key === 'bedroom' ? T.MathUtils.smoothstep(position,0,.135) : 0);
    requestDraw();
  }
  function placeLinks() {
    if (view !== 'bedroom' && !greeting) gardenTargets(targets, camera, width, height, view);
  }
  function setVisible(on) {
    visible = on;
    if (on) requestDraw();
    else {
      endGreeting();
      roaming?.cancel();
      interaction.reset();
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
    present(inspection.frame(performance.now()));
    context.drawImage(renderer.domElement, 0, 0, w, h);
  }
  function inspect(id) {
    requestedItem = setting.items.find(object => object.userData.palaceItem === id);
    requestDraw();
  }
  return { freePose: () => roaming?.snapshot(), setTabletLens, setDestination, playGreeting, endGreeting, setWalk, setPorchApproach, canWalk: true, inspect, get inspectedItem() { return inspection.id; }, capture, assemble, setGlyphs, go, setMailOpen, setVisible, resize, resetInspection: inspection.reset };
}
