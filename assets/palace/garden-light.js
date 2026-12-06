import * as T from './vendor/three.module.min.js';
import { solids, staticMesh } from './geometry.js';

// A sealed brass well set into the flagstone. The spotlight lights the actual
// exhibit; the transparent cone catches just a little of its light in the air.
export function gardenLight(setting, material, { x, y, z, aim, color, power }) {
  const well = new T.Group();
  well.position.set(x, y, z);
  setting.add(well);

  const metal = solids();
  metal.cylinder(0, .012, 0, .139, .146, .024, '#51443a', 36);
  metal.cylinder(0, .027, 0, .115, .134, .011, '#b1996d', 36);
  metal.cylinder(0, .033, 0, .095, .104, .011, '#352f2b', 36);
  for (const sign of [-1, 1]) {
    metal.cylinder(sign * .118, .032, 0, .007, .007, .005, '#d7c5a5', 8);
    metal.box(0, .047, sign * .035, .153, .007, .009, '#4d453a');
  }
  well.add(staticMesh(metal, material));

  const glassTint = new T.Color(color).lerp(new T.Color(0xffffff), .68);
  const glass = new T.MeshBasicMaterial({ color: glassTint });
  const lens = new T.Mesh(new T.CircleGeometry(.080, 36), glass);
  lens.rotation.x = -Math.PI / 2;
  lens.position.y = .041;
  well.add(lens);

  const lamp = new T.SpotLight(color, power, 3.25, .48, .82, 2);
  lamp.position.set(x, well.position.y + .049, z);
  lamp.target.position.set(...aim);
  setting.add(lamp, lamp.target);

  // The grazing light on the stone is concentrated against the rim.
  const spill = new T.Mesh(new T.PlaneGeometry(1.02, 1.02), new T.ShaderMaterial({
    uniforms: { tint: { value: lamp.color }, level: { value: 1 } },
    vertexShader: `varying vec2 coord;
      void main(){coord = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);}`,
    fragmentShader: `varying vec2 coord; uniform vec3 tint; uniform float level;
      void main(){
        float fade = pow(max(0., 1. - length(coord)), 2.6);
        gl_FragColor = vec4(tint, .36 * fade * level);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending
  }));
  spill.rotation.x = -Math.PI / 2;
  spill.position.y = .005;
  well.add(spill);

  const direction = lamp.target.position.clone().sub(lamp.position);
  const reach = direction.length();
  const mist = new T.Mesh(new T.CylinderGeometry(.43, .06, reach, 40, 1, true), new T.ShaderMaterial({
    uniforms: { tint: { value: lamp.color }, level: { value: 1 } },
    vertexShader: `varying float axial; varying vec3 surface; varying vec3 toEye;
      void main(){
        axial = uv.y; surface = normalMatrix * normal;
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        toEye = -mv.xyz; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying float axial; varying vec3 surface; varying vec3 toEye;
      uniform vec3 tint; uniform float level;
      void main(){
        float across = max(0., dot(normalize(surface), normalize(toEye)));
        float haze = across * across * (1. - smoothstep(.08, 1., axial));
        gl_FragColor = vec4(tint, .125 * haze * level);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending
  }));
  mist.position.copy(lamp.position).addScaledVector(direction, .5);
  mist.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
  setting.add(mist);

  const effects = [spill, mist];
  return level => {
    lamp.intensity = power * level;
    glass.color.copy(glassTint).multiplyScalar(.025 + .975 * level);
    for (const effect of effects) {
      effect.material.uniforms.level.value = level;
      effect.visible = level > 0;
    }
  };
}
