// Compare stepped browser input before and after the change of perspective.
// Count the real GPU draws at each ammo change (65ms playback frames).
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [round='round23']=process.argv.slice(2)
const read=key=>JSON.parse(readFileSync('evidence/'+round+'-'+key+'/report.json','utf8'))
const results={devices:[],paths:0,frames:0,shots:0,depth:0,unlitCentres:0,compared:0,identicalCombat:0,manual:0,maxPixelError:0}
results.earlierKills=[]
for(const device of ['phone','small','tall','tablet','wide','mini']){
  const current=read('verified-1-'+device)
  const prior=['phone','small','tall'].includes(device)&&read('before-1-'+device)
  const d={device,width:current.width,height:current.height,shots:0,depth:0,unlitCentres:[],paths:current.paths.length}
  assert.deepEqual(current.errors,[])
  for(const path of current.paths){
    assert.equal(path.frames.length,29)
    assert.equal(path.off+path.under+path.clipped+path.neutral,0)
    assert.equal(path.end.hp,100)
    assert.equal(path.end.ammo,15)
    results.paths++
    const p=prior&&prior.paths.find(p=>p.route===path.route)
    for(const [i,row] of path.frames.entries()){
      results.frames++
      if(p){
        results.compared++
        const old=p.frames[i]
        for(const key of ['hp','ammo','danger','warnings'])assert.equal(row[key],old[key])
        // A different camera angle can put an enemy into view sooner.
        if(old.kills===row.kills)results.identicalCombat++
        else {
          assert(parseInt(row.kills)>parseInt(old.kills))
          results.earlierKills.push({device,route:path.route,t:i,old:old.kills,now:row.kills})
        }
        if(i===path.frames.length-1)assert.equal(row.kills,old.kills)
      }
      const fired=i>0&&row.ammo<path.frames[i-1].ammo
      assert.equal(!!row.light,fired)
      if(!fired)continue
      const {beamDepth,flash}=row.light
      assert(beamDepth&&flash.depth)
      d.shots++;results.shots++;d.depth++;results.depth++
      if(!flash.lit){results.unlitCentres++;d.unlitCentres.push([path.route,row.t])}
    }
  }
  results.devices.push(d)
}
for(const width of [960,1280,1600]){
  const pc=read('verified-'+width)
  assert(pc.checks.every(x=>x.pass))
  results.manual+=pc.checks.length
  for(const f of Object.values(pc.reads)){
    if(!f.beam||!f.crosses.length)continue
    const nearest=Math.min(...f.crosses.map(c=>Math.hypot(c.point[0]-f.beam[0],c.point[1]-f.beam[1])))
    results.maxPixelError=Math.max(results.maxPixelError,nearest*width/1280)
  }
}
assert(results.maxPixelError<1)
assert.equal(results.shots,36*13)
assert.equal(results.compared,results.identicalCombat+results.earlierKills.length)
writeFileSync('evidence/'+round+'-comparison.json',JSON.stringify(results,null,2)+'\n',{flag:'wx'})
console.log(JSON.stringify(results,null,2))
