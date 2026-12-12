import {build} from 'esbuild'
import {gameShaders} from './shaders.mjs'
import {copyFileSync, mkdirSync, readFileSync, writeFileSync, statSync, readdirSync, existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const pub=resolve('../../public/games/02')
mkdirSync(pub,{recursive:true})
const tasks=['index.html','style.css','logo.svg','badge.svg']
for(const file of tasks)copyFileSync('src/'+file,pub+'/'+file)
for(let i=0;i<5;i++)copyFileSync('art/map'+i+'.webp',pub+'/map'+i+'.webp')
const target=pub+'/splash.avif'
if(!existsSync(target)||statSync(target).mtimeMs<Math.max(statSync('art/splash.png').mtimeMs,statSync('build.mjs').mtimeMs))
  execFileSync('magick',['art/splash.png','-strip','-quality','52','-define','heic:speed=4',target])
let terms='XENO SIEGE  //  Third-party notices\n\n'
for(const [family,weight,short] of [['barlow-condensed',700,'display'],['rajdhani',600,'text']]){
  const root='node_modules/@fontsource/'+family
  copyFileSync(root+'/files/'+family+'-latin-'+weight+'-normal.woff2',pub+'/'+short+'.woff2')
  terms+=family+'\n'+readFileSync(root+'/LICENSE','utf8')+'\n'
}
terms+='Three.js\n'+readFileSync('node_modules/three/LICENSE','utf8')
writeFileSync(pub+'/licenses.txt',terms)
for(const file of ['menu','game']){
  const plugins=file==='game'&&!process.argv.includes('--full-shaders')?[gameShaders]:[]
  await build({entryPoints:['src/'+file+'.js'],outfile:pub+'/'+file+'.js',target:'es2020',format:'iife',bundle:true,legalComments:'none',minify:true,charset:'utf8',plugins})
}
const sizes=readdirSync(pub).map(name=>[name,statSync(pub+'/'+name).size])
console.table(Object.fromEntries(sizes))
console.log('Total bytes', sizes.reduce((s,f)=>s+f[1],0))
