import * as T from 'three'
import {sunAxis} from './daylight.js'

// The HUD and the download page never enter the HDR buffer. All light and
// transmittance math is linear, with a single output transform at the end.
const vertexShader=/* glsl */`
varying vec2 frameUV;
void main(){
  frameUV=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
}`
const reconstruction=/* glsl */`
varying vec2 frameUV;
uniform sampler2D zBuffer;
uniform vec2 pixel, clipRange, tanFov;
uniform float rainfall;
uniform vec3 sunlight;
float linearZ(vec2 uv){
  // These single-level targets are sampled in depth-dependent loops.
  float raw=textureLod(zBuffer,uv,0.).r;
  return clipRange.x/(1.-raw*(1.-clipRange.x/clipRange.y));
}
vec3 viewPoint(vec2 uv,float z){
  return vec3((uv*2.-1.)*tanFov,-1.)*z;
}
float interleave(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
`

const gather=reconstruction+/* glsl */`
#include <packing>
uniform mat4 sunMatrix;
uniform sampler2D lightDepth;
uniform float eyeHeight;
uniform vec3 vertical;
#ifdef NEAR_BOUNCE
uniform sampler2D beauty;
layout(location=1) out highp vec4 irradiance;
#endif
const mat2 turn=mat2(-.73736888,-.67549029,.67549029,-.73736888);

// View-space obscurance. Select the shorter derivative across a depth edge
// so sky and stone samples don't skew the normal of a nearby rider.
vec3 delta(vec2 uv,vec3 p,vec2 dx){
  vec3 plus=viewPoint(uv+dx,linearZ(uv+dx))-p;
  vec3 minus=p-viewPoint(uv-dx,linearZ(uv-dx));
  return abs(plus.z)<abs(minus.z)?plus:minus;
}
float occlusion(vec2 uv,vec3 p,float seed,out vec3 bounce){
  bounce=vec3(0.);
  if(-p.z>65.)return 0.;
  vec3 n=cross(delta(uv,p,vec2(pixel.x,0.)),delta(uv,p,vec2(0.,pixel.y)));
  n*=inversesqrt(max(1.e-14,dot(n,n)));
  float radius=clamp(.16-p.z*.025,.18,1.22);
  float extent=clamp(.5*radius/(-p.z*tanFov.y*pixel.y),4.,73.);
  float a=seed*6.2831853;
  vec2 dir=vec2(cos(a),sin(a));
  float sum=0.;
  for(int i=0;i<AO_SAMPLES;i++){
    dir=turn*dir;
    float r=(float(i)+.47+.43*seed)/float(AO_SAMPLES);
    vec2 location=uv+floor(dir*(1.3+extent*r*r)+.5)*pixel;
    vec3 diff=viewPoint(location,linearZ(location))-p;
    float dist2=dot(diff,diff);
    float angle=dot(diff,n)*inversesqrt(max(dist2,1.e-9));
    float contact=clamp(1.-dist2/(radius*radius),0.,1.);
    float coverage=max(0.,angle-.075)*contact*contact;
    sum+=coverage;
    #ifdef NEAR_BOUNCE
      // Surfaces obscuring the hemisphere also radiate light back into
      // the receiver. Reject offscreen taps and limit specular outliers.
      float edge=max(abs(location.x-.5),abs(location.y-.5));
      vec3 sampleLight=max(vec3(0.),textureLod(beauty,location,0.).rgb);
      sampleLight/=1.+max(sampleLight.r,max(sampleLight.g,sampleLight.b))*.45;
      bounce+=sampleLight*coverage*(1.-smoothstep(.451,.494,edge));
    #endif
  }
  bounce*=(1.-smoothstep(13.,32.,-p.z))*(2.6/float(AO_SAMPLES));
  return min(.73,sum*2.3/float(AO_SAMPLES))*(1.-smoothstep(36.,65.,-p.z));
}

// Single scattering in the light volume, with the same blocker depth as
// the far sun shadow. Dust hugs the ground and fades above the tree line.
float lightPath(vec3 p,float seed){
  float dist=min(61.,length(p));
  if(dist<1.||rainfall>.998)return 0.;
  vec3 ray=normalize(p);
  vec3 start=sunMatrix[3].xyz;
  vec3 stepRay=mat3(sunMatrix)*ray;
  float intensity=0.;
  float part=dist/float(RAY_SAMPLES);
  float slope=dot(ray,vertical);
  for(int i=0;i<RAY_SAMPLES;i++){
    float t=(float(i)+seed)*part;
    vec3 pLight=start+t*stepRay;
    float shadow=unpackRGBAToDepth(textureLod(lightDepth,pLight.xy,0.));
    float window=1.-smoothstep(.415,.49,max(abs(pLight.x-.5),abs(pLight.y-.5)));
    float mist=exp(-.083*max(0.,eyeHeight+t*slope-2.7));
    intensity+=mix(.61,step(pLight.z-.00018,shadow),window)*mist;
  }
  return intensity*part/61.;
}
void main(){
  // Snap the half-resolution centre to an actual depth sample.
  vec2 uv=(floor(frameUV/pixel)+.5)*pixel;
  float z=linearZ(uv);
  vec3 p=viewPoint(uv,z);
  float seed=interleave(gl_FragCoord.xy);
  vec3 bounce;
  float ao=occlusion(uv,p,seed,bounce);
  gl_FragColor=vec4(ao,lightPath(p,seed),z,1.);
  #ifdef NEAR_BOUNCE
    irradiance=vec4(bounce,1.);
  #endif
}`

const blur=/* glsl */`
varying vec2 frameUV;
uniform sampler2D source;
uniform vec2 size;
uniform float prefilter;
vec3 sampleLight(vec2 p){
  vec3 c=clamp(texture2D(source,p).rgb,0.,24.);
  if(prefilter>0.){
    float peak=max(c.r,max(c.g,c.b));
    float shoulder=clamp(peak-.38,0.,.83);
    float gain=max(shoulder*shoulder*.61,peak-.8)/max(.0001,peak);
    c*=gain;
  }
  return c;
}
void main(){
  vec2 d=size;
  vec3 c=sampleLight(frameUV)*.25;
  c+=(sampleLight(frameUV+vec2(d.x,d.y))+sampleLight(frameUV+vec2(-d.x,d.y))+
      sampleLight(frameUV+vec2(d.x,-d.y))+sampleLight(frameUV-d))*.125;
  c+=(sampleLight(frameUV+vec2(d.x*2.,0.))+sampleLight(frameUV-vec2(d.x*2.,0.))+
      sampleLight(frameUV+vec2(0.,d.y*2.))+sampleLight(frameUV-vec2(0.,d.y*2.)))*.0625;
  gl_FragColor=vec4(c,1.);
}`

const composite=reconstruction+/* glsl */`
uniform sampler2D beauty,shading,glow1,glow2,glow3,glow4;
#ifdef NEAR_BOUNCE
uniform sampler2D reflected;
#endif
uniform vec2 halfPixel;
uniform float focus,portrait,photo,morning;
const vec3 luma=vec3(.2126,.7152,.0722);
vec2 horizon(vec2 uv,float z,out vec3 bounce){
  bounce=vec3(0.);
  vec2 sum=vec2(0.);
  float mass=.00001;
  vec2 at=uv/halfPixel-.5;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 d=vec2(float(i),float(j));
    vec2 outPixel=floor(at+.5)+d;
    vec3 s=texture2D(shading,(outPixel+.5)*halfPixel).xyz;
    float dz=(s.z-z)/(.037+.027*z);
    vec2 q=outPixel-at;
    float w=1./((1.+dz*dz)*(1.+.66*dot(q,q)));
    sum+=s.xy*w;
    #ifdef NEAR_BOUNCE
      bounce+=texture2D(reflected,(outPixel+.5)*halfPixel).rgb*w;
    #endif
    mass+=w;
  }
  bounce/=mass;
  return sum/mass;
}
vec3 lensBlur(vec2 uv,vec3 c,float z){
  // A narrow circle of confusion on long shots. In a conversation focus
  // is computed from the speaker and the nearby paper stays readable.
  float coc=abs(1.-focus/max(.001,z));
  float radius=min(1.,max(0.,coc-.21)*1.32)*mix(.93,5.4,portrait);
  radius*=clamp(1./(1080.*pixel.y),.65,1.68)*(1.-photo*.85);
  if(radius<.24)return c;
  vec3 total=c;
  float weight=1.;
  vec2 dir=vec2(.825,.565);
  int count=portrait>.29?16:6;
  for(int i=0;i<16;i++){
    if(i>=count)break;
    dir=mat2(-.737369,-.67549,.67549,-.737369)*dir;
    vec2 p=uv+pixel*dir*radius*sqrt((float(i)+.5)/float(count));
    float depth=linearZ(p);
    float w=smoothstep(z*.82,z*.963,depth);
    vec3 col=textureLod(beauty,p,0.).rgb;
    w*=1.+portrait*min(1.,dot(col,luma)*.36);
    total+=col*w;
    weight+=w;
  }
  return total/weight;
}
void main(){
  vec2 uv=frameUV;
  float z=linearZ(uv);
  vec3 p=viewPoint(uv,z);
  vec3 ray=normalize(p);
  vec3 bounce;
  vec2 light=horizon(uv,z,bounce);
  vec3 c=max(vec3(0.),texture2D(beauty,uv).rgb);
  vec3 local=(texture2D(beauty,uv+pixel*vec2(.86,0.)).rgb+
              texture2D(beauty,uv-pixel*vec2(.86,0.)).rgb+
              texture2D(beauty,uv+pixel*vec2(0.,.86)).rgb+
              texture2D(beauty,uv-pixel*vec2(0.,.86)).rgb)*.25;
  vec3 detail=clamp(c-local,-.23*c,.23*c);
  c=lensBlur(uv,c,z)+.32*detail*(1.-smoothstep(5.,15.,z));
  c*=1.-light.r*vec3(.93,.889,.822);
  #ifdef NEAR_BOUNCE
    // The direct pass lacks a separate albedo buffer. A bounded reflectance
    // estimate keeps the bounced light dim on dark leather and black hair.
    vec3 tint=sqrt(max(vec3(.001),c));
    vec3 reflectedLight=bounce*(.024+.49*tint/(tint+.42));
    c+=min(reflectedLight,.39*c+.003);
  #endif
  float direct=max(0.,dot(ray,sunlight));
  float scatter=.007+.036*pow(direct,3.)+.21*pow(direct,16.);
  vec3 dust=mix(vec3(1.,.59,.275),vec3(1.,.85,.56),morning);
  c+=dust*light.g*scatter*(1.-rainfall);
  vec3 diffusion=texture2D(glow1,uv).rgb*.38+texture2D(glow2,uv).rgb*.27+
                 texture2D(glow3,uv).rgb*.23+texture2D(glow4,uv).rgb*.23;
  c+=diffusion*vec3(.23,.197,.161);
  // The shoulder is controlled by ACES; preserve colour in dark shadows.
  float Y=dot(c,luma);
  float softness=1.-smoothstep(.00,.215,Y);
  vec3 balance=mix(vec3(1.029,1.001,.974),vec3(.947,1.,1.055),rainfall);
  c*=balance*mix(vec3(1.),vec3(.936,1.018,1.066),softness);
  c=mix(vec3(Y),c,.93-.09*rainfall);
  vec2 off=uv-.5;
  c*=1.025-.27*dot(off,off);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  // Soft print toe prevents blue shadow detail from clipping to zero.
  gl_FragColor.rgb+=vec3(.0031,.0043,.0054)*(1.-smoothstep(.00,.14,Y));
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(interleave(gl_FragCoord.xy)-.5)*.004;
}`

function target(divisor,depth=false,nearest=false,count=1){
  const filter=nearest?T.NearestFilter:T.LinearFilter
  const rt=new T.WebGLRenderTarget(1,1,{
    count,
    minFilter:filter,magFilter:filter,type:T.HalfFloatType,
    depthBuffer:depth,stencilBuffer:false,generateMipmaps:false
  })
  if(depth){
    rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
    rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.NearestFilter
  }
  rt.divisor=divisor
  return rt
}
export function cinema(renderer,camera,light){
  const frame=target(1,true),compact=target(3,false,true),detailed=target(2,false,true,2)
  let fields=detailed
  const levels=[2,4,8,16,32].map(n=>target(n))
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const uniforms={
    beauty:{value:frame.texture},zBuffer:{value:frame.depthTexture},shading:{value:fields.texture},reflected:{value:detailed.textures[1]},
    lightDepth:{value:null},sunMatrix:{value:new T.Matrix4()},
    clipRange:{value:new T.Vector2(camera.near,camera.far)},
    pixel:{value:new T.Vector2()},halfPixel:{value:new T.Vector2()},
    tanFov:{value:new T.Vector2()},sunlight:{value:new T.Vector3()},rainfall:{value:0},
    focus:{value:4.5},portrait:{value:0},photo:{value:0},morning:{value:0},
    eyeHeight:{value:0},vertical:{value:new T.Vector3()}
  }
  for(let i=1;i<5;i++)uniforms['glow'+i]={value:levels[i].texture}
  const shader=(fragmentShader,uniforms,defines={})=>new T.ShaderMaterial({
    vertexShader,fragmentShader,depthWrite:false,depthTest:false,uniforms,defines
  })
  const volume=[null,shader(gather,uniforms,{AO_SAMPLES:9,RAY_SAMPLES:9}),shader(gather,uniforms,{AO_SAMPLES:16,RAY_SAMPLES:18,NEAR_BOUNCE:1})]
  const output=[null,shader(composite,uniforms),shader(composite,uniforms,{NEAR_BOUNCE:1})]
  const reduction=levels.map((rt,i)=>{
    const src=i?levels[i-1]:frame
    return shader(blur,{source:{value:src.texture},size:{value:new T.Vector2()},prefilter:{value:i?0:1}})
  })
  const quad=new T.Mesh(geometry,output[1]), screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  quad.frustumCulled=false
  const dims=new T.Vector2()
  let quality=0
  const stats={draws:0,triangles:0,pipeline:''}
  function resize(q){
    quality=light.hdr?q:0
    light.setQuality(quality)
    renderer.getDrawingBufferSize(dims)
    const aa=quality===2?4:2
    const samples=Math.min(aa,renderer.capabilities.maxSamples)
    if(frame.samples!==samples){
      frame.dispose()
      frame.samples=samples
    }
    const next=quality===2?detailed:compact
    if(fields!==next){fields.dispose();fields=next}
    uniforms.shading.value=fields.texture
    for(const rt of [frame,fields,...levels]){
      rt.setSize(Math.ceil(dims.x/rt.divisor),Math.ceil(dims.y/rt.divisor))
      if(!quality)rt.dispose()
    }
    uniforms.pixel.value.set(1/frame.width,1/frame.height)
    uniforms.halfPixel.value.set(1/fields.width,1/fields.height)
    reduction.forEach((pass,i)=>{
      const src=i?levels[i-1]:frame
      pass.uniforms.size.value.set(1.18/src.width,1.18/src.height)
    })
    stats.pipeline=quality?'HDR16F / '+samples+'x MSAA / AO '+volume[quality].defines.AO_SAMPLES+
      ' / shafts '+volume[quality].defines.RAY_SAMPLES+(quality===2?' / screen bounce':'')+' / ACES':'Direct / ACES'
    stats.shadows=[light.near.mapSize.x,light.far.mapSize.x]
    stats.size=dims.toArray()
  }
  function pass(mat,rt){
    quad.material=mat
    renderer.setRenderTarget(rt)
    renderer.render(quad,screen)
  }
  function render(scene,s,focus,portrait,photo){
    renderer.setRenderTarget(quality?frame:null)
    renderer.render(scene,camera)
    stats.draws=renderer.info.render.calls
    stats.triangles=renderer.info.render.triangles
    if(!quality)return
    uniforms.tanFov.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
    uniforms.sunlight.value.copy(sunAxis).transformDirection(camera.matrixWorldInverse)
    uniforms.sunMatrix.value.multiplyMatrices(light.far.matrix,camera.matrixWorld)
    uniforms.vertical.value.set(0,1,0).transformDirection(camera.matrixWorldInverse)
    uniforms.lightDepth.value=light.far.map.texture
    uniforms.eyeHeight.value=camera.position.y
    uniforms.rainfall.value=s.wet
    uniforms.morning.value=+!!s.ending
    uniforms.focus.value=focus
    uniforms.portrait.value=portrait
    uniforms.photo.value=+!!photo
    pass(volume[quality],fields)
    for(let i=0;i<levels.length;i++)pass(reduction[i],levels[i])
    pass(output[quality],null)
  }
  function prepare(scene){
    // Match the target used during play. Three builds a different program
    // for the linear HDR pass than for direct output to the default buffer.
    renderer.setRenderTarget(quality?frame:null)
    try{renderer.compile(scene,camera)}finally{renderer.setRenderTarget(null)}
  }
  return {render,resize,prepare,stats}
}
