import * as T from './vendor/three.module.min.js';

// The colour buffer retains the linear brightness of the lanterns. Use an
// sRGB attachment for machines that cannot render to half-float textures.
export function film(renderer, economy = false) {
  const gl = renderer.getContext();
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const formats = gl.getInternalformatParameter(
    gl.RENDERBUFFER,
    hdr ? gl.RGBA16F : gl.SRGB8_ALPHA8,
    gl.SAMPLES
  );
  const samples = !economy && formats?.includes(4) && !matchMedia('(pointer:coarse)').matches ? 4 : 0;
  const full = new T.WebGLRenderTarget(1, 1, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    colorSpace: hdr ? T.LinearSRGBColorSpace : T.SRGBColorSpace,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples
  });
  const blur = [0, 1].map(() => new T.WebGLRenderTarget(1, 1, { depthBuffer: false }));
  const size = new T.Vector2(),
    camera = new T.Camera();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  function screen(uniforms, fragmentShader) {
    const material = new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader: `
        varying vec2 coord;
        void main(){coord=.5+position.xy*.5;gl_Position=vec4(position.xy,0.,1.);}
      `,
      fragmentShader: 'varying vec2 coord;\n' + fragmentShader
    });
    const pass = new T.Mesh(geometry, material);
    pass.frustumCulled = false;
    return pass;
  }
  const highlights = screen(
    { image: { value: full.texture }, pixel: { value: new T.Vector2() } },
    `
    uniform sampler2D image;uniform vec2 pixel;
    vec3 glow(vec2 uv) {
      vec3 c=texture2D(image,uv).rgb;
      float hot=max(c.r,max(c.g,c.b));
      return min(c,vec3(2.))*smoothstep(.41,1.04,hot);
    }
    void main() {
      vec3 color=glow(coord+pixel)+glow(coord-pixel)+glow(coord+vec2(-pixel.x,pixel.y))+glow(coord+vec2(pixel.x,-pixel.y));
      gl_FragColor=vec4(color*.25,1.);
    }`
  );
  const soften = screen(
    { image: { value: blur[0].texture }, dir: { value: new T.Vector2() } },
    `
    uniform sampler2D image;uniform vec2 dir;
    void main(){
      vec3 color=texture2D(image,coord).rgb*.227;
      color+=(texture2D(image,coord+dir*1.3846).rgb+texture2D(image,coord-dir*1.3846).rgb)*.3162;
      color+=(texture2D(image,coord+dir*3.2308).rgb+texture2D(image,coord-dir*3.2308).rgb)*.0703;
      gl_FragColor=vec4(color,1.);
    }`
  );
  // Sample opposite sides in pairs. A sloping plane has equal and opposite
  // slopes, whereas a ledge or the foot of a pot intercepts part of the sky.
  const final = screen(
    {
      image: { value: full.texture },
      zbuffer: { value: full.depthTexture },
      glare: { value: blur[0].texture },
      pixel: { value: new T.Vector2() },
      clip: { value: new T.Vector2() },
      lens: { value: 1 }
    },
    `
    uniform sampler2D image,zbuffer,glare;
    uniform vec2 pixel,clip;
    uniform float lens;
    float depth(vec2 uv) {
      float d=texture2D(zbuffer,uv).x;
      return clip.x/(1.-d*clip.y);
    }
    float slope(vec2 p,float d,float width){
      float delta=d-depth(p);
      return delta*inversesqrt(delta*delta+width*width)*(1.-smoothstep(.11,.68,abs(delta)));
    }
    float pairShadow(vec2 axis,float d,float width) {
      return max(0.,slope(coord+axis,d,width)+slope(coord-axis,d,width)-.095);
    }
    float shade(float d) {
      if(d>24.)return 1.;
      float r=clamp(.17*lens/d,2.,23.);
      vec2 px=r*pixel;
      float width=r*d/lens;
      float a=pairShadow(px*vec2(.71,.71),d,width)+pairShadow(px*vec2(-.71,.71),d,width);
      float b=pairShadow(px*vec2(.42,.0),d,.42*width)+pairShadow(px*vec2(0.,.42),d,.42*width);
      return 1.-min(.46,(a+b)*.163)*(1.-smoothstep(10.,24.,d));
    }
    void main(){
      float d=depth(coord);
      vec3 color=texture2D(image,coord).rgb;
      vec3 bloom=texture2D(glare,coord).rgb;
      vec2 frame=coord-.5;
      float edge=smoothstep(.04,.44,dot(frame,frame));
      float ao=shade(d);
      color*=ao;
      // Cool, dark edges leave the warm windows and the sky as visual anchors.
      color*=mix(vec3(.87,.916,1.04),vec3(1.),smoothstep(.035,.48,color.r));
      color+=vec3(.0019,.0038,.011)*(1.-smoothstep(0.,.19,color.r));
      color+=bloom*.32;
      color*=1.-edge*.35;
      vec3 shoulder=max(color-.52,vec3(0.));
      color=min(color,vec3(.52))+shoulder/(1.+shoulder*1.65);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
      float grain=fract(52.982*.999*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      gl_FragColor.rgb+=.013*(grain-.5);
    }`
  );
  function draw(scene, eye) {
    renderer.getDrawingBufferSize(size);
    const w = size.x,
      h = size.y;
    if (w !== full.width || h !== full.height) {
      full.setSize(w, h);
      for (const target of blur) target.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
      highlights.material.uniforms.pixel.value.set(1 / w, 1 / h);
      final.material.uniforms.pixel.value.set(1 / w, 1 / h);
    }
    renderer.setRenderTarget(full);
    renderer.render(scene, eye);
    renderer.setRenderTarget(blur[0]);
    renderer.render(highlights, camera);
    const { dir, image } = soften.material.uniforms;
    const spread = Math.max(1.13, h / 550);
    for (let i = 0; i < 2; i++) {
      dir.value.set(i === 0 ? spread / blur[0].width : 0, i === 1 ? spread / blur[0].height : 0);
      image.value = blur[i].texture;
      renderer.setRenderTarget(blur[1 - i]);
      renderer.render(soften, camera);
    }
    final.material.uniforms.clip.value.set(eye.near, 1 - eye.near / eye.far);
    final.material.uniforms.lens.value = h * 0.5 * eye.projectionMatrix.elements[5];
    renderer.setRenderTarget(null);
    renderer.render(final, camera);
  }
  return { draw, depth: full.depthTexture };
}
