import assert from 'node:assert/strict'
import { AnimationMixer, LoopOnce, Vector3, type Object3D } from 'three'
import { World } from '../src/world'
import { bakeMotion } from '../src/export'
import type { V } from '../src/types'
import romance from '../src/romance'

// These are measurements on the displayed nodes. Do not call the arm solvers
// or read the pose targets to check where a hand or object ended up.
const at=(obj:Object3D,p:V=[0,0,0])=>new Vector3(...p).applyMatrix4(obj.matrixWorld)
const palmL:V=[-.026,-.09,.009],palmR:V=[.026,-.09,.009]
const sides=['L','R'] as const
function contacts(id:number,t:number,stage:World,tol:number) {
  const a=stage.rig.bones,b=stage.partner?.bones
  const during=(start:number,end=1)=>t>=start&&t<=end
  const prop=(name:string,p?:V)=>at(stage.prop!.root.getObjectByName(name)!,p)
  const gap=(left:Vector3,right:Vector3,d=0,slack=0)=>{
    const error=Math.abs(left.distanceTo(right)-d)
    assert.ok(error<=tol+slack,'R'+id+' @ '+t.toFixed(5)+' socket residual '+(error*1000).toFixed(3)+'mm')
  }
  switch(id){
    case 1:
      gap(at(a.handL,[-.024,-.068,0]),prop('Phone',[.029,-.034,.006]))
      if(during(.19,.35)||during(.61,.65)){
        const finger=at(a.handR,[-.003,-.163,.029])
        const local=stage.prop!.root.getObjectByName('Phone')!.worldToLocal(finger)
        assert.ok(Math.abs(local.z+.006)<tol&&Math.abs(local.x)<.041&&Math.abs(local.y)<.081)
      }
      break
    case 2:
      gap(at(a.handR,[.058,-.0875,-.009]),prop('Cup'))
      if(t<=.12||t>=.875)gap(at(a.handL,[-.058,-.0875,-.009]),prop('Cup'))
      if(during(.39,.59))gap(at(a.head,[0,.03,.105]),prop('Cup',[0,.081,-.033]))
      break
    case 4:
      gap(at(a.forearmL,[0,-.252,0]),prop('Watch'))
      break
    case 5:
      if(during(.28,.595))gap(at(a.handR,[.016,-.068,0]),at(a.forearmL,[0,-.051,0]),.067)
      break
    case 6:{
      const relative=stage.prop!.root.getObjectByName('Phone')!.worldToLocal(prop('Draft'))
      if(t<.01||t>.73)assert.ok(relative.z>-.0056)
      if(during(.31,.55))assert.ok(relative.z<-.0059)
      break
    }
    case 7:
      gap(at(a.handR,[.024,-.068,0]),prop('Phone',[-.029,-.034,.006]))
      if(during(.395))gap(at(a.head,[-.108,.073,.008]),prop('Phone',[0,.05,-.006]))
      break
    case 8:
      if(during(.425,.575)){
        gap(at(a.handL,[-.03,-.075,0]),prop('Tote',[.044,-.009,0]))
        gap(at(a.handR,[.03,-.075,0]),prop('Tote',[-.044,-.009,0]))
      }
      break
    case 18:
      if(during(.127,.165)||during(.328,.36)||during(.724,.797))
        gap(at(a.handL,[.003,-.163,.029]),at(a.handR,[-.003,-.163,.029]),.002)
      break
    case 33:
      gap(at(a.gripL),at(b!.gripR),Math.hypot(.026,.016,.042))
      break
    case 34:
      gap(at(a.handL,[-.03,-.075,0]),prop('Parasol'))
      if(during(.56))gap(at(b!.handR,[.027,-.075,0]),prop('Parasol',[0,.143,0]))
      break
    case 35:
      gap(at(a.gripL),prop('SelfiePhone',[.048,-.047,.008]))
      break
    case 36:
      gap(at(a.handR,[.031,-.076,.023]),prop('DessertFork'))
      if(t<=.549)gap(prop('DessertFork',[0,.014,.132]),prop('StrawberryBite'))
      if(during(.616))gap(at(b!.head,[0,.026,.057]),prop('StrawberryBite'))
      break
    case 37:
      gap(at(a.gripR),prop('CityMap',[-.205,-.036,.012]))
      gap(at(b!.gripR),prop('CityMap',[.192,-.081,.023]))
      break
    case 38:
      if(during(.423))gap(at(b!.head,[.108,.074,.005]),prop('EarbudL'))
      if(during(.555))gap(at(a.head,[-.108,.074,.005]),prop('EarbudR'))
      break
    case 39:
      gap(at(a.gripR),at(b!.gripL),Math.hypot(.058,.034,.01))
      gap(at(a.gripL),at(b!.chest,[-.195,.264,.026]))
      gap(at(b!.gripR),at(a.chest,[.166,.032,-.031]))
      break
    case 44:{
      const first=at(a.handL,palmL),second=at(b!.handR,palmR)
      if(during(.24,.4))assert.ok(first.distanceTo(second)>.11,'Wait before answering')
      if(during(.59))gap(first,second)
      break
    }
    case 47:
      gap(at(a.handL,palmL),at(b!.handR,palmR))
      gap(at(a.handR,palmR),at(b!.handL,palmL))
      if(during(.43,.737))gap(at(a.head,[0,.165,.117]),at(b!.head,[0,.165,.117]))
      break
    case 48:
      if(during(.64)){
        gap(at(a.handL,[-.013,-.159,.03]),at(b!.handR,[.013,-.159,.03]))
        gap(at(a.handR,[.024,-.155,-.013]),at(b!.handL,[-.024,-.155,-.013]))
      }
      break
    case 49:
      // The second grip arrives before the first one releases.
      if(t<=.54)gap(at(b!.gripL),prop('Bouquet',[.008,-.039,.044]))
      if(during(.488))gap(at(a.gripL),prop('Bouquet',[.018,.022,-.042]))
      break
    case 50:
      if(during(.309,.441)){
        gap(at(a.gripR),prop('RoseGift',[-.055,-.100,.038]))
        gap(at(b!.gripL),prop('RoseGift',[.055,-.100,-.038]))
      }
      if(during(.461,.572)){
        gap(at(a.gripL),prop('TealGift',[-.055,-.100,.038]))
        gap(at(b!.gripR),prop('TealGift',[.055,-.100,-.038]))
      }
      break
    case 51:
      if(during(.725))gap(at(a.gripL),at(b!.gripR),Math.hypot(.037,.042,.005))
      break
    case 52:
      for(const side of sides)gap(at(b![`grip${side}`]),prop('RingCase',[side==='L'?.041:-.041,-.054,-.019]))
      break
    case 53:
      if(during(.479,.552)){
        gap(at(a.gripR),prop('LoveLetter',[-.077,-.076,-.025]))
        gap(at(b!.gripL),prop('LoveLetter',[.077,-.073,-.023]))
      }
      break
    case 54:
      for(const side of sides)gap(at(a[`grip${side}`]),prop('BirthdayCake',[-.045,-.043,side==='L'?-.079:.079]))
      if(during(.564))gap(prop('CandleFlames'),prop('BirthdayCake',[0,-.092,0]))
      break
    case 55:
      if(during(.568,.664)){
        gap(at(a.gripR),prop('DateTicket',[-.067,-.053,-.025]))
        gap(at(b!.gripL),prop('DateTicket',[.085,0,.032]))
      }
      break
    case 56:
      if(during(.576,.679))gap(at(b!.handR,[-.00312,-.16952,.03016]),prop('Snapshot',[.015,.013,-.001]))
      break
    case 58:
      if(during(.391,.612))gap(at(a.gripR),at(b!.forearmR,[-.1033,-.083,-.0395]))
      break
    case 60:{
      if(during(.516))gap(at(a.gripR),at(b!.chest,[.086,-.03,-.126]))
      if(during(.537))gap(at(a.gripL),at(b!.chest,[-.086,.127,-.126]))
      if(during(.58))gap(at(b!.gripR),at(a.chest,[.086,-.03,-.119]))
      if(during(.616,.652)||during(.741,.774)||during(.868))
        gap(at(b!.gripL),at(a.chest,[-.086,.127,-.119]))
      break
    }
    case 62:
      if(during(.469,.555)){
        gap(at(a.gripR),prop('Kerchief',[-.0517,-.0372,.0316]))
        gap(at(b!.gripL),prop('Kerchief',[.054,.0175,.0282]))
      }
      break
    case 64:
      if(during(.448,.802)){
        const lead=stage.scene.getObjectByName('RomanceLead')!
        assert.ok('morphTargetInfluences' in lead)
        assert.ok((lead.morphTargetInfluences as number[])[15]>.98)
        assert.ok(stage.partner!.skin.morphTargetInfluences![15]>.98)
        assert.ok(at(a.handR,[.012,-.105,-.042]).distanceTo(at(b!.handR,[.01248,-.1092,-.04368]))<.043)
      }
      break
  }
}

export function checkContacts(scope:'published'|'held'){
  const checked=[1,2,4,5,6,7,8,18,33,34,35,36,37,38,39,44,47,48,49,50,51,52,53,54,55,56,58,60,62,64]
  const errors:string[]=[]
  for(const id of checked){
    const m=romance[id-1]
    if(!!m.excludeFromRelease!==(scope==='held'))continue
    const live=new World(m),baked=new World(m)
    const mixer=new AnimationMixer(baked.scene)
    const clip=bakeMotion(m)
    const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
    action.clampWhenFinished=true
    try {
      const n=Math.ceil(m.duration*120)
      const ticks=[m.preview!,.946,.23,...m.markers.map(m=>m.at),...Array.from({length:n+1},(_,i)=>i/n)]
      for(const t of ticks){
        live.pose(t,false)
        contacts(id,t,live,.001)
        action.reset().play()
        mixer.setTime(t*clip.duration)
        baked.scene.updateMatrixWorld(true)
        contacts(id,t,baked,.004)
      }
    }catch(e){errors.push(m.id+' '+(e as Error).message)}
    finally{mixer.stopAllAction();live.dispose();baked.dispose()}
  }
  assert.deepEqual(errors,[])
}
