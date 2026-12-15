import fs from 'node:fs'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
fs.mkdirSync('.cache',{recursive:true})
const folder=fs.mkdtempSync('.cache/limits-')
fs.writeFileSync(folder+'/index.html','<!doctype html>')
fs.mkdirSync(folder+'/deep')
const fixture=folder+'/deep/asset'
fs.writeFileSync(fixture,'')
for(const [size,code,diagnostic] of [
 [20*1048576,0,''],[20*1048576+1,0,'Over 20'],[25*1048576,0,'Over 20'],[25*1048576+1,1,'Over 25']
]){
 fs.truncateSync(fixture,size)
 const r=spawnSync(process.execPath,['scripts/size.mjs',folder],{encoding:'utf8'})
 assert.equal(r.status,code)
 if(diagnostic)assert.ok(r.stderr.includes(diagnostic))
 else assert.equal(r.stderr,'')
 console.log('PASS',size,code,r.stderr.trim())
}
fs.truncateSync(fixture,0)
