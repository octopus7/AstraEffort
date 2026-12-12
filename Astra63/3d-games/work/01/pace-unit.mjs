import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {paceRecorder} from './src/pace.js'
import {length} from './src/physics.js'

const log=[]
const key='orbit-rally.ember-pass.1',trace=key+'.pace'
const memory=new Map()
const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}
const race=(pace,t)=>{
  pace.reset()
  for(let s=0;s<=length;s+=.5)pace.sample({s,t:s/length*t})
  return pace.save(t)
}
const check=(name,result)=>{assert(result,name);log.push(name)}
const denied={getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}}
const local=paceRecorder(denied)
check('PB available in memory without storage access',race(local,72)&&local.best===72)
local.reset()
local.sample({s:0,t:0});local.sample({s:400,t:9})
check('Equal crossings',local.live()===0)
local.sample({s:400,t:13})
check('Stationary elapsed time',local.live()>3900)
local.reset()
check('Restart clears live gap',local.live()===null)
const data=paceRecorder(storage)
check('Initial trace',race(data,65)&&JSON.parse(memory.get(trace)).length===1601)
const saved=memory.get(trace)
check('Slower finish preserves trace',!race(data,67)&&saved===memory.get(trace))
check('Tie at displayed precision',!race(data,65.0002)&&saved===memory.get(trace))
for(const [name,broken] of [['Malformed JSON','{'],['Short trace','[0]'],['Incorrect finish',saved.replace('65000]','64990]')],['Non-monotonic',saved.replace(/^\[0,\d+,/,'[0,0,')]]){
  memory.set(trace,broken)
  const previous=paceRecorder(storage)
  previous.sample({s:12,t:.5})
  check(name,previous.live()===null&&previous.best===65)
}
memory.delete(trace)
const prior=paceRecorder(storage)
check('Rebuild legacy trace when tied',!race(prior,65)&&memory.get(trace)===saved)
check('Improved finish replaces trace',race(prior,64)&&paceRecorder(storage).best===64)
const newRun=paceRecorder(storage)
newRun.sample({s:80,t:1.24})
check('Reload preserves signed lead',newRun.live()===-360)
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'/pace-unit.json',JSON.stringify({utc:new Date().toISOString(),passed:log},null,2))
console.log(log.length,log)
