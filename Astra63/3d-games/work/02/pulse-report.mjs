// Read-only reconstruction of the material and pulse A/B comparisons.
// Pass --save once to archive the checks next to the underlying observations.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const d='evidence/round32/'
const read=f=>JSON.parse(readFileSync(f,'utf8'))
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const old=read('evidence/round31-files.json'),mid=read(d+'pulse-files.json'),now=read('evidence/round32-files.json')
const changes=[]
for(const {name,sha256} of now.files){
  assert.equal(digest('../../public/games/02/'+name),sha256)
  if(old.files.find(f=>f.name===name).sha256!==sha256)changes.push(name)
}
assert.equal(now.files.length,15);assert.deepEqual(changes,['game.js'])
const history=read('evidence/round28-integrity.json').images.map(s=>({...s,file:'progress/'+s.file}))
for(const n of [29,30,31])history.push(...read('evidence/round'+n+'/comparison.json').shots)
for(const {file,sha256} of history)assert.equal(sha256,digest(file),file)
const previousProgressVerified=history.filter(a=>a.file.startsWith('progress/')).length
assert.equal(previousProgressVerified,31)
const report={changes,previousProgressVerified,bytesAdded:now.bytes-old.bytes,gzipAdded:now.gzipLevel9Bytes-old.gzipLevel9Bytes,
  texturesBytes:now.bytes-mid.bytes,texturesGzip:now.gzipLevel9Bytes-mid.gzipLevel9Bytes,materials:[]}
const [a,b]=['before','after'].map(m=>read(d+'materials/'+m+'-1280.json'))
assert.equal(a.sha256,mid.files[0].sha256);assert.equal(b.sha256,now.files[0].sha256)
assert.deepEqual(a.errors,[]);assert.deepEqual(b.errors,[])
const boxes=[['62x41+314+468','35x21+482+281'],['67x47+303+415','48x33+813+268']]
const images=['progress/032.png']
for(const [i,g] of b.frames.entries()){
  const f=a.frames[i]
  images.push(f.image,g.image)
  assert.equal(f.map,g.map);assert.equal(f.calls,g.calls)
  assert.deepEqual(f.paused,g.paused);assert.deepEqual(f.reset,g.reset)
  assert(g.sample.diff>g.sample.n/3)
  // Compare opaque helmet and enemy face rectangles inside their outlines.
  for(const box of boxes[i]){
    const [oldRGB,newRGB]=[f.image,g.image].map(img=>execFileSync('magick',[img,'-crop',box,'+repage','-depth','8','rgb:-']))
    assert(oldRGB.equals(newRGB),box)
  }
  report.materials.push({map:g.map,draws:[f.calls,g.calls],floorSample:g.sample,percentChanged:+(100*g.sample.diff/g.sample.n).toFixed(1),
    matchingRGB:{helmet:boxes[i][0],enemy:boxes[i][1]},paused:g.paused,reset:g.reset})
}
const beat=read(d+'final/heartbeat.json')
assert.equal(beat.sha256,b.sha256);assert.deepEqual(beat.errors,[]);assert(beat.minPrograms>=4)
report.pulse={samples:0,displayed:[0,0],lockedAtPulse:0,retry:0,matchedFrames:0,details:[]}
const ps=report.pulse
for(const action of ['evade','crowd']){
  const [from,stage,to]=['before','after','final'].map(x=>read(d+x+'-'+action+'.json'))
  for(const [i,t] of [from,stage,to].entries()){
    assert.equal(t.sha256,[old,mid,now][i].files[0].sha256)
    for(const p of t.paths)assert.deepEqual(p.errors,[])
  }
  for(const [j,q] of to.paths.entries()){
    const p=from.paths[j]
    assert.equal(p.size,q.size)
    assert.deepEqual(p.pads,q.pads)
    assert.equal(p.pulse,q.pulse)
    assert(q.retry&&p.retry)
    ps.retry++
    const kills=action==='evade'?'3 KILLS':'5 KILLS',gain=action==='evade'?'+600':'+1,400'
    const labels=[0,0],coords=new Set()
    if(q.frames[0].lock)ps.lockedAtPulse++
    for(const [i,f] of q.frames.entries()){
      const prev=p.frames[i]
      assert.equal(f.hp,prev.hp);assert.equal(f.kills,prev.kills);assert.equal(f.lock,prev.lock)
      ps.matchedFrames++
      if(i>=19){assert(!f.points.some(t=>t.txt===kills));continue}
      for(const [k,s] of [prev,f].entries()){
        const line=s.points.find(t=>t.txt===kills),num=s.points.find(t=>t.txt===gain)
        if(!line||!num)continue
        labels[k]++;ps.displayed[k]++
        if(k){
          assert(line.x+line.w<num.x)
          coords.add([line.x,line.y].join())
        }
      }
      ps.samples++
    }
    assert.equal(labels[1],19);assert.equal(coords.size,1)
    ps.details.push({action,size:q.size,labels,hp:q.frames[0].hp,kills,gain,draws2:[p.frames[2].draws,q.frames[2].draws]})
  }
}
assert.equal(ps.lockedAtPulse,16);assert.equal(ps.samples,304)
images.push(...['before-evade-480','after-evade-480','after-crowd-1280'].map(n=>d+n+'.png'))
report.shots=images.map(file=>{
  const b=readFileSync(file)
  assert.equal(b.readUInt32BE(0),0x89504e47)
  const width=b.readUInt32BE(16),height=b.readUInt32BE(20)
  assert.deepEqual([width,height],file.includes('480.png')?[480,320]:[1280,720])
  return {file,width,height,sha256:digest(file)}
})
console.log(JSON.stringify({...report,pulse:{...ps,details:undefined},shots:report.shots.length}))
if(process.argv.includes('--save'))writeFileSync(d+'comparison.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
