import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const load=async name=>JSON.parse(await readFile('survey/'+name+'012/results.json','utf8'))
const [before,after]=await Promise.all([load('before'),load('after')])
const scene={}
for(let [spot,{rects,r,samples}] of Object.entries(after.views)){
  assert.equal(samples,4)
  assert.deepEqual(rects,before.views[spot].rects)
  for(const [label,a] of Object.entries(r)){
    const b=before.views[spot].r[label]
    assert.equal(a.n,b.n)
    scene[label]={before:b.large,after:a.large,diffPct:+((a.large/b.large-1)*100).toFixed(1),rmsBefore:+b.rms.toFixed(2),rmsAfter:+a.rms.toFixed(2)}
    assert(a.rms<b.rms&&a.large<b.large)
  }
}
console.table(scene)
await writeFile('motion-012.json',JSON.stringify({size:[1280,720],frames:33,pixelComparisonsPerLocation:31,threshold:35,horizontalPixelIncrement:.125,verticalPixelIncrement:1/19,scene},null,2)+'\n',{flag:'wx'})

