import type { Object3D } from 'three'
import type { V } from '../types'
import { Craft, disk, rect, tau, type Sheet, type XY } from './accessoriesGeometry'
import { personal } from './accessoriesPersonal'

const gold=0xeab460,ivory=0xfcebd0,navy=0x193746,pine=0x1a5951,coral=0xeb5342

function umbrella(b:Craft) {
  // Tensioned gores with a slightly scooped scallop between the rib ends.
  // Model the underside explicitly so the trim and ribs survive GLB playback.
  const count=12,delta=tau/count
  function canopy(k:number,r:number,u:number,dy=0):V{
    const a=(k+u)*delta, f=r/800, bow=Math.sin(Math.PI*u)
    const d=r*(1-.022*f*f*bow)
    return [Math.sin(a)*d,938-228*f**2.32+bow*14*f+dy,Math.cos(a)*d]
  }
  const stations=[8,170,345,528,680,707,741,755,789,800]
  for(let k=0;k<count;k++){
    const band=(r:number,h:number)=>Array.from({length:5},(_,i)=>canopy(k,r,i/4,h))
    for(let j=1;j<stations.length;j++){
      const r=stations[j-1],s=stations[j]
      const shell=j===5||j===7?ivory:j===9?gold:k%2?0x158985:0x2baca6
      b.strip(band(r,0),band(s,0),shell,false,true)
      b.strip(band(r,-3),band(s,-3),j===5||j===7?0xe6c79a:k%2?0x17736f:0x298f87,false)
    }
    b.strip(band(800,-3),band(800,0),gold,false)
    // Each kite is laid onto the bulging fabric, not a floating decal.
    const star=(r:number,u:number)=>canopy(k,r,u,1.8)
    b.strip([star(588,.5),star(626,.432)],[star(626,.568),star(659,.5)],ivory,false)
    const at=(d:number,h:number)=>canopy(k,d,0,h)
    b.tube([at(9,-9),at(160,-9),at(344,-9),at(528,-9),at(680,-9),at(791,-9)],4.75,navy,8,5)
    b.rod([0,661,0],at(344,-9),4.3,0xb5a27f,6)
    b.rod(at(780,-8),at(794,-8),7.8,gold,7)
  }
  b.rod([0,66,0],[0,951,0],8,0xc1b398,12)
  b.rod([0,76,0],[0,98,0],10.3,navy,12)
  b.rod([0,93,0],[0,98,0],10.6,gold,12)
  b.rod([0,639,0],[0,676,0],20,pine,12)
  b.rod([0,641,0],[0,651,0],21,gold,12)
  b.rod([0,920,0],[0,946,0],24,navy,12,18)
  b.rod([0,946,0],[0,960,0],17,gold,12,9)
  b.rod([0,-115,0],[0,75,0],15.1,0x83432e,16)
  b.rod([0,-115,0],[0,-103,0],15.9,gold,16)
  b.rod([0,63,0],[0,75,0],15.9,gold,16)
  b.tube([[-9,-105,0],[-42,-92,-2],[-54,-44,-7],[-35,-49,-3],[-12,-94,-1]],3,coral,12,5)
}

function map(b:Craft) {
  // A continuous riverside walk on the printed side of an accordion fold.
  // Opposite panels carry small travel illustrations visible from the gallery.
  const half=205/3
  const center=[-2*half,0,2*half]
  for(let i=0;i<3;i++) {
    const x0=center[i],s=i===1?-1:1
    const front:Sheet=(x,y,h)=>[-x0-x,y,s*4.5*x/half-h]
    const back:Sheet=(x,y,h)=>[-x0+x,y,-s*4.5*x/half+h]
    const print=(shape:XY[],c:number,d=1)=>b.patch(front,shape,d,c)
    const greens=[0x84b975,0xaec974,0x7bbc83],streets=[0xe2ad7c,0xe0997d,0xe99565]
    b.slab(front,rect(0,0,2*half,260),-.64,.64,ivory,0xad855c)
    for(let col=0;col<3;col++)for(let row=0;row<5;row++){
      const park=(row*2+col+3*i)%5<2
      print(rect((col-1)*41,(row-2)*45,33,36,3,2),park?greens[i]:streets[i],.81)
    }
    print([[-half,-39],[half,16],[half,31],[-half,-24]],ivory)
    const stream=i===1?-1:1
    const water:XY[]=[[-half,-16*stream],[0,-21*stream],[half,16*stream]]
    print([...water,[half,16*stream+19],[0,-21*stream+27],[-half,-16*stream+19]],0x319fa9,1.17)
    print(rect(17,0,12,67),ivory,1.32)
    // The actor follows this specific route, from [-116,-34] across
    // the fold and the footbridge at x=-20 to the pin at [39,72].
    // Facing the printed side reverses the local X coordinate.
    const path:XY[]=i===2?[[116-x0,-34],[-half,-34]]:i===1?[
      [half,-34],[45,-34],[31,-30],[24,-22],[20,-10],[20,27],[16,37],[-39,72],
    ]:[]
    for(let a=1;a<path.length;a++){
      const [x,y]=path[a-1],[u,v]=path[a]
      const d=3.8/Math.hypot(u-x,v-y),dx=d*(v-y),dy=d*(x-u)
      print([[x+dx,y+dy],[u+dx,v+dy],[u-dx,v-dy],[x-dx,y-dy]],0xcb313f,1.48)
    }
    for(const [x,y] of path.slice(1,-1)) print(disk(x,y,3.8,3.8,10),0xcb313f,1.49)
    if(i===1) for(const [x,y] of [[45,-34],[20,27]]){
      print(disk(x,y,6),navy,1.61)
      print(disk(x,y,3.5),ivory,1.68)
    }
    if(i>0){
      const [x,y]=i===1?path[path.length-1]:path[0]
      print([[x,y],[x-14,y+16],[x+14,y+16]],navy,1.76)
      print(disk(x,y+23,16,16),navy,1.79)
      print(disk(x,y+23,12,12),coral,1.95)
      print(disk(x,y+23,5,5),ivory,2.13)
    }else{
      print(disk(-5,62,29),ivory,1.68)
      print(disk(-5,62,24,24,4),navy,1.8)
      print([[-5,91],[2,58],[-5,62],[-12,58]],coral,2.02)
      print(rect(-4,-78,92,26,5),ivory,1.48)
      for(let k=0;k<3;k++){
        print(rect(k*27-31,-78,26,5),k===1?coral:navy,1.63)
      }
    }
    // Three connected horizon panels on the cover, teal to sunset.
    const art=(p:XY[],c:number,h=1)=>b.patch(back,p,h,c)
    art(rect(0,0,2*half-5,251),[0x23746e,0xf29c6b,0x327d84][i],.8)
    art(disk(0,i===1?57:28,i===1?42:28),i===1?0xffdf89:ivory)
    art([[-64,-46],[-64,-5],[-27,36],[0,9],[26,43],[64,-6],[64,-46]],i===1?0xb7594a:0x6fb392,1.33)
    art([[-64,-51],[-64,-32],[-18,7],[10,-13],[64,19],[64,-51]],pine,1.48)
    art(rect(0,-54,128,10),0x75cac4,1.6)
    art(rect(0,-84,81,6,3),ivory,1.63)
    art(rect(0,-101,53,4,2),gold,1.7)
  }
}

function fork(b:Craft){
  const silver=0xd8e5e4,edge=0x718794
  const ring=(z:number,w:number,h:number):V[]=>disk(0,0,w,h,14).map(([x,y])=>[x,y,z])
  const grip:[number,number,number,number][]=[
    [-70,5.1,2,gold],[-68,8.6,3.7,pine],[-61,9.1,4.6,pine],[27,7.7,4.1,pine],
    [62,6.8,3.5,gold],[67,6.9,3.6,navy],[70,6.2,3.4,gold],[75,5,2.5,silver],
  ]
  for(let i=1;i<grip.length;i++){
    const [z,w,h,c]=grip[i-1],[z2,w2,h2]=grip[i]
    b.strip(ring(z,w,h),ring(z2,w2,h2),c)
  }
  b.patch((x,y,h)=>[x,y,h],disk(0,0,5.1,2,14),-70,gold,true)
  b.patch((x,y,h)=>[x,y,h],disk(0,0,5,2.5,14),75,silver)
  b.rod([0,0,73],[0,3,107],3,silver,10,2.6)
  const top:Sheet=(x,z,h)=>[x,h,-z]
  b.patch(top,disk(0,53,3.8,6,4),4.75,gold)
  b.slab(top,[[-10,-113],[10,-113],[11,-109],[7,-104],[2.5,-100],[-2.5,-100],
    [-7,-104],[-11,-109]],2.4,5.9,silver,edge)
  for(const x of [-8.4,-2.8,2.8,8.4]){
    b.slab(top,[[x-.8,-145],[x+.8,-145],[x+1.92,-111],[x-1.92,-111]],3.9,6,silver,edge)
  }
}

function bite(b:Craft) {
  const top:Sheet=(x,z,h)=>[x,h,-z]
  const cake=rect(0,0,24,25,2,2)
  // From the flat fork contact up to the sliced strawberry, 16 mm total.
  b.slab(top,cake,-8,-5.4,0xd88c41,0xf1b65a)
  b.slab(top,cake,-5.4,-4.2,ivory)
  b.slab(top,cake,-4.2,-2.7,0xd6364c)
  b.slab(top,cake,-2.7,.34,0xf3b863)
  b.slab(top,rect(0,0,24,25,3),.34,2.2,0xfff6e8)
  // A sliced berry with a pale core, contrasting seeds and a leafy calyx.
  const fruit:XY[]=[[-9,-2],[-8,-5],[-3,-7.5],[4,-7.2],[7,-5.5],[9,-1],
    [8,4.5],[5,7],[1,7.2],[-3,6],[-8,1]]
  const ring=(h:number,k:number):V[]=>fruit.map(([x,z])=>[x*k,h,-z*k])
  b.strip(ring(2.1,1),ring(5.9,.96),0xc52744)
  b.strip(ring(5.9,.96),ring(7.6,.82),0xe93245)
  b.patch(top,fruit.map(([x,z])=>[x*.82,z*.82]),7.6,0xff6f69)
  b.patch(top,[[-6,-3],[-2,-4],[4,-1],[3,3],[-1,1]],7.8,0xffcab0)
  for(const s of [-1,1]){
    b.patch(top,disk(4+s*3.6,7,4.4,2,8,s*.85),2.64,pine)
    for(const x of [-2.7,1.5,4.2]){
      b.patch(top,disk(x,s*3.1+.28*x,.52,.38,6),8,ivory)
    }
  }
}

function earbud(b:Craft,side:number) {
  const white=0xfff8e9, pearl=0xdddacb, dark=0x243144
  const ring=(x:number,r:number):V[]=>disk(0,0,r,r,14).map(([u,v])=>[side*x,v,-side*u])
  const levels:[number,number,number][]=[
    [-8.6,3.8,pearl],[-7.4,5.5,pearl],[-3,6,navy],[-2,6.8,white],
    [.2,9.3,white],[4.5,10.9,white],[7.8,10.1,pearl],[10.4,7.8,white],[12,5.2,white],
  ]
  for(let j=1;j<levels.length;j++) {
    const [x,r,c]=levels[j-1],[x1,r1]=levels[j]
    b.strip(ring(x,r),ring(x1,r1),c)
  }
  const face:Sheet=(u,v,x)=>[side*x,v,-side*u]
  b.patch(face,disk(0,0,3.8,3.8,14),-8.6,dark,true)
  b.patch(face,disk(0,0,5.2,5.2,14),12,white)
  b.patch(face,rect(0,0,6.3,3.2,1.6),12.13,dark)
  b.rod([side*7.8,-5,2.2],[side*9,-25.5,4],4.5,white,12,3.6)
  b.rod([side*9,-25,4],[side*9,-27,4],3.6,gold,12)
  b.rod([side*9,-27,4],[side*9,-28,4],3.6,dark,12,2.9)
  b.patch(face,disk(-side*2.95,-16,1,1,8),12.62,side===1?pine:coral)
}

const models={
  ...personal, umbrella, map, fork, bite,
  earbudL:(b:Craft)=>earbud(b,1),earbudR:(b:Craft)=>earbud(b,-1),
}

/** Identity transform, no child pivots. The caller owns the world-space
 * track, cache and node name, including when two actors share a single prop. */
export function accessory(kind:keyof typeof models):Object3D {
  const b=new Craft()
  models[kind](b)
  return b.mesh()
}
