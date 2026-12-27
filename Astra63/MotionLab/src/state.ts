import { create } from 'zustand'
import type { Angle } from './framing'
import { byId, groups, families, themes, themeOf, isQuickFilter, type Theme, type Mode, type Query, type Family, type Sort } from './catalog'

export const speeds = [0.25,0.5,0.75,1,1.25,1.5,2]
export const modes:Record<Mode,string>={all:'전체 모션',loop:'반복',once:'단발',stars:'즐겨찾기'}
export const sorts:Record<Sort,string>={featured:'추천순',code:'번호순',short:'짧은 순',long:'긴 순',name:'이름순'}
export const defaults:Query={theme:'fantasy',group:'all',mode:'all',query:'',sort:'featured'}
const param = new URLSearchParams(location.search)
const group=param.get('group') ?? ''
const theme=param.get('theme')?.toLowerCase() as Theme
const mode=param.get('mode') as Mode
const sort=param.get('sort') as Sort
const motion=param.get('motion') ?? ''
// A link to a school should open that school's theme even when the URL
// doesn't explicitly include a theme. Ignore stale, incompatible filters.
const school = groups.find(key=>key===group)
const selectedGroup = school ?? (isQuickFilter(group) ? group : Object.hasOwn(families,group) ? group as Family : 'all')
const groupTheme = school ? themeOf(school)
  : selectedGroup==='all' ? 'all' : group==='military'||isQuickFilter(group) ? 'modern' : 'fantasy'
const initialTheme = isQuickFilter(group)&&theme==='all'?'modern':Object.hasOwn(themes,theme) ? theme
  : byId.get(motion)?.theme ?? (groupTheme==='all' ? 'fantasy' : groupTheme)
const initialGroup = initialTheme==='all' || (initialTheme===groupTheme && selectedGroup!=='military')
  ? selectedGroup : 'all'
function favorites():string[] {
  try {
    const data=JSON.parse(localStorage.getItem('motionlab.favorites')??'[]')
    if(Array.isArray(data)) return data.filter(id=>byId.has(id))
  } catch { /* Storage may be unavailable in private windows. */ }
  return []
}

interface AppState extends Query {
  stars:string[]
  speed:number
  compare:boolean
  angle:Angle
  playing:boolean
  effects:boolean
  active:string
  error:string
  change:(patch:Partial<AppState>)=>void
  toggleStar:(id:string)=>void
}

export const useLab = create<AppState>(set=>({
  theme:initialTheme,
  group:initialGroup,
  mode:Object.hasOwn(modes,mode)?mode:'all',
  sort:Object.hasOwn(sorts,sort)?sort:'featured',
  query:param.get('q')||'',
  stars:favorites(),
  playing:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  effects:true,
  speed:1,
  compare:false,
  angle:'default',
  active:byId.has(motion)?motion:'',
  error:'',
  change:set,
  toggleStar:(id)=>set(state=>{
    const stars=state.stars.includes(id)?state.stars.filter(s=>s!==id):[...state.stars,id]
    try { localStorage.setItem('motionlab.favorites',JSON.stringify(stars)) } catch { /* keep in memory */ }
    return {stars}
  }),
}))

// A copied URL reopens the same selection. Personal favorites stay on-device.
useLab.subscribe((state,prev)=>{
  if(location.protocol==='file:') return
  if(state.active===prev.active&&state.query===prev.query&&state.group===prev.group&&state.theme===prev.theme
    &&state.mode===prev.mode&&state.sort===prev.sort) return
  const p=new URLSearchParams()
  if(state.theme!=='fantasy') p.set('theme',state.theme)
  if(state.group!=='all') p.set('group',state.group)
  if(state.mode!=='all') p.set('mode',state.mode)
  if(state.sort!=='featured') p.set('sort',state.sort)
  if(state.query) p.set('q',state.query)
  if(state.active) p.set('motion',state.active)
  history.replaceState(null,'',location.pathname+(p.size?'?'+p:''))
})
