import {Color, Matrix4, Skeleton, SkinnedMesh} from 'three'
import {Forge, makeMaterial} from '../character/forge'
import type {Rig} from '../rig'
import {joints} from '../types'

const dye=(hex:number,finish=0)=>({id:0,color:new Color(hex),u:(finish+.5)/8})
const coal=dye(0x1c2129),seal=dye(0x101a20,5),grip=dye(0x353338,5),web=dye(0x434642)
const denim=dye(0x3a555d),deep=dye(0x2c414c),seam=dye(0x243542),patch=dye(0x617679)
const hide=dye(0x6e4432,5),welt=dye(0x996034,5),boot=dye(0x553c33,5),ash=dye(0x92836b)
const wax=dye(0xca762a),rust=dye(0x914821),sun=dye(0xf7ab42),flax=dye(0xf4d89a)
const scarf=dye(0xbe412c),fold=dye(0x772d27),hem=dye(0xed6138),brass=dye(0xe8a756,2)
const rim=dye(0x627177,6),steel=dye(0x9ba6a4,6),lens=dye(0x126375,7)
const aqua=dye(0x41d8cf,3),flare=dye(0xcaffea,4)

function hood(f:Forge){
  f.joint('neck')
  f.shell([[92,63,69],[4,68,71],[-33,86,83]],[coal,fold])
  f.joint('head')
  // Asymmetric waxed rain hood with a stitched centre seam and a deep face opening.
  f.shell([[167,31,50,-9,-15],[156,72,86,-6,-8],[123,102,111,0,-3,-13],
    [80,113,126,0,0,-6],[5,118,117,0,-8],[-53,122,113,0,-12,10,7],
    [-77,118,108,0,-18,2,-6],[-97,102,92,0,-22]], [sun,sun,wax,wax,rust,wax,rust],16)
  f.sweep([[0,96,124,4],[0,138,95,4],[0,162,55,4],[0,168,0,4],[0,163,-75,4],
    [0,127,-117,4],[0,58,-132,4],[0,-35,-130,4]],[rust],6)
  f.shell([[102,58,47,0,62],[77,88,68,0,67],[28,94,69,0,64],
    [-44,83,66,0,59],[-72,53,58,0,55]], [rust,coal,seal,coal],14,.77)
  f.shell([[122,74,74,0,35,-13],[96,97,91,0,44,-6],[79,103,98,0,47,-4],
    [72,98,94,0,46,-5]],[wax,sun,rust],16)
  f.sweep([[-88,29,114,11],[0,34,136,10],[88,29,114,11]],[rim])
  for(const s of [-1,1]){
    f.joint('head',s)
    f.sweep([[78,29,106,15,24],[111,27,55,10,24],[119,31,5,10,25],
      [110,32,-65,10,23],[73,36,-111,9,22],[0,39,-130,9,22]],[hide,hide,boot,boot,boot],8)
    f.sweep([[46,31,92,45],[46,31,125,47],[46,31,135,46],[46,31,141,43],
      [46,31,142,36],[46,31,146,33],[46,31,149,27]],
      [grip,rim,brass,coal,lens,aqua],14)
    f.sweep([[25,34,150,3],[33,49,150,4],[50,55,150,3]],[flare],6)
    f.shell([[58,10,23,115,0],[53,13,28,115,0],[14,14,28,115,0],[8,9,23,115,0]],
      [steel,hide,rim],8,.4)
    f.sweep([[54,-27,90,29],[71,-36,120,31],[74,-38,128,31],[83,-44,142,28],
      [84,-45,144,23]],[seal,steel,rim,coal],12)
    for(const y of [-54,-45,-36])f.sweep([[68,y,155,2],[100,y,138,2]],[ash],5)
  }
  f.joint('head')
  f.shell([[12,19,20,0,119],[-15,49,38,0,110],[-46,56,36,0,108],
    [-66,35,25,0,109]], [grip,web,coal],10,.64)
  f.sweep([[0,-37,125,29],[0,-37,147,28],[0,-37,152,26],[0,-37,153,20]],
    [coal,rim,seal],12)
  for(let x=-12;x<=12;x+=8)f.sweep([[x,-49,155,2],[x,-25,155,2]],[rim],5)
}

function coat(f:Forge){
  f.joint('root')
  f.shell([[127,138,94],[35,161,105],[-36,179,115,0,-6],[-99,142,83]], [seam,deep,seam])
  f.joint('spine',1,'root',([,y])=>(43-y)/110)
  f.shell([[189,143,97],[63,154,103],[-2,171,111],[-64,174,117,0,-3,4,8],[-97,178,122,0,-7,6,-4]],
    [denim,deep,denim,deep],14)
  f.joint('chest',1,'spine',([,y])=>(24-y)/158)
  f.shell([[250,84,79],[223,155,95],[192,192,105],[132,186,116],[98,177,119,0,0,19],
    [87,178,119,0,0,19],[48,165,113],[-43,157,107],[-98,152,104],[-123,147,100]],
    [sun,wax,wax,rust,flax,denim,denim,deep,denim],14,.82)
  f.joint('root')
  f.shell([[88,165,111],[82,169,115],[31,174,117],[25,171,113]], [welt,boot,hide],14)
  f.shell([[78,33,11,0,116],[37,33,11,0,116]],[brass],8,.36)
  f.shell([[70,23,8,0,123],[45,23,8,0,123]],[boot],8,.4)
  for(const s of [-1,1]){
    f.joint('root',s)
    f.shell([[92,32,48,148,-32],[75,38,52,148,-32],[18,36,51,151,-35],[7,30,47,147,-35]],
      [welt,hide,boot],8,.53)
    f.joint('chest',s)
    f.sweep([[100,-38,87,22,10],[111,98,101,22,10],[130,195,87,24,13],
      [124,232,34,24,12],[114,229,-56,24,12],[95,147,-114,23,11]],
      [boot,hide,welt,welt,boot],8)
    f.shell([[165,26,13,119,100],[132,26,13,117,100]],[rim],8,.4)
    f.shell([[157,16,9,118,109],[140,16,9,117,109]],[grip],8,.4)
    for(const y of [59,40,21])f.sweep([[49,y,118,3],[78,y+5,112,3]],[ash],6)
  }
  f.joint('chest')
  f.sweep([[0,170,119,6],[0,99,122,6],[0,45,115,6],[0,-50,110,6]],[boot])
  f.shell([[297,84,87],[274,110,102,0,4,5,13],[257,115,106,0,6,6,-9],
    [240,131,106,0,6,34,6],[224,133,110,0,4,42,-7],[202,127,102,0,9,53]],
    [fold,scarf,hem,scarf,fold],16)
  // Framed pack, roll mat with brass end rivets and a lash-down pair.
  f.shell([[202,106,65,0,-155],[173,129,87,0,-161],[116,131,90,0,-164],
    [105,132,91,0,-164],[-66,128,87,0,-157],[-88,114,71,0,-152]],
    [ash,hide,boot,canvasDye,boot],12,.5)
  f.shell([[76,91,23,0,-245],[58,102,27,0,-245],[25,102,28,0,-245],
    [-48,94,23,0,-246]], [welt,hide,boot],10,.45)
  f.sweep([[-181,207,-172,51],[-171,207,-172,60],[171,207,-172,60],[181,207,-172,51]],
    [deep,patch,deep],14)
  for(const s of [-1,1]){
    f.joint('chest',s)
    f.sweep([[181,207,-172,39],[183,207,-172,37],[184,207,-172,28],[185,207,-172,14]],
      [denim,ash,deep],12)
    f.sweep([[74,-70,-190,11,6],[74,-39,-269,12,6],[74,65,-273,12,6],
      [74,142,-254,12,6],[74,231,-227,12,6],[74,268,-172,12,6],[74,237,-114,12,6]],
      [boot,hide,boot,hide,welt,hide])
    f.shell([[105,19,8,74,-260],[75,19,8,74,-260]],[brass],8,.4)
  }
}
const canvasDye=dye(0x888352)

function limbs(f:Forge,side:'L'|'R'){
  const s=side==='L'?1:-1
  f.joint(`upperArm${side}`,s)
  f.shell([[58,43,44],[29,70,76],[-21,78,82],[-78,74,78,0,0,-3,-9],
    [-93,73,76,0,0,-3,-9],[-155,64,68],[-185,65,66,0,-1,7,7],[-207,58,61],
    [-236,62,62,0,0,7,-9],[-266,52,57],[-309,45,48]],
    [sun,wax,wax,flax,side==='L'?rust:denim,denim,deep,denim,deep,seam])
  if(side==='L'){
    f.shell([[-105,70,73],[-111,72,76],[-161,68,71],[-170,63,64]],[fold,scarf,fold])
    f.sweep([[72,-135,-18,4],[75,-135,18,4]],[flax])
    f.sweep([[74,-117,0,4],[73,-153,0,4]],[flax])
  }
  f.joint(`forearm${side}`,s)
  f.shell([[49,38,38,0,-6],[7,52,58],[-41,58,63],[-84,55,60,0,0,0,6],
    [-99,58,62,0,0,5,0],[-119,53,58],[-182,49,50],[-233,39,43],[-266,34,37]],
    [seam,deep,denim,deep,patch,boot,hide,grip])
  for(const y of [-126,-156,-185,-213]){
    const r=52+(y+126)*.12
    f.shell([[y,r+3,r+7,0,0,1,6],[y-6,r+3,r+6,0,0,1,6],[y-24,r,r+3,0,0,1,6]],
      [side==='R'?flax:welt,side==='R'?ash:hide],10)
  }
  f.joint(`hand${side}`,s)
  f.shell([[24,33,36],[-13,37,42],[-49,42,49,2],[-87,38,45],[-104,29,37]],
    [grip,boot,grip,seal],10,.7)
  for(let i=0;i<4;i++){
    const z=32-21*i
    f.sweep([[32,-54,z,11],[35,-82,z,12],[21,-100,z,11],[-18,-101,z,11],
      [-35,-88,z,10],[-35,-69,z,9]],[hide,boot,grip,coal,grip],6)
  }
  f.sweep([[-17,-27,25,15],[-32,-46,35,15],[-43,-73,27,13],[-44,-84,7,10]],[boot,hide,grip])
  f.joint(`thigh${side}`,s,'root',([,y])=>(y+124)/173)
  f.shell([[40,66,73],[0,85,94,-6,-5],[-87,91,102,-5,-6],[-173,86,95],
    [-253,75,83],[-283,78,87,0,-3,-4,10],[-318,68,77],[-350,70,77,0,0,6,-8],
    [-386,61,69],[-446,54,60]], [deep,seam,deep,deep,seam,denim,deep,seam,coal])
  f.joint(`thigh${side}`,s)
  f.shell([[-172,90,99],[-196,88,97]],[boot])
  f.shell([[-206,28,58,75,0],[-222,31,60,75,0],[-252,30,59,73,0],[-319,25,51,67,0]],
    [patch,denim,seam],8,.48)
  f.ball([0,-440,0],[57,58,60],coal)
  f.joint(`shin${side}`,s)
  f.shell([[33,49,51],[-47,62,68],[-111,67,77,0,-8],[-166,60,71,0,-7],
    [-208,63,68,0,-10,0,-7],[-234,55,63,0,-7],[-250,61,65,0,-6],
    [-284,55,59,0,-5],[-387,49,56,0,-6],[-447,43,47]],
    [coal,seam,deep,denim,deep,welt,boot,hide,boot])
  f.shell([[50,41,29,0,28],[28,63,42,0,33],[17,67,42,0,34],[-38,66,41,0,32],
    [-49,60,39,0,32],[-77,44,33,0,21]],[grip,rim,side==='R'?rust:denim,steel,grip],10,.72)
  for(const y of [-271,-331,-379])f.shell([[y,57,62,0,-4],[y-18,57,61,0,-4]],[boot],10)
  for(const y of [-297,-317,-344,-364,-393])f.sweep([[-24,y,48,4],[0,y+5,56,4],[24,y,48,4]],[ash],6)
  f.joint(`foot${side}`,s)
  f.shell([[45,44,50,0,-6],[6,51,61,0,-4],[-18,55,93,0,28],
    [-43,55,108,0,40],[-57,57,110,0,41],[-63,58,114,0,42],[-80,58,114,0,42]],
    [hide,boot,hide,grip,welt,seal],12,.63)
  f.shell([[-6,45,45,0,88,9],[-26,54,57,0,95],[-54,55,58,0,95]],[boot,grip],12,.67)
}

function tailor(){
  const f=new Forge()
  coat(f)
  hood(f)
  limbs(f,'L')
  limbs(f,'R')
  const geometry=f.build(),material=makeMaterial(0x126062,0x7affee)
  geometry.name='Survivor • storm hood and expedition roll'
  material.name='Survivor • waxed canvas, denim and glass'
  return {geometry,material,inverse:f.inverse}
}

let pattern:ReturnType<typeof tailor>
export function dressSurvivor(rig:Rig){
  const {geometry,material,inverse}=pattern??=tailor()
  const skin=new SkinnedMesh(geometry,material)
  skin.name='Survivor'
  skin.bind(new Skeleton(joints.map(j=>rig.bones[j]),inverse.map(m=>m.clone())),new Matrix4())
  skin.frustumCulled=false
  skin.castShadow=skin.receiveShadow=true
  rig.group.name='Outlands'
  rig.group.add(skin)
}
