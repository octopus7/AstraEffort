/** Project the actual deformed vertices of both performers, including the
 * relief of helmets, packs, shins and the moving front of the CPR vest. */
import {Matrix4,Mesh,PerspectiveCamera,SkinnedMesh,Vector3,type BufferGeometry} from 'three'
import {entries} from '../src/catalog'
import {World} from '../src/world'
import {joints} from '../src/types'
import {setupView,fov} from '../src/framing'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const unique=new WeakMap<BufferGeometry,number[]>()
function indices(g:BufferGeometry){
  if(unique.has(g))return unique.get(g)!
  const position=g.getAttribute('position'),bone=g.getAttribute('skinIndex'),weight=g.getAttribute('skinWeight')
  const found=new Set<string>(), ids:number[]=[]
  for(let i=0;i<position.count;i++){
    const value=[position.getX(i),position.getY(i),position.getZ(i),bone?.getX(i),bone?.getY(i),weight?.getX(i)].join('/')
    if(!found.has(value)){ids.push(i);found.add(value)}
  }
  unique.set(g,ids)
  return ids
}

const samples=30
const results=[]
for(const m of entries.filter(m=>m.theme==='modern'&&(m.partner||m.prop))){
  const w=new World(m)
  const cameras=[.58,.86,1.09,1.25,1.9].flatMap(aspect=>
    (['default','front','side','back'] as const).map(angle=>{
      const camera=new PerspectiveCamera(fov,aspect,.045,60)
      setupView(camera,m,aspect,angle)
      camera.updateMatrixWorld(true)
      return {aspect,angle,projection:new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)}
    }))
  const meshes:Mesh[]=[w.rig.group.children.find(n=>n instanceof SkinnedMesh)!]
  if(w.partner)meshes.push(w.partner.skin)
  if(w.prop)meshes.push(...w.prop.meshes)
  if(w.radio)meshes.push(w.radio)
  const n=Math.ceil(m.duration*samples)
  let min=Infinity,worst='',projection=0,view='',count=0
  const pt=new Vector3(),ndc=new Vector3()
  for(let i=0;i<=n;i++){
    const t=i/n
    w.pose(t,false)
    w.scene.updateMatrixWorld(true)
    for(const mesh of meshes){
      const skin=mesh.geometry.getAttribute('skinIndex')
      for(const k of indices(mesh.geometry)){
        mesh.getVertexPosition(k,pt).applyMatrix4(mesh.matrixWorld)
        count++
        if(pt.y<min){
          min=pt.y
          worst=[mesh.name,skin?joints[skin.getX(k)]:'prop',t.toFixed(3)].join('/')
        }
        for(const c of cameras){
          ndc.copy(pt).applyMatrix4(c.projection)
          const v=Math.max(Math.abs(ndc.x),Math.abs(ndc.y))
          if(v>projection){projection=v;view=[mesh.name,c.aspect,c.angle,t.toFixed(3)].join('/')}
        }
      }
    }
  }
  w.dispose()
  const row={code:m.code,points:count,minMM:+(min*1e3).toFixed(4),worst,ndc:+projection.toFixed(5),view}
  results.push(row)
  console.log(m.code,row.minMM,worst,row.ndc,view)
}
mkdirSync('.qa/modern',{recursive:true})
writeFileSync('.qa/modern/pair-geometry.json',JSON.stringify(results,null,2))
assert.equal(entries.filter(m=>m.theme==='modern'&&m.partner).length,34)
assert.equal(results.length,50)
for(const x of results){
  assert.ok(x.ndc<.975,x.code+' outside framing margin')
  assert.ok(x.minMM>=-2,x.code+' below ground '+x.worst)
}
console.log({clips:results.length,vertices:results.reduce((n,x)=>n+x.points,0),views:20})
