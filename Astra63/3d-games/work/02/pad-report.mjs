// Compare the identical two-finger sequence in the two public builds.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const name=process.argv[2]||'round26'
function read(id){
  const report=JSON.parse(readFileSync('evidence/'+name+'-'+id+'/report.json','utf8'))
  assert.deepEqual(report.errors,[])
  return report
}
const before=read('before'),after=read('final'),lunar=read('final-lunar')
function stats(paths){
  const frames=paths.flatMap(p=>p.frames)
  assert(paths.every(p=>p.frames.length===71))
  assert(frames.every(f=>f.parts>=13&&f.parts<=15&&f.hp>0))
  return {paths:paths.length,frames:frames.length,overlap:frames.filter(f=>f.inside>0).length,
    minGap:Math.min(...frames.map(f=>f.gap)),aim:frames.filter(f=>f.padAim!==null).length,
    underControls:frames.filter(f=>f.padAim<0).length,aimOnArmor:frames.filter(f=>f.aimGap<0).length,
    minAimRoom:Math.min(...frames.map(f=>f.padAim??Infinity)),
    minHealth:Math.min(...frames.map(f=>f.hp))}
}
const result={before:stats(before.cases),after:stats(after.cases),moonColony:stats(lunar.cases),devices:{},ends:[],boss:{},gestures:{}}
assert.equal(result.after.frames,1278)
assert.equal(result.moonColony.frames,426)
for(const report of [result.after,result.moonColony]){
  assert.equal(report.overlap+report.underControls+report.aimOnArmor,0)
  assert(report.minGap>10)
}
for(const device of new Set(after.cases.map(p=>p.device))){
  const select=r=>r.cases.filter(p=>p.device===device)
  result.devices[device]={before:stats(select(before)),after:stats(select(after))}
}
for(const [i,path] of after.cases.entries()){
  const old=before.cases[i]
  assert.equal(old.device,path.device);assert.equal(old.map,path.map)
  const sizes=p=>p.buttons.map(b=>[b.id,b.r])
  assert.deepEqual(sizes(old),sizes(path))
  const end=p=>[p.frames.at(-1).kills,p.frames.at(-1).hp]
  assert.deepEqual(end(path),end(old))
  result.ends.push([path.device,path.map,...end(path)])
}
for(const type of ['volley','wall']){
  const route=read('final-'+type+'-compact').runs[0]
  assert.equal(route.health[0],route.health[1])
  result.boss[type]={health:route.health,frames:route.frames.length}
}
for(const dev of ['compact','mini','classic']){
  const base=dev==='mini'?'try':null
  const held=read((base||'pad')+'-'+dev)
  const aim=read((base||'aim')+'-1-'+dev)
  assert.equal(aim.paths.length,6)
  for(const p of aim.paths){
    assert.equal(p.frames.length,29)
    assert.equal(p.off+p.under+p.clipped+p.neutral,0)
    assert.equal(p.end.hp,100)
    assert.equal(p.end.ammo,15)
  }
  assert(held.dash.dodge&&held.both.nova)
  assert.equal(held.cancel.ammo,held.cancel2.ammo)
  assert.equal(held.resumed.ammo,held.resumed2.ammo)
  result.gestures[dev]={frames:aim.paths.length*29,shots:aim.paths.length*13,skills:[held.dash.dodge,held.both.nova]}
}
writeFileSync('evidence/'+name+'-comparison.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'})
console.log(result.before,result.after,result.moonColony,result.boss,result.gestures)
