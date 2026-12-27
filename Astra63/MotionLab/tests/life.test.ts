import assert from 'node:assert/strict'
import {test} from 'node:test'
import {byId, displayEntry, entries, filterEntries, type Query} from '../src/catalog'
import {motionName, term, translate} from '../src/lang'
import life, {groups, isLife, type LifeGroup} from '../src/life'
import {aliases, englishTitles, japaneseTitles, terms, ui} from '../src/life/lang'
import {icons} from '../src/life/icons'
import {lifeFootprint} from '../src/life/footprint'
import {contactsOf} from '../src/life/motion'
import {createProp} from '../src/modern/props'
import {measure} from '../scripts/check-life-motion'

const groupKeys=Object.keys(groups) as LifeGroup[]
const code=(index:number)=>'L'+String(index+1).padStart(3,'0')

test('L001–L064 keep stable school positions and share their single source with the gallery',()=>{
  assert.deepEqual(groupKeys,[
    'lifecook','lifeclean','lifefarm','lifefix','lifeshop','lifehobby','lifepets','lifevisit',
  ])
  assert.equal(life.length,64)
  assert.equal(entries.filter(m=>m.theme==='life').length,64)
  assert.equal(isLife('toString'),false)
  assert.equal(isLife('life'),false)
  const base:Query={theme:'life',mode:'all',group:'all',query:'',sort:'code',includeShared:true}
  for(const [i,group] of groupKeys.entries()){
    const meta=groups[group]
    assert.ok(isLife(group)&&meta.family==='life'&&icons[group]&&meta.aliases.includes(aliases[group]))
    for(const c of [meta.color,meta.sky])assert.match(c,/^#[0-9a-f]{6}$/i)
    const ids=life.slice(i*8,i*8+8).map(m=>m.id)
    assert.deepEqual(filterEntries({...base,group},[]).list.map(e=>e.id),ids)
  }
  const unique=[life.map(m=>m.id),life.map(m=>m.title),life.map(m=>m.prop?.id),
    Object.values(englishTitles),Object.values(japaneseTitles)]
  for(const values of unique)assert.equal(new Set(values).size,64)
  for(const [i,m] of life.entries()){
    const entry=byId.get(m.id)!
    assert.equal(entry.code,code(i))
    assert.equal(entry.modelKey,'ast63')
    assert.ok(!entry.excludeFromRelease&&!m.excludeFromRelease,entry.code)
    assert.equal(entry.theme,'life')
    assert.equal(entry.group,groupKeys[Math.floor(i/8)])
    assert.ok(m.id.startsWith('life-'+entry.group.slice(4)+'-'),m.id)
    assert.equal(m.weapon,'none')
    assert.ok(m.preview!>0&&m.preview!<1,m.id)
    assert.equal(entry.sample,m.sample)
    assert.equal(entry.prop,m.prop)
    assert.equal(displayEntry(entry,true),entry)
    assert.equal(!!displayEntry(entry).mannequin,!!entry.shared)
    assert.equal(displayEntry(entry).sample,m.sample)
    assert.equal(displayEntry(entry).partner,m.partner)
    assert.equal(displayEntry(entry).prop,m.prop)
  }
})

test('shared originals and the five replacements retain their own identities',()=>{
  for(const [n,id] of [[4,'cook-kettle-stir'],[6,'cook-skewer-turn'],[44,'hobby-turn-page'],
      [58,'visit-lemon-toast'],[61,'visit-bench-laugh']] as const){
    assert.equal(life[n-1].id,'life-'+id)
    assert.ok(byId.get(life[n-1].id)?.shared?.themes.includes('life'))
  }
  for(const [n,id,title] of [
    [25,'fix-chair-glue','의자 다리 접착하기'],[26,'fix-wallpaper','벽지 기포 밀어내기'],
    [27,'fix-plunger','막힌 배수구 펌프질'],[59,'visit-parcel-sign','이웃 택배 대신 서명하기'],
    [60,'visit-clothesline','빨랫줄 함께 당기기'],
  ] as const){
    const m=life[n-1]
    assert.equal(m.id,'life-'+id)
    assert.equal(m.title,title)
    assert.ok(m.prop!.tracks.length>0&&contactsOf(m).length>0)
  }
  assert.equal(life[58].partner!.role,'배달원')
  assert.equal(life[59].partner!.role,'이웃')
})

test('catalog titles, role labels, markers and tags resolve to the life translations',()=>{
  const used=new Set<string>()
  for(const [i,m] of life.entries()){
    const entry=byId.get(m.id)!
    assert.equal(m.en,englishTitles[code(i)])
    assert.equal(motionName(entry,'ko'),m.title)
    assert.equal(motionName(entry,'en'),m.en)
    assert.equal(motionName(entry,'ja'),japaneseTitles[code(i)])
    if(m.partner)assert.ok(Object.hasOwn(ui,m.partner.role))
    for(const key of [...m.markers.map(b=>b.label),...m.tags??[]]){
      used.add(key)
      assert.ok(terms[key],m.id+' '+key)
      assert.deepEqual([term('en',key,m.id),term('ja',key,m.id)],terms[key])
    }
  }
  assert.deepEqual(used,new Set(Object.keys(terms)))
  for(const [key,pair] of Object.entries(ui)){
    // The shared navigation deliberately abbreviates the long English theme name.
    const en=translate('en',key)
    if(key==='생활 시뮬레이션')assert.ok(en===pair[0]||en==='Life Sim')
    else assert.equal(en,pair[0])
    assert.equal(translate('ja',key),pair[1])
  }
  for(const s of [...Object.values(englishTitles),...Object.values(japaneseTitles),
    ...Object.values(terms).flat(),...Object.values(ui).flat()]){
    assert.ok(s.trim().length>0)
    assert.doesNotMatch(s,/[가-힣]/)
  }
})

test('independent card instances share geometry without sharing animated pivots',()=>{
  for(const m of life){
    const a=createProp(m.prop!),b=createProp(m.prop!)
    const spots=lifeFootprint(a.root).spots
    assert.ok(spots.length<=8)
    for(const s of spots){
      assert.ok(s.offset.toArray().every(Number.isFinite))
      assert.equal(a.root.getObjectByName(s.node.name),s.node)
    }
    assert.ok(a.meshes.length>0)
    a.apply(.37)
    b.apply(.37)
    const start=a.meshes.map(node=>node.matrixWorld.toArray())
    b.apply(.82)
    for(const [j,node] of a.meshes.entries()){
      assert.notEqual(node,b.meshes[j])
      assert.equal(node.geometry,b.meshes[j].geometry)
      assert.deepEqual(node.matrixWorld.toArray(),start[j])
    }
    b.apply(.37)
    assert.deepEqual(b.meshes.map(node=>node.matrixWorld.toArray()),start)
  }
})

test('both actors maintain declared grips, ground contact and closed loops at 120 Hz',()=>{
  for(const m of life){
    const metrics=measure(m)
    assert.ok(metrics.contacts>0,m.id)
    for(const [key,limit] of [['ankle',.001],['belowGround',.001],['grip',.001],
      ['turnDeg',10],['seam',.00001]] as const){
      const {name,t,value}=metrics[key]
      assert.ok(value<limit,m.id+' '+key+' '+name+' at '+t+' = '+value)
    }
    assert.ok(metrics.travel.value>.04,m.id+' too little movement')
  }
})
