// Check the visible HUD against the actions and health in each recorded route.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=(version,device)=>JSON.parse(readFileSync('evidence/round20-'+version+'-'+device+'/report.json','utf8'))
const result={runs:0,paused:0,warningFrames:0,replayed:0,records:[]}
for(const device of ['desktop','phone','wide','mini','small','thin']){
  const {runs,chrome,width,height,errors}=read('final',device)
  assert.deepEqual(errors,[])
  const by=id=>runs.find(r=>r.route===id)
  const before=['desktop','phone','mini'].includes(device)&&read('before',device)
  const entry={device,width,height,chrome,count:runs.length,observations:[]}
  for(const run of runs){
    const {route,frames,health}=run
    const at=t=>frames.find(f=>f.t===t)
    assert.equal(run.launch-run.charge,12)
    if(run.pause)result.paused++
    if(before&&['hold','strafe'].includes(route)){
      const old=before.runs.find(r=>r.route===route)
      assert.deepEqual(old.frames.map(e=>e.hp),frames.map(e=>e.hp))
      result.replayed++
    }
    if(route!=='edge'){
      const end=({hold:59,pulse:77,walk:77,strafe:82})[route]??100
      assert.deepEqual(health,[100,end])
    }
    if(['strafe','smart','wait','late','reverse'].includes(route))assert.equal(at(8).boss,'STOP  0.7s')
    if(route==='wait')assert.equal(run.reacted-run.launch,11)
    if(route==='hold'){
      assert(run.pause)
      const hit=frames.find(e=>e.hp===59).t
      const eta=parseFloat(at(0).boss.slice(5))
      // The portrait camera constrains where the queen can stand.
      // Check against that run's forecast rather than the desktop frame.
      assert(hit*.065<=eta+.065&&hit*.065>=eta-.1)
      entry.hitFrame=hit
      entry.eta=eta
      assert.equal(at(hit-1).hp,77)
      for(let t=0;t<hit;t++){
        const e=at(t)
        assert(e.boss.startsWith('PULSE'))
        if(device!=='desktop')assert(e.buttons.includes('pulseReady')&&e.buttons.includes('dashReady'))
      }
    }
    if(route==='pulse')assert(at(7).boss.startsWith('PULSE')&&!at(8).boss.startsWith('PULSE'))
    if(route==='walk')assert(frames.some(f=>f.boss==='KEEP MOVING'))
    for(const f of frames)if(f.boss.startsWith('STOP')){
      assert(!f.buttons.includes('dashReady')&&!f.buttons.includes('pulseReady'))
      assert(!f.raid||f.raid==='CLEAR')
      result.warningFrames++
    }
    result.runs++
    entry.observations.push({route,health,atLaunch:at(0).hp,firstWarning:frames.find(f=>f.boss.startsWith('STOP'))?.f,reacted:run.reacted||undefined})
  }
  if(before&&device!=='desktop'){
    const toggles=r=>r.frames.filter(f=>f.t>=2&&f.t<=7).map(f=>Number(f.buttons.includes('dashReady'))).join('')
    entry.dashBefore=toggles(before.runs.find(r=>r.route==='strafe'))
    entry.dashAfter=toggles(by('strafe'))
    assert.equal(entry.dashAfter,'000000')
  }
  result.records.push(entry)
}
writeFileSync('evidence/round20-comparison.json',JSON.stringify(result,null,2)+'\n')
console.log(result.runs,result.paused,result.warningFrames,result.replayed,result.records.map(r=>[r.device,r.dashBefore,r.dashAfter]))
