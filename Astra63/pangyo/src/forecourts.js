import * as T from 'three'
import {batch,canvas,group,lettering,panel,shade} from './kit.js'
import {members} from './bridges.js'
import {stations} from './officePlan.js'

const white=0xdadbd8,ink=0x243541,steel=0x9ea8a9,pi=Math.PI

function canopyRibbon(gs){
 return canvas(1536,128,(c,w,h)=>{
  c.fillStyle='#dddeda';c.fillRect(0,0,w,h)
  if(gs){
   c.fillStyle='#007d8a';c.beginPath();c.moveTo(0,21);c.lineTo(470,21)
   c.bezierCurveTo(611,21,512,106,695,106);c.lineTo(w,106);c.lineTo(w,h)
   c.lineTo(0,h);c.fill()
   c.fillStyle='#00a6ad';c.fillRect(1066,0,470,111)
   c.fillStyle='#164c61';c.fillRect(0,122,w,6)
   c.fillStyle='#f9faf6';c.font='italic 900 77px Arial';c.fillText('Self',69,103)
   c.font='bold 49px "Malgun Gothic"';c.fillText('GS칼텍스  판교서일',1087,78,426)
   c.beginPath();c.arc(848,54,47,0,pi*2);c.fill()
   for(const [color,y] of [['#eb7237',32],['#52ac5b',54],['#029cc4',76]]){
    c.fillStyle=color;c.beginPath();c.ellipse(848,y,34,10,-.17,0,2*pi);c.fill()
   }
  }else{
   c.fillStyle='#ff841e';c.beginPath();c.moveTo(246,128)
   c.bezierCurveTo(345,11,483,-6,591,-3);c.lineTo(1431,-3)
   c.quadraticCurveTo(1320,122,1170,128);c.closePath();c.fill()
   c.fillStyle='#e42232';c.strokeStyle='#f8f1e8';c.lineWidth=11
   c.beginPath();c.moveTo(527,138);c.bezierCurveTo(782,-38,897,-37,1186,138);c.fill();c.stroke()
   c.font='900 109px Arial';c.fillText('SK',31,111)
  }
 })
}

function canopy(scene,site,entries){
 const {x,z,h,w,d,gs,islands}=site
 const g=group(scene,x,0,z),kit=batch(g)
 g.name=site.name+'주유소'
 const {block,post,strip}=kit,tint=gs?0x057583:0xbb3339
 const ribbon=canopyRibbon(gs)
 const roof=h-1.19
 block(white,0,h-.595,0,w,1.19,d)
 block(0x5e686b,0,h+.03,0,w-.22,.061,d-.22)
 block(gs?0x356681:0x8f9797,0,roof-.04,0,w-.07,.12,d-.07)
 for(const s of [-1,1]){
  panel(g,ribbon,0,h-.57,s*(d/2+.01),w,1.16,s===1?0:pi)
  panel(g,ribbon,s*(w/2+.01),h-.57,0,d,1.16,pi/2*s)
 }
 if(!gs){
  for(const [u,y,v,angle,tone] of [[-7.12,h+.11,.08,.53,0xe85932],[-6.33,h+.02,.08,-.37,0xf59523]]){
   block(tone,u,y,d/2+v,.77,.86,.088,0,0,angle)
  }
 }
 for(let j=0;j<w;j+=1.33)block(steel,j+.16-w/2,roof-.114,0,.047,.078,d-.16)
 for(const u of islands){
  const len=gs?11.9:9
  block(ink,u,.102,0,1.46,.196,len)
  block(tint,u,.15,0,1.48,.074,len+.032)
  for(const s of [-1,1]){
   const v=s*(len*.5-1.36)
   block(gs?0x097b83:steel,u,roof/2,s*1.45,.63,roof,.76)
   block(white,u,1.97,s*1.46,.652,.61,.78)
   block(gs?0x087c8f:0xc74843,u,.79,v,1.222,1.2,.941)
   block(white,u,1.78,v,1.19,.826,.82)
   block(ink,u,2.22,v,1.33,.148,.95)
   for(const side of [-1,1]){
    block(ink,u,1.846,v+side*.427,.81,.519,.041)
    strip(0x8ec6be,u,1.934,v+side*.454,.65,.14,.027)
    block(0xd39e3b,u+.15,1.649,v+side*.456,.27,.047,.025)
    block(ink,u+side*.65,1.3,v,.119,1.65,.56)
    post(0xe4a03e,u+side*.55,.48,v+s*.916,.114,.955,.114)
    for(const a of [-1,1]){
     const b=u+side*2.47,c=v+a*2.12
     block(ink,b,roof-.119,c,.55,.081,.65)
     strip(0xe1f5ff,b,roof-.178,c,.455,.064,.551)
    }
   }
  }
  shade(g,u,0,5.6,len*1.55)
  entries.push([x+u,z+2.81],[x+u,z-3.28])
 }
 if(!gs){
  block(0xb7bbb4,site.booth,1.28,4,1.51,2.55,1.53)
  block(0x335358,site.booth,1.66,4.78,1.34,1.43,.06)
  for(let j=0;j<11;j++)block(0x727f83,site.booth,.15+.069*j,4.795,1.27,.033,.036)
  block(ink,site.booth,2.62,4,1.63,.147,1.74)
  const umbrella=new T.CylinderGeometry(.045,.5,1,8)
  for(const t of [-1,1]){
   post(steel,12.48*t,1.36,.3,.085,2.72,.085)
   kit.add(umbrella,t<0?0xd6ba91:0xc33a36,12.48*t,2.57,.3,4.1,.933,4.1)
  }
  lettering(g,0,4.081,1.33,5.01,.88,0,'스타팅광동','#a93234','#f9f1ed')
 }else{
  for(const i of [-1,1])block(0x147587,i*16.17,roof/2,-9.36,.42,roof,.43)
 }
 kit.finish()
}

function bicycleStand(scene,avenue,entries){
 const g=group(scene),kit=batch(g),{block,post}=kit,beam=members(kit)
 const tire=new T.TorusGeometry(.318,.031,7,26)
 for(const x of [-38.6,-36.6,-34.6]){
  const z=-581
  for(const u of [-.58,.58]){
   kit.add(tire,ink,x+u,.346,z,1,1,1)
   post(steel,x+u,.337,z,.094,.167,.094,0,pi/2)
   for(let j=0;j<6;j++)block(steel,x+u,.346,z,.612,.009,.01,0,0,j*pi/6)
  }
  const tone=x< -37?0x499481:0xf2ca2c
  const a=[x-.58,.35,z],b=[x-.24,.84,z],c=[x,.36,z],d=[x+.375,.886,z]
  for(const [p,q] of [[a,b],[a,c],[b,c],[b,d],[d,c],[d,[x+.58,.35,z]]])beam(tone,p,q,.053)
  block(ink,x-.21,.91,z,.31,.124,.18)
  block(ink,x+.397,1.04,z,.077,.067,.58)
  post(ink,x+.392,.944,z,.053,.214,.053)
  block(ink,x+.565,.91,z,.334,.22,.365)
 }
 for(const v of [-579.22,-578.11]){
  post(ink,-23,1.45,v,.122,2.91,.122)
  block(ink,-23,1.58,v,.378,1.37,.35)
 }
 for(const s of [-1,1]){
  block(white,-23+1.744*s,2.626,-578.63,3.72,.166,1.73,0,0,-.158*s)
  block(ink,-23+1.744*s,2.782,-578.63,3.72,.154,1.76,0,0,-.158*s)
 }
 post(steel,-20.41,3.391,-579.53,.217,6.79,.217)
 block(steel,-20.41,6.84,-575.32,.148,.167,8.61)
 block(ink,-20.41,6.82,-571.31,3.2,.23,.61)
 kit.strip(0xffdeb4,-20.41,6.68,-571.31,2.83,.082,.46)
 block(ink,-20.91,2.471,-579.53,.524,1.26,.382)
 kit.strip(0x7affb5,-20.91,2.212,-579.318,.287,.351,.059)
 for(let i=0;i<6;i++){
  const x=-38+.068*i
  avenue.add(x,-589-i*15.54,7.35+.55*Math.cos(i))
  if(i>0)avenue.add(-25.86,-590-i*15.54,6.89+.92*Math.cos(i))
 }
 entries.push([-29,-583])
 kit.finish()
}

export function forecourts(scene,avenue,entries){
 for(const site of stations)canopy(scene,site,entries)
 bicycleStand(scene,avenue,entries)
 for(const [x,z] of [[-15,-578.6],[1,-578],[10,-580],[-203,-956.5],[-188,-956.5],[-217,-959]])avenue.add(x,z,6.22)
}
