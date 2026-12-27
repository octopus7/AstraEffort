// Station square and Hyundai, interpreted from Kakao Skyview
// https://kko.to/hjLnogaJ0i and https://kko.to/uEPwo7XCTL.
// Keep the aerial silhouettes. The internal construction, colours and heights
// of the equipment are approximations fitted to the existing OSM shells.
// Coordinates for both the visible furniture and its step surfaces.
const tau=2*Math.PI
export const skyLawn={x:55,z:285,w:25,d:21,y:.214}
export const skySeats=[-1,1].flatMap(s=>[0,1,2].map(j=>
 [55+s*(8.69+.49*Math.sin(4*j)),277+j*7.8+(s<0?1.2:0),j]))
export const voostPots=[-1,1].flatMap(sign=>[0,1,4,5,6].map(i=>
 [-122+sign*(4.14+i*2.35),148.44+.28*Math.cos(i*2)]))
export function stationRoofs({buildings,unit,box,cylinder,deck}){
 const trim=0xc7cbca,metal=0x95a4a6,slate=0x364953,glass=0x224451
 const lawn=0x78805b,concrete=0xa6aaa5
 const line=(col,y,a,b,w,h)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1]
  box(col,(a[0]+b[0])/2,y,(a[1]+b[1])/2,Math.hypot(dx,dz)+.04,h,w,-Math.atan2(dz,dx))
 }
 const edge=(col,y,path,w=.24,h=.18)=>{
  for(let i=1;i<path.length;i++)line(col,y,path[i-1],path[i],w,h)
 }
 const ring=(x,z,r,y)=>{
  const path=Array.from({length:33},(_,i)=>[x+r*Math.cos(i*Math.PI/16),z+r*Math.sin(i*Math.PI/16)])
  edge(trim,y,path,.38,.23)
 }
 // The two long roofs share the curved outside edge but have different
 // south plant strips, photovoltaic banks and pad offsets.
 function north(h,east){
  const X=u=>east?101-u:u-138
  const u=(x,z,w,d,height,kind,tint)=>unit(X(x),z,h,w,d,height,kind,0,tint)
  const path=points=>points.map(([x,z])=>[X(x),z])
  edge(metal,h+.19,path([[18,-28],[18.5,-38],[17,-50],[14,-58],[8,-67],
   [4,-76],[2,-85],[2,-93],[4,-101],[8,-109],[13,-115],[20,-120],
   [28,-123.5],[36,-125],[44,-125.1],[52,-124.4],[62,-122],[69,-119],[76,-115]]),.38,.3)
  const blue=east?0x243e52:0x284656
  for(const p of [[39,-120.8,25,3.1],[39,-117.3,36,2.65],[26,-111.8,16,6],[46,-111.8,7,6],
   [56,-111.8,10,6],[14,-105.9,9,4],[29,-105.9,19,4],[53,-105.9,13,4],[68,-105.9,15,4],
   [10.5,-98.6,10,5.9],[13,-91.5,19,6.4],[13,-84.2,19,6.4]]){
   u(...p,.38,'solar',blue)
  }
  if(east){
   u(36,-111.8,3.2,6,.38,'solar',blue)
   u(69,-111.8,10,6,.38,'solar',blue)
   u(9,-41.6,8,23,1.05,'vent',0x747f7f)
   for(let i=0;i<4;i++)u(17.5,-33.5-i*3.7,3.4,3.4,1.32,'fan')
  }else{
   u(37.2,-111.8,3.7,6,.38,'solar',blue)
   u(14.8,-77.1,15.4,6.3,.38,'solar',blue)
   u(16.7,-70.7,11.6,5.4,.38,'solar',blue)
   u(82,-113.3,6.7,10,1.3,'vent')
   u(82,-123.3,6.8,7.6,2.9,'plant')
   u(8,-41,13.8,17,.22,'garden',lawn)
  }
  // Low dark glazed strip with raised lozenge lights between the two banks.
  const end=east?85:73,mid=(25+end)*.5
  box(0x1e323b,X(mid),h+.15,-79.4,end-25,.3,16)
  for(const k of [-1,0,1]){
   const x=mid+k*(end-25)*.303,z=-79.4+(k===0?2.15:-2.1)
   const w=(end-25)*.138
   const outline=path([[x-w,z],[x,z-2.1],[x+w,z],[x,z+2.1],[x-w,z]])
   edge(0x819b9e,h+.38,outline,.2,.15)
   for(let i=-4;i<=4;i++)box(i%2?0x4e747b:0x557d82,X(x+w*i/5),h+.325,z,w*.201,.05,4.1*(1-Math.abs(i)/5))
  }
  for(const sign of [-1,1]){
   const z=-79.4+sign*17.55
   const start=east&&sign===-1?27:29
   const stop=east?81:71
   box(0x536163,X((start+stop)/2),h+.055,z,stop-start+6,.11,12.6)
   const fanX=east?49:61
   for(let i=-1;i<=1;i++)u(fanX+i*3.9,z,3.7,6.1,2.36,'fan')
   for(const x of (east?[32,66,76]:[34,46])){
    u(x,z+sign*2,6.2,6.5,2.92,'plant',0xadb3b0)
    // Paired metal risers bend around the plant bases. Keep a clear lane
    // along the glass strip and between separate banks.
    for(const k of [-1,1]){
     const center=x+k*1.48
     box(metal,X(center),h+.68,z-2.5*sign,1.33,1.36,3)
     box(trim,X(center),h+1.41,z-2.5*sign,1.43,.11,2.73)
     deck(X(center),z-2.5*sign,1.36,3,h,h+1.46)
    }
   }
   u(fanX,z-4.85*sign,12.3,1.45,1.19,'vent',0x748786)
  }
  const px=east?48:32
  box(trim,X(px),h+.072,-42,23,.144,22)
  box(east?0xb6bfbd:0x9aaeb5,X(px),h+.158,-42,22.5,.044,21.5)
  unit(X(px),-42,h+.18,8.65,8.65,.074,'pad',Math.PI/2,0x738f94)
  u(east?71:57,-42,east?20:24,21,.25,'garden',lawn)
 }

 // The south atria are round with a fan of oblique bays on the plaza side.
 // A low, continuous surface lets a runner traverse the mullions.
 function south(h,east){
  const cx=east?61:-109,cz=east?52.5:59.6,r=east?15.4:18.1
  const x0=east?33:-111
  for(let i=0;i<5;i++){
   const x=x0+i*7.39
   unit(x,33.45,h,7.05,7.24,2.52,'vent',0,i%2?0xa9b1b1:0xbec5c1)
   for(let j=-1;j<=1;j++)box(metal,x+1.83*j,h+2.51,33.45,.15,.065,6.68)
  }
  const padZ=east?48.2:49.5
  cylinder(east?0xb0a48b:0x797c63,cx,h+.053,cz,r*2,.106,r*2)
  ring(cx,cz,r,h+.193)
  if(!east)cylinder(0x9aabab,cx,h+.13,padZ,19.55,.05,19.55)
  unit(cx,padZ,h+.165,8.6,8.6,.066,'pad',Math.PI/2,east?0x917f68:0x6f8990)
  const corners=east?[[20.8,56],[55,70],[53,79.8],[17.4,72.5]]:[[-108,78.8],[-74.9,58.3],[-72.8,73.6],[-108,83.2]]
  const [a,b,c,d]=corners
  const mix=(u,v,k)=>[u[0]+k*(v[0]-u[0]),u[1]+k*(v[1]-u[1])]
  for(let i=0;i<8;i++){
   const v=(i+.5)/8
   line(glass,h+.089,mix(a,b,v),mix(d,c,v),4.68,.14)
  }
  for(let i=0;i<=5;i++)line(trim,h+.205,mix(a,b,i/5),mix(d,c,i/5),.35,.15)
  for(let i=0;i<=4;i++)line(trim,h+.214,mix(a,d,i/4),mix(b,c,i/4),.27,.14)
  if(east){
   unit(88.9,54.7,h,11.4,35.4,.28,'solar',0,0x405965)
   unit(75,77.55,h,39,10,.28,'solar',-.191,0x405965)
   unit(81,46.4,h,3,15,1.4,'vent')
   unit(77.1,33.5,h,10,5,2.16,'plant')
   unit(34.8,49.8,h,20,18,.25,'garden',0x5a6744)
   for(const z of [49.6,56.5])cylinder(0x495f40,39,h+.32,z,3.1,.23,3.1)
  }else{
   unit(-134.2,48.6,h,10.9,37.3,.28,'solar',0,0x36535f)
   unit(-124,34.7,h,8.86,8,.28,'solar',0,0x36535f)
   unit(-87,43.4,h,16.6,4.35,1.3,'vent')
   unit(-134,74.9,h,10.6,12.5,2.45,'plant')
   for(let i=0;i<4;i++)unit(-136+i*6.56,85-i*1.1,h,5.2,4,1.68,'fan')
  }
 }

 function store(b){
  const {h,a,id}=b
  // The low linking terrace is a separate parcel between the three wings.
  if(id==='store'){
   box(0x536364,39,h+.055,175,20,.11,86)
   for(const z of [149,168,187,206]){
    cylinder(slate,39,h+.13,z,8,.15,8)
    cylinder(0x608590,39,h+.245,z,7.6,.09,7.6)
   }
   unit(19,197,h,14,15,2.7,'vent')
   unit(17,211,h,13,9,.28,'garden')
  }else if(a===6.5){
   unit(17.3,147.8,h,17.8,30,.25,'garden',0,0x6d7852)
   unit(17.3,144.5,h+.25,5,24,3.64,'plant')
   unit(17.3,172.5,h,18.4,12,.88,'solar')
  }else if(a===50.5){
   unit(72.5,145,h,30,11,2.17,'plant')
   for(let i=0;i<5;i++)unit(72.5,155.48+i*5.21,h,38,4.88,.72,'solar',0,0x3f5f6e)
   unit(79.5,194,h,10,22,2.89,'vent')
   for(const z of [187,196,205])unit(63,z,h,8,7.7,2.86,'fan')
  }else{
   // South wing with two rows of equipment north of the garden.
   deck(39.08,127.8,20.3,4.42,5.691,6.141)
   deck(16.88,128.4,17.49,3.32,5.535,5.825)
   unit(19,244,h,15,20,.68,'solar')
   for(const z of [237.6,248.2]){
    box(metal,61,h+1.6,z,49,3.2,6.75)
    for(let i=0;i<14;i++)cylinder(slate,38.25+3.5*i,h+3.26,z,3.1,.15,3.1)
    deck(61,z,49,6.75,h,h+3.2)
   }
   unit(58,258,h,45,8,3.25,'plant')
   // Sky Garden at the south end. The birches and garden court are drawn
   // separately in terraceStation. Leave the central lawn uninterrupted.
   box(0xc6beaf,55,h+.06,281.8,37,.12,34.5)
   const {x,z,w,d,y}=skyLawn
   box(0x709049,x,h+.15,z,w,.09,d)
   deck(55,281.8,37,34.5,h,h+.12)
   deck(x,z,w,d,h,h+y)
   deck(55,273.42,31.5,1.57,h,h+.189)
   for(const [u,v,j] of skySeats){
    deck(u,v,1.39,1.39,h,h+1.037)
    for(let k=0;k<3;k++){
     const a=k*tau/3+j*.91
     deck(u+1.32*Math.sin(a),v+1.32*Math.cos(a),.59,.59,h,h+.76)
    }
   }
   for(const side of [-1,1]){
    for(const v of [275,282,289,295.2])deck(55+side*15.05,v,.6,2.9,h,h+.653)
    deck(55+side*18.49,284.5,.1,29.8,h,h+3.83)
    deck(55+side*5.76,271.5,.19,.19,h,h+3.3)
   }
   deck(55,298.4,35,.12,h,h+2.3)
   deck(55,270,12.1,3.53,h+3.2,h+3.49)
   for(let i=0;i<21;i++){
    const f=(i-10)/10.5,z=265.07+3.65*(1-f*f)
    deck(55+16.8*f,z,1.6,.57,h,h+6.26,Math.atan(3.65/8.4*f))
   }
   for(const x of [38.25,71.75]){
    box(0xbcb3a5,x,h+.33,284.6,2.7,.54,25.5)
    deck(x,284.6,2.7,25.5,h,h+.6)
   }
   unit(84,279,h,7,31,2.68,'vent')
  }
 }
 // The hotel calls the terrace 19F. The 18-storey shell corresponds
 // to OSM way 1306729813 at Pangyoyeok-ro 146beon-gil 2.
 function gravity(h){
  deck(-122.25,142.1,12.4,2.91,4.47,4.69)
  for(const s of [-1,1])deck(-122.25+s*5.74,141.15,.235,.235,0,4.58)
  deck(-131.3,142.1,4.84,2.48,0,.22)
  deck(-131.38,142.09,2.66,1.74,0,2.7)
  box(0x584639,-122,h+.078,158,39,.156,27.7)
  deck(-122,158,39,27.7,h,h+.156)
  box(0x313738,-122,h+2.46,163.48,25.4,4.6,17.18)
  box(0x62696a,-122,h+4.858,163.48,25.77,.196,17.63)
  deck(-122,163.48,25.77,17.63,h,h+4.956)
  unit(-124,165.4,h+4.956,12.5,7,1.4,'solar')
  unit(-114,166,h+4.956,4.7,7.5,1.19,'vent')
  for(const x of [-139.6,-104.4]){
   box(0x2f4340,x,h+1.55,155,3.6,2.8,.52)
   deck(x,155,3.6,.52,h,h+2.95)
  }
  deck(-122,144.31,38.77,.1,h,h+1.35)
  deck(-122,154.6,31.8,.64,h,h+4.59)
  for(const [x,z] of voostPots)deck(x,z,.7,.7,h,h+1.65)
  for(const x of [-140.51,-103.49])deck(x,155,1.59,19.6,h,h+1.48)
  // Use strips to approximate the curved footprint of the western pod.
  for(let j=-4;j<=4;j++){
   const span=2*Math.sqrt(2.36**2-(.525*j)**2)
   deck(-132+.525*j,152.18,.526,span,h,h+1.68+.41*span)
  }
  deck(-112.65,152.18,5.94,4.64,h,h+3.49)
 }
 for(const b of buildings){
  if(b.site==='kakao'||b.site==='tech')north(b.h,b.site==='tech')
  else if(b.site==='alpha'||b.site==='kraft')south(b.h,b.site==='kraft')
  else if(b.a===-142.5&&b.b===143.5)gravity(b.h)
  else if(b.a>=-6&&b.c<=95&&b.b>=129&&b.d<=304)store(b)
 }
}
