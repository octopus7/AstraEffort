import {pixels} from './png-reader.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const previous='review/round-022',current='review/round-023'
const report={utc:new Date().toISOString(),previous,current,regions:[]}
const captures=new Map()
function sample(folder,image,rect){
  const file=folder+'/'+image+'.png'
  if(!captures.has(file))captures.set(file,pixels(file))
  const src=captures.get(file)
  const [x,y,w,h]=rect
  const values=[]
  let nearWhite=0,white=0,color=0,peak=0
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const n=(j*1280+i)*3,r=src[n],g=src[n+1],b=src[n+2]
    if(Math.min(r,g,b)>=245)nearWhite++
    if(Math.min(r,g,b)===255)white++
    color+=Math.max(r,g,b)-Math.min(r,g,b)
    const Y=.2126*r+.7152*g+.0722*b
    peak=Math.max(peak,Y)
    values.push(Y)
  }
  values.sort((a,b)=>a-b)
  const percentile=k=>values[Math.floor(k*(values.length-1))]
  return {pixels:values.length,nearWhite,white,peak,meanRange:color/values.length,
    p05:percentile(.05),median:percentile(.5),p95:percentile(.95)}
}
for(const [section,name,rect] of [
  ['roof','rear',[696,437,129,14]],
  ['deck','rear',[736,550,122,26]],
  ['rearGlass','rear',[696,482,161,22]],
  ['roofInTurn','drift',[559,418,81,8]],
  ['deckInTurn','drift',[508,480,69,15]]
]){
  const file='car-after-'+name
  const before=sample(previous,file,rect),after=sample(current,file,rect)
  report.regions.push({section,file,rect,before,after})
  console.log(section,before.nearWhite,after.nearWhite,'peak',after.peak.toFixed(1),'meanRange',before.meanRange.toFixed(1),after.meanRange.toFixed(1))
}
const timing=dir=>JSON.parse(readFileSync(dir+'/car-after.json','utf8'))
const before=timing(previous),after=timing(current)
for(const key of ['rear','drift'])for(const prop of ['t','mode','paint','kph'])assert.equal(before[key][prop],after[key][prop])
for(const {section,before:a,after:b} of report.regions){
  if(section==='rearGlass')continue
  assert(b.nearWhite<a.nearWhite)
  assert(b.meanRange>a.meanRange)
  assert(b.peak>210)
}
// A short uninterrupted field of view covers the high stop lamp for
// both keyboard frames 100 ms apart in line-test.
const lampRect=[622,425,46,12]
function redLamp(file){
  const data=pixels(current+'/'+file+'.png')
  const [x,y,w,h]=lampRect
  let count=0
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const n=(j*1280+i)*3
    if(data[n]>180&&data[n]-data[n+1]>100&&data[n]-data[n+2]>100)count++
  }
  return count
}
report.lamp={rect:lampRect,gas:redLamp('boost-throttle'),brake:redLamp('boost-brake')}
console.log('lamp',report.lamp)
assert(report.lamp.brake>report.lamp.gas+20)
writeFileSync(current+'/gloss.json',JSON.stringify(report,null,2))
