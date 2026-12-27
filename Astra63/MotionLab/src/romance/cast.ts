import {
  Float32BufferAttribute, Matrix4, MeshStandardMaterial, NumberKeyframeTrack, Skeleton, SkinnedMesh,
  type BufferGeometry,
} from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { Forge } from '../character/forge'
import type { Rig } from '../rig'
import { joints, type Motion } from '../types'
import { body, softenBody } from './body'
import { face, faceShapes, softenPortrait } from './face'
import { hands, handShapes, softenWrists } from './hands'
import { clamp, pulse, sceneFor, type Detail } from './direction'
export { isRomance } from './groups'

const shapes=[...faceShapes,...handShapes]
const skinName=(partner:boolean)=>partner?'RomancePartner':'RomanceLead'

/** Keep one standard nineteen-bone skin per actor. The changing regions are
 * modeled separately in bind space so a smile cannot alter the jacket or
 * hands. Relative normals keep the folded fingers correctly illuminated. */
function build(partner:boolean) {
  const name=skinName(partner)
  const clothes=new Forge()
  body(clothes,partner)
  const cloth=clothes.build()
  softenBody(cloth)
  // Reuse coincident seam vertices on the static wardrobe. The face and
  // hands keep their exact point order across all expression targets.
  const suit=mergeVertices(cloth,1e-5)
  function part<T extends string>(draw:(f:Forge,partner:boolean,shape?:T)=>void,
    soften?: (geo:BufferGeometry)=>void){
    return (shape?:T)=>{
      const f=new Forge()
      draw(f,partner,shape)
      const geometry=f.build()
      soften?.(geometry)
      return geometry
    }
  }
  const portrait=part(face,softenPortrait)
  const fingers=part(hands,softenBody)
  const head=portrait(),palms=fingers()
  const geometry=mergeGeometries([suit,head,palms])
  softenWrists(geometry,partner)
  geometry.name=name+' casual wear'
  geometry.deleteAttribute('uv')
  geometry.morphTargetsRelative=true
  geometry.morphAttributes={position:[],normal:[]}
  const count=geometry.getAttribute('position').count
  function target(label:string,source:BufferGeometry,shape:BufferGeometry,first:number) {
    for(const key of ['position','normal'] as const){
      const a=source.getAttribute(key),b=shape.getAttribute(key)
      if(a.count!==b.count)throw new Error('Mismatched topology in '+label)
      const delta=new Float32Array(count*3)
      for(let i=0;i<a.array.length;i++)delta[first*3+i]=b.array[i]-a.array[i]
      const attribute=new Float32BufferAttribute(delta,3)
      attribute.name=label
      geometry.morphAttributes[key]!.push(attribute)
    }
  }
  const offset=suit.getAttribute('position').count
  for(const key of faceShapes)target(key,head,portrait(key),offset)
  for(const key of handShapes)target(key,palms,fingers(key),offset+head.getAttribute('position').count)
  const material=new MeshStandardMaterial({name:name+' cotton and silk',vertexColors:true,
    metalness:0,roughness:.8})
  return {geometry,material,inverse:clothes.inverse}
}

// A gallery shares the two immutable models. No skeleton, expression array
// or object transform can be shared between cards or with the GLB exporter.
const wardrobe=new Map<boolean,ReturnType<typeof build>>()
// createPartner decorates its rig with a skin by returning a new object.
// The group is the stable instance identity on both sides of that boundary.
const skinFor=new WeakMap<Rig['group'],SkinnedMesh>()
export function dressRomance(rig:Rig,partner=false) {
  let asset=wardrobe.get(partner)
  if(!asset)wardrobe.set(partner,asset=build(partner))
  const skin=new SkinnedMesh(asset.geometry,asset.material)
  skin.name=skinName(partner)
  skin.frustumCulled=false
  skin.castShadow=skin.receiveShadow=true
  skin.bind(new Skeleton(joints.map(j=>rig.bones[j]),asset.inverse.map(m=>m.clone())),new Matrix4())
  rig.group.name=partner?'Companion':'Protagonist'
  rig.group.add(skin)
  skinFor.set(rig.group,skin)
  return skin
}

function expression(motion:Motion,t:number,partner:boolean,values:number[]|Float32Array,offset=0) {
  const frame=sceneFor(motion)?.(t)
  const d:Detail=(partner?frame?.other:frame?.face)??{}
  const length=motion.duration
  // Only add a reflex blink if the animator left that channel free. Two
  // overlapping blinks would make the eyelid reverse direction mid-stroke.
  // A blink suppresses pupil travel under the closed lid.
  const beat=(partner?.64:.29)*length
  const blink=d.blink??pulse(t*length,beat-.082,beat,beat+.111)
  const mouth=Math.max(1,(d.smile??0)+(d.sad??0)+(d.surprise??0)+(d.frown??0))
  for(const [i,key] of shapes.entries()){
    let weight=d[key]??0
    if(key==='blink')weight=blink
    if(key==='lookL'||key==='lookR')weight*=1-blink
    if(key==='smile'||key==='sad'||key==='surprise'||key==='frown')weight/=mouth
    values[offset+i]=clamp(weight)
  }
}

/** Apply immediately after posing a dressed actor, at normalized time t. */
export function applyRomance(rig:Rig,motion:Motion,t:number,partner=false){
  const weights=skinFor.get(rig.group)?.morphTargetInfluences
  if(weights)expression(motion,t,partner,weights)
}

/** glTF expects one interleaved weights channel per skin. Reading by
 * sampler identity handles catalog copies and excludes the internal
 * second-actor bone bake (whose sampler is a different function). */
export function romanceTracks(motion:Motion,times:Float32Array):NumberKeyframeTrack[] {
  if(!sceneFor(motion))return []
  return (motion.partner?[false,true]:[false]).map(partner=>{
    const values=new Float32Array(times.length*shapes.length)
    for(let i=0;i<times.length;i++){
      const t=i===times.length-1?1:times[i]/motion.duration
      expression(motion,t,partner,values,i*shapes.length)
    }
    return new NumberKeyframeTrack(skinName(partner)+'.morphTargetInfluences',times,values)
  })
}
