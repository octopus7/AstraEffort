import {
  ArrowDownWideNarrow, ChevronDown, Gauge, Sparkles, Star
} from 'lucide-react'
import { type CSSProperties } from 'react'
import { schools, type Entry, type Sort } from './catalog'
import { speeds, sorts, useLab } from './state'

export {icons} from './icons'

export function palette({group}:Entry) {
  return { '--accent':schools[group].color, '--sky':schools[group].sky } as CSSProperties
}

export function StarButton({entry}:{entry:Entry}){
  const starred=useLab(state=>state.stars.includes(entry.id))
  const toggleStar=useLab(state=>state.toggleStar)
  const label=entry.title+(starred?' 즐겨찾기 해제':' 즐겨찾기 추가')
  return <button className="favorite icon-button" title={label} aria-label={label} aria-pressed={starred}
    onClick={()=>toggleStar(entry.id)}>
    <Star size={18} fill={starred?'currentColor':'none'}/>
  </button>
}

export function EffectButton({compact=false}:{compact?:boolean}){
  const effects=useLab(s=>s.effects)
  return <button className={compact?'effect compact':'effect'} aria-pressed={effects}
    aria-label="이펙트"
    title={effects?'이펙트 끄기':'이펙트 켜기'}
    onClick={()=>useLab.setState({effects:!effects})}>
    <Sparkles size={16}/><span>이펙트</span><i/>
  </button>
}

export function Speed({value,update}:{value:number;update:(n:number)=>void}){
  return <label className="select speed">
    <Gauge size={16}/>
    <select aria-label="재생 속도" value={value} onChange={e=>update(Number(e.target.value))}>
      {speeds.map(n=><option key={n} value={n}>{n}×</option>)}
    </select>
    <ChevronDown size={14}/>
  </label>
}

export function SortPicker(){
  const sort=useLab(state=>state.sort)
  return <label className="select sort">
    <ArrowDownWideNarrow size={16}/>
    <select aria-label="정렬" value={sort} onChange={e=>useLab.setState({sort:e.target.value as Sort})}>
      {Object.entries(sorts).map(([key,text])=><option key={key} value={key}>{text}</option>)}
    </select>
    <ChevronDown size={14}/>
  </label>
}
