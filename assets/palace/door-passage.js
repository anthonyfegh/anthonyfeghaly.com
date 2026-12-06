import * as T from './vendor/three.module.min.js';

const smooth = T.MathUtils.smoothstep;
const mix = T.MathUtils.lerp;

// The three exhibits get a beat each. Pitch the rug up to show the weave
// and let the two upright objects roll in opposite attitudes along the current.
const exhibits = {
  olivio: { start: 0, end: 0.66, lift: 0.85, turn: -4.7, spin: [0.96, -0.95, 0.38], pivotY: 0 },
  mailbox: { start: 0.11, end: 0.77, lift: 1.32, turn: 4.4, spin: [-0.64, 2.1, -1.0], pivotY: 0.92 },
  forge: { start: 0.22, end: 0.88, lift: 0.84, turn: -4.4, spin: [0.4, -2.6, 1.28], pivotY: 0.98 }
};

function flight(object, motion, target) {
  const rest = object.position.clone(),
    rotation = object.quaternion.clone(),
    size = object.scale.clone();
  const pivot = new T.Vector3(0, motion.pivotY || 0, 0).multiply(size);
  const from = rest.clone().add(pivot.clone().applyQuaternion(rotation));
  const delta = from.clone().sub(target),
    euler = new T.Euler(),
    rotatedPivot = new T.Vector3();
  const visible = object.visible;
  return {
    move(time) {
      const t = smooth(time, motion.start, motion.end);
      const angle = motion.turn * t,
        arc = Math.sin(Math.PI * t);
      const radius = Math.pow(1 - t, 0.85);
      const scale = 1 - 0.92 * smooth(t, 0.3, 1);
      const [pitch, yaw, roll] = motion.spin;
      euler.set(pitch * t, yaw * t, roll * t);
      object.setPassageBend?.(smooth(t, 0, 0.35) * (1 - smooth(t, 0.73, 1)));
      object.quaternion.setFromEuler(euler).multiply(rotation);
      object.scale.copy(size).multiplyScalar(scale);
      object.position
        .set(
          target.x + radius * (delta.x * Math.cos(angle) - delta.y * Math.sin(angle)),
          target.y +
            radius * (delta.y * Math.cos(angle) + 0.5 * delta.x * Math.sin(angle)) +
            motion.lift * arc,
          mix(from.z, target.z, t) + 0.85 * arc
        )
        .sub(rotatedPivot.copy(pivot).multiplyScalar(scale).applyQuaternion(object.quaternion));
      object.visible = visible && t < 1;
    },
    restore() {
      object.position.copy(rest);
      object.quaternion.copy(rotation);
      object.scale.copy(size);
      object.setPassageBend?.(0);
      object.visible = visible;
    }
  };
}

// The only cached image is the destination. It sits at the physical opening;
// everything in front of it, including moving shadows and the jamb, is 3D.
export function takeFrame(renderer) {
  const size = renderer.getDrawingBufferSize(new T.Vector2());
  const frame = new T.FramebufferTexture(size.x, size.y);
  frame.minFilter = frame.magFilter = T.LinearFilter;
  renderer.copyFramebufferToTexture(frame);
  return frame;
}

export function doorPassage({
  renderer,
  scene,
  camera,
  opening,
  room,
  focusUV,
  items,
  flagstones,
  fittings,
  porch,
  interior
}) {
  const lower = opening[0],
    upper = opening[2];
  const target = lower.clone().lerp(upper, 0.5);
  const portal = new T.Mesh(
    new T.PlaneGeometry(upper.x - lower.x, upper.y - lower.y),
    new T.ShaderMaterial({
      uniforms: {
        room: { value: room },
        span: { value: new T.Vector2() },
        focus: { value: new T.Vector2() },
        opacity: { value: 0 }
      },
      transparent: true,
      vertexShader: `varying vec2 coord;
        void main(){ coord=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform sampler2D room;
        uniform vec2 span, focus; uniform float opacity; varying vec2 coord;
        void main(){gl_FragColor=vec4(texture2D(room,focus+(coord-.5)*span).rgb,opacity);}`
    })
  );
  portal.position.copy(target);
  scene.add(portal);
  // All endpoints lie beyond the portal plane, so the opening swallows the
  // objects by depth even when their last few pixels are still visible.
  target.z -= 0.34;
  const actors = items.map((item, i) =>
    flight(
      item,
      exhibits[item.userData.palaceItem] || {
        start: 0.1 + 0.02 * (i % 5),
        end: 0.78,
        lift: 1.55,
        turn: 4,
        spin: [0.7, 1.8, 0.9]
      },
      target
    )
  );
  for (const [i, stone] of flagstones.entries()) {
    const wave = T.MathUtils.clamp((stone.position.z - 3) / 10, 0, 1);
    actors.push(
      flight(
        stone,
        {
          start: 0.06 + 0.24 * (1 - wave) + 0.018 * (i % 4),
          end: 0.66 + 0.13 * (1 - wave),
          lift: 0.85 + 0.15 * (i % 3),
          turn: 3.8,
          spin: [0.9 + 0.2 * (i % 3), -0.6, 1.1]
        },
        target
      )
    );
  }
  porch.visible = false;
  fittings.visible = true;
  for (const [i, object] of fittings.children.entries()) {
    actors.push(
      flight(
        object,
        {
          start: 0.29 + 0.045 * i,
          end: 0.79 + 0.035 * i,
          lift: 1.24,
          turn: 4.3,
          spin: [-0.6, 2.2, 0.95]
        },
        target
      )
    );
  }

  // Magnify the real opening about its own centre without moving the eye.
  // Choose the end zoom from both dimensions, including ultrawide screens.
  const a = lower.clone().project(camera),
    b = upper.clone().project(camera);
  const size = new T.Vector2((b.x - a.x) / 2, (b.y - a.y) / 2);
  const cx = 0.5 + (a.x + b.x) / 4,
    cy = 0.5 - (a.y + b.y) / 4;
  // The step projects farther toward the eye than the jamb. Clear it even
  // on tall phones where the lower edge is the last edge still on screen.
  const fill = 1.38 / Math.min(size.x, size.y);
  const lens = camera.clone(),
    view = camera.view;
  const { span, focus, opacity } = portal.material.uniforms;
  let lastShadow = -1;
  return {
    draw(t) {
      for (const actor of actors) actor.move(t);
      const zoom = Math.pow(fill, Math.pow(smooth(t, 0.04, 1), 2.15));
      const settle = smooth(t, 0.15, 0.84);
      lens.setViewOffset(
        view.fullWidth,
        view.fullHeight,
        view.offsetX + view.width * (cx - mix(cx, 0.5, settle) / zoom),
        view.offsetY + view.height * (cy - mix(cy, 0.5, settle) / zoom),
        view.width / zoom,
        view.height / zoom
      );
      // Start on the lit entrance wall. The room widens to its exact final composition
      // before the last strip of stone moves off either side of the screen.
      const roomScale = Math.min(1, Math.max(0.32, size.x * zoom, size.y * zoom));
      const composed = smooth(roomScale, 0.32, 1);
      focus.value.set(mix(focusUV.x, 0.5, composed), mix(focusUV.y, 0.5, composed));
      span.value.copy(size).multiplyScalar(zoom / roomScale);
      opacity.value = smooth(t, 0, 0.13);
      interior.visible = opacity.value < 1;
      if (t - lastShadow > 0.035) {
        renderer.shadowMap.needsUpdate = true;
        lastShadow = t;
      }
      renderer.render(scene, lens);
    },
    dispose() {
      for (const actor of actors) actor.restore();
      fittings.visible = false;
      porch.visible = true;
      portal.removeFromParent();
      room.dispose();
      portal.geometry.dispose();
      portal.material.dispose();
      renderer.shadowMap.needsUpdate = true;
    }
  };
}
