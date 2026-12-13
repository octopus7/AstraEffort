import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Scene, Vector3 } from 'three'
import { Walker, dt, trials, trialInput, trialOffset, forward, wrap, thigh, shin, ankleHeight, sole } from '../src/motion.js'
import { createAthlete } from '../src/athlete.js'
import { FootReport } from '../src/inspect.js'
import { terrain } from '../src/terrain.js'
import { cameraClearance } from '../src/world.js'

// Omit the two canvas-painted accessories in Node. Exercise the real weights,
// hierarchy and geometry, including every vertex on each bottom sole ring.
const actor=createAthlete(new Scene(),new Group(),new Group())
const {body,bones}=actor
const {position,skinIndex}=body.geometry.attributes
const bottoms=bones.filter(b=>b.name.startsWith('Foot.')).map(b=>{
  const ids=[]
  for(let i=0;i<position.count;i++){
    if(skinIndex.getX(i)===bones.indexOf(b) && position.getY(i)<-thigh-shin-ankleHeight+1e-5)ids.push(i)
  }
  assert.equal(ids.length,sole.length*2)
  return ids
})
assert.equal(bottoms.length,2)

function checkPose(w) {
  actor.update(w)
  const p=new Vector3()
  for(const [i,f] of w.feet.entries()){
    assert.ok(Math.abs(f.hip.distanceTo(f.knee)-thigh)<1e-5)
    assert.ok(Math.abs(f.knee.distanceTo(f.ankle)-shin)<1e-5)
    if(!f.air)assert.ok(Math.abs(wrap(w.yaw-f.a))<.85,'planted knee twists too far')
    let min=Infinity
    for(const vertex of bottoms[i]){
      body.applyBoneTransform(vertex,p.fromBufferAttribute(position,vertex))
      min=Math.min(min,p.y-terrain(p.x,p.z))
    }
    assert.ok(min>=-1e-5,'skinned sole below terrain at '+w.time)
    if(!f.air)assert.ok(min<1e-5,'no ground contact on supporting leg at '+w.time)
  }
}

for(const speed of [1.4,3.6])for(const alternate of [false,true]){
  for(const [id,trial] of trials.entries()){
    test(trial.name+' / '+speed+' m/s / '+(alternate?'alternate':'first')+' support',()=>{
      const w=new Walker(),report=new FootReport()
      const offset=trialOffset(speed,alternate),start=trial.curve[1][0]+offset
      let stance=null,flight=0,minSpeed=Infinity,secondPeak=0
      while(w.time<trial.end+offset){
        if(w.time>=start && stance===null){
          assert.equal(w.feet.filter(f=>!f.air).length,1)
          stance=w.feet.find(f=>!f.air).side
          const initialSide=speed>2?-1:1
          assert.equal(stance,alternate?-initialSide:initialSide)
        }
        w.step(trialInput(id,w.time,offset,speed))
        report.sample(w)
        checkPose(w)
        assert.ok(w.feet[0].ankle.distanceTo(w.feet[1].ankle)>.11,'ankles overlap')
        if(w.feet.every(f=>f.air))flight++
        if(w.time>start && w.time<start+.57)minSpeed=Math.min(w.speed,minSpeed)
        if(w.time>start+.57)secondPeak=Math.max(w.speed,secondPeak)
      }
      assert.ok(report.samples>100)
      assert.ok(report.slip<1e-6 && report.sink<1e-6)
      assert.equal(flight>0,speed>2)
      if(id===0)assert.ok(Math.abs(w.yaw-Math.PI/2)<1e-6 && w.p.x>2)
      if(id===1)assert.ok(Math.abs(w.yaw+stance*Math.PI)<1e-6,'turn towards free foot')
      if(id===2)assert.ok(minSpeed>0 && minSpeed<speed*.25 && secondPeak>speed*.99)
      assert.equal(w.speed,0)
      assert.equal(w.state,'Idle')
      assert.ok(w.feet.every(f=>!f.air))
    })
  }
}

test('walk to sprint transition, brake to two-foot rest and resume',()=>{
  const w=new Walker()
  const step=(s,n)=>{for(let i=0;i<n;i++)w.step(forward(0).multiplyScalar(s))}
  step(1.4,1)
  assert.ok(w.speed>0 && w.speed<.04)
  step(1.4,119)
  assert.equal(w.state,'Walk')
  step(3.6,120)
  assert.equal(w.state,'Run')
  step(6,120)
  assert.equal(w.state,'Sprint')
  step(0,1)
  assert.equal(w.state,'Brake')
  assert.ok(w.speed>5)
  step(0,240)
  assert.equal(w.state,'Idle')
  const steps=w.steps
  step(0,120)
  assert.equal(w.steps,steps)
  step(1.4,24)
  assert.ok(w.steps>steps)
})

test('drive apron and high curb at walking, running and sprint speeds',()=>{
  for(const speed of [1.4,3.6,6])for(const side of [-1,1]){
    const w=new Walker(),report=new FootReport()
    const input=forward(Math.PI*side/2).multiplyScalar(speed)
    for(let i=0;i<1200 && Math.abs(w.p.x)<8;i++){
      w.step(input)
      report.sample(w)
      checkPose(w)
    }
    assert.ok(w.p.x*side>=8)
    assert.ok(report.slip<1e-6 && report.sink<1e-6)
  }
})

test('same input at different frame rates integrates identical fixed ticks',()=>{
  function trace(fps) {
    const w=new Walker()
    for(let frame=0;frame<fps*4;frame++){
      for(let sub=0;sub<1/(fps*dt);sub++)w.step(trialInput(1,w.time))
    }
    return [w.steps,w.yaw,...w.p,...w.pelvis,...w.feet.flatMap(f=>f.ankle.toArray())]
  }
  assert.deepEqual(trace(30),trace(120))
  assert.deepEqual(trace(60),trace(120))
})

test('solid obstacles block the root even at a sprint',()=>{
  for(const obstacle of [{x:.61,z:0,r:.4},{minX:-1,maxX:1,minZ:-2,maxZ:.4}]){
    const w=new Walker([obstacle])
    for(let tick=0;tick<360;tick++)w.step(forward(0).multiplyScalar(6))
    assert.ok(Math.abs(w.p.z-.71)<1e-6)
    assert.equal(w.speed,0)
    assert.equal(w.state,'Idle')
  }
})

test('camera retracts at obstacles and recovers without overshooting',()=>{
  const w=new Walker()
  const follow=cameraClearance([{minX:-1,maxX:1,minZ:7.7,maxZ:9.7,height:2}])
  const eye=new Vector3(),focus=new Vector3()
  function aim(d){
    eye.set(w.p.x,1.35,w.p.z+d)
    focus.set(w.p.x,1.06,w.p.z)
    follow(eye,focus,w,1/60)
    return eye.z
  }
  assert.ok(aim(4)<7.7)
  let z=aim(-4)
  assert.ok(z>w.p.z-4)
  for(let i=0;i<120;i++){
    const next=aim(-4)
    assert.ok(next<=z && next>=w.p.z-4)
    z=next
  }
  assert.equal(z,w.p.z-4)
})
