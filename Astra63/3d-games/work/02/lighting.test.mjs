import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial,MeshStandardMaterial,Scene,Vector4,Vector3} from 'three'
import {coating,illuminate} from './src/lighting.js'
import {biteTime,volleyTime,meleeCue,Run} from './src/combat.js'
import {chargeTime} from './src/wisp.js'
import {shell} from './src/armor.js'
import {Parts} from './src/geometry.js'

const createSkin=()=>({cue:new Vector4(),body:new Vector4()})
const buildFoe=(warn=biteTime)=>({x:0,y:.8,z:0,size:.8,stun:0,hit:0,warn,bite:{x:0,z:0,half:1.55,length:5}})

test('the closest deadline lights the same shell selected by the HUD, even on a priority handoff',()=>{
  const run=new Run(0),s=createSkin(),p=run.player
  Object.assign(p,{x:0,z:2.5,immune:0})
  const a=buildFoe(),b=buildFoe(.5*biteTime)
  run.enemies=[a,b]
  const pose=e=>illuminate(s,e,p,meleeCue(run)?.foe,null)
  pose(a)
  assert.equal(s.cue.x,.36)
  pose(b)
  assert.equal(s.cue.x,1)
  assert.equal(s.cue.y,.5)
  b.bite=null;b.warn=0
  pose(a)
  assert.equal(s.cue.x,1)
  p.x=a.bite.half
  pose(a)
  assert.equal(s.cue.x,-.72)
  p.x=0
  pose(a)
  assert.equal(s.cue.x,1)
})

test('pool reuse resets body coordinates, hit, stun, wind-up and boss tint',()=>{
  const s=createSkin(),p={x:0,z:2},e=buildFoe()
  e.hit=.07
  illuminate(s,e,p,e,{foe:e})
  assert.equal(s.cue.w,1)
  assert.deepEqual(s.body.toArray(),[0,.8,0,1.25])
  e.stun=.48
  illuminate(s,e,p,e,{foe:buildFoe()})
  assert.equal(s.cue.w,-.48)
  Object.assign(e,{bite:null,warn:0,x:3,y:4,z:-7,size:2,hit:0,stun:0})
  illuminate(s,e,p,null,null)
  assert.deepEqual(s.body.toArray(),[3,4,-7,.5])
  assert(s.cue.toArray().every(v=>v===0))
})

test('aerial and boss warning sweeps track their respective attack clocks',()=>{
  const s=createSkin()
  for(const [kind,period] of [['h',chargeTime],['q',volleyTime],['x',volleyTime]]){
    const e={...buildFoe(period/4),bite:null,air:kind==='h',boss:kind!=='h',kind}
    illuminate(s,e,{},null,null)
    assert.equal(s.cue.x,.59)
    assert.equal(s.cue.y,.75)
    assert.equal(s.cue.z,kind==='q'?0:1)
  }
})

test('coating isolates per-actor uniforms and preserves shared emissive sections',()=>{
  const scene=new Scene(),a=new Group(),b=new Group()
  scene.userData.palette=[new MeshStandardMaterial(),new MeshBasicMaterial()]
  scene.userData.lighting={index:2,uniforms:{clock:{value:0}}}
  const sa=coating(scene,a),sb=coating(scene,b)
  const [ma,ga]=a.userData.palette,[mb,gb]=b.userData.palette
  assert.notEqual(ma,mb)
  assert.equal(ga,gb)
  assert.equal(ma.customProgramCacheKey(),mb.customProgramCacheKey())
  const shader={uniforms:{},fragmentShader:'#include <opaque_fragment>'}
  ma.onBeforeCompile(shader)
  assert.equal(shader.uniforms.clock,scene.userData.lighting.uniforms.clock)
  assert.equal(shader.uniforms.cue.value,sa.cue)
  assert.notEqual(sa.cue,sb.cue)
  assert.match(shader.fragmentShader,/sunfleck/)
})

test('curved armor retains its open boundaries, unit normals and triangle count',()=>{
  for(const open of [true,false]){
    const root=new Group(),n=12
    root.userData.palette=[new MeshStandardMaterial(),new MeshBasicMaterial()]
    const parts=new Parts(root),rows=[[0,.4,.45],[.15,.5,.49],[.18,.45,.47]]
    shell(parts,[0,0,0],rows,[0x112266,0x2255aa],.8,n,0,open?Math.PI:2*Math.PI)
    assert.equal(parts.solid.indices.length/3,n*(open?4:6))
    const normal=new Vector3()
    for(let i=0;i<parts.solid.normals.length;i+=3)
      assert(Math.abs(normal.fromArray(parts.solid.normals,i).length()-1)<1e-6)
    if(open){
      const at=i=>new Vector3().fromArray(parts.solid.positions,3*i)
      const face=at(1).sub(at(0)).cross(at(3).sub(at(0))).normalize()
      assert(face.distanceTo(normal.fromArray(parts.solid.normals))<1e-6)
    }
  }
})
