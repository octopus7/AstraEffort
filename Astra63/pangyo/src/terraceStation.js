// Upper terraces seen from the south end of the tour. No source photography
// is embedded. The pavilion sizes, the shrub layout and the lighting are estimates.
import * as T from 'three'
import {batch,group,canvas,glow,panel} from './kit.js'
import {riverGroves} from './foliage.js'
import {skyLawn,skySeats,voostPots} from './roofStation.js'

const tau=2*Math.PI,bronze=0x5e4a36,brass=0xc7985d,light=0xffcd89,ivory=0xeee5d7
const cos=Math.cos,sin=Math.sin
function rig(root,y,name){
 const g=group(root,0,y,0)
 g.name=name;g.userData.range=300
 const kit=batch(g),grove=riverGroves(g),lights=[]
 const glass=new T.MeshStandardMaterial({
  color:0xa7cbdb,transparent:true,opacity:.22,metalness:.29,roughness:.12,
  side:T.DoubleSide,depthWrite:false,envMapIntensity:1.9
 })
 const panes=[]
 function pane(geo,x,y,z,angle=0){
  geo.rotateY(angle).translate(x,y,z)
  panes.push(geo.index?geo.toNonIndexed():geo)
 }
 function beam(color,a,b,width=.045){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)
  kit.block(color,a[0]+dx/2,a[1]+dy/2,a[2]+dz/2,len+.012,width,width,
   -Math.atan2(dz,dx),0,Math.atan2(dy,Math.hypot(dx,dz)))
 }
 function path(color,steps,at,width){
  let a=at(0)
  for(let j=1;j<=steps;j++){
   const b=at(j/steps)
   beam(color,a,b,width);a=b
  }
 }
 function finish(){
  // All terrace glazing in one draw, including the curved dining shell.
  const p=[],n=[]
  for(const geo of panes){
   p.push(...geo.attributes.position.array);n.push(...geo.attributes.normal.array)
   geo.dispose()
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  g.add(new T.Mesh(geo,glass))
  kit.finish()
  grove.finish()
  return lights.map(([x,k,z,cd,r])=>[x,k+y,z,cd,r])
 }
 function paving(x,k,z,w,d,map){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map,roughness:.83}))
  mesh.rotation.x=-Math.PI/2
  mesh.position.set(x,k,z)
  g.add(mesh)
 }
 return {g,...kit,grove,beam,path,pane,lights,paving,finish}
}

function shade(c,x,y,r,tint){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}

// Photographs of the Voost glass dome, with a suspended chandelier,
// upholstered banquette, deck boards and a wall of planting.
// https://grp.josunhotel.com/dining/voost.do
// https://www.shinsegaegroupnewsroom.com/gravity-seoul-pangyo-rooftop-barboost/
function voost(parent,h){
 const {g,block,strip,post,grove,beam,path,pane,lights,paving,finish}=rig(parent,h+.156,'그래비티 조선 · 부스트')
 const board=canvas(1024,512,(c,w,d)=>{
  c.fillStyle='#352621';c.fillRect(0,0,w,d)
  for(let i=0;i<128;i++)for(let j=-1;j<8;j++){
   c.fillStyle=['#91664b','#9f7051','#a27650','#956a50','#93674b'][(i*3+j+11)%5]
   c.fillRect(j*134+(i%4)*33,i*4,133.2,3.62)
  }
  for(const x of [249,758]){
   shade(c,x,141,151,'#f0a65aaa');shade(c,x,141,65,'#180f0aa6')
  }
  for(const x of [22,150,326,528,741,869,1002])shade(c,x,170,63,'#ffe397ae')
 })
 paving(-122,.011,158,38.99,27.7,board)
 const z=152.18
 function table(x,top){
  // Round stone table, rim and brass foot.
  post(bronze,x,.085,z,.77,.11,.77)
  post(brass,x,.393,z,.14,.67,.14)
  post(brass,x,.735,z,1.68,.068,1.68)
  post(0xf1dfc1,x,.778,z,1.65,.027,1.65)
  const seat=0xe1c7a4
  for(let i=0;i<19;i++){
   const a=(i-9)*.168,u=x+1.42*sin(a),v=z+1.42*cos(a)
   block(0x554239,u,.234,v,.278,.394,.59,a)
   block(seat,u,.468,v,.274,.132,.63,a)
   block(0xbfa990,x+1.68*sin(a),.764,z+1.68*cos(a),.316,.559,.153,a,.13)
  }
  for(const side of [-1,1]){
   post(0x46302b,x+side*.87,.244,z-1,.42,.42,.42)
   post(seat,x+side*.87,.473,z-1,.59,.16,.59)
  }
  for(let i=0;i<5;i++){
   const a=i*tau/5
   post(ivory,x+.55*cos(a),.809,z+.55*sin(a),.298,.031,.298)
   post(0xc68b51,x+.42*cos(a+.45),.87,z+.42*sin(a+.45),.077,.17,.077)
  }
  post(brass,x,.962,z,.21,.34,.21)
  strip(light,x,1.153,z,.144,.055,.144)
  post(brass,x,(top+2.36)/2,z,.034,top-2.36,.034)
  post(bronze,x,2.361,z,.83,.054,.83)
  for(let i=0;i<10;i++){
   const a=i*tau/10,u=x+.37*cos(a),v=z+.37*sin(a),y=i%2?2.22:2.13
   post(brass,u,(y+2.4)/2,v,.036,2.4-y,.036)
   strip(0xffdea0,u,y,v,.094,.164,.094)
  }
  glow(g,x,2.21,z,0xffac51,2.3,.31)
  lights.push([x,2.12,z,18,5.6])
 }
 const dx=-132,rad=2.36
 const dome=(a,t)=>[dx+rad*cos(t)*sin(a),1.52+1.92*sin(t),z+rad*cos(t)*cos(a)]
 const profile=[new T.Vector2(rad,0)]
 for(let i=0;i<=16;i++){
  const t=i*tau/64
  profile.push(new T.Vector2(rad*cos(t),1.52+1.92*sin(t)))
 }
 pane(new T.LatheGeometry(profile,48),dx,0,z)
 for(let i=0;i<12;i++){
  const a=i*tau/12,p=dome(a,0)
  beam(bronze,[p[0],0,p[2]],p,.049)
  path(brass,10,t=>dome(a,t*tau/4),.037)
 }
 for(const y of [.077,1.52])path(bronze,48,t=>[dx+rad*sin(tau*t),y,z+rad*cos(tau*t)],.051)
 post(bronze,dx,3.428,z,.62,.083,.62)
 table(dx,3.42)
 // The second terrace has a pitched transparent house with a smaller frame.
 const hx=-112.65
 pane(new T.BoxGeometry(5.94,2.35,4.64),hx,1.175,z)
 for(const s of [-1,1]){
  pane(new T.PlaneGeometry(5.94,2.54).rotateX(-Math.PI/2+s*.435),hx,2.89,z+1.16*s)
  for(const y of [.09,2.36])block(bronze,hx,y,z+s*2.32,6,.076,.082)
 }
 block(brass,hx,3.435,z,6,.068,.068)
 for(let j=-2;j<=2;j++){
  const x=hx+j*1.485
  for(const s of [-1,1]){
   block(bronze,x,1.18,z+s*2.32,.054,2.36,.054)
   beam(bronze,[x,2.36,z+s*2.32],[x,3.44,z],.062)
  }
 }
 table(hx,3.45)
 // Warm recessed lounge, a planted wall on either side of the main doors.
 for(const sign of [-1,1]){
  const x=-122+sign*9.5
  block(0x27433a,x,1.92,154.66,12.73,3.82,.39)
  for(let i=0;i<18;i++){
   const u=x+(i-8.5)*.692
   for(let j=0;j<5;j++){
    grove.plant(u+.14*cos(i+j),-.08+j*.745,154.44,.88,1.17+.17*sin(i*3+j))
    if(j===1||j===3)grove.plant(u-.11,.36+j*.745,154.18,.57,.81,2)
   }
   if(i%5===0){
    strip(light,u,.16,154,.16,.14,.13)
    glow(g,u,.27,154,0xffbd61,1.58,.27)
   }
  }
  for(const [u,v] of voostPots){
   if((u+122)*sign<0)continue
   post(0x574d40,u,.345,v,.68,.69,.68)
   post(brass,u,.67,v,.73,.057,.73)
   grove.plant(u,.715,v,.62,1.08+.32*cos(u))
   strip(light,u,.276,v-.48,.15,.28,.15)
  }
  for(let i=0;i<14;i++)grove.plant(-122+sign*18.56,.34,145.8+i*1.5,1,1.2+.37*sin(i))
  block(bronze,-122+sign*18.51,.19,155,1.59,.38,19.6)
 }
 const wall=canvas(768,384,(c,w,d)=>{
  c.fillStyle='#251a12';c.fillRect(0,0,w,d)
  for(let i=0;i<8;i++){
   const u=i*96
   c.fillStyle='#714625';c.fillRect(u+6,24,84,342)
   shade(c,u+48,85,110,'#feb667c9')
   c.fillStyle='#271e19';c.fillRect(u+13,174,70,196)
   c.fillStyle='#ce904b';c.fillRect(u+13,183,70,5)
   for(let j=0;j<6;j++){
    c.fillStyle=j%3?'#433119':'#253734'
    c.fillRect(u+20+j*10,154-j%2*5,7,20+j%2*5)
   }
  }
 })
 const windows=new T.Mesh(new T.PlaneGeometry(6.44,3.72),new T.MeshBasicMaterial({map:wall}))
 windows.position.set(-122,1.91,154.69);windows.rotation.y=Math.PI;g.add(windows)
 for(let i=-2;i<=2;i++)block(bronze,-122+i*1.58,1.92,154.6,.096,3.84,.11)
 strip(0xffcf8b,-122,3.884,154.45,31.4,.061,.2)
 block(bronze,-122,4.19,154.57,31.8,.49,1.23)
 // Open glass balustrade towards the station.
 pane(new T.PlaneGeometry(38.7,1.14),-122,.57,144.31)
 for(let i=0;i<=24;i++)block(0x859292,-141.34+i*1.61,.59,144.31,.046,1.18,.057)
 block(bronze,-122,1.165,144.31,38.77,.066,.086)
 lights.push([-122,3.19,153.72,14,7.1])
 return finish()
}

// Hyundai Pangyo 10F, birch flanks and a rectangular open-air event lawn.
// https://kko.to/uEPwo7XCTL
// https://www.ehyundai.com/newPortal/ST/ST001001_V.do?bbs_cd=29951&list_Page=3&seq=2023455&sitemap_id=01050100000000
// https://biz.newdaily.co.kr/site/data/html/2023/06/04/2023060400069.html
function skyGarden(parent,h){
 const {g,block,post,strip,grove,pane,path,beam,paving,lights,finish}=rig(parent,h,'현대백화점 · 하늘정원')
 const ground=canvas(768,640,(c,w,d)=>{
  c.fillStyle='#77a24a';c.fillRect(0,0,w,d)
  for(let i=0;i<12;i++){
   c.fillStyle=i%2?'#54873e2d':'#c1d47621';c.fillRect(0,i*d/12,w,d/12)
  }
  let seed=994571
  for(let i=0;i<20000;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   c.fillStyle=(seed&4)?'#1b37161c':'#f3e09c38'
   c.fillRect((seed>>4&4095)/4096*w,(seed>>>16)/65536*d,1.3,.76+(seed%6)*.49)
  }
  for(let j=0;j<7;j++){
   for(const x of [11,w-6])shade(c,x,47+j*90,141,'#22412598')
  }
 })
 paving(skyLawn.x,skyLawn.y,skyLawn.z,skyLawn.w,skyLawn.d,ground)
 // The northern edge bows towards the grass. Repeat glazed bays along
 // the arc, with stone mullions, a pale cornice and the entry canopy.
 const arc=(t,y)=>[55+16.8*(2*t-1),y,265.07+3.65*(1-(2*t-1)**2)]
 for(let i=0;i<21;i++){
  const [x,,z]=arc((i+.5)/21,0),yaw=Math.atan(3.65/8.4*(2*(i+.5)/21-1))
  const span=1.6/cos(yaw)+.04
  block(i%4?0x384951:0x455967,x,2.28,z,span,4.4,.34,yaw)
  block(0xd2cebd,x,5.27,z,span,1.69,.58,yaw)
  strip(i%4?0xffd9a8:0xdeb083,x+.196*sin(yaw),3.86,z+.196*cos(yaw),span,.089,.056,yaw)
  const p=arc(i/21,0)
  block(i%3?0x84969f:0xd4d4cc,p[0],2.33,p[2],i%3?.075:.27,4.51,.54,yaw)
 }
 for(const y of [.28,3.68,4.36,6.1])path(0xd5d3c7,21,t=>arc(t,y),y>4?.36:.15)
 // Paired doors and a shallow vestibule behind the awning.
 block(0x857d70,55,1.63,268.75,5.36,3.02,.46)
 for(const side of [-1,1]){
  for(let j=0;j<2;j++){
   const x=55+side*(.645+1.29*j)
   block(j?0x58696a:0x334b56,x,1.63,268.99,1.226,2.8,.08)
   block(0x93a4a2,x,1.26,269.045,1.226,.065,.024)
  }
  block(0xd4c7b2,55+side*.19,1.42,269.13,.047,1.24,.09)
 }
 strip(0xf6d3a7,55,3.04,269.025,5.12,.043,.056)
 for(const y of [3.28,3.44])block(0xa39982,55,y,270,12.1,.095,3.53)
 strip(light,55,3.21,271.72,11.85,.07,.087)
 for(const x of [49.24,60.76])post(0x918978,x,1.72,271.5,.19,3.13,.19)
 for(let i=0;i<21;i++)block(0xbcb4a7,39.98+i*1.502,.155,273.42,1.47,.068,1.57)
 for(const side of [-1,1]){
  const x=55+16.75*side
  pane(new T.PlaneGeometry(29.8,3.48),x+side*1.74,2.08,284.5,Math.PI/2)
  for(let j=0;j<=16;j++){
   const z=269.6+j*1.86
   block(0x859494,x+side*1.74,2.09,z,.096,3.5,.097)
   if(j%2)continue
   const u=x+.49*sin(j*.82),v=z+.38*cos(j*5)
   if(v>297||v<272)continue
   // The birches have pale broken bark, forked white branches and
   // separate transparent leaf clusters rather than solid green globes.
   const height=4.71+.79*sin(j+.25*side)
   const foot=[u,.6,v],head=[u+.35*sin(j*3),height,v+.28*cos(j)]
   beam(0xebe7d7,foot,head,.157)
   for(let k=0;k<10;k++){
    const f=.052+.079*k
    block(0x877e69,u+(head[0]-u)*f,.6+(height-.6)*f,v+(head[2]-v)*f,.17,.039,.16,k*.55)
   }
   for(let k=0;k<3;k++){
    const angle=k*tau/3+j,f=.49+.115*k
    const end=[head[0]+.81*cos(angle),height+.2-.4*(k%2),head[2]+.89*sin(angle)]
    beam(0xf1eadf,[u+(head[0]-u)*f,.6+(height-.6)*f,v+(head[2]-v)*f],end,.089)
    grove.plant(end[0],end[1]-.7,end[2],1.12,2.5+.33*cos(k))
   }
   grove.plant(head[0],height-.14,head[2],1.4,2.75)
  }
  // Low planting and timber seats along the birch court.
  for(let j=0;j<31;j++)grove.plant(x+.45*sin(j),.62,272.42+.816*j,.9,.82+.32*cos(j*4))
  for(const z of [275,282,289,295.2]){
   const u=x-side*1.95
   for(let j=0;j<5;j++)block(0xa0714b,u+j*.124*side,.591,z,.105,.124,2.9)
   for(const s of [-1,1])block(0x635752,u+.25*side,.36,z+1.12*s,.53,.43,.21)
   strip(light,u-.072*side,.49,z,.051,.059,2.74)
   lights.push([u-.32*side,.68,z,4,4.1])
  }
  for(const [u,z,j] of skySeats){
   if((u-55)*side<0)continue
   post(0x677171,u,.235,z,.52,.043,.52)
   post(0x6c7978,u,.57,z,.11,.768,.11)
   post(j%2?0xdfab83:ivory,u,.991,z,1.39,.093,1.39)
   for(let k=0;k<3;k++){
    const a=k*tau/3+j*.91,x=u+1.28*sin(a),v=z+1.28*cos(a)
    const tint=[0xb8d9d0,0xe8b99a,0xeeebd9][(k+j)%3]
    post(tint,x,.688,v,.595,.119,.595)
    block(tint,x+.255*sin(a),.918,v+.255*cos(a),.48,.447,.085,a,.124)
    for(const t of [-1,1])for(const w of [-1,1])
     beam(0x7c8887,[x+t*.146,.68,v+w*.146],[x+t*.198,.21,v+w*.198],.034)
   }
  }
 }
 pane(new T.PlaneGeometry(35,2.12),55,1.22,298.4)
 block(0xb3bcbc,55,2.28,298.4,35,.094,.114)
 for(let k=0;k<20;k++){
  const x=37.8+k*1.81
  block(0x9eaaa9,x,1.18,298.4,.086,2.16,.1)
  grove.plant(x,.25,297.6,1.28,.96+.15*sin(k))
 }
 lights.push([55,3.05,272,27,8.3])
 return finish()
}

// Street elevations. Keep the existing glass shader exposed in the light
// wells and between projecting stone bays. Sign positions fit the map shell.
function letters(g,x,y,z,w,h,lines,yaw=Math.PI){
 const tex=canvas(1024,192,(c,width)=>{
  c.textAlign='center';c.textBaseline='middle'
  for(const [word,u,v,size,color='#fff8e9',weight=600] of lines){
   c.font=weight+' '+size+'px Arial,sans-serif'
   c.fillStyle=color
   c.fillText(word,u,v,width*.96)
  }
 })
 const face=panel(g,tex,x,y,z,w,h,yaw)
 face.material.side=T.FrontSide;face.material.transparent=true
 face.material.depthWrite=false
}
function hotelFront(parent,h){
 const g=group(parent)
 g.name='그래비티 조선 서울 판교';g.userData.range=350
 const {block,strip,add,post,finish}=batch(g)
 const frame=0x393837,sill=0x8e7d67
 // Turn the bronze reveals around the two slightly oblique returns.
 for(const [x,z,len,a,count] of [
  [-122.25,143.5,40.5,Math.PI,12],[-142.25,158.25,29.5,-Math.PI/2+.01695,9],
  [-101.75,158,29,Math.PI/2+.01724,9]
 ]){
  const bay=(color,u,v,out,w,height,d,lit=false)=>
   (lit?strip:block)(color,x+cos(a)*u+sin(a)*out,v,z-sin(a)*u+cos(a)*out,w,height,d,a)
  for(let i=0;i<=count;i++){
   const u=len*(i/count-.5)
   bay(frame,u,h*.5,.093,.39,h,.25)
   bay(sill,u,h*.5,.248,.113,h,.096)
   if(i===0||i===count)bay(0xc18a4d,u,h*.5,.306,.05,h-.72,.039,true)
  }
  for(let i=0;i<=15;i++){
   const y=9.76+(h-10.16)*i/15
   bay(frame,0,y,.073,len,.46,.176)
   bay(sill,0,y-.22,.16,len,.058,.087)
  }
  bay(frame,0,4.65,.08,len,.31,.21)
  bay(sill,0,9.4,.22,len,.17,.43)
 }
 block(frame,-131.9,h-2.39,143.122,18.6,3.84,.32)
 letters(g,-131.9,h-2.4,142.94,16.56,3.06,[['G R A V I T Y',512,103,149]])
 block(0x282829,-122.25,8.06,143.096,18.31,2.62,.36)
 letters(g,-122.25,8.12,142.887,10.74,2.25,[
  ['G R A V I T Y',512,62,134],['J O S U N     S E O U L   P A N G Y O',512,160,35]
 ])
 block(sill,-122.25,4.58,142.1,12.4,.22,2.91)
 strip(light,-122.25,4.45,140.674,12.18,.052,.06)
 for(const s of [-1,1]){
  post(frame,-122.25+s*5.74,2.29,141.15,.235,4.58,.235)
  for(let i=0;i<3;i++)block(sill,-122.25+s*(i*1.31+.043),2.16,143.056,.102,4.32,.15)
  block(brass,-122.25+s*.25,1.32,142.934,.056,1.14,.078)
 }
 // Dark triangular stone on the shallow river-pebble bed beside the lobby.
 block(0x68635e,-131.3,.11,142.1,4.84,.22,2.48)
 const stone=new T.ConeGeometry(.5,1,3)
 add(stone,0x615d56,-131.38,1.43,142.09,4.07,2.59,2.31,.49,0,-.19)
 for(let j=0;j<44;j++)
  post(j%2?0xb5aea1:0x938b7e,-131.3+2.05*cos(j*2.44),.246,142.1+1.03*sin(j*2.44),.36,.15,.266,j)
 finish()
}
function storeFront(parent,h){
 const g=group(parent)
 g.name='현대백화점 판교점';g.userData.range=365
 const {block,strip,finish}=batch(g)
 const stone=0xc5b69f,joint=0x8c8172,slate=0x625d55,amber=0xd7944c
 // Independent tiers with recessed vertical joints on the station elevation
 // and the long return at the main intersection.
 function bay(x,z,w,base,offset,a=Math.PI){
  const face=(color,u,v,out,width,height,d,lit=false)=>
   (lit?strip:block)(color,x+cos(a)*u+sin(a)*out,v,z-sin(a)*u+cos(a)*out,width,height,d,a)
  const h0=h-.06-base,y=h-.06-h0/2
  face(joint,0,y,offset*.5,w,h0,offset)
  const count=Math.ceil(w/3.14)
  for(let i=0;i<count;i++){
   const tint=[0xd0c1a9,0xcebea7,stone,0xc9baa2][i%4]
   face(tint,w*((i+.5)/count-.5),y,offset+.074,w/count-.056,h0,.15)
  }
  for(let v=base+2.07;v<h;v+=2.07)face(joint,0,v,offset+.154,w,.029,.028)
  for(const s of [-1,1])face(amber,s*(w/2-.15),y,offset+.169,.065,h0-.28,.055,true)
  face(slate,0,base,offset*.5,w+.17,.44,offset+.64)
  face(amber,0,base-.24,offset*.5+.22,w,.051,offset+.15,true)
 }
 bay(16.9,130,20.87,13.7,.825)
 bay(57.1,129.5,12.99,19.2,.495)
 bay(80.45,129.5,28.24,11.16,1.136)
 const east=Math.PI/2+.0061
 bay(94.596,145.1,31.28,11.16,1.12,east)
 bay(94.781,175.5,24.54,17.22,.61,east)
 bay(94.932,200.5,21.82,14.14,.84,east)
 bay(6.5,145.7,31.4,13.7,.825,-Math.PI/2)
 bay(6.5,174.23,20.47,18.4,.55,-Math.PI/2)
 for(const x of [27.9,30.22,32.54,34.86,37.18,39.5,41.82,44.14,46.46,48.78,50.45]){
  block(0x535452,x,10.78,129.52-(x-27.9)*.02174,.124,21.49,.31)
 }
 block(slate,39.08,5.916,127.8,20.3,.45,4.42)
 strip(light,39.08,5.674,125.71,20.13,.058,.14)
 for(let i=0;i<10;i++)block(0xb7a895,30.05+2*i,2.864,129.044,.138,5.67,.268)
 block(slate,16.88,5.68,128.4,17.49,.29,3.32)
 strip(light,16.88,5.509,126.83,17.44,.08,.17)
 letters(g,80.46,h-4.69,128.117,22.5,4.16,[
  ['The',110,86,95,'#fffdf6',500],['HYUNDAI',615,97,158,'#fffdf6',800]
 ])
 letters(g,16.97,h-4.12,128.952,15.9,3.25,[
  ['CGV',201,96,165,'#d72f23',900],['IMAX',670,96,178,'#0d719e',900]
 ])
 letters(g,16.92,7.64,129.354,9.7,2.49,[['EATALY',512,98,170,'#fffefa',800]])
 finish()
}

export function terraceStation(parent,buildings){
 const lights=[]
 for(const b of buildings){
  if(b.a===-142.5&&b.b===143.5){
   lights.push(...voost(parent,b.h))
   hotelFront(parent,b.h)
  }
  if(b.a===-5.5&&b.b===231.5){
   lights.push(...skyGarden(parent,b.h))
   storeFront(parent,b.h)
  }
 }
 return lights
}
