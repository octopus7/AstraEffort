import {readFileSync as read,writeFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const manifest=JSON.parse(read('evidence/round28-files.json')),pub='../../public/games/02/',sha=b=>createHash('sha256').update(b).digest('hex')
assert.deepEqual(readdirSync(pub).sort(),manifest.files.map(f=>f.name).sort())
for(const f of manifest.files)assert.equal(sha(read(pub+f.name)),f.sha256)
const turns=read('progress/turns.jsonl','utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s))
assert([27,28].includes(turns.length))
const images=Array.from({length:28},(_,i)=>{
const file=String(i+1).padStart(3,'0')+'.png',data=read('progress/'+file),r=turns[i]
if(r){assert.equal(r.round,i+1);assert.equal(r.image,file);if(r.detail)assert(read(r.detail).length>0)}
assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a')
return {file,width:data.readUInt32BE(16),height:data.readUInt32BE(20),sha256:sha(data)}
})
const tests=JSON.parse(read('evidence/round28-start/report.json'))
const first=new Set(tests.entries.find(e=>e.variant==='saveData').beforeStart)
const firstBytes=manifest.files.filter(f=>first.has(f.name)).reduce((s,f)=>s+f.bytes,0)
const record={filesChecked:manifest.files.length,firstBytes,first:[...first],images}
console.log(manifest.bytes,firstBytes,images.length,images.filter(i=>i.width!==1280||i.height!==720))
writeFileSync('evidence/round28-integrity.json',JSON.stringify(record,null,2)+'\n')
