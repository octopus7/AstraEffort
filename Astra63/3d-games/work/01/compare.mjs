import {writeFileSync} from 'node:fs'
import {pixels} from './png-reader.mjs'
const first='review/round-'+(process.argv[2]||'004'),second='review/round-'+(process.argv[3]||'005')
const result={}
for(const name of ['slide','burst','home',...[40,180,248,332,390,484,539,610,639].map(v=>'race-'+v)]){
  const a=pixels(first+'/'+name+'.png'),b=pixels(second+'/'+name+'.png')
  let total=0,high=0,same=0
  for(let j=0;j<a.length;j+=3){
    const r=Math.abs(a[j]-b[j]),g=Math.abs(a[j+1]-b[j+1]),blue=Math.abs(a[j+2]-b[j+2])
    total+=r+g+blue
    if(!r&&!g&&!blue)same++
    if(Math.max(r,g,blue)>16)high++
  }
  result[name]={unchangedPercent:+(same*300/a.length).toFixed(4),meanAbsoluteError:+(total/a.length).toFixed(4),pixelsOver16:high}
}
console.log(result)
writeFileSync(second+'/visual-comparison.json',JSON.stringify({first,second,result},null,2))
