import {strict as assert} from 'node:assert'
import * as T from 'three'
import {makeTrain} from './src/train.js'
import {railLighting} from './src/lamps.js'
import {crewLight,zone,rollingStock} from './src/patina.js'

const train=makeTrain(),engine=train.cars[0],lamp=train.lamp
assert.equal(lamp.parent,engine)
assert.equal(lamp.material.uniforms.lit,crewLight)
assert(lamp.material.transparent&&!lamp.material.depthWrite&&!lamp.castShadow)
const {position:p,normal:n}=lamp.geometry.attributes
const samples=new Map()
for(let i=0;i<p.count;i++){
  const radius=Math.hypot(p.getY(i),p.getZ(i))
  samples.set(radius.toFixed(3),p.getX(i))
  assert(n.getX(i)>.4&&Number.isFinite(n.getZ(i)))
}
const cover=[...samples].sort(([a],[b])=>+a-b)
for(let i=1;i<cover.length;i++)assert(cover[i][1]<cover[i-1][1])
let bowl=-Infinity,rim=0,toe=0,edge=0
engine.traverse(o=>{
  if(o.material!==rollingStock)return
  const {surface:s,position:p}=o.geometry.attributes
  for(let i=0;i<p.count;i++){
    if(s.getW(i)===zone.LANTERN&&s.getZ(i)===8){
      const radius=Math.hypot(p.getY(i)-lamp.position.y,p.getZ(i))
      rim=Math.max(rim,radius)
      const index=cover.findIndex(([r])=>Number(r)>=radius-.00001)
      assert(index>=0)
      bowl=Math.max(bowl,p.getX(i)-lamp.position.x-cover[index][1])
    }
    if(s.getW(i)===zone.PILOT&&p.getY(i)<.31){
      assert(p.getY(i)>.12)
      if(Math.abs(p.getZ(i))<.1)toe=Math.max(toe,p.getX(i))
      if(Math.abs(p.getZ(i))>1.12)edge=Math.max(edge,p.getX(i))
    }
  }
})
assert(bowl<0&&rim>.305&&rim<.307)
assert(edge>3.5&&toe-edge>.5)
// Canvas gradients are unused by these geometry, intensity and direction checks.
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
const scene=new T.Scene(),camera=new T.PerspectiveCamera()
scene.fog=new T.Fog(0,10,100)
const update=railLighting(scene,[{group:new T.Group()}],train,new T.DirectionalLight(),new T.DirectionalLight(),new T.HemisphereLight(),()=>{})
const beam=engine.children.find(m=>m.isSpotLight),flare=engine.children.find(m=>m.isSprite)
assert(beam.position.x>lamp.position.x+cover[0][1])
assert.equal(beam.position.y,lamp.position.y)
assert.equal(beam.position.z,lamp.position.z)
for(const yaw of [0,1.43,-.931,Math.PI]){
  engine.rotation.y=yaw
  engine.position.set(29,0,-92)
  const look=(x,hour)=>{
    camera.position.copy(lamp.position).add(new T.Vector3(x,0,0)).applyQuaternion(engine.quaternion).add(engine.position)
    update(engine.position,camera,0,hour)
  }
  look(8,10);assert(!flare.visible);assert.equal(beam.intensity,0);assert.equal(crewLight.value,0)
  look(8,18.62);assert(flare.visible&&beam.intensity>0&&beam.intensity<615)
  look(8,22);assert(flare.visible);assert.equal(beam.intensity,615);assert.equal(crewLight.value,1)
  look(-8,22);assert(!flare.visible);assert.equal(beam.intensity,615)
}
console.log({profile:cover.length,bowlClearance:-bowl,rim,edge,toe,angles:4})
