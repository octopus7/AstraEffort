import { Color, Matrix4, MeshStandardMaterial, Skeleton, SkinnedMesh } from 'three'
import { Forge } from './character/forge'
import { joints } from './types'
import type { Rig } from './rig'

// A neutral articulated reference in the same bind pose as the dressed cast.
// The two actors share geometry. Shell and socket contrast separates their limbs.
const gray=(value:number)=>({color:new Color(value*0x010101),id:value,u:.5})
const shell=gray(196),rim=gray(158),joint=gray(106),gap=gray(61),sole=gray(83)
function sculpt(gripping:boolean) {
  const f=new Forge()
  f.joint('root')
  f.shell([[112,100,78],[92,129,94],[62,153,107],[23,164,114,0,-4],
    [-18,155,100,0,-7,17],[-66,80,68,0,-4],[-77,49,48]], [rim,shell,shell,shell,shell,rim],24,.92)
  f.joint('spine')
  f.ball([0,24,0],[110,91,83],joint,20)
  f.shell([[157,120,88],[117,121,93],[64,108,85],[22,113,84],[0,98,76]],
    [rim,shell,shell,rim],22,.94)
  f.joint('chest')
  f.ball([0,-19,0],[119,74,92],joint,20)
  f.shell([[271,57,55,0,-4],[249,111,71,0,-3],[214,165,92],[176,181,106,0,3],
    [127,177,120,0,7],[83,163,117,0,6],[41,140,107,0,4,8],[8,126,96,0,1,9],
    [-5,116,86,0,0,9]], [rim,shell,shell,shell,shell,shell,shell,rim],24,.95)
  f.joint('neck')
  f.shell([[104,49,47],[57,46,50,0,-6],[15,57,53],[1,58,56]], [joint,rim,joint],20)
  f.joint('head')
  f.ball([0,5,0],[52,49,52],joint,16)
  // A tilted jaw, forehead and occiput make the gaze readable in silhouette.
  f.shell([[191,13,19,0,-6],[185,39,47,0,-7],[173,60,71,0,-7],
    [152,78,90,0,-7],[125,88,102,0,-6],[98,90,106,0,-3],[70,87,104,0,1],
    [42,81,94,0,10],[17,72,75,0,24],[-8,58,54,0,42],[-27,39,36,0,61],
    [-34,22,21,0,71]], [shell],28,.93)

  for(const side of ['L','R'] as const){
    const sign=side==='L'?1:-1
    f.joint(`upperArm${side}`,sign)
    f.ball([-8,0,0],[67,67,68],joint,16)
    f.shell([[50,31,39,3],[36,51,55,5],[8,64,70,9],[-32,63,70,8],[-85,53,62,3],
      [-148,51,59,0,4],[-219,42,47,0,1],[-257,39,41],[-266,34,35]], [rim,shell,shell,shell,shell,shell,shell,rim],16,.97)
    f.joint(`forearm${side}`,sign)
    f.ball([0,0,0],[42,45,42],joint,16)
    f.shell([[-26,35,35],[-38,43,43],[-81,47,51,1,4],[-125,41,46,1,5],
      [-181,33,37],[-230,26,32],[-241,24,28]], [rim,shell,shell,shell,shell,rim],16)
    f.joint(`hand${side}`,sign)
    f.ball([0,0,0],[27,28,32],joint,12)
    f.shell([[-13,21,29],[-34,24,39,4],[-68,23,43,9],[-85,20,40,9]], [rim,shell,shell],14,.79)
    for(let i=0;i<4;i++){
      const z=29-i*19, length=[67,72,67,54][i]
      if(gripping){
        f.sweep([[12,-73,z,9],[6,-97,z,10],[-14,-105,z,9],[-32,-96,z,9],[-33,-78,z,7]],
          [shell,rim,shell,shell],8,1)
      }else{
        f.sweep([[11,-76,z,9.3],[9,-101,z,9],[-1,-78-length*.75,z*1.05,8.6],
          [-10,-78-length,z*1.06,7]], [shell,rim,shell],8,1)
      }
    }
    f.sweep([[-7,-30,25,15],[-20,-45,42,14],[-32,-66,gripping?34:55,12],
      [-33,-83,gripping?15:58,10]],[shell,rim,shell],9,1)

    f.joint(`thigh${side}`,sign)
    f.ball([0,0,0],[81,85,88],joint,16)
    f.shell([[2,64,77,0,-6],[-43,83,100,5,-7],[-116,88,106,4,1],
      [-195,80,94,1,7],[-290,64,74,-1,7],[-374,53,59],[-393,47,52]],
      [rim,shell,shell,shell,shell,rim],20,.97)
    f.joint(`shin${side}`,sign)
    f.ball([0,0,0],[57,60,59],joint,18)
    f.shell([[-39,48,49],[-60,55,58],[-120,62,73,2,-12],[-180,61,72,3,-16],
      [-249,47,58,2,-10],[-345,34,39,1,-2],[-394,32,37],[-404,29,34]],
      [rim,shell,shell,shell,shell,shell,rim],18,.98)
    f.joint(`foot${side}`,sign)
    f.ball([0,0,0],[37,42,42],joint,14)
    f.shell([[9,31,43],[-8,41,62,0,10],[-32,48,100,0,43],
      [-48,55,119,0,60],[-63,56,122,0,61],[-70,55,121,0,61],[-80,51,117,0,60]],
      [rim,shell,shell,shell,gap,sole],18,.75)
  }
  const geometry=f.build()
  geometry.deleteAttribute('uv')
  geometry.name='Pose mannequin'
  return {geometry,inverse:f.inverse}
}

const cache=new Map<boolean,ReturnType<typeof sculpt>>()
const finishes=[0xffffff,0xb4b4b4].map(color=>new MeshStandardMaterial({
  name:'Matte gray',color,vertexColors:true,metalness:.04,roughness:.61,
}))
export function dressMannequin(rig:Rig,partner=false,gripping=false) {
  if(!cache.has(gripping))cache.set(gripping,sculpt(gripping))
  const {geometry,inverse}=cache.get(gripping)!
  const skin=new SkinnedMesh(geometry,finishes[partner?1:0])
  rig.group.name=partner?'PartnerRig':'MannequinRig'
  skin.name=partner?'Partner':'Mannequin'
  skin.bind(new Skeleton(joints.map(j=>rig.bones[j]),inverse.map(m=>m.clone())),new Matrix4())
  skin.frustumCulled=false
  skin.castShadow=skin.receiveShadow=true
  rig.group.add(skin)
}
