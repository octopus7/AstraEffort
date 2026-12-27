import { Color, MathUtils, Vector3, type BufferGeometry } from 'three'
import type { Forge } from '../character/forge'
import { joints, type V } from '../types'

export const handShapes = [
  'curlL', 'curlR', 'pointL', 'pointR', 'peaceL', 'peaceR', 'pinkyL', 'pinkyR',
] as const
export type HandShape = typeof handShapes[number]

// Wrist space, millimetres. Model the left hand and mirror about X for the
// right hand. The index is on the +Z edge, and the palm faces inward (-X).
const dye = (id:number, hex:number) => ({ id, color:new Color(hex), u:.5 })
const palettes = [
  { skin:dye(1,0xffcbab), nail:dye(2,0xffbfaf) },
  { skin:dye(3,0xd99c7a), nail:dye(4,0xeab79a) },
]
const along = (a:V,b:V,t:number):V => [
  a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1]), a[2]+t*(b[2]-a[2]),
]

/** The rounded ends of the wrist overlap during flexion. On both surfaces
 * use the same radial normal about the pivot, which stays continuous even
 * on a full pronation. Keep the watch, bracelet and finger shapes intact. */
export function softenWrists(geometry:BufferGeometry,partner:boolean):void {
  const {position,normal,color,skinIndex}=geometry.attributes
  const skin=palettes[Number(partner)].skin.color
  const radial=new Vector3(),n=new Vector3()
  for(let i=0;i<position.count;i++){
    const joint=joints[skinIndex.getX(i)]
    const palm=joint==='handL'||joint==='handR'
    if(!palm && joint!=='forearmL' && joint!=='forearmR')continue
    if(Math.abs(color.getY(i)-skin.g)>1e-5 || Math.abs(color.getZ(i)-skin.b)>1e-5)continue
    radial.fromBufferAttribute(position,i)
    radial.x-=joint.endsWith('L')?.205:-.205
    radial.y-=.895
    if(palm && radial.y<-.005)continue
    const blend=palm?1:MathUtils.smoothstep(-radial.y,-.025,-.005)
    if(blend===0)continue
    n.fromBufferAttribute(normal,i).lerp(radial.normalize(),blend).normalize()
    normal.setXYZ(i,n.x,n.y,n.z)
  }
  normal.needsUpdate=true
}

// Flatten the back of the hand towards the knuckles. Leave a soft pad at the
// base of the thumb, and raise the edge joining the shorter little finger.
function palm(f:Forge,skin:typeof palettes[number]['skin'],scale:number,closed:boolean) {
  const ring=(y:number,w:number,d:number,x=0,z=0,pad=0,arch=0)=>
    Array.from({length:12},(_,i):V=>{
      const a=i*Math.PI/6, s=Math.sin(a), c=Math.cos(a)
      const heel=Math.max(0,(c-s)*.707)**4
      return [
        x+w*scale*s-pad*heel,
        y+arch*(c*c-.56*c),
        z+(d*scale+.45*pad*heel)*c,
      ]
    })
  const end=closed?-5:4
  const rows=[
    ring(25,8,9), ring(19,18,19), ring(10,24,26), ring(-4,27.4,29.6),
    ring(-27,23,34,0,1,6), ring(-47,20,38,1,0,11),
    ring(-68,17.5,38.5,2.5,0,5,3), ring(-79,15,38,closed?2:4,0,2,5),
    ring(-86,11,33,closed?0:4,1,0,5), ring(-90,5,17,end,6,0,2),
  ]
  f.surface(rows,[skin],true,1,[1,1,1,1,1,1,.99,.97,.95,.89])
  f.fan(rows[0],[0,26,0],skin,[0,1,0])
  f.fan(rows.at(-1)!,[end,-91,6],skin,[0,-1,0])
}

/** Each shape retains the same stations, winding and vertex order. The nail
 * plate follows the distal phalanx as it turns back towards the palm. */
function finger(f:Forge, palette:typeof palettes[number], radius:number,
                base:V, first:V, second:V, tip:V, back:V) {
  const r=radius
  const root:V=[base[0]*.53,base[1]+13,base[2]*.82]
  // Round the joints without pulling the control points far into the crease.
  const arc=(a:V,b:V,c:V) => along(b,along(a,c,.5),.08)
  f.sweep([
    [...root,r*1.22,r*1.1], [...arc(root,base,first),r*1.2,r*1.09],
    [...along(base,first,.76),r,r*.96],
    [...arc(base,first,second),r*1.02,r*.96], [...along(first,second,.32),r*.93,r*.92],
    [...along(first,second,.72),r*.87,r*.87], [...arc(first,second,tip),r*.88,r*.85],
    [...along(second,tip,.59),r*.81,r*.8],
    [...along(second,tip,.88),r*.64,r*.62], [...tip,r*.26,r*.3],
  ],[palette.skin],7,1)

  const axis=new Vector3(...tip).sub(new Vector3(...second)).normalize()
  const width=axis.clone().cross(new Vector3(...back)).normalize()
  const normal=width.clone().cross(axis)
  const at=(t:number,h:number,w=0):V => new Vector3(...along(second,tip,t))
    .addScaledVector(normal,r*h).addScaledVector(width,r*w).toArray()
  // Sink the plate perimeter into the fingertip to keep it attached at all
  // intermediate weights, even as the distal section turns over.
  f.fan([
    at(.26,.61), at(.35,.49,-.45), at(.76,.43,-.42), at(.88,.45,-.24),
    at(.88,.45,.24), at(.76,.43,.42), at(.35,.49,.45),
  ],at(.59,.88),palette.nail,normal.toArray())
}

// MCP heights and lengths follow the arch of the knuckles. Flexion increases
// towards the little finger in the relaxed pose. Each row goes from the
// proximal base through the PIP and DIP to the fingertip.
const open: [V,V,V,V][] = [
  [[5,-76,26], [3,-117,29], [-4,-141,30], [-13,-159,30]],
  [[6,-80,9], [2,-122,9], [-6,-147,9], [-16,-165,9]],
  [[5,-77,-9], [-1,-115,-11], [-11,-139,-12], [-24,-155,-13]],
  [[2,-70,-26], [-6,-103,-30], [-16,-121,-32], [-28,-134,-32]],
]
const folded: [V,V,V][] = [
  [[-20,-100,26], [-44,-96,26], [-52,-77,26]],
  [[-21,-104,9], [-46,-98,9], [-54,-78,9]],
  [[-22,-100,-9], [-45,-94,-9], [-51,-75,-9]],
  [[-19,-99,-25], [-42,-95,-26], [-52,-78,-26]],
]

// The opposing thumb crosses the folded fingers, leaving a roughly 25 mm
// diameter grip parallel to Z. The promise gesture leaves the thumb free.
const thumbs:Record<string,[V,V,V,V,V]>={
  rest:  [[-9,-28,17],[-23,-51,38],[-27,-74,48],[-28,-96,48],[-.52,0,1]],
  curl:  [[-11,-27,19],[-35,-43,33],[-58,-61,31],[-66,-84,14],[-1,0,.5]],
  point: [[-11,-42,21],[-34,-55,29],[-51,-67,22],[-64,-80,1],[-1,0,.5]],
  peace: [[-11,-42,21],[-34,-54,26],[-53,-68,14],[-61,-80,-10],[-1,0,.5]],
  pinky: [[-9,-36,20],[-17,-59,41],[-19,-81,54],[-19,-103,64],[-.3,.25,1]],
}

export function hands(f:Forge,partner:boolean,shape?:HandShape):void {
  const palette=palettes[Number(partner)]
  const scale=partner?1.04:1
  for(const side of ['L','R'] as const) {
    const gesture=shape?.endsWith(side)?shape.slice(0,-1):'rest'
    const closed=gesture!=='rest'
    const mirror=side==='L'?1:-1
    f.joint(`hand${side}`,mirror)
    palm(f,palette.skin,scale,closed)
    for(const [i,[base,a,b,c]] of open.entries()) {
      let [first,second,tip]=closed?folded[i]:[a,b,c]
      if(gesture==='point' && i===0) {
        first=[5,-118,28]; second=[4,-143,29]; tip=[3,-163,29]
      } else if(gesture==='peace' && i===0) {
        first=[5,-115,42]; second=[3,-138,52]; tip=[1,-156,60]
      } else if(gesture==='peace' && i===1) {
        first=[4,-120,-4]; second=[1,-143,-12]; tip=[-2,-162,-19]
      } else if(gesture==='pinky' && i===3) {
        // R064 hooks a fingertip through the gap near (-11,-103,-41).
        first=[4,-105,-40]; second=[-12,-119,-42]; tip=[-28,-114,-42]
      }
      finger(f,palette,[8.6,8.9,8.5,7.4][i]*scale,base,first,second,tip,
        [second[1]-tip[1],tip[0]-second[0],0])
    }
    finger(f,palette,11.7*scale,...thumbs[gesture])
  }
}
