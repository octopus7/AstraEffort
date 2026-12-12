// Probe the actual batched meshes, including front-face culling of the lenses.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
const dir='review/round-'+(process.argv[2]||'030')
mkdirSync(dir,{recursive:true})
function check(){
  const {root}=makeCar()
  root.updateMatrixWorld(true)
  const objects=root.children[0].children.filter(o=>o.isMesh)
  const covers=objects.find(o=>o.material.defines?.OPTIC!==undefined)
  const wing=objects.find(o=>o.material.clearcoat===.78)
  function shape(o){
    const {position:p,normal:n}=o.geometry.attributes
    const a=new T.Vector3(),b=a.clone(),c=a.clone()
    let minArea=Infinity,maxNormalError=0
    for(let j=0;j<n.count;j++)
      maxNormalError=Math.max(maxNormalError,Math.abs(a.fromBufferAttribute(n,j).length()-1))
    for(let j=0;j<p.count;j+=3){
      a.fromBufferAttribute(p,j)
      b.fromBufferAttribute(p,j+1).sub(a)
      c.fromBufferAttribute(p,j+2).sub(a)
      minArea=Math.min(minArea,b.cross(c).length()*.5)
    }
    return {triangles:p.count/3,minArea,maxNormalError}
  }
  const struts=[],guides=[],samples=[]
  for(const s of [-1,1]){
    function across(v){
      const point=new T.Vector3(s*1.55,1.324+v*.179,1.926+v*.059)
      const ray=new T.Raycaster(point,new T.Vector3(-s,0,0),.68,.9)
      return ray.intersectObjects(objects,false).length
    }
    struts.push({side:s,opening:across(0),rim:across(.77)})
    for(let i=0;i<3;i++){
      const depths=[]
      for(const v of [.26,.5,.74]){
        const x=.549+.163*i+.092*(v-.5),y=.805+.197*v+.01*(x-.7)-.012*x*x
        // Restrict the query to the rear fascia, excluding the exhaust's
        // shader-displaced geometry at the ray origin.
        const ray=new T.Raycaster(new T.Vector3(s*x,y,3),new T.Vector3(0,0,-1),.5,1)
        const hits=ray.intersectObjects(objects,false)
        if(s===1&&i===1&&v===.5)samples.push(...hits.slice(0,9).map(h=>[h.distance,h.object.material.type,h.object.material.color?.getHexString(),h.object===covers]))
        const core=hits.find(h=>h.object.material.isMeshBasicMaterial&&h.object.material.color.getHex()===0xffac6c)
        depths.push(hits[0]?.object===covers&&core?+(1000*(core.distance-hits[0].distance)).toFixed(2):null)
      }
      guides.push({s,i,depths})
    }
  }
  return {wing:shape(wing),covers:shape(covers),struts,guides,samples}
}
const {outputFiles}=await build({stdin:{contents:`
import * as T from 'three'
import {makeCar} from './src/vehicle.js'
window.check=${check.toString()}`,resolveDir:process.cwd()},bundle:true,minify:true,write:false})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:outputFiles[0].text})
  const result=await page.evaluate(()=>window.check())
  Object.assign(result,{utc:new Date().toISOString(),browser:browser.version()})
  console.log(JSON.stringify(result))
  for(const g of [result.wing,result.covers])assert(g.maxNormalError<1e-5&&g.minArea>1e-10)
  assert(result.struts.every(s=>s.opening===0&&s.rim>=2))
  assert(result.guides.every(g=>g.depths.every(z=>z>5&&z<30)))
  writeFileSync(dir+'/aero.json',JSON.stringify(result,null,2))
}finally{await browser.close()}
