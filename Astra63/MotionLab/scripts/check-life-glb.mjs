/** node --import tsx scripts/check-life-glb.mjs [directory containing card downloads] [--neutral]
 * Khronos validation plus independent GLTFLoader and AnimationMixer playback. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { build } from 'vite'
import { chromium } from 'playwright-core'
import validator from 'gltf-validator'
import life from '../src/life/index.ts'
import { sharedById } from '../src/shared.ts'

const out=resolve('.qa/life')
const neutral=process.argv.includes('--neutral')
const clips=[...life.entries()].filter(([,m])=>!neutral||sharedById.has(m.id))
const directory=resolve(process.argv.slice(2).find(a=>!a.startsWith('--'))??
  (neutral?'.qa/life/glb-neutral':'.qa/life/glb'))
const replayDir=resolve(out,'replay')
mkdirSync(replayDir,{recursive:true})
const [built]=await build({configFile:false,logLevel:'error',cacheDir:resolve(out,'replay-cache'),
  build:{target:'es2022',write:false,lib:{
    entry:resolve('scripts/check-life-player.ts'),formats:['iife'],name:'LifeReplay',
  }}})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const records=[],errors=[]
try{
  const page=await browser.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
  await page.setContent('<input type=file>')
  await page.addScriptTag({content:built.output.find(c=>c.type==='chunk').code})
  for(const [slot,[i,m]] of clips.entries()){
    const code='L'+String(i+1).padStart(3,'0')
    const filename=code+'-'+m.id+'.glb',path=resolve(directory,filename)
    const bytes=readFileSync(path)
    const json=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString())
    const {issues}=await validator.validateBytes(bytes,{uri:filename,maxIssues:20})
    assert.equal(json.animations.length,1,code)
    const {extras}=json.animations[0]
    assert.equal(extras.modelKey,'ast63',code)
    assert.equal(!!extras.mannequin,neutral,code)
    assert.equal(json.scenes[0].extras.generatorModels.ast63,'Astra 6.3',code)
    assert.equal(extras.prop.id,m.prop.id,code)
    assert.equal(extras.fps,60,code)
    assert.equal(extras.loop,m.loop,code)
    assert.deepEqual(extras.markers,m.markers.map(({at,label})=>({time:at*m.duration,label})),code)
    assert.equal(json.skins.length,m.partner?2:1,code)
    assert.ok(json.skins.every(s=>s.joints.length===19),code)
    if(m.partner)assert.equal(extras.partner.role,m.partner.role,code)
    assert.ok((json.images??[]).every(img=>!img.uri),code+' external texture')
    await page.setInputFiles('input',path)
    const stats=await page.evaluate(([i,slot])=>LifeReplay.replay(i,slot),[i,slot])
    const record={code,bytes:bytes.length,...stats,issues}
    records.push(record)
    if(slot%8===7||slot===clips.length-1){
      const data=await page.evaluate(()=>LifeReplay.snapshot())
      const name=neutral?'neutral-'+(Math.floor(slot/8)+1):m.group
      writeFileSync(resolve(replayDir,name+'.png'),Buffer.from(data.split(',')[1],'base64'))
      console.log(name,records.length,'loaded and played')
    }
  }
  const metrics=['grip','feet','skeleton','objects','surface']
  const peaks=Object.fromEntries(metrics.map(k=>{
    const r=records.reduce((a,b)=>a[k].mm>b[k].mm?a:b)
    return [k,{code:r.code,...r[k]}]
  }))
  const totals={clips:records.length,frames:records.reduce((n,r)=>n+r.frames,0),
    bytes:records.reduce((n,r)=>n+r.bytes,0),validatorErrors:records.reduce((n,r)=>n+r.issues.numErrors,0),
    validatorWarnings:records.reduce((n,r)=>n+r.issues.numWarnings,0)}
  console.log(totals,peaks)
  const flagged=records.filter(r=>r.rendered<2||r.issues.numErrors||r.issues.numWarnings||
    r.grip.mm>1||r.feet.mm>1||r.skeleton.mm>3||r.objects.mm>5||r.surface.mm>6)
  writeFileSync(resolve(out,neutral?'playback-neutral.json':'playback.json'),
    JSON.stringify({totals,peaks,errors,records},null,2))
  for(const f of flagged)console.log(f.code,f.id,f.rendered,f.grip,f.feet,f.skeleton,f.objects,f.surface,
    f.issues.messages.slice(0,2))
  assert.deepEqual(errors,[])
  assert.equal(totals.clips,neutral?clips.length:64)
  assert.deepEqual(flagged.map(r=>r.code),[])
}finally{
  if(errors.length)console.error(errors)
  await browser.close()
}
