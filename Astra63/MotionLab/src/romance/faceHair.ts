import { Color, Vector3 } from 'three'
import type { Forge } from '../character/forge'
import type { V } from '../types'

const tone=(hex:number)=>({id:0,color:new Color(hex),u:.5})
type Strand=Parameters<Forge['sweep']>[0]

/** A fitted cap followed by the silhouettes of the part, temples and nape.
 * Leave the space beneath the jaw clear for a partner's shoulder. */
export function hair(f:Forge,partner:boolean) {
  const base=tone(partner?0x3d2a30:0x883d2e)
  const low=tone(partner?0x2b202a:0x622939)
  const light=tone(partner?0x543936:0xab5231)
  const shine=tone(0xd7844f)
  const ribbon=tone(0xac3458)
  const band=tone(0xf5bd72)
  const lock=(path:Strand,tint=base,sides=8)=>f.sweep(path,[tint],sides,1)
  f.joint('head')
  const count=28
  const scalp=(a:number,t:number):V=>{
    const front=Math.cos(a)
    const side=Math.sin(a)
    const x=Math.sign(side)*Math.abs(side)**.83*(partner?104:105)
    const z=Math.sign(front)*Math.abs(front)**.83*(partner?126:125)
    // Hairline rides up over the brow, then dips behind each ear.
    const stop=1.64-(partner ? .47 : .5)*Math.max(0,front)**1.46+
      (partner ? .79 : 1)*Math.max(0,-front)**.55-.055*side
    const b=.17+(stop-.17)*t
    const lift=1+(partner ? .034 : .018)*Math.sin(3*a+.5)*Math.sin(Math.PI*t)
    return [x*Math.sin(b)*lift-4*(1-t),98+122*Math.cos(b),-5+z*Math.sin(b)*lift]
  }
  const cap=[0,.12,.25,.38,.52,.64,.75,.84,.94,1].map(t=>
    Array.from({length:count},(_,i)=>scalp(2*Math.PI*i/count,t)))
  f.surface(cap,[base],true,1)
  f.fan(cap[0],[-4,221,-5],base,[0,1,0])
  f.surface([cap.at(-1)!,cap.at(-1)!.map(([x,y,z]):V=>[x*.84,y+8,z*.84])],[low],true,1)
  // Sweep a curved ribbon over the scalp, with its edges tucked below the
  // adjacent locks. Each knot gives azimuth, hairline fraction and width.
  const brush=(s:number,knots:[number,number,number][],tint=base,rise=7)=>{
    const path=knots.map(([a,t])=>new Vector3(...scalp(s*a*Math.PI/180,t)))
    const rows=path.map((p,i)=>{
      const radial=p.clone().sub(new Vector3(0,98,-5)).normalize()
      const tangent=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)])
      const along=radial.clone().cross(tangent).normalize()
      const spread=knots[i][2]
      const lift=(i===0||i===path.length-1) ? .4 : rise
      return [-1,-.56,0,.56,1].map(u=>p.clone().addScaledVector(along,u*spread)
        .addScaledVector(radial,lift-u*u*(lift+2+spread*spread/200)).toArray())
    })
    f.surface(rows,[tint],false,1)
  }
  for(const s of [1,-1]){
    if(partner){
      brush(s,[[35,.37,3],[57,.43,23],[79,.54,27],[101,.56,27],[117,.62,15],[129,.78,2]],base,11)
      brush(s,[[43,.77,3],[60,.77,18],[78,.77,20],[96,.74,17],[109,.76,6],[116,.81,1.5]],base,8)
      brush(s,[[74,.15,2],[103,.21,18],[129,.32,23],[145,.49,27],[142,.68,14],[131,.86,1]],base,9)
      brush(s,[[125,.05,1],[161,.14,23],[174,.34,25],[171,.55,17],[159,.73,2]],base,10)
      brush(s,[[63,.64,1],[76,.65,5],[91,.65,4],[102,.64,1]],light,5)
    }else{
      brush(s,[[19,.35,3],[51,.41,17],[85,.49,22],[112,.46,23],[143,.45,22],[176,.49,3]])
      brush(s,[[51,.85,3],[73,.8,20],[90,.74,23],[107,.64,21],[139,.58,21],[175,.53,3]])
      brush(s,[[92,.94,3],[113,.85,17],[137,.77,19],[160,.67,14],[175,.57,3]],base,6)
      brush(s,[[126,.99,2],[149,.94,13],[163,.84,15],[175,.68,9],[176,.52,3]],base,5)
      brush(s,[[78,.71,1],[89,.68,5],[103,.61,5],[118,.56,3],[134,.54,1]],light,7)
    }
  }
  if(partner) {
    // Swept undercut. Staggered tips define the fringe in profile.
    lock([[27,185,58,9,10],[13,193,70,17,13],[-3,194,82,23,17],[-36,182,88,28,19],
      [-66,159,76,24,18],[-86,115,50,16,11],[-89,81,35,5,4]],base,10)
    lock([[38,177,61,6,5],[22,178,97,19,14],[-9,169,108,19,13],
      [-35,147,107,14,9],[-51,130,97,2,2]],base)
    lock([[9,177,98,5],[3,153,110,9,6],[-10,132,105,1,1]],base)
    lock([[29,176,73,7,7],[40,178,82,12,12],[56,173,86,17,15],[76,158,72,22,13],
      [95,128,51,16,11],[92,93,35,6,6],[90,80,31,2,2]],base,10)
    lock([[-24,192,76,5,4],[-47,194,76,10,8],[-68,174,65,13,11],
      [-81,161,47,3,2]],light)
    lock([[33,181,83,3],[56,169,89,9,6],[68,139,79,3]],light)
    lock([[25,189,92,2],[2,183,110,3],[-16,174,117,3],[-33,161,113,1]],light,6)
    for(const s of [1,-1]) {
      f.joint('head',s)
      lock([[80,156,17,12],[90,124,35,14,10],[93,98,32,10,9],[89,73,23,3]],base)
      lock([[84,146,-48,9],[96,113,-60,15,10],[90,82,-68,12,10],
        [73,48,-75,9,6],[60,26,-68,2]],base)
    }
    return
  }

  // Pulled-back crown with copper ribbons sweeping from the off-centre part.
  for(const s of [1,-1]) {
    f.joint('head',s)
    lock([[73,151,60,6],[91,125,52,14,10],[91,92,37,8,7],
      [85,60,42,5,4],[81,39,55,4,3],[84,21,59,2],[88,15,52,1]],base)
  }
  f.joint('head')
  lock([[25,192,55,9],[14,191,75,14,12],[4,187,89,18,15],[-24,174,101,19,13],
    [-53,151,98,21,14],[-78,135,70,17,13],[-92,130,23,7,5]],base,10)
  lock([[21,193,63,3],[2,195,94,4,3],[-26,181,114,4,2],[-48,163,109,2]],light,7)
  lock([[9,182,92,3],[0,160,111,9,6],[-17,139,106,6,5],[-35,128,97,1]],base)
  lock([[25,181,79,8],[35,180,85,13,11],[50,173,89,17,14],[67,160,79,18,12],
    [82,139,64,15,10],[89,113,42,5,4]],base,9)
  lock([[28,179,76,4],[35,157,108,10,7],[50,130,96,8,5],[63,108,84,1]],base)
  lock([[38,178,91,1],[54,172,105,3],[66,156,91,2]],shine,6)

  // The tie follows the skull. Blend only the tapered ends toward the
  // neck, reducing the stiff swing during a nod without a physics cache.
  f.joint('head',1,'neck',p=>(100-p[1])/385)
  lock([[-5,112,-102,20,23],[-12,139,-127,23,21],[-30,154,-143,32,26],
    [-55,135,-166,38,30],[-58,92,-183,39,28],[-48,46,-183,32,24],
    [-40,11,-178,26,19],[-42,-23,-182,20,13],[-55,-53,-192,3,3]],base,11)
  lock([[-12,136,-124,15],[-28,161,-149,19,16],[-51,148,-176,21,16],
    [-69,117,-192,19,15],[-68,78,-199,14,11],[-54,48,-202,2]],light)
  lock([[-25,143,-135,12],[-51,137,-147,22,19],[-73,102,-148,23,15],
    [-72,60,-151,16,13],[-63,28,-154,11,9],[-59,-12,-172,2]],low)
  lock([[-14,142,-134,11],[-6,131,-159,16,12],[-12,87,-173,15,11],
    [-15,46,-177,14,10],[-9,11,-178,9,7],[-14,-21,-179,2]],base)
  lock([[-56,143,-186,2],[-76,119,-201,4],[-77,92,-208,2]],shine,6)
  lock([[-2,115,-104,26],[-7,124,-116,32],[-12,133,-126,27]],ribbon,12)
  lock([[-6,121,-111,31],[-8,125,-116,32]],band,12)
}
