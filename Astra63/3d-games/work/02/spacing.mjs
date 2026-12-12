import {Run} from './src/combat.js'
import {writeFileSync} from 'node:fs'
const report=[]
for(let i=0;i<5;i++)for(const pattern of ['hold','dash']){
  const run=new Run(i)
  run.fovSlope=1280/720*Math.tan(55*Math.PI/360)
  let ground=0,close=0,overlap=0,minimum=100
  for(let f=0;f<420;f++){
    run.tick(1/60,{x:pattern==='dash'?Math.sin(f/39):0,z:0,dash:pattern==='dash'&&f%138===16})
    const enemies=run.enemies.filter(e=>!e.air&&e.age>.16)
    for(const [j,a] of enemies.entries())for(const b of enemies.slice(j+1)){
      ground++
      const normalized=Math.hypot(a.x-b.x,a.z-b.z)/(a.size+b.size)
      minimum=Math.min(minimum,normalized)
      if(normalized<1.08)close++
      if(normalized<.83)overlap++
    }
  }
  report.push({map:i+1,pattern,ground,close,overlap,minimum:+minimum.toFixed(3)})
}
console.table(report)
console.log('pairs / close / overlap',...['ground','close','overlap'].map(k=>report.reduce((sum,r)=>sum+r[k],0)))
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n')
