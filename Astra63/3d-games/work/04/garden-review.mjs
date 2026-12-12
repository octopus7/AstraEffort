import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
const dir='survey/'+(process.argv[2]||'garden007walk')+'/'
const {stages,peak,errors}=JSON.parse(await readFile(dir+'walk.json','utf8'))
const samples=JSON.parse(await readFile(dir+'meters.json','utf8'))
const seat=stages.find(a=>a.name==='seated'),standing=stages.find(a=>a.name==='stood')
assert(seat.seated&&!standing.seated&&seat.steps===standing.steps&&seat.travel===standing.travel)
const data={walking:0,closest:Infinity,seatedCamera:0,peak,errors,travel:stages.at(-1).travel,steps:stages.at(-1).steps}
for(const row of samples){
  // The original capture predates explicit rest-state logging. The counter is stationary at
  // exactly one travel distance for this transition. Constrain excluded rows in space and time.
  const sit=row.sitting??(row.travel===seat.travel&&row.at<=standing.time&&row.at>stages.find(a=>a.name==='rest').time&&
    row.steps===seat.steps&&Math.abs(row.x-seat.p.x)<.032&&row.z<=standing.p.z+.00001&&row.z>=seat.p.z-.00001&&row.clear<.25999)
  if(sit)data.seatedCamera++
  else {data.walking++;data.closest=Math.min(data.closest,row.clear)}
}
assert(data.closest>=.25999&&data.travel>110)
assert(Object.values(peak).every(x=>x>.0001))
assert.deepEqual(errors,[])
console.log(data)
await writeFile(dir+'review.json',JSON.stringify(data,null,2))
