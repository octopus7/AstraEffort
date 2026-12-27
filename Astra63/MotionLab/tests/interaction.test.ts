import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Quaternion,Vector3} from 'three'
import {entries,filterEntries,modernFilters,quickFilters,type Query} from '../src/catalog'
import {createRig,type Rig} from '../src/rig'
import {joints,type Joint} from '../src/types'
import {World} from '../src/world'
import {Guide} from '../src/guides'
import {exportGlb} from '../src/export'

const modern=entries.filter(m=>m.theme==='modern')
const pairs=modern.filter(m=>m.partner)
const pose=(rig:Rig,bone:Joint,x=0,y=0,z=0)=>new Vector3(x,y,z).applyMatrix4(rig.bones[bone].matrixWorld)

test('paired scenes use one code each and are discoverable by role, group and search',()=>{
  const query:Query={theme:'modern',mode:'all',group:'all',sort:'code',query:''}
  const find=(patch:Partial<Query>)=>filterEntries({...query,...patch},[]).list.map(m=>m.code)
  const codes=['W031','W032',...Array.from({length:16},(_,i)=>'W0'+(65+i)),
    ...Array.from({length:16},(_,i)=>'W'+(129+i))]
  assert.deepEqual(pairs.map(m=>m.code),codes)
  assert.deepEqual(find({group:'duo'}),codes)
  for(const text of ['2인','두 명','duo','상호작용']) assert.deepEqual(find({query:text}),codes,text)
  assert.deepEqual(find({query:'2인 흉부'}),['W032'])
  assert.deepEqual(find({group:'duo',query:'인계'}),['W068'])
  assert.deepEqual(find({group:'rescue'}),codes.slice(10,18))
  assert.deepEqual(find({group:'cargo'}),codes.slice(18,26))
  assert.deepEqual(find({group:'stretcher'}),codes.slice(26))
  assert.deepEqual(quickFilters.flatMap(k=>modernFilters[k].groups).sort(),[...new Set(modern.map(m=>m.group))].sort())
  for(const key of quickFilters.filter(k=>k!=='duo'))
    assert.equal(find({group:key}).length,modernFilters[key].groups.length*8,key)
})

test('secondary poses are continuous at 120 Hz and independent of playback order',()=>{
  const rig=createRig()
  for(const m of pairs){
    const frames=Math.ceil(m.duration*120)
    const prev=joints.map(()=>new Quaternion())
    const random=m.partner!.sample(.289,m.sample(.289))
    for(let i=0;i<=frames;i++){
      const t=i/frames
      const q=m.partner!.sample(t,m.sample(t))
      rig.apply(q)
      const at=m.code+' '+i
      for(const side of ['L','R'] as const){
        const goal=q[`ankle${side}`]
        if(goal) assert.ok(pose(rig,`foot${side}`).distanceTo(new Vector3(...goal))<.001,at+' ankle '+side)
      }
      for(const [k,name] of joints.entries()){
        const bone=rig.bones[name]
        if(i)assert.ok(prev[k].angleTo(bone.quaternion)<Math.PI/8,at+' flip '+name)
        prev[k].copy(bone.quaternion)
      }
    }
    assert.deepEqual(m.partner!.sample(.289,m.sample(.289)),random,m.code)
  }
})

test('team interactions maintain the intended hand, strap, boot and radio contacts',()=>{
  const lead=createRig(),other=createRig()
  for(const m of pairs){
    const id=Number(m.code.slice(1))
    if(id<65||id>80)continue
    for(let i=0;i<=250;i++){
      const t=i/250,p=m.sample(t)
      lead.apply(p)
      other.apply(m.partner!.sample(t,p))
      const a=pose(lead,'gripL'),b=pose(lead,'gripR')
      const c=pose(other,'gripL'),d=pose(other,'gripR')
      const at=m.code+' '+t
      function gap(x:Vector3,y:Vector3,expected=0,tolerance=.001){
        const distance=x.distanceTo(y)
        assert.ok(Math.abs(distance-expected)<tolerance,at+' distance '+distance+' expected '+expected)
      }
      switch(id){
        case 65:
          if(t>=.335&&t<=.734)gap(b,d,Math.hypot(.066,.042))
          break
        case 66:
          if(t>=.41&&t<=.455)gap(a,d,.068)
          break
        case 67:
          if(t>=.209&&t<=.245)gap(c,pose(lead,'chest',.066,.084,-.273))
          if(t>=.345&&t<=.558)gap(c,pose(lead,'chest',.066,-.036,-.273))
          if(t>=.338&&t<=.43)gap(d,pose(lead,'chest',-.066,.084,-.273))
          if(t>=.722&&t<=.749)gap(d,pose(lead,'chest',-.048,.167,-.251))
          break
        case 68:{
          const [x,y,z]=m.partner!.radio!(t)
          if(t<=.536)gap(b,new Vector3(x-.059,y+.014,z))
          if(t>=.357)gap(c,new Vector3(x+.059,y-.014,z))
          break
        }
        case 69:
          if(t>=.385&&t<=.675)gap(a,pose(other,'chest',-.032,.108,.174))
          break
        case 70:{
          const back=pose(lead,'chest',0,.04,-.15).distanceTo(pose(other,'chest',0,.04,-.1))
          assert.ok(back>.18&&back<.85,at)
          break
        }
        case 71:
          gap(a,d,.072)
          gap(b,c,.072)
          break
        case 72:
          if(t>=.358&&t<=.72)gap(a.lerp(b,.5),pose(other,'footR',0,-.13,.035))
          break
        case 73:
          gap(a,pose(other,'chest',.037,-.106,-.133))
          gap(d,pose(lead,'chest',-.233,.295,.055))
          break
        case 74:
          if(t>=.238&&t<=.8)gap(a,c.add(new Vector3(.028,.052,-.04)))
          break
        case 75:
          for(const [side,s] of [['L',1],['R',-1]] as const) {
            gap(side==='L'?a:b,pose(other,`thigh${side}`,0,-.2024,0).add(new Vector3(.005*s,-.137,-.032)))
            gap(side==='L'?c:d,pose(lead,'chest',s*.133,.184,.168))
          }
          break
        case 76:
          gap(a,pose(other,'chest',.138,.198,-.141))
          gap(b,pose(other,'chest',-.138,.198,-.141))
          break
        case 77:
          if(t>=.25&&t<=.808)gap(a,pose(other,'forearmL',.006,-.092,.099))
          if(Math.abs(t-.327)<.00199||Math.abs(t-.51)<.0021)gap(b,pose(other,'upperArmL',0,-.034,.121),0,.002)
          break
        case 78:
          if(t>=.26&&t<=.833)gap(b,pose(other,'forearmR',0,-.222),.103,.0021)
          if(t>=.298&&t<=.779)gap(a,pose(other,'forearmR',0,-.045),.115,.0051)
          break
        case 79:
          if(t>=.226&&t<=.75)gap(b,pose(other,'chest',-.105,.178,.17))
          if(t>=.291&&t<=.741)gap(a,pose(other,'root',-.087,.064,.152))
          break
        case 80:
          if(t>=.166&&t<=.895)gap(b,pose(other,'chest',.211,.201,.132))
          if(t>=.202&&t<=.755)gap(a,pose(other,'head',0,.025,0),.356)
          break
      }
    }
  }
})

test('equipment trails agree with both wand tips and the shovel blade',()=>{
  for(const m of modern.filter(m=>m.group==='signals'||m.group==='engineer')){
    const world=new World(m)
    try{
      for(const side of ['L','R'] as const){
        const name=`grip${side}` as const
        const guide=new Guide(name,m)
        const length=m.group==='signals'?.45:side==='R'?.85:0
        try{
          const hand=world.rig.bones[name]
          if(length)assert.ok(hand.children.length)
          for(const t of [0,.927,.28,.72,.25,1]){
            world.pose(t,false)
            guide.update(world.rig,t)
            const tip=pose(world.rig,name,0,0,length)
            assert.ok(tip.distanceTo(guide.group.children.at(-1)!.position)<.0001,m.id)
          }
        }finally{guide.dispose()}
      }
    }finally{world.dispose()}
  }
})

test('incompatible casts and shared equipment cannot silently lose an actor or prop',async()=>{
  const solo=modern.find(m=>m.weapon==='none'&&!m.partner)!
  const handoff=pairs.find(m=>m.partner?.radio)!
  await assert.rejects(exportGlb([solo,pairs[0]]),/actor count/)
  await assert.rejects(exportGlb([handoff,pairs[0]]),/shared prop/)
})

test('secondary and shared-object trajectory cursors follow the live scene after seeks',()=>{
  for(const m of pairs){
    const world=new World(m)
    try{
      for(const key of ['partnerR','partnerL','partnerChest','partnerRoot','radio'] as const){
        if(key==='radio'&&!m.partner?.radio) continue
        const path=new Guide(key,m)
        try {
          for(const t of [.64,0,.23,.81,.75,.25,1]){
            world.pose(t,false)
            const actor=world.partner!
            path.update(world.rig,t,actor)
            const pressure=actor.skin.morphTargetInfluences?.[0]??0
            const target=key==='radio'?world.radio!.position:
              key==='partnerChest'?pose(actor,'chest',0,.075,.125-.042*pressure):
              pose(actor,key==='partnerRoot'?'root':key==='partnerR'?'gripR':'gripL')
            assert.ok(target.distanceTo(path.group.children.at(-1)!.position)<.0001,m.code+' '+key)
          }
        }finally{path.dispose()}
      }
    }finally{world.dispose()}
  }
})
