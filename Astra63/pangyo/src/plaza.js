import {batch,canvas,glow,lettering,panel} from './kit.js'
import {station} from './station.js'
import {stationTrees} from './foliage.js'
import {bus,parkedCars} from './vehicles.js'
import {lamps} from './lighting.js'

const pi=Math.PI,steel=0x354858,edge=0x798c98,rubber=0x131e27
function streetFurniture(scene,{block,strip,post}){
 for(const [x,,bulbZ] of lamps){
  const side=Math.sign(bulbZ),z=side*8.45
  post(0x273947,x,3.46,z,.142,6.92,.142)
  for(const [h,dia,y] of [[.14,.38,.07],[.31,.255,.24],[.82,.201,.77],[.05,.216,1.18],[.23,.188,6.84]]){
   post(steel,x,y,z,dia,h,dia)
  }
  block(rubber,x,.72,z+side*.094,.112,.43,.026)
  block(steel,x,.72,z+side*.109,.087,.40,.018)
  post(edge,x,1.28,z,.155,.042,.155)
  block(steel,x,6.9,z-side*.71,.12,.133,1.47)
  block(steel,x,6.68,z-side*.39,.06,.067,.9,0,-side*.435)
  block(0x24313c,x,6.92,bulbZ,.44,.112,1.09)
  block(steel,x,6.847,bulbZ,.47,.06,1.065)
  for(const s of [-1,1]){
   block(edge,x+s*.231,6.831,bulbZ,.028,.054,1.007)
   for(let i=-1;i<=1;i++){
    strip(0xffebb1,x+s*.102,6.802,bulbZ+i*.304,.179,.03,.275)
   }
  }
  glow(scene,x,6.72,bulbZ,0xffbc65,4.63,.59)
  if(x%4===0)continue
  for(let n=2;n<21;n+=2.9){
   if(Math.abs(x+n-37.5)<3||Math.abs(x+n+48)<2.6)continue
   const bx=x+n
   post(steel,bx,.423,z,.148,.846,.148)
   post(rubber,bx,.045,z,.23,.09,.23)
   post(edge,bx,.87,z,.169,.045,.169)
   for(const y of [.674,.754])strip(0xb69d52,bx,y,z,.16,.038,.16)
  }
 }
 for(const x of [-112,-101,-62,-15,12,77,86,101])for(const side of [-1,1]){
  const z=side*21
  for(const a of [-1,1]){
   const end=x+a*1.29
   block(steel,end,.24,z,.085,.47,.63)
   block(steel,end,.69,z+side*.305,.074,.84,.064,0,side*.09)
   block(edge,end,.681,z,.067,.05,.652)
  }
  for(let n=-2;n<=2;n++){
   block(n%2?0x8b6441:0x77523a,x,.49,z+n*.143,3.34,.081,.126)
  }
  for(let n=0;n<3;n++)block(0x8b6441,x,.75+.146*n,z+side*(.33+.014*n),3.34,.12,.064,0,side*.09)
 }
 for(const [x,z] of [[39,8.3],[-14,-8.3],[-50,8.35],[85,-8.3]]){
  post(steel,x,2.71,z,.143,5.42,.143)
  post(steel,x,.19,z,.274,.38,.274)
  block(0x17232a,x,4.89,z,.32,1.46,.52)
  for(const sign of [-1,1]){
   for(let n=0;n<3;n++){
    const h=5.344-n*.452,k=x+sign*.183
    post(0x0c141c,k,h,z,.397,.088,.397,0,0,pi/2)
    post(n?[0,0x523b1c,0x143727][n]:0xff3323,k+sign*.052,h,z,.305,.045,.305,0,0,pi/2)
    block(0x19222a,k+sign*.076,h+.194,z,.239,.045,.38)
    if(!n){
     strip(0xff3220,k+sign*.082,h,z,.014,.209,.211)
     glow(scene,k+sign*.136,h,z,0xff4120,1.48,.82)
    }
   }
  }
 }
 for(const x of [-93,16,82])for(const z of [-11.2,11.2]){
  block(steel,x,1.05,z,.62,2.06,.45)
  block(rubber,x,.103,z,.701,.2,.526)
  block(edge,x,2.079,z,.68,.071,.505)
  strip(0x8adbe0,x,1.75,z,.64,.098,.47)
  for(let n=0;n<5;n++)block(rubber,x,.51+n*.059,z+Math.sign(z)*.228,.41,.021,.035)
 }
}

function display(active){
 return canvas(768,448,(c,w,h)=>{
  const ink=active?'#51f1c9':'#ff8446'
  c.fillStyle='#09131a';c.fillRect(0,0,w,h)
  c.fillStyle='#273d47';c.fillRect(0,0,w,65)
  c.font='bold 31px "Malgun Gothic"';c.fillStyle='#c1d6df'
  c.fillText('성남시   /   버스 운행 정보',29,43)
  c.fillText('18:47',631,43)
  c.textAlign='center';c.fillStyle=ink
  c.font='900 119px "Malgun Gothic",sans-serif';c.fillText(active?'대피 승차':'운행 중단',384,222)
  c.font='bold 25px Arial';c.fillText(active?'B O A R D I N G':'O F F L I N E',384,273)
  c.fillStyle='#223a44';c.fillRect(22,324,724,2)
  c.fillStyle='#c6d4d8';c.font='bold 45px "Malgun Gothic"'
  c.fillText('751',93,402);c.fillText('판교역',301,402)
  c.fillStyle=ink;c.fillText(active?'승차 가능':'대기 중',602,402)
  c.fillStyle='#01081229'
  for(let i=70;i<h;i+=4)c.fillRect(0,i,w,1)
 })
}
function information(scene,{block,strip,post}){
 block(steel,3,1.4,-17,1.56,2.8,.819)
 block(0x121d22,3,.127,-17,1.66,.255,.902)
 block(steel,3,2.87,-17,1.76,.153,1.06)
 block(0x182834,3,1.97,-16.568,1.55,.975,.068)
 block(rubber,3,1.15,-16.583,.96,.51,.066)
 block(edge,3,1.164,-16.533,.21,.21,.048)
 block(0x20333f,3,1.164,-16.494,.181,.18,.04)
 for(let i=0;i<6;i++)block(rubber,3,.42+i*.065,-16.584,.91,.03,.025)
 for(const sign of [-1,1]){
  block(edge,3+sign*.756,1.392,-16.568,.048,2.76,.036)
  strip(0xc4efff,3+sign*.335,1.155,-16.536,.33,.017,.03)
 }
 const off=display(false),on=display(true)
 const board=panel(scene,off,3,1.98,-16.523,1.448,.843)
 lettering(scene,3,2.66,-16.539,1.42,.264,0,'판교역  |  성남시','#1c456c','#ffffee')
 const z=8.41
 post(steel,30,1.977,z,.136,3.955,.136)
 post(edge,30,.14,z,.245,.28,.245)
 block(0x26394b,30,3.55,z,.171,1.105,1.786)
 block(steel,30,4.117,z,.27,.09,1.93)
 strip(0xffdfaf,30,3.02,z,.2,.027,1.68)
 block(0x1b3343,30,1.82,z,.179,1.33,.508)
 for(const sign of [-1,1]){
  const r=sign*pi/2
  lettering(scene,30+sign*.09,3.55,z,1.64,.95,r,'751','#14548f','#ffffff','PANGYO')
  lettering(scene,30+sign*.095,2.305,z,.478,.203,r,'판교역','#216495','#edf8ff')
  for(let i=0;i<6;i++){
   strip(0x88aec6,30+sign*.095,2.08-i*.137,z,.008,.086,.326)
  }
 }
 return s=>{board.material.map=s.stage>=2?on:off}
}

export function plaza(scene){
 const kit=batch(scene)
 station(scene,kit)
 const wind=stationTrees(scene,kit)
 streetFurniture(scene,kit)
 parkedCars(scene,kit)
 const signs=information(scene,kit)
 kit.finish()
 const coach=bus(scene)
 const headlamps=[-1,1].map(sign=>glow(coach,5.9,.947,sign*.876,0xffd696,2.4,.94))
 for(const sign of [-1,1])glow(coach,-5.92,.97,sign*1.04,0xff2a13,1.42,.64)
 return (s,low)=>{
  wind(s.time,low)
  coach.position.set(s.bus,0,4.4)
  coach.userData.animate(s.bus,s.time)
  const dx=s.x-s.bus-5.82,angle=Math.max(0,dx/Math.hypot(dx,s.z-4.4,1.2))
  for(const lamp of headlamps)lamp.material.opacity=.24+1.15*angle**3
  signs(s)
 }
}
