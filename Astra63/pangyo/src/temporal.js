import * as T from 'three'

// Jitter is in drawing-buffer pixels. The DOM HUD and input projection never move.
const pattern=[[-.4375,-.0625],[.0625,.4375],[.3125,-.3125],[-.1875,.1875],
 [-.0625,-.4375],[.4375,.0625],[.1875,.3125],[-.3125,-.1875]]

const fragment=`
 varying vec2 uvScreen;
 uniform sampler2D source,previous,zBuffer;
 uniform vec2 invSize,clip,jitter;
 uniform mat4 historyFromClip;
 uniform bool historyReady;
 vec3 yc(vec3 v){return vec3(dot(v,vec3(.25,.5,.25)),(v.r-v.b)*.5,dot(v,vec3(-.25,.5,-.25)));}
 vec3 rgb(vec3 c){return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);}
 void main(){
  vec2 uv=uvScreen;
  vec3 center=texture2D(source,uv).rgb;
  float raw=texture2D(zBuffer,uv).x;
  float depth=clip.x*clip.y/max(clip.x,clip.y+raw*(clip.x-clip.y));
  gl_FragColor=vec4(center,depth);
  if(!historyReady)return;
  vec4 old=historyFromClip*vec4((uv-jitter)*2.-1.,raw*2.-1.,1.);
  vec2 prev=old.xy/max(old.w,1.e-5)*.5+.5+jitter;
  // The wrist is attached to the camera. Use its own reference frame for it.
  if(depth<.42){prev=uv;old.w=1.;}
  if(old.w<=0.||any(lessThan(prev,vec2(0.)))||any(greaterThan(prev,vec2(1.))))return;
  vec4 sampleHistory=textureLod(previous,prev,0.);
  float mismatch=abs(sampleHistory.a-depth*old.w)/max(.08,depth*old.w);
  if(mismatch>.18)return;
  // Clip the history to current neighbourhood variance in a luma/chroma basis.
  // This rejects newly exposed backgrounds, rain glints and pulsing emitters.
  vec3 mid=yc(center),lo=mid,hi=mid,mean=vec3(0.),moment=vec3(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   vec3 c=yc(textureLod(source,uv+vec2(float(x),float(y))*invSize,0.).rgb);
   lo=min(lo,c);hi=max(hi,c);
   mean+=c;moment+=c*c;
  }
  mean/=9.;
  vec3 sigma=sqrt(max(moment/9.-mean*mean,0.));
  lo=max(lo,mean-sigma*1.46);hi=min(hi,mean+sigma*1.46);
  vec3 halfBox=.5*(hi-lo)+.00085;
  vec3 origin=.5*(hi+lo);
  vec3 offset=yc(sampleHistory.rgb)-origin;
  vec3 rel=abs(offset/halfBox);
  vec3 history=origin+offset/max(1.,max(rel.x,max(rel.y,rel.z)));
  float speed=length((prev-uv)/invSize);
  float trust=(1.-smoothstep(.015,.18,mismatch))*(1.-.65*smoothstep(3.,52.,speed));
  float delta=abs(history.x-mid.x)/max(.032,max(history.x,mid.x));
  trust*=1.-.58*smoothstep(.32,.82,delta);
  float weight=trust*(depth<.42?.66:.845);
  gl_FragColor=vec4(max(vec3(0.),mix(center,rgb(history),weight)),depth);
 }
`

export function temporal(camera,world,shared,pass){
 const history=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.HalfFloatType}))
 const oldVP=new T.Matrix4(),viewProjection=new T.Matrix4()
 const uvShift=new T.Vector2(),historyFromClip=new T.Matrix4()
 const shader=pass(fragment,{...shared,source:{value:world.texture},previous:{value:null},
  historyReady:{value:false},jitter:{value:uvShift},historyFromClip:{value:historyFromClip}})
 let enabled=false,frame=0
 const invalidate=()=>{frame=0}
 function resize(w,h,active){
  enabled=active
  for(const t of history)t.setSize(active?w:1,active?h:1)
  invalidate()
 }
 function render(renderer,scene,draw){
  renderer.setRenderTarget(world)
  if(!enabled){renderer.render(scene,camera);return world}
  const proj=camera.projectionMatrix,inv=camera.projectionMatrixInverse
  viewProjection.multiplyMatrices(proj,camera.matrixWorldInverse)
  historyFromClip.multiplyMatrices(oldVP,camera.matrixWorld).multiply(inv)
  const jitter=pattern[frame%pattern.length]
  uvShift.set(jitter[0]/world.width,jitter[1]/world.height)
  const cx=proj.elements[8],cy=proj.elements[9]
  proj.elements[8]=cx-2*uvShift.x;proj.elements[9]=cy-2*uvShift.y
  inv.copy(proj).invert()
  renderer.render(scene,camera)
  proj.elements[8]=cx;proj.elements[9]=cy
  inv.copy(proj).invert()
  oldVP.copy(viewProjection)
  shader.uniforms.historyReady.value=frame!==0
  shader.uniforms.previous.value=history[1-frame%2].texture
  const out=history[frame%2]
  draw(shader,out);frame++
  return out
 }
 function lose(){
  invalidate()
  for(const t of history)t.dispose()
 }
 return {resize,render,invalidate,lose}
}
