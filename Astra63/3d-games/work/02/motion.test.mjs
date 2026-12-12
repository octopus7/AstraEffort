import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,MeshBasicMaterial,Vector3,PerspectiveCamera,Raycaster} from 'three'
import {marine,creature,poseCreature} from './src/actors.js'
import {Run,specs} from './src/combat.js'
import {poseMarine,frameCamera,beginDash} from './src/camera.js'
import {boostTime,boostSpeed,clamp} from './src/combat.js'
const dt=1/60,down=new Vector3(0,-1,0)
test('dash path stops at the actual boundary and excludes ordinary walking in a partial frame',()=>{
  let trials=0
  for(const dt of [1/144,1/60,1/30,.065,.067])
    for(const [x,z] of [[0,3],[-7.32,-5.96],[7.59,5.59],[7.6,-6],[-7.6,5.6]])
      for(const [dx,dz] of [[1,0],[-1,0],[0,-1],[0,1],[1,-1],[-1,1]]){
        const camera=new PerspectiveCamera(55,16/9,.1,220)
        const run=new Run(0,(type,p)=>{if(type==='dash')beginDash(camera,p)})
        Object.assign(run.player,{x,z})
        for(let f=0;run.time<.24;f++){
          run.tick(dt,{dash:!f,x:dx,z:dz})
          frameCamera(camera,run,dt)
          const d=camera.userData.dash,len=Math.min(run.time,boostTime)*boostSpeed/Math.hypot(dx,dz)
          assert(Math.abs(d.x+d.dx-clamp(x+dx*len,-7.6,7.6))<1e-8)
          assert(Math.abs(d.z+d.dz-clamp(z+dz*len,-6,5.6))<1e-8)
          assert(camera.position.x<=9.85)
        }
        trials++
      }
  assert.equal(trials,150)
})
test('camera and trail hold exactly on pause and ease back to the undashed composition',()=>{
  for(const aspect of [390/844,480/320,16/9])for(const dx of [-1,1]){
    const make=()=>new PerspectiveCamera(aspect<1?70:55,aspect,.1,220)
    const c=make(),base=make(),r=new Run(0,(type,p)=>{if(type==='dash')beginDash(c,p)})
    r.enemies=[r.enemies[0]]
    r.enemies[0].z=0
    for(let i=0;i<110;i++){
      r.tick(dt,{x:i?0:dx,z:0,dash:!i})
      frameCamera(base,r,dt);frameCamera(c,r,dt)
      if(i===6||i===15){
        const hold=c.matrixWorld.clone(),d={...c.userData.dash}
        assert(!base.matrixWorld.equals(hold))
        for(let j=0;j<20;j++)frameCamera(c,r,0)
        assert(hold.equals(c.matrixWorld))
        assert.deepEqual(c.userData.dash,d)
      }
      if(i>60){
        assert.equal(c.userData.dash,null)
        assert(c.matrixWorld.equals(base.matrixWorld))
      }
    }
  }
})
test('a short dash into the green lane records its truncated end and cannot overshoot',()=>{
  const c=new PerspectiveCamera(55,16/9,.1,220)
  const r=new Run(4,(type,p)=>{if(type==='dash')beginDash(c,p)})
  r.sweep={x:.1,half:1.8,z:-5,speed:0}
  r.tick(.065,{x:0,z:0,dash:true})
  frameCamera(c,r,.065)
  assert(c.userData.dash.duration<boostTime)
  assert.equal(c.userData.dash.dx,r.player.x)
  assert(Math.abs(r.player.x-1.54)<1e-8)
  r.tick(.065,{x:-1,z:0})
  frameCamera(c,r,.065)
  assert(c.userData.dash.dx>r.player.x)
})
test('the ground camera reveals the centre of the strike, holds during pause and settles after it',()=>{
  for(const [w,h] of [[1280,720],[568,320],[390,844],[320,568]]){
    const c=new PerspectiveCamera(w<h?70:55,w/h,.1,220),r=new Run(3)
    const point=new Vector3(0,0,r.player.z)
    const screen=()=>h*(1-point.clone().project(c).y)*.5
    frameCamera(c,r,dt)
    const old=screen(),origin=c.position.clone()
    r.strikes=[{x:0,z:r.player.z,radius:2.6,t:1}]
    for(let n=0;n<30;n++)frameCamera(c,r,dt)
    const during=screen(),paused=c.position.clone()
    assert(during<old&&during<h*.87)
    frameCamera(c,r,0)
    assert(c.position.equals(paused))
    r.strikes=[]
    for(let n=0;n<156;n++)frameCamera(c,r,dt)
    assert(c.position.distanceTo(origin)<.001)
    console.log(w+'x'+h,'centre y',old.toFixed(1),'->',during.toFixed(1))
  }
})
test('portrait strike framing holds on pause and clears when the phone rotates',()=>{
  for(const index of [1,2,3,4])for(const [w,h,padTop] of [[320,568,.65],[390,844,.75],[768,1024,.7]]){
    const c=new PerspectiveCamera(70,w/h,.1,220),r=new Run(index)
    c.userData.padTop=padTop
    if(index===3)r.wave=1
    const p=r.player
    const centre=()=>new Vector3(p.x,0,p.z).project(c).y
    frameCamera(c,r,dt)
    const open=centre()
    r.strikes.push({x:p.x,z:p.z,radius:2.6,t:1})
    for(let i=0;i<40;i++)frameCamera(c,r,dt)
    assert(centre()>open+.15)
    const a=c.matrixWorld.clone()
    frameCamera(c,r,0);assert(c.matrixWorld.equals(a))
    assert(c.userData.retreat>.99)
    c.aspect=h/w;c.userData.padTop=0
    frameCamera(c,r,0)
    assert.equal(c.userData.retreat,0)
    assert(c.matrixWorld.elements.every(Number.isFinite))
  }
})
test('the portrait strike camera eases back even after a pulse cancels the lock',()=>{
  const c=new PerspectiveCamera(70,390/844,.1,220),r=new Run(1)
  c.userData.padTop=.75
  frameCamera(c,r,dt)
  const initial=c.position.clone()
  r.strikes.push({x:0,z:3,radius:2.32,t:1})
  for(let i=0;i<12;i++)frameCamera(c,r,dt)
  r.strikes=[]
  let q=c.userData.retreat
  for(let i=0;i<180;i++){frameCamera(c,r,dt);assert(c.userData.retreat<q);q=c.userData.retreat}
  assert(c.position.distanceTo(initial)<.001)
})
function prepare(){
  const scene=new Scene()
  scene.userData.palette=[new MeshBasicMaterial(),new MeshBasicMaterial()]
  const avatar=marine(scene),run=new Run(0)
  const aim=new Vector3(0,1,-13)
  poseMarine(avatar,run,aim,dt)
  return {avatar,run,aim}
}
test('portrait melee framing clears the helmet and returns to the distant composition',()=>{
  const {avatar,run,aim}=prepare(),ray=new Raycaster()
  const e=run.enemies[0],p=run.player
  run.enemies=[e]
  let samples=0,minGap=Infinity
  for(const [w,h] of [[320,568],[390,844],[360,800],[768,1024]]){
    const camera=new PerspectiveCamera(70,w/h,.1,220)
    for(const step of [.017,.033,.065])for(const x of [-.94,0,.68,1.86,2.27]){
      e.x=x;e.z=p.z-12
      frameCamera(camera,run,step)
      const home=camera.position.clone()
      e.z=p.z-2.84;aim.set(e.x,e.y,e.z)
      for(let f=0;f<Math.ceil(.65/step);f++)frameCamera(camera,run,step)
      p.fire=.084
      poseMarine(avatar,run,aim,step)
      const head=avatar.head.getWorldPosition(new Vector3()).project(camera)
      const target=aim.clone().project(camera)
      assert(Math.abs(target.x)<.98&&Math.abs(target.y)<.96)
      const gap=Math.hypot((head.x-target.x)*w/2,(head.y-target.y)*h/2)
      minGap=Math.min(minGap,gap)
      ray.set(camera.position,aim.clone().sub(camera.position).normalize())
      ray.far=camera.position.distanceTo(aim)
      assert.equal(ray.intersectObject(avatar.head).length,0)
      const still=camera.matrixWorld.clone()
      frameCamera(camera,run,0)
      assert(camera.matrixWorld.equals(still))
      e.z=p.z-12
      for(let f=0;f<Math.ceil(3.6/step);f++)frameCamera(camera,run,step)
      assert(camera.position.distanceTo(home)<.001)
      samples++
    }
  }
  console.log('portrait shoulder',samples,'minimum gap to head centre',minGap.toFixed(1),'px')
  assert(minGap>30)
})
test('a moving boot lifts and both soles return to ground on release',()=>{
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1],[1,-1]]){
    const {avatar,run,aim}=prepare()
    const [L,R]=avatar.legs.map(l=>l.boot)
    let upL=0,upR=0,drift=0
    for(let j=0;j<124;j++){
      run.tick(dt,j<48?{x,z}:{x:0,z:0})
      poseMarine(avatar,run,aim,dt)
      assert(Math.abs(Math.min(L.position.y,R.position.y)-.173)<.001)
      upL=Math.max(upL,L.position.y)
      upR=Math.max(upR,R.position.y)
      drift=Math.max(drift,Math.abs(L.position.x+.278))
    }
    assert(upL>.3&&upR>.3)
    assert(Math.abs(L.position.y-.173)<.001&&Math.abs(R.position.y-.173)<.001)
    assert(Math.abs(L.position.z+.147)<.001&&Math.abs(R.position.z-.147)<.001)
    if(x)assert(drift>.1)
  }
})
test('elbows and knees stay connected during a left-right aim sweep and reload',()=>{
  const {avatar,run,aim}=prepare()
  let scale=1,maxError=0
  function check(segment,end,length){
    const tip=segment.localToWorld(down.clone().multiplyScalar(length))
    const err=tip.distanceTo(end.getWorldPosition(new Vector3()))
    maxError=Math.max(maxError,err)
    scale=Math.max(scale,segment.scale.y)
  }
  for(let f=0;f<240;f++){
    const t=f/60
    run.tick(dt,{x:Math.sin(t*6),z:.6*Math.cos(t*7),dash:f===98,shoot:f<10,reload:f===16})
    aim.set(run.player.x+8*Math.sin(3*t),2+2*Math.cos(2*t),run.player.z-5)
    poseMarine(avatar,run,aim,dt)
    for(const [i,a] of avatar.arms.entries()){
      check(a.upper,a.fore,.408)
      check(a.fore,avatar.grips[i],.515)
    }
    for(const l of avatar.legs){
      check(l.thigh,l.shin,.493)
      check(l.shin,l.boot,.489)
    }
    avatar.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
  }
  console.log('Max joint error',maxError,'max extension',scale)
  assert(maxError<.00001)
  assert(scale<1.001)
})
test('ground creatures alternate legs, keep feet planted and reset on reuse',()=>{
  const scene=new Scene()
  scene.userData.palette=[new MeshBasicMaterial(),new MeshBasicMaterial()]
  const p={x:0,z:10}
  for(const kind of ['s','r','b','q','x']){
    const actor=creature(scene,kind)
    const e={...specs[kind],kind,id:1,boss:'qx'.includes(kind),age:1,x:0,z:-29,warn:0,hit:0,stun:0,recovery:0}
    const lifted=new Set()
    for(let f=0;f<120;f++){
      e.z+=dt*e.speed
      const prev=actor.limbs.map(l=>l.phase===1?l.planted.clone():null)
      poseCreature(actor,e,p,dt,f*dt)
      const moving=actor.limbs.filter(l=>l.phase<1)
      assert(moving.length<=actor.limbs.length/2)
      for(const [i,l] of actor.limbs.entries()){
        if(l.planted.y>0)lifted.add(i)
        if(f&&prev[i]&&l.phase===1)assert(l.planted.distanceTo(prev[i])<1e-6,kind+' sliding')
        assert(l.lower.localToWorld(down.clone()).distanceTo(l.planted)<1e-6)
        assert(l.upper.localToWorld(down.clone()).distanceTo(l.lower.getWorldPosition(new Vector3()))<1e-6)
      }
    }
    assert.equal(lifted.size,actor.limbs.length)
    e.id++;e.x=8;e.z=-33
    poseCreature(actor,e,p,dt,2)
    for(const l of actor.limbs)assert(l.phase===1&&l.planted.y===0&&l.planted.z<-27)
  }
})
test('an announced strike can be evaded and the attacker recoils gradually',()=>{
  for(const dodge of [false,true]){
    const run=new Run(0),e=run.enemies[0]
    run.enemies=[e]
    run.feed=[]
    while(run.time<5&&e.warn<=0)run.tick(dt,{x:0,z:0})
    assert(e.warn>0)
    const start=e.z
    while(run.time<6&&e.recovery<=0)run.tick(dt,{x:dodge?1:0,z:0,dash:dodge&&e.warn<.27})
    assert(e.recovery>0)
    assert.equal(run.player.hp,dodge?100:86)
    assert(Math.abs(e.z-start)<.001)
    for(let f=0;f<20;f++){
      const z=e.z
      run.tick(dt,{x:0,z:0})
      assert(z>=e.z&&z-e.z<.18)
    }
    assert(Math.abs(start-e.z-1.68)<.001)
  }
})
