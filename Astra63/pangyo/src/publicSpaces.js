import * as T from 'three'
import {group,batch,canvas,lettering,panel} from './kit.js'
import {members} from './bridges.js'
import {overpasses} from './overpasses.js'
import {cafeTables,ranks,mast} from './officePlan.js'
import {forecourts} from './forecourts.js'
import {sculpturePark} from './sculpturePark.js'

const pi=Math.PI,metal=0x687882,steel=0xb7c1c0,ink=0x25303b,wood=0x976447
const glass=new T.MeshStandardMaterial({color:0x6ba9ac,roughness:.13,metalness:.37,transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide})

function stationCurb(scene,entries){
 const g=group(scene),kit=batch(g),{block,post,strip}=kit
 const glazing=new T.PlaneGeometry()
 for(const [x,z,d,len,taxi] of ranks){
  const n=Math.round(len/2),tone=taxi?0xf3b633:0x1e8697
  const bg=taxi?'#fac33e':'#17416a',fg=taxi?'#202c38':'#f2ffff'
  for(let i=0;i<=n;i++){
   const u=x-len/2+len*i/n
   block(ink,u,1.44,z+d,.14,2.87,.18)
   block(metal,u,.16,z+d,.26,.32,.27)
   block(steel,u,2.83,z,.072,.072,2.6)
   if(i===n)break
   const pane=new T.Mesh(glazing,glass)
   pane.position.set(u+len/n/2,1.43,z+d);pane.scale.set(len/n,2.46,1);g.add(pane)
  }
  block(ink,x,2.99,z,len+.48,.26,2.97)
  block(tone,x,3.06,z,len+.54,.14,3.08)
  for(const y of [.49,1.13,1.23,2.42])block(y===1.23?tone:metal,x,y,z+d,len,.058,.122)
  for(const s of [-1,1]){
   const r=s===1?0:pi
   strip(0xffe5bf,x,2.853,z+s*.85,len-.35,.052,.165)
   lettering(g,x,2.97,z+s*1.57,taxi?4.9:6.23,.565,r,taxi?'택시 승강장   TAXI':'BUS    판교역 북편    판교테크노밸리',bg,fg)
  }
  for(let i=-1;i<2;i++){
   block(wood,x,i*.04+.48,z+d*.36+i*.144*d,len*.55,.075,.157)
   if(i)block(ink,x+i*len*.234,.227,z+d*.36,.119,.455,.44)
  }
  const u=x-len*.5+.97
  block(ink,u,1.47,z+d*.94,1.8,2.39,.263)
  for(let j=0;j<6;j++)strip(j%3?0xa4cdd6:0xe68e34,u,1.74-j*.179,z+d*.79,1.35,.069,.043)
  lettering(g,u,2.21,z+d*.765,1.62,.51,d===1?pi:0,taxi?'TAXI':'도착 안내',bg,fg)
  if(taxi){
   post(steel,x+4.1,1.8,z-1,.159,3.6,.159)
   block(ink,x+4.1,3.4,z-1,.209,1.07,1.7)
   for(const s of [-1,1])lettering(g,x+4.1+.117*s,3.4,z-1,1.65,.98,s*pi/2,'TAXI',bg,fg,'택시 승강장')
  }
  entries.push([x,z])
 }
 for(const sign of [-1,1]){
  block(0x797878,-27.5+sign*16.92,.12,-165.42,20,.26,.5)
  for(let i=0;i<11;i++){
   const x=-27.5+sign*(7+i*1.98)
   post(ink,x,.641,-165.42,.122,.98,.122)
   strip(0xd8a553,x,.97,-165.42,.14,.113,.14)
  }
  for(const y of [.48,1.107])block(metal,-27.5+sign*16.92,y,-165.42,19.8,.09,.104)
 }
 kit.finish()
}

function southBank(scene,entries){
 const g=group(scene),kit=batch(g),{post,block,strip}=kit
 // The slender pole with a ring-shaped head east of the south landing.
 const [x,z]=mast
 post(0x6a7175,x,.49,z,1.53,.98,1.53)
 post(steel,x,12.96,z,.87,25.92,.87)
 for(const y of [24.17,25.88,26.13])post(y<25?metal:steel,x,y,z,y<25?1.27:3.74,.25,y<25?1.27:3.74)
 for(let i=0;i<18;i++){
  const t=pi*i/9,u=x+Math.sin(t)*1.57,v=z+Math.cos(t)*1.57
  block(0xdaddda,u,27.68,v,.345,2.88,.234,t)
  post(metal,u,25.28,v,.084,1.47,.084)
 }
 post(steel,x,29.87,z,.103,3.84,.103)
 strip(0xd65138,x,31.84,z,.136,.23,.136)
 for(const [u,v,name] of [[-20,-303,'오늘의 백반'],[-15.4,-331,'수제 맥주']]){
  for(const s of [-1,1])block(wood,u+s*.187,.56,v,.078,1.19,.737,0,0,.324*s)
  lettering(g,u-.26,.73,v,.676,.83,-pi/2,name,'#172020','#f6e6bf','OPEN')
  entries.push([u,v])
 }
 for(const [u,v] of [[-39,-366],[-20,-360],[-38,-267],[-19,-274]]){
  post(metal,u,1.97,v,.16,3.94,.16)
  block(ink,u,3.42,v,.46,1.07,.34)
  strip(0x55ebb9,u,3.18,v+.178,.241,.304,.039)
 }
 kit.finish()
}

function outdoorCafes(scene,avenue,entries){
 const g=group(scene),kit=batch(g),{post,block,strip}=kit
 const fronts=[
  [-311,-203,-792.5,1],[-312,-203,-753,-1],[-131,-81,-806,1],[-132,-52,-740.5,-1]
 ]
 const vendors=['브루잉','PAN & BEAN','오후의 커피','TEA ROOM','모퉁이 빵집','ROASTERS','연두','ESPRESSO']
 const awnings=[0x265149,0x813d2a,0x625142,0x363d42]
 const boards=vendors.map((name,i)=>canvas(512,112,(c,w,h)=>{
  c.fillStyle=['#18413c','#7a3a28','#45392f','#27343d'][i%4];c.fillRect(0,0,w,h)
  c.fillStyle='#fde6b6';c.textBaseline='middle';c.textAlign='center'
  c.font='bold 70px "Malgun Gothic",sans-serif';c.fillText(name,w/2,h/2,w*.92)
 }))
 for(const [a,b,z,s] of fronts){
  const n=Math.round((b-a)/10),w=(b-a)/n
  for(let i=0;i<n;i++){
   const x=a+w*(i+.5),k=(i+(s===1?0:5))%8
   const tone=awnings[k%4],yaw=s===1?0:pi
   const r=(col,y,depth,height,dist=0,width=w)=>block(col,x,y,z+dist*s,width,height,depth)
   r(ink,4.54,.52,1.3,.54)
   block(tone,x,3.69,z+s*1.35,w-.21,.138,2.74,0,.19*s)
   r(tone,3.32,.11,.29,2.66,w-.21)
   panel(g,boards[k],x,4.57,z+s*.82,5.51,1.115,yaw)
   for(let j=-3;j<=3;j++){
    const u=x+j*w/7
    block(j%2?metal:ink,u,1.84,z+s*.62,.128,3.68,.24)
    if(j%2)strip(0xffc783,u+.51,3.34,z+s*1.81,.25,.254,.25)
   }
   strip(0xffc887,x,3.118,z+s*2.62,w-.68,.043,.06)
   entries.push([x,z+s*2.58])
  }
 }
 const beam=members(kit)
 const parasol=new T.CylinderGeometry(.061,.5,1,8)
 for(const [x,z,i] of cafeTables){
  post(wood,x,.76,z,1.18,.088,1.18)
  post(ink,x,.386,z,.161,.767,.161)
  post(metal,x,.042,z,.62,.082,.62)
  if(i%3!==2){
   post(ink,x,1.27,z,.069,2.57,.069)
   kit.add(parasol,i%2?0xb27646:0xdec9a9,x,2.47,z,3.01,.54,3.01)
   for(let j=0;j<8;j++)beam(metal,[x,2.72,z],[x+Math.cos(j*pi/4)*1.51,2.19,z+Math.sin(j*pi/4)*1.51],.028)
  }
  for(const s of [-1,1]){
   block(wood,x+s*.94,.47,z,.47,.08,.52)
   block(wood,x+s*1.16,.79,z,.072,.45,.52)
   for(const d of [-1,1])block(ink,x+s*.94,.22,z+d*.2,.44,.44,.043)
  }
 }
 for(const [a,b,d] of [[-315,-196,11],[-131,-54,15]]){
  for(let i=0,u=a;u<b;u+=12,i++)for(const s of [-1,1]){
   const v=-774+s*(s===-1&&u>-77?10:d)
   block(metal,u,.032,v,2.12,.049,2.12)
   block(0x363524,u,.062,v,1.82,.045,1.82)
   avenue.add(u,v,6.9+1.4*Math.cos(i*.74))
   if(i%2===1){
    block(0x646563,u+3.58,.19,v,3.62,.38,1.05)
    for(let j=-2;j<=2;j++)block(wood,u+3.58,.429,v+j*.192,3.7,.088,.161)
   }
  }
 }
 // Punched openings in the small dark pavilion at the foot of the park.
 block(0x353e45,-63.29,8.37,-790.24,18.7,7.85,1.44)
 for(let i=0;i<12;i++)for(let j=0;j<4;j++){
  const x=-71.41+i*1.44,y=5.62+j*1.74+(i%2)*.39
  block(ink,x,y,-789.475,.708,.782,.19,0,0,.29)
  if((i+j*7)%4===0)strip(0xd29253,x,y,-789.363,.558,.633,.052,0,0,.29)
 }
 for(let i=0;i<5;i++){
  const x=31+i*12.6
  post(metal,x,2.46,-771,.148,4.92,.148)
  block(0xd1722d,x,4.71,-770.42,.68,.29,1.59,0,.22)
  strip(0xffdb8e,x,4.46,-769.97,.53,.091,.57)
  entries.push([x,-770])
 }
 kit.finish()
}

export function publicSpaces(scene,avenue,entries){
 stationCurb(scene,entries)
 southBank(scene,entries)
 overpasses(scene)
 outdoorCafes(scene,avenue,entries)
 forecourts(scene,avenue,entries)
 return sculpturePark(scene,avenue,entries)
}
