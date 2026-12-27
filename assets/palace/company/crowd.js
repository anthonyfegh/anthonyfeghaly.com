import * as T from '../vendor/three.module.min.js';
import { cape, figure, joints, size } from './figure.js';
import { carry, pose } from './gait.js';
import { lookOf } from './looks.js';

// Draws everybody at once. What there is to know about one of them is a row of numbers in
// a small picture: where their joints are, what they wear and how bright their light is.
// The figure is the same for all, and it reads its own row.
const { min } = Math,
  facts = ['coat', 'scarf', 'light', 'lamp', 'cloth', 'spot'],
  width = joints.length * 3 + facts.length,
  at = Object.fromEntries(facts.map((name, i) => [name, joints.length * 3 + i]));
const read = `
  uniform highp sampler2D folk;
  vec4 about(int i){return texelFetch(folk,ivec2(i,gl_InstanceID),0);}
`;
// Whoever is coming or going is made of ever more, or ever fewer, small dots.
const thin = 'if(here<.996&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=here)discard;';

// How far back the cape reaches at the height of q.
const back = cape.slice(1).reduce((far, [y, , z], i) => `mix(${far},${z.toFixed(3)},clamp((q.y-${cape[i][0].toFixed(3)})/${(y - cape[i][0]).toFixed(3)},0.,1.))`, cape[0][2].toFixed(3));
// Every piece of the figure goes where its joint is. The scarf and the coat move on their own.
const posed = `
  int j=int(rig.x+.5)*3;
  vec4 rowX=about(j),rowY=about(j+1),rowZ=about(j+2);
  vec3 q=position,n=normal;
  vec4 sway=about(${at.cloth}),spot=about(${at.spot});
  if(cloth.y>.5){
    // The scarf hangs down the back, and flies when somebody runs.
    float s=cloth.x,wind=max(0.,sway.z);
    float a=.2+1.2*wind+s*(.12+.1*wind)+sin(spot.w*(2.+5.*wind)-s*4.2)*(.05+.17*wind)*s;
    float turn=s*(.55+.5*sin(spot.w*1.1-s*2.));
    vec3 along=vec3(sin(spot.w*(1.7+3.*wind)-s*3.)*.1*s,-cos(a),sin(a)),out_=vec3(0.,sin(a),cos(a));
    vec3 wide=vec3(cos(turn),0.,0.)+out_*sin(turn),flat_=out_*cos(turn)-vec3(sin(turn),0.,0.);
    q=vec3(-.045,.505,.098)+along*s*.46+wide*position.x+flat_*position.z;
    // It lies on the cape, and falls over the edge of it.
    q.z=mix(q.z,max(q.z,${back}+.012+position.z),smoothstep(.12,.185,q.y));
    n=flat_*sign(normal.z);
  }else if(cloth.x>0.){
    // The legs push the coat along, and the rest of it stays behind.
    float w=cloth.x,side=smoothstep(-.1,.1,q.x),front=smoothstep(.08,-.1,q.z);
    float knee=mix(sway.y,sway.x,side);
    q.z-=knee*w*.4*mix(.35,1.,knee>0.?front:1.-front)*(1.-sway.w);
    q.z+=sway.z*w*w*.13;
    q.xz*=1.+.1*w*abs(sway.x-sway.y);
    q.y+=.03*w*abs(sway.x-sway.y);
    // Whoever sits has it over the knees.
    float lap=sway.w*smoothstep(.1,-.07,position.z);
    q.xz*=1.+.17*sway.w*w;
    vec3 over=vec3(q.x*mix(1.,.86,w),mix(.03,.075,smoothstep(0.,.45,w))-.2*smoothstep(.5,1.,w)-.035*abs(q.x)*w*5.,-.142-.4*smoothstep(0.,.72,w)-.03*w);
    q=mix(q,over,lap);
  }`;
// Only the hat they chose stays where it can be seen.
const placed = `
  vec4 p4=vec4(q*${size.tall.toFixed(3)},1.);
  vec3 transformed=vec3(dot(rowX,p4),dot(rowY,p4),dot(rowZ,p4));
  if(rig.z>.5&&abs(rig.z-scarf.w)>.5)transformed=vec3(spot.x,-9.,spot.z);`;
// Nobody stands in front of your nose. They let you through.
const presence = 'coat.w*(lamp.w>1.5?1.:smoothstep(.45,.95,distance(cameraPosition.xz,spot.xz)))';

function cloth(uniforms) {
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader =
      `${read}
      uniform sampler2D groundGlow;
      uniform float outside;
      attribute vec3 rig;
      attribute vec2 cloth;
      varying vec3 toLamp,ownLight,spill;
      varying float shine,here;
      ` +
      shader.vertexShader
        .replace(
          '#include <color_vertex>',
          `#include <color_vertex>
          vec4 coat=about(${at.coat}),scarf=about(${at.scarf}),glow=about(${at.light});
          if(rig.y>.5)vColor*=rig.y<1.5?coat.rgb:rig.y<2.5?scarf.rgb:rig.y<3.5?glow.rgb:vec3(1.,.9,.7);
          shine=step(2.5,rig.y);`
        )
        .replace(
          '#include <beginnormal_vertex>',
          `${posed}
          vec3 objectNormal=normalize(vec3(dot(rowX.xyz,n),dot(rowY.xyz,n),dot(rowZ.xyz,n)));`
        )
        .replace('#include <begin_vertex>', placed)
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
          vec4 lamp=about(${at.lamp});
          toLamp=(viewMatrix*vec4(lamp.xyz,1.)).xyz-mvPosition.xyz;
          ownLight=glow.rgb*glow.w;
          // The village lamps throw a pool on the ground. Whoever walks through one is
          // lit by it as well, and more so further down.
          vec4 pool=texture2D(groundGlow,vec2(.5,.75)+spot.xz*vec2(1.,-1.)/56.);
          spill=outside*pool.rgb*pool.a*mix(.62,.2,smoothstep(0.,1.5,transformed.y-spot.y));
          here=${presence};`
        );
    shader.fragmentShader =
      `varying vec3 toLamp,ownLight,spill;
      varying float shine,here;
      ` +
      shader.fragmentShader
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${thin}`)
        .replace(
          '#include <opaque_fragment>',
          `float near=dot(toLamp,toLamp);
          float faces=max(0.,.3+.7*dot(normal,toLamp*inversesqrt(near+.0001)));
          outgoingLight+=diffuseColor.rgb*(ownLight*faces*.19/(.05+near)+spill);
          if(shine>.5)outgoingLight=vColor*(ownLight.r+ownLight.g+ownLight.b>0.?1.25:1.)*diffuse;
          #include <opaque_fragment>`
        );
  };
  return material;
}

// The outline around an object is drawn over the finished picture. This is what hides it
// where somebody is standing in front.
function veil(uniforms) {
  return new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: `${read}
      attribute vec3 rig;
      attribute vec2 cloth;
      varying float here;
      void main(){
        vec4 coat=about(${at.coat}),scarf=about(${at.scarf}),lamp=about(${at.lamp});
        ${posed}
        ${placed}
        here=${presence};
        gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
      }`,
    fragmentShader: `varying float here;void main(){${thin}gl_FragColor=vec4(0.,0.,0.,1.);}`
  });
}

// Three kinds of light and dark that lie around everybody: a soft shadow under their feet,
// the ground their lantern lights up, and the haze around the flame.
function patch(uniforms, { size, vertex, fragment, ...blend }) {
  const geometry = new T.InstancedBufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3));
  geometry.setIndex([0, 1, 2, 1, 3, 2]);
  const mesh = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `${read}
        uniform float outside;
        varying vec2 off; varying vec4 hue;
        void main(){
          off=position.xy;
          vec4 coat=about(${at.coat}),glow=about(${at.light}),lamp=about(${at.lamp}),spot=about(${at.spot});
          bool mine=lamp.w>1.5;
          float r=${size},far=distance(cameraPosition,lamp.xyz);
          hue=vec4(glow.rgb,coat.w*exp(-outside*pow(far*.0138,2.)));
          ${vertex}
          // A little closer to the eye than it is, so that uneven stones don't cut into it.
          mv.xyz*=1.-min(.16/max(.3,-mv.z),.35);
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader: `uniform float outside; varying vec2 off; varying vec4 hue;
        void main(){float r=length(off);if(r>1.)discard;${fragment}}`,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      ...blend
    })
  );
  mesh.renderOrder = 2;
  return mesh;
}
const flat = (x, z, y) => `vec4 mv=viewMatrix*vec4(${x}+off.x*r,${y},${z}+off.y*r,1.);`,
  patches = [
    {
      size: '.36',
      vertex: flat('spot.x', 'spot.z', 'spot.y+.012') + 'hue.w=mine?0.:coat.w;',
      fragment: 'gl_FragColor=vec4(.02,.01,.05,hue.w*.62*pow(1.-r,1.4));'
    },
    {
      size: 'mix(1.15,1.75,glow.w)',
      vertex: flat('lamp.x', 'lamp.z', 'spot.y+.016') + 'hue.w*=glow.w*mix(.5,1.,outside);',
      fragment: 'gl_FragColor=vec4(hue.rgb*hue.w*2.6*pow(1.-r,2.2),1.);',
      blending: T.CustomBlending,
      blendSrc: T.DstColorFactor,
      blendDst: T.OneFactor
    },
    {
      size: 'mine?.2:mix(.3,.86,glow.w)',
      vertex: 'vec4 mv=viewMatrix*vec4(lamp.xyz,1.);mv.xy+=off*r;hue.w*=glow.w*smoothstep(.12,.8,-mv.z)*mix(.55,1.,outside);',
      fragment: 'gl_FragColor=vec4(hue.rgb,hue.w*(pow(1.-r,3.)*.46+.5*exp(-r*13.)));\n#include <colorspace_fragment>',
      blending: T.AdditiveBlending
    }
  ];

let shape;
export function crowd(parent, { most = 48, atlas } = {}) {
  const rows = new Float32Array(width * most * 4),
    folk = new T.DataTexture(rows, width, most, T.RGBAFormat, T.FloatType),
    none = new T.DataTexture(new Uint8Array(4), 1, 1),
    uniforms = { folk: { value: folk }, groundGlow: { value: atlas || none }, outside: { value: atlas ? 1 : 0 } },
    group = new T.Group(),
    colour = new T.Color(),
    looks = new Map();
  none.needsUpdate = true;
  // Until it's been drawn once, so that nothing has to be prepared when somebody comes round
  // the corner.
  let first = true;
  shape ??= figure();
  const people = new T.InstancedBufferGeometry();
  for (const name of ['position', 'normal', 'color', 'rig', 'cloth']) people.setAttribute(name, shape.getAttribute(name));
  const meshes = [new T.Mesh(people, cloth(uniforms)), ...patches.map((kind) => patch(uniforms, kind))];
  meshes[0].receiveShadow = true;
  meshes[0].userData.veil = veil(uniforms);
  for (const mesh of meshes) {
    // They're all over the place, and clicks look for them in a way of their own.
    mesh.frustumCulled = false;
    mesh.raycast = () => {};
    mesh.onAfterRender = () => (first = false);
    mesh.userData.inspectionDecoration = true;
    group.add(mesh);
  }
  group.visible = false;
  parent.add(group);

  function dressed(number) {
    let row = looks.get(number);
    if (!row) {
      const look = lookOf(number);
      row = [look.coat, look.scarf, look.light].map((c) => colour.set(c).toArray());
      looks.set(number, (row = { row, hat: look.hat + 1 }));
    }
    return row;
  }
  return {
    group,
    // Everybody who is here, with the numbers gait.js keeps about them. `here` goes from 0
    // to 1 while somebody appears, and `power` is how bright the lantern is. Whoever has an
    // `eye` is myself, and only holds up a lantern in front of it.
    draw(list, { calm = false } = {}) {
      const n = min(list.length, most);
      group.visible = n > 0 || first;
      for (let i = 0; i < n; i++) {
        const one = list[i],
          start = i * width * 4,
          set = (fact, x, y, z, w) => rows.set([x, y, z, w], start + at[fact] * 4),
          { row, hat } = dressed(one.look),
          put = (joint, { elements: e }) => {
            for (let r = 0; r < 3; r++) rows.set([e[r], e[4 + r], e[8 + r], e[12 + r]], start + (joint * 3 + r) * 4);
          },
          { light, legs, trail, seat } = one.eye ? carry(one.eye, one.walker.hello, one.walker.clock, put, calm) : pose(one.walker, put, { calm });
        set('coat', ...row[0], one.here);
        set('scarf', ...row[1], hat);
        set('light', ...row[2], one.power);
        set('lamp', light.x, light.y, light.z, one.eye ? 2 : 0);
        set('cloth', legs[0], legs[1], trail, seat);
        set('spot', one.walker.x, one.walker.y, one.walker.z, calm ? 0 : one.walker.clock);
      }
      if (n) folk.needsUpdate = true;
      for (const { geometry } of meshes) geometry.instanceCount = n;
    }
  };
}
