import { readFileSync, existsSync, mkdirSync, copyFileSync, constants, appendFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
// Preserve each full-resolution browser capture and append only the next row.
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const [num,action,...args]=process.argv.slice(2)
const round=Number(num)
const id=String(round).padStart(3,'0')
const dir='evidence/'+id+'/',img='progress/'+id+'.png',from='.cache/evidence/',log='progress/turns.jsonl'
const rows=readFileSync(log,'utf8').trim().split(/\r?\n/).map(JSON.parse)
assert.equal(rows.length+1,round)
assert.equal(rows.at(-1).round,round-1)
const frame=args[0]?.startsWith('--frame=')?args.shift().slice(8):'flight'
assert.match(frame,/^[a-z0-9-]+$/)
const png=readFileSync(from+frame+'.png')
assert.equal(png.subarray(1,4).toString(),'PNG')
assert.equal(png.readUInt32BE(16),1280)
assert.equal(png.readUInt32BE(20),720)
const proof=JSON.parse(readFileSync(from+'browser.json','utf8'))
assert.ok(proof.win&&proof.restart&&!proof.errors.length)
if(action==='save'){
  assert.ok(!existsSync(dir)&&!existsSync(img),'Archive is already present')
  mkdirSync(dir)
  for(const name of ['browser.json',...args.map(stem=>/\.(json|wav)$/.test(stem)?stem:stem+'.png')]){
    assert.match(name,/^[a-z0-9-]+\.(json|png|wav)$/)
    copyFileSync(from+name,dir+name,constants.COPYFILE_EXCL)
  }
  copyFileSync(from+frame+'.png',img,constants.COPYFILE_EXCL)
  assert.deepEqual(readFileSync(img),png)
  console.log(img,png.length,proof.verified)
}else if(action==='log'){
  assert.deepEqual(readFileSync(img),png)
  assert.deepEqual(readFileSync(dir+'browser.json'),readFileSync(from+'browser.json'))
  const [change,test,next,detail,subject,before,audio,after]=args
  assert.ok(change&&test&&next)
  const now=new Date()
  const time=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit'}).format(now)
  const row={round,time,image:id+'.png',change,test,next}
  if(round>=28){
    row.date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(now)
    assert.ok(subject)
    row.subject=subject
    if(after){
      assert.ok(after.startsWith(dir)&&/^[a-z0-9-]+\.png$/.test(after.slice(dir.length)))
      assert.deepEqual(readFileSync(after),readFileSync(from+after.slice(dir.length)))
      row.after=after
    }
    if(before){
      assert.match(before,/^(progress\/\d{3}|evidence\/\d{3}\/[a-z0-9-]+)\.png$/)
      assert.equal(readFileSync(before).subarray(1,4).toString(),'PNG')
      row.before=before
    }
    if(audio){
      assert.ok(audio.startsWith(dir)&&/^[a-z0-9-]+\.wav$/.test(audio.slice(dir.length)))
      assert.deepEqual(readFileSync(audio),readFileSync(from+audio.slice(dir.length)))
      row.audio=audio
    }
  }
  if(detail){
    assert.ok(detail.startsWith(dir)&&/^[a-z0-9-]+\.png$/.test(detail.slice(dir.length)))
    assert.deepEqual(readFileSync(detail),readFileSync(from+detail.slice(dir.length)))
    row.detail=detail
  }
  appendFileSync(log,JSON.stringify(row)+'\n','utf8')
  assert.deepEqual(JSON.parse(readFileSync(log,'utf8').trim().split('\n').at(-1)),row)
  console.log(row)
}else throw Error('Expected save or log')
