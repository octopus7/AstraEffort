import {createRig} from './rig'
import {dressPartner} from './modern/uniform'
import {dressMannequin} from './mannequin'
import {dressLifePartner} from './life/uniform'
import {isLife} from './life/groups'
import {dressRomance,isRomance} from './romance/cast'
import {joints} from './types'
import {Float32BufferAttribute,SkinnedMesh,type BufferGeometry} from 'three'
import {clamp} from './pose'

// Track names must remain unique when two independent skins occupy one scene.
export const partnerPrefix='partner_'

// The back stays on the ground. Deflect just the front of the light vest.
// A relative glTF shape key keeps this movement on the same clock as both rigs.
export const vestTravel=.042
const flexible=new WeakMap<BufferGeometry,BufferGeometry>()
function softVest(source:BufferGeometry) {
  const geometry=source.clone()
  const xyz=geometry.getAttribute('position'), index=geometry.getAttribute('skinIndex')
  const delta=new Float32Array(xyz.count*3)
  for(let i=0;i<xyz.count;i++){
    const joint=joints[index.getX(i)]
    if(joint!=='chest' && joint!=='spine') continue
    const h=xyz.getY(i)-1.26
    const depth=clamp(xyz.getZ(i)/.105)
    const width=clamp((.167-Math.abs(xyz.getX(i)))/.081)
    const length=clamp((.172-Math.abs(h-.052))/.1)
    delta[i*3+2]=-vestTravel*depth*width*length
  }
  const attribute=new Float32BufferAttribute(delta,3)
  attribute.name='VestCompression'
  geometry.morphAttributes.position=[attribute]
  geometry.morphTargetsRelative=true
  return geometry
}

export function createPartner(compressible=false,group?:string,mannequin=false,gripping=false){
  const rig=createRig()
  if(mannequin)dressMannequin(rig,true,gripping)
  else if(group&&isLife(group))dressLifePartner(rig)
  else if(isRomance(group))dressRomance(rig,true)
  else dressPartner(rig,true)
  for(const name of joints) rig.bones[name].name=partnerPrefix+name
  const skin=rig.group.children.find(n=>n instanceof SkinnedMesh)!
  if(compressible){
    if(!flexible.has(skin.geometry))flexible.set(skin.geometry,softVest(skin.geometry))
    skin.geometry=flexible.get(skin.geometry)!
    skin.updateMorphTargets()
  }
  return {...rig,skin}
}
