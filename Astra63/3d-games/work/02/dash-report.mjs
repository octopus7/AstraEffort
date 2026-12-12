// Recalculate comparisons from public build manifests, original PNGs and browser logs.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const d='evidence/round31/'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const old=read('evidence/round30-files.json'),now=read('evidence/round31-files.json')
const changes=[]
assert.equal(old.files.length,now.files.length)
for(const {name,sha256} of now.files){
  assert.equal(sha256,digest('../../public/games/02/'+name))
  if(old.files.find(f=>f.name===name).sha256!==sha256)changes.push(name)
}
assert.deepEqual(changes,['game.js'])
const history=read('evidence/round28-integrity.json').images.map(s=>({...s,file:'progress/'+s.file}))
for(const n of [29,30])history.push(...read('evidence/round'+n+'/comparison.json').shots)
for(const {file,sha256} of history)assert.equal(sha256,digest(file),file)
const previousProgressVerified=history.filter(a=>a.file.startsWith('progress/')).length
assert.equal(previousProgressVerified,30)
const summary={changes,bytesAdded:now.bytes-old.bytes,gzipAdded:now.gzipLevel9Bytes-old.gzipLevel9Bytes,
  previousProgressVerified,paths:0,samples:0,eyeSamples:0,underPad:[0,0],outside:[0,0],steps:[],pulses:[]}
const get=(path,n)=>path.frames.find(f=>f.n===n)
const strike=path=>path.frames.find(f=>f.n>62&&f.text.includes('PULSE NOW'))?.n
for(const move of ['right','left']){
  const [a,b,c]=['before','after','react'].map(s=>read(d+s+'-'+move+'.json'))
  for(const report of [a,b,c]){
    assert.equal(report.sha256,(report===a?old:now).files.find(f=>f.name==='game.js').sha256)
    assert.equal(report.version,a.version)
    for(const p of report.paths)assert.deepEqual(p.errors,[])
  }
  for(const [i,p] of b.paths.entries()){
    const q=a.paths[i],{size}=p,[w,h]=size.split('x').map(Number)
    assert.equal(q.size,size)
    assert.deepEqual(q.pads,p.pads)
    assert.equal(p.frames.length,27)
    summary.paths++
    for(const f of p.frames){
      const orig=get(q,f.n)
      summary.samples++
      assert.equal(f.hp,orig.hp)
      assert.deepEqual(f.text,orig.text)
      if(f.n===58||f.n===73)assert.deepEqual(f.head,orig.head)
      if(f.n<59||f.n>62)continue
      summary.eyeSamples++
      for(const [j,row] of [orig,f].entries()){
        assert.equal(row.eyes.length,2)
        if(row.eyeGap<0)summary.underPad[j]++
        if(row.eyes.some(([x,y])=>x<0||x>w||y<0||y>h))summary.outside[j]++
      }
      assert.equal(f.hp,100)
      assert(f.aimGap===null||f.aimGap>0)
    }
    const r=get(p,62),s=get(q,62)
    assert.equal(r.cue,-.72)
    assert.equal(strike(p),strike(q))
    summary.steps.push({move,size,step62Gap:[s.eyeGap,r.eyeGap],leftEyeX:[s.eyes[0][0],r.eyes[0][0]],
      step62Draws:[s.draws,r.draws],nextWarning:strike(p),idleEndHP:p.frames.at(-1).hp})
  }
  for(const p of c.paths){
    assert.equal(p.pulse,strike(p))
    assert.equal(p.frames.at(-1).hp,100)
    const hit=get(p,p.pulse+1)
    assert.equal(hit.kills,'3 / 14')
    summary.pulses.push({move,size:p.size,at:p.pulse,kills:hit.kills,hp:p.frames.at(-1).hp})
  }
}
assert.equal(summary.underPad[1]+summary.outside[1],0)
assert.equal(summary.paths,16)
assert.equal(summary.pulses.length,8)
const touch=read(d+'pads/report.json'),frames=touch.cases.flatMap(r=>r.frames)
assert.deepEqual(touch.errors,[])
assert.equal(touch.cases.length,20)
assert.equal(frames.length,1420)
assert(frames.every(f=>f.parts>=13&&f.inside===0&&f.padAim>=0&&f.aimGap>=0))
const min=k=>Math.min(...frames.map(f=>f[k]??Infinity))
summary.pads={cases:touch.cases.length,frames:frames.length,reticleFrames:frames.filter(f=>f.padAim!==null).length,
  minGap:min('gap'),minReticleToPad:min('padAim'),minArmorToReticle:min('aimGap')}
const files=['progress/031.png',d+'1280x720-evade.png','evidence/round30/touch-evade.png',d+'568x320-evade.png']
summary.shots=files.map((file,i)=>{
  const png=readFileSync(file)
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20)
  assert.equal(width,i<2?1280:568);assert.equal(height,i<2?720:320)
  return {file,width,height,sha256:digest(file)}
})
const result=JSON.stringify(summary,null,2)+'\n'
console.log({ ...summary,steps:undefined,shots:undefined,pulses:summary.pulses.length})
if(process.argv.includes('--save'))writeFileSync(d+'comparison.json',result,{flag:'wx'})
