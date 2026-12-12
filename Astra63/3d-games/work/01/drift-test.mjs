import assert from 'node:assert/strict'
import {carState,drive} from './src/physics.js'
import {mkdirSync,writeFileSync} from 'node:fs'
const results={}
const forward={left:0,right:0,up:1,down:0,hand:0}
const start=()=>({...carState(),s:62,x:-1.1,v:34})
const pass=(c,frames,controls={})=>{
  const keys={...forward,...controls}
  for(let n=0;n<frames;n++)drive(c,keys,1/120)
  return c
}
function check(name,c){
  const {charge,boost}=c
  assert.equal(charge,0,name+' must not hold charge')
  assert.equal(boost,0,name+' must not boost')
  results[name]='passed'
}
const slide={right:1,hand:1}
check('short tap',pass(pass(start(),15,slide),1))
check('wrong direction',pass(pass(start(),60,{left:1,hand:1}),1))
check('straight road',pass(pass({...start(),s:-40},65,slide),1))
check('slow speed',pass(pass({...start(),v:5},65,slide),1))
check('off-road',pass(pass({...start(),x:9},65,slide),1))
check('charging while braking',pass(pass(start(),65,{...slide,down:1}),1))
const charged=pass(start(),68,slide)
assert.equal(charged.charge,1)
assert.equal(charged.boost,0)
check('brake at release',pass({...charged},1,{down:1}))
const boosted=pass({...charged},1)
assert(boosted.boost>1)
check('brake during boost',pass({...boosted},1,{down:1}))
check('off-road during boost',pass({...boosted,x:7.3},1))
check('timed expiry',pass({...boosted},138))
check('restart',carState())
check('second charge lockout',pass(pass({...boosted},63,slide),1))
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'/drift-safety.json',JSON.stringify(results,null,2))
console.log(results)
