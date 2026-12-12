import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,MeshStandardMaterial,MeshBasicMaterial} from 'three'
import {Parts} from './src/geometry.js'
import {rainforest} from './src/rainforest.js'
import {forestBed} from './src/roots.js'

const forest=new Scene()
forest.userData.palette=[new MeshStandardMaterial(),new MeshBasicMaterial()]
const paths=[]
// Exercise the exact seeded path generator without a DOM. Browser tests
// cover canvas painting, shader compilation, depth and camera integration.
const ink=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(obj,key)=>obj[key]??(()=>{})})
forestBed(ink,paths)
rainforest(forest,paths)
test('the twenty side roots and two crossing roots retain finite world positions on the ground',()=>{
  assert.equal(paths.length,22)
  for(const pts of paths){
    assert.equal(pts.length,37)
    assert(pts.every(p=>Number.isFinite(p.x+p.z+p.w)&&p.w>0))
    assert(pts[0].w>pts.at(-1).w)
  }
})
test('all raised root vertices stay beyond the furthest attack radius and have unit normals',()=>{
  let roots=0,left=0,right=0,nearest=Infinity
  for(const child of forest.children){
    const {uv,position,normal}=child.geometry.attributes
    if(!uv)continue
    assert.equal(position.count,uv.count)
    assert.equal(uv.normalized,true)
    assert.equal(normal.count,position.count)
    const isRoot=i=>uv.getX(i)===0&&uv.getY(i)>0
    for(let i=0;i<position.count;i++){
      if(!isRoot(i))continue
      const x=position.getX(i)
      nearest=Math.min(nearest,Math.abs(x))
      assert(Math.abs(x)>7.6+2.6)
      assert(Number.isFinite(position.getZ(i)+position.getY(i)))
      assert(Math.abs(1-Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i)))<.00001)
      roots++
      if(x<0)left++
      else right++
    }
    const ix=child.geometry.index.array
    for(let k=0;k<ix.length;k+=3)if(isRoot(ix[k])){
      const sign=Math.sign(position.getX(ix[k]))
      for(const i of [ix[k+1],ix[k+2]]){
        assert(isRoot(i));assert.equal(Math.sign(position.getX(i)),sign)
      }
    }
  }
  assert(left>0&&right>0)
  console.log({roots,nearest,left,right})
})
test('each leaf facet samples only its own half of the rain mask and keeps the centre vein',()=>{
  let a=0,b=0
  for(const mesh of forest.children){
    const uv=mesh.geometry.attributes.uv
    if(!uv)continue
    const ix=mesh.geometry.index.array
    for(let j=0;j<ix.length;j+=3){
      const keys=[ix[j],ix[j+1],ix[j+2]]
      if(!keys.some(id=>uv.getX(id)>0))continue
      assert(keys.every(id=>uv.getX(id)>0))
      const y=keys.map(id=>uv.array[id*2+1])
      assert(y.includes(128))
      if(Math.min(...y)<128){assert.equal(Math.max(...y),128);a++}
      else{assert(Math.max(...y)>128);b++}
    }
  }
  assert(a>1000);assert.equal(a,b)
  console.log({leftLeafFacets:a,rightLeafFacets:b})
})
test('disposing a forest before rendering needs no DOM or allocated textures',()=>{
  const mats=new Set(forest.children.map(o=>o.material).filter(m=>m.customProgramCacheKey()==='bark'))
  assert.equal(mats.size,1)
  for(const material of mats)assert.doesNotThrow(()=>material.dispose())
})
test('one batch contains glowing lines and pods with disjoint UV ranges',()=>{
  const scene=new Scene()
  scene.userData.palette=forest.userData.palette
  const p=new Parts(scene),line=()=>p.pipe('+#ff3983',[0,1,2],[1,2,3],.25)
  const spans=[]
  for(let i=0;i<60;i++){
    line()
    const a=p.glow.positions.length/3
    p.pod('+#ff5770',i,1,.2,1.27,1.98,1.22,.12,i*.57,.09)
    spans.push([a,p.glow.positions.length/3])
  }
  line();p.finish(false)
  assert.equal(scene.children.length,1)
  const {uv,position}=scene.children[0].geometry.attributes
  assert.equal(uv.count,position.count)
  for(let i=0;i<uv.count;i++)assert.equal(uv.getX(i)>0,spans.some(([a,b])=>i>=a&&i<b))
})
