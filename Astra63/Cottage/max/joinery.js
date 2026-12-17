import { V,X,Y,Z,PI,sin,cos,mix,min,max,sqrt,abs,grain,seq,clamp,timber,metal,gold,glass } from './form.js'
import {profile} from './roof.js'

const walnut=[0xac6835,0xa15f2e,0xa86532,0x9a592e,0xb16c35]
const drop=z=>108*(330-z)/660
export function frame(g){
  const oak=()=>g.style(timber,g.pick(walnut))
  for(let sign of [1,-1]){
    const z=sign*334
    for(let d of [-1,1]){
      const x=d*354
      const peak=profile.h(.887,z)-26
      g.beam(oak(),V(x,127,z),V(x,peak,z),74,72,Z,{b:9,taper:9})
      g.beam(oak(),V(x,peak-98,z+sign*5),V(x,peak+1,z+sign*5),83,102,Z,{b:12,taper:-8})
      g.beam(oak(),V(d*339,peak-112,z),V(d*274,peak+29,z),34,45)
      g.beam(oak(),V(d*357,peak-100,z),V(d*418,peak-38,z),32,55)
    }
    const center=profile.cx(z)
    const top=profile.h(0,z)-48
    const y=547-drop(z)*1.36
    g.beam(oak(),V(-334,y-16,z),V(326,y+12,z),68,68,Z,{b:8})
    g.beam(oak(),V(center,y+23,z),V(center,top-12,z),75,65,Z,{b:8})
    for(let x of [-12,12]){
      const k=profile.h(0,sign*420)-10
      g.beam(oak(),V(center+x,k-121,sign*423),V(center+x,k,sign*423),25,68,Z,{b:5,wavy:.5,taper:1.2})
    }
    g.beam(oak(),V(center-43,profile.h(0,sign*413)-64,sign*410),V(center+43,profile.h(0,sign*413)-64,sign*410),53,65,Z,{b:11,wavy:.36,step:10})
    // The longitudinal wall plates sit inside the curved rafters.
    g.sweep(oak(),704,t=>{
      const w=mix(-354,354,t)
      return {p:V(sign*354,profile.h(.8,w)-83,w),a:X,b:Y,w:39,h:39}
    },{b:8})
  }
}

function ironwork(g,c){
  const hinge=g.style(metal,0x51443f)
  const worn=g.style(metal,0x736052), stud=g.style(metal,0x79665b)
  for(let y0 of [149,341]){
    const y=y0+(y0===149?0:1)
    const x=c-94,z=384
    const w=105, tip=19
    g.beam(hinge,V(x,y,z),V(x+w+4,y,z),24,9,Z,{b:2.3,wavy:.13,step:7})
    g.beam(hinge,V(x+w-tip*.5,y-tip*.5,z),V(x+w+tip*.5,y+tip*.5,z),26,10,Z,{b:2.4,wavy:0,step:8})
    g.spindle(hinge,V(x,y,z+5),Y,[[-28,0],[-28,10],[-25,13],[25,13],[28,10],[28,0]],12)
    for(let k of [-1,1])g.spindle(worn,V(x,y+21*k,z+5),Y,[[-6,11],[-5,14],[5,14],[6,11]],12)
    for(let offset of [24,63,105]){
      g.spindle(stud,V(x+offset,y,z+5.6),Z,[[-1,5.8],[1,5.8],[3,4.1],[4,0]],10)
    }
  }
  const x=c+91,y=252,z=382
  const brass=g.style(gold,0xcb802b),plate=g.style(gold,0xad712d)
  g.spindle(plate,V(x,y,z),Z,[[-5,18],[1,21],[5,20],[7,17],[7,0]],24,1.32)
  g.spindle(brass,V(x,y,z),Z,[[7,9],[11,10],[19,8],[24,9],[29,7],[31,4],[31,0]],16,1.29)
  const r=26.5
  g.grid(36,10,(u,v)=>{
    const theta=u*2*PI,phi=v*2*PI
    const rr=r+cos(phi)*5.2
    const p=V(x+cos(theta)*rr,y-26+sin(theta)*rr,z+22+sin(phi)*5.2-4*sin(theta))
    return g.point(brass,p,theta*r,phi*5)
  },true)
}

export function door(g){
  const c=-107,z=357,bottom=39,spring=352
  const boards=[0x934927,0x9c5027,0x9b5329,0x995329,0xa1552b,0x8e4623]
  const r=119
  // Recess behind the individual planks continues under the stone threshold.
  const recess=g.style(timber,0x4f2919)
  g.beam(recess,V(c,bottom,333),V(c,spring+6,333),245,32,Z,{wavy:0,b:2})
  g.grid(18,5,(u,t)=>{
    const a=u*PI,rad=mix(.1,r+10,t)
    return g.point(recess,V(c+rad*cos(a),spring+rad*sin(a),345),a*r,rad)
  },false)
  for(let i=0;i<8;i++){
    const s=g.style(timber,g.pick(boards))
    const half=15.24,dx=(i-3.5)*30.7
    const crown=spring+sqrt(max(0,(r+8)**2-dx**2))+7
    g.beam(s,V(c+dx,bottom,z),V(c+dx,crown,z+g.rand(-1,2)),half*2,36,Z,{b:3.2,wavy:.24,step:11})
  }
  for(let d of [-1,1]){
    const x=c+d*143
    g.beam(g.style(timber,0xa45f2b),V(x,0,349),V(x,spring+13,349),50,76,Z,{b:6,wavy:.82,taper:3})
    const s=g.style(timber,d>0?0xaa6532:0x9c592f)
    g.sweep(s,224,t=>{
      const phi=t*PI*.5
      const a=V(cos(phi)*d,sin(phi),0)
      const p=V(c,spring,349).addScaledVector(a,143+grain(d*2,phi*4))
      return {p,a,b:Z,w:24+grain(d,phi*3),h:38}
    },{b:5.2,cuts:28,step:10,wavy:.8})
    g.beam(g.style(timber,0xaf6732),V(x-29,spring,357),V(x+29,spring,357),41,84,Z,{b:6,wavy:.4,step:10})
  }
  g.beam(g.style(timber,0xb96e34),V(c,467,355),V(c,528,355),62,88,Z,{b:6,taper:-19,step:9})
  ironwork(g,c)
}
export function windowFrame(g){
  const c=196
  const jamb=(p,q,w,h,col,cut=5)=>g.beam(g.style(timber,col),V(...p),V(...q),w,h,Z,{b:cut,wavy:.57,step:11})
  jamb([c,264,329],[c,421,329],150,32,0x693316)
  for(let d of [-1,1]){
    const x=c+77*d
    jamb([x,261,344],[x,414,344],34,55,0xac6030)
    const bx=c+d*55
    jamb([bx,271,343],[bx,409,343],12,37,0x924720,3)
  }
  for(let y of [277,403]){
    jamb([c-60,y,343],[c+60,y,343],13,34,0x97471e,3)
  }
  jamb([c-100,424,348],[c+100,424,348],38,66,0xad6632)
  jamb([c-109,248,358],[c+113,248,358],42,91,0xb9753b,7)
  for(let i of [-1,1])for(let j of [-1,1]){
    const s=g.style(glass,0xffcb55)
    g.grid(7,8,(u,v)=>{
      const x=c+27*i+(u-.5)*55,y=340+31*j+(v-.5)*63
      return g.point(s,V(x,y,348),u,v)
    },true)
  }
  jamb([c,279,345],[c,401,345],14,36,0xa95123,2.3)
  jamb([c-53,340,345],[c+53,340,345],13,37,0xa3511f,2.2)
}
