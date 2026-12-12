// Compare the unedited 29th and 30th builds without sampling game internals.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const d='evidence/round30/'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const old=read('evidence/round29-files.json'),now=read('evidence/round30-files.json')
const changes=[]
assert.equal(old.files.length,now.files.length)
for(const {name,sha256} of now.files){
  assert.equal(sha256,digest('../../public/games/02/'+name))
  if(old.files.find(f=>f.name===name).sha256!==sha256)changes.push(name)
}
assert.deepEqual(changes,['game.js'])
const history=read('evidence/round28-integrity.json').images.map(s=>({...s,file:'progress/'+s.file}))
history.push(...read('evidence/round29/comparison.json').shots)
for(const {file,sha256} of history)assert.equal(sha256,digest(file),file)
assert.equal(history.filter(a=>a.file.startsWith('progress/')).length,29)
const summary={changes,bytesAdded:now.bytes-old.bytes,gzipAdded:now.gzipLevel9Bytes-old.gzipLevel9Bytes,
  previousShotsVerified:history.length,previousProgressVerified:29,paths:0,samples:0,firstShotDraws:{},evade:[]}
const pairs=readdirSync(d).filter(f=>/^before-.*\.json$/.test(f))
assert.equal(pairs.length,6)
for(const file of pairs){
  const a=read(d+file),b=read(d+file.replace('before','after'))
  for(const [report,build] of [[a,old],[b,now]]){
    assert.equal(report.sha256,build.files.find(f=>f.name==='game.js').sha256)
    assert.deepEqual(report.errors,[])
  }
  for(const k of ['width','height','version','action'])assert.equal(a[k],b[k])
  assert.equal(a.scenes.length,b.scenes.length)
  for(const [i,scene] of b.scenes.entries()){
    const prev=a.scenes[i]
    assert.equal(prev.map,scene.map)
    assert.equal(prev.readings.length,scene.readings.length)
    summary.paths++
    for(const [j,r] of scene.readings.entries()){
      const old=prev.readings[j]
      const label=file+'/'+scene.map+'/'+r.n
      for(const k of ['n','draws','hp','labels'])assert.deepEqual(old[k],r[k],label+'/'+k)
      assert.equal(!!old.focus,!!r.focus,label)
      assert.equal(!!r.focus,r.tints.some(([value])=>value===1),label)
      summary.samples++
      if(b.action==='shoot'&&r.n===15)summary.firstShotDraws[scene.map]=[old.draws,r.draws]
      if(b.action==='wait'){
        assert.deepEqual(r.focus,old.focus)
        if(j===0)summary.closeRange={n:r.n,draws:[old.draws,r.draws],focus:r.focus,hp:r.hp}
      }
      if(b.action==='strafe'&&r.n===30)assert.equal(r.tints[0][0],-.72)
    }
    if(b.action==='evade'){
      const steps=[58,62,67].map(n=>scene.readings.find(r=>r.n===n))
      assert.deepEqual(steps.map(r=>r.tints.map(t=>t[0])),[[1],[-.72],[]])
      assert.deepEqual(steps.map(r=>r.labels.includes('DANGER')),[true,false,false])
      assert(scene.readings.every(r=>r.hp===100))
      summary.evade.push({width:b.width,height:b.height,frames:steps.map(r=>r.n),hp:steps.map(r=>r.hp),cueWrites:steps.map(r=>r.tints)})
    }
  }
}
assert.equal(summary.paths,10)
assert.equal(summary.samples,47)
const files=['progress/030.png',d+'before-wait.png',d+'after-wait.png']
summary.shots=files.map(file=>{
  const png=readFileSync(file)
  assert.equal(png.readUInt32BE(16),1280)
  assert.equal(png.readUInt32BE(20),720)
  return {file,sha256:digest(file)}
})
// Two small fixed patches on the forehead plates. Exclude the reticle and health bars.
summary.rgb31x19=files.slice(1).map(file=>{
  const data=execFileSync('magick',[file,'-alpha','off','-depth','8','rgb:-'],{maxBuffer:4000000})
  assert.equal(data.length,1280*720*3)
  const avg=(cx,cy)=>[0,1,2].map(c=>{
    let sum=0
    for(let x=cx-15;x<=cx+15;x++)for(let y=cy-9;y<=cy+9;y++)sum+=data[(y*1280+x)*3+c]
    return +(sum/(31*19)).toFixed(1)
  })
  return {file,attacker_458_450:avg(458,450),neighbor_401_382:avg(401,382)}
})
const result=JSON.stringify(summary,null,2)+'\n'
console.log(result)
if(process.argv.includes('--save'))writeFileSync(d+'comparison.json',result,{flag:'wx'})
