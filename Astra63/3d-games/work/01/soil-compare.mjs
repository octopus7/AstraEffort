// Fixed image windows on unedited 1280x720 game captures. Compare with
// the preceding public round, not with the no-filter diagnostic.
import {pixels} from './png-reader.mjs'
import {soil} from './src/soil.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const last='review/round-035/texture/'
const root=process.argv[2]?'review/round-'+process.argv[2]+'/':last
const prior=process.argv[3]|| (process.argv[2]?last:'review/round-034/')
const report={utc:new Date().toISOString(),prior,regions:{}}
const grabs={
  'car-after-start':{fore:[285,463,540,582],middle:[435,314,681,375],tire:[780,537,818,565]},
  'pace-ghost-4':{gravel:[799,506,1000,641],tower:[79,111,228,248]},
  'race-45':{left:[43,136,203,232],right:[974,83,1224,267],shade:[287,504,463,639]},
  'race-332':{bend:[269,502,431,642],rut:[737,599,839,698]}
}
const measure=(buf,box)=>{
  const [x0,y0,x1,y1]=box,contrast=[]
  const l=i=>.2126*buf[i]+.7152*buf[i+1]+.0722*buf[i+2]
  let mean=0,count=0
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
    const i=(x+1280*y)*3,a=l(i)
    mean+=a;count++
    contrast.push(Math.abs(a-l(i+3)),Math.abs(a-l(i+3840)))
  }
  contrast.sort((a,b)=>a-b)
  return {count,mean:mean/count,neighborMean:contrast.reduce((a,b)=>a+b,0)/contrast.length,
    neighbor95:contrast[Math.floor(contrast.length*.95)]}
}
for(const [name,areas] of Object.entries(grabs)){
  const [a,b]=[prior,root].map(r=>pixels(r+name+'.png'))
  for(const [id,box] of Object.entries(areas)){
    const before=measure(a,box),after=measure(b,box)
    report.regions[id]={name,box,before,after}
    console.log(id,before.mean.toFixed(2),after.mean.toFixed(2),'neighbors',
      before.neighborMean.toFixed(2),after.neighborMean.toFixed(2),before.neighbor95.toFixed(2),after.neighbor95.toFixed(2))
  }
}
const sections=[]
for(let m=0;m<=3200;m++)sections.push(soil(m))
const min=Math.min(...sections),max=Math.max(...sections)
const response=x=>({at:sections.indexOf(x),profile:x,stoneRadiusFactor:.66+.66*x,
  trackWidthMetres:2*(.231+.045*x),trackOpacity:.4*(.69+.59*x)})
report.section={count:sections.length,low:response(min),high:response(max)}
console.log(report.section)
assert(min>=0&&max<=1&&max-min>.4)
assert(report.regions.fore.after.neighborMean>report.regions.fore.before.neighborMean)
if(process.argv[4]==='check'){
  for(const id of ['gravel','shade','right','tower']){
    const {before,after}=report.regions[id]
    assert(after.neighborMean>before.neighborMean,id)
  }
}else writeFileSync(root+'soil-pixels.json',JSON.stringify(report,null,2),{flag:'wx'})
