import { build, transform } from 'esbuild'
import { copyFile, mkdir, readFile, writeFile, readdir, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import process from 'node:process'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const out = '../../public/games/05'
await mkdir(out, { recursive: true })
// GLSL chunks in the pinned Three build are string literals. Keep all line
// boundaries, directives and operators intact while compacting indentation.
const compactGLSL={name:'compact-glsl',setup(api){
  // The two stock finish blocks have no directives or embedded expressions.
  api.onLoad({filter:/src[\\/]patina\.js$/},async({path})=>{
    const source=await readFile(path,'utf8')
    return {contents:source.replace(/(const (?:patina|reflection)=)`([^`]+)`/g,(_,name,code)=>
      name+JSON.stringify(code.replace(/\/\/[^\n]*/g,'').replace(/\s+/g,' ').replace(/\s*([(),;{}])\s*/g,'$1')))}
  })
  api.onLoad({filter:/three\.module\.js$/},async({path})=>{
    const source=await readFile(path,'utf8')
    const contents=source.replace(/^(var \w+ = )(".*");$/gm,(line,decl,str)=>{
      if(!str.includes('\\n')||!/(?:vec[234]|float |#include |gl_|#if)/.test(str))return line
      const glsl=JSON.parse(str).split('\n').map(row=>{
        row=row.trim()
        return row.startsWith('#')?row:row.replace(/ *([(),;{}]) */g,'$1')
      }).join('\n')
      return decl+JSON.stringify(glsl)+';'
    })
    return {contents}
  })
}}
await build({entryPoints:['src/game.js'], bundle:true, minify:true, target:'es2020', format:'iife', outfile:join(out,'freight.js'),legalComments:'none',plugins:[compactGLSL]})
const css=await transform(await readFile('src/style.css','utf8'),{loader:'css',minify:true,target:'es2020'})
await writeFile(join(out,'style.css'),css.code)
await writeFile(join(out,'index.html'),(await readFile('src/index.html','utf8')).replace(/>\s*\r?\n\s*</g,'><').trim())
const licenses=[await readFile('node_modules/three/LICENSE','utf8')]
for(const [type,w] of [['barlow-condensed',600],['besley',800]]) {
  const root='node_modules/@fontsource/'+type+'/'
  await copyFile(root+'files/'+type+'-latin-'+w+'-normal.woff2',join(out,type+'.woff2'))
  licenses.push(type+'\n'+await readFile(root+'LICENSE','utf8'))
}
await writeFile(join(out,'LICENSES.txt'),licenses.join('\n\n'))
const files=await Promise.all((await readdir(out)).map(async name=>({name,size:(await stat(join(out,name))).size})))
console.table(files)
console.log('Total',files.reduce((n,f)=>n+f.size,0),'bytes')
