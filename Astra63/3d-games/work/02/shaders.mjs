// The WebGL renderer looks chunks up by name, hiding a number of unused
// programs from ordinary tree shaking. These are build-only specializations
// for Three r180. Leave its JS and runtime shader compiler intact.
import {ShaderChunk,REVISION} from 'three'
import {readFileSync} from 'node:fs'

const unusedPrograms=/^(mesh(lambert|phong|toon|normal|matcap)|lights_(lambert|phong|toon)|linedashed|distanceRGBA|shadow)_/
const unusedFeatures=new Set([
  // All characters are rigid parts. We use InstancedMesh, not BatchedMesh.
  'batching','skinbase','skinning','skinnormal','morphinstance','morphnormal','morphcolor','morphtarget',
  // MeshStandard uses vertex colours, light sources and untextured surfaces.
  // Keep base maps, normal transforms, all lighting, fog and depth shadows.
  'alphahash','alphamap','aomap','bumpmap','clearcoat','cube','displacementmap',
  'emissivemap','envmap','gradientmap','iridescence','lightmap','normalmap','transmission'
])
export const gameShaders={
  name:'game-shaders',
  setup(build){
    build.onLoad({filter:/[\\/]three[\\/]build[\\/]three\.module\.js$/},({path})=>{
      if(REVISION!=='180')throw Error('Review shader list for this Three version or build with --full-shaders')
      let contents=readFileSync(path,'utf8'),saved=0
      for(const [key,source] of Object.entries(ShaderChunk)){
        // Only remove guarded, unused feature chunks. In particular, keep
        // the unconditional uniform setup in metalness and roughness.
        const guarded=unusedFeatures.has(key.split('_')[0])&&source.startsWith('#ifdef ')&&source.trimEnd().endsWith('#endif')
        if(!guarded&&!unusedPrograms.test(key))continue
        const literal=JSON.stringify(source)
        if(contents.split(literal).length!==2)throw Error('Cannot isolate shader chunk '+key)
        contents=contents.replace(literal,'""')
        saved+=source.length
      }
      console.log('Skipped unused GLSL characters',saved)
      return {contents,loader:'js'}
    })
  }
}
