import {readFile,writeFile} from 'node:fs/promises'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
const read=async f=>JSON.parse(await readFile(f,'utf8'))
const prev=await read('validation-023.json'),cur=await read('validation-024.json')
assert.deepEqual(cur.start.p,prev.start.p)
const root='survey/petals024/',rows=await read(root+'meters.json')
const before=await read('survey/before024/summary.json'),after=await read(root+'summary.json')
const taps=[]
for(let n=1;n<=Math.max(...rows.map(r=>r.serial));n++){
  const s=rows.filter(r=>r.serial===n),hit=s[0].struck
  const peak=s.reduce((a,b)=>a.leaf>b.leaf?a:b)
  const first=s.find(k=>k.leaf>1e-5)
  if(!first)continue
  const delayMs=(first.t-hit)*1000
  assert(delayMs>=-2&&delayMs<70)
  taps.push({n,hit,delayMs,peak:peak.leaf,pan:peak.pan})
}
assert(taps.length>=2)
const {snaps}=await read(root+'leaf-test.json')
const [a,b,c,d]=snaps.snaps.map(k=>k.maxY)
assert(b>a&&c<a&&Math.abs(d-a)<3)
const g=createCanvas(2048,2048).getContext('2d'),data=[]
for(const file of ['survey/old024/quality89.webp','../../public/games/04/lights.webp']){
  g.drawImage(await loadImage(file),0,0)
  data.push(g.getImageData(0,0,2048,2048).data)
}
let k=0,sum=0,sq=0
for(let j=0;j<data[0].length;j++)if(j%4!==3){
  const d=data[0][j]-data[1][j]
  sum+=Math.abs(d);sq+=d*d;k++
}
const result={before:before.stages.at(-1),after:after.stages.at(-1),taps,
  tip:[a,b,c,d],leafCount:snaps.leaves.length,atlas:{average:sum/k,psnr:10*Math.log10(255*255*k/sq)},bytesSaved:prev.bytes-cur.bytes}
console.log(result)
await writeFile(root+'proof.json',JSON.stringify(result,null,2)+'\n')
