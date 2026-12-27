import * as T from 'three'
import {batch,canvas,group,panel} from './kit.js'
import {riverGroves} from './foliage.js'
import {courtAngle,courtPoint,courtSides,ncBeds} from './roofWest.js'

const pi=Math.PI,steel=0x7b8889,dark=0x344044,oak=0xb3865b
function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
}
function plane(root,map,x,y,z,w,d,yaw=0){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map,roughness:.92}))
 mesh.position.set(x,y,z);mesh.rotation.set(-pi/2,yaw,0,'YXZ')
 root.add(mesh)
 return mesh
}
// Reuse the same material and geometry for long and curved shelving sections.
function row(root,geometry,material,instances){
 const mesh=new T.InstancedMesh(geometry,material,instances.length)
 const pose=new T.Object3D()
 instances.forEach(([x,y,z,w,h,d,a=0],i)=>{
  pose.position.set(x,y,z);pose.scale.set(w,h,d)
  pose.rotation.set(0,a,0);pose.updateMatrix()
  mesh.setMatrixAt(i,pose.matrix)
 })
 mesh.computeBoundingSphere();root.add(mesh)
}
function shelving(r){
 return canvas(512,768,(c,w,h)=>{
  const covers=['#d3b78d','#e0d7c6','#803b23','#305162','#fff6ea','#526353','#5e4f42','#d3c3a8','#4d4432','#8e8565','#c19569','#282e34']
  c.fillStyle='#c39970';c.fillRect(0,0,w,h)
  for(let i=0;i<6;i++){
   const y=i*126+7
   c.fillStyle='#563c27';c.fillRect(12,y,w-24,114)
   for(let x=17;x<w-31;){
    const u=5+Math.floor(r()*12),b=65+r()*44
    c.fillStyle=covers[Math.floor(r()*covers.length)]
    c.fillRect(x,y+113-b,u,b)
    c.fillStyle='#ffe5b8a0';c.fillRect(x+1,y+113-b,u-2,2)
    c.fillStyle='#eee4d7';c.fillRect(x+1,y+97,u-2,9)
    c.fillStyle='#130e1099'
    for(let k=0;k<7;k++)c.fillRect(x+u*.3,y+122-b+k*4,u*.42,1.6)
    x+=u+1+r()*2
   }
   const g=c.createLinearGradient(0,y,0,y+113)
   g.addColorStop(0,'#27120ad0');g.addColorStop(.56,'#40252100');g.addColorStop(1,'#25130662')
   c.fillStyle=g;c.fillRect(12,y,w-24,114)
   c.fillStyle='#f7ddaf';c.fillRect(7,y+115,w-14,2)
  }
 })
}

function library(g,kit,r){
 const {block,strip,post}=kit
 const shelves=[],glass=[]
 // The library wraps the outdoor opening. Each side uses the same local axes,
 // with positive Z towards the courtyard. Secondary walls conceal the shell.
 for(const [ox,oz,angle,len] of [[48.8,13.75,0,19.9],[48.8,26.65,pi,19.9],
   [38.85,20.2,pi/2,12.9],[58.75,20.2,-pi/2,12.9]]){
  const s=Math.sin(angle),c=Math.cos(angle)
  const at=(u,y,v)=>[ox+c*u+s*v,y,oz+c*v-s*u]
  const bar=(color,u,y,v,w,h,d)=>block(color,...at(u,y,v),w,h,d,angle)
  const n=len>15?14:9
  glass.push([...at(0,1.98,-.048),len,3.91,.022,angle])
  bar(0xcfb892,0,2.23,-3.96,len+8,4.46,.16)
  bar(0xd7cfb9,0,4.3,-2.04,len+7.96,.22,4.1)
  bar(0x2c3c44,0,4.18,-.019,len,.58,.26)
  bar(0x34444d,0,.09,-.006,len,.16,.18)
  bar(steel,0,2.86,-.009,len,.081,.115)
  for(let i=0;i<=n;i++){
   const u=(i/n-.5)*len
   bar(dark,u,1.98,-.015,.072,4.02,.139)
   bar(0x99a7a9,u,1.98,.061,.028,4.02,.014)
   if(i<n)bar(0xb9bdb4,u+len/n*.5,1.1,.002,len/n,.019,.012)
  }
  for(const y of [4.04,4.36])strip(0xffcf90,...at(0,y,.116),len-.2,.037,.058,angle)
  for(const v of [-1,-3])strip(0xffe2ae,...at(0,4.167,v),len+.5,.033,.1,angle)
  for(let i=-5;i<=5;i++){
   if(len<15&&Math.abs(i)>3)continue
   shelves.push([...at(i*1.73,1.28,-3.43),1.716,2.54,.54,angle])
  }
  // Pale timber book islands form arcs around the reading tables.
  if(len>15)for(const u of [-5.6,5.6]){
   for(let j=-2;j<=2;j++){
    const t=j*.49
    shelves.push([...at(u+Math.sin(t)*2.56,.925,-3.54+Math.cos(t)*2.55),1.2,1.81,.405,angle+t])
   }
   post(oak,...at(u,.86,-2.5),1.52,.095,1.52)
   post(dark,...at(u,.43,-2.5),.141,.86,.141)
  }
  bar(oak,0,.797,-.85,4.95,.107,1.04)
  for(const u of [-2,-1,0,1,2]){
   bar(dark,u,.396,-.85,.082,.79,.53)
   bar(0xa45f3d,u,.48,-1.73,.44,.086,.46)
   bar(0x8d5638,u,.69,-1.94,.44,.46,.063)
   post(steel,...at(u,.23,-1.72),.064,.46,.064)
   bar(0xf3deaf,u,.884,-.9,.35,.06,.215)
  }
 }
 row(g,new T.BoxGeometry(),new T.MeshBasicMaterial({map:shelving(r),color:0xfcebd7}),shelves)
 row(g,new T.BoxGeometry(),new T.MeshStandardMaterial({transparent:true,opacity:.158,
  roughness:.11,metalness:.36,color:0x7193a2,depthWrite:false}),glass)
 const title=canvas(1024,112,c=>{
  c.fillStyle='#2d3c42';c.fillRect(0,0,1024,112)
  c.fillStyle='#ffebbf';c.textAlign='center';c.font='600 72px Arial'
  c.fillText('N C    L I B R A R Y',512,82)
 })
 panel(g,title,48.8,4.197,13.883,4.17,.457)
}

function skyCourt(g){
 const r=random(901),kit=batch(g),{block,post,strip}=kit
 const grove=riverGroves(g)
 library(g,kit,r)
 const floor=canvas(1024,768,(c,w,h)=>{
  c.fillStyle='#5e5043';c.fillRect(0,0,w,h)
  for(let j=0;j<62;j++){
   for(let i=0;i<6;i++){
    const x=i*218-54*(j%4),y=j*12.5
    c.fillStyle='hsl(30,24%,'+(52+7*r())+'%)'
    c.fillRect(x,y,216.8,11.6)
    for(let k=0;k<12;k++){
     c.fillStyle=k%2?'#5c403921':'#fae1cd23'
     c.fillRect(x+96*r(),y+10*r(),105*r(),1)
    }
   }
  }
  for(const [x,z,w0,d] of ncBeds){
   const a=(x-38.85-w0/2)*w/19.9,b=(z-13.75-d/2)*h/12.9
   c.shadowColor='#1f211c';c.shadowBlur=28;c.fillStyle='#39311e88'
   c.fillRect(a,b,w0*w/19.9,d*h/12.9)
  }
 })
 plane(g,floor,48.8,.014,20.2,19.9,12.9)
 for(const [x,z,w,d] of ncBeds){
  const wide=w>d
  for(const k of [-1,1]){
   block(0xd6cbb6,x+k*(w-.09)/2,.413,z,.11,.11,d)
   block(0xd6cbb6,x,.413,z+k*(d-.09)/2,w,.11,.11)
  }
  const count=wide?37:18
  for(let i=0;i<count;i++){
   const u=(i/(count-1)-.5)*(w-.72)
   const v=(i/(count-1)-.5)*(d-.7)
   const xx=x+(wide?u:(r()-.5)*1.7),zz=z+(wide?(r()-.5)*.43:v)
   grove.plant(xx,.431,zz,.42+r()*.46,.38+r()*.61,i%4?0:2)
  }
  for(const t of (wide?[-.37,0,.37]:[-.23,.23])){
   const xx=x+(wide?w*t:0),zz=z+(wide?0:d*t)
   grove.plant(xx,.442,zz,1.57+r()*.67,3.4+r()*1.72,1)
  }
 }
 for(const x of [41.85,55.75])for(const z of [16.13,24.27]){
  for(const u of [-1,1])block(dark,x+u,.15,z,.093,.3,.42)
  for(let i=0;i<5;i++)block(0xbf8864,x,.47,z-.2+.101*i,2.54,.026,.088)
 }
 for(const x of [44.98,52.62])for(const z of [16.65,23.75]){
  post(dark,x,.33,z,.11,.65,.11)
  strip(0xffc47a,x,.612,z,.128,.12,.128)
  post(dark,x,.695,z,.145,.065,.145)
 }
 grove.finish();kit.finish()
}

// One continuous UV strip, so the white paint follows each bend.
function track(g,r){
 const tex=canvas(1024,256,(c,w,h)=>{
  c.fillStyle='#454d54';c.fillRect(0,0,w,h)
  for(let i=0;i<27000;i++){
   c.fillStyle=i%2?'#d5e2e632':'#10161752';c.fillRect(w*r(),h*r(),1.7,1.8)
  }
  for(const j of [0,1]){
   c.fillStyle='#efece1';c.fillRect(0,j*(h-7),w,7)
   for(let k=0;k<16;k++){
    c.fillStyle=k%2?'#dccfbd':'#bd5341';c.fillRect(k*64,j*(h-14),64,14)
   }
  }
  c.fillStyle='#d8d6c8'
  for(let i=0;i<4;i++)c.fillRect(i*256,125,99,6)
 })
 tex.wrapS=T.RepeatWrapping
 const p=[],uv=[],ix=[],radius=2.67
 let distance=0,prev
 function edge(x,z,nx,nz){
  const i=p.length/3
  if(prev){
   distance+=Math.hypot(x-prev[0],z-prev[1])
   ix.push(i-1,i-2,i,i+1,i-1,i)
  }
  for(const sign of [-1,1]){
   p.push(x+sign*1.07*nx,.111,z+sign*1.07*nz)
   uv.push(distance,(sign+1)/2)
  }
  prev=[x,z]
 }
 for(let i=0;i<=4;i++){
  const x=i%4===0||i===1?1.5+radius:105.5-radius
  const z=i%4===0||i===3?40.37-radius:1.5+radius
  for(let k=0;k<=(i===4?0:12);k++){
   const t=pi*(i+1+k/12)*.5,nx=Math.cos(t),nz=Math.sin(t)
   edge(x+radius*nx,z+radius*nz,nx,nz)
  }
 }
 tex.repeat.x=30/distance
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 g.add(new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,roughness:.92})))
 // Distance marks follow the measured centreline from the finish near the farm.
 const straight=104-radius*2,deep=38.87-radius*2,arc=pi*radius/2
 const start=75.2,left=start-1.5-radius+arc
 const top=left+deep+arc
 for(const [text,x,z,a] of [['FINISH',start,40.37,pi/2],['100 m',1.5,40.37-radius-100+left,0],
  ['200 m',105.5-radius-(top+straight-200),1.5,-pi/2]]){
  const goal=text==='FINISH'
  const decal=canvas(512,512,(c,w,h)=>{
   c.fillStyle='#454c51';c.fillRect(0,0,w,h)
   c.fillStyle='#fcfbee';c.textAlign='center';c.font='italic 900 128px Arial'
   c.fillText(text,w/2,goal?402:327,460)
   if(goal){
    for(let j=0;j<4;j++)for(let k=0;k<12;k++){
     c.fillStyle=(j+k)%2?'#1e2226':'#fffaf0'
     c.fillRect(k*w/12,j*w/12,w/12+1,w/12+1)
    }
   }else{
    c.fillRect(0,32,w,15);c.fillRect(0,454,w,15)
   }
  })
  plane(g,decal,x,.126,z,1.87,2.05,a)
 }
}

function meshFence(g,{block}){
 const wire=canvas(128,128,(c,w)=>{
  c.strokeStyle='#849695';c.lineWidth=5
  c.beginPath();c.moveTo(0,0);c.lineTo(w,w);c.moveTo(w,0);c.lineTo(0,w);c.stroke()
 })
 wire.wrapS=wire.wrapT=T.RepeatWrapping;wire.repeat.set(73,17)
 const screens=[]
 for(const [x,z,w,yaw] of courtSides){
  const [xx,zz]=courtPoint(x,z)
  screens.push([xx,1.879,zz,w,3.3,1,yaw])
 }
 row(g,new T.PlaneGeometry(),new T.MeshLambertMaterial({map:wire,side:T.DoubleSide,alphaTest:.25}),screens)
 const [x,z]=courtPoint(-5.195,0)
 for(let i=0;i<12;i++){
  const t=pi*i/6
  block(0xfff3dc,x+.19*Math.cos(t),3.025,z+.19*Math.sin(t),.015,.422,.014,pi/2-t,.27)
 }
 for(let i=0;i<3;i++){
  const [u,v]=courtPoint(-5.453,.29*(i-1))
  block(0xf4ecdf,u,3.499,v,.017,.407,.036,courtAngle)
 }
}

function farm(g,kit,r,grove){
 const {block,post,add}=kit
 const tomato=new T.SphereGeometry(.5,7,5)
 const c=Math.cos(.325),s=Math.sin(.325)
 for(let i=0;i<9;i++){
  const x=53.85+i*2.13,z=35.81
  const at=(u,v)=>[x+c*u+s*v,z+c*v-s*u]
  for(const side of [-1,1]){
   const [xx,zz]=at(.568*side,0)
   block(0xb49069,xx,.54,zz,.111,.083,4.76,.325)
   for(const t of [-2.19,0,2.19]){
    const [u,v]=at(.61*side,t)
    block(dark,u,.315,v,.088,.46,.101,.325)
   }
  }
  for(let j=0;j<8;j++){
   const [u,v]=at((j%2-.5)*.43,1.9-.55*j)
   const tall=i%3===1
   grove.plant(u,.54,v,.288+.102*r(),tall?.91+.3*r():.31+.28*r(),i%3===2?2:0)
   if(tall){
    post(0xa28361,u,.98,v,.028,1.27,.029)
    for(let k=0;k<4;k++){
     const t=pi*k/2+.34
     add(tomato,k%3?0xd7432b:0xe09937,u+.227*Math.cos(t),.89+.38*r(),v+.227*Math.sin(t),.096,.1,.096)
    }
   }
  }
 }
 const labels=canvas(768,148,(c,w,h)=>{
  c.fillStyle='#345240';c.fillRect(0,0,w,h)
  c.fillStyle='#f9e9bb';c.font='bold 79px "Malgun Gothic", sans-serif';c.textAlign='center'
  c.fillText('하 늘 N 밭',w/2,105)
 })
 panel(g,labels,61.9,1.47,38.75,2.04,.392)
 for(const x of [61.07,62.73])block(0x815f43,x,.835,38.69,.068,1.62,.074)
}

function walkRoof(g){
 const r=random(31044),kit=batch(g),grove=riverGroves(g),{block,post}=kit
 track(g,r)
 farm(g,kit,r,grove)
 meshFence(g,kit)
 for(const [x,z,w,d] of [[12.4,35.7,7,3.12],[19.6,35.7,7,3.12],[26.8,35.7,7,3.12],
   [23.9,6.12,5.1,5.16],[30.3,6.12,5.1,5.16],[76.7,6.12,5.1,5.16]]){
  for(let i=0;i<9;i++)grove.plant(x+w*(r()-.5)*.89,.66,z+d*(r()-.5)*.81,.52+.49*r(),.45+.45*r())
  grove.plant(x,.66,z,1.2,2.45+1.13*r(),1)
 }
 for(const [x,z,w,a] of [[53.5,.23,106.52,0],[53.5,41.64,106.52,0],[.23,20.935,41.4,pi/2],[106.77,20.935,41.4,pi/2]]){
  const n=Math.ceil(w/2.5)
  for(let i=0;i<=n;i++){
   const u=w*(i/n-.5)
   post(steel,x+Math.cos(a)*u,.746,z-Math.sin(a)*u,.074,1.18,.074)
  }
  for(const h of [.49,.85,1.34])block(steel,x,h,z,w,.046,.063,a)
 }
 grove.finish();kit.finish()
}

export function terraceWest(parent,buildings){
 for(const {site,a,b} of buildings){
  if(site!=='nc'&&site!=='nexon')continue
  const nc=site==='nc',root=group(parent,a,nc?46.15:42.6,b)
  root.name=nc?'엔씨 12층 하늘정원 · 라이브러리':'넥슨 옥상 산책로 · 농구장 · 하늘N밭'
  root.userData.range=nc?132:174
  if(nc)skyCourt(root)
  else walkRoof(root)
 }
}
