import { build } from 'esbuild'
import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises'
const out='preview/'
await mkdir(out,{recursive:true})
// esbuild leaves the embedded shader sources verbatim. Compact only plain GLSL literals.
const compactShader={name:'compact-world',setup(api){
  // Strip extra spaces around GLSL punctuation. Keep line boundaries and preprocessor syntax.
  api.onLoad({filter:/three\.module\.js$/},async({path})=>{
    const source=await readFile(path,'utf8')
    return {contents:source.replace(/^(?:var|const) \S+ = ".*";$/gm,line=>
      !line.includes('\\n')?line:line.replace(/\\n(?:\\t)+/g,'\\n')
        .replace(/([\w.)\]]) ([+*/<>=!?:&|%-]+) (?=[\w.(])/g,'$1$2')
        .replace(/[,;({] | [);{}]| = /g,s=>s.trim()))}
  })
  api.onLoad({filter:/(?:world\.glsl|renderer|blossom|tracks|carp|hanabi)\.js$/},async({path})=>{
    const source=await readFile(path,'utf8')
    return {contents:source.replace(/\x60([^\x60]*)\x60/g,(str,glsl)=>{
      if(glsl.includes('#')||!glsl.includes('void main(')&&!glsl.includes('vec3 lightAt'))return str
      const code=glsl.replace(/\/\/[^\n]*/g,'').replace(/\s+/g,' ').replace(/ *([,;(){}*=<>]) */g,'$1')
      return glsl.includes('${')?'`'+code+'`':JSON.stringify(code)
    })}
  })
}}
await build({ entryPoints:['main.js'], plugins:[compactShader], bundle:true, minify:true, target:'es2020', format:'iife', outfile:out+'walk.js', legalComments:'none' })
await Promise.all(['index.html','lights.webp'].map(f=>copyFile(f,out+f)))
await writeFile(out+'LICENSE.txt', 'Neon Walk uses three.js\n\n'+await readFile('node_modules/three/LICENSE','utf8'))
// Leave the playable files intact if a candidate cannot start on touch devices.
if(!process.argv.includes('--preview')){
  const {openGame}=await import('./browser.mjs')
  const {page,errors,close}=await openGame(true,{preview:true})
  try{
    await page.locator('#start').tap()
    await page.waitForFunction(()=>walkTest.playing&&walkTest.audio.ctx?.state==='running'&&walkTest.frame>=12,null,{timeout:10000})
    if(errors.length)throw new Error(errors.join('\n'))
  }finally{await close()}
  const dest='../../public/games/04/'
  await mkdir(dest,{recursive:true})
  for(const name of ['LICENSE.txt','lights.webp','walk.js','index.html'])await copyFile(out+name,dest+name)
}

