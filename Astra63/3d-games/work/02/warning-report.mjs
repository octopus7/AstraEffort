// Recalculate the paired browser results using the saved public file hashes.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const d='evidence/round34/'
const read=f=>JSON.parse(readFileSync(f,'utf8'))
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const old=read('evidence/round33-files.json'),now=read('evidence/round34-files.json')
const changes=[]
for(const {name,sha256} of now.files){
  assert.equal(digest('../../public/games/02/'+name),sha256)
  if(old.files.find(f=>f.name===name).sha256!==sha256)changes.push(name)
}
assert.equal(now.files.length,15);assert.deepEqual(changes,['game.js'])
const history=read('evidence/round28-integrity.json').images.map(s=>({...s,file:'progress/'+s.file}))
for(const n of [29,30,31,32,33])history.push(...read('evidence/round'+n+'/comparison.json').shots)
for(const {file,sha256} of history)assert.equal(sha256,digest(file),file)
const previousProgressVerified=history.filter(a=>a.file.startsWith('progress/')).length
assert.equal(previousProgressVerified,33)
const report={changes,previousProgressVerified,bytesAdded:now.bytes-old.bytes,gzipAdded:now.gzipLevel9Bytes-old.gzipLevel9Bytes,
  paths:0,frames:0,drawDiff:[],contrast:[],motion:[],controls:[],shots:[]}
const record=file=>{
  const png=readFileSync(file),width=png.readUInt32BE(16),height=png.readUInt32BE(20)
  assert.equal(png.readUInt32BE(0),0x89504e47)
  assert.equal(width,1280);assert.equal(height,720)
  report.shots.push({file,width,height,sha256:digest(file)})
}
record('progress/034.png')
const logs=part=>['before','after'].map((v,i)=>{
  const data=read(d+v+'-'+part+'.json')
  assert.deepEqual(data.errors,[])
  assert.equal(data.sha256,[old,now][i].files[0].sha256)
  return data
})
function measure(run,type){
  const match=type==='ring'?/AMBUSH|CORE STRIKE/:/VOLLEY/
  const frames=run.frames.filter(f=>f.alarm.some(s=>match.test(s)))
  const vals=frames.flatMap(f=>f.metrics.filter(m=>m.type===type).flatMap(m=>m.diff)).sort((a,b)=>a-b)
  const n=vals.length
  assert(n>500)
  return {frames:frames.length,n,median:(vals[Math.floor(n/2)]+vals[Math.floor((n-1)/2)])/2,mean:+(vals.reduce((s,v)=>s+v,0)/n).toFixed(2)}
}
for(const key of ['1280-right','568-right','390-right','568-react']){
  const [a,b]=logs(key)
  for(const [i,p] of b.runs.entries()){
    const q=a.runs[i]
    report.paths++
    assert.deepEqual([p.map,p.status,p.retry],[q.map,q.status,q.retry])
    assert.equal(p.frames.length,q.frames.length)
    for(const [j,f] of p.frames.entries()){
      const g=q.frames[j]
      assert.deepEqual([f.i,f.hp,f.kills,f.alarm],[g.i,g.hp,g.kills,g.alarm])
      if(f.draws!==g.draws)report.drawDiff.push({key,map:p.map,step:f.i,draws:[g.draws,f.draws]})
      if(g.image){record(g.image);record(f.image)}
      report.frames++
    }
    if(key.endsWith('right'))for(const type of i?['ring','trail']:['ring']){
      const metric={width:a.width,map:p.map,type,prev:measure(q,type),now:measure(p,type)}
      assert(metric.now.median>metric.prev.median)
      report.contrast.push(metric)
    }
    report.controls.push({key,map:p.map,endHealth:[q.status[2],p.status[2]]})
  }
}
for(const width of [1280,568]){
  const [a,b]=logs(width+'-motion')
  const [p,q]=[a,b].map(t=>t.runs.find(r=>r.move==='strafe'))
  assert.equal(p.samples,q.samples)
  assert(q.secondDelta<p.secondDelta&&q.above8<p.above8)
  report.motion.push({width,points:p.points,samples:p.samples,mean:[p.secondDelta,q.secondDelta],p95:[p.p95,q.p95],
    excursions:[p.above8,q.above8],reductionPct:+(100*(1-q.above8/p.above8)).toFixed(1),spatial:[p.spatial,q.spatial]})
}
assert.equal(report.shots.length,5)
const beat=read(d+'heartbeat.json')
assert.equal(beat.sha256,now.files[0].sha256)
assert.deepEqual(beat.trace,read('evidence/round33/heartbeat.json').trace)
assert.deepEqual(beat.errors,[])
console.log(JSON.stringify({...report,shots:report.shots.length}))
if(process.argv.includes('--save'))writeFileSync(d+'comparison.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
