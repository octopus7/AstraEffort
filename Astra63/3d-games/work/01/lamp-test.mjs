// Read, never edit, the 1280x720 RGB originals. Calculate display code
// luma and relative linear-light luminance independently.
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {pixels} from './png-reader.mjs'
const dir='review/round-'+(process.argv[2]||'030')+'/'
const source=f=>pixels(dir+f+'.png')
const linear=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4
const Y=([r,g,b])=>r*.2126+g*.7152+b*.0722
const rects={left:[480,615,94,33],right:[706,615,94,33],centre:[602,471,76,9],glass:[600,481,80,20],trunk:[582,556,117,35],wing:[483,508,314,19]}
function sample(image,[x,y,w,h]){
  const light=[],codes=[]
  let red=0,clipped=0
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const n=(1280*j+i)*3,r=image[n],g=image[n+1],b=image[n+2]
    if(r>180&&r-g>80&&r-b>90)red++
    if(Math.min(r,g,b)===255)clipped++
    codes.push(Y([r,g,b]))
    light.push(Y([r,g,b].map(k=>linear(k/255))))
  }
  light.sort((a,b)=>a-b)
  const mean=a=>a.reduce((s,v)=>s+v)/a.length
  return {mean:mean(light),code:mean(codes),p95:light[Math.floor(light.length*.95)],red,clipped}
}
const launchRects={left:[484,545,92,32],right:[704,545,92,32],centre:[602,408,76,9],glass:[600,417,80,20],trunk:[582,489,117,35],wing:[488,444,304,16]}
const view=(id)=>{
  const data=JSON.parse(readFileSync(dir+'optic-'+id+'.json','utf8'))
  const a=source('optic-'+id+'-idle'),b=source('optic-'+id+'-brake')
  const result={}
  for(const [name,rect] of Object.entries(id==="launch"?launchRects:rects)){
    const idle=sample(a,rect),brake=sample(b,rect)
    result[name]={rect,idle,brake,ratio:brake.mean/idle.mean}
    console.log(id,name,'idle',idle.mean.toFixed(4),'brake',brake.mean.toFixed(4),'x',(brake.mean/idle.mean).toFixed(3),'red',idle.red,brake.red,'peaks',idle.p95.toFixed(3),brake.p95.toFixed(3))
  }
  return {time:data.captures.idle.time,parts:result}
}
const before=view('before'),after=view('after'),launch=view('launch')
assert.equal(after.time,launch.time)
assert.equal(before.time,after.time)
const run={}
for(const [name,file] of [['coast','boost-throttle'],['brake','boost-brake']]){
  const img=source(file)
  run[name]=[[531,511,68,27],[686,511,68,27],[615,424,62,12]].map(r=>sample(img,r))
}
console.log('In motion',run.coast.map(v=>v.mean),run.brake.map(v=>v.mean))
writeFileSync(dir+'lamps.json',JSON.stringify({before,after,launch,run},null,2))
for(const trial of [after,launch])for(const name of ['left','right','centre']){
  const p=trial.parts[name]
  assert(p.ratio>1.6&&p.brake.clipped===0)
}
for(const trial of [after,launch])for(const region of ['glass','trunk','wing'])assert(Math.abs(trial.parts[region].ratio-1)<.01)
assert(run.brake.every((v,i)=>v.mean>1.1*run.coast[i].mean))
