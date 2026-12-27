import assert from 'node:assert/strict'
import test from 'node:test'
import { entries, filterEntries, groups, modernFilters, schools, type Query } from '../src/catalog'
import { detectLanguage, languageOf, motionName, term, translate } from '../src/lang'
import { messages as ui, japanese as japaneseTitles } from '../src/lang'

test('browser preferences honor languages in order and fall back to English',()=>{
  assert.equal(detectLanguage(['fr-CA','ja-JP','ko-KR']),'ja')
  assert.equal(detectLanguage(['KO_kr','en-CA']),'ko')
  assert.equal(detectLanguage(['zh-Hant','de']),'en')
  assert.equal(detectLanguage([]),'en')
  assert.equal(languageOf('JA-jp'),'ja')
  assert.equal(languageOf('constructor'),undefined)
  assert.equal(languageOf('ens'),undefined)
  assert.equal(languageOf(null),undefined)
})

test('translated controls preserve variables, categories and role labels',()=>{
  const tokens=(s:string)=>s.match(/\{\w+\}/g)?.sort()??[]
  for(const [key,pair] of Object.entries(ui)) {
    for(const text of pair) {
      assert.deepEqual(tokens(text),tokens(key),key)
      assert.ok(text.trim(),key)
      assert.doesNotMatch(text,/[가-힣]/,key)
    }
  }
  const labels=[...groups.map(g=>schools[g].label),...Object.values(modernFilters).map(f=>f.label)]
  for(const key of labels) assert.ok(Object.hasOwn(ui,key),key)
  for(const m of entries) if(m.partner) assert.ok(Object.hasOwn(ui,m.partner.role),m.partner.role)
  assert.equal(translate('en','{name} 상세 보기',{name:'$&'}),'View details for $&')
})

test('every motion has unique names in three languages and translated beats and tags',()=>{
  assert.deepEqual(Object.keys(japaneseTitles).sort(),entries.map(e=>e.code).sort())
  for(const lang of ['ko','en','ja'] as const){
    const titles=new Set<string>()
    for(const entry of entries){
      const title=motionName(entry,lang)
      assert.ok(title && !titles.has(title),entry.code+' '+title)
      titles.add(title)
      if(lang==='ko')continue
      assert.doesNotMatch(title,/[가-힣]/,title)
      for(const word of [...entry.markers.map(m=>m.label), ...entry.tags??[]]){
        const translated=term(lang,word,entry.id)
        assert.ok(translated.trim(),word)
        assert.doesNotMatch(translated,/[가-힣]/,entry.code+' '+word)
      }
    }
  }
})

test('cross-language search and sorting preserve the same entries and IDs',()=>{
  const options:Query={theme:'all',mode:'all',group:'all',query:'',sort:'name'}
  const find=(query:string)=>filterEntries({...options,query},[],'en').list
  for(const lang of ['ko','en','ja'] as const){
    const list=filterEntries(options,[],lang).list
    const collator=new Intl.Collator(lang)
    for(const [i,motion] of list.entries()){
      if(i) assert.ok(collator.compare(motionName(list[i-1],lang),motionName(motion,lang))<=0)
      assert.ok(find(motionName(motion,lang)).includes(motion),motion.id)
    }
  }
  for(const query of ['무전기 인계','radio handoff','無線機の受け渡し','Ｗ０６８']) {
    assert.deepEqual(find(query).map(m=>m.code),['W068'])
  }
  const duo=entries.filter(m=>m.partner).map(m=>m.id).sort()
  for(const query of ['2인 협동','Duo Moves','2人の連携']){
    assert.deepEqual(find(query).map(m=>m.id).sort(),duo)
  }
  assert.ok(find('ふぁんたじー').every(m=>m.theme==='fantasy'))
  assert.equal(find('ふぁんたじー').length,256)
})
