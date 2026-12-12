// Run once at the end of a reviewed round. Only append to the shared-format progress log.
import {readFileSync,appendFileSync,statSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [id,change,test,next]=process.argv.slice(2),round=Number(id)
const titleOpt=process.argv.indexOf('--subject')
const subject=titleOpt<0?undefined:process.argv[titleOpt+1]
if(titleOpt>=0)assert(subject?.trim()&&/[가-힣]/.test(subject))
const audioOpt=process.argv.indexOf('--audio')
const audio=audioOpt<0?undefined:process.argv[audioOpt+1]
if(audioOpt>=0){
  assert(audio&&/^sound\/[a-zA-Z0-9_-]+\.mp3$/.test(audio))
  const mp3=readFileSync(audio)
  assert(mp3.length>512&&(mp3.toString('ascii',0,3)==='ID3'||(mp3[0]===255&&(mp3[1]&224)===224)))
  assert(statSync(audio).mtimeMs>statSync('progress/'+String(round-1).padStart(3,'0')+'.png').mtimeMs)
}
const opt=process.argv.indexOf('--detail')
const detail=opt<0?undefined:process.argv[opt+1]
if(opt>=0)assert(detail)
const beforeOpt=process.argv.indexOf('--before')
const before=beforeOpt<0?undefined:process.argv[beforeOpt+1]
if(beforeOpt>=0)assert(detail&&before&&before!==detail)
const afterOpt=process.argv.indexOf('--after')
const after=afterOpt<0?undefined:process.argv[afterOpt+1]
if(afterOpt>=0)assert(before&&after&&after!==detail&&after!==before)
for(const path of [detail,before,after]){
  if(path===undefined)continue
  assert(path&&/^(survey|progress)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.png$/.test(path))
  const shot=readFileSync(path)
  assert.equal(shot.toString('hex',0,8),'89504e470d0a1a0a')
  assert(shot.readUInt32BE(16)>0&&shot.readUInt32BE(20)>0)
}
const log='progress/turns.jsonl',prior=readFileSync(log,'utf8').trimEnd().split('\n').map(s=>JSON.parse(s))
assert.equal(round,prior.length+1)
assert(change&&test&&next)
const image=String(round).padStart(3,'0')+'.png'
for(const row of [...prior,{round,image}]){
  const report=JSON.parse(readFileSync('validation-'+String(row.round).padStart(3,'0')+'.json','utf8'))
  const png=readFileSync('progress/'+row.image)
  assert.equal(createHash('sha256').update(png).digest('hex'),report.sha256)
  assert.equal(png.readUInt32BE(16),1280)
  assert.equal(png.readUInt32BE(20),720)
  assert.deepEqual(report.errors,[])
  if(row.round===round){
    const root='../../public/games/04/'
    // A follow-up fix after an immutable round capture must have separate screenshot evidence.
    const [rerun,capture]=process.argv.slice(6,Math.min(...[opt,beforeOpt,afterOpt,audioOpt,titleOpt,process.argv.length].filter(i=>i>=0)))
    const finalBuild=rerun?JSON.parse(readFileSync(rerun,'utf8')):report
    if(rerun){
      assert.deepEqual(finalBuild.errors,[])
      assert.deepEqual(finalBuild.start.p,report.start.p)
      assert.deepEqual(finalBuild.viewport,report.viewport)
      assert(finalBuild.at>report.at)
      assert.equal(createHash('sha256').update(readFileSync(capture)).digest('hex'),finalBuild.sha256)
    }
    assert.equal(readdirSync(root).reduce((sum,f)=>sum+statSync(root+f).size,0),finalBuild.bytes)
    for(let [f,s] of Object.entries(finalBuild.sizes))assert.equal(statSync(root+f).size,s)
  }
}
const now=new Date
const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(now)
const time=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false}).format(now)
const line=JSON.stringify({round,date,time,image,change,test,next,detail,before,after,audio,subject})
appendFileSync(log,line+'\n','utf8')
console.log(readFileSync(log,'utf8').trimEnd().split('\n').at(-1))

