import {
  ArrowDownWideNarrow, ArrowUpRight, ChevronDown, Gauge, Languages, Sparkles, Star
} from 'lucide-react'
import { type CSSProperties } from 'react'
import { schools, type Entry, type Sort } from './catalog'
import { automaticLanguage, speeds, sorts, useLab, useLocale } from './state'
import { languages, type Preference } from './lang'

export {icons} from './icons'

export function SiteTools(){
  const {t,lang}=useLocale()
  const choice=useLab(s=>s.language)
  const choose=useLab(s=>s.chooseLanguage)
  return <div className="site-tools">
    <label className="language select" title={t('언어')}>
      <Languages size={16}/>
      <span aria-hidden="true">{lang.toUpperCase()}</span>
      <select value={choice} aria-label={t('언어')}
        onChange={e=>choose(e.currentTarget.value as Preference)}>
        <option value="auto">{t('자동')} · {automaticLanguage.toUpperCase()}</option>
        {Object.entries(languages).map(([code,name])=>
          <option key={code} value={code} lang={code}>{name}</option>)}
      </select>
      <ChevronDown size={13}/>
    </label>
    <a className="repository" href="https://github.com/octopus7/AstraEffort" target="_blank"
      rel="noopener noreferrer" aria-label={t('GitHub 저장소')+' · '+t('새 탭에서 열기')}
      title={t('GitHub 저장소')}>GitHub<ArrowUpRight size={14}/></a>
  </div>
}

export function palette({group}:Entry) {
  return { '--accent':schools[group].color, '--sky':schools[group].sky } as CSSProperties
}

export function StarButton({entry}:{entry:Entry}){
  const {t,name}=useLocale()
  const starred=useLab(state=>state.stars.includes(entry.id))
  const toggleStar=useLab(state=>state.toggleStar)
  const label=t(starred?'{name} 즐겨찾기 해제':'{name} 즐겨찾기 추가',{name:name(entry)})
  return <button className="favorite icon-button" title={label} aria-label={label} aria-pressed={starred}
    onClick={()=>toggleStar(entry.id)}>
    <Star size={18} fill={starred?'currentColor':'none'}/>
  </button>
}

export function EffectButton({compact=false}:{compact?:boolean}){
  const {t}=useLocale()
  const effects=useLab(s=>s.effects)
  return <button className={compact?'effect compact':'effect'} aria-pressed={effects}
    aria-label={t('이펙트')}
    title={t(effects?'이펙트 끄기':'이펙트 켜기')}
    onClick={()=>useLab.setState({effects:!effects})}>
    <Sparkles size={16}/><span>{t('이펙트')}</span><i/>
  </button>
}

export function Speed({value,update}:{value:number;update:(n:number)=>void}){
  const {t}=useLocale()
  return <label className="select speed">
    <Gauge size={16}/>
    <select aria-label={t('재생 속도')} value={value} onChange={e=>update(Number(e.target.value))}>
      {speeds.map(n=><option key={n} value={n}>{n}×</option>)}
    </select>
    <ChevronDown size={14}/>
  </label>
}

export function SortPicker(){
  const {t}=useLocale()
  const sort=useLab(state=>state.sort)
  return <label className="select sort">
    <ArrowDownWideNarrow size={16}/>
    <select aria-label={t('정렬')} value={sort} onChange={e=>useLab.setState({sort:e.target.value as Sort})}>
      {Object.entries(sorts).map(([key,text])=><option key={key} value={key}>{t(text)}</option>)}
    </select>
    <ChevronDown size={14}/>
  </label>
}
