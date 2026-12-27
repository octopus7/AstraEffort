import type { V } from '../types'
import { Craft, disk, paper, rect, tau, type Sheet } from './accessoriesGeometry'

const petal=0xf16a64, ruby=0xab3651, peach=0xffb580, jade=0x177573, pine=0x193f50
const brass=0xe9a854, biscuit=0xf7d98e, cream=0xfff2d8, white=0xfff9f1, ink=0x16223b

function bloom(b:Craft,surface:Sheet,x:number,y:number,r:number,h:number,color:number,center:number){
  for(let k=0;k<5;k++){
    const a=k*tau/5+Math.PI/2
    b.patch(surface,disk(x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,r*.45,r*.33,12,a),h,color)
    b.patch(surface,disk(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4,r*.17,r*.04,6,a),h+.12,center)
  }
  b.patch(surface,disk(x,y,r*.29,r*.29,14),h+.23,center)
  b.patch(surface,disk(x-r*.09,y+r*.1,r*.073,r*.045,8,.66),h+.35,white)
}

function phone(b:Craft) {
  const back=paper(0),screen=paper(0,-1)
  const caseOutline=rect(0,0,79.2,161,12,4)
  b.slab(back,caseOutline,-5.35,4.4,0xec987c,0xcc755d)
  b.patch(back,rect(0,0,76.8,158.6,11,4),4.6,0xed806f)
  b.patch(back,rect(0,0,73.5,155.3,10,4),4.75,0xf58d79)
  for(const y of [28,9]) b.slab((x,y,h)=>[h,y,-x],rect(0,y,4,15,1),38.9,40.5,brass)
  b.slab((x,y,h)=>[-h,y,x],rect(0,25,4,23,1),38.9,40.5,brass)

  // Rear camera island with a pair of inset lenses, catchlights and flash.
  b.slab(back,rect(-17.3,58,34,34,8),4.7,5.3,0xb44656,ruby)
  for(const [x,y] of [[-24,64.2],[-11.25,51.8]]){
    b.rod([x,y,5.23],[x,y,5.55],8.3,0x472738,16)
    b.patch(back,disk(x,y,7),5.66,0x738197)
    b.patch(back,disk(x,y,6),5.78,ink)
    b.patch(back,disk(x+.3,y-.3,3),5.89,0x354870)
    b.patch(back,disk(x-2.3,y+2.7,1.5,1.5,8),6,0xb4f3ec)
  }
  b.patch(back,disk(-9.2,67.1,3.1),5.45,cream)
  b.patch(back,disk(-26.8,48.2,1.3),5.45,pine)
  b.patch(back,[[1,1],[-.4,-29.5],[2.1,-36],[3.1,-32.5],[3.7,3.5]],4.9,jade)
  b.patch(back,disk(11,-21,13,4,10,.58),5,jade)
  b.patch(back,disk(-5,-27,9,3.5,10,-.68),5,0x245b61)
  bloom(b,back,-.5,3,22,5.15,cream,brass)
  // Conversation and heart sticker rather than tiny, illegible text.
  b.patch(screen,rect(0,0,78.3,159,11.4,4),5.47,ink)
  b.patch(screen,rect(0,0,70.3,151,9,4),5.59,0xd0e8dd)
  b.patch(screen,rect(0,59.2,70.2,32.45,9,4),5.74,jade)
  b.patch(screen,rect(0,47,70.2,11),5.75,jade)
  b.patch(screen,rect(0,69.9,24,5,2.5),5.92,ink)
  b.patch(screen,disk(-23.2,54.4,7.2),5.88,cream)
  b.patch(screen,rect(-2.7,54.5,19.4,3.3,1),5.9,white)
  for(const [x,y,w,tint,text] of [[-8,26,43,white,jade],[10,3,40,0x379488,white],[-11,-22,38,white,jade]]){
    b.patch(screen,rect(x,y,w,17,5),5.72,tint)
    b.patch(screen,rect(x,y+2,w-11,2,1),5.9,text)
    b.patch(screen,rect(x-4,y-2.5,w-19,1.5,.75),5.9,text)
  }
  b.patch(screen,[[8,-37],[11,-33],[16,-32],[20,-36],[24,-32],[28,-33],[31,-38],[29,-44],
    [20,-52],[10,-44]],5.9,petal)
  b.patch(screen,rect(0,-61,56,9,4.5),5.74,white)
  b.patch(screen,disk(22,-61,3),5.9,jade)
  b.patch(screen,rect(0,-71,24,2,1),6,ink)
}

// The message is a separate pivot; no alpha animation or material changes.
// A 0.34 mm tilt reveals its dots and heart from left to right as it rises.
function draft(b:Craft) {
  const screen:Sheet=(x,y,h)=>[-x,y,x*.0125-h]
  for(const x of [-12,-6,0]) b.patch(screen,disk(x,0,1.9,1.9,10),0,jade)
  b.patch(screen,[[5,1.1],[5.7,2.5],[7.3,3.1],[9.5,1.8],[11.7,3.1],[13.3,2.5],[14,1.1],
    [13.1,-.6],[9.5,-3.1],[5.9,-.6]],0,ruby)
}

function coffee(b:Craft) {
  const band=0x96412e, shade=0x562e32, lid=0x352434, edge=0x201924, wall=0xffdfa2
  // Hold radius 38 mm at the middle of the printed paper sleeve.
  const levels:[number,number,number][]=[
    [-78.5,31.6,wall],[-77,32,wall],[-73,32,0xd1a476],[-72,31.8,wall],
    [-35.5,34.45,shade],[-35.5,35.8,band],[-32,36,brass],[-30,36.15,band],
    [29,39.85,brass],[31,40,band],[34.5,40.2,shade],[34.5,39.25,wall],
    [61.5,41,edge],[62.5,44,lid],[67.5,44,edge],[68,41.2,lid],
    [76.5,40,lid],[78.5,38,edge],[78.5,29.3,lid],[74.2,26,lid],
  ]
  const ring=(y:number,r:number):V[]=>Array.from({length:28},(_,k)=>[
    Math.sin(k*tau/28)*r,y,Math.cos(k*tau/28)*r,
  ])
  for(let i=1;i<levels.length;i++){
    const [y0,r0,c]=levels[i-1],[y1,r1]=levels[i]
    b.strip(ring(y0,r0),ring(y1,r1),c)
  }
  const top:Sheet=(x,z,h)=>[x,h,-z]
  b.patch(top,disk(0,0,31.6,31.6,28),-78.5,wall,true)
  b.patch(top,disk(0,0,26,26,28),74.2,lid)
  b.slab(top,rect(0,33,20,8,3.5),78.1,80.8,lid)
  b.patch(top,rect(0,33,15,4,2),81,ink)
  b.patch(top,disk(0,-16,1.4,1.4,8),74.4,edge)
  // Slightly raised oval medallion. Both sides use the same mark.
  for(const side of [-1,1]){
    const label:Sheet=(u,v,h)=>[side*u,v,side*(38.1+v*.0627+h)]
    b.slab(label,disk(0,0,16.7,22.6,20),-5.2,.42,brass,shade)
    b.patch(label,disk(0,0,14.9,20.4,20),.7,cream)
    b.patch(label,disk(0,0,9.3,14.2,18,-.43),1,0x7b3f35)
    b.patch(label,[[5.4,13.2],[4.4,9.5],[1,3.5],[-2.8,.3],[-5,-6.4],[-5.2,-12.9],[-3.4,-8],
        [.8,-1.5],[4.6,3.8],[5.9,9.2]],1.24,peach)
  }
}

function watch(b:Craft) {
  const dial:Sheet=(x,y,h)=>[h,y,-x]
  const ring=(r:number,y:number):V[]=>Array.from({length:32},(_,k)=>[
    Math.sin(k*tau/32)*r,y,Math.cos(k*tau/32)*r,
  ])
  for(const [r,a,s,c] of [[33,-10.5,10.5,0x6b3540],[30,10.5,-10.5,0x472d32]]){
    b.strip(ring(r,a),ring(r,s),c)
  }
  b.strip(ring(33,10.5),ring(30,10.5),0xa97552)
  b.strip(ring(30,-10.5),ring(33,-10.5),0xa97552)
  b.slab(dial,rect(0,0,54,26,4),24.5,31.3,brass)
  b.slab(dial,disk(0,0,22.6,22.6,32),30.9,40.4,brass,0x9b612e)
  b.slab(dial,disk(0,0,20.7,20.7,32),40.3,41.3,biscuit,brass)
  b.patch(dial,disk(0,0,18.7,18.7,32),41.52,pine)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    b.patch(dial,disk(15.6*Math.cos(a),15.6*Math.sin(a),i%3?1.35:2.15,.75,6,a),41.7,cream)
  }
  b.patch(dial,[[-.3,-1.25],[-10.2,6.1],[-.12,1.5],[11.7,10],[1.3,-.6]],41.9,cream)
  b.patch(dial,[[.9,0],[-6,-11.5],[-.7,0],[1,4]],42.07,petal)
  b.patch(dial,disk(0,0,1.62),42.23,brass)
  b.rod([35,21,0],[35,24.5,0],3.5,biscuit,10)
  for(const x of [-1,1]) b.slab(dial,rect(x*4.5,0,3.5,23,1.25),-34.7,-31.8,brass)
}

function tote(b:Craft){
  const leather=0x994332,shadow=0x672c2e,cloth=0xffddae
  const rim=(y:number,w:number,d:number):V[]=>rect(0,0,w,d,24,4).map(([x,z])=>[x,y,-z])
  const bottom=rim(-450,283,76),heel=rim(-430,302,94),base=rim(-385,310,99)
  const upper=rim(-201,320,99),top=rim(-170,313,91),inside=rim(-177,300,76)
  b.strip(bottom,heel,shadow)
  b.strip(heel,base,leather)
  b.strip(base,upper,cloth)
  b.strip(upper,top,petal)
  b.strip(top,inside,leather)
  const lid:Sheet=(x,z,y)=>[x,y,-z]
  b.patch(lid,rect(0,0,300,76,24,4),-177,shadow)
  b.patch(lid,rect(0,0,283,76,24,4),-450,shadow,true)
  for(const sign of [-1,1]){
    // Two leather straps meet along a 160 mm carrying surface. The centre
    // stays clear even while one actor changes hands in mid-swing.
    const path:V[]=[
      [-99,-238,47.8],[-99,-171,46],[-99,-57,14],[-98,-24,10],[-93,-14,9],
      [-80,-9,9],[80,-9,9],[93,-14,9],[98,-24,10],[99,-57,14],
      [99,-171,46],[99,-238,47.8],
    ]
    const rims=path.map(([x,y,z],i)=>{
      const a=path[Math.max(i-1,0)],c=path[Math.min(i+1,path.length-1)]
      const dx=c[0]-a[0],dy=c[1]-a[1],len=Math.hypot(dx,dy)
      const t=(i===5||i===6)?0:dy/len, u=(i===5||i===6)?1:dx/len
      const v=(r:number,d:number):V=>[x-t*r,y+u*r,z*sign+d]
      return [v(9,-3.5),v(9,3.5),v(-9,3.5),v(-9,-3.5)]
    })
    for(let i=1;i<rims.length;i++) b.strip(rims[i-1],rims[i],leather)
    const side=paper(49.5*sign,sign)
    for(const x of [-99,99]) {
      b.slab(side,rect(x,-222,21,43,4),-1,2.24,leather,shadow)
      b.patch(side,disk(x,-228,5),2.85,brass)
      b.patch(side,disk(x-1.2,-226.7,2.2),3,biscuit)
    }
    b.patch(side,rect(0,-368,261,3),.68,petal)
    b.patch(side,rect(0,-358,261,2),.66,brass)
    b.patch(side,rect(0,-209,261,4),.78,petal)
    b.patch(side,[[3,-340],[-19,-276],[-12,-271],[9,-340]],.9,0x367264)
    b.patch(side,disk(17,-309,35,10,12,.56),1.08,jade)
    b.patch(side,disk(-30,-315,29,10,12,-.57),1.05,pine)
    bloom(b,side,-15,-262,37,1.45,ruby,brass)
    bloom(b,side,40,-269,20,1.72,petal,cream)
  }
}

function tissue(b:Craft){
  const edge=0xead2b0, piping=0x2f8f8c
  // The folded edge is thicker to one side. The embroidered border and
  // flower use the same surface as the cloth, including the shallow pleat.
  const cloth:Sheet=(x,y,h)=>[x,y,7.92+1.9*Math.cos((x+4)*.094)+.85*Math.sin(y*.062)+h]
  b.slab(paper(0),rect(0,-1,106,126,7,4),-10.5,-3.8,cream,edge)
  b.slab(paper(0),rect(-1,2,103,124,7,4),-4.1,3.4,white,0xf1dbbd)
  const rows=[-61,-58,-54,-50,-34,-20,-9,4,19,35,48,53,57,62]
  const width=(y:number)=>Math.abs(y)>60?46:Math.abs(y)>56?50:51
  const line=(y:number,h:number)=>Array.from({length:17},(_,i)=>cloth(width(y)*(i/8-1),y,h))
  for(let j=1;j<rows.length;j++) {
    const a=rows[j-1],c=rows[j],color=j===3||j===12?piping:white
    b.strip(line(a,0),line(c,0),color,false)
    if(j===1||j===rows.length-1) {
      const y=j===1?a:c
      b.strip(line(y,-8),line(y,0),edge,false,j!==1)
    }
    for(const s of [-1,1]){
      const x=width(a)*s,v=width(c)*s
      b.strip([cloth(x,a,-8),cloth(v,c,-8)],[cloth(x,a,0),cloth(v,c,0)],edge,false,s<0)
      b.patch(cloth,rect(s*42,(a+c)/2,3.5,c-a),.45,piping)
    }
  }
  b.patch(cloth,disk(24,-33,13,4,10,.58),1.36,jade)
  bloom(b,cloth,18,-26,14,1.92,petal,brass)
  const reverse=paper(0,-1)
  b.patch(reverse,rect(-40,-1,4,126),10.7,piping)
  b.patch(reverse,rect(0,-51,102,4),10.71,piping)
  bloom(b,reverse,-24,-34,12,10.62,petal,brass)
}

export const personal = {phone,draft,coffee,watch,tote,tissue}
