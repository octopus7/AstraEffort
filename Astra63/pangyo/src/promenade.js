import {lettering} from './kit.js'
import {riverGroves} from './foliage.js'
import {beds} from './streets.js'

export function promenade(scene,kit,lamps){
 const grove=riverGroves(scene)
 const steel=0x405661
 for(const [i,[x,z,w,d]] of beds.entries()){
  const along=w>d,length=Math.max(w,d)
  kit.block(0x445057,x,.185,z,w,.37,d)
  kit.block(0x8c9390,x,.37,z,w+.059,.087,d+.059)
  kit.block(0x343925,x,.42,z,w-.39,.071,d-.39)
  for(let k=0;k<15;k++){
   const a=(k/14-.5)*(length-1.34),b=.49*Math.sin(k*9+i)
   grove.plant(x+(along?a:b),.44,z+(along?b:a),.87,.51+.27*Math.cos(k*.71+i))
  }
  for(const k of [-1,1]){
   const a=k*length*.304
   grove.plant(x+(along?a:0),.432,z+(along?0:a),2.08+.41*Math.sin(i),5.83+.82*Math.cos(i*2.04+k),1)
  }
  const sign=Math.sign(x+28)
  const a=x-sign*(w/2+.035)
  kit.strip(0xd99e65,a,.239,z,.046,.048,d-.4)
  if(along)continue
  // Warm pools beneath the cantilevered pedestrian lamps alternate with the beds.
  const u=x-sign*(w/2+.33),v=z+d/2-.19,b=u-sign*1.17
  kit.post(steel,u,2.43,v,.12,4.86,.12)
  kit.post(0x81919c,u,.36,v,.23,.72,.23)
  kit.block(steel,u-sign*.52,4.87,v,1.33,.097,.147,0,0,-.33*sign)
  kit.block(steel,b,5.06,v,.87,.122,.318)
  kit.strip(0xffdc9c,b,4.992,v,.691,.044,.264)
  lamps.push([b,v,u,v,4.91])
  if(i%3!==1)continue
  for(let k=-1;k<=1;k++)kit.block(0x956445,a-sign*.13*k,.459,z,.133,.066,3.02)
 }
 // Hedges on either side of the brick walk leave the central commute
 // unobstructed. Keep gaps at the lobby, cross street and park entrances.
 for(const [x,z,n,dx,dz] of [[-42,-586,24,0,-1.23],[-42,-635,31,0,-1.19],
  [-22.6,-584,19,0,-1.27],[-22.6,-635,28,0,-1.22],[-44,-710,35,0,-1.24],
  [-15,-722,14,.98,-1.2],[-14,-797,16,1,0],[-17,-384,18,1.1,-.366],
  [-710,-783.12,8,.73,0],[-673,-581.5,11,.85,0],[-650,-581.5,15,.82,0]]){
  for(let i=0;i<n;i++)grove.plant(x+dx*i,.072,z+dz*i,1.13,.84+.207*Math.sin(i*2.1+x))
 }
 for(const [x,z] of [[-18,-583],[-21,-596],[-25,-627],[-23,-656],[-40,-662],[-40,-610],
  [-42,-589],[-40,-638],[-49,-347],[-11,-379],[4,-383],[-712,-781.55],[-723,-779],[-665,-581],
  [-650,-581],[-638,-581],[-14,-748],[-39,-732],[-9,-833],[-33,-838],[-7,-842]]){
  grove.plant(x,.05,z,2.97,7.77+.69*Math.sin(x),1)
 }
 grove.finish()
 for(const [z,center] of [[-153,-27.5],[-177,-27.5],[-263,-27.5],[-278,-27.5],[-351,-32],[-581,-28]]){
  for(const sign of [-1,1])for(let j=0;j<3;j++){
   const x=center+sign*(2.37+1.79*j)
   kit.post(steel,x,.374,z,.176,.749,.176)
   kit.post(0x8f999b,x,.762,z,.181,.044,.181)
   for(const h of [.572,.655])kit.strip(0xc89a39,x,h,z,.186,.045,.185)
  }
 }
 for(const [x,z,title,sub] of [[-18,-40,'북편 정류장  ↑','BUS STOP  ·  NORTH'],[-21,-185,'개나리교  ↑','GAENARI BRIDGE'],[-38,-344,'테크노밸리  ↑','TECHNO VALLEY']]){
  kit.post(steel,x,1.58,z,.148,3.16,.148)
  kit.block(steel,x,2.68,z,2.46,.76,.158)
  kit.strip(0xffdd98,x,3.071,z,2.36,.043,.199)
  lettering(scene,x,2.68,z+.081,2.38,.68,0,title,'#1d5347','#f6ffea',sub)
  lettering(scene,x,2.68,z-.081,2.38,.68,Math.PI,'판교역  ↑','#14415a','#ecfff4','PANGYO STATION')
 }
}
