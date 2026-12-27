import assert from 'node:assert/strict'
import {test} from 'node:test'
import {AnimationMixer, LoopOnce, Vector3} from 'three'
import {bakeMotion} from '../src/export'
import {World} from '../src/world'
import {displayEntry, entries} from '../src/catalog'
import life from '../src/life'
import {contactsOf} from '../src/life/motion'

/** Measure the actual 60 Hz tracks in the hierarchy used by the gallery.
 * Keep one world per take, including when seeking backwards. */
function playback(n:number) {
  const m=life[n-1],world=new World(m)
  const mixer=new AnimationMixer(world.scene)
  const clip=bakeMotion(m)
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  function seek(t:number){
    action.reset().play()
    mixer.setTime(t*clip.duration)
    world.scene.updateMatrixWorld(true)
  }
  function pos(name:string,t:number,relativeTo?:string){
    seek(t)
    const root=world.prop!.root
    const value=root.getObjectByName(name)!.getWorldPosition(new Vector3())
    return relativeTo?root.getObjectByName(relativeTo)!.worldToLocal(value):value
  }
  function close(){
    mixer.stopAllAction()
    mixer.uncacheRoot(world.scene)
    world.dispose()
  }
  return {m,world,seek,pos,close}
}

test('baked lead and partner grips follow their prop sockets between keys and at handoffs',()=>{
  const palm=new Vector3(),target=new Vector3()
  for(let n=1;n<=life.length;n++){
    const {m,world,seek,close}=playback(n)
    try{
      for(const [side,name,point,start=0,end=1] of contactsOf(m)){
        const rig=side.startsWith('partner')?world.partner!:world.rig
        const hand=rig.bones[side.endsWith('L')?'gripL':'gripR']
        const item=world.prop!.root.getObjectByName(name)!
        for(const u of [0,1,.33,.71,.5,.127,.91]){
          const t=start+(end-start)*u
          seek(t)
          const gap=palm.setFromMatrixPosition(hand.matrixWorld)
            .distanceTo(target.fromArray(point).applyMatrix4(item.matrixWorld))
          assert.ok(gap<.001,m.id+' '+name+' at '+t+' misses by '+gap*1000+' mm')
        }
      }
    }finally{close()}
  }
})

test('the five replacement actions produce distinct physical outcomes after baking',()=>{
  const chair=playback(25)
  try{
    assert.ok(chair.pos('LooseLeg',0,'Chair').length()>.24)
    assert.ok(chair.pos('LooseLeg',1,'Chair').length()<.001)
    assert.ok(chair.pos('GlueBottle',.26).distanceTo(chair.pos('GlueBead',.26))<.04)
  }finally{chair.close()}
  const paper=playback(26)
  try{
    const before=paper.pos('Bubble',0),middle=paper.pos('Bubble',.4),end=paper.pos('Bubble',1)
    assert.ok(middle.x-before.x>.2&&end.x-middle.x>.14&&end.z>middle.z)
    assert.ok(paper.pos('Smoother',.865).x-paper.pos('Smoother',.62).x>.36)
  }finally{paper.close()}
  const drain=playback(27)
  try{
    for(const [rise,press] of [[0,.154],[.274,.488],[.601,.807]]){
      assert.ok(drain.pos('Handle',rise).y-drain.pos('Handle',press).y>.1)
      assert.ok(drain.pos('Bellows',press).distanceTo(drain.pos('Handle',press))<.001)
    }
  }finally{drain.close()}
  const parcel=playback(59)
  try{
    const first=parcel.pos('Pen',.364,'Form'),last=parcel.pos('Pen',.63,'Form')
    assert.ok(last.x-first.x>.21)
    assert.ok(Math.abs(first.z-.02)<.001&&Math.abs(last.z-.02)<.001)
    for(let i=0;i<7;i++){
      const mark='Stroke'+i
      assert.ok(parcel.pos(mark,.33,'Form').z<-.01)
      assert.ok(Math.abs(parcel.pos(mark,.65,'Form').z)<.001)
    }
  }finally{parcel.close()}
  const rope=playback(60)
  try{
    for(const side of ['West','East'])
      assert.ok(rope.pos(side,0).y-rope.pos(side,.681).y>.3)
    assert.ok(rope.pos('Towel',.681).y-rope.pos('Towel',0).y>.63)
  }finally{rope.close()}
})

test('six alternating catches use ballistic arcs in the saved juggling cycle',()=>{
  const {m,pos,close}=playback(48)
  try{
    const flight=56/60
    for(let i=0;i<6;i++){
      const sample=(s:number)=>pos(['Cherry','Lemon','Mint'][i%3],(i/6+s*flight/m.duration)%1)
      const start=sample(0),end=sample(1),peak=sample(.5)
      const predicted=start.clone().lerp(end,.5)
      predicted.y+=9.81*flight*flight/8
      assert.ok(peak.distanceTo(predicted)<.001,'throw '+(i+1))
      assert.ok(start.x*end.x<0)
    }
  }finally{close()}
})

test('cat paws meet the lure, the dog keeps its catch, and the two cups touch',()=>{
  const wand=playback(53)
  try{
    const paw=wand.world.prop!.root.getObjectByName('PetFrontL')!
    const lure=wand.world.prop!.root.getObjectByName('CatLure')!
    for(const t of [.302,.687]){
      wand.seek(t)
      const point=paw.localToWorld(new Vector3(0,-.179,.023))
      assert.ok(point.distanceTo(lure.localToWorld(new Vector3(0,-.35,0)))<.001)
    }
  }finally{wand.close()}
  const disc=playback(54)
  try{
    const catchPoint=new Vector3(0,-.077,.272)
    assert.ok(disc.pos('FlyingDisc',.448,'PetHead').distanceTo(catchPoint)>.35)
    for(let i=0;i<=60;i++){
      const t=.571+(1-.571)*i/60
      assert.ok(disc.pos('FlyingDisc',t,'PetHead').distanceTo(catchPoint)<.001)
    }
  }finally{disc.close()}
  const toast=playback(58)
  try{
    const distance=(t:number)=>toast.pos('Apricot',t).distanceTo(toast.pos('Seafoam',t))
    assert.ok(distance(.15)>.3)
    assert.ok(Math.abs(distance(.3)-.164)<.001)
    assert.ok(distance(.45)>.3)
  }finally{toast.close()}
})

test('switching shared actors keeps identical motion, prop and partner tracks',()=>{
  const shared=entries.filter(m=>m.theme==='life'&&m.shared)
  assert.ok(shared.length>=5)
  for(const entry of shared){
    const original=bakeMotion(displayEntry(entry,true))
    const mannequin=bakeMotion(displayEntry(entry))
    assert.equal(mannequin.userData.mannequin,true)
    assert.ok(!original.userData.mannequin)
    assert.equal(original.tracks.length,mannequin.tracks.length)
    original.tracks.forEach((a,i)=>{
      const b=mannequin.tracks[i]
      assert.equal(a.name,b.name,entry.code)
      assert.deepEqual(a.times,b.times,entry.code+' '+a.name)
      assert.deepEqual(a.values,b.values,entry.code+' '+a.name)
    })
  }
})
