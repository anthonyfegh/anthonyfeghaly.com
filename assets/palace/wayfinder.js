import * as T from './vendor/three.module.min.js';
import { solids } from './geometry.js';
import { attach, decoration } from './village-kit.js';

const { lerp, smoothstep } = T.MathUtils;

// Look along the same collision-free polyline that the visitor is walking.
// At a corner the point ahead starts moving onto the new leg first.
export function ahead(eye, path, distance, target) {
  let prev = eye;
  for (const p of path) {
    const d = Math.hypot(p.x - prev.x, p.z - prev.z);
    if (distance <= d && d > 0.001) {
      target.x = lerp(prev.x, p.x, distance / d);
      target.z = lerp(prev.z, p.z, distance / d);
      return target;
    }
    prev = p;
    distance -= d;
  }
  target.x = prev.x;
  target.z = prev.z;
  return target;
}

// A folded airmail letter leads longer walks from the map. Paper and
// firefly trail are scenery: neither can swallow a click meant for a toy.
export function wayfinder(parent) {
  const root = new T.Group(),
    paper = solids(),
    nose = [0, 0.046, -0.235];
  for (const s of [-1, 1]) {
    const fold = [s * 0.035, 0.024, 0.159],
      corner = [0.222 * s, 0.106, 0.183];
    paper.face([nose, fold, corner], s === 1 ? '#fff5cd' : '#ffce87');
    paper.face([nose, fold, [0, -0.076, 0.13]], s === 1 ? '#e98d40' : '#fab856');
    paper.face([corner, [s * 0.151, 0.086, 0.055], [s * 0.105, 0.064, 0.172]], '#f2723f');
    paper.face(
      [
        [s * 0.127, 0.073, 0.018],
        [s * 0.1, 0.068, -0.035],
        [s * 0.061, 0.046, 0.169]
      ],
      '#fff9cd'
    );
  }
  const wing = decoration(
    attach(root, paper, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), false)
  );
  wing.renderOrder = 1;
  const count = 21,
    geo = new T.BufferGeometry();
  const positions = new T.Float32BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', positions);
  geo.setAttribute(
    'size',
    new T.Float32BufferAttribute(
      Array.from({ length: count }, (_, i) => 1 - i / count),
      1
    )
  );
  const trail = new T.Points(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { fade: { value: 0 }, pixels: { value: 1 } },
      vertexShader: `
      attribute float size;uniform float pixels; varying float intensity;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(size*pixels*22./max(.7,-mv.z),2.,24.);
        intensity=size*smoothstep(.15,.55,-mv.z);
      }`,
      fragmentShader: `
      varying float intensity;uniform float fade;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(1.,.52,.13,fade*intensity*pow(max(0.,1.-r),2.));
        #include <colorspace_fragment>
      }`
    })
  );
  trail.frustumCulled = false;
  trail.onBeforeRender = (r) => {
    trail.material.uniforms.pixels.value = r.getPixelRatio();
  };
  parent.add(root, decoration(trail));
  let elapsed = 0,
    yaw,
    previous = -Infinity;
  function hide() {
    root.visible = trail.visible = false;
    elapsed = 0;
    yaw = undefined;
  }
  hide();
  const pos = new T.Vector3(),
    nosePoint = new T.Vector3();
  return {
    hide,
    update(dt, time, eye, path, remaining) {
      elapsed += dt;
      const scale = smoothstep(elapsed, 0.13, 0.61) * smoothstep(remaining, 1.123, 3.682);
      if (scale <= 0) {
        root.visible = trail.visible = false;
        return;
      }
      const distance = Math.min(remaining - 0.37, 2.664 + 0.155 * Math.cos(elapsed * 3));
      ahead(eye, path, distance, pos);
      ahead(eye, path, distance + 0.523, nosePoint);
      const dir = Math.atan2(pos.x - nosePoint.x, nosePoint.z - pos.z);
      yaw ??= dir;
      const turn = Math.atan2(Math.sin(dir - yaw), Math.cos(dir - yaw));
      yaw += turn * (1 - Math.exp(-dt * 5.4));
      const bank = 0.292 * Math.sin(elapsed * 3.32);
      pos.y = 1.169 + 0.126 * Math.sin(elapsed * 3.08) + 0.14 * Math.sin(elapsed * 1.6) + 0.28 * (1 - scale);
      pos.x += bank * Math.cos(yaw);
      pos.z -= bank * Math.sin(yaw);
      root.rotation.set(
        0.05 + 0.113 * Math.cos(elapsed * 3),
        yaw,
        T.MathUtils.clamp(turn * 0.376 - bank, -0.64, 0.64),
        'YXZ'
      );
      root.position.copy(pos);
      root.scale.setScalar(scale);
      if (!root.visible) {
        for (let i = 0; i < count; i++) positions.setXYZ(i, pos.x, pos.y, pos.z);
      }
      root.visible = trail.visible = true;
      if (time - previous > 25) {
        previous = time;
        positions.array.copyWithin(3, 0, (count - 1) * 3);
        positions.setXYZ(0, pos.x, pos.y, pos.z);
        positions.needsUpdate = true;
      }
      trail.material.uniforms.fade.value = scale;
    }
  };
}
