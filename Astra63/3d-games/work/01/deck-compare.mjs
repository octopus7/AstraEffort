// Fixed windows on untouched browser PNGs. The distance reported is the
// largest difference of the three eight-bit channels at each pixel.
import {pixels} from './png-reader.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const frames={
  'car-after-start':{pad:[912,522,957,536],deck:[948,488,1073,520],roof:[776,368,954,392],
    glass:[907,424,996,440],terrain:[335,394,517,535]},
  'car-after-rear':{coating:[732,478,897,520],pad:[692,505,736,520]},
  'pace-ghost-4':{turn:[452,483,625,504],roof:[555,413,654,431]},
  'race-45':{shade:[538,488,759,519]},
  'race-332':{backlight:[580,458,752,479]}
}
const root='review/round-',report={utc:new Date().toISOString(),before:'033',after:'034',frames:{}}
for(const [name,rects] of Object.entries(frames)){
  const [a,b]=['033','034'].map(k=>pixels(root+k+'/'+name+'.png'))
  const regions=report.frames[name]={}
  const value=(buf,i)=>.2126*buf[i]+.7152*buf[i+1]+.0722*buf[i+2]
  for(const [label,rect] of Object.entries(rects)){
    const [x0,y0,x1,y1]=rect
    let before=0,after=0,changed=0,white=0
    const span=[]
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const i=(y*1280+x)*3
      const delta=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
      if(delta>=3)changed++
      if(Math.min(b[i],b[i+1],b[i+2])>=245)white++
      before+=value(a,i);after+=value(b,i);span.push(delta)
    }
    span.sort((a,b)=>a-b)
    const count=span.length
    regions[label]={rect,count,changed,white,before:before/count,after:after/count,
      p95Difference:span[Math.floor(count*.95)],peakDifference:span.at(-1)}
  }
}
const start=report.frames['car-after-start']
assert(start.deck.changed>100&&start.roof.changed>100&&start.terrain.changed<20&&start.glass.changed<20)
assert(report.frames['pace-ghost-4'].turn.changed>100)
writeFileSync(root+'034/deck-pixels.json',JSON.stringify(report,null,2),{flag:'wx'})
for(const frame of Object.values(report.frames))for(const [key,r] of Object.entries(frame))
  console.log(key,r.changed,r.count,r.before.toFixed(2),r.after.toFixed(2),r.p95Difference,r.peakDifference,r.white)
