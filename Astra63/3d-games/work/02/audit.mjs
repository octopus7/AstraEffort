import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {pub} from './browser.mjs'
import assert from 'node:assert/strict'
const rows=readdirSync(pub).map(name=>{
  const b=readFileSync(pub+'/'+name)
  return {name,bytes:b.length,gzip:gzipSync(b,{level:9}).length,sha256:createHash('sha256').update(b).digest('hex')}
})
for(const f of ['index.html','style.css','logo.svg','badge.svg','menu.js','game.js','text.woff2','display.woff2','splash.avif','licenses.txt',...Array.from({length:5},(_,i)=>'map'+i+'.webp')]){
  assert(rows.some(row=>row.name===f&&row.bytes>0),f)
}
const sum=key=>rows.reduce((sum,row)=>sum+row[key],0)
const result={bytes:sum('bytes'),largest:rows.sort((a,b)=>b.bytes-a.bytes)[0].name,largestBytes:rows[0].bytes,gzipLevel9Bytes:sum('gzip'),files:rows}
mkdirSync('evidence',{recursive:true})
writeFileSync(process.argv[2]||'evidence/files.json',JSON.stringify(result,null,2)+'\n')
console.log(result.bytes,result.largest,result.largestBytes,result.gzipLevel9Bytes)
