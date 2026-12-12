import {build} from 'esbuild'
import {mkdir,readFile,writeFile,stat} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'

const root=dirname(fileURLToPath(import.meta.url))
process.chdir(root)
const dest=resolve(root,'../../public/games/06')
await mkdir(dest,{recursive:true})
const read=name=>readFile(name,'utf8')
// Embedded Latin subsets also work on a direct file:// launch, where Chrome
// restricts requests to sibling WOFF2 files.
const css=await build({entryPoints:['src/style.css'],minify:true,bundle:true,loader:{'.woff2':'dataurl'},write:false})
const licenses=await Promise.all(['three','@fontsource/cinzel','@fontsource-variable/dm-sans'].map(pkg=>read('node_modules/'+pkg+'/LICENSE')))
// Distribution only contains the entry, self-hosted Latin fonts and the game.
// Retain the full MIT / OFL notices with the code for offline redistribution.
const game=await build({entryPoints:['src/main.js'],target:'es2020',minify:true,bundle:true,format:'iife',legalComments:'none',write:false})
await writeFile(dest+'/clock.js','/*!\n'+licenses.join('\n\n')+'\n*/\n'+game.outputFiles[0].text)
const entry=(await read('src/index.html')).replace('/* STYLE */',()=>css.outputFiles[0].text)
await writeFile(dest+'/index.html',entry)
let total=0,compressed=0
for(const file of ['index.html','clock.js']) {
  const size=(await stat(dest+'/'+file)).size
  total+=size
  compressed+=Math.min(size,gzipSync(await readFile(dest+'/'+file),{level:9}).length)
  console.log(file,size)
}
console.log('Total',total,'bytes. Estimate with gzip',compressed)
