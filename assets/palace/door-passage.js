import * as T from './vendor/three.module.min.js';

// Capture the displayed pixels, after lighting and colour conversion. The
// night sky, projected shadows and animated patio items all travel together.
export function takeFrame(renderer) {
  const size = renderer.getDrawingBufferSize(new T.Vector2());
  const frame = new T.FramebufferTexture(size.x, size.y);
  frame.minFilter = frame.magFilter = T.LinearFilter;
  renderer.copyFramebufferToTexture(frame);
  return frame;
}

export function doorPassage(renderer, patio, bedroom, mouth, lamp) {
  const scene = new T.Scene(),
    camera = new T.Camera();
  const geometry = new T.PlaneGeometry(2, 2);
  const material = new T.ShaderMaterial({
    uniforms: {
      patio: { value: patio },
      bedroom: { value: bedroom },
      mouth: { value: mouth },
      lamp: { value: lamp },
      aspect: { value: patio.image.width / patio.image.height },
      time: { value: 0 }
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 coord;
      void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D patio, bedroom;
      uniform vec4 mouth;
      uniform vec2 lamp;
      uniform float aspect, time;

      vec4 pullSheet(vec2 centre,vec2 metric,float radius,float angle,float reach,float pull) {
        float nearLip=pull*reach/(radius+pull*reach+.00001);
        float twist=smoothstep(0.,.24,pull)*nearLip*nearLip;
        // The low stones bow first. The high olive branches follow with a
        // small sideways lag, so the horizon turns into a long curved seam.
        float bearing=angle-twist*(1.68+.46*sin(angle+.4)+.19*sin(3.*angle-2.*pull));
        vec2 ray=vec2(cos(bearing),sin(bearing));
        vec2 limit=mix(centre,1.-centre,step(vec2(0.),ray))*metric/max(abs(ray),vec2(.0001));
        float edge=min(limit.x,limit.y);
        float fold=sin(5.*bearing+3.1*radius-2.6*pull)+.55*sin(11.*bearing+1.3*pull);
        float sink=edge*pull*(.95-.17*ray.y+.09*ray.x+.022*fold+.32*pull*pull);
        float distanceFromDoor=sqrt(radius*radius+sink*sink);
        vec2 source=centre+ray*distanceFromDoor/metric;
        vec2 border=min(source,1.-source)*metric;
        float sheet=smoothstep(-.001,.002,min(border.x,border.y));
        vec3 cloth=texture2D(patio,source).rgb*(1.+.22*twist*fold);
        return vec4(cloth*sheet,sheet);
      }

      void main() {
        vec2 centre=mouth.xy, halfSize=mouth.zw;
        vec2 metric=vec2(aspect, .85);
        vec2 offset=(coord-centre)*metric;
        float radius=length(offset);
        float angle=atan(offset.y,offset.x+.000001);
        float reach=length(max(centre,1.-centre)*metric);
        float pull=smoothstep(.008,.735,time);
        // Brief shutter exposure. Highlights draw an actual trail in their
        // direction of travel, using only colours present in the patio.
        vec4 sheet=.60*pullSheet(centre,metric,radius,angle,reach,pull)
            +.28*pullSheet(centre,metric,radius,angle,reach,smoothstep(.008,.735,time-.009))
            +.12*pullSheet(centre,metric,radius,angle,reach,smoothstep(.008,.735,time-.021));
        vec3 dark=vec3(.017,.020,.030)+vec3(.025,.022,.021)*exp(-radius*7.);
        float tuck=smoothstep(.63,.775,time);
        vec2 closure=vec2(1.-.97*tuck,1.-.85*tuck*tuck);
        vec2 jamb=(coord-centre)/(halfSize*closure);
        float box=max(abs(jamb.x),abs(jamb.y));
        float recess=1.-smoothstep(.74,1.02,box);
        vec3 colour=dark*(1.-sheet.a)+sheet.rgb*(1.-.79*recess*smoothstep(.01,.44,pull));

        // A little stone in front of the current gives it depth. The last
        // sliver of the jamb folds in; it is the very last exterior detail.
        vec3 stone=texture2D(patio,centre+(coord-centre)/closure).rgb;
        float rim=exp(-abs(box-1.)*20.);
        stone+=vec3(.14,.08,.037)*rim*sin(3.14159*pull);
        float held=smoothstep(.87,1.02,box)*(1.-smoothstep(1.14,1.40,box));
        colour=mix(colour,stone,held*(1.-tuck*tuck));

        // The bedroom is already at its final framing. First the bedside
        // lamp resolves, then reflected light reaches the walls and beams.
        vec3 room=texture2D(bedroom,coord).rgb;
        float luminance=dot(room,vec3(.2126,.7152,.0722));
        float farSide=clamp(length((coord-lamp)*vec2(aspect,1.))*.80,0.,1.);
        float delay=.075*farSide+.085*(1.-smoothstep(.07,.67,luminance));
        float reveal=smoothstep(.72+delay,.96+.04*farSide,time);
        gl_FragColor=vec4(mix(colour,room,reveal),1.);
      }`
  });
  const image = new T.Mesh(geometry, material);
  image.frustumCulled = false;
  scene.add(image);
  return {
    draw(t) {
      material.uniforms.time.value = t;
      renderer.render(scene, camera);
    },
    dispose() {
      material.dispose();
      geometry.dispose();
      patio.dispose();
      bedroom.dispose();
    }
  };
}
