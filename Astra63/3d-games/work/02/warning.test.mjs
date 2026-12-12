import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,MeshStandardMaterial} from 'three'
import {floorLight} from './src/surface.js'

function ground(index){
  const scene=new Scene()
  const base=scene.userData.floor=new MeshStandardMaterial()
  scene.userData.pulse={value:0}
  scene.userData.glow=.95
  const update=floorLight(scene,index)
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <opaque_fragment>'}
  base.onBeforeCompile(shader)
  return {update,base,shader,scene}
}
for(const index of [2,3])test('mission '+(index+1)+' tracks the live strike and fades only during gameplay',()=>{
  const {update,base,shader,scene}=ground(index)
  const zone=scene.userData.lighting.uniforms.zone
  assert.equal(zone,shader.uniforms.zone)
  const at=(time,...strikes)=>update({time,strikes})
  at(.01)
  assert.equal(zone.value.w,0)
  const a=Object.freeze({x:7.6,z:-6,radius:2.6,t:1.47})
  const b=Object.freeze({x:-7.6,z:5.6,radius:2.6,t:.43})
  at(.1,a,b)
  assert.deepEqual(zone.value.toArray(),[7.6,-6,2.6,1])
  at(.2,b)
  assert.deepEqual(zone.value.toArray(),[-7.6,5.6,2.6,1])
  at(.25)
  assert(Math.abs(zone.value.w-.7)<1e-8)
  const paused=zone.value.clone()
  at(.25);at(.25)
  assert(zone.value.equals(paused))
  at(.31);at(.37)
  assert.equal(zone.value.w,0)
  at(.42,a)
  assert.deepEqual(zone.value.toArray(),[7.6,-6,2.6,1])
  const fresh=ground(index)
  assert.equal(fresh.shader.uniforms.zone.value.w,0)
  base.dispose();fresh.base.dispose()
})
test('the other three floors do not apply the local strike dimmer',()=>{
  for(const i of [0,1,4]){
    const {base,shader}=ground(i)
    assert.equal(shader.uniforms.zone,undefined)
    assert(!shader.fragmentShader.includes('if(zone.w>0.'))
    base.dispose()
  }
})
