import {
  PerspectiveCamera, Scene, SkeletonHelper, SkinnedMesh,
  type LineBasicMaterial,
} from 'three'
import type { Motion } from './types'
import { createRig } from './rig'
import { createPartner } from './partner'
import { applyRomance, isRomance } from './romance/cast'
import { createRadio } from './modern/handset'
import { createProp, propFootprint } from './modern/props'
import { survivorFootprint } from './apocalypse/footprint'
import { dress,equip,isModern,isSurvivor } from './loadout'
import { rad } from './pose'
import { updateBow } from './bow'
import { createStage, disposeStage, updateStage } from './stage'
import { createFx } from './fx'
import { Guide, type Path } from './guides'
import { fov, setupView, type Angle } from './framing'

/** The same model, stage, camera and effects drive the tile and inspector. */
export class World {
  readonly scene = new Scene()
  readonly camera = new PerspectiveCamera(fov,1,.045,60)
  readonly rig = createRig()
  readonly stage: ReturnType<typeof createStage>
  private readonly fx: ReturnType<typeof createFx>
  readonly partner?: ReturnType<typeof createPartner>
  readonly radio?: ReturnType<typeof createRadio>
  readonly prop?: ReturnType<typeof createProp>
  private helpers: SkeletonHelper[]=[]
  private guide?:Guide

  constructor(readonly motion:Motion) {
    this.prop=motion.prop?createProp(motion.prop):undefined
    const footprint=motion.prop&&this.prop
      ?(isSurvivor(motion.group)?survivorFootprint:propFootprint)(motion.prop.id,this.prop.root):undefined
    this.stage=createStage(isModern(motion.group),!!motion.partner,footprint,isSurvivor(motion.group))
    dress(this.rig,motion.group,motion.mannequin,!!motion.prop||motion.weapon!=='none'||motion.group==='engineer')
    equip(this.rig,motion.weapon,motion.part?[motion.part.name]:[])
    this.fx=createFx(this.rig,motion)
    this.scene.add(this.stage,this.rig.group,this.fx.group)
    if(this.prop)this.scene.add(this.prop.root)
    if(motion.partner) {
      this.partner=createPartner(!!motion.partner.compression,motion.group,motion.mannequin,!!motion.prop)
      this.scene.add(this.partner.group)
      if(motion.partner.radio) {
        this.radio=createRadio()
        this.scene.add(this.radio)
      }
    }
  }

  frame(aspect:number,angle?:Angle) {
    return setupView(this.camera,this.motion,aspect,angle)
  }

  pose(t:number,effects:boolean,bones=false,path:Path='off') {
    const lead=this.motion.sample(t)
    this.rig.apply(lead)
    this.prop?.apply(t)
    if(this.motion.partner && this.partner){
      const {sample,compression}=this.motion.partner
      this.partner.apply(sample(t,lead))
      if(compression) this.partner.skin.morphTargetInfluences![0]=compression(t)
      if(this.radio && this.motion.partner.radio) this.radio.position.fromArray(this.motion.partner.radio(t))
    }
    if(!this.motion.mannequin && isRomance(this.motion.group)){
      applyRomance(this.rig,this.motion,t)
      if(this.partner)applyRomance(this.partner,this.motion,t,true)
    }
    const part=this.motion.part
    if(part){
      const piece=this.rig.bones.gripR.getObjectByName(part.name)!
      piece.position.fromArray(part.position(t))
      if(part.rotation){
        const [x,y,z]=part.rotation(t)
        piece.rotation.set(rad(x),rad(y),rad(z),'YXZ')
      }
      piece.updateMatrixWorld()
    }
    if(this.motion.weapon==='bow') updateBow(this.rig,this.motion,t)
    updateStage(this.stage,this.rig,this.partner)
    this.fx.group.visible=effects
    if(effects) this.fx.update(t)

    if(bones&&!this.helpers.length) for(const actor of [this.rig,this.partner]){
      if(!actor) continue
      const helper=new SkeletonHelper(actor.group)
      this.helpers.push(helper)
      const material=helper.material as LineBasicMaterial
      material.vertexColors=false
      material.color.set(actor===this.rig?0x67ffef:0xffc384)
      material.depthTest=false
      material.transparent=true
      helper.renderOrder=999
      helper.frustumCulled=false
      this.scene.add(helper)
    }
    for(const helper of this.helpers) helper.visible=bones
    if(this.guide&&path!==this.guide.target){
      this.guide.dispose()
      this.guide=undefined
    }
    if(path!=='off'){
      if(!this.guide) {
        this.guide=new Guide(path,this.motion)
        this.scene.add(this.guide.group)
      }
      this.guide.update(this.rig,t,this.partner)
    }
  }

  dispose(){
    this.fx.dispose()
    disposeStage(this.stage)
    this.helpers.forEach(h=>h.dispose())
    this.guide?.dispose()
    this.scene.traverse(obj=>{
      if(obj instanceof SkinnedMesh) obj.skeleton.dispose()
    })
    this.scene.clear()
  }
}
