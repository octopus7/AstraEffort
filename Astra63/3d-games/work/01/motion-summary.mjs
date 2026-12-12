import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='review/round-'+(process.argv[2]||'024')+'/'
const read=id=>JSON.parse(readFileSync(dir+'motion-'+id+'.json','utf8'))
const before=read('before'),after=read('after')
assert.equal(before.browser,after.browser)
assert.equal(before.shots.length,4)
assert.equal(after.shots.length,4)
const results={}
for(const [i,{t,speed,parts}] of before.shots.entries()){
  const next=after.shots[i]
  assert.equal(t,next.t)
  assert.equal(speed,next.speed)
  for(const [name,v] of Object.entries(parts)){
    const part=next.parts[name]
    assert.deepEqual(v.rect,part.rect)
    assert.equal(v.pairs,part.pairs)
    assert(v.repeat<.01&&part.repeat<.01)
    const group=name.startsWith('arch')?'arch':name
    const r=results[group]??={pairs:0,meanBefore:0,meanAfter:0,highBefore:0,highAfter:0}
    r.pairs+=v.pairs
    r.meanBefore+=v.mean*v.pairs;r.meanAfter+=part.mean*part.pairs
    r.highBefore+=v.high;r.highAfter+=part.high
  }
}
for(const [name,v] of Object.entries(results)){
  v.meanBefore/=v.pairs
  v.meanAfter/=v.pairs
  if(!['sky','planet'].includes(name))assert(v.meanAfter<v.meanBefore*.3)
}
console.table(results)
writeFileSync(dir+'motion.json',JSON.stringify({utc:new Date().toISOString(),threshold:4,results},null,2))
