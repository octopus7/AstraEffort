import * as T from 'three'
import { vertex,fragment,common } from './surface.js'
import { lettering } from './lettering.js'
import { station } from './station.js'
import { random } from './geometry.js'

const passVertex=`
varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`
const skyShader=common+`
varying vec2 v;
uniform vec2 focal;
uniform mat4 eye;
uniform vec3 sun;
void main(){
  vec3 d=normalize(mat3(eye)*vec3((v*2.-1.)*focal,-1.));
  float a=max(d.y,.005),g=max(0.,dot(sun,d));
  vec3 col=mix(vec3(1.,.848,.706),vec3(.547,.643,.758),1.-exp(-a*2.7));
  vec2 t=d.xz/(a+.043)*1.7;
  float f=.56*noise2(t)+.26*noise2(t*2.03)+.12*noise2(t*4.2)+.06*noise2(t*9.);
  float clouds=smoothstep(.27,.73,f)*smoothstep(.03,.25,a);
  col=mix(col,vec3(.957,.821,.726)+.055*f,.56*clouds);
  col+=vec3(.139,.076,.006)*pow(g,6.);
  col+=vec3(.066,.093,.072)*pow(g,240.);
  col-=vec3(.0,.05,.16)*pow(g,12.);
  col=mix(col,vec3(1.,.999,.935),1.-smoothstep(.012,.015,length(d-sun)));
  gl_FragColor=vec4(col,1.);
}`
const composite=common+`
uniform sampler2D colorTex,depthTex;
uniform vec2 size,focal;
uniform float nearD,farD;
varying vec2 v;
vec3 positionAt(vec2 q) {
  float dz=textureLod(depthTex,q,0.).r;
  float z=nearD*farD/(farD-dz*(farD-nearD));
  return vec3((q*2.-1.)*focal*z,-z);
}
float visibility(vec3 p){
  if(p.z< -55.)return 1.;
  vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
  vec3 a=positionAt(v+dx)-p,b=p-positionAt(v-dx);
  vec3 c=positionAt(v+dy)-p,d=p-positionAt(v-dy);
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
  float ang=hash(floor(gl_FragCoord.xy))*6.283;
  vec2 r=vec2(cos(ang),sin(ang));
  float occlusion=0.;
  float radius=clamp(.96*size.y/(-p.z*2.*focal.y),4.,190.);
  const int samples=18;
  for(int i=0;i<samples;i++){
    float scale=(float(i)+.5)/float(samples);
    vec2 q=(floor(gl_FragCoord.xy+r*(1.6+radius*scale*scale))+.5)/size;
    vec3 diff=positionAt(q)-p;
    float len=length(diff)+.001;
    occlusion+=max(0.,dot(n,diff)/len-.085)*max(0.,1.-len*.956);
    r=mat2(-.7374,.6755,-.6755,-.7374)*r;
  }
  return clamp(1.-1.83*occlusion/float(samples),.43,1.);
}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
  vec2 px=1./size;
  vec3 p=positionAt(v),base=texture2D(colorTex,v).rgb;
  vec3 tl=texture2D(colorTex,v+px*vec2(-.72,.72)).rgb;
  vec3 tr=texture2D(colorTex,v+px*.72).rgb;
  vec3 bl=texture2D(colorTex,v-px*.72).rgb;
  vec3 br=texture2D(colorTex,v+px*vec2(.72,-.72)).rgb;
  vec2 dir=vec2(luma(bl+br-tl-tr),luma(tl+bl-tr-br));
  dir=clamp(dir/(.064+min(abs(dir.x),abs(dir.y))),-3.,3.)*px;
  vec3 aa=(texture2D(colorTex,v-dir*.25).rgb+texture2D(colorTex,v+dir*.25).rgb)*.5;
  base=mix(base,aa,.68);
  float vis=visibility(p);
  vec3 col=base*mix(vec3(.0),vec3(1.),vis);
  vec3 glow=vec3(0.);
  for(int i=0;i<8;i++){
    vec2 t=vec2(cos(float(i)*2.4),sin(float(i)*2.4))*float(i+1);
    vec3 g=textureLod(colorTex,v+t*px*1.45,0.).rgb;
    glow+=g*smoothstep(.79,1.,luma(g));
  }
  col+=glow*.011;
  col=mix(vec3(luma(col)),col,1.065);
  col=(col-.47)*1.047+.476;
  col*=1.-.16*dot(v-.5,v-.5);
  col+=(hash(gl_FragCoord.xy+.61)-.5)*.012;
  gl_FragColor=vec4(col,1.);
}`

function uniforms(values) {
  return Object.fromEntries(Object.entries(values).map(([name,value])=>[name,{value}]))
}

async function atlas(files) {
  const source=await Promise.all(files.map(src=>{
    const img=new Image()
    img.src=src
    return img.decode().then(()=>img)
  }))
  // Sample inset UV rectangles to keep the borders of adjacent materials out of mip levels.
  const maps={}
  for (const [i,key] of ['asphalt','concrete','stone','paint','shop','drink'].entries()) {
    const image=source[i<4?0:i-3]
    let input=image
    if(i<4) {
      const w=image.width>>1,h=image.height>>1
      input=await createImageBitmap(image,i%2*w+3,(i>>1)*h+3,w-6,h-6)
    }
    const t=maps[key]=new T.Texture(input)
    t.flipY=false
    if(i<4)t.wrapS=t.wrapT=T.MirroredRepeatWrapping
    t.anisotropy=i<4?4:8
    t.needsUpdate=true
  }
  return maps
}
function dust(scene) {
  const rng=random(123)
  const g=new T.BufferGeometry(),a=[]
  for(let i=0;i<1700;i++)a.push((rng()-.5)*12,rng()*3.81,41-rng()*86)
  g.setAttribute('position',new T.Float32BufferAttribute(a,3))
  const shader=new T.ShaderMaterial({
    uniforms:uniforms({time:0}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
    uniform float time;
    varying float alpha;
    void main(){
      vec3 p=position;
      float seed=p.x+p.z;
      p.x+=sin(seed+time*.3)*.2;
      p.y+=sin(p.x*3.+time*.6)*.16;
      p.z+=cos(seed+time*.35)*.24;
      vec4 v=viewMatrix*vec4(p,1.);
      alpha=(.13+.09*sin(time*1.1+seed))*smoothstep(.4,1.7,-v.z)*(1.-smoothstep(3.,14.,-v.z));
      gl_PointSize=clamp(9./max(.01,-v.z),1.,3.);
      gl_Position=projectionMatrix*v;
    }`,
    fragmentShader:`varying float alpha;
    void main(){gl_FragColor=vec4(1.,.787,.485,alpha*(1.-smoothstep(.09,.5,length(gl_PointCoord-.5))));}`
  })
  const motes=new T.Points(g,shader)
  scene.add(motes)
  return shader.uniforms.time
}

export async function createRenderer(canvas,assets){
  const renderer=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance'})
  const mobile=matchMedia('(pointer: coarse)').matches
  const camera=new T.PerspectiveCamera(66,1,.045,235)
  camera.rotation.order='YXZ'
  const scene=new T.Scene()
  const sun=new T.Vector3(.96,.246,-1.075).normalize()
  const light=new T.OrthographicCamera(-55,55,15,-15,.1,185)
  light.position.copy(sun).multiplyScalar(89)
  light.lookAt(0,0,0)
  light.updateMatrixWorld()
  const sunCamera=new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
  const w=Math.min(mobile?2048:4096,renderer.capabilities.maxTextureSize)
  const shadow=new T.WebGLRenderTarget(w,w/2,{depthTexture:new T.DepthTexture(w,w/2)})
  const maps=await atlas(assets)
  const {texture,rects}=lettering()
  const geometry=station(rects)
  const world=new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,
    uniforms:uniforms({...maps,signs:texture,shadow:shadow.depthTexture,pixel:1/w,sun,sunCamera})
  })
  scene.add(new T.Mesh(geometry.platform,world))
  const flat=new T.MeshBasicMaterial({side:T.DoubleSide})
  function shadowPass(){
    scene.overrideMaterial=flat
    renderer.setRenderTarget(shadow)
    renderer.render(scene,light)
    renderer.setRenderTarget(null)
    scene.overrideMaterial=null
  }
  shadowPass()
  scene.add(new T.Mesh(geometry.city,world))
  const focal=new T.Vector2(),size=new T.Vector2()
  const rect=new T.PlaneGeometry(2,2)
  const sky=new T.Mesh(rect,new T.ShaderMaterial({
    uniforms:uniforms({focal,eye:camera.matrixWorld,sun}),
    vertexShader:passVertex,fragmentShader:skyShader,depthWrite:false
  }))
  sky.frustumCulled=false
  sky.renderOrder=-1
  scene.add(sky)
  const clock=dust(scene)
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
  const post=new T.Mesh(rect,new T.ShaderMaterial({
    vertexShader:passVertex,fragmentShader:composite,depthTest:false,depthWrite:false,
    uniforms:uniforms({focal,size,colorTex:target.texture,depthTex:target.depthTexture,nearD:camera.near,farD:camera.far})
  }))
  post.frustumCulled=false
  canvas.addEventListener('webglcontextrestored',()=>location.reload())
  let scale=1
  function resize(){
    const width=Math.max(2,canvas.clientWidth),height=Math.max(2,canvas.clientHeight)
    const ratio=Math.min(Math.max(mobile?1:1.35,devicePixelRatio),Math.sqrt((mobile?1210000:3560000)/(width*height)))*scale
    const w=Math.round(width*ratio),h=Math.round(height*ratio)
    camera.aspect=width/height
    size.set(w,h)
    renderer.setSize(w,h,false)
    target.setSize(w,h)
  }
  resize()
  window.addEventListener('resize',resize)
  function draw(view,time) {
    const {x,y,z,yaw,pitch,zoom}=view
    camera.position.set(x,y,z)
    camera.rotation.set(pitch,-yaw,0)
    camera.fov=Math.max(46,Math.min(101,2*Math.atan(1.33/camera.aspect)*180/Math.PI))
    camera.zoom=zoom
    camera.updateProjectionMatrix()
    const h=Math.tan(camera.fov*Math.PI/360)/zoom
    focal.set(h*camera.aspect,h)
    clock.value=time
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(post,camera)
  }
  return {draw,camera,resize,quality(factor){scale=factor;resize()}}
}
