import * as T from './vendor/three.module.min.js';

const smooth = T.MathUtils.smoothstep;

// A summed-area table of opacity lets every part of a curved stroke supply
// roughly the same amount of material, including thin serifs and gradient ink.
function inkCoverage(canvas) {
  const width = Math.min(196, canvas.width),
    height = Math.min(196, canvas.height);
  const stride = width + 1,
    table = new Float64Array(stride * (height + 1));
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  for (let y = 0; y < canvas.height; y++) {
    const row = (height - Math.floor((y * height) / canvas.height)) * stride + 1;
    for (let x = 0; x < canvas.width; x++)
      table[row + Math.floor((x * width) / canvas.width)] += pixels[(y * canvas.width + x) * 4 + 3];
  }
  for (let y = 1; y <= height; y++) {
    let sum = 0;
    for (let x = 1; x <= width; x++) {
      const n = y * stride + x;
      sum += table[n];
      table[n] = sum + table[n - stride];
    }
  }
  function ink(l, b, r, t) {
    return table[t * stride + r] - table[t * stride + l] - table[b * stride + r] + table[b * stride + l];
  }
  function trim(l, b, r, t) {
    while (l + 1 < r && !ink(l, b, l + 1, t)) l++;
    while (l + 1 < r && !ink(r - 1, b, r, t)) r--;
    while (b + 1 < t && !ink(l, b, r, b + 1)) b++;
    while (b + 1 < t && !ink(l, t - 1, r, t)) t--;
    return [l, b, r, t];
  }
  return { width, height, ink, trim };
}

// Partition the flat artwork into triangles in the same neighbourhoods as the
// projected faces of its destination. Adjacent strokes then bend together.
function fitArtwork(geometry, camera, width, height, canvas) {
  const coverage = inkCoverage(canvas);
  const points = geometry.attributes.position;
  const faces = [],
    screen = new T.Vector3(),
    uv = new Float32Array(points.count * 2);
  for (let first = 0; first < points.count; first += 3) {
    let x = 0,
      y = 0;
    for (let j = 0; j < 3; j++) {
      screen.fromBufferAttribute(points, first + j).project(camera);
      x += screen.x * width;
      y += screen.y * height;
    }
    faces.push({ first, x, y });
  }
  function triangle(face, corners) {
    uv.set(corners, face.first * 2);
  }
  function divide(batch, l, b, r, t) {
    // At sub-cell sizes keep subdividing in continuous UV coordinates.
    const aligned = [l, b, r, t].every(Number.isInteger);
    if (aligned) [l, b, r, t] = coverage.trim(l, b, r, t);
    if (batch.length === 2) {
      l /= coverage.width;
      r /= coverage.width;
      b /= coverage.height;
      t /= coverage.height;
      triangle(batch[0], [l, b, r, b, r, t]);
      triangle(batch[1], [l, b, r, t, l, t]);
      return;
    }
    let xmin = Infinity,
      xmax = -Infinity,
      ymin = Infinity,
      ymax = -Infinity;
    for (const f of batch) {
      xmin = Math.min(xmin, f.x);
      xmax = Math.max(xmax, f.x);
      ymin = Math.min(ymin, f.y);
      ymax = Math.max(ymax, f.y);
    }
    const horizontal = xmax - xmin > ymax - ymin;
    const axis = horizontal ? 'x' : 'y';
    batch.sort((a, b) => a[axis] - b[axis]);
    const cut = 2 * Math.round(batch.length / 4);
    const fraction = cut / batch.length;
    let midX = T.MathUtils.lerp(l, r, fraction),
      midY = T.MathUtils.lerp(b, t, fraction);
    const lo = horizontal ? l : b,
      hi = horizontal ? r : t;
    if (aligned && hi - lo > 1) {
      const quota = coverage.ink(l, b, r, t) * fraction;
      let low = lo + 1,
        high = hi - 1;
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        const area = horizontal ? coverage.ink(l, b, mid, t) : coverage.ink(l, b, r, mid);
        if (area < quota) low = mid + 1;
        else high = mid;
      }
      if (horizontal) midX = low;
      else midY = low;
    }
    divide(batch.slice(0, cut), l, b, horizontal ? midX : r, horizontal ? t : midY);
    divide(batch.slice(cut), horizontal ? midX : l, horizontal ? b : midY, r, t);
  }
  divide(faces, 0, 0, coverage.width, coverage.height);
  const existing = geometry.getAttribute('uv');
  if (existing) {
    existing.copyArray(uv);
    existing.needsUpdate = true;
  } else geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
  const [, bottom] = coverage.trim(0, 0, coverage.width, coverage.height);
  return bottom / coverage.height;
}

// The DOM still supplies the exact tile backgrounds. Between the opaque
// landscape and the flying ink, cut windows onto those tiles. Only the canvas
// color and alpha change here. Its terrain and mailbox depths stay intact.
function tileWindows(pieces) {
  const vertices = [], ids = [], indices = [];
  for (const [i, { screen }] of pieces.entries()) {
    const { x, y, z: width, w: height } = screen;
    const base = vertices.length / 3;
    for (const [u, v] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) {
      vertices.push(x + u * width, y + v * height, 0);
      ids.push(i);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('tileIndex', new T.Float32BufferAttribute(ids, 1));
  geometry.setIndex(indices);
  const opacity = new Float32Array(pieces.length);
  const material = new T.ShaderMaterial({
    uniforms: { opacityByTile: { value: opacity } },
    vertexShader: `
      attribute float tileIndex;
      uniform float opacityByTile[${pieces.length}];
      varying float cover;
      void main() {
        cover = opacityByTile[int(tileIndex)];
        gl_Position = vec4(position, 1.);
      }
    `,
    fragmentShader: `varying float cover; void main() { gl_FragColor = vec4(0., 0., 0., cover); }`,
    transparent: true, depthTest: false, depthWrite: false,
    blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.OneMinusSrcAlphaFactor
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return { mesh, opacity };
}

// A project keeps its original unlit ink while travelling. Later its strokes
// fold into the lit faces of its own architectural component.
export function beginAssembly(packets, artworks, camera, host, scene) {
  const bounds = host.getBoundingClientRect();
  const pieces = packets.map((mesh, i) => {
    const { tile, canvas } = artworks[i],
      rect = tile.getBoundingClientRect();
    const screen = new T.Vector4(
      (2 * (rect.left - bounds.left) + rect.width) / bounds.width - 1,
      1 - (2 * (rect.top - bounds.top) + rect.height) / bounds.height,
      2 * rect.width / bounds.width, 2 * rect.height / bounds.height
    );
    const inkBottom = fitArtwork(mesh.geometry, camera, bounds.width, bounds.height, canvas);
    mesh.geometry.computeBoundingBox();
    const destination = mesh.geometry.boundingBox.getCenter(new T.Vector3());
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    const original = mesh.material;
    const material = original.clone();
    material.transparent = true;
    material.forceSinglePass = true;
    const travel = { value: 0 },
      fold = { value: 0 },
      finish = { value: 0 };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        inkTile: { value: screen },
        inkMap: { value: texture },
        lowerEdges: { value: new T.Vector2(inkBottom - 0.5, mesh.geometry.boundingBox.min.y - destination.y) },
        destination: { value: destination },
        travel,
        fold,
        inkFinish: finish
      });
      shader.vertexShader =
        'varying vec2 inkUV; uniform vec4 inkTile; uniform vec3 destination; uniform vec2 lowerEdges;\nuniform float travel, fold;\n' +
        shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        inkUV = uv;
        // Unreleased letters stay on their exact CSS rectangles as the lens moves.
        vec2 film = 18. / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
        vec3 origin = cameraPosition + vec3((inkTile.xy + projectionMatrix[2].xy) * film, -18.) * mat3(viewMatrix);
        vec3 paper = vec3((uv - .5) * inkTile.zw * film, 0.) * mat3(viewMatrix);
        vec3 centre = mix(origin,destination,travel);
        centre.y += .65 * sin(3.14159265*travel);
        vec3 transformed = centre + mix(paper*(1.-.53*travel),position-destination,fold);
        // Start on a near, screen-aligned plane, then release into physical
        // depth before the ink becomes masonry. The projection is identical.
        float release = mix(.035, 1., smoothstep(0., .46, travel));
        transformed = mix(cameraPosition, transformed, release);
        // Keep the entire stroke above the lane until it lands. Shift each
        // sheet as one piece so a low letter never gets sliced by the ground.
        float paperBottom = lowerEdges.x * inkTile.w * film.y * viewMatrix[1][1] * (1.-.53*travel);
        float bottom = mix(cameraPosition.y, centre.y + mix(paperBottom, lowerEdges.y, fold), release);
        transformed.y += max(0., .55-bottom) * (1.-smoothstep(.35, 1., fold));
      `
      );
      shader.fragmentShader = 'varying vec2 inkUV; uniform sampler2D inkMap; uniform float inkFinish;\n' + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
        #include <map_fragment>
        vec4 ink=texture2D(inkMap,inkUV);
        diffuseColor.a=mix(ink.a,1.,inkFinish);
        if(diffuseColor.a<.004) discard;
      `
        )
        .replace(
          '#include <opaque_fragment>',
          `
        outgoingLight=mix(outgoingLight,ink.rgb,(1.-inkFinish)*ink.a/max(diffuseColor.a,.004));
        #include <opaque_fragment>
      `
        );
    };
    return { screen, mesh, original, material, texture, travel, fold, finish };
  });
  for (const { mesh, material } of pieces) {
    mesh.material = material;
    mesh.frustumCulled = false;
  }
  const windows = tileWindows(pieces);
  scene.add(windows.mesh);
  return {
    move(progress) {
      pieces.forEach((piece, i) => {
        const local = T.MathUtils.clamp((progress - i * 0.018) / 0.766, 0, 1);
        piece.travel.value = smooth(local, 0, 1);
        piece.fold.value = smooth(local, 0.48, 0.96);
        piece.finish.value = smooth(local, 0.56, 0.96);
        windows.opacity[i] = 1 - smooth(local, 0, 0.32);
      });
      windows.mesh.visible = windows.opacity.some((alpha) => alpha > 0);
    },
    dispose() {
      windows.mesh.removeFromParent();
      windows.mesh.geometry.dispose();
      windows.mesh.material.dispose();
      for (const { mesh, original, material, texture } of pieces) {
        mesh.material = original;
        mesh.frustumCulled = true;
        material.dispose();
        texture.dispose();
      }
    }
  };
}
