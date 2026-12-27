import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Quaternion, Vector3, SkinnedMesh } from 'three'
import { createRig } from '../src/rig'
import { joints, type Motion } from '../src/types'
import romance, { groups } from '../src/romance'
import { icons } from '../src/romance/icons'
import { englishTitles, japaneseTitles, terms, ui } from '../src/romance/lang'
import { applyRomance, dressRomance, romanceTracks } from '../src/romance/cast'
import { World } from '../src/world'
import { bakeMotion, exportGlb } from '../src/export'
import { createProp } from '../src/modern/props'

const code=(i:number)=>'R'+String(i+1).padStart(3,'0')
const sides=['L','R'] as const
const props=romance.filter(m=>m.prop)

test('R001–064 contain eight schools of eight, one ID per performance and full localization',()=>{
  assert.equal(romance.length,64)
  assert.equal(romance.filter(m=>m.partner).length,32)
  assert.deepEqual(Object.keys(groups),Object.keys(icons))
  assert.equal(Object.keys(groups).length,8)
  assert.equal(new Set(romance.map(m=>m.id)).size,64)
  for(const [group,data] of Object.entries(groups)){
    assert.equal(data.items.length,8,group)
    assert.ok(data.items.every(m=>m.group===group))
    assert.ok(ui[data.label],data.label)
  }
  assert.deepEqual(Object.values(groups).flatMap(g=>g.items),romance)
  for(const language of [englishTitles,japaneseTitles]){
    assert.deepEqual(Object.keys(language).sort(),romance.map((_,i)=>code(i)))
    assert.equal(new Set(Object.values(language)).size,64)
    for(const title of Object.values(language))assert.doesNotMatch(title,/[가-힣]/)
  }
  for(const [i,m] of romance.entries()){
    assert.match(m.id,/^romance-[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.equal(m.en,englishTitles[code(i)])
    assert.equal(m.weapon,'none')
    assert.equal(!!m.partner,i>=32,m.id)
    assert.ok(m.preview!>0&&m.preview!<1)
    assert.ok(m.markers.length>=3)
    assert.ok(m.markers.every(({at},k)=>at>=0&&at<=1&&(!k||at>m.markers[k-1].at)))
    if(m.partner)assert.ok(ui[m.partner.role])
    for(const key of [...m.markers.map(m=>m.label),...m.tags??[]]){
      assert.ok(terms[key]?.every(s=>s.trim().length&&!/[가-힣]/.test(s)),m.id+' '+key)
    }
  }
  // These five scenes deliberately avoid duplicate actions in other themes.
  for(const [number,id] of [[5,'wrist-shoulder-release'],[6,'type-and-erase'],[16,'stifle-a-laugh'],
    [36,'share-a-bite'],[38,'share-earbuds']] as const)assert.equal(romance[number-1].id,'romance-'+id)
})

test('both actors can be sought independently with planted legs, continuous rotations and closed loops',()=>{
  const rig=createRig(),position=new Vector3(),target=new Vector3()
  const previous=joints.map(()=>new Quaternion())
  const signatures=new Set<string>()
  for(const m of romance){
    const at=(t:number)=>{
      const lead=m.sample(t)
      return m.partner?[lead,m.partner.sample(t,lead)]:[lead]
    }
    const seek=structuredClone(at(.3267))
    const n=Math.ceil(m.duration*120)
    for(let actor=0;actor<(m.partner?2:1);actor++){
      const id=m.id+' '+(actor?'partner':'lead')
      rig.apply(at(0)[actor])
      const start=joints.map(j=>rig.bones[j].matrixWorld.clone())
      let change=0,maxRotation=0,legError=0
      const signature:number[]=[]
      for(let i=0;i<=n;i++){
        const pose=at(i/n)[actor]
        rig.apply(pose)
        for(const [k,name] of joints.entries()){
          const bone=rig.bones[name]
          const matrix=bone.matrixWorld.elements
          assert.ok(matrix.every(Number.isFinite),id+' '+name)
          if(i)maxRotation=Math.max(maxRotation,previous[k].angleTo(bone.quaternion))
          previous[k].copy(bone.quaternion)
          for(let j=0;j<16;j++){
            const delta=Math.abs(matrix[j]-start[k].elements[j])
            change=Math.max(change,delta)
            if(i===n&&m.loop)assert.ok(delta<1e-5,id+' '+name+' seam '+delta)
          }
          if(i%37===0)signature.push(...matrix.slice(12,15).map(v=>Math.round(v*1000)))
        }
        for(const side of sides){
          const ankle=pose[`ankle${side}`]
          if(!ankle)continue
          position.setFromMatrixPosition(rig.bones[`foot${side}`].matrixWorld)
          legError=Math.max(legError,position.distanceTo(target.fromArray(ankle)))
        }
      }
      assert.ok(maxRotation<.25,id+' discontinuity '+maxRotation)
      assert.ok(legError<.002,id+' unreachable ankle (m) '+legError)
      assert.ok(change>.05,id+' no movement')
      const fingerprint=signature.join(',')
      assert.ok(!signatures.has(fingerprint),id+' duplicate performance')
      signatures.add(fingerprint)
    }
    assert.deepEqual(at(.3267),seek,m.id)
  }
  assert.equal(signatures.size,96)
})

test('prop instances share only their static buffers and reproduce the same pose after a seek',()=>{
  assert.equal(props.length,19)
  for(const m of props){
    const a=createProp(m.prop!),b=createProp(m.prop!)
    assert.ok(a.meshes.length)
    a.apply(m.preview!)
    const snapshot=a.meshes.map(n=>n.matrixWorld.clone())
    b.apply(.02)
    for(const [i,node] of a.meshes.entries()){
      assert.notEqual(node,b.meshes[i])
      assert.equal(node.geometry,b.meshes[i].geometry)
      assert.ok(node.matrixWorld.equals(snapshot[i]))
    }
    a.apply(.927)
    a.apply(m.preview!)
    assert.ok(a.meshes.every((node,i)=>node.matrixWorld.equals(snapshot[i])))
    if(m.loop){
      a.apply(0)
      b.apply(1)
      for(const [i,node] of a.meshes.entries())
        assert.ok(node.matrixWorld.elements.every((v,k)=>Math.abs(v-b.meshes[i].matrixWorld.elements[k])<1e-5))
    }
  }
})

test('a cloned catalog entry and a decorated partner use independent expression buffers, even after reverse seeks',()=>{
  const a=createRig(),b=createRig(),c=createRig()
  const first=dressRomance(a),other=dressRomance(b,true),second=dressRomance(c)
  assert.equal(first.geometry,second.geometry)
  assert.notEqual(first.geometry,other.geometry)
  assert.notEqual(first.skeleton,second.skeleton)
  assert.notEqual(first.morphTargetInfluences,second.morphTargetInfluences)
  assert.equal(first.skeleton.bones.length,19)
  assert.equal(Object.keys(first.morphTargetDictionary!).length,16)
  assert.equal(other.morphTargetDictionary!.pinkyR,15)
  const still=second.morphTargetInfluences!.slice()
  try{
    for(const m of romance){
      const copy:Motion={...m}
      const times=Float32Array.from([0,.742,.231,1],t=>t*copy.duration)
      const tracks=romanceTracks(copy,times)
      assert.equal(tracks.length,m.partner?2:1)
      for(const [i,track] of tracks.entries()){
        const skin=i?other:first
        const n=skin.morphTargetInfluences!.length
        assert.equal(track.name,skin.name+'.morphTargetInfluences')
        for(const [k,time] of times.entries()){
          const t=k===times.length-1?1:time/m.duration
          applyRomance(i?{...b}:a,copy,t,!!i)
          for(const [s,weight] of skin.morphTargetInfluences!.entries()){
            assert.ok(weight>=0&&weight<=1)
            assert.ok(Math.abs(track.values[k*n+s]-weight)<1e-6,m.id+' expression '+s)
            if(m.loop&&t===1)assert.ok(Math.abs(track.values[s]-weight)<1e-6,m.id+' expression seam '+s)
          }
        }
        assert.ok(track.values.some(w=>w>0),m.id+' missing performance '+i)
      }
    }
    assert.deepEqual(second.morphTargetInfluences,still)
  }finally{for(const skin of [first,other,second])skin.skeleton.dispose()}
})

test('shared originals retain their prop timing on the gray mannequin without unmatched morph tracks',async()=>{
  const original=romance[33]
  const mannequin={...original,mannequin:true}
  const a=new World(original),b=new World(mannequin)
  try{
    for(const t of [.2,.64,.41,.92,0,1]){
      a.pose(t,false)
      b.pose(t,false)
      for(const j of joints){
        assert.ok(a.rig.bones[j].matrixWorld.equals(b.rig.bones[j].matrixWorld))
        assert.ok(a.partner!.bones[j].matrixWorld.equals(b.partner!.bones[j].matrixWorld))
      }
      assert.ok(a.prop!.pivots[0].node.matrixWorld.equals(b.prop!.pivots[0].node.matrixWorld))
    }
    assert.ok(a.scene.getObjectByName('RomancePartner') instanceof SkinnedMesh)
    assert.equal(b.scene.getObjectByName('RomancePartner'),undefined)
    const count=(motion:Motion)=>bakeMotion(motion).tracks.filter(t=>t.name.endsWith('.morphTargetInfluences')).length
    assert.equal(count(original),2)
    assert.equal(count(mannequin),0)
    await assert.rejects(exportGlb([original,mannequin]),/Incompatible/)
  }finally{a.dispose();b.dispose()}
})
