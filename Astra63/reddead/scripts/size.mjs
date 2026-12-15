import { readdirSync,statSync } from 'node:fs'
import { join,relative } from 'node:path'
const root=process.argv[2]??'dist'
const sizes=[]
function scan(dir){
 for(const d of readdirSync(dir,{withFileTypes:true})){
  const path=join(dir,d.name)
  if(d.isDirectory())scan(path)
  else if(d.isFile())sizes.push({file:relative(root,path),bytes:statSync(path).size})
 }
}
scan(root)
let fail=false
for(const {file,bytes} of sizes){
 if(bytes>25*1048576){console.error('Over 25 MiB',file,bytes);fail=true}
 else if(bytes>20*1048576) console.warn('Over 20 MiB target',file,bytes)
}
if(sizes.length>20000){console.error('Over 20000 files');fail=true}
if(sizes.length>1000)console.warn('Use Wrangler. Pages dashboard upload limit is 1000 files.')
if(!sizes.some(f=>f.file==='index.html')){console.error('Missing index.html');fail=true}
console.log(JSON.stringify({count:sizes.length,total:sizes.reduce((s,f)=>s+f.bytes,0),largest:sizes.sort((a,b)=>b.bytes-a.bytes).slice(0,10)},null,2))
if(fail)process.exitCode=1
