import { build } from 'esbuild'
import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const dir='dist'
await mkdir(dir,{recursive:true})
const files=['surfaces','shops','drinks']
const inputs=await Promise.all(files.map(name=>readFile('public/assets/'+name+'.webp')))
const {outputFiles:[script]}=await build({entryPoints:['src/main.js'],format:'iife',bundle:true,write:false,target:'es2020',minify:true,legalComments:'inline'})
const css=await readFile('src/style.css','utf8')
const page=await readFile('src/index.html','utf8')
const lic=await readFile('node_modules/three/LICENSE','utf8')
const html=(assets,app)=>page.replace('/*STYLE*/',()=>css)
  .replace('/*CONFIG*/',()=>JSON.stringify(assets))
  .replace('<!--APP-->',()=>app)
const js='/* '+lic+' */\n'+script.text
const urls=files.map(x=>'./'+x+'.webp')
for(const [i,url] of urls.entries())await writeFile(join(dir,url),inputs[i])
const ver=createHash('sha256').update(js).digest('hex').slice(0,10)
await writeFile(dir+'/station.js',js)
await writeFile(dir+'/index.html',html(urls,'<script src="./station.js?v='+ver+'"></script>'))
const embed=inputs.map(x=>'data:image/webp;base64,'+x.toString('base64'))
await writeFile('Subway.html',html(embed,'<script>'+js.replaceAll('</script','<\\/script')+'</script>'))
const limit=25*1024*1024
const items=await readdir(dir,{recursive:true,withFileTypes:true})
let count=0,total=0
for(const item of items){
  if(item.isSymbolicLink())throw Error('Unexpected link in dist')
  if(!item.isFile())continue
  const path=join(item.parentPath,item.name)
  const {size}=await stat(path)
  if(size>limit)throw Error(path+' exceeds 25 MiB')
  count++;total+=size
  console.log(path,size)
}
if(count>20000)throw Error('Cloudflare Pages asset limit')
console.log(count+' files, '+total+' bytes')
