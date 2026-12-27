import assert from 'node:assert/strict'
import {test} from 'node:test'
import {AnimationMixer,LoopOnce,Mesh,SkinnedMesh,Vector3,type Object3D} from 'three'
import motions,{groups,icons} from '../src/apocalypse'
import {survivorFootprint} from '../src/apocalypse/footprint'
import {gunSpec,survivorGun} from '../src/apocalypse/guns'
import {englishOverrides,japaneseTitles,terms} from '../src/apocalypse/lang'
import {sampleScene} from '../src/apocalypse/scene'
import {displayEntry,entries,filterEntries} from '../src/catalog'
import {bakeMotion} from '../src/export'
import {motionName,term} from '../src/lang'
import {joints,type V} from '../src/types'
import {World} from '../src/world'

const items=entries.filter(m=>m.theme==='apocalypse')
const sides=['L','R'] as const
const point=(node:Object3D,p:V=[0,0,0])=>new Vector3(...p).applyMatrix4(node.matrixWorld)
const code=(i:number)=>'A'+String(i+1).padStart(3,'0')
const scene=(n:number)=>new World(items[n-1])

test('A001–A064 retain order, source models, localized labels and one copy of each shared take',()=>{
  assert.deepEqual(items.map(m=>m.code),motions.map((_,i)=>code(i)))
  assert.deepEqual(Object.keys(groups),['shotgun','revolver','hunting','salvage','workshop','water','camp','roaming'])
  assert.equal(motions.length,64)
  assert.equal(items.filter(m=>m.loop).length,18)
  for(const [group,school] of Object.entries(groups)){
    assert.ok(group in icons&&school.color&&school.sky&&school.label&&school.aliases)
    assert.equal(school.items.length,8)
    assert.ok(school.items.every(m=>m.group===group))
    assert.ok(school.items.every(m=>survivorGun(m.weapon)===(school.family==='outlandGuns')))
  }
  const query={theme:'apocalypse',mode:'all',sort:'code',includeShared:true,query:''} as const
  for(const [group,count] of [['outlandGuns',24],['survival',40]] as const){
    assert.equal(filterEntries({...query,group},[]).list.length,count)
  }
  for(const [i,m] of items.entries()){
    assert.equal(m.sample,motions[i].sample)
    assert.equal(m.modelKey,'ast63')
    assert.ok(m.id.startsWith('apocalypse-'+m.group+'-'))
    assert.ok(m.preview!==undefined&&m.preview>0&&m.preview<1,m.id)
    assert.ok(m.prop||m.part,m.id)
    const id=m.code as keyof typeof englishOverrides
    assert.equal(m.en,englishOverrides[id])
    assert.ok(japaneseTitles[id])
    for(const lang of ['en','ja'] as const){
      const title=motionName(m,lang)
      assert.equal(title,lang==='en'?englishOverrides[id]:japaneseTitles[id])
      const hits=filterEntries({...query,group:'all',query:title},[],lang).list
      assert.ok(hits.some(hit=>hit.id===m.id),m.code+' '+title)
      for(const key of [...m.markers.map(mark=>mark.label),...m.tags??[]]){
        assert.ok(Object.hasOwn(terms,key),m.code+' '+key)
        assert.equal(term(lang,key,m.id),terms[key as keyof typeof terms][lang==='en'?0:1])
      }
    }
  }
  for(const [i,id] of [[35,'saw'],[36,'nail'],[37,'coupling']] as const){
    const m=items[i-1]
    assert.equal(m.id,'apocalypse-workshop-'+id)
    assert.ok(m.shared?.themes.includes('life'))
    const gray=displayEntry(m),original=displayEntry(m,true)
    assert.ok(gray.mannequin&&!original.mannequin)
    assert.equal(gray.prop,original.prop)
    assert.equal(gray.sample,original.sample)
  }
})

test('tile, inspector and mannequin share buffers but have independent poses and floor contacts',()=>{
  for(const m of items){
    const a=new World(m),b=new World(displayEntry(m))
    try{
      a.pose(m.preview!,false)
      const skin=a.rig.group.getObjectByName('Survivor')
      assert.ok(skin instanceof SkinnedMesh)
      assert.equal(skin.skeleton.bones.length,joints.length)
      assert.ok(b.rig.group.getObjectByName(m.shared?'Mannequin':'Survivor') instanceof SkinnedMesh)
      const pivots=(world:World)=>[...world.prop?.meshes??[],...m.part?[world.rig.group.getObjectByName(m.part.name)!]:[]]
      const first=pivots(a),second=pivots(b)
      const pose=first.map(node=>node.matrixWorld.clone())
      b.pose(.133,false)
      for(const [i,node] of first.entries()){
        assert.notEqual(node,second[i])
        assert.ok(node instanceof Mesh&&second[i] instanceof Mesh)
        assert.equal(node.geometry,(second[i] as Mesh).geometry)
        assert.ok(node.matrixWorld.equals(pose[i]))
      }
      if(!a.prop||!m.prop)continue
      const {spots}=survivorFootprint(m.prop.id,a.prop.root)
      assert.ok(spots.length<=8,m.id)
      if(['A008','A021','A023','A025','A035','A041','A049'].includes(m.code))assert.ok(spots.length,m.id)
      for(const spot of spots){
        assert.ok(spot.radius>0&&Number.isFinite(spot.strength)&&spot.strength>=0,m.id)
        if(spot.strength>0)assert.ok(Math.abs(spot.offset.clone().applyMatrix4(spot.node.matrixWorld).y)<.071,m.id)
      }
    }finally{a.dispose();b.dispose()}
  }
})

test('solved hands, ankles and props follow their targets through live playback, baking and loop seams',()=>{
  for(const m of items){
    const live=new World(m),saved=new World(m)
    const mixer=new AnimationMixer(saved.scene)
    try{
      const clip=bakeMotion(m)
      const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
      action.clampWhenFinished=true
      const names=clip.tracks.map(track=>track.name)
      if(m.part?.rotation)assert.ok(names.includes(m.part.name+'.quaternion'))
      if(m.part)assert.ok(names.includes(m.part.name+'.position'))
      const nodes=(world:World)=>[...joints.map(key=>world.rig.bones[key]),
        ...world.prop?.pivots.map(p=>p.node)??[],...m.part?[world.rig.group.getObjectByName(m.part.name)!]:[]]
      const source=nodes(live),replay=nodes(saved)
      live.pose(0,false)
      const start=source.map(node=>node.matrixWorld.clone())
      const count=Math.ceil(m.duration*60)
      for(let i=0;i<=count;i++){
        // Compare the midpoint of each interval, where interpolation error peaks.
        const t=i===count?1:(i+.5)/count
        live.pose(t,false)
        action.reset().play()
        mixer.setTime(t*clip.duration)
        saved.scene.updateMatrixWorld(true)
        const moment=sampleScene(m,t)!
        for(const side of sides){
          const foot=live.rig.bones[`foot${side}`]
          const ankle=moment.actor.p[`ankle${side}`]!
          assert.ok(point(foot).distanceTo(new Vector3(...ankle))<1e-5,m.id)
          for(const z of [-.072,.156])assert.ok(point(foot,[0,-.08,z]).y>-.0005,m.id)
          const hand=moment.actor.targets[side]
          if(hand)assert.ok(point(live.rig.bones[`grip${side}`]).distanceTo(new Vector3(...hand))<1e-5,m.id)
        }
        for(const [k,node] of source.entries()){
          const other=replay[k]
          assert.ok(point(node).distanceTo(point(other))<.004,m.code+' '+node.name+' @ '+t)
          assert.ok(node.quaternion.angleTo(other.quaternion)<.06,m.code+' '+node.name+' rotation')
          if(m.loop&&i===count)assert.ok(node.matrixWorld.elements.every((x,j)=>Math.abs(x-start[k].elements[j])<1e-6),
            m.code+' '+node.name+' seam')
        }
      }
    }finally{mixer.stopAllAction();live.dispose();saved.dispose()}
  }
})

// Measure physical sockets on the rendered pieces, independently of the
// target vectors exposed by the samplers. This catches misplaced pivots.
test('the supporting glove stays on tools and mechanisms, including the extending rescue radio',()=>{
  const contacts:[number,'L'|'R',string,V,number,number][]=[
    ...Array.from({length:8},(_,i):[number,'L','pumpSlide',V,number,number]=>[i+1,'L','pumpSlide',[0,.031,.298],0,1]),
    [18,'L','huntingBolt',[-.082,.038,-.034],.322,.705],
    [20,'L','LensCover',[.018,-.094,.008],.464,.641],
    [25,'R','PryBar',[0,.22,-.267],0,1],
    [35,'R','RipSaw',[0,.079,-.028],0,1],
    [36,'R','ClawHammer',[0,-.245,0],0,1],
    [37,'R','Spanner',[-.334,0,0],0,1],
    [41,'R','PumpLever',[-.121,0,-.469],0,1],
    [42,'R','Windlass',[-.453,.161,0],0,1],
    [49,'L','LowerBoard',[.096,0,-.425],0,1],
    [49,'R','UpperBoard',[-.096,0,-.425],0,1],
    [50,'L','FeatherStick',[0,.531,0],0,1],
    [50,'R','CampKnife',[0,0,0],0,1],
    [52,'R','ZipClip',[0,.067,0],.33,.606],
    [53,'R','ValveWheel',[-.046,.058,0],.158,.768],
    [59,'L','AerialTip',[0,0,0],.132,.316],
  ]
  for(const [n,side,node,offset,from,to] of contacts){
    const world=scene(n)
    try{
      const target=world.scene.getObjectByName(node)!
      const palm=world.rig.bones[`grip${side}`]
      for(let i=0;i<=100;i++){
        const t=from+(to-from)*i/100
        world.pose(t,false)
        assert.ok(point(target,offset).distanceTo(point(palm))<1e-5,node+' @ '+t)
      }
    }finally{world.dispose()}
  }
  const radio=scene(59)
  try{
    const extension=(t:number)=>{
      radio.pose(t,false)
      const node=radio.scene.getObjectByName('RescueRadio')!
      return node.worldToLocal(point(radio.scene.getObjectByName('AerialTip')!)).y
    }
    assert.ok(Math.abs(extension(.304)-extension(.132)-.168)<1e-6)
  }finally{radio.dispose()}
})

test('the lens aligns at each aimed shot and the cylinder turns with each report',()=>{
  for(const n of [1,13,17,20,22]){
    const world=scene(n)
    try{
      const {weapon,cues}=world.motion
      assert.ok(survivorGun(weapon))
      world.pose(n===20?.917:cues![0].at,false)
      const {head,gripR}=world.rig.bones
      const eye=gripR.worldToLocal(point(head,[-.046,.031,.149]))
      assert.ok(Math.hypot(eye.x,eye.y-gunSpec[weapon].sight)<1e-5&&eye.z<0)
      const gun=gripR.getObjectByName(weapon)
      assert.ok(gun instanceof Mesh)
      assert.ok(Math.abs(gun.geometry.boundingBox!.max.z-gunSpec[weapon].length)<1e-5)
    }finally{world.dispose()}
  }
  const fan=scene(11)
  try{
    const cylinder=fan.scene.getObjectByName('revolverDrum')!
    for(const {at} of fan.motion.cues!){
      fan.pose(at,false)
      const before=cylinder.quaternion.clone()
      fan.pose(at+.084/fan.motion.duration,false)
      assert.ok(Math.abs(before.angleTo(cylinder.quaternion)-Math.PI/3)<1e-6)
    }
  }finally{fan.dispose()}
})

test('a planted foot follows the rocking plank and the butt hits the board seam before its two halves separate',()=>{
  const beam=scene(21),strike=scene(23)
  try{
    const board=beam.scene.getObjectByName('RockingBeam')!
    for(let i=0;i<=200;i++){
      beam.pose(i/200,false)
      const feet=sides.map(s=>[-.072,.156].map(z=>
        board.worldToLocal(point(beam.rig.bones[`foot${s}`],[0,-.08,z])).y))
      assert.ok(Math.min(...feet.flat())>-.0001)
      assert.ok(feet.some(pair=>pair.every(y=>Math.abs(y)<.0001)))
    }
    const impact=strike.motion.markers.find(beat=>beat.label==='널판 치기')!.at
    strike.pose(impact,false)
    const gun=strike.rig.bones.gripR.getObjectByName('longrifle') as Mesh
    const vertex=gun.geometry.getAttribute('position')
    const left=strike.scene.getObjectByName('PlankLeft')!
    const right=strike.scene.getObjectByName('PlankRight')!
    const seam=point(left,[.38,0,-.0175])
    assert.ok(seam.distanceTo(point(right,[-.38,0,-.0175]))<1e-5)
    let lead=-Infinity
    for(let i=0;i<vertex.count;i++){
      if(vertex.getZ(i)>-.265)continue
      const pos=new Vector3().fromBufferAttribute(vertex,i).applyMatrix4(gun.matrixWorld)
      if(Math.abs(pos.x-seam.x)<.03&&Math.abs(pos.y-seam.y)<.095)lead=Math.max(lead,pos.z)
    }
    assert.ok(Math.abs(lead-seam.z)<.001)
    strike.pose(impact+.09,false)
    assert.ok(point(left,[.38,0,0]).distanceTo(point(right,[-.38,0,0]))>.27)
  }finally{beam.dispose();strike.dispose()}
})

test('the actual gun meshes clear the floor and the survivor passes below the broken lintel',()=>{
  const v=new Vector3()
  for(const m of items.filter(m=>survivorGun(m.weapon))){
    const world=new World(m)
    try{
      const gun=world.rig.bones.gripR.getObjectByName(m.weapon)!
      const meshes:Mesh[]=[]
      gun.traverse(n=>{if(n instanceof Mesh)meshes.push(n)})
      const skin=world.rig.group.getObjectByName('Survivor') as SkinnedMesh
      const points=skin.geometry.getAttribute('position')
      const gate=world.scene.getObjectByName('RuinedGantry')
      let clearance=Infinity,headroom=Infinity
      for(let i=0;i<=120;i++){
        world.pose(i/120,false)
        for(const mesh of meshes){
          const pos=mesh.geometry.getAttribute('position')
          const e=mesh.matrixWorld.elements
          for(let j=0;j<pos.count;j++){
            const y=e[1]*pos.getX(j)+e[5]*pos.getY(j)+e[9]*pos.getZ(j)+e[13]
            clearance=Math.min(clearance,y)
          }
        }
        if(gate)for(let k=0;k<points.count;k++){
          skin.applyBoneTransform(k,v.fromBufferAttribute(points,k))
          if(Math.abs(v.z-.072)<.055&&v.x>-.524&&v.x<.66)headroom=Math.min(headroom,1.3835-v.y)
        }
      }
      assert.ok(clearance>.005,m.code+' floor clearance '+clearance)
      if(m.code==='A008')assert.ok(headroom>.02&&headroom<.13,'lintel clearance '+headroom)
    }finally{world.dispose()}
  }
})
