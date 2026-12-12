// Compare the same projected sign ink in original screenshots at speed.
// Focus on bright pixels in the 28th round so fogged distant arrows and
// ordinary rock pixels do not dominate the measurement.
import {pixels} from './png-reader.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='review/round-'+(process.argv[2]||'029')+'/',prior='review/round-028/'
const meta=path=>JSON.parse(readFileSync(path+'validation.json','utf8'))
const a=meta(prior),b=meta(dir),results=[]
for(const i of [40,95,245,248,251,253,254,255,257,258,259,260,261,262,263,264,270,332]){
  const file='race-'+i+'.png'
  assert.deepEqual(a['frame'+i],b['frame'+i])
  const before=pixels(prior+file),after=pixels(dir+file)
  let base=0,kept=0
  // Exclude the flags, sky, car and HUD. At Split 02 only examine the
  // right board, since the header and its flags have different outlines.
  for(let y=272;y<402;y++)for(let x=i===332?851:0;x<1280;x++){
    const k=(y*1280+x)*3
    if(before[k+1]<207||before[k]<132||before[k+2]>99||before[k+1]<=before[k]+9)continue
    base++
    if(after[k+1]>145&&after[k+1]>after[k]+5&&after[k+2]<126&&after[k]>95)kept++
  }
  if(!base)continue
  results.push({frame:i,kph:b['frame'+i][2],base,kept,ratio:kept/base})
}
const expected=results.reduce((s,x)=>s+x.base,0),matched=results.reduce((s,x)=>s+x.kept,0)
const data={utc:new Date().toISOString(),expected,matched,ratio:matched/expected,results}
console.table(results);console.log({expected,matched,ratio:data.ratio})
writeFileSync(dir+'sign-colour.json',JSON.stringify(data,null,2))
assert(results.length>=14&&results.every(x=>x.ratio>.94)&&data.ratio>.98)
