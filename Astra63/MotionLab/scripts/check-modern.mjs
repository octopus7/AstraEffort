// Exercise the actual portable build. Read each saved GLB back into Three,
// including any second skin or mechanism channels, then seek out of order.
import assert from 'node:assert/strict'
import { mkdirSync,readFileSync,writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import validator from 'gltf-validator'
import { entries } from '../src/catalog.ts'
import { joints } from '../src/types.ts'
import { createRig } from '../src/rig.ts'

const items=entries.filter(m=>m.theme==='modern')
assert.equal(items.length,128)
assert.equal(entries.length,384)
const output=resolve('.qa/modern/web-'+items.length)
mkdirSync(output,{recursive:true})
const script=await build({stdin:{contents:`
import {AnimationMixer,LoopOnce,LoopRepeat,Vector3,Quaternion} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
window.readBack=async({data,reference,id,names,part,loop})=>{
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
  const glb=await new GLTFLoader().parseAsync(bytes.buffer,'')
  const {scene,animations}=glb
  const clip=animations[0]
  if(animations.length!==1||clip.name!==id) throw Error('Unexpected take '+id)
  const nodes=names.map(name=>scene.getObjectByName(name))
  const mixer=new AnimationMixer(scene)
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  const v=new Vector3(),q=new Quaternion(),other=new Quaternion()
  let max=0,angle=0,weightError=0,partError=0,seam=0
  for(const {t,xyz,rot,pressure,offset,radio} of reference) {
    action.reset().play()
    mixer.setTime(t*clip.duration)
    scene.updateMatrixWorld(true)
    nodes.forEach((node,i)=>{
      const err=v.setFromMatrixPosition(node.matrixWorld).distanceTo(new Vector3(...xyz[i]))
      max=Math.max(max,err)
      angle=Math.max(angle,q.copy(node.quaternion).normalize().angleTo(other.fromArray(rot[i]).normalize()))
    })
    if(pressure!=null) weightError=Math.max(weightError,
      Math.abs(pressure-scene.getObjectByName('Partner').morphTargetInfluences[0]))
    if(part)partError=Math.max(partError,scene.getObjectByName(part).position.distanceTo(v.fromArray(offset)))
    if(radio)partError=Math.max(partError,scene.getObjectByName('FieldRadio').position.distanceTo(v.fromArray(radio)))
  }
  if(loop){
    action.reset().setLoop(LoopRepeat,Infinity).play()
    mixer.setTime(2.25*clip.duration)
    scene.updateMatrixWorld(true)
    const ref=reference.find(r=>r.t===.25)
    nodes.forEach((node,i)=>{
      seam=Math.max(seam,v.setFromMatrixPosition(node.matrixWorld).distanceTo(new Vector3(...ref.xyz[i])))
    })
    if(ref.pressure!=null)weightError=Math.max(weightError,
      Math.abs(ref.pressure-scene.getObjectByName('Partner').morphTargetInfluences[0]))
  }
  mixer.stopAllAction()
  scene.traverse(n=>{
    if(n.isMesh){
      n.skeleton?.dispose()
      n.geometry.dispose()
      for(const value of Object.values(n.material)) if(value?.isTexture){
        value.image?.close?.()
        value.dispose()
      }
      n.material.dispose()
    }
  })
  return {max,angle,weightError,partError,seam}
}
`,resolveDir:process.cwd()},bundle:true,write:false})
const chrome=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const lead=createRig(),second=createRig()
const xyz=r=>joints.map(j=>r.bones[j].matrixWorld.elements.slice(12,15))
const rot=r=>joints.map(j=>r.bones[j].quaternion.toArray())
const status=[],errors=[]
try{
  const p=await chrome.newPage({viewport:{width:1300,height:900},reducedMotion:'reduce',acceptDownloads:true})
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
  p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
  const url=pathToFileURL(resolve('dist/index.html')).href
  await p.goto(url+'?theme=modern&sort=code')
  await p.locator('.card canvas[data-drawn]').first().waitFor()
  await p.evaluate(()=>document.fonts.ready)
  assert.deepEqual(await p.locator('.card .code').allTextContents(),items.map(m=>m.code))
  await p.addScriptTag({content:script.outputFiles[0].text})
  const idle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  for(const [i,m] of items.entries()){
    const card=p.locator('.card').nth(i)
    await card.scrollIntoViewIfNeeded()
    await card.locator('canvas[data-drawn]').waitFor()
    await card.locator('.open').click()
    await p.locator('dialog canvas[data-drawn]').waitFor()
    assert.equal(await p.locator('dialog h2').textContent(),m.title)
    const seek=async t=>{
      await p.locator('.timeline input').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}))},t)
      await idle()
      return p.locator('dialog canvas').evaluate(c=>{
        const thumb=document.createElement('canvas')
        thumb.width=128;thumb.height=80
        thumb.getContext('2d').drawImage(c,0,0,128,80)
        return thumb.toDataURL()
      })
    }
    const t=m.id==='modern-field-cpr'?.25:m.markers[1].at
    const a=await seek(t)
    if(m.partner||m.part) await p.screenshot({path:resolve(output,m.code+'.png')})
    const b=await seek(t>.4?.153:.618)
    assert.ok(a!==b,m.code+' unchanged after seeking')
    assert.ok(a===await seek(t),m.code+' nondeterministic seek')
    const [download]=await Promise.all([p.waitForEvent('download'),p.locator('dialog .save').click()])
    assert.equal(download.suggestedFilename(),m.code+'-'+m.id+'.glb')
    const data=readFileSync(await download.path())
    const {issues}=await validator.validateBytes(data)
    assert.equal(issues.numErrors+issues.numWarnings,0,m.code+JSON.stringify(issues.messages))
    const json=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
    assert.equal(json.skins.length,m.partner?2:1)
    const names=m.partner?[...joints,...joints.map(j=>'partner_'+j)]:[...joints]
    const times=[0,.5,.25,.75,.113,.911,.369,.681,.013,...m.markers.map(x=>x.at),1]
    const reference=times.map(t=>{
      const pose=m.sample(t)
      lead.apply(pose)
      if(m.partner)second.apply(m.partner.sample(t,pose))
      return {t,xyz:m.partner?[...xyz(lead),...xyz(second)]:xyz(lead),rot:m.partner?[...rot(lead),...rot(second)]:rot(lead),
        pressure:m.partner?.compression?.(t),offset:m.part?.position(t),radio:m.partner?.radio?.(t)}
    })
    const diff=await p.evaluate(r=>window.readBack(r),{data:data.toString('base64'),reference,id:m.id,names,part:m.part?.name,loop:m.loop})
    assert.ok(diff.max<.005&&diff.angle<.08&&diff.seam<.005&&diff.weightError<.004&&diff.partError<.004,m.code+JSON.stringify(diff))
    status.push({code:m.code,id:m.id,actors:json.skins.length,checks:times.length*names.length,bytes:data.length,...diff})
    if(m.partner||m.part)writeFileSync(resolve(output,download.suggestedFilename()),data)
    if((i+1)%8===0) console.log(m.code,'OK')
    await download.delete()
    await p.keyboard.press('Escape')
    await p.locator('dialog').waitFor({state:'detached'})
  }
  await p.locator('.search input').fill('2인')
  assert.deepEqual(await p.locator('.card .code').allTextContents(),items.filter(m=>m.partner).map(m=>m.code))
  assert.deepEqual(errors,[])
  console.log({clips:status.length,checks:status.reduce((s,r)=>s+r.checks,0),max:Math.max(...status.map(r=>r.max)),errors})
}finally{
  writeFileSync(resolve(output,'results.json'),JSON.stringify({status,errors},null,2))
  await chrome.close()
}
