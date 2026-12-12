import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [before='round12-before',after='round12-final',file='round12-compare.json']=process.argv.slice(2)
const summary={}
for(const prefix of [before,after]){
  const runs=[]
  for(const d of ['desktop','phone','small','wide']){
    const path=prefix+'-'+d+'/report.json'
    const {summaries,errors,browser,width,height}=JSON.parse(readFileSync('evidence/'+path,'utf8'))
    assert.deepEqual(errors,[])
    for(const t of summaries)runs.push({path,browser,width,height,...t})
  }
  const totals={}
  for(const k of ['frames','numbers','stacked','reticle','warning','outside','warnPairs','warningAim','warningCount']){
    totals[k]=runs.reduce((sum,t)=>sum+t[k],0)
  }
  console.log(prefix,totals)
  summary[prefix]={totals,runs}
}
for(let i=0;i<summary[before].runs.length;i++){
  const a=summary[before].runs[i],b=summary[after].runs[i]
  for(const k of ['browser','mode','frames','width','height','before','after','end','warningCount'])assert.deepEqual(a[k],b[k])
}
writeFileSync('evidence/'+file,JSON.stringify(summary,null,2)+'\n',{flag:'wx'})
