// Compare the animated bar and timers with the observed health and inputs.
// No direct access to simulation data or private page state.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const load=(stage,device)=>JSON.parse(readFileSync('evidence/round21-'+stage+'-'+device+'/report.json','utf8'))
const result={runs:0,pauses:0,baselineComparisons:0,overlaps:0,priorNotices:0,lateNotices:0,wallFrames:0,devices:[]}
for(const device of ['desktop','mini','phone','wide','small','thin']){
  const report=load('verified',device),input=load('input',device)
  const all=[...report.runs,...input.runs]
  const {chrome,width,height}=report
  const get=name=>all.find(r=>r.route===name)
  const at=(name,t)=>get(name).frames.find(frame=>frame.t===t)
  const hp=(name,t)=>at(name,t).hp
  const entry={width,height,device,chrome,health:Object.fromEntries(all.map(r=>[r.route,r.health]))}
  assert.deepEqual(report.errors,[]);assert.deepEqual(input.errors,[])
  assert.equal(all.length,6)
  for(const r of all){
    result.runs++
    if(r.pause)result.pauses++
    for(const {alerts,lane,boss} of r.frames){
      if(!lane)continue
      result.wallFrames++
      const eta=alerts.filter(v=>/^\d+\.\ds$/.test(v))
      assert(eta.length&&parseFloat(eta[0])>0)
      if(alerts.includes('WALL CLEARED'))result.lateNotices++
      if(alerts.includes('WISP FIRE')){
        result.overlaps++
        assert(eta.length>=2)
        assert.notEqual(boss,'STOP')
      }
    }
  }
  entry.noticesBefore=load('guided',device).runs[0].frames.filter(f=>f.lane&&f.alerts.includes('WALL CLEARED')).length
  result.priorNotices+=entry.noticesBefore
  for(const id of ['smart','glide','wait']){
    assert.equal(get(id).health[0],get(id).health[1])
  }
  const first=get('smart').frames
  entry.stops=first.filter(f=>f.boss==='STOP').length
  entry.brokenAt=get('smart').pulse
  assert.equal(entry.stops,4)
  assert(first.some(f=>f.boss.includes('LEFT'))&&first.some(f=>f.boss.includes('RIGHT')))
  assert(first.some(f=>f.alerts.includes('WALL BROKEN')))
  assert.equal(at('glide',9).boss,'STOP')
  assert.equal(at('glide',18).boss,'IN GAP')
  assert.equal(hp('manual',28),hp('manual',0)-18)
  assert(get('wait').pause)
  const before=at('combo',107),after=at('combo',108)
  assert(before.alerts.includes('WISP FIRE')&&before.wisps>0&&before.lane)
  assert(!after.lane&&!after.wisps&&after.alerts.includes('WALL BROKEN'))
  assert.equal(hp('combo',123),before.hp)
  assert.equal(hp('hold',123),before.hp-30)
  entry.doubleHazard=[before.hp,hp('hold',123),hp('combo',123)]
  if(['desktop','mini','phone'].includes(device)){
    const old=load('baseline',device).runs.find(r=>r.route==='glide')
    assert.deepEqual(old.frames.map(f=>f.key),get('glide').frames.map(f=>f.key))
    assert.equal(old.start,get('glide').start)
    assert.equal(get('glide').health[1]-old.health[1],18)
    entry.glideBefore=old.health;result.baselineComparisons++
  }
  result.devices.push(entry)
}
assert.equal(result.lateNotices,0)
writeFileSync('evidence/round21-comparison.json',JSON.stringify(result,null,2)+'\n')
console.log(result)
