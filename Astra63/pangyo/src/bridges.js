import * as T from 'three'
import {batch,canvas,group,lettering} from './kit.js'
import {spans,spanX,widthAt} from './waterway.js'

const pale=0xd5dedd,blue=0x627987,steel=0x97afbb,wood=0x79563b,stone=0x687378
const sides=[-1,1]
function timber(){
 let seed=910
 const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 const grain=canvas(512,512,c=>{
  for(let i=0;i<32;i++){
   const y=i*16,t=106+random()*33
   c.fillStyle='rgb('+t+','+(t*.82)+','+(t*.66)+')';c.fillRect(0,y,512,16)
   for(let j=0;j<115;j++){
    c.fillStyle=j%2?'#2a19142d':'#e4bc8e24'
    c.fillRect(random()*512,y+random()*15,6+random()*112,.6+random())
   }
   c.fillStyle='#362d23';c.fillRect(0,y,512,1.28)
   c.fillStyle='#ceb497';c.fillRect(0,y+1,512,.62)
   for(const x of [5,252,260,507]){
    c.fillStyle='#3b3329';c.fillRect(x,y+7,2,2)
   }
   c.fillStyle='#322b24';c.fillRect(i%2?255:0,y,1,16)
  }
 })
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 return new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.052,roughness:.36,metalness:.115})
}

// Orient each box along the 3D line from a to b. All the metalwork for
// one crossing is batched, so distant spans can be culled independently.
export function members(kit){
 return (col,a,b,w,h=w,light=false)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const yaw=-Math.atan2(dz,dx),pitch=Math.atan2(dy,Math.hypot(dx,dz))
  const fn=light?kit.strip:kit.block
  fn(col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.hypot(dx,dy,dz)+.012,h,w,yaw,0,pitch)
 }
}

function portal(kit,span,at,beam){
 const z=-428,x=spanX(span,z)
 for(const sign of sides){
  const foot=x+sign*4.7
  kit.block(stone,foot,-2.56,z,1.64,5.12,2.85)
  kit.block(0x465768,foot,.12,z,1.45,.32,2.34)
  // The two upper chords are separated at the apex. Fan stays are
  // anchored outside the handrails on both approaches.
  beam(pale,[foot,.24,z],[x+sign*.344,23.6,z],1.08,.75)
  beam(0xf8efdb,[foot,.25,z+.54],[x+sign*.344,23.58,z+.54],.049,.36)
  for(const dir of sides){
   for(let i=0;i<6;i++){
    const level=14.5+i*1.42
    const socket=[x+sign*(4.7-(level-.24)*.1865),level,z+dir*.49]
    const end=at(z+dir*(11.45+i*4.67),sign,.23,.15)
    beam(0xc2cdd1,socket,end,.064)
    const collar=end.map((n,k)=>n+(socket[k]-n)*.063)
    beam(steel,end,collar,.144)
    kit.block(blue,...end,.285,.53,.61)
    kit.block(blue,...socket,.32,.26,.27)
   }
   kit.strip(0xffedbe,foot,.35,z+dir*.737,.36,.072,.25)
  }
  kit.strip(0xfa6850,x+sign*.344,23.64,z,.16,.13,.16)
 }
 for(const y of [11.7,17.68,19.92])kit.block(pale,x,y,z,2*(4.7-(y-.24)*.1865),.353,.714)
 kit.block(steel,x,-.55,z,10.87,.749,1.71)
}

function pergola(kit,span,beam){
 for(let j=0;j<6;j++){
  const z=-536+j*3.32,x=spanX(span,z)
  for(const sign of sides){
   const b=x+sign*1.79
   kit.block(wood,b,1.44,z,.14,2.85,.16)
   const point=t=>[x+sign*(1.79-1.16*(1-Math.cos(t))),2.82+.89*Math.sin(t),z]
   for(let k=0;k<7;k++)beam(wood,point(k*.2244),point((k+1)*.2244),.145,.14)
   beam(wood,point(Math.PI/2),[x+sign*.12,3.71,z],.145,.14)
   kit.strip(0xffdc92,x+sign*1.63,2.91,z,.19,.053,.13)
  }
 }
}
export function bridges(scene){
 const planks=timber()
 const glass=new T.MeshStandardMaterial({color:0x86b8c3,metalness:.49,roughness:.18,
  transparent:true,opacity:.265,depthWrite:false,side:T.DoubleSide})
 for(const span of spans){
  const main=span.id==='pedestrian',wooden=span.id==='timber',road=span.id==='avenue'
  const root=group(scene),kit=batch(root),beam=members(kit)
  root.name='Crossing • '+span.id
  const count=Math.ceil((span.max-span.min)/(wooden?1.54:main?1.94:2.67))
  const at=(z,sign,y,offset=0)=>[spanX(span,z)+sign*(widthAt(span,z)+offset),y,z]
  const deck=[],uv=[],glassPos=[]
  function surface(out,a,b,c,d){out.push(...a,...b,...c,...c,...b,...d)}
  const stain=wooden?wood:road?blue:steel
  for(let i=0;i<=count;i++){
   const a=span.min+(span.max-span.min)*i/count,b=a+(span.max-span.min)/count
   const width=widthAt(span,a)
   for(const sign of sides){
    const u=(y,t=0)=>at(a,sign,y,t),v=(y,t=0)=>at(b,sign,y,t)
    const r=road?.136:.096
    kit.block(stain,...u(.636,-.095),r,1.19,r)
    kit.block(wooden?0x584431:blue,...u(.142,-.095),.218,.235,.199)
    if(i===count)continue
    beam(stain,u(1.19,-.12),v(1.19,-.12),.126,.107)
    beam(stain,u(.226,-.09),v(.226,-.09),.082,.083)
    beam(wooden?wood:blue,u(-.175),v(-.175),.152,.467)
    if(wooden){
     for(let k=1;k<6;k++){
      const z=a+(b-a)*k/6
      beam(k%2?wood:0x654634,at(z-.087,sign,.24,-.115),at(z+.087,sign,1.164,-.115),.052,.066)
     }
    }else if(main){
     surface(glassPos,u(.276,-.103),v(.276,-.103),u(.957,-.103),v(.957,-.103))
     beam(pale,u(.992,-.105),v(.992,-.105),.039)
     beam(steel,u(.288,-.16),u(1.148,-.256),.054,.07)
     beam(0xdbc598,u(.159,-.17),v(.159,-.17),.032,.025,true)
    }else for(const h of [.52,.84])beam(steel,u(h,-.09),v(h,-.09),.058)
    if(i%4===0){
     kit.strip(0xffe2a2,...u(.76,-.16),.065,.17,.078)
     kit.block(stain,...u(1.26,-.099),.173,.064,.173)
    }
   }
   if(i===count)break
   const center=spanX(span,a)
   if(!road){
    surface(deck,at(a,-1,.069),at(b,-1,.069),at(a,1,.069),at(b,1,.069))
    const l=widthAt(span,b)
    uv.push(-width/4,a/5.12,-l/4,b/5.12,width/4,a/5.12,width/4,a/5.12,-l/4,b/5.12,l/4,b/5.12)
   }
   const angle=Math.atan2(spanX(span,b)-center,b-a)
   kit.block(road?stone:0x425363,(center+spanX(span,b))*.5,road?-.44:-.174,(a+b)*.5,
    width*2,road?.92:.45,b-a+.21,angle)
   if(i%2===0)kit.block(stain,center,-.445,a,width*2+.34,.29,.28)
   if((wooden&&i%5===0)||(!wooden&&(i===5||i===count-6))){
    for(const sign of sides)kit.post(stone,center+sign*(width-.82),-2.81,a,1.02,5.05,1.02)
    kit.block(stone,center,-.82,a,2*width,.58,1.76)
   }
  }
  if(main)portal(kit,span,at,beam)
  if(wooden)pergola(kit,span,beam)
  for(const [positions,material] of [[deck,planks],[glassPos,glass]])if(positions.length){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   if(positions===deck)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.computeVertexNormals()
   root.add(new T.Mesh(g,material))
  }
  if(main){
   for(const sign of sides){
    const x=spanX(span,span.max)+sign*4.8
    kit.block(0xadb8ba,x,.724,span.max,.51,1.44,.62)
    kit.strip(0xffce87,x,1.47,span.max,.456,.038,.58)
   }
   const x=-21.65,z=-376
   kit.post(blue,x,1.27,z,.142,2.54,.142)
   kit.block(blue,x,2.14,z,3.16,.857,.136)
   lettering(root,x,2.14,z+.07,3.1,.805,0,'개나리교  ↑  테크노밸리','#134943','#f6fff1','GAENARI BRIDGE   /   TECHNO VALLEY')
   lettering(root,x,2.14,z-.07,3.1,.805,Math.PI,'판교역  ↑','#174267','#ffffee','PANGYO STATION')
  }
  kit.finish()
 }
}
