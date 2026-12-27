import { ui } from './ui'
import { englishOverrides, japaneseTitles } from './titles'
import { terms1 } from './terms1'
import { terms2 } from './terms2'
import { terms3 } from './terms3'
import { terms4 } from './terms4'
import { terms5 } from './terms5'
import { sharedUI } from './shared'
import * as apocalypse from '../apocalypse/lang'
import * as romance from '../romance/releaseLang'
import * as life from '../life/lang'

export const languages = { ko:'한국어', en:'English', ja:'日本語' } as const
export type Language = keyof typeof languages
export type Preference = Language | 'auto'

type Dictionary = Readonly<Record<string, readonly [string,string]>>
export const messages: Dictionary = {...ui,...apocalypse.ui,...romance.ui,...life.ui,...sharedUI}
const terms: Dictionary = {...terms1, ...terms2, ...terms3, ...terms4, ...terms5}
export const japanese: Readonly<Record<string,string>> = {...japaneseTitles,...apocalypse.japaneseTitles,...romance.japaneseTitles,...life.japaneseTitles}
const english: Readonly<Record<string,string>> = {...englishOverrides,...apocalypse.englishOverrides,...romance.englishTitles,...life.englishTitles}
type MotionInfo = { code:string, title:string, en:string }

export function languageOf(value:string|null|undefined):Language|undefined {
  const base=value?.trim().toLowerCase().split(/[-_]/,1)[0]
  return base && Object.hasOwn(languages,base) ? base as Language : undefined
}

export function detectLanguage(preferences:readonly string[]):Language {
  for(const locale of preferences) {
    const code=languageOf(locale)
    if(code) return code
  }
  return 'en'
}

export function motionName(m:MotionInfo, lang:Language):string {
  if(lang==='ko') return m.title
  if(lang==='ja' && japanese[m.code]) return japanese[m.code]
  return english[m.code] ?? m.en
}

export function translate(lang:Language, key:string, values?:Record<string,string>):string {
  const text=lang==='ko' ? key : (messages[key]?.[lang==='en'?0:1] ?? key)
  return values ? text.replace(/\{(\w+)\}/g,(placeholder,name)=>values[name]??placeholder) : text
}

export function term(lang:Language, key:string, id?:string):string {
  if(lang==='ko') return key
  if(id==='alchemy-glass-reading' && key==='감정') return lang==='ja'?'鑑定':'Appraisal'
  if(id==='modern-cargo-recover' && key==='수평 맞추기') return lang==='ja'?'箱を水平に戻す':'Level the crate'
  if(id==='modern-vehicle-bail' && key==='비상') return lang==='ja'?'緊急':'Emergency'
  const local:Dictionary|undefined=id?.startsWith('romance-')?romance.terms:
    id?.startsWith('life-')?life.terms:id?.startsWith('apocalypse-')?apocalypse.terms:undefined
  return (local?.[key]??terms[key])?.[lang==='en'?0:1] ?? key
}

// Only the presentation changes. Clip IDs, animation data and favorites are shared.
function localize(lang:Language) {
  return {
    lang,
    t:(key:string,values?:Record<string,string>)=>translate(lang,key,values),
    name:(m:MotionInfo)=>motionName(m,lang),
    marker:(key:string,id:string)=>term(lang,key,id),
  }
}

export const locales={ko:localize('ko'),en:localize('en'),ja:localize('ja')}
