import assert from 'node:assert/strict'
import {test} from 'node:test'
import {AnimationMixer,LoopOnce,Vector3,type Object3D} from 'three'
import {entries} from '../src/catalog'
import {bakeMotion,exportGlb} from '../src/export'
import {World} from '../src/world'
import type {V} from '../src/types'

const added=entries.filter(m=>m.theme==='modern'&&m.prop)
const sides=['L','R'] as const
const point=(node:Object3D,xyz:V=[0,0,0])=>new Vector3(...xyz).applyMatrix4(node.matrixWorld)

test('codes, casts and isolated prop instances for W129–W160',async()=>{
  assert.deepEqual(added.map(m=>m.code),Array.from({length:32},(_,i)=>'W'+(129+i)))
  for(const [index,m] of added.entries()){
    assert.equal(m.group,['cargo','stretcher','vehicle','hatch'][index>>3])
    assert.equal(!!m.partner,index<16)
    const a=new World(m),b=new World(m)
    try{
      a.pose(.56,false)
      const snapshot=a.prop!.meshes.map(n=>n.matrixWorld.clone())
      b.pose(.16,false)
      assert.ok(snapshot.length)
      for(const [k,node] of a.prop!.meshes.entries()){
        assert.notEqual(node,b.prop!.meshes[k])
        assert.equal(node.geometry,b.prop!.meshes[k].geometry)
        assert.ok(node.matrixWorld.equals(snapshot[k]))
      }
      a.pose(.07,false)
      a.pose(.56,false)
      a.prop!.meshes.forEach((node,k)=>assert.ok(node.matrixWorld.equals(snapshot[k]),m.code))
      assert.equal(!!a.scene.getObjectByName('CargoSill'),m.code==='W134')
      assert.equal(!!a.scene.getObjectByName('CableCover'),m.code==='W142')
    }finally{a.dispose();b.dispose()}
  }
  await assert.rejects(exportGlb([added[0],added[5]]),/Incompatible scene props/)
  await assert.rejects(exportGlb([added[8],added[13]]),/Incompatible scene props/)
  await assert.rejects(exportGlb([added[24],added[31]]),/Incompatible scene props/)
})

// Measure sockets on actual nodes, independently of the author's IK functions.
// Check between baked keys as well as at exact beats and after backward seeks.
function contacts(w:World,id:number,t:number,tolerance:number){
  const root=w.prop!.root,bones=w.rig.bones
  const fixed=(name:string)=>root.getObjectByName(name)!
  const at='W'+id+' @ '+t.toFixed(5)
  const match=(a:Vector3,b:Vector3,label:string)=>{
    const gap=a.distanceTo(b)
    assert.ok(gap<tolerance,at+' '+label+' '+(gap*1000).toFixed(3)+' mm')
  }
  const between=(a:number,b=1)=>t>=a&&t<=b
  const grip=(side:'L'|'R',target:V,node?:Object3D)=>
    match(point(bones[`grip${side}`]),node?point(node,target):new Vector3(...target),'grip'+side)
  if(id<=136){
    const both=id===129||id===136
    if(id===129&&t<.25||id===136&&t>.732)return
    for(const s of [1,-1]){
      const actor=s===1?bones:w.partner!.bones
      for(const side of sides){
        const h=side==='L'?1:-1
        if(both||s===h)match(point(actor[`grip${side}`]),
          point(fixed('CargoBox'),[-s*.455,.06,both?-.125*s*h:0]),'cargo rail')
      }
    }
  }else if(id<=144){
    const cart=fixed('stretcher')
    match(point(w.partner!.bones.root),point(cart,[0,.948,-.024]),'mattress')
    if(id===137&&t<.246)return
    grip('R',[-.27,.95,-1.155],cart)
    if(id!==144||t<=.49||t>=.979)grip('L',[.27,.95,-1.155],cart)
    if(id===144&&between(.667,.859))grip('L',[.132,.126,.03],w.partner!.bones.head)
  }else if(id<=152){
    if(id===145&&between(.074,.23))grip('L',[.06,.52,-.77],fixed('vehicleDoor'))
    if((id===145&&t>=.963)||(id===146&&t<=.028)||(id===151&&t>=.9)){
      grip('L',[.61,1.27,.72]);grip('R',[.27,1.27,.72])
    }
    if(id===147&&between(.286,.328)){
      grip('L',[.59,1.325,-1.96]);grip('R',[-.59,1.325,-1.96])
    }
    if(id===148&&between(.63,.65))grip('R',[.301,.044,-3.521])
    if(id===149&&t>=.7){
      grip('L',[.849,1.994,.478]);grip('R',[.942,1.568,-.1])
    }
    if(id===150&&between(.39,.56))grip('R',[-.59,1.421,-1.96])
    if(id===151&&between(.162,.361))grip('R',[.942,1.189,-.1])
    if(id===152&&between(.434,.46)){
      grip('L',[-.064,.044,-3.611]);grip('R',[.38,.048,-3.608])
    }
    const deck=id===147&&t>=.64?.91:id===149&&t>=.7?.36:undefined
    if(deck!==undefined)for(const side of sides){
      const height=Math.min(...[-.072,.156].map(z=>point(bones[`foot${side}`],[0,-.08,z]).y))
      assert.ok(Math.abs(height-deck)<tolerance,at+' deck '+side)
    }
  }else{
    if(id===153&&between(.18,.586)||id===154&&between(.2,.805)||id===156&&between(.193,.719))
      grip(id===154?'L':'R',[.083,0,0],fixed('HatchLever'))
    if(id===155&&between(.17,.224)){
      grip('L',[-.325,1.248,-.095],fixed('HatchDoor'))
      grip('R',[-.71,1.172,-.095],fixed('HatchDoor'))
    }
    if(id===156&&between(.235,.562))
      match(point(bones.footL,[0,-.08,.156]),point(fixed('HatchDoor'),[-.581,.29,-.063]),'toe')
    if(id===157&&between(.238,.733)){
      grip('L',[-.27,1.28,-.14],fixed('HatchSlide'))
      grip('R',[-.27,1.04,-.14],fixed('HatchSlide'))
    }
    for(const side of sides){
      const s=side==='L'?1:-1
      if(id===158&&(between(.19,.43)||between(.624,.85))){
        const theta=((s===1?-36:144)-(t>.5?72:0))*Math.PI/180
        grip(side,[.295*Math.cos(theta),.295*Math.sin(theta),0],fixed('HatchWheel'))
      }
      if(id===159&&between(.315,.811))grip(side,[s*.153,.065,-.895],fixed('HatchFloor'))
      if(id===160&&between(.29,.854))grip(side,[s*.184,-.065,-1.005],fixed('HatchOverhead'))
    }
  }
}

test('contact, nested pivot playback and loop continuity at 120 Hz',()=>{
  for(const m of added){
    const id=Number(m.code.slice(1))
    const live=new World(m),baked=new World(m)
    const mixer=new AnimationMixer(baked.scene)
    const clip=bakeMotion(m,60)
    const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
    action.clampWhenFinished=true
    try{
      live.pose(0,false)
      const initial=live.prop!.meshes.map(n=>n.matrixWorld.clone())
      const n=Math.ceil(120*m.duration)
      const ticks=[.96,.04,.61,...m.markers.map(b=>b.at),...Array.from({length:n+1},(_,i)=>i/n)]
      for(const t of ticks){
        live.pose(t,false)
        action.reset().play()
        mixer.setTime(t*clip.duration)
        baked.scene.updateMatrixWorld(true)
        contacts(live,id,t,.001)
        contacts(baked,id,t,.004)
        for(const [i,node] of live.prop!.meshes.entries()){
          const dest=baked.prop!.meshes[i]
          assert.ok(point(node).distanceTo(point(dest))<.004,m.code+' position '+node.name)
          assert.ok(node.quaternion.angleTo(dest.quaternion)<.04,m.code+' rotation '+node.name)
          if(m.loop&&t===1)assert.ok(node.matrixWorld.elements.every((v,k)=>
            Math.abs(v-initial[i].elements[k])<1e-5),m.code+' seam '+node.name)
        }
      }
    }finally{mixer.stopAllAction();live.dispose();baked.dispose()}
  }
})
