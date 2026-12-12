import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {deckGL} from './src/coachshade.js'

// Strip GLSL comments and indentation only. Preserve line breaks for shader
// diagnostics. The terrain modules use multiline templates only for GLSL.
const compact=s=>s.replace(/\/\/[^\n]*/g,'').replace(/^[ \t]+/gm,'')
const lighting={
  name:'local-glsl',
  setup(api){
    api.onLoad({filter:/[\\/]src[\\/]coachshade\.js$/},()=>{
      const source=compact(deckGL)
      return {contents:'export const deckGL='+JSON.stringify(source)}
    })
    api.onLoad({filter:/[\\/]src[\\/](shaders|props|tracks|chips|solar|gravel|ore|boost|dust|rays|ranges|contact|reflections|ghost|glints|wayfinding|diffuser|roadside)\.js$/},({path})=>{
      const text=readFileSync(path,'utf8')
      return {contents:text.replace(/`\r?\n[^`]*`/g,compact)}
    })
  }
}
export function bundle(options){
  return build({entryPoints:['src/main.js'],bundle:true,legalComments:'none',
    format:'iife',target:['es2020'],minify:true,plugins:[lighting],...options})
}
