import {sin,cos,clamp} from './game.js'
const faces=[
  [[1,0,0],[1,3,7,5]], [[-1,0,0],[4,6,2,0]],
  [[0,1,0],[2,6,7,3]], [[0,-1,0],[4,0,1,5]],
  [[0,0,1],[5,7,6,4]], [[0,0,-1],[0,2,3,1]]
]
export const tint=(hex,a)=> (Math.min(255,(hex>>16)*a)<<16)|(Math.min(255,((hex>>8)&255)*a)<<8)|Math.min(255,(hex&255)*a)
const pack=(color,style)=>(color>>16)| (color&65280) | ((color&255)<<16) | (style<<24)
const packedNormal=(x,y,z)=>(Math.round(x*127)&255)|((Math.round(y*127)&255)<<8)|((Math.round(z*127)&255)<<16)
const normals=faces.map(f=>packedNormal(...f[0]))
const buf=new Float64Array(24)
// Quads have a shared index buffer and 20-byte vertices. The alpha byte
// picks the surface shader. 1 light, 2 cloud, 3 pool, 4 falls, 5 contact, 6 rock, 7 wheat.
export class Mesh {
  constructor(size=1024) {
    this.count=0;this.data=new Float32Array(size*20);this.bytes=new Uint32Array(this.data.buffer)
    this.frame(0,0,0,0)
  }
  frame(x=0,y=0,z=0,yaw=0,k=1){
    this.s=sin(yaw);this.c=cos(yaw);this.k=k;this.x=x;this.y=y;this.z=z
  }
  // A camera-facing patch of light. The normal attribute holds the local
  // screen coordinates of its corners for the additive pass at dusk.
  glow(x,y,z,r,col){
    this.reserve()
    const ink=pack(col,8)
    for(const i of [0,1,3,2]){
      const u=i&1?1:-1,v=i&2?1:-1
      this.vertex(x+r*u,y+r*v,z,ink,packedNormal(u,v,0))
    }
  }
  reserve(){
    if(this.count+120<this.data.length)return
    const f=new Float32Array(this.data.length*2)
    f.set(this.data);this.data=f;this.bytes=new Uint32Array(f.buffer)
  }
  vertex(x,y,z,color,n){
    let i=this.count
    this.data[i]=x;this.data[i+1]=y;this.data[i+2]=z;this.bytes[i+3]=color;this.bytes[i+4]=n
    this.count=i+5
  }
  box(x,y,z,w,h,d,color,yaw=0,roll=0,pitch=0,style=0,mask=63){
    this.reserve()
    const X=this.x+(x*this.c-z*this.s)*this.k, Y=this.y+y*this.k, Z=this.z+(z*this.c+x*this.s)*this.k
    const half=this.k*.5
    w*=half;h*=half;d*=half
    let c=this.c,s=this.s
    if(yaw){c=this.c*cos(yaw)-this.s*sin(yaw);s=this.s*cos(yaw)+this.c*sin(yaw)}
    const cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch)
    const xx=c*cr,xy=sr,xz=s*cr, yx=-c*sr*cp-s*sp, yy=cr*cp, yz=-s*sr*cp+c*sp,
      zx=c*sr*sp-s*cp, zy=-cr*sp, zz=s*sr*sp+c*cp
    for(let i=0;i<8;i++) {
      const a=i&1?w:-w,b=i&2?h:-h,f=i&4?d:-d
      buf[i*3]=X+xx*a+yx*b+zx*f
      buf[i*3+1]=Y+xy*a+yy*b+zy*f
      buf[i*3+2]=Z+xz*a+yz*b+zz*f
    }
    const col=pack(color,style),straight=c===1&&!roll&&!pitch
    for(let f=0;f<6;f++){
      if(!(mask&(1<<f)))continue
      const [n,idx]=faces[f]
      const norm=straight?normals[f]:packedNormal(xx*n[0]+yx*n[1]+zx*n[2],xy*n[0]+yy*n[1]+zy*n[2],xz*n[0]+yz*n[1]+zz*n[2])
      for(let j=0;j<4;j++) {
        const q=idx[j]*3
        this.vertex(buf[q],buf[q+1],buf[q+2],col,norm)
      }
    }
  }
  // A front-facing triangle (or quad) in the current frame.
  facet(a,b,c,d,color,style=0){
    this.reserve()
    const u=b.map((v,i)=>v-a[i]),v=c.map((t,i)=>t-a[i])
    const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0]
    const l=Math.hypot(nx,ny,nz)||1, norm=packedNormal((nx*this.c-nz*this.s)/l,ny/l,(nz*this.c+nx*this.s)/l)
    for(const [x,y,z] of [a,b,c,d||a])this.vertex(this.x+(x*this.c-z*this.s)*this.k,this.y+y*this.k,this.z+(z*this.c+x*this.s)*this.k,pack(color,style),norm)
  }
}
const inputs=`
layout(location=0) in vec3 pos;
layout(location=1) in vec4 color;
layout(location=2) in vec3 normal;
uniform vec3 offset;
uniform float scale;
uniform vec2 rotation;
vec3 turn(vec3 a){return vec3(a.x*rotation.x-a.z*rotation.y,a.y,a.z*rotation.x+a.x*rotation.y);}
const vec3 sun=vec3(-.48,.72,.5016);
const vec3 east=vec3(.7225,0.,.69136);
const vec3 north=vec3(.4978,.694,-.5202);
uniform vec3 center;
uniform float span;
vec3 light(vec3 w){vec3 p=w-center;return vec3(dot(p,east),dot(p,north),dot(p,-sun)*.48)/span;}
`
const env=`
uniform vec3 eye,right,up,look;
uniform bool atlasView,dusk;
uniform vec2 lens,screenOffset;
vec3 atmosphere(vec3 ray) {
  if(atlasView)return mix(vec3(.118,.455,.78),vec3(.44,.847,.982),smoothstep(-.05,.78,-ray.y));
  if(dusk){
    vec3 sky=mix(vec3(1.,.48,.31),vec3(.41,.217,.555),smoothstep(-.18,.139,ray.y));
    sky=mix(sky,vec3(.048,.079,.267),smoothstep(.04,.445,ray.y));
    return mix(sky,vec3(.105,.132,.339),smoothstep(.15,.62,-ray.y));
  }
  float h=smoothstep(-.19,.53,ray.y);
  vec3 c=mix(vec3(.68,.924,1.),vec3(.053,.504,.93),pow(h,.62));
  c=mix(c,vec3(.56,.824,1.),smoothstep(.1,.64,-ray.y));
  float glow=max(0.,dot(ray,normalize(vec3(-.64,.55,-.72))));
  return c+vec3(.49,.36,.17)*pow(glow,15.)+vec3(.26,.23,.15)*pow(glow,100.);
}
`
const vert=`
out vec3 world,n,depthCoord;
uniform int background;
uniform float clock;
flat out int cover;
out vec3 local;
out vec4 base;
void main(){
  local=pos;
  cover=gl_VertexID<background?1:0;
  world=turn(pos)*scale+offset;
  if(color.a*255.>6.5&&color.a*255.<7.5){
    float wind=sin(clock*2.33-pos.x*1.42-pos.z*.72);
    world.x+=pos.y*pos.y*(.094+.16*wind)*scale;
  }
  n=turn(normal);base=color;
  vec3 v=world-eye;
  float z=dot(look,v);
  gl_Position=vec4(dot(v,right)*lens.x,dot(v,up)*lens.y,z*1.0007-.152,z);
  gl_Position.xy+=screenOffset*z;
  depthCoord=light(world+.025*n)*.5+.5;
}`
const frag=`
uniform highp sampler2DShadow shadows;
uniform vec4 focus;
flat in int cover;
uniform float clock,texel;
uniform float fill;
in vec3 world,n,depthCoord;
in vec3 local;
in vec4 base;
out vec4 outColor;
float shade(){
  if(any(greaterThan(abs(depthCoord-.5),vec3(.497))))return 1.;
  vec3 tc=depthCoord-vec3(0.,0.,.00033);
  vec2 d=vec2(.72*texel,0.);
  return .25*(texture(shadows,tc+vec3(d.xy,0.))+texture(shadows,tc-vec3(d.xy,0.))+
    texture(shadows,tc+vec3(d.yx,0.))+texture(shadows,tc-vec3(d.yx,0.)));
}
void main(){
  vec3 v=world-eye;float dist=length(v);
  if(base.a*255.>7.5){
    float r=max(0.,1.-length(n.xy));
    outColor=vec4(base.rgb,.82*r*r*r);
    return;
  }
  // Fade only foreground scenery in the line of sight between the lens
  // and the traveler. Screen-door edges preserve depth writes on WebGL 2.
  // At the door, a turn toward the return pads places the camera inside
  // the keep. Cut away that wall down to the paving, preserving the floor.
  // A cliff-edge rescue can put the lens inside a neighbouring island.
  // Clear the foreground for the whole calf, then retract to the old cutout.
  if(cover==1&&focus.w>1.&&dot(v.xz,look.xz)<(focus.w-1.)*dot(focus.xz-eye.xz,look.xz))discard;
  bool wall=cover==1&&focus.w>0.&&world.z<-18.62&&abs(world.x)<7.45&&world.y>3.09;
  if(wall&&eye.z<-18.72&&look.z>0.&&focus.z>-19.8&&abs(focus.x)<7.45)discard;
  if(cover==1&&focus.w>0.&&world.y>focus.y+.52&&!(wall&&look.z<-.45&&eye.z>-18.62)){
    vec3 anchor=focus.xyz+vec3(0.,1.,0.)-eye;
    float t=dot(v,look)/dot(anchor,look);
    if(t<.99&&dot(v.xz-anchor.xz,look.xz)<-.04){
      // Compare the two projections at the traveler's actual depth. The
      // center of the screen is offset from the player on an angled view.
      vec3 rel=v/t-anchor;
      vec2 q=vec2(dot(rel,right),dot(rel,up)*.83);
      float screen=fract(dot(floor(gl_FragCoord.xy*.5),vec2(.75488,.56984)));
    if(t<(.47+.06*screen)*min(1.,focus.w)||dot(q,q)<1.78+.84*screen)discard;
    }
  }
  vec3 ray=v/dist;vec3 sky=atmosphere(ray);
  vec3 c=base.rgb;
  float k=base.a*255.;
  float diff=max(dot(n,vec3(-.48,.72,.5016)),0.);
  float fog=1.-exp(-.001*dist-.000041*dist*dist-.00038*pow(max(0.,dist-44.),2.));
  if(k<.5||k>5.5){
    float s=diff>.05?shade():1.;
    vec3 ambient=vec3(.665,.703,.817)+vec3(.092,.102,.064)*n.y-vec3(.032,.041,.035)*n.x;
    c=c*(ambient+vec3(.478,.391,.218)*s*diff)+vec3(.022,.035,.065)*(1.-s*diff);
    c*=mix(.83,1.,smoothstep(-7.,.45,world.y));
    if(cover==0)c=mix(c,base.rgb,.62*fill);
    if(k>5.5&&k<6.5){
      vec3 cell=floor(local*vec3(2.6,3.8,2.6));
      float ore=fract(dot(cell,vec3(.287,.679,.329))+.271*cell.x*cell.z);
      float vein=sin(cell.y*.46+floor((local.x+local.z)*1.45)*.36);
      c*=.96+.045*vein+.084*step(.87,ore)-.072*step(ore,.17);
      c=mix(c,vec3(.255,.25,.384),smoothstep(1.3,6.,-local.y)*.42);
    }
  }else if(k<1.5){
    fog*=.72;
  }else if(k<2.5){
    c*=vec3(.923,.966,1.)+vec3(.075,.045,.02)*n.y+diff*.064;
    fog*=.19;
  }else if(k<3.5) {
    vec2 tile=floor(local.xz*vec2(5.,9.));
    float current=sin(tile.x*2.41+tile.y*.61-clock*3.);
    float ripple=sin(tile.x*.95+tile.y+clock*1.7);
    c*=.944+.037*ripple+.067*current;
    c=mix(c,vec3(.77,1.,1.),.71*smoothstep(1.42,1.82,current+ripple));
  }else if(k<4.5) {
    float band=sin(floor(local.x*8.)*38.16);
    float y=max(0.,-local.y);
    if(atlasView&&y>3.6+2.1*fract(dot(gl_FragCoord.xy,vec2(.179,.731))))discard;
    // Travel time of a falling sheet scales with the square root of height.
    float streak=fract(clock*1.8-sqrt(.055+y)*.88+band*4.);
    c+=vec3(.082,.062,.012)*band;
    c=mix(c,vec3(.88,1.,1.),.58*smoothstep(.85,.99,streak));
    c=mix(c,vec3(.84,1.,1.),.65*(1.-smoothstep(.0,.45+band*.28,y)));
    c=mix(c,sky,smoothstep(3.,21.,y)*.96);
  }else{
    c*=.77;
  }
  if(dusk){
    if(k<.5||k>5.5){
      float shine=.5+.5*max(n.y,0.);
      c=c*vec3(.45,.46,.74)+vec3(.08,.044,.115)*shine;
      c+=vec3(.62,.26,.045)*smoothstep(.4,1.,max(n.y,n.x))*.29;
      if(world.z>-4.)c+=base.rgb*vec3(.371,.164,.043);
      if(distance(base.rgb,vec3(.157,.314,.416))<.009)c=vec3(1.,.83,.377);
    }else if(k>1.5)c*=vec3(.44,.63,.91);
    if(k>.5&&k<1.5)fog*=.24;
  }
  fog=max(fog,smoothstep(6.,38.,-world.y)*.96);
  outColor=vec4(mix(c,sky,fog),1.);
}`
export function camera(x,y,z,yaw,pitch,fov,aspect) {
  const c=cos(yaw),s=sin(yaw),a=cos(pitch),b=sin(pitch),k=1/Math.tan(fov*.5)
  const eye=[x,y,z],right=[c,0,s],up=[s*b,a,-c*b],look=[s*a,-b,-c*a],lens=[k/aspect,k]
  function project(X,Y,Z){
    const dx=X-x,dz=Z-z,dy=Y-y,d=dx*s-dz*c,depth=d*a-dy*b
    return {x:(1+(dx*c+dz*s)*lens[0]/depth)*.5,y:(1-(b*d+a*dy)*lens[1]/depth)*.5,depth}
  }
  return {eye,right,up,look,lens,project,yaw,pitch}
}
// A banking wing can move toward the camera as well as sideways. Check the
// current pose in perspective, then widen both axes together to keep its shape.
export function fitWings(cam,m,first,limit=1){
  const {eye,right,look,lens}=cam,points=m.data
  let width=.92/lens[0]
  for(let i=first;i<m.count;i+=5){
    const x=points[i]-eye[0],y=points[i+1]-eye[1],z=points[i+2]-eye[2]
    const depth=x*look[0]+y*look[1]+z*look[2]
    if(depth>.1)width=Math.max(width,Math.abs(x*right[0]+z*right[2])/depth)
  }
  const zoom=Math.min(limit,.92/(width*lens[0]))
  lens[0]*=zoom;lens[1]*=zoom
  return zoom
}
export function renderer(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'})
  if(!gl) throw Error('This game needs WebGL 2. Please turn on hardware acceleration or try a different browser.')
  function program(vertex,fragment) {
    const prog=gl.createProgram()
    for(const [source,type] of [[vertex,gl.VERTEX_SHADER],[fragment,gl.FRAGMENT_SHADER]]){
      const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+source);gl.compileShader(sh)
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
      gl.attachShader(prog,sh);gl.deleteShader(sh)
    }
    gl.linkProgram(prog)
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
    const u={}
    for(let i=0;i<gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i++){
      const {name}=gl.getActiveUniform(prog,i);u[name]=gl.getUniformLocation(prog,name)
    }
    return {prog,u}
  }
  const depth=program(inputs+'void main(){gl_Position=vec4(light(turn(pos)*scale+offset),1.);}','void main(){}')
  const scene=program(inputs+env+vert,env+frag)
  const sky=program(`out vec2 uv;void main(){uv=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(uv,1.,1.);}`,
    env+'in vec2 uv;out vec4 col;void main(){vec2 q=(uv-screenOffset)/lens;col=vec4(atmosphere(normalize(look+q.x*right+q.y*up)),1.);}')
  const size=matchMedia('(pointer:coarse)').matches?1536:2048
  const shadow=gl.createTexture(),frame=gl.createFramebuffer()
  gl.bindTexture(gl.TEXTURE_2D,shadow)
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size)
  for(const [key,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])
    gl.texParameteri(gl.TEXTURE_2D,key,value)
  gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0)
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow buffer unavailable')
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  const indices=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
  const ind=new Uint32Array(6*131072)
  for(let i=0,j=0;i<ind.length;i+=6,j+=4) {
    ind[i]=ind[i+3]=j;ind[i+1]=j+1;ind[i+2]=ind[i+4]=j+2;ind[i+5]=j+3
  }
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ind,gl.STATIC_DRAW)
  function upload(m,changing=false){
    if(!m.vao){
      m.vao=gl.createVertexArray();m.vbo=gl.createBuffer()
      gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo)
      gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0)
      gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,20,12)
      gl.vertexAttribPointer(2,3,gl.BYTE,true,20,16)
      for(let i=0;i<3;i++)gl.enableVertexAttribArray(i)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo)
    gl.bufferData(gl.ARRAY_BUFFER,m.data,changing?gl.STREAM_DRAW:gl.STATIC_DRAW,0,m.count)
    if(!changing)m.data=m.bytes=null
  }
  let cache='',center,span
  function render(cam,objects,dynamic,time,mode,shadeExtra) {
    function use(p){
      gl.useProgram(p.prog)
      const u=p.u
      for(const key of ['eye','right','up','look']) if(u[key])gl.uniform3fv(u[key],cam[key])
      if(u.lens)gl.uniform2fv(u.lens,cam.lens)
      if(u.screenOffset)gl.uniform2f(u.screenOffset,cam.ox||0,cam.oy||0)
      if(u.atlasView)gl.uniform1i(u.atlasView,mode.startsWith('atlas')?1:0)
      if(u.dusk)gl.uniform1i(u.dusk,mode==='dusk'?1:0)
      if(u.center)gl.uniform3fv(u.center,center)
      if(u.span)gl.uniform1f(u.span,span)
      return u
    }
    function draw(u,o) {
      const m=o.mesh||o
      if(!m.count)return
      if(!m.vao)upload(m)
      gl.bindVertexArray(m.vao)
      gl.uniform3f(u.offset,o.ox||0,o.oy||0,o.oz||0)
      gl.uniform1f(u.scale,o.size||1)
      gl.uniform2f(u.rotation,cos(o.turn||0),sin(o.turn||0))
      const split=mode==='dusk'&&m===dynamic?m.lightStart:m.count
      gl.drawElements(gl.TRIANGLES,split*.3,gl.UNSIGNED_INT,0)
      if(split<m.count){
        gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false)
        gl.drawElements(gl.TRIANGLES,(m.count-split)*.3,gl.UNSIGNED_INT,split*1.2)
        gl.depthMask(true);gl.disable(gl.BLEND)
      }
    }
    if(dynamic.count)upload(dynamic,true)
    gl.enable(gl.CULL_FACE)
    gl.enable(gl.DEPTH_TEST)
    if(cache!==mode){
      cache=mode
      center=mode!=='game'?[7,2,-17]:[0,1,0];span=mode!=='game'?37:39
      gl.bindTexture(gl.TEXTURE_2D,null)
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.viewport(0,0,size,size)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      const u=use(depth)
      for(const o of objects)if(!o.unlit)draw(u,o)
      if(shadeExtra)draw(u,dynamic)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      gl.bindTexture(gl.TEXTURE_2D,shadow)
    }
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST)
    use(sky);gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enable(gl.DEPTH_TEST)
    const u=use(scene)
    gl.uniform1f(u.clock,time);gl.uniform1f(u.texel,1/size)
    gl.uniform1f(u.fill,cam.fill||0)
    gl.uniform4fv(u.focus,cam.focus||[0,0,0,0])
    gl.uniform1i(u.background,999999)
    for(const o of objects)draw(u,o)
    gl.uniform1i(u.background,dynamic.background||0)
    draw(u,dynamic)
    gl.bindVertexArray(null)
  }
  return {render}
}
