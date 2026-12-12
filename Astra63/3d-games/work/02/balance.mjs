// Exercise the same target priorities and timers as the game, without rendering.
import {Run,missions} from './src/combat.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const results=[]
function simulation(i,style,dt,portrait){
  const frames= Math.round(1.365/dt)
  let steps=0,damage=0,attacks=0,contacts=0,recoveries=0,warnings=0,casts=0,minHp=100,quiet=0,longest=0
  const events=[]
  const run=new Run(i,(type,object,value)=>{
    if(type==='hurt')damage+=object
    if(type==='warn'){warnings++;if(object?.contact)contacts++}
    if(type==='cast')casts++
    if(type==='lunge'||type==='cast'||type==='strike'||type==='landed')attacks++
    if(type==='wave')recoveries+=value
    if(['wave','clear','strike','hurt','cast','warn','dash','pulse','reload','safe','broken','jammed','landed','dispersed'].includes(type)){
      events.push([+run.time.toFixed(2),type,object?.kind||'',run.player.hp,run.kills])
    }
  })
  const p=run.player
  run.fovSlope=portrait?390/844*Math.tan(35*Math.PI/180):1280/720*Math.tan(27.5*Math.PI/180)
  while(!run.outcome&&run.time<140){
    const rate=e=>Math.hypot(p.x-e.x,p.z-e.z)+(e.warn>0?-2:0)
    const target=run.enemies.slice().sort((a,b)=>rate(a)-rate(b))[0]
    const cycle=Math.floor(steps/frames)
    const input={x:style==='still'?0:cycle%2?1:-1,z:0,shoot:!!target,
      dash:style==='evade'&&cycle%4===2&&steps%frames===4,pulse:['evade','campaign'].includes(style)&&cycle%6===1&&steps%frames===0}
    if(!target&&!run.wait)quiet+=dt
    else quiet=0
    longest=Math.max(longest,quiet)
    run.tick(dt,input,target)
    minHp=Math.min(minHp,p.hp)
    steps++
  }
  assert(run.outcome)
  const row={name:run.mission.name,style,ms:+(1000*dt).toFixed(2),portrait,result:run.outcome,kills:run.kills,hp:p.hp,minHp,damage,recoveries,score:run.score,shots:run.shots,attacks,warnings,contacts,casts,seconds:+run.time.toFixed(2),longestBreak:+longest.toFixed(2),events}
  return row
}
for(let i=0;i<missions.length;i++)for(const style of ['still','move','campaign','evade'])for(const dt of [.065,1/60,1/120])for(const portrait of [false,true]){
  results.push(simulation(i,style,dt,portrait))
}
console.table(results.filter(o=>o.ms===65&&!o.portrait).map(({events,ms,portrait,...o})=>o))
if(process.argv[2])writeFileSync('evidence/'+process.argv[2]+'.json',JSON.stringify(results,null,2)+'\n',{flag:'wx'})
