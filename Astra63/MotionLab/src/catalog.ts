import type { Motion } from './types'
import { schools } from './sets'
export {schools}

export type School = keyof typeof schools
export const groups = Object.keys(schools) as School[]
export const themes={all:'전체',fantasy:'판타지',modern:'현대전'}
export type Theme=keyof typeof themes
export const families={
  melee:'무기·격투',spells:'마법',mobility:'이동·회피',role:'생활·감정',enemy:'적·피격',military:'현대전',
}
export type Family=keyof typeof families
export const familyOf=(school:School):Family=>schools[school].family
export const themeOf=(school:School)=>familyOf(school)==='military'?'modern':'fantasy'
// Quick filters are independent of school order. In particular the two
// original field rescues also belong in the two-person collection.
export const modernFilters={
  duo:{label:'2인 협동',groups:['teamwork','rescue']},
  firearms:{label:'화기',groups:['rifle','sidearm','handling','mobile']},
  maneuver:{label:'기동·격투',groups:['tactical','obstacle','combatives','prone']},
  duty:{label:'임무·제식',groups:['drill','signals','scout','engineer']},
  response:{label:'현장·부상',groups:['field','casualty']},
} satisfies Record<string,{label:string;groups:School[]}>
export type ModernFilter=keyof typeof modernFilters
export const quickFilters=Object.keys(modernFilters) as ModernFilter[]
export const isQuickFilter=(key:string):key is ModernFilter=>Object.hasOwn(modernFilters,key)
export const containsSchool=(key:ModernFilter,school:School)=>modernFilters[key].groups.some(g=>g===school)
export type Entry = Omit<Motion,'group'> & {
  group:School
  theme:Exclude<Theme,'all'>
  code:string
  keywords:string
  rank:number
}
export type Mode = 'all'|'loop'|'once'|'stars'
export type Sort = 'featured'|'code'|'short'|'long'|'name'
export type Query = {theme:Theme; group:'all'|School|Family|ModernFilter; mode:Mode; sort:Sort; query:string}

function normalize(s:string) {
  return s.normalize('NFC').toLowerCase().replace(/[-_·\s]+/g,'')
}

// School order assigns stable display codes. Curation and filters never renumber cards.
const numbers={fantasy:0,modern:0}
const front:School[]=['sword','arcane','rogue','guardian','berserker','archer','cleric','boss','monk','greatsword',
  'ritual','grimoire','lantern','agility','dragoon']
const featured=[...front,...groups.filter(g=>!front.includes(g))]
const military=featured.filter(g=>themeOf(g)==='modern')
export const entries:Entry[] = groups.flatMap(group=>{
  const {label,items,aliases}=schools[group]
  const theme=themeOf(group)
  return items.map((m,index)=>{
    const code=(theme==='modern'?'W':'M')+String(++numbers[theme]).padStart(3,'0')
    const keywords=normalize([code,theme,themes[theme],group,label,aliases,m.id,m.title,m.en,m.weapon,
      m.loop?'반복 루프 loop':'단발 once',m.partner?'2인 두 명 상호작용 2인협동 둘이 함께 pair duo '+m.partner.role:'1인 solo',...(m.tags??[]),
      ...(m.cues??[]).map(c=>c.kind),...m.markers.map(m=>m.label)].join('|'))
    // Distribute modern schools among the fantasy schools, always within
    // one full rank. Expanding a theme must not push its debut into row two.
    const offset=theme==='modern'
      ? (military.indexOf(group)+.5)*(featured.length-military.length)/military.length
      :featured.indexOf(group)
    // Lead the ritual row with the portal. Keep the code order intact.
    const sequence=group==='ritual'?(index+2)%items.length:index
    const rank=sequence*groups.length+offset
    return {...m,group,code,theme,keywords,rank}
  })
})
export const byId = new Map(entries.map(e=>[e.id,e]))
export const totals={...numbers,all:entries.length}

export function filterEntries({theme,mode,group,sort,query}:Query,stars:string[]) {
  const words=query.toLowerCase().trim().split(/\s+/).map(normalize)
  const matches=entries.filter(m=>
    (theme==='all'||theme===m.theme) &&
    (group==='all'||m.group===group||familyOf(m.group)===group||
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
    case 'name': list.sort((a,b)=>a.title.localeCompare(b.title,'ko')); break
  }
  return {list,counts}
}
