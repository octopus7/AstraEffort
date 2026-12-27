import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Vector3} from 'three'
import {byId,entries,filterEntries,groups,schools,type Query} from '../src/catalog'
import {joints} from '../src/types'
import {createRig} from '../src/rig'
import {bakeMotion} from '../src/export'

test('catalog IDs, titles and labels are unique and navigable',()=>{
  assert.equal(new Set(entries.map(m=>m.title)).size,entries.length,'duplicate Korean title')
  assert.equal(byId.size,entries.length,'duplicate clip identifier')
  assert.equal(new Set(entries.map(m=>m.code)).size,entries.length)
  for(const group of groups){
    const {items,label}=schools[group]
    assert.ok(items.length>0&&label.length)
    for(const m of items) {
      assert.equal(m.group,group,m.id)
      assert.match(m.id,/^[a-z0-9]+(-[a-z0-9]+)*$/)
      assert.ok(m.duration>.25&&m.duration<30,m.id)
      assert.ok(m.en&&m.title&&m.markers.length>=2,m.id)
      let last=-1
      for(const {at,label} of m.markers){
        assert.ok(at>=0&&at<=1&&at>last&&label.length>0,m.id+' '+label)
        last=at
      }
      for(const {at,end,scale} of m.cues??[]) {
        assert.ok(at>=0&&end<=1&&at<end&&(scale??1)>0,m.id+' invalid cue '+at+' '+end)
      }
      let stop=0
      for(const shot of m.shots??[]) {
        assert.equal(m.weapon,'bow')
        assert.ok(shot.start>=stop&&shot.start<shot.release&&shot.release<=shot.end&&shot.end<=1,m.id)
        stop=shot.end
      }
    }
  }
})
test('Unicode search, English IDs, playback type, sort order and favorite filter compose',()=>{
  const options:Query={theme:'all',group:'all',mode:'all',query:'',sort:'featured'}
  const {list,counts}=filterEntries(options,[])
  assert.equal(list.length,entries.length)
  assert.equal(counts.once+counts.loop,counts.all)
  assert.equal(list[0].code,'M001')
  assert.equal(new Set(list.slice(0,groups.length).map(m=>m.group)).size,groups.length)
  for(const clip of entries){
    const stars=[clip.id]
    const q={...options,group:clip.group,mode:'stars' as const}
    for(const query of [clip.title.normalize('NFD'),clip.id.toUpperCase(),clip.code,clip.en]){
      const search=filterEntries({...q,query},stars)
      assert.deepEqual(search.list.map(m=>m.id),stars,query)
    }
  }
  const loops=filterEntries({...options,mode:'loop',sort:'short'},[]).list
  assert.ok(loops.every((m,i)=>m.loop&&(!i||m.duration>=loops[i-1].duration)))
  assert.equal(loops.length,counts.loop)
  assert.equal(filterEntries({...options,query:'없는동작###'},[]).list.length,0)
})

test('every clip animates a finite 19-joint pose and survives random seeks and 60 Hz baking',()=>{
  const rig=createRig()
  const v=new Vector3()
  for(const m of entries) {
    const sample=m.sample(.312)
    const clip=bakeMotion(m)
    assert.equal(clip.name,m.id)
    assert.ok(clip.tracks.length>=joints.length+1)
    const first=new Map(joints.map(name=>[name,rig.bones[name].matrixWorld.clone()]))
    let delta=0
    for(let i=0;i<=60;i++){
      const p=m.sample(i/60)
      rig.apply(p)
      for(const name of joints) {
        const mat=rig.bones[name].matrixWorld
        assert.ok(mat.elements.every(Number.isFinite),m.id+' '+name)
        if(!i) first.get(name)!.copy(mat)
        else for(let k=0;k<16;k++){
          const e=Math.abs(mat.elements[k]-first.get(name)!.elements[k])
          delta=Math.max(delta,e)
          if(i===60&&m.loop) assert.ok(e<.001,m.id+' loop seam '+name+' '+e)
        }
      }
      for(const side of ['L','R'] as const) {
        const target=p['ankle'+side as 'ankleL'|'ankleR']
        if(!target) continue
        const error=v.setFromMatrixPosition(rig.bones[side==='L'?'footL':'footR'].matrixWorld)
          .distanceTo(new Vector3(...target))
        if(target[1]<=.081) assert.ok(error<.006,m.id+' planted ankle error '+error)
      }
    }
    assert.ok(delta>.02,m.id+' no motion')
    assert.deepEqual(m.sample(.312),sample,m.id+' is state dependent')
  }
})
