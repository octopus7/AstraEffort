// Aggregate the same touch paths from two builds without changing the source data.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [round='round17']=process.argv.slice(2)
const results=[]
for(const version of ['before','final']){
  const stats={version,paths:0,frames:0,off:0,under:0,clipped:0,neutral:0,damaged:0,shots:0,shotsAfterHidden:0}
  for(const d of ['mini','wide','phone','small']){
    const report=JSON.parse(readFileSync('evidence/'+round+'-'+version+'-1-'+d+'/report.json','utf8'))
    assert.deepEqual(report.errors,[])
    assert.deepEqual(report.paths.map(s=>s.route),['forward','right','left','diagonal','angle'])
    for(const s of report.paths){
      assert.equal(s.frames.length,29)
      stats.paths++
      stats.frames+=s.frames.length
      for(const key of ['off','under','clipped','neutral'])stats[key]+=s[key]
      if(s.end.hp<100)stats.damaged++
      for(let i=1;i<s.frames.length;i++)if(s.frames[i].ammo<s.frames[i-1].ammo){
        stats.shots++
        if(s.frames[i-1].status!=='visible')stats.shotsAfterHidden++
      }
    }
  }
  results.push(stats)
}
console.table(results)
writeFileSync('evidence/'+round+'-aim.json',JSON.stringify(results,null,2)+'\n',{flag:'wx'})
