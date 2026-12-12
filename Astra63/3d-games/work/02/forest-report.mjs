// Recalculate results from public files, browser logs and original screenshots.
// The two windows measure local stroke contrast on the near root and leaves.
// ImageMagick only decodes RGB bytes in memory. No PNG is rewritten.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const path='evidence/round35/',pub='../../public/games/02/'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const prev=read('evidence/round34-files.json'),now=read('evidence/round35-files.json')
const pair=(f,d=path)=>['before','after'].map((name,i)=>{
  const r=read(d+name+'-'+f+'.json')
  assert.deepEqual(r.errors,[])
  assert.equal(r.sha256,[prev,now][i].files[0].sha256)
  return r
})
const get=file=>{const r=read(path+file+'.json');assert.deepEqual(r.errors,[]);return r}
assert.deepEqual(readdirSync(pub).sort(),now.files.map(r=>r.name).sort())
const changes=now.files.filter(row=>{
  assert.equal(sha(pub+row.name),row.sha256)
  return prev.files.find(x=>x.name===row.name).sha256!==row.sha256
}).map(r=>r.name)
assert.deepEqual(changes,['game.js'])
const old=read('evidence/round28-integrity.json').images.map(s=>({...s,file:'progress/'+s.file}))
for(let n=29;n<=34;n++)old.push(...read('evidence/round'+n+'/comparison.json').shots)
for(const shot of old)assert.equal(sha(shot.file),shot.sha256,shot.file)
const previousProgressVerified=old.filter(x=>x.file.startsWith('progress/')).length
assert.equal(previousProgressVerified,34)
const opening=read(path+'open/report.json').entries
assert.equal(opening.length,4)
for(const s of opening)assert.deepEqual(s.errors,[])
const first=[...new Set(opening.find(x=>x.variant==='saveData').beforeStart)]
assert(!first.includes('game.js'))
const report={changes,previousProgressVerified,bytesAdded:now.bytes-prev.bytes,gzipAdded:now.gzipLevel9Bytes-prev.gzipLevel9Bytes,
  first,firstBytes:first.reduce((s,f)=>s+now.files.find(it=>it.name===f).bytes,0),
  shots:[],movement:[],warnings:[],edgePairs:0,textureReleases:0}
function shot(file){
  const png=readFileSync(file),width=png.readUInt32BE(16),height=png.readUInt32BE(20)
  assert.equal(png.readUInt32BE(0),0x89504e47)
  assert.equal(width,1280);assert.equal(height,720)
  report.shots.push({file,width,height,sha256:sha(file)})
}
shot('progress/035.png')
const images=pair('side').map(r=>r.samples[0])
for(const k of ['draws','triangles','labels','paused','retry','map','step','key'])assert.deepEqual(images[0][k],images[1][k])
report.side={draws:images[1].draws,triangles:images[1].triangles,paused:images[1].paused,retry:images[1].retry}
const patches={root:[1080,162,146,116],leaves:[1063,560,211,62]}
report.surface=images.map(({image})=>{
  shot(image)
  const data=execFileSync('magick',[image,'-depth','8','RGB:-'],{maxBuffer:4e6,windowsHide:true})
  assert.equal(data.length,1280*720*3)
  function lum(x,y){let p=(y*1280+x)*3;return data[p]*.2126+data[p+1]*.7152+data[p+2]*.0722}
  const metrics={}
  for(const [name,box] of Object.entries(patches)){
    const [x,y,w,h]=box;let sum=0
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
      const a=lum(i,j)
      sum+=Math.abs(a-lum(i+2,j))+Math.abs(a-lum(i,j+2))
    }
    metrics[name]={box,twoPixelDifference:+(sum/(2*w*h)).toFixed(3)}
  }
  return metrics
})
shot(path+'after-viridia-37.png')
for(const width of [568,1280]){
  const rows=pair(width+'-motion').map(r=>r.runs.find(it=>it.move==='strafe'))
  const [p,q]=rows
  assert.equal(p.samples,q.samples);assert(q.above8<p.above8)
  report.movement.push({width,points:q.points,samples:q.samples,mean:rows.map(r=>r.secondDelta),
   above8:rows.map(r=>r.above8),p95:rows.map(r=>r.p95),spatial:rows.map(r=>r.spatial),reductionPct:+(100*(1-q.above8/p.above8)).toFixed(1)})
}
const [before,after]=pair('edges')
for(const [i,r] of after.paths.entries()){
  const prev=before.paths[i]
  for(const k of ['width','height','map','side','paused'])assert.deepEqual(r[k],prev[k])
  assert.equal(r.frames.length,prev.frames.length)
  for(const [j,f] of r.frames.entries()){
    const old=prev.frames[j]
    for(const k of ['hp','ammo','kills','warn'])assert.equal(f[k],old[k])
    assert.equal(f.hp,100)
    report.edgePairs++
  }
  assert.equal(r.active.alive,1)
  assert.equal(r.closed.alive,0)
  assert.equal(r.closed.disposed,r.active.disposed+1)
  if(r.map===3)report.textureReleases++
}
assert.equal(report.edgePairs,504);assert.equal(report.textureReleases,4)
for(const width of [1280,568,390]){
  const a=read('evidence/round34/after-'+width+'-right.json'),b=get('after-'+width+'-right')
  assert.equal(a.sha256,prev.files[0].sha256)
  assert.equal(b.sha256,now.files[0].sha256)
  const frames=[a,b].map(r=>r.runs.find(it=>it.map==='viridia').frames)
  const status=t=>t.map(f=>[f.i,f.hp,f.kills,f.alarm])
  assert.deepEqual(...frames.map(status))
  const contrast=frames.map(t=>{
    const diffs=t.filter(f=>f.alarm.some(s=>s.includes('AMBUSH'))).flatMap(f=>f.metrics.filter(k=>k.type==='ring').flatMap(k=>k.diff)).sort((x,y)=>x-y)
    assert(diffs.length>1000)
    const n=diffs.length
    return {count:n,median:(diffs[n>>1]+diffs[(n-1)>>1])/2}
  })
  report.warnings.push({width,frames:frames[0].length,contrast})
}
const pulse=get('heartbeat')
assert.equal(pulse.sha256,now.files[0].sha256)
assert.deepEqual(pulse.trace,read('evidence/round34/heartbeat.json').trace)
report.heartbeat={frames:pulse.frames,programs:pulse.minPrograms,speeds:pulse.speedPer65ms,dark:pulse.dark}
const events=get('hazards-timing').checks
assert.equal(events.length,5);assert(events.every(e=>e.hpBefore===100&&e.hpAfter===100))
report.singleMissions=get('maps/report').checks.reduce((n,c)=>n+c.missions.length,0)
assert.equal(report.singleMissions,15)
const log=readFileSync(path+'desktop/log.txt','utf8')
assert(log.includes('Defeat confirmed')&&log.includes('New Campaign')&&log.includes('HAVEN SAVED'))
report.scores={pc:[...log.matchAll(/([0-9,]+) MISSION SCORE/g)].reduce((n,m)=>n+Number(m[1].replaceAll(',','')),0)}
for(const key of ['568x320','390x844']){
  const run=get('touch-'+key+'/report')
  assert(run.restarted&&run.clears.length===5&&run.clears.at(-1).heading==='HAVEN SAVED')
  report.scores[key]=run.total
}
assert.equal(get('checkpoint/report').traces.at(-1).step,'Complete')
assert.equal(get('storage/report').cases.length,3)
assert.match(readFileSync(path+'tests.txt','utf8'),/# pass 62\r?\n# fail 0/)
console.log(JSON.stringify(report,null,2))
if(process.argv.includes('--save'))writeFileSync(path+'comparison.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
