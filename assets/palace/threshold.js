import * as T from './vendor/three.module.min.js';
import { floorHeight } from './walk-floor.js';

const { smoothstep, smootherstep } = T.MathUtils;

// Look through the leaves at the actual first frame on the other side.
// A single linear-light render keeps the glass, sky and fire in the same
// colour space as the near side. The film pass is applied just once.
export function throughDoor(renderer, scene, camera, door, destination, fov, select) {
  const next = camera.clone();
  const { room, x, z, yaw, pitch } = destination;
  next.position.set(x, 1.62 + floorHeight(room, x, z), z);
  next.rotation.set(pitch, -yaw, 0, 'YXZ');
  next.fov = fov;
  next.updateProjectionMatrix();
  next.updateMatrixWorld();
  const size = renderer.getDrawingBufferSize(new T.Vector2());
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const far = new T.WebGLRenderTarget(size.x, size.y, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    colorSpace: hdr ? T.LinearSRGBColorSpace : T.SRGBColorSpace
  });
  const saved = renderer.getRenderTarget();
  try {
    select(true, next);
    renderer.setRenderTarget(far);
    renderer.render(scene, next);
  } finally {
    renderer.setRenderTarget(saved);
    select(false);
  }

  const pane = new T.Mesh(
    new T.PlaneGeometry(1.38, 2.035),
    new T.ShaderMaterial({
      uniforms: { view: { value: far.texture }, reach: { value: 0 } },
      vertexShader: `
      varying vec4 projected;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        projected=gl_Position;
      }`,
      fragmentShader: `
      uniform sampler2D view;
      uniform float reach;
      varying vec4 projected;
      void main(){
        vec2 uv=projected.xy/projected.w;
        gl_FragColor=texture2D(view,.5+uv*mix(.446,.5,reach));
        #include <colorspace_fragment>
      }`
    })
  );
  pane.position.set(0, 1.38, 0.023);
  door.add(pane);

  const start = camera.position.clone(),
    q = camera.quaternion.clone();
  const center = door.localToWorld(new T.Vector3(0, 1.38, 0.023));
  const rotation = door.getWorldQuaternion(new T.Quaternion());
  const normal = new T.Vector3(0, 0, 1).applyQuaternion(rotation);
  const forward = Math.max(0.08, start.clone().sub(center).dot(normal));
  const atDoor = center.clone().addScaledVector(normal, Math.min(1.66, Math.max(1.08, forward)));
  atDoor.y = Math.min(start.y, center.y + 0.308);
  // Fill the viewport before retiring the near scene, even on an ultrawide.
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const finish = center
    .clone()
    .addScaledVector(normal, Math.min(0.22, 0.37 / (tan * camera.aspect), 0.66 / tan));
  const align = 95 + q.angleTo(rotation) * 154 + Math.min(230, start.distanceTo(atDoor) * 130);
  let elapsed = 0;
  return {
    step(dt) {
      elapsed += Math.max(0, Math.min(dt, 65));
      const face = smootherstep(elapsed, 0, align + 138);
      const open = smoothstep(elapsed, align * 0.63, align + 654);
      const advance = smootherstep(elapsed, align + 110, align + 979);
      door.swing(open);
      camera.position.copy(start).lerp(atDoor, face).lerp(finish, advance);
      camera.quaternion.copy(q).slerp(rotation, face);
      camera.updateMatrixWorld();
      pane.material.uniforms.reach.value = advance;
      return advance === 1;
    },
    dispose() {
      door.swing(0);
      door.remove(pane);
      pane.geometry.dispose();
      pane.material.dispose();
      far.dispose();
    }
  };
}
