import { test } from 'node:test'
import assert from 'node:assert/strict'
import { track, mix, wave, rad } from '../src/pose'

test('sparse channels hold their nearest end and never mutate the authored keys',()=>{
  const sample=track([[.1,{move:[0,0,0]}],[.5,{chest:[20,-5,3]}],[.9,{move:[2,1,3]}]])
  const first=sample(0)
  first.move![0]=99
  assert.deepEqual(sample(0),{move:[0,0,0],chest:[20,-5,3]})
  assert.deepEqual(sample(.5),{move:[1,.5,1.5],chest:[20,-5,3]})
  assert.deepEqual(sample(1).move,[2,1,3])
})
test('uneven Hermite segments do not overshoot locked ankle targets or wrap turns',()=>{
  const sample=track([[0,{root:[0,0,0],ankleR:[.2,.08,0]}],
    [.21,{ankleR:[.2,.08,0]}],[.22,{ankleR:[.2,.28,0]}],[1,{root:[0,720,0],ankleR:[.2,.08,0]}]])
  for(let i=0;i<=1000;i++){
    const t=i/1000
    const height=sample(t).ankleR![1]
    assert.ok(height>=.08-1e-8&&height<=.28+1e-8)
    if(t<=.21) assert.equal(height,.08)
  }
  assert.equal(sample(.5).root![1],360)
})
test('linear track, absolute target blends and cyclic helper functions',()=>{
  assert.equal(track([[0,{root:[0,0,0]}],[1,{root:[20,0,0]}]],0)(.25).root![0],5)
  assert.deepEqual(mix({},{root:[0,12,0],ankleL:[2,1,2]},.25),{root:[0,3,0],ankleL:[2,1,2]})
  assert.equal(wave(.25),1)
  assert.equal(rad(180),Math.PI)
})
