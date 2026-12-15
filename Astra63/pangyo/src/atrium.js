import * as T from 'three'
import {skylight} from './streets.js'
import {batch,group,box} from './kit.js'

// A shallow glass roof sits inside the illuminated rectangular basin. The
// ceiling, two storeys, light wells and beams below the glazing have real depth.
export function atrium(scene,kit){
 const {x,z,w,d}=skylight
 const pit=group(scene,x,0,z),inside=batch(pit)
 pit.name='Central skylight'
 const granite=0x465964,mid=0x667886,metal=0x1d313e
 const basin=new T.MeshStandardMaterial({color:0x265477,roughness:.23,metalness:.56,emissive:0x122948})
 const glass=new T.MeshStandardMaterial({color:0x68a5b9,metalness:.44,roughness:.107,
  transparent:true,opacity:.56,depthWrite:false,side:T.DoubleSide})
 const tile=0xa69c8c,wood=0x60483e
 const width=w-5.4,depth=d-5.4
 const pool=new T.Mesh(new T.ShapeGeometry(poolShape(w,d,width,depth)).rotateX(-Math.PI/2),basin)
 pool.position.y=.21;pit.add(pool)
 box(pit,glass,0,.913,0,width,.029,depth)
 inside.block(tile,0,-5.36,0,width,.25,depth)
 for(let i=-3;i<=3;i++){
  inside.block(wood,i*2,-5.209,0,.12,.05,depth)
  inside.block(wood,0,-5.21,i*2,width,.05,.12)
 }
 const jets=[]
 for(let i=0;i<4;i++){
  const yaw=i*Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw)
  const span=i%2?d:w,out=(i%2?w:d)/2
  const point=(a,y,b)=>[a*c+b*s,y,b*c-a*s]
  function band(builder,col,y,b,l,h,t){builder(col,...point(0,y,b),l,h,t,yaw)}
  band(inside.block,metal,-2.65,out-2.57,span-4.92,6.4,.27)
  for(const y of [-.61,-3.22]){
   band(inside.block,tile,y,out-2.92,span-5.5,.45,.77)
   band(inside.strip,0xffdb98,y-.25,out-3.225,span-5.52,.056,.045)
   band(inside.block,wood,y+.22,out-3.24,span-5.52,.12,.08)
   for(let u=3;u<span-3;u+=1.4){
    inside.block(mid,...point(u-span/2,y+.62,out-3.26),.052,.91,.073,yaw)
    inside.strip(u%4>2?0x926740:0x345558,...point(u-span/2,y-1.41,out-2.76),1.18,1.78,.06,yaw)
   }
  }
  const edge=(builder,col,y,b,l,h,t)=>builder(col,...point(0,y,b).map((v,k)=>v+[x,0,z][k]),l,h,t,yaw)
  edge(kit.block,granite,.163,out-.15,span,.326,.3)
  edge(kit.block,0xabb4b7,.341,out-.15,span,.039,.31)
  edge(kit.strip,0x706abc,.247,out-.36,span-.69,.06,.043)
  edge(kit.block,metal,.575,out-2.54,span-4.8,.76,.257)
  edge(kit.block,mid,.954,out-2.54,span-4.81,.06,.283)
  edge(kit.strip,0x629eba,.456,out-2.401,span-4.8,.072,.035)
  for(let j=0;j<Math.floor((span-2)*1.8);j++){
   const a=j/Math.floor((span-2)*1.8)*(span-2)-span/2+1
   const col=0x779bff
   kit.strip(col,...point(a,.219,out-1).map((v,k)=>v+[x,0,z][k]),.095,.022,.095,yaw)
   jets.push([a*c+(out-1)*s,a*-s+(out-1)*c,j*.17+i*2])
  }
 }
 for(let k=0;k<2;k++){
  const span=k?depth:width,run=k?width:depth,n=Math.ceil(span/1.36)
  for(let j=0;j<=n;j++){
   const u=span*(j/n-.5)
   inside.block(0x354650,k?0:u,.847,k?u:0,k?run:.064,.204,k?.064:run)
   inside.block(0x8499a1,k?0:u,.945,k?u:0,k?run:.028,.015,k?.028:run)
  }
 }
 for(const side of [-1,1]){
  const len=Math.hypot(width,depth)
  inside.block(mid,0,.53,0,len,.22,.112,side*Math.atan2(depth,width))
 }
 inside.finish()
 return fountain(pit,jets)
}

// A sheet of sub-pixel drops breaks up as each jet crests and falls back.
// The same flight time works for the real view and the reflected camera.
function fountain(parent,jets){
 const positions=[],seeds=[]
 for(const [a,b,phase] of jets)for(let i=0;i<68;i++){
  positions.push(a,.227,b)
  seeds.push(i/68,phase,i*2.399+phase*5.7)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,3))
 geometry.computeBoundingSphere();geometry.boundingSphere.radius+=1
 const time={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{time},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   attribute vec3 seed;
   uniform float time;
   varying vec3 glow;
   void main(){
    float phase=seed.y;
    float h=.22+.34*(.5+.5*sin(time*1.77+phase));
    float t=fract(time*1.72+seed.x);
    float spread=.13+.13*sin(17.*seed.z);
    vec3 p=position;
    p.y+=4.*h*t*(1.-t);
    p.xz+=vec2(cos(seed.z),sin(seed.z))*t*spread;
    vec4 point=modelViewMatrix*vec4(p,1.);
    float size=22./max(1.,-point.z);
    float halo=1.-step(.082,seed.x);
    gl_PointSize=clamp(size*mix(1.,15.,halo),1.,64.);
    glow=mix(vec3(.28,.44,.91),vec3(.71,.52,1.),.5+.5*sin(phase*2.))
        *mix(1.4,.073,halo)*min(1.,size)*(.52+.48*sin(seed.z*2.2+time*6.));
    gl_Position=projectionMatrix*point;
   }`,
  fragmentShader:`
   varying vec3 glow;
   void main(){
    vec2 p=2.*gl_PointCoord-1.;
    gl_FragColor=vec4(glow,1.-smoothstep(.04,1.,dot(p,p)));
    #include <colorspace_fragment>
   }`
 })
 parent.add(new T.Points(geometry,material))
 return t=>{time.value=t}
}
function poolShape(w,d,innerW,innerD){
 const rect=(path,a,b)=>path.moveTo(-a,-b).lineTo(a,-b).lineTo(a,b).lineTo(-a,b).lineTo(-a,-b)
 const shape=rect(new T.Shape(),w/2-.16,d/2-.16)
 shape.holes.push(rect(new T.Path(),innerW/2,innerD/2))
 return shape
}
