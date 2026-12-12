// Reproduce the small-screen comparison from two recorded browser runs.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root='review/round-039/'
const read=file=>JSON.parse(readFileSync(root+file+'.json','utf8'))
function profile(name){
  const image=execFileSync('ffmpeg',['-v','error','-i',root+'gate-small-'+name+'.png','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{maxBuffer:2<<20,windowsHide:true})
  assert.equal(image.length,768*432*3)
  // 91 columns across the timing gate, excluding the rear wing and signage.
  const rows=[]
  for(let y=220;y<=234;y++){
    let l=0
    for(let x=320;x<=410;x++){
      const i=3*(768*y+x)
      l+=image[i]*.2126+image[i+1]*.7152+image[i+2]*.0722
    }
    rows.push(l/91)
  }
  return {core:(rows[7]+rows[8])/2,rows}
}
const report={small:{},desktop:{},gate:{}}
function compare(a,b,group){
  for(const r of [a,b])assert.deepEqual(r.errors,[])
  for(const name of ['begin','end','points','speeds','times'])assert.deepEqual(a.public[name],b.public[name])
  assert.equal(a.public.times.length,91)
  for(const pass of ['public','ground']){
    if(!a[pass]||!b[pass])continue
    const data=report[group][pass]={}
    for(const region of ['near','mid','far']){
      const x=a[pass][region],y=b[pass][region]
      assert.equal(x.n,y.n)
      data[region]={pairs:x.n,p95:[x.p95,y.p95],large:[x.over10,y.over10]}
    }
    assert(data.far.p95[1]<data.far.p95[0])
    assert(data.near.large[1]<=data.near.large[0])
  }
}
const old=read('road-motion-compact-before'),now=read('road-motion-compact-after')
compare(old,now,'small')
compare(read('../round-038/verified/road-motion-after'),read('road-motion-after'),'desktop')
report.gate={time:old.public.times[17],before:profile('before'),after:profile('after')}
assert(Math.abs(report.gate.before.core-report.gate.after.core)<3)
assert(report.small.ground.far.large[1]<report.small.ground.far.large[0]*.25)
console.log(JSON.stringify(report))
writeFileSync(root+'gate-check.json',JSON.stringify(report,null,2))
