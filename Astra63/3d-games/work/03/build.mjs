import {build} from 'esbuild'
import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const out='../../public/games/03/'
await mkdir(out,{recursive:true})
const families=['lilita-one','nunito']
for(let i=0;i<2;i++){
  const name=families[i]
  await copyFile('node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+(i?800:400)+'-normal.woff2',out+name+'.woff2')
}
await writeFile(out+'fonts.txt',(await Promise.all(families.map(name=>readFile('node_modules/@fontsource/'+name+'/LICENSE','utf8')))).join('\n\n'))
await build({entryPoints:{game:'src/main.js'},bundle:true,format:'iife',minify:true,target:'es2020',outdir:out,external:['*.woff2'],legalComments:'none'})
await copyFile('src/index.html',out+'index.html')
