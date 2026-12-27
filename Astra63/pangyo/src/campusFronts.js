import * as T from 'three'
import {batch,canvas,group,panel} from './kit.js'
import {campusSite} from './roofCampus.js'

// Elevations follow the mapped walls. Reveals, offsets, lettering sizes and
// planting are estimates from the street photographs. The lobby recesses are
// compressed to keep the glass, traversable roof and ground footprint intact.
const silver=0xc8cfd1,steel=0x819196,ink=0x233542,black=0x16232c

// Local u goes to the viewer's right, v out towards the viewer. One batch of
// opaque fittings and one sheet of coloured panes per campus.
function elevations(g,kit){
 const xyz=[],rgb=[]
 function face(x,z,endX,endZ){
  const w=Math.hypot(endX-x,endZ-z),a=(endX-x)/w,b=(endZ-z)/w,angle=Math.atan2(-b,a)
  const pt=(u,y,v)=>[x+u*a-b*v,y,z+u*b+a*v]
  const bar=(col,u,y,v,l,h,d,tilt=0)=>kit.block(col,...pt(u,y,v),l,h,d,angle,0,tilt)
  const light=(col,u,y,v,l,h,d,tilt=0)=>kit.strip(col,...pt(u,y,v),l,h,d,angle,0,tilt)
  const post=(col,u,y,v,d,h)=>kit.post(col,...pt(u,y,v),d,h,d)
  function pane(col,u,y,v,l,h){
   const tint=new T.Color(col)
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
    xyz.push(...pt(u+i*l/2,y+j*h/2,v))
    rgb.push(tint.r,tint.g,tint.b)
   }
  }
  function sign(texture,u,y,v,l,h){
   const label=panel(g,texture,...pt(u,y,v),l,h,angle)
   Object.assign(label.material,{side:T.FrontSide,transparent:true,depthWrite:false})
   label.renderOrder=2
  }
  return {w,pt,bar,light,post,pane,sign}
 }
 function finish(){
  kit.finish()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.28,depthWrite:false})))
 }
 return {face,finish}
}

function doors({bar,light,pane},center,n){
 const width=n*1.26
 bar(ink,center,2.94,.12,width+.42,.34,.28)
 bar(silver,center,2.97,.28,width+.36,.21,.077)
 light(0xffdea4,center,2.803,.26,width,.025,.038)
 for(let j=0;j<=n;j++){
  const u=center-width/2+j*1.26
  bar(silver,u,1.41,.179,(j===0||j===n)?.15:.065,2.82,.16)
  if(j===n)break
  pane(j%2?0x59818d:0x304453,u+.63,1.406,.113,1.22,2.8)
  bar(steel,u+.63,.13,.204,1.21,.13,.09)
  bar(0xc0cccc,u+.63,1.52,.198,1.19,.055,.034)
  const x=u+(j%2?.15:1.11)
  bar(silver,x,1.19,.344,.043,.83,.04)
  for(const y of [.82,1.57])bar(steel,x,y,.263,.046,.04,.17)
 }
}

// Current white channel letters, paired corner views and the square vents
// within every third vertical bay:
// https://inside.nhn.com/brand_/content/2025/202505091505451.jpg
// https://inside.nhn.com/ko_/pr/boardImage/2025/202508120811141.jpg
function nhnLetters({w,bar,light},h){
 const y=h-1.99
 for(const i of [-1,0,1]){
  const x=w-7.35+i*2.87
  const stroke=(u,l,height,angle=0)=>{
   bar(black,u,y,.302,l+.049,height+.047,.29,angle)
   light(0xe5f2ff,u,y,.465,l,height,.05,angle)
  }
  for(const s of [-1,1])stroke(x+.659*s,.395,1.78)
  if(i===0)stroke(x,1.19,.39)
  else stroke(x,.417,1.96,.749)
 }
}

// https://inside.nhn.com/ko_/content/2026/202604030909591.jpg
// https://cdn.forbeskorea.co.kr/news/photo/202007/20200727_1_330811.jpg
function museum(face,{p,h}){
 const [a,b,c,,e,d,f]=p
 const north=face(c,b,a,b),east=face(e,d,c,b),south=face(f,d,e,d),west=face(a,b,f,d)
 const pitch=(h-6.83)/9,base=5.52+pitch,mid=(base+h)/2
 const blue=[0x296782,0x8fc8d1,0x145686,0x8cb6b8,0x518fa0,0x86b7cb]
 for(const wall of [north,east,south,west]){
  const {w,bar,pane,light}=wall,n=Math.round(w/1.79),dx=w/n
  bar(ink,w/2,base,.135,w+.45,.34,.48)
  bar(steel,w/2,base-.18,.276,w+.58,.05,.22)
  bar(silver,w/2,h-.119,.087,w+.29,.115,.28)
  for(let i=0;i<=n;i++){
   const x=i*dx
   bar(ink,x,mid,.103,.078,h-base,.145)
   if(i===n)break
   const u=x+.5*dx
   for(let j=0;j<8;j++){
    const y=base+j*pitch
    // The glass louvres have different positions behind each window.
    pane(blue[(5*i+7*j+Math.floor(i/4))%6],u,y+pitch*.5,.049,dx-.06,pitch-.1)
    if(i%3===1&&j<7){
     bar(black,u,y+pitch*.542,.144,dx,.134,.127)
     bar(ink,u,y+pitch*.844,.133,dx,.058,.084)
    }
   }
   if(i%3===1)bar(steel,u,h-1.76,.132,.078,2.99,.104)
  }
  for(let j=0;j<8;j++){
   const y=base+j*pitch
   bar(black,w/2,y+.07,.121,w,.089,.14)
   bar(ink,w/2,y+.694,.121,w,.061,.088)
  }
  // Warm timber slatted soffit, square concrete pilotis and downlights.
  const deep=wall===north?2.64:1.04,count=wall===north||wall===south?8:6
  bar(0x48392c,w/2,base-.257,deep*.5,w+.04,.134,deep)
  for(let j=0;j<Math.round(deep/.214);j++)
   bar(0x875634,w/2,base-.361,.117+j*.214,w,.118,.105)
  for(let i=0;i<count;i++){
   const x=2.18+(w-4.36)*i/(count-1)
   bar(0xd3cfc1,x,(base-.35)/2,deep-.49,.858,base-.35,.83)
   bar(0xa4a095,x,.167,deep-.49,.89,.334,.86)
   for(const side of [-1,1])light(0xffddac,x+side*1.26,base-.422,deep*.57,.128,.041,.128)
  }
  if(wall===north||wall===east)nhnLetters(wall,h)
 }
 doors(north,40.2,6)
 // The orange bicycle store wraps the west corner of the forecourt. Keep
 // the lettering on its long side so it is readable along the west walk.
 const ochre=0xf6a10b
 west.bar(ochre,5.56,1.73,.597,6.96,3.46,1.31)
 for(let j=1;j<4;j++)west.bar(0xb26c15,2.08+j*1.74,1.73,1.26,.019,3.46,.025)
 for(const y of [1.22,2.61])west.bar(0xaf6616,5.56,y,1.264,6.96,.017,.018)
 west.sign(canvas(1024,208,c=>{
  // Bent white neon tubes separated at the corners.
  c.strokeStyle='#fffbe7';c.shadowColor='#84450b';c.shadowBlur=5;c.shadowOffsetY=6
  c.lineWidth=6;c.lineJoin='round'
  const paths={
   B:'M1 185V22H22Q81 22 64 77Q60 94 35 99Q75 106 69 152Q67 185 28 185H13',
   I:'M34 22V185',K:'M0 22V185M66 22L10 102L71 185',
   E:'M70 22H0V87M70 185H0V104H56',H:'M0 22V185M70 22V185M8 104H62',
   A:'M0 185L34 22L70 185M18 136H48',N:'M0 185V22L70 185V22',
   G:'M69 78Q69 21 36 21Q0 21 0 96Q0 185 36 185Q69 185 69 116H42',
   R:'M0 185V22H24Q70 22 70 69Q70 115 24 115H9M35 116L73 185'
  }
  c.translate(13,0)
  for(const char of 'BIKE HANGER'){
   if(paths[char])c.stroke(new Path2D(paths[char]))
   c.translate(char===' '?34:99,0)
  }
 }),5.56,1.944,1.303,6.33,1.278)
}

// The north wing has only the SK mark up high. The lower, east-facing
// aluminium panels carry the English signature including "chemicals".
// https://www.skchemicals.com/imgup/news/2025-05-08.jpg
function skMark(full){
 return canvas(full?800:340,300,c=>{
  c.shadowColor='#0a1623a8';c.shadowBlur=7;c.shadowOffsetY=9;c.shadowOffsetX=-5
  c.fillStyle='#ed1626'
  c.font='900 152px Arial, sans-serif'
  c.fillText('SK',14,274,189)
  if(full){
   c.font='bold 108px Arial, sans-serif'
   c.fillText('chemicals',227,273,557)
  }
  c.beginPath();c.moveTo(154,159)
  c.bezierCurveTo(133,125,130,57,151,16)
  c.bezierCurveTo(157,4,185,22,202,36)
  c.bezierCurveTo(223,53,221,84,209,102)
  c.bezierCurveTo(188,112,167,130,154,159);c.fill()
  c.fillStyle='#ff7105'
  c.beginPath();c.moveTo(163,162)
  c.bezierCurveTo(194,112,245,78,273,95)
  c.lineTo(326,139);c.bezierCurveTo(329,151,281,180,228,184)
  c.bezierCurveTo(199,184,178,173,163,162);c.fill()
  c.fillStyle='#ad1923';c.shadowColor='transparent'
  c.beginPath();c.moveTo(184,169);c.quadraticCurveTo(224,130,252,129)
  c.quadraticCurveTo(230,151,222,182);c.fill()
 })
}

// https://www.aurum.re.kr/Bits/BuildingDoc.aspx?mm=4&num=4433&ss=1
// Five open storeys over the double-height ribbon of glazing. Alternating
// planted ledges, metal nosings, round supports and clear guards.
function balconies({w,bar,pane,post,pt},kit,base,step){
 const foliage=new T.IcosahedronGeometry(.5,0)
 for(const u of [1.14,8.45,18.92])
  post(0xb4bcc0,u,(base+5*step+10)/2,.73,.76,base+5*step-10)
 for(let j=0;j<=5;j++){
  const y=base+j*step
  bar(ink,w/2,y-.155,.957,w,.47,1.95)
  bar(silver,w/2,y-.094,1.958,w+.16,.526,.1)
  bar(steel,w/2,y-.029,2.011,w+.125,.059,.039)
  if(j===5)continue
  pane(0x9cc5cd,w/2,y+.647,1.77,w,.907)
  bar(silver,w/2,y+1.104,1.77,w,.062,.09)
  if(j%2===0){
   bar(0x586065,w/2,y+.371,1.29,w-.54,.36,.61)
   for(let i=0;i<29;i++){
    const ht=.37+.37*Math.cos(i*8.22+j)**2
    kit.add(foliage,[0x456040,0x586b47,0x6b764b][i%3],
     ...pt(.69+i*(w-1.38)/28,y+.485+ht/2,1.26),.83,ht,.56,i*.67)
   }
  }
 }
 for(let i=0;i<=4;i++)bar(silver,i*w/4,base+2.5*step,1.949,(i===0||i===4)?.187:.095,step*5+.39,.182)
 // Lower terrace above the aluminium plinth, visible below the five
 // narrower balconies when approaching along the cross street.
 bar(steel,w/2,10.48,.49,w,.16,1.12)
 bar(silver,w/2,11.31,.974,w,.052,.062)
 pane(0x98c2c4,w/2,10.932,.968,w,.76)
 for(let j=0;j<37;j++){
  const ht=.58+.59*Math.sin(j*1.8)**2
  kit.add(foliage,j%2?0x4c6244:0x6e8056,
   ...pt(.46+j*(w-.92)/36,10.57+ht/2,.594),.681,ht,.531,j)
 }
}

function ecoLab(face,kit,{p,h}){
 const walls=[]
 for(let j=0;j<p.length;j+=2){
  const i=(j+2)%p.length
  const wall=face(p[j],p[j+1],p[i],p[i+1])
  walls.push(wall)
  const {w,bar}=wall
  bar(steel,w*.5,h-.184,.106,w+.14,.25,.247)
  for(let k=0;k<8;k++)bar(ink,w*.5,5.52+k*(h-6.83)/8+.75,.07,w,.055,.092)
 }
 // Mapped corners start at the north-west, wrapping around the south
 // research wing before returning through the east entrance court.
 const [south,labEnd,inner,entry]=walls.slice(5,9)
 const [east,north]=walls.slice(10)
 const step=(h-6.83)/8,base=5.52+3*step
 balconies(east,kit,base,step)
 // Solid aluminium returns over a glazed lobby. The two end walls have
 // different heights and joint patterns.
 function cladding({w,bar},top,columns){
  const low=4.08
  bar(steel,w*.5,(top+low)/2,.162,w,top-low,.37)
  for(let i=0;i<columns;i++)for(const j of [0,1]){
   const half=(top-low)/2
   bar((i+j)%4?0xd7dbdb:0xcbd2d3,w*(i+.5)/columns,low+(j+.5)*half,.36,w/columns-.04,half-.034,.067)
  }
 }
 cladding(east,10.53,14)
 cladding(labEnd,13.2,13)
 for(const i of [1,4,6,10,11])
  labEnd.bar(0x91a6b9,labEnd.w*(i+.5)/13,i%2?10.63:6.73,.402,.245,4.91,.054)
 for(const u of [1.9,8.23,14.56,19.6])labEnd.post(silver,u,2.04,.49,.72,4.08)
 east.sign(skMark(true),17.33,9.33,.455,4.33,1.62)
 // Long north elevation with an asymmetric projecting frame. A dark strip
 // of reflected sky separates the overhang and the sill of the top recess.
 const {w,bar,pane,sign}=north
 bar(silver,w/2,base-.18,.502,w+.22,.326,1.185)
 bar(steel,w/2,base+.07,.23,w+.15,.21,.68)
 bar(silver,w/2,10.068,.34,w,.949,.82)
 for(let i=0;i<=45;i++){
  const u=w*i/45
  bar(0x536570,u,13.69,.236,.121,6.36,.413)
  if(Math.abs(u-32.15)<2.8)bar(steel,u,6.697,.089,.066,5.8,.192)
  else bar(steel,u,4.8,.089,.066,9.6,.192)
 }
 bar(silver,.054,(base+h)*.5,.484,.176,h-base,.986)
 bar(silver,w-1.54,(base+h)*.5,.383,3.16,h-base,.82)
 bar(steel,w*.573,h-.64,.67,w*.86,.86,1.42)
 bar(ink,w*.569,h-8.28,.738,w*.795,.389,1.47)
 bar(silver,w*.569,h-8.28,1.48,w*.795,.163,.046)
 pane(0x31486d,w*.567,h-4.51,.14,w*.785,6.81)
 sign(skMark(false),6.61,h-2.54,.53,3.48,3.08)
 // Recess between the wings, facing east. A shallower canopy serves
 // the second set of doors on the long north frontage.
 for(const [wall,x,count] of [[entry,entry.w*.5,6],[north,32.15,4]]){
  doors(wall,x,count)
  const l=count*1.26+1.43
  wall.bar(0x829dab,x,3.791,1.065,l,.113,2.22)
  wall.bar(silver,x,3.812,2.206,l+.138,.13,.133)
  for(let i=0;i<=5;i++){
   const a=x+l*(i/5-.5)
   wall.bar(silver,a,3.681,1.08,.108,.144,2.19)
   wall.light(0xffdfa5,a,3.589,1.618,.068,.038,.324)
  }
 }
 // The research wing has bright vertical blades and groups of louvres.
 for(let i=0;i<=36;i++)south.bar(silver,7.2+i*1.77,21.71,.237,.126,23.7,.491)
 for(let j=0;j<6;j++){
  const y=9.33+step*(j+.939)
  south.bar(ink,39.06,y,.26,63.72,.273,.504)
  for(const dy of [-.08,.08])south.bar(0x536674,39.06,y+dy,.546,63.72,.054,.106)
 }
 south.bar(silver,39,9.342,.255,78,.657,.725)
 for(let i=0;i<9;i++)south.post(0xc0c6c8,3+9*i,2.77,.53,.84,5.54)
 for(let i=0;i<5;i++)inner.bar(steel,2.45+i*4.35,18.23,.151,.102,36.45,.324)
}

export function campusFronts(parent,buildings){
 for(const b of buildings){
  const campus=campusSite(b)
  if(!campus)continue
  const g=group(parent),kit=batch(g),{face,finish}=elevations(g,kit)
  g.name=campus.nhn?'NHN • Playmuseum facade':'SK chemicals • Eco Lab facade'
  g.userData.range=315
  if(campus.nhn)museum(face,b)
  else ecoLab(face,kit,b)
  finish()
 }
}
