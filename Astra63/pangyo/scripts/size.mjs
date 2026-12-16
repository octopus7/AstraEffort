import fs from 'node:fs'
import path from 'node:path'
fs.copyFileSync('node_modules/three/LICENSE','dist/THREE-LICENSE.txt')
const list=fs.readdirSync('dist',{recursive:true}).map(n=>path.join('dist',n)).filter(f=>fs.statSync(f).isFile())
let bytes=0
for(const f of list){
 const n=fs.statSync(f).size
 if(n>20*1048576)throw Error('File too large '+f)
 if(/main-.*\.js$/.test(f))bytes+=n
}
if(!bytes)throw Error('No tour bundle found')
if(bytes>12*1048576)throw Error('Tour module exceeds 12 MiB')
console.log('Tour module',bytes,'bytes. Total bytes',list.reduce((n,f)=>n+fs.statSync(f).size,0))
