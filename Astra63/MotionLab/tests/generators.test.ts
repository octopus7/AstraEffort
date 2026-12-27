import assert from 'node:assert/strict'
import { test } from 'node:test'
import { entries, schools } from '../src/catalog'
import { bakeMotion, exportGlb } from '../src/export'
import { fromModel, generatorModels, modelsIn, type ModelKey } from '../src/generators'
import { enableNodeExport } from '../scripts/node-export'

test('original catalog sources are explicitly attributed with stable short keys',()=>{
  assert.equal(generatorModels.ast63,'Astra 6.3')
  const original=entries.filter(m=>/^[MW]\d{3}$/.test(m.code)&&Number(m.code.slice(1))<=(m.code[0]==='M'?256:160))
  assert.equal(original.length,416)
  for(const m of original) assert.equal(m.modelKey,'ast63',m.id)
  for(const source of Object.values(schools))for(const m of source.items){
    assert.ok(Object.hasOwn(generatorModels,m.modelKey),m.id)
  }
})

test('a raw external motion receives no implicit attribution',()=>{
  const {modelKey,...raw}=entries[0]
  assert.equal(bakeMotion(raw).userData.modelKey,undefined)
  assert.deepEqual(modelsIn([raw]),{})
  assert.throws(()=>fromModel('unlisted' as ModelKey,[raw]),/Unknown model/)
  assert.throws(()=>modelsIn([{...raw,modelKey:'constructor' as ModelKey}]),/Unknown model/)
  const [tagged]=fromModel(modelKey,[raw])
  assert.equal(tagged.modelKey,modelKey)
  assert.equal(tagged.sample,raw.sample)
  assert.equal(Object.hasOwn(raw,'modelKey'),false)
})

test('standalone and grouped GLBs keep attribution per clip and one file-local name table',async t=>{
  enableNodeExport(t)
  const {modelKey,...external}=entries[1]
  const pair=entries.find(m=>m.code==='W032')!
  for(const motions of [[pair],[entries[0],external]]){
    const data=await exportGlb(motions)
    const length=new DataView(data).getUint32(12,true)
    const glb=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,length)))
    assert.deepEqual(glb.scenes[glb.scene].extras.generatorModels,{[modelKey]:'Astra 6.3'})
    assert.deepEqual(glb.animations.map((a:any)=>a.name),motions.map(m=>m.id))
    assert.deepEqual(glb.animations.map((a:any)=>a.extras.modelKey),
      motions.map(m=>'modelKey' in m ? m.modelKey : undefined))
  }
})
