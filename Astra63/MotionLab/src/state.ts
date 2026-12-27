import { create } from 'zustand'
import { detectLanguage, languageOf, locales, type Preference } from './lang'
import type { Angle } from './framing'
import { byId, groups, familyThemes, themes, themeOf, isQuickFilter, type Theme, type Mode, type Query, type Family, type Sort } from './catalog'
import { sharedKinds, type SharedKind } from './shared'

export const speeds = [0.25,0.5,0.75,1,1.25,1.5,2]
export const modes:Record<Mode,string>={all:'전체 모션',loop:'반복',once:'단발',stars:'즐겨찾기'}
export const sorts:Record<Sort,string>={featured:'추천순',code:'번호순',short:'짧은 순',long:'긴 순',name:'이름순'}
export const defaults:Query={theme:'fantasy',group:'all',mode:'all',query:'',sort:'featured',includeShared:false}
const param = new URLSearchParams(location.search)
const languageKey='motionlab.language'
export const automaticLanguage=detectLanguage(navigator.languages?.length?navigator.languages:[navigator.language])

function initialLanguage():Preference {
  const fromLink=languageOf(param.get('lang'))
  if(fromLink) return fromLink
  try { return languageOf(localStorage.getItem(languageKey)) ?? 'auto' }
  catch { return 'auto' }
}
const group=param.get('group') ?? ''
const theme=param.get('theme')?.toLowerCase() as Theme
const mode=param.get('mode') as Mode
const sort=param.get('sort') as Sort
const motion=param.get('motion') ?? ''
// A link to a school should open that school's theme even when the URL
// doesn't explicitly include a theme. Ignore stale, incompatible filters.
const school = groups.find(key=>key===group)
const family=Object.hasOwn(familyThemes,group)?group as Family:undefined
const kind=Object.hasOwn(sharedKinds,group)?group as SharedKind:undefined
const selectedGroup=school??family??kind??(isQuickFilter(group)?group:'all')
const groupTheme=school?themeOf(school):family?familyThemes[family]:kind?'shared':isQuickFilter(group)?'modern':undefined
const linked=byId.get(motion)
const initialTheme=Object.hasOwn(themes,theme)?theme:groupTheme??(linked?.shared?'shared':linked?.theme??defaults.theme)
// Preserve pre-shared links such as ?group=cargo and ?group=duo.
const includeShared=initialTheme!=='all'&&initialTheme!=='shared'&&
  (param.has('shared')?param.get('shared')==='1':!!groupTheme||!!linked?.shared)
const initialGroup=initialTheme==='all'||initialTheme===groupTheme||selectedGroup==='duo'||
  ((school||family)&&(initialTheme==='shared'||includeShared))?selectedGroup:'all'
function favorites():string[] {
  try {
    const data=JSON.parse(localStorage.getItem('motionlab.favorites')??'[]')
    if(Array.isArray(data)) return data.filter(id=>byId.has(id))
  } catch { /* Storage may be unavailable in private windows. */ }
  return []
}

interface AppState extends Query {
  original:boolean
  language:Preference
  chooseLanguage:(language:Preference)=>void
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
  language:initialLanguage(),
  chooseLanguage:language=>{
    try {
      if(language==='auto') localStorage.removeItem(languageKey)
      else localStorage.setItem(languageKey,language)
    } catch { /* The current tab can still switch languages. */ }
    set({language})
  },
  theme:initialTheme,
  includeShared,
  original:param.get('original')==='1',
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

export function useLocale(){
  const preference=useLab(state=>state.language)
  return locales[preference==='auto'?automaticLanguage:preference]
}

// A copied URL reopens the same selection. Personal favorites stay on-device.
useLab.subscribe((state,prev)=>{
  if(location.protocol==='file:') return
  if(state.active===prev.active&&state.query===prev.query&&state.group===prev.group&&state.theme===prev.theme
    &&state.mode===prev.mode&&state.sort===prev.sort&&state.language===prev.language
    &&state.includeShared===prev.includeShared&&state.original===prev.original) return
  const p=new URLSearchParams()
  if(state.language!=='auto') p.set('lang',state.language)
  if(state.theme!=='fantasy'||state.group!=='all'||state.active) p.set('theme',state.theme)
  if(state.includeShared) p.set('shared','1')
  else if(state.theme!=='all'&&state.theme!=='shared'&&state.group!=='all') p.set('shared','0')
  if(state.original) p.set('original','1')
  if(state.group!=='all') p.set('group',state.group)
  if(state.mode!=='all') p.set('mode',state.mode)
  if(state.sort!=='featured') p.set('sort',state.sort)
  if(state.query) p.set('q',state.query)
  if(state.active) p.set('motion',state.active)
  history.replaceState(null,'',location.pathname+(p.size?'?'+p:'')+location.hash)
})
