import type { CatalogMotion } from './generators'
import { schools } from './sets'
import { motionName, translate, term, type Language } from './lang'
import { prefixes, sources, sharedById, sharedKinds, type SourceTheme, type SharedKind, type Sharing } from './shared'
export {schools}

export type School = keyof typeof schools
export const groups = Object.keys(schools) as School[]
export const themes={all:'전체',shared:'공용',fantasy:'판타지',modern:'현대전',apocalypse:'아포칼립스',romance:'연애 시뮬레이션',life:'생활 시뮬레이션'}
export type Theme=keyof typeof themes
export const families={
  melee:'무기·격투',spells:'마법',mobility:'이동·회피',role:'생활·감정',enemy:'적·피격',military:'현대전',
  survival:'생존·생활',outlandGuns:'총기',romanceSolo:'1인 행동',romancePair:'2인 상호작용',life:'생활 시뮬레이션',
}
export type Family=keyof typeof families
export const familyOf=(school:School):Family=>schools[school].family
export const familyThemes:Record<Family,SourceTheme>={
  melee:'fantasy',spells:'fantasy',mobility:'fantasy',role:'fantasy',enemy:'fantasy',military:'modern',
  survival:'apocalypse',outlandGuns:'apocalypse',romanceSolo:'romance',romancePair:'romance',life:'life',
}
export const themeOf=(school:School)=>familyThemes[familyOf(school)]
// Quick filters are independent of school order. In particular the two
// original field rescues also belong in the two-person collection.
export const modernFilters={
  duo:{label:'2인 협동',groups:['teamwork','rescue','cargo','stretcher']},
  firearms:{label:'화기',groups:['rifle','sidearm','handling','mobile']},
  maneuver:{label:'기동·격투',groups:['tactical','obstacle','combatives','prone']},
  duty:{label:'임무·제식',groups:['drill','signals','scout','engineer','vehicle','hatch']},
  response:{label:'현장·부상',groups:['field','casualty']},
} satisfies Record<string,{label:string;groups:School[]}>
export type ModernFilter=keyof typeof modernFilters
export const quickFilters=Object.keys(modernFilters) as ModernFilter[]
export const isQuickFilter=(key:string):key is ModernFilter=>Object.hasOwn(modernFilters,key)
export const containsSchool=(key:ModernFilter,school:School)=>modernFilters[key].groups.some(g=>g===school)
export type Entry = Omit<CatalogMotion,'group'> & {
  group:School
  theme:SourceTheme
  shared?:Sharing
  code:string
  keywords:string
  rank:number
}
export type Mode = 'all'|'loop'|'once'|'stars'
export type Sort = 'featured'|'code'|'short'|'long'|'name'
export type Query = {theme:Theme; group:'all'|School|Family|ModernFilter|SharedKind; mode:Mode; sort:Sort; query:string; includeShared?:boolean}

function normalize(s:string) {
  // Fold full-width letters and match either Japanese syllabary.
  return s.normalize('NFKC').toLowerCase().replace(/[-_·・\s]+/g,'')
    .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60))
}

// School order assigns stable display codes. Curation and filters never renumber cards.
const numbers={fantasy:0,modern:0,apocalypse:0,romance:0,life:0}
const front:School[]=['sword','arcane','rogue','guardian','berserker','archer','cleric','boss','monk','greatsword',
  'ritual','grimoire','lantern','agility','dragoon']
const featured=[...front,...groups.filter(g=>!front.includes(g))]
const byTheme=sources.map(source=>featured.filter(g=>themeOf(g)===source))
const ordered=Array.from({length:Math.max(...byTheme.map(list=>list.length))},(_,i)=>
  byTheme.flatMap(list=>list[i]?[list[i]]:[])).flat()
export const entries:Entry[] = groups.flatMap(group=>{
  const {label,items,aliases}=schools[group]
  const theme=themeOf(group)
  return items.map((m,index)=>{
    if(m.excludeFromRelease)throw new Error('Unreleased motion in the public catalog: '+m.id)
    const ordinal=++numbers[theme]
    const code=m.catalogCode??prefixes[theme]+String(ordinal).padStart(3,'0')
    const shared=sharedById.get(m.id)
    const labels=[label,themes[theme],families[familyOf(group)],m.loop?'반복':'단발']
    if(shared)labels.push(themes.shared,sharedKinds[shared.kind])
    if(m.partner) labels.push('2인','2인 협동','두 명','상호작용',m.partner.role)
    else labels.push('1인')
    if(theme==='modern') for(const key of quickFilters) {
      if(containsSchool(key,group)) labels.push(modernFilters[key].label)
    }
    const tags=[...(m.tags??[]),...m.markers.map(marker=>marker.label)]
    const localized=(['en','ja'] as const).flatMap(lang=>[
      motionName({code,title:m.title,en:m.en},lang),
      ...labels.map(key=>translate(lang,key)), ...tags.map(key=>term(lang,key,m.id)),
    ])
    const keywords=normalize([code,theme,group,aliases,m.id,m.title,m.en,m.weapon,...labels,...tags,...localized,
      m.loop?'루프 loop':'once',m.partner?'둘이 함께 pair duo':'solo',
      ...(m.cues??[]).map(c=>c.kind)].join('|'))
    const offset=ordered.indexOf(group)
    // Lead the ritual row with the portal. Keep the code order intact.
    const sequence=group==='ritual'?(index+2)%items.length:index
    const rank=sequence*groups.length+offset
    return {...m,group,code,theme,shared,keywords,rank}
  })
})
export const byId = new Map(entries.map(e=>[e.id,e]))
export const totals={...numbers,all:entries.length}
export const pairCount=entries.filter(m=>m.partner).length
export const themeTotals={...totals,shared:0}
for(const m of entries)if(m.shared){themeTotals[m.theme]--;themeTotals.shared++}
export const themeList:Theme[]=['all','shared',...sources.filter(s=>totals[s]>0)]
const neutral = new Map(entries.filter(m=>m.shared).map(m=>[m.id,{...m,mannequin:true}]))
export const displayEntry=(m:Entry,original=false):Entry=>original?m:neutral.get(m.id)??m
export function inTheme(m:Entry,theme:Theme,includeShared?:boolean){
  if(theme==='all')return true
  if(theme==='shared')return !!m.shared
  if(!m.shared||includeShared===undefined)return m.theme===theme
  return includeShared && m.shared.themes.includes(theme)
}

export function filterEntries({theme,mode,group,sort,query,includeShared}:Query,stars:string[],lang:Language='ko') {
  const words=query.toLowerCase().trim().split(/\s+/).map(normalize)
  const matches=entries.filter(m=>
    inTheme(m,theme,includeShared) &&
    (group==='all'||m.group===group||familyOf(m.group)===group||m.shared?.kind===group||
      (group==='duo'?!!m.partner:isQuickFilter(group)&&containsSchool(group,m.group))) &&
    words.every(q=>m.keywords.includes(q)))
  const counts={ all:matches.length, loop:0, once:0, stars:0 }
  for(const m of matches) {
    if(m.loop) counts.loop++
    else counts.once++
    if(stars.includes(m.id)) counts.stars++
  }
  const list = matches.filter(m=>mode==='all' || (mode==='stars'?stars.includes(m.id):m.loop===(mode==='loop')))
  switch(sort) {
    case 'featured': list.sort((a,b)=>a.rank-b.rank); break
    case 'short': list.sort((a,b)=>a.duration-b.duration); break
    case 'long': list.sort((a,b)=>b.duration-a.duration); break
    case 'name': {
      const byName=new Intl.Collator(lang)
      list.sort((a,b)=>byName.compare(motionName(a,lang),motionName(b,lang)))
      break
    }
  }
  return {list,counts}
}
