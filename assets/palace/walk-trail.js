import * as T from './vendor/three.module.min.js';
import { ahead } from './wayfinder.js';
import { floorHeight } from './walk-floor.js';
import { decoration } from './village-kit.js';

const { clamp, smoothstep } = T.MathUtils;

// The points are placed along the exact route on the paving, including
// bends around tables. A single draw call sends the glints up the path.
function lanterns() {
  const geo = new T.BufferGeometry();
  const positions = new T.BufferAttribute(new Float32Array(128 * 3), 3);
  const lengths = new T.BufferAttribute(new Float32Array(128), 1);
  geo.setAttribute('position', positions);
  geo.setAttribute('along', lengths);
  const uniforms = {
    eyeAt: { value: 0 },
    front: { value: 0 },
    alpha: { value: 0 },
    resolution: { value: 1 }
  };
  const points = decoration(
    new T.Points(
      geo,
      new T.ShaderMaterial({
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        uniforms,
        vertexShader: `
      attribute float along;
      uniform float eyeAt,front,alpha,resolution;
      varying float glow;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        float d=along-eyeAt;
        float v=front-along;
        glow=alpha*smoothstep(.22,1.4,d)*(1.-smoothstep(8.,18.,d))*smoothstep(-.4,.4,v);
        float flicker=1.-smoothstep(.15,1.9,abs(v-.35));
        glow*=1.+flicker*.65;
        gl_PointSize=resolution*clamp(100./max(.5,-mv.z),8.,27.)*(1.+flicker*.38);
      }`,
        fragmentShader: `
      varying float glow;
      void main() {
        vec2 uv=gl_PointCoord*2.-1.;
        float r=length(uv);
        float halo=pow(max(0.,1.-r),3.);
        float core=1.-smoothstep(.08,.27,r);
        gl_FragColor=vec4(vec3(1.,.51,.15)*halo+vec3(1.,.78,.44)*core,glow);
        #include <colorspace_fragment>
      }`
      })
    )
  );
  points.frustumCulled = false;
  points.onBeforeRender = (renderer) => (uniforms.resolution.value = renderer.getPixelRatio());
  return { points, positions, lengths, uniforms };
}

export function walkTrail(scene, room, camera, calm) {
  const root = new T.Group();
  const paint = new T.MeshBasicMaterial({
    color: '#ffe5ae',
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
    toneMapped: false
  });
  const shape = new T.Shape();
  shape.moveTo(-0.12, -0.06);
  shape.lineTo(0, 0.122);
  shape.lineTo(0.12, -0.06);
  shape.lineTo(0, -0.015);
  shape.closePath();
  const arrow = decoration(new T.Mesh(new T.ShapeGeometry(shape), paint));
  const ring = decoration(new T.Mesh(new T.RingGeometry(0.19, 0.205, 64), paint.clone()));
  root.add(arrow, ring);
  const { points, positions, lengths, uniforms } = lanterns();
  scene.add(root, points);
  const direction = new T.Vector3(),
    right = new T.Vector3(),
    sample = new T.Vector3();
  let age = 0,
    total = 0,
    preview = false,
    fade = 0;
  function hide() {
    preview = root.visible = points.visible = false;
  }
  hide();
  function show(eye, path, point, normal, hover = false) {
    hide();
    preview = hover;
    age = fade = total = 0;
    let last = eye;
    for (const p of path) {
      total += Math.hypot(p.x - last.x, p.z - last.z);
      last = p;
    }
    const previous = path[path.length - 2] || eye;
    direction
      .set(point.x - previous.x, 0, point.z - previous.z)
      .projectOnPlane(normal)
      .normalize();
    right.crossVectors(direction, normal);
    root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right, direction, normal));
    root.position.copy(point).addScaledVector(normal, 0.018);
    let count = 0;
    for (let d = total - 0.38; d > 0.4 && count < positions.count; d -= 0.4) {
      ahead(eye, path, d, sample);
      positions.setXYZ(count, sample.x, floorHeight(room(), sample.x, sample.z) + 0.094, sample.z);
      lengths.setX(count++, d);
    }
    positions.needsUpdate = lengths.needsUpdate = true;
    points.geometry.setDrawRange(0, count);
    points.visible = root.visible = true;
    return total;
  }
  function update(eye, dt, remaining) {
    if (!root.visible) return;
    age += dt;
    if (preview) {
      if (age > 2.65 && !calm.matches) fade = Math.min(1, fade + dt * 2);
    } else if (!remaining) fade = calm.matches ? 1 : Math.min(1, fade + dt * 4);
    if (fade >= 1) return hide();
    const pulse = calm.matches ? 1 : smoothstep(age, 0, 0.24);
    const strength = (preview ? 0.72 : 1) * (1 - fade);
    ring.scale.setScalar(0.68 + 0.32 * pulse);
    const scale = (eye.distanceTo(root.position) * 0.145 * Math.tan((camera.fov * Math.PI) / 360)) / 0.58;
    root.scale.setScalar(clamp(scale, 0.85, 2.4));
    paint.opacity = strength * (0.62 + 0.31 * pulse);
    ring.material.opacity = strength * (0.78 - 0.24 * pulse);
    uniforms.eyeAt.value = preview ? 0 : total - remaining;
    uniforms.front.value = calm.matches ? total + 3 : 1 + age * 29;
    uniforms.alpha.value = strength * 0.82;
  }
  return {
    show,
    hide,
    update,
    get preview() {
      return preview;
    },
    get moving() {
      return root.visible && (!preview || (!calm.matches && (age < 0.7 || age > 2.65)));
    }
  };
}
