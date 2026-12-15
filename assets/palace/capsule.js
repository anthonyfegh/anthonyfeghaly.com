import * as T from './vendor/three.module.min.js';
import { seeded } from './geometry.js';

// The selected capsule is still the one on the steel tray. Behind it the
// interview light falls away, then two different little worlds spill out.
export function capsuleLight(scene, camera, renderer) {
  const film = new T.Group();
  scene.add(film);
  const dark = new T.Mesh(
    new T.PlaneGeometry(30, 12),
    new T.MeshBasicMaterial({
      color: 0x020407,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      fog: false,
      toneMapped: false
    })
  );
  dark.position.z = -1.78;
  dark.renderOrder = 1;
  film.add(dark);
  const uniforms = {
    opening: { value: 0 },
    evening: { value: 0 },
    grainSize: { value: 1 },
    aspect: { value: 1 }
  };
  const bloom = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying vec2 uv0;
      void main(){
        gl_Position=vec4(position.xy,0.,1.);
        uv0=position.xy;
      }`,
      fragmentShader: `
      varying vec2 uv0;
      uniform float opening, evening, aspect;
      void main(){
        float t=opening;
        vec2 p=uv0*vec2(aspect,1.)/min(1.,aspect);
        float r=length(p);
        vec3 hue=mix(vec3(.12,.53,1.),vec3(1.,.317,.043),evening);
        float reveal=smoothstep(.0,.15,t);
        float ignition=reveal*(1.-smoothstep(.144,.38,t));
        float afterglow=reveal*(1.-smoothstep(.38,1.,t));
        float wave=smoothstep(.12,1.,t);
        float aura=afterglow*(.21*exp(-r*3.)+.32*exp(-r*9.));
        float core=(.86*ignition+.135*afterglow)*exp(-r*r*124.);
        float glint=ignition*exp(-abs(p.y)*155.-abs(p.x)*2.5);
        float ring=exp(-abs(r-(.06+.88*wave))*95.)*.17*afterglow;
        float beams=pow(max(0.,cos(8.*atan(p.y,p.x)-5.*t+4.*r)),8.);
        float rays=beams*evening*afterglow*.21*exp(-r*4.5);
        vec3 col=hue*1.35*(aura+rays+glint+ring)+mix(hue,vec3(1.),.56)*(core+.6*glint);
        gl_FragColor=vec4(col,1.);
      }`
    })
  );
  bloom.frustumCulled = false;
  bloom.renderOrder = 4;
  film.add(bloom);
  const random = seeded(2817);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(Float32Array.from({ length: 3 * 1340 }, random), 3));
  const dots = window.createAnthonyMark.dots();
  const coordinates = [];
  for (let i = 0; i < geo.getAttribute('position').count; i++) coordinates.push(...dots[i % dots.length]);
  geo.setAttribute('pixel', new T.Float32BufferAttribute(coordinates, 2));
  const flecks = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      attribute vec2 pixel;
      uniform float opening, evening, grainSize, aspect;
      varying vec3 tint;
      varying float focus;
      void main(){
        float t=clamp((opening-.035-position.y*.12)/.865,0.,1.);
        float angle=position.x*6.2831853;
        float spread=.07+position.z*.86;
        float speed=1.-pow(1.-t,3.);
        // Warm embers ride eight curling streams. Cool fragments snap into a
        // seven by two printer's grid just before the letters reappear.
        float arc=floor(position.x*8.)*.785398+position.y*.25+2.55*speed-1.6*spread;
        vec2 orbit=vec2(cos(arc),sin(arc))*spread;
        vec2 grid=pixel*.031;
        vec2 dust=vec2(cos(angle),sin(angle))*spread;
        vec2 destination=mix(grid,orbit,evening);
        float loose=step(.83,position.z);
        vec2 p=mix(dust,destination,(1.-loose)*smoothstep(.0,.37,t));
        float align=(1.-evening)*(1.-loose)*smoothstep(.15,.43,t);
        p*=speed*.52;
        float z=-1.+.25*position.y*speed+1.03*pow(t,3.);
        p*=min(1.,aspect);
        p=mix(p,grid*min(1.,aspect)*.51,align);
        z=mix(z,-.83+.9*smoothstep(.697,1.,t),align);
        gl_Position=projectionMatrix*vec4(p,z,1.);
        focus=smoothstep(.02,.24,-z)*(1.-smoothstep(.11,.89,t)*.49);
        float radius=(3.35+9.*pow(position.z,7.)+3.*position.x)*grainSize;
        gl_PointSize=clamp(mix(radius,12.*grainSize,align)*speed/max(.1,-z),1.,76.);
        vec3 ice=mix(vec3(.065,.24,1.),vec3(.39,.92,1.),position.y);
        vec3 fire=mix(vec3(1.,.123,.013),vec3(1.,.89,.43),position.y);
        tint=mix(ice,fire,evening)*(1.52-.934*align)*smoothstep(0.,.09,t)*(1.-smoothstep(.7,1.,t));
      }`,
      fragmentShader: `
      uniform float evening;
      varying vec3 tint;
      varying float focus;
      void main(){
        vec2 q=abs(2.*gl_PointCoord-1.);
        float d=mix(max(q.x,q.y),length(q),evening);
        float alpha=mix(.55*exp(-3.3*d*d),1.-smoothstep(.21,.56,d),focus) + .18*(1.-smoothstep(.4,1.,d));
        gl_FragColor=vec4(tint,alpha*focus);
      }`
    })
  );
  flecks.frustumCulled = false;
  flecks.renderOrder = 3;
  film.add(flecks);
  film.visible = false;
  return (lift, opening, red) => {
    film.visible = true;
    film.position.copy(camera.position);
    film.quaternion.copy(camera.quaternion);
    dark.material.opacity = T.MathUtils.smoothstep(lift, 0.37, 1);
    uniforms.evening.value = red ? 1 : 0;
    uniforms.opening.value = opening;
    uniforms.aspect.value = camera.aspect;
    uniforms.grainSize.value =
      Math.min(1.7, renderer.domElement.height / 760) * Math.min(1, camera.aspect + 0.2);
  };
}
