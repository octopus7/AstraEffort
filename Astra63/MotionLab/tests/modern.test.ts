import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { AnimationMixer, LoopOnce, Mesh, Quaternion, SkinnedMesh, Vector3 } from 'three'
import { enableNodeExport } from '../scripts/node-export'
import { bakeMotion, exportGlb } from '../src/export'
import { World } from '../src/world'
import { entries, totals } from '../src/catalog'
import motions, { dressModern, equipModern, modernReach } from '../src/modern'
import { createRig } from '../src/rig'
import { Guide } from '../src/guides'
import { joints } from '../src/types'

test('modern groups have independent labels, consecutive codes and Korean markers', () => {
  assert.equal(motions.length,160)
  const list=entries.filter(e=>e.theme==='modern')
  assert.equal(totals.fantasy,256)
  assert.equal(totals.modern,motions.length)
  assert.deepEqual(list.map(e=>e.id),motions.map(m=>m.id))
  assert.deepEqual(list.map(e=>e.code),motions.map((_,i)=>'W'+String(i+1).padStart(3,'0')))
  for (const key of ['id','title','en'] as const)
    assert.equal(new Set(motions.map(m=>m[key])).size,motions.length,key)
  const weapons = { rifle:'rifle', sidearm:'pistol', tactical:'rifle', field:'none',
    handling:'rifle', mobile:'pistol', obstacle:'none', combatives:'none',
    teamwork:'none', rescue:'none', prone:'rifle', drill:'none',
    signals:'none', scout:'none', engineer:'none', casualty:'none',
    cargo:'none', stretcher:'none', vehicle:'none', hatch:'none' }
  assert.equal(Object.keys(weapons).length*8,motions.length)
  for (const [group,weapon] of Object.entries(weapons)) {
    const items = motions.filter(m=>m.group===group)
    assert.equal(items.length,8)
    for (const m of items) {
      assert.equal(m.weapon,weapon,m.id)
      assert.match(m.id,/^modern-[a-z0-9]+(-[a-z0-9]+)*$/)
      assert.match(m.title,/[가-힣]/)
      assert.match(m.en,/[a-z]/i)
      assert.ok(m.tags?.length && m.tags.some(tag=>/[가-힣]/.test(tag)),m.id)
      assert.ok(m.markers.length>=2 && m.duration>0)
      m.markers.forEach(({at,label},i)=>{
        assert.ok(at>=0 && at<=1 && (!i || at>m.markers[i-1].at),m.id)
        assert.match(label,/[가-힣]/)
      })
      for (const cue of m.cues??[])
        assert.ok(0<=cue.at && cue.at<cue.end && cue.end<=1,m.id)
    }
  }
})

test('operator and weapons share geometry but own separate bind poses and transforms', () => {
  for (const weapon of ['rifle','pistol','none'] as const) {
    const rigs = [createRig(),createRig()]
    const skins = rigs.map(r=>{
      dressModern(r)
      equipModern(r,weapon)
      const children = r.group.children.filter(n=>n instanceof SkinnedMesh)
      assert.equal(children.length,1)
      const skin = children[0]
      assert.deepEqual(skin.skeleton.bones.map(b=>b.name),joints)
      assert.equal(r.bones.gripL.children.length,0)
      assert.equal(modernReach(weapon,'L'),0)
      if (weapon==='none') {
        assert.equal(r.bones.gripR.children.length,0)
        assert.equal(modernReach(weapon,'R'),0)
      } else {
        const gun=r.bones.gripR.children[0]
        assert.ok(gun instanceof Mesh)
        gun.geometry.computeBoundingBox()
        assert.ok(Math.abs(gun.geometry.boundingBox!.max.z-modernReach(weapon,'R'))<1e-6)
      }
      return skin
    })
    assert.equal(skins[0].geometry,skins[1].geometry)
    assert.notEqual(skins[0].skeleton,skins[1].skeleton)
    skins.forEach(s=>s.skeleton.dispose())
  }
})

test('modern clips keep ankle targets, planted soles, hand sockets and seamless loops at 120 Hz', () => {
  const rig=createRig()
  const previous=joints.map(()=>new Quaternion())
  const release = new Set(['modern-rifle-check','modern-sidearm-draw','modern-sidearm-reload','modern-sidearm-pivot',
    'modern-handling-rally'])
  for (const m of motions) {
    const seek=m.sample(.413)
    const frames=Math.ceil(m.duration*120)
    rig.apply(m.sample(0))
    const start=joints.map(j=>rig.bones[j].matrixWorld.clone())
    let excursion=0
    for(let i=0;i<=frames;i++) {
      const p=m.sample(i/frames)
      rig.apply(p)
      const at=m.id+' frame '+i
      for(const side of ['L','R'] as const) {
        const goal=p[`ankle${side}`]
        assert.ok(goal,at)
        const foot=rig.bones[`foot${side}`].matrixWorld
        assert.ok(new Vector3(...goal).distanceTo(new Vector3().setFromMatrixPosition(foot))<.001,at+' ankle '+side)
        for(const z of [-.072,.156])
          assert.ok(new Vector3(0,-.08,z).applyMatrix4(foot).y>=-.002,at+' sole '+side)
      }
      if (m.weapon!=='none' && !release.has(m.id) && !m.part) {
        const l=new Vector3().setFromMatrixPosition(rig.bones.gripL.matrixWorld)
        const r=m.weapon==='rifle'?new Vector3(0,.05,.3):new Vector3(.043,-.012,.018)
        assert.ok(r.applyMatrix4(rig.bones.gripR.matrixWorld).distanceTo(l)<.001,at+' support')
      }
      joints.forEach((j,k)=>{
        const b=rig.bones[j]
        if(i) assert.ok(previous[k].angleTo(b.quaternion)<Math.PI/8,at+' flip '+j)
        previous[k].copy(b.quaternion)
        b.matrixWorld.elements.forEach((value,index)=>{
          const delta=Math.abs(value-start[k].elements[index])
          assert.ok(Number.isFinite(delta),at+' '+j)
          excursion=Math.max(excursion,delta)
          if(m.loop && i===frames) assert.ok(delta<1e-5,at+' seam '+j)
        })
      })
    }
    assert.ok(excursion>.02,m.id)
    assert.deepEqual(m.sample(.413),seek,m.id)
  }
})

test('all modern animations pass GLB validation with their complete casts and equipment',async t=>{
  enableNodeExport(t)
  const validator=createRequire(import.meta.url)('gltf-validator')
  const key=(m:typeof motions[number])=>[m.group,!!m.partner,!!m.partner?.radio,m.prop?.id].join('/')
  for (const first of motions.filter((m,i)=>motions.findIndex(c=>key(c)===key(m))===i)) {
    const {weapon}=first
    const clips=motions.filter(m=>key(m)===key(first))
    const glb=await exportGlb(clips,60)
    const {issues}=await validator.validateBytes(new Uint8Array(glb))
    assert.equal(issues.numErrors+issues.numWarnings,0,JSON.stringify(issues.messages))
    const size=new DataView(glb).getUint32(12,true)
    const data=JSON.parse(new TextDecoder().decode(new Uint8Array(glb,20,size)))
    assert.equal(data.skins.length,first.partner?2:1)
    assert.deepEqual(data.skins[0].joints.map((i:number)=>data.nodes[i].name),joints)
    if(first.partner) assert.deepEqual(data.skins[1].joints.map((i:number)=>data.nodes[i].name),joints.map(j=>'partner_'+j))
    assert.ok(data.nodes.some((n:{name:string})=>n.name==='Ranger'))
    if (weapon!=='none') {
      const grip=data.nodes.find((n:{name:string})=>n.name==='gripR')
      assert.equal(data.nodes[grip.children[0]].name,weapon)
    }
    assert.deepEqual(data.animations.map((a:{name:string})=>a.name),clips.map(m=>m.id))
    for(const [i,animation] of data.animations.entries()) {
      const m=clips[i]
      const extra=Number(!!m.part)+Number(!!m.partner?.compression)+Number(!!m.partner?.radio)
        +(m.prop?.tracks.reduce((n,t)=>n+Number(!!t.position)+Number(!!t.rotation),0)??0)
      assert.equal(animation.channels.length,(joints.length+1)*data.skins.length+extra,m.id)
      for(const track of m.prop?.tracks??[]){
        const targets=animation.channels.map((c:{target:{node:number,path:string}})=>c.target)
          .filter((c:{node:number})=>data.nodes[c.node].name===track.name)
          .map((c:{path:string})=>c.path).sort()
        assert.deepEqual(targets,[...(track.rotation?['rotation']:[]),...(track.position?['translation']:[])],m.id+' '+track.name)
      }
    }
  }
})


test('weapon trajectories follow the centre of the actual muzzle rim',()=>{
  for (const weapon of ['rifle','pistol'] as const) {
    const rig=createRig()
    equipModern(rig,weapon)
    const gun=rig.bones.gripR.children[0] as Mesh
    const vertices=gun.geometry.getAttribute('position')
    const rim=new Vector3()
    let count=0
    for(let i=0;i<vertices.count;i++){
      if(Math.abs(vertices.getZ(i)-modernReach(weapon,'R'))<1e-6) {
        rim.add(new Vector3().fromBufferAttribute(vertices,i))
        count++
      }
    }
    assert.ok(count>0)
    rim.divideScalar(count)
    const entry=motions.find(m=>m.weapon===weapon && m.cues?.some(c=>c.anchor==='tipR'))!
    const guide=new Guide('gripR',entry)
    try {
      for(const t of [0,.25,.5,.75,1]) {
        rig.apply(entry.sample(t))
        guide.update(rig,t)
        const target=rim.clone().applyMatrix4(rig.bones.gripR.matrixWorld)
        assert.ok(guide.group.children.at(-1)!.position.distanceTo(target)<1e-5,weapon)
      }
    } finally {guide.dispose()}
  }
})

test('the right lens tracks the sight at the actual shot markers',()=>{
  const rig=createRig()
  for (const m of motions) {
    if (m.weapon==='none') continue
    for (const cue of m.cues??[]) {
      if (cue.anchor!=='tipR' || cue.kind!=='spark') continue
      rig.apply(m.sample(cue.at))
      const eye=new Vector3(-.032,.025,.135)
        .applyMatrix4(rig.bones.head.matrixWorld)
        .applyMatrix4(rig.bones.gripR.matrixWorld.clone().invert())
      const height: number = m.weapon === 'rifle' ? .159 : .09
      assert.ok(eye.z<0 && Math.hypot(eye.x,eye.y-height)<.01,m.id+' at '+cue.at)
    }
  }
})
test('paired rigs seek independently and keep contacts through the complete compression and haul cycles',()=>{
  for(const m of motions.filter(m=>m.partner)) {
    const world=new World(m)
    const second=world.partner!
    const next=new World(m)
    const mixer=new AnimationMixer(next.scene)
    const action=mixer.clipAction(bakeMotion(m)).setLoop(LoopOnce,1)
    action.clampWhenFinished=true
    action.play()
    try {
      const clip=m.partner!
      world.pose(0,false)
      const start=joints.map(j=>second.bones[j].matrixWorld.clone())
      const sample=clip.sample(.62,m.sample(.62))
      for(let i=0;i<=150;i++){
        const t=i/150
        world.pose(t,false)
        mixer.setTime(t*m.duration)
        next.scene.updateMatrixWorld(true)
        const at=m.id+' '+t
        for(const [k,j] of joints.entries()) {
          const b=second.bones[j].matrixWorld
          const ref=next.partner!.bones[j].matrixWorld
          assert.ok(b.elements.every(Number.isFinite),at)
          assert.ok(new Vector3().setFromMatrixPosition(b).distanceTo(new Vector3().setFromMatrixPosition(ref))<.005,at+' '+j)
          if(m.loop&&i===150)assert.ok(b.elements.every((x,k2)=>Math.abs(x-start[k].elements[k2])<1e-5),at+' seam')
        }
        const {gripR,gripL}=world.rig.bones
        const r=new Vector3().setFromMatrixPosition(gripR.matrixWorld)
        const l=new Vector3().setFromMatrixPosition(gripL.matrixWorld)
        if(m.id==='modern-field-cpr'){
          const weight=second.skin.morphTargetInfluences![0]
          assert.ok(Math.abs(weight-next.partner!.skin.morphTargetInfluences![0])<.004,at)
          const sternum=new Vector3(0,.075,.125-.042*weight).applyMatrix4(second.bones.chest.matrixWorld)
          assert.ok(Math.abs(r.y-.047-sternum.y)<.001,at+' palm')
          assert.ok(Math.hypot(r.x-sternum.x,r.z-sternum.z)<.011,at+' centre')
          assert.ok(l.distanceTo(r)<.087 && l.y>r.y+.075,at+' stacked hands')
        }
        if(m.id==='modern-field-drag'){
          for(const [s,hand] of [[1,l],[-1,r]] as const) {
            const socket=new Vector3(s*.138,.198,-.149).applyMatrix4(second.bones.chest.matrixWorld)
            assert.ok(hand.distanceTo(socket)<.005,at+' strap')
          }
        }
      }
      assert.deepEqual(clip.sample(.62,m.sample(.62)),sample)
    } finally {
      mixer.stopAllAction()
      world.dispose()
      next.dispose()
    }
  }
})

test('articulated rifle parts stay with the supporting glove during contact',()=>{
  const contacts={rifleMagazine:[.267,.77,.037,-.073,.138],rifleHandle:[.322,.548,.079,.091,-.04],
    rifleStock:[.29,.71,.037,.055,-.181]}
  for(const m of motions.filter(m=>m.part)) {
    const world=new World(m)
    const name=m.part!.name
    assert.ok(name in contacts,name)
    const [a,b,x,y,z]=contacts[name as keyof typeof contacts]
    const part=world.rig.group.getObjectByName(m.part!.name)!
    let travel=0
    try{
      for(let i=0;i<=100;i++){
        world.pose(a+(b-a)*i/100,false)
        const socket=new Vector3(x,y,z).applyMatrix4(part.matrixWorld)
        const palm=new Vector3().setFromMatrixPosition(world.rig.bones.gripL.matrixWorld)
        assert.ok(socket.distanceTo(palm)<.001,m.id)
        travel=Math.max(travel,part.position.length())
      }
      assert.ok(travel>.065,m.id)
    }finally{world.dispose()}
  }
})
