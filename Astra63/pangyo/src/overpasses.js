import * as T from 'three'
import {batch,group,lettering} from './kit.js'
import {members} from './bridges.js'
import {crossings,rail,rise,deckHeight,lifts,pylons} from './officePlan.js'

const white=0xe6e6d9,steel=0x798b94,dark=0x354650
const sides=[-1,1]
const panes=new T.MeshStandardMaterial({color:0x5da7ac,transparent:true,opacity:.34,
 depthWrite:false,roughness:.19,metalness:.29})
export function overpasses(scene){
 for(const span of crossings){
  const {start,a,b,end,z,arch,closed}=span,g=group(scene)
  const tint=group(g),kit=batch(g),glass=batch(tint),beam=members(kit),pane=members(glass)
  const {block,strip,post}=kit
  const at=(x,off,h=0)=>[x,deckHeight(span,x)+h,z+off]
  function stairs(foot,dir){
   const run=dir===1?a-start:end-b,n=36,len=run/n
   for(let i=0;i<n;i++){
    const x=foot+(i+.5)*len*dir,y=rise*(i+1)/n
    block(0x81898b,x,y/2,z,len+.001,y,rail*2+.32)
    block(0xc1bfb5,x,y-.035,z,len,.074,rail*2+.16)
    block(0x4d5257,x-.17*dir,y+.004,z,.058,.013,rail*2)
    if(i%12===0)for(const s of sides)strip(0xeed4a5,x-.224*dir,y-.086,z+s*2,.014,.049,.44)
   }
   for(const s of sides)beam(white,at(foot,s*(rail+.12),-.1),at(foot+dir*run,s*(rail+.12),-.1),.28,.56)
  }
  stairs(start,1)
  if(!closed)stairs(end,-1)
  for(const s of sides){
   const side=rail*s
   const parts=[[start,a,10],[a,b,32]]
   if(!closed)parts.push([b,end,10])
   for(const [l,r,count] of parts){
    for(let i=0;i<count;i++){
     const x=l+(r-l)*i/count,u=l+(r-l)*(i+1)/count
     const run=(fn,col,h,w,depth,offset=side)=>fn(col,at(x,offset,h),at(u,offset,h),w,depth)
     if(s===1&&l===a){
      run(beam,0x767e7d,-.26,rail*2+.28,.49,0)
      run(beam,0xb2b2a7,-.044,rail*2,.099,0)
      block(0x727c7d,x,deckHeight(span,x)+.008,z,.022,.014,rail*2-.08)
      for(const d of sides){
       run(beam,0x848786,.006,.35,.013,d*2.11)
       block(0x474f50,x,deckHeight(span,x)+.018,z+d*2.11,.055,.022,.21)
       run(beam,0x69767a,.008,.082,.013,d*1.84)
      }
     }
     if(l===a){
      run(beam,white,-.49,.45,1.12)
      run(beam,steel,-.86,.53,.102)
      run(beam,0xadbbb8,-.96,.41,.14,side*.45)
     }
     post(steel,...at(x,side,.61),.104,1.3,.104)
     run(pane,0xffffff,.55,.046,.91)
     run(beam,steel,.147,.102,.124)
     run(beam,white,1.18,.115,.097)
     run(beam,0x455e68,.997,.074,.052)
     if(i%3===0)beam(0x96c7cc,at(x,side*.96,1.104),at(u,side*.96,1.104),.048,.038,true)
    }
   }
   if(arch){
    const rib=(t,y=0)=>[a+3.4+(b-a-6.8)*t,rise+30.6*t*(1-t)+y,z+s*(2.91-.19*Math.sin(t*Math.PI))]
    for(let i=0;i<40;i++){
     beam(white,rib(i/40),rib((i+1)/40),.42,.58)
     beam(0xbecaca,rib(i/40,-.32),rib((i+1)/40,-.32),.48,.078)
    }
    for(let i=0;i<10;i++){
     const tip=rib((i+.5)/10)
     for(const j of [i,i+1])beam(0xc9dada,tip,at(rib(j/10)[0],s*2.79,-.11),.097,.126)
    }
   }
  }
  for(const [x,v] of pylons)if(v===z){
   block(0xb3b9b6,x,2.53,v,1.43,5.07,3.1)
   block(0x858f92,x,4.89,v,1.72,.75,4.7)
   block(0x556169,x,5.32,v,1.31,.34,4.36)
   for(const s of sides)block(white,x,2.42,v+s*1.43,1.57,4.84,.33)
  }
  for(const [x,v] of lifts)if(Math.abs(v-z)<5){
   const y=deckHeight(span,x)
   glass.block(0xffffff,x,4.91,v,3.12,9.82,3.51)
   block(dark,x,4.32,v,1.16,8.64,1.67)
   for(const i of sides)for(const j of sides)block(steel,x+i*1.51,4.98,v+j*1.69,.159,9.96,.166)
   for(let j=1;j<=10;j++)block(steel,x,j,v,3.18,.106,3.55)
   block(white,x,10.15,v,3.61,.32,3.92)
   block(steel,x,y-.17,v,3.51,.34,4.29)
   for(const h of [0,y]){
    block(0x949999,x,h+1.11,v+1.79,1.61,2.24,.11)
    block(dark,x,h+1.11,v+1.86,.041,2.24,.029)
    strip(0xf5deb4,x,h+2.36,v+1.88,1.62,.09,.12)
   }
  }
  if(closed){
   block(white,end, rise+.75,z,.21,1.5,rail*2+.28)
   for(let i=-5;i<=5;i++)block(0x42515b,end-.127,rise+.21,z+i*.45,.036,.39,.21,0,.55)
   lettering(g,end-.12,rise+.976,z,3.88,.91,-Math.PI/2,'주거단지  ·  진입 불가','#343f49','#ffe7a4','RESIDENTIAL AREA')
  }
  kit.finish()
  glass.finish()
  for(const mesh of tint.children)mesh.material=panes
 }
}
