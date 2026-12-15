import {canvas} from './kit.js'
import {map,trees,coachStop} from './streets.js'
import {greenway,officeWalk,northLink,sections} from './waterway.js'

// Offset each polyline in metres. A bounded miter keeps stripes together on bends.
function parallel(p,distance){
 const q=[]
 let u=0,v=0
 for(let i=0;i<p.length;i+=2){
  let a=u,b=v
  if(i+2<p.length){
   const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],length=Math.hypot(dx,dz)||1
   a=-dz/length;b=dx/length
  }
  const scale=distance/Math.max(.6,1+u*a+v*b)
  q.push(p[i]+(u+a)*scale,p[i+1]+(v+b)*scale)
  u=a;v=b
 }
 return q
}

export function districtSurface(){
 return canvas(3072,3072,(c,w,h)=>{
  const asphalt='#252c38',paint='#c6cbc7',gold='#d59e48',sides=[-1,1]
  c.fillStyle='#555e65';c.fillRect(0,0,w,h)
  c.scale(2,2);c.translate(1056,1280);c.lineJoin='round';c.lineCap='round'
  function box(col,x,z,dx,dz){c.fillStyle=col;c.fillRect(x,z,dx,dz)}
  function path(p){
   c.beginPath();c.moveTo(p[0],p[1])
   for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  }
  function face(p,col){path(p);c.closePath();c.fillStyle=col;c.fill()}
  function line(p,size,col,dash=[]){
   path(p);c.setLineDash(dash);c.lineWidth=size;c.strokeStyle=col;c.stroke()
  }
  function oriented(x,z,angle,draw){
   c.save();c.translate(x,z);c.rotate(angle);draw();c.restore()
  }
  const roads=map.roads.filter(([s])=>s>5)
  const paths=map.roads.filter(([s])=>s<=5)
  box('#203e38',-443,-1280,348,99)
  for(const p of map.parks)face(p,'#203e38')
  const edge=i=>sections.flatMap(({x,z})=>[x,z[i]])
  face([...edge(0),...sections.slice().reverse().flatMap(({x,z})=>[x,z[10]])],'#334f36')
  line(edge(0),16,'#344f39');line(edge(10),19,'#405837')
  face([-182,-484,-16,-501,93,-518,107,-473,-175,-412],'#365c3b')
  face([-155,-347,-90,-348,-30,-370,53,-400,110,-410,110,-464,-172,-400],'#395733')
  for(const p of map.closed)face(p,'#283d36')
  for(const [office,,,p] of map.buildings){
   if(office){
    line(p,12,'#404e5699');line(p,11,'#70808a66')
    line(p,7.3,'#38474baf');line(p,6.35,'#7b8487bf')
   }
   line(p,5,'#313f4833');line(p,2,'#26353c88')
  }
  // Paved forecourts and pedestrian connections, kept separate from motor lanes.
  function plaza(x,z,width,depth,angle=0){
   oriented(x,z,angle,()=>{
    const a=-width/2,b=-depth/2
    box('#45525a',a,b,width,depth)
    box('#5b656b',a+.6,b+.6,width-1.2,depth-1.2)
    for(let u=a+2;u<-a;u+=6){
     box('#3345538c',u,b,.95,depth);box('#83929b88',u+1,b,.35,depth)
    }
    for(let v=b+2;v<-b;v+=5)box('#83909977',a,v,width,.55)
    for(const d of sides){
     box('#344550',a+1,d*(depth/2-1.6),width-2,.42)
     line([a+1,d*(depth/2-1.6),-a-1,d*(depth/2-1.6)],.35,'#79898b',[.6,.65])
    }
    box('#c39851',a+1,-.3,width-2,.6)
    box('#b79153',-.3,b+.6,.6,depth-1.2)
    box('#d8a967',-.53,-.53,1.06,1.06)
   })
  }
  // Continue the northern pavement beyond the walkable edge.
  plaza(-265,-1140,332,15.8)
  box('#53616b',-440,-1177,341,27)
  box('#b3bcba',-440,-1166.6,341,15.2)
  box(asphalt,-440,-1166.1,341,14.2)
  line([-440,-1159,-99,-1159],.52,gold)
  for(const d of sides)line([-440,-1159+3.61*d,-99,-1159+3.61*d],.43,paint,[4.6,4.4])
  for(const x of [-132,-225,-314,-400])oriented(x,-1159,0,()=>cross(14,0))
  plaza(-148,-1044,87,20)
  plaza(-132,-1019,15,8,.05)
  plaza(32,-730,80,11,Math.PI/2)
  plaza(49,-723,25,12)
  plaza(-699,-777,125,17)
  plaza(-679,-750,52,16,1.05)
  plaza(-694,-738,39,7)
  plaza(-641,-583,74,10)
  plaza(-624,-552,44,15,-.43)
  plaza(-245,-481,73,10)
  plaza(-234,-467,51,8,1.31)
  for(const [s,p] of paths)line(p,s+1,'#37494c')
  for(const [s,p] of paths)line(p,s,'#626e71')
  for(const [s,p] of paths)if(s===5){
   line(parallel(p,-1.42),1.7,'#705455')
   line(parallel(p,-.5),.27,'#abb2ad')
  }
  // Broad paved pedestrian axes. Motor lanes and their crossings are painted last.
  for(const [p,w] of [[greenway,15.6],[northLink,7.5],[officeWalk,13]]){
   line(p,w+1.1,'#384950')
   line(p,w,'#76797e')
   for(const d of sides){
    line(parallel(p,d*(w*.5-1.6)),.78,'#555c60')
    line(parallel(p,d*(w*.5-2.45)),.42,'#b89762')
   }
   line(p,w-.4,'#45585970',[.48,5.52])
  }
  for(const [z,x] of [[-112,-27],[-212,-27.5],[-248,-27.5],[-316,-29.5],[-619,-29]]){
   for(const d of sides)box('#304835',x+9*d,z-9,3.5*d,18)
  }
  box('#72777c',-46,-144,38,54)
  for(let z=-141;z<=-90;z+=6)box('#4b525e88',-46,z,38,.65)
  for(const x of [-46.4,-17.6])line([x,-140,x,-80],.44,'#bf9348')
  c.lineCap='butt'
  line([-31,-367,-29,-379],15,'#8c9092')
  line([-31,-367,-29,-379],15,'#49536070',[.24,3.76])
  c.lineCap='round'
  // Paint a crossing where the cycle path meets the west plaza.
  oriented(-689,-767.5,0,()=>{
   for(let i=-2;i<=2;i++)box('#bcb8a9',-1.85,i-.25,3.7,.5)
   for(const d of sides)box(gold,-1.5,3.25*d-.32,3,.64)
  })
  for(const [s,p] of roads)line(p,s+6.2,'#46525b')
  for(const [s,p] of roads)line(p,s+5.4,'#69757b')
  for(const [s,p] of roads)if(s>=14)for(const side of sides)
   line(parallel(p,side*(s*.5+1.85)),.52,'#b8894d')

  // The red component of the water doubles as a mask. Keep it below 10/255.
  for(const p of map.water)face(p,'#071928')
  // Continue the approach over the floodplain up to the timber deck.
  line(northLink,8.5,'#92958c')
  line(northLink,7.5,'#71767a')
  line(northLink,7.5,'#4248528c',[.22,3.26])
  line(parallel(northLink,2.68),.46,'#b89767')
  for(const [grow,col] of [[2.8,'#747d80'],[1.55,'#1e2830'],[.78,'#afb5af'],[0,asphalt]])
   for(const [s,p] of roads)line(p,s+grow,col)
  c.lineCap='butt'
  const nodes=new Map()
  function arm(x,z,u,v,s){
   const key=x+','+z
   if(!nodes.has(key))nodes.set(key,{x,z,arms:[]})
   nodes.get(key).arms.push({angle:Math.atan2(v-z,u-x),s})
  }
  for(const [s,p] of roads){
   for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],u=p[i],v=p[i+1]
    arm(x,z,u,v,s);arm(u,v,x,z,s)
   }
   if(s<16)line(p,.42,gold)
   for(const d of sides){
    if(s>=16)line(parallel(p,d*.3),.32,gold)
    line(parallel(p,d*(s*.5-.65)),.35,'#adb4ac')
    if(s>=13)line(parallel(p,d*(s*.25-.18)),.42,paint,[4.6,4.4])
   }
  }
  function cross(s,offset,side=0){
   const count=Math.round((s-.7)/1.35)
   box(asphalt,offset-2.51,-s*.5+.21,5.02,s-.42)
   for(let i=0;i<count;i++){
    const v=((i+.5)/count-.5)*(s-.8)
    box(paint,offset-2.25,v-.35,4.5,.7)
   }
   for(const d of sides){
    if(!side||side===d)box(paint,offset+d*3.7-.29,-.2*d,.58,-d*(s/2-.85))
    box(gold,offset-1.4,d*(s/2+1.05)-.38,2.8,.76)
   }
  }
  function arrow(x,z,turn=0){
   if(!turn)face([x+2,z-.2,x-.34,z-.2,x-.15,z-.76,x-2.15,z,x-.15,z+.76,x-.34,z+.2,x+2,z+.2],paint)
   else oriented(x,z,0,()=>{
    c.scale(1,turn)
    face([2.3,-.24,-.45,-.24,-.85,.41,-1.4,.16,-1.03,1.4,.4,.76,-.47,.58,-.2,.21,2.3,.21],paint)
   })
  }
  // Join all approaches before painting. Avoid pedestrian stripes on ramps.
  const junctions=[...nodes.values()].filter(j=>j.arms.length>=3)
  for(const {x,z,arms} of junctions){
   const radius=Math.max(...arms.map(a=>a.s))/2+.25
   const clear=arms.length<=4&&arms.every((a,i)=>arms.every((b,j)=>i===j||Math.cos(a.angle-b.angle)<.45))
   const busy=junctions.some(n=>n.arms!==arms&&Math.hypot(n.x-x,n.z-z)<38)
   for(const {angle,s} of arms)oriented(x,z,angle,()=>{
    box(asphalt,-.15,-s*.5,radius+.15,s)
    if(!clear||busy)return
    cross(s,radius+3.7,1)
    if(s<9)return
    const through=arms.some(other=>Math.cos(other.angle-angle)<-.72)
    if(s<13){
     if(through)arrow(radius+13,-s*.25)
    }else{
     arrow(radius+13,-s*.125,through?0:1)
     arrow(radius+13,-s*.36,through?0:-1)
    }
   })
  }
  // Signalised footpaths opposite the river walk and office blocks.
  oriented(-27.5,-165.5,0,()=>cross(14,0))
  oriented(-27.5,-270.5,0,()=>cross(9,0))
  oriented(-32,-362.5,-.35,()=>cross(9,0))
  oriented(-28,-569.5,0,()=>cross(14,0))
  oriented(coachStop.x,coachStop.z,0,()=>{
   box('#90383186',-9,-1.56,18,3.19)
   line([-9,-1.59,-9,1.61,9,1.61,9,-1.59],.32,gold)
   line([-9,-1.59,9,-1.59],.29,gold,[1.3,.9])
   box(gold,3,2.94,2.7,.66)
  })
  oriented(-609,-571,0,()=>cross(14,0))
  oriented(-132,-1029,-.055,()=>cross(9,0))
  oriented(20,-736,Math.PI/2,()=>cross(9,0))
  for(const [s,p] of map.bridges)if(s<=5){
   line(p,s,'#949b9d');line(p,s-.88,'#607177')
   line(p,.31,'#d1d4c9',[3,3])
  }
  for(const [,,,p] of map.buildings)face(p,'#172330')
  for(const [x,z] of trees)box('#28302d',x-1,z-1,2,2)
 })
}
