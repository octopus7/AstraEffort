import test from 'node:test'
import assert from 'node:assert/strict'
import drafts from '../src/romance'
import {entries, byId, themeTotals, pairCount, filterEntries, displayEntry, themeList, inTheme} from '../src/catalog'
import {sharedById} from '../src/shared'

test('release excludes unfinished romance motions and preserves permanent codes and IDs',()=>{
  const approved=Array.from({length:32},(_,i)=>'R'+String(i+9).padStart(3,'0'))
  assert.deepEqual(entries.filter(m=>m.theme==='romance').map(m=>m.code),approved)
  assert.equal(drafts.length,64)
  for(const [i,m] of drafts.entries()){
    const code='R'+String(i+1).padStart(3,'0')
    assert.equal(m.catalogCode,code)
    assert.equal(m.excludeFromRelease,!approved.includes(code))
    if(!m.excludeFromRelease){
      assert.equal(byId.get(m.id)?.code,code)
      continue
    }
    assert.ok(!byId.has(m.id)&&!sharedById.has(m.id),code)
    const hits=filterEntries({theme:'all',group:'all',mode:'stars',sort:'code',query:''},[m.id])
    assert.equal(hits.list.length,0)
  }
})

test('public themes partition the gallery and shared motions default to the same neutral rig',()=>{
  assert.deepEqual(themeTotals,{all:576,fantasy:226,modern:126,romance:23,apocalypse:55,life:56,shared:90})
  assert.equal(pairCount,53)
  assert.equal(sharedById.size,themeTotals.shared)
  for(const entry of entries){
    assert.equal(themeList.filter(t=>t!=='all'&&inTheme(entry,t,false)).length,1,entry.id)
    assert.ok(!entry.excludeFromRelease)
    assert.equal(!!displayEntry(entry).mannequin,!!entry.shared)
    assert.equal(displayEntry(entry,true),entry)
    if(entry.shared) {
      assert.equal(displayEntry(entry).sample,entry.sample)
      assert.equal(displayEntry(entry).partner,entry.partner)
      assert.ok(entry.shared.themes.includes(entry.theme),entry.id)
    }
  }
})
