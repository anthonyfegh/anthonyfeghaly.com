import * as T from './vendor/three.module.min.js';

const vector = (values) => new T.Vector3(...values);

// Raycasters see the full mesh, including fragments removed by the renderer.
export function clippedAt(material, point) {
  const planes = material.clippingPlanes;
  if (!planes?.length) return false;
  const outside = plane => plane.distanceToPoint(point) < 0;
  return material.clipIntersection ? planes.every(outside) : planes.some(outside);
}

export function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A collection of local shapes that can be drawn together or used as one letter.
export function solids() {
  const surfaces = [];
  function place(geometry, color, x, y, z, rotation = [0, 0, 0], scale = [1, 1, 1]) {
    geometry.applyMatrix4(
      new T.Matrix4().compose(
        vector([x, y, z]),
        new T.Quaternion().setFromEuler(new T.Euler(...rotation)),
        vector(scale)
      )
    );
    surfaces.push({ geometry, color });
  }
  function box(x, y, z, w, h, d, color, rotation) {
    place(new T.BoxGeometry(w, h, d), color, x, y, z, rotation);
  }
  function cylinder(x, y, z, top, bottom, h, color, n = 10) {
    place(new T.CylinderGeometry(top, bottom, h, n), color, x, y, z);
  }
  function rod(a, b, r, color, n = 7, top = r) {
    const delta = vector(b).sub(vector(a)),
      length = delta.length();
    const geometry = new T.CylinderGeometry(top, r, length, n);
    geometry.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
    );
    place(geometry, color, ...a.map((v, i) => (v + b[i]) / 2));
  }
  function face(points, color) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3));
    geometry.computeVertexNormals();
    surfaces.push({ geometry, color });
  }
  function lump(x, y, z, w, h, d, color, angle = 0, detail = 0) {
    place(new T.IcosahedronGeometry(1, detail), color, x, y, z, [0.09, angle, 0.07], [w, h, d]);
  }
  return { surfaces, place, box, cylinder, rod, face, lump };
}

export function staticMesh(batch, material) {
  const positions = [],
    colors = [],
    tint = new T.Color();
  for (const { geometry, color } of batch.surfaces) {
    const p = geometry.attributes.position,
      index = geometry.index;
    tint.set(color);
    for (let i = 0, n = index ? index.count : p.count; i < n; i++) {
      const j = index ? index.getX(i) : i;
      positions.push(p.getX(j), p.getY(j), p.getZ(j));
      colors.push(tint.r, tint.g, tint.b);
    }
    geometry.dispose();
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}
