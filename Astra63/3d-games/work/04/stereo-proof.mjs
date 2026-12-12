import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {loadImage,createCanvas} from '@napi-rs/canvas'
const data=dir=>JSON.parse(readFileSync('survey/'+dir+'/meters.json'))
const a=data('before023'),b=data('hi023')
const summary=JSON.parse(readFileSync('survey/hi023/summary.json'))
const leftOrRight=r=>Math.max(r.music,r.second||0)
function first(rows){
  const row=rows.find(r=>leftOrRight(r)>.0001)
  return {x:row.x,z:row.z,travel:row.travel,t:row.t,rms:leftOrRight(row)}
}
const before=first(a),after=first(b)
const outside=b.at(-1),view=summary.checks.find(c=>c.name==='window')
assert(after.travel<before.travel-1)
assert(view.pan<-.31&&view.panR>.4&&view.music>.001&&view.second>.001)
assert(outside.behind&&!outside.behindR&&outside.hz<600&&outside.hzR>7300)
const frames=await Promise.all(['window','second'].map(async name=>{
  const img=await loadImage('survey/hi023/'+name+'.png')
  const ctx=createCanvas(1280,720).getContext('2d')
  ctx.drawImage(img,0,0)
  return ctx
}))
const diff=(x,y,w,h)=>{
  const [p,q]=frames.map(c=>c.getImageData(x,y,w,h).data)
  let changed=0
  for(let i=0;i<p.length;i+=4)if(Math.max(...[0,1,2].map(k=>Math.abs(p[i+k]-q[i+k])))>37)changed++
  return {x,y,w,h,changed,total:w*h}
}
const chart=diff(748,222,292,56),needles=diff(463,539,187,47),vinyl=diff(545,315,88,88)
const bands=Array.from({length:16},(_,i)=>{
  const r=b.filter(r=>r.t>=view.t&&r.t<view.t+2.38).map(r=>r.band[i])
  return Math.max(...r)-Math.min(...r)
})
const result={before,after,outside,view,chart,needles,vinyl,bands}
console.log(result)
writeFileSync('survey/hi023/comparison.json',JSON.stringify(result,null,2))
assert(chart.changed>200&&needles.changed>35&&vinyl.changed>800&&bands.every(v=>v>.025))
assert.deepEqual(summary.errors,[])
