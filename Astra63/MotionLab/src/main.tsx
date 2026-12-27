import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Pause, Play, Search, Star, X, Repeat2, Timer, Maximize2, Grid2X2,
  RotateCcw, SearchX, CircleAlert, CirclePlay, ChevronDown, ListFilter, Sword,
  Hand, Crosshair, Footprints, WandSparkles, Skull, Swords, Columns2, ArrowUp, Heart, House, Radiation, Layers, Users, PersonStanding, Hammer, Binoculars, Check
} from 'lucide-react'
import { byId, filterEntries, groups, schools, familyOf, familyThemes, themes, families, totals,
  entries, themeList, themeTotals, pairCount, inTheme, displayEntry,
  modernFilters, quickFilters, containsSchool,
  type Entry, type Mode, type School, type Family, type Query } from './catalog'
import { sharedKinds, type SharedKind } from './shared'
import { EffectButton, icons, palette, SortPicker, Speed, StarButton, SiteTools } from './controls'
import { defaults, useLab, useLocale, modes } from './state'
import { Studio } from './studio'
import { Inspector } from './inspector'
import 'pretendard/dist/web/variable/pretendardvariable.css'
import './style.css'

let studio:Studio|undefined
try {
  studio=new Studio()
} catch(e) {
  console.error(e)
  useLab.setState({error:'3D 미리보기를 열 수 없습니다. 브라우저에서 WebGL 2와 그래픽 가속을 켜고 새로고침해 주세요.'})
}

const themeIcons={all:Grid2X2,shared:Layers,fantasy:Sword,modern:Crosshair,apocalypse:Radiation,romance:Heart,life:House}

function Header(){
  const {t,lang}=useLocale()
  const preference=useLab(s=>s.language)
  const home=location.protocol==='file:'?'./index.html':'./'
  const speed=useLab(s=>s.speed), playing=useLab(s=>s.playing)
  const theme=useLab(s=>s.theme)
  return <header>
    <div className="wrap head">
      <a className="identity" href={preference==='auto'?home:home+'?lang='+lang} aria-label={t('MotionLab 처음으로')}>
        <img src="./crest.svg" width="44" height="44" alt=""/>
        <h1>Motion<span>Lab</span></h1>
      </a>
      <div className="themes" role="group" aria-label={t('테마')}>
        {themeList.map(k=>{
          const Icon=themeIcons[k]
          const short=k==='life'?'생활':k==='romance'?'연애':undefined
          return <button key={k} data-theme={k} aria-pressed={theme===k} title={t(themes[k])} onClick={()=>useLab.setState({
            theme:k,group:'all',query:'',mode:'all',includeShared:false,original:false
          })}><Icon size={15}/>{short?<><span className="full">{t(themes[k])}</span><span className="short">{t(short)}</span></>:t(themes[k])}
            <small>{themeTotals[k]}</small></button>
        })}
      </div>
      <div className="global">
        <EffectButton/>
        <div className="divider"/>
        <Speed value={speed} update={speed=>useLab.setState({speed})}/>
        <button className="primary toggle" onClick={()=>useLab.setState({playing:!playing})}
          aria-label={t(playing?'전체 일시정지':'전체 재생')} title={t('스페이스바')}>
          {playing?<Pause fill="currentColor" size={15}/>:<Play fill="currentColor" size={15}/>}
          <span>{t(playing?'전체 정지':'전체 재생')}</span>
        </button>
      </div>
      <SiteTools/>
    </div>
  </header>
}

const Card=memo(function Card({entry}:{entry:Entry}){
  const {t,name}=useLocale()
  const title=name(entry)
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(()=>studio?.register(canvas.current!,entry),[entry])
  const Icon=entry.shared?Layers:icons[entry.group]
  return <article style={palette(entry)} className="card" data-code={entry.code} data-shared={entry.shared?.kind} data-mannequin={entry.mannequin}>
    <button className="open" onClick={()=>useLab.setState({active:entry.id})} aria-label={t(entry.partner?'{name} 2인 상세 보기':'{name} 상세 보기',{name:title})}>
      <span className="art">
        <canvas ref={canvas} width={1} height={1} aria-hidden="true"/>
        <span className="code">{entry.code}</span>
        <Maximize2 className="expand" size={16}/>
      </span>
      <span className="caption">
        <span className="card-title" title={title}>{title}</span>
        <span className="duration"><Timer size={13}/>{entry.duration.toFixed(2)}s</span>
        {entry.partner&&<span className="pair-tag">{t('2인')}</span>}
        <span className="metadata">
          <span className="kind" title={t(schools[entry.group].label)}><Icon size={14}/>{t(entry.shared?sharedKinds[entry.shared.kind]:schools[entry.group].label)}</span>
          <i/><span className="loop-mode" title={t(entry.loop?'반복':'단발')}>
            {entry.loop?<Repeat2 size={14}/>:<CirclePlay size={13}/>}
            <span>{t(entry.loop?'반복':'단발')}</span>
          </span>
        </span>
      </span>
    </button>
    <StarButton entry={entry}/>
  </article>
})

const categoryIcons={melee:Swords,spells:WandSparkles,mobility:Footprints,role:Hand,enemy:Skull,military:Crosshair,
  survival:Hammer,outlandGuns:Crosshair,romanceSolo:Heart,romancePair:Users,life:House}
const sharedIcons={movement:Footprints,gestures:Hand,work:Hammer,assist:Users,recovery:Heart,explore:Binoculars}
function CompareBar() {
  const {t}=useLocale()
  const {playing,change,angle}=useLab()
  const slider=useRef<HTMLInputElement>(null)
  const percent=useRef<HTMLOutputElement>(null)
  useEffect(()=>{
    if(!studio) return
    studio.onProgress=value=>{
      if(slider.current) slider.current.value=value.toString()
      if(percent.current) percent.current.value=Math.round(value*100)+'%'
    }
    studio.wake()
    return ()=>{if(studio) studio.onProgress=undefined}
  },[])
  return <section className="compare-bar" aria-label={t('모션 비교')}>
    <span className="compare-caption"><Columns2 size={16}/>{t('진행률 맞춤')}</span>
    <div className="angle-buttons">
      {(['default','front','side','back'] as const).map((a,i)=>
        <button key={a} onClick={()=>change({angle:a})} aria-pressed={angle===a}>
          {t(['기본','정면','측면','후면'][i])}
        </button>)}
    </div>
    <div className="compare-time">
      <button className="icon-button" aria-label={t(playing?'비교 일시정지':'비교 재생')}
        onClick={()=>change({playing:!playing})}>
        {playing?<Pause size={15} fill="currentColor"/>:<Play size={15} fill="currentColor"/>}
      </button>
      <input ref={slider} type="range" min="0" max="1" step="0.001" defaultValue=".5"
        aria-label={t('모든 모션 진행률')} title={t('같은 진행률로 비교 · 기본 속도에서 한 주기 3초')}
        onInput={e=>studio?.seekAll(+e.currentTarget.value)}/>
      <output aria-live="off" ref={percent}>50%</output>
    </div>
    <button className="icon-button end-compare" aria-label={t('비교 닫기')} onClick={()=>change({compare:false})}>
      <X size={18}/>
    </button>
  </section>
}

function BackToTop(){
  const {t}=useLocale()
  const top=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    const toggle=()=>{if(top.current) top.current.hidden=window.scrollY<window.innerHeight}
    toggle()
    window.addEventListener('scroll',toggle,{passive:true})
    return ()=>window.removeEventListener('scroll',toggle)
  },[])
  return <button ref={top} hidden className="to-top" aria-label={t('맨 위로')}
    onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>
    <ArrowUp size={19}/>
  </button>
}

function Categories(){
  const {t}=useLocale()
  const {theme,group,change,includeShared,original}=useLab()
  const sizes=useMemo(()=>{
    const result=new Map<School,number>()
    for(const m of entries)if(inTheme(m,theme,includeShared))result.set(m.group,(result.get(m.group)??0)+1)
    return result
  },[theme,includeShared])
  const all=groups.filter(key=>sizes.has(key))
  const categories=(Object.keys(families) as Family[]).filter(k=>all.some(s=>familyOf(s)===k))
  const school=all.find(s=>s===group)
  const combined=theme==='all'||theme==='shared'
  const buttons=theme==='shared'?(Object.keys(sharedKinds) as SharedKind[]).map(k=>({
    key:k, label:sharedKinds[k], Icon:sharedIcons[k], active:group===k
  })):theme==='modern'?quickFilters.map(k=>({
    key:k, label:modernFilters[k].label, Icon:icons[modernFilters[k].groups[0]],
    active:school?containsSchool(k,school):group===k
  })):theme==='life'?all.filter(k=>familyOf(k)==='life').map(k=>({
    key:k,label:schools[k].label,Icon:icons[k],active:school===k
  })):categories.filter(k=>theme==='all'||familyThemes[k]===theme).map(k=>({
    key:k, label:families[k], Icon:categoryIcons[k],active:school?familyOf(school)===k:group===k
  }))
  return <nav className="filters" aria-label={t('모션 분류')}>
    <button data-group="all" aria-pressed={group==='all'} onClick={()=>change({group:'all'})}><Grid2X2 size={14}/>{t('전체')}</button>
    {(combined||theme==='life')&&<button data-group="duo" aria-pressed={group==='duo'} onClick={()=>change({group:'duo'})}>
      <Users size={15}/>{t('2인 동작')}
    </button>}
    {theme!=='all'&&buttons.map(({key,label,Icon,active})=>
      <button key={key} data-group={key} aria-pressed={active} onClick={()=>change({group:key})}>
        <Icon size={15}/>{t(label)}
      </button>)}
    {!combined&&<button className="include-shared" aria-pressed={!!includeShared}
      title={t('다른 테마에서도 사용하는 공용 모션 포함')}
      onClick={()=>change({includeShared:!includeShared,group:'all'})}>
      {includeShared?<Check size={15}/>:<Layers size={15}/>}{t('공용 포함')}
    </button>}
    {(combined||includeShared)&&<button className="original" aria-pressed={original}
      title={t(original?'공용 모션을 회색 포즈 마네킹으로 표시':'테마별 원본 캐릭터로 표시')}
      onClick={()=>change({original:!original})}><PersonStanding size={15}/>{t('원본 캐릭터')}</button>}
    <label className={'select subfilter'+(school?' chosen':'')}>
      <ListFilter size={16}/>
      <select aria-label={t('세부 분류')} value={school??(theme==='all'&&Object.hasOwn(families,group)?group:'all')}
        onChange={e=>change({group:e.target.value as Query['group']})}>
        <option value="all">{t(school?'모든 분류':'세부 분류')}</option>
        {categories.map(k=><optgroup key={k} label={t(families[k])}>
          {theme==='all'&&<option value={k}>{t(families[k])} · {t('전체')}</option>}
          {all.filter(key=>familyOf(key)===k).map(key=><option key={key} value={key}>
            {t(schools[key].label)} ({sizes.get(key)})
          </option>)}
        </optgroup>)}
      </select>
      <ChevronDown size={14}/>
    </label>
  </nav>
}

function Gallery(){
  const {t,lang}=useLocale()
  useLayoutEffect(()=>{
    document.documentElement.lang=lang
    document.title=t('MotionLab · 3D 게임 모션 도감')
    const description=document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if(description) description.content=t('총 {total}개의 게임 모션을 비교하고 2인 장면 {pairs}개를 GLB로 저장하세요.',{total:String(totals.all),pairs:String(pairCount)})
  },[lang,t])
  const {theme,group,mode,query,sort,stars,active,compare,change,error,includeShared,original}=useLab()
  const {list:matches,counts}=useMemo(()=>filterEntries({theme,group,mode,query,sort,includeShared},stars,lang),
    [theme,group,mode,query,sort,stars,lang,includeShared])
  const list=useMemo(()=>matches.map(m=>displayEntry(m,original)),[matches,original])
  const input=useRef<HTMLInputElement>(null)
  const hit=byId.get(active)
  const selected=hit&&displayEntry(hit,original)
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.repeat||useLab.getState().active) return
      if(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
      if(e.key==='/' && input.current) {
        e.preventDefault()
        input.current.focus()
      }
      if(e.code==='Space' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        change({playing:!useLab.getState().playing})
      }
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[change])
  return <>
    <Header/>
    <main className="wrap">
      <div className="toolbar">
        <div className="tabs" role="group" aria-label={t('모션 유형')}>
          {(Object.keys(modes) as Mode[]).map(k=><button key={k} aria-pressed={mode===k}
            onClick={()=>change({mode:k})}>
            {k==='stars'&&<Star size={15}/>}
            {t(modes[k])}<small>{counts[k]}</small>
          </button>)}
        </div>
        <div className="finder">
          <button className="secondary compare-toggle" aria-pressed={compare} onClick={()=>change({compare:!compare})}
            aria-label={t('모션 비교')} title={t('여러 모션을 같은 진행률과 시점으로 비교')}>
            <Columns2 size={16}/><span>{t('모션 비교')}</span>
          </button>
          <label className="search">
            <Search size={17}/>
            <input ref={input} type="search" aria-label={t('모션 검색')} placeholder={t('이름, 번호, 태그 검색')} value={query}
              onChange={e=>change({query:e.target.value})}/>
            {query?<button aria-label={t('검색 지우기')} onClick={()=>{change({query:''});input.current?.focus()}}><X size={16}/></button>:<kbd>/</kbd>}
          </label>
          <SortPicker/>
        </div>
      </div>
      <Categories/>
      {compare&&<CompareBar/>}
      {error&&<p className="warning" role="alert"><CircleAlert size={18}/>{t(error)}</p>}
      <section className="grid" aria-label={t('모션 목록')}>
        {list.map(entry=><Card key={entry.id} entry={entry}/>)}
      </section>
      <BackToTop/>
      {list.length===0&&<div className="empty">
        {mode==='stars'&&!stars.length?<><Star/><h2>{t('즐겨찾기에 담은 모션이 없습니다')}</h2><p>{t('카드의 별을 누르면 여기에서 모아 볼 수 있습니다.')}</p></>:
          <><SearchX/><h2>{t('일치하는 모션이 없습니다')}</h2><p>{t('검색어나 분류를 변경해 보세요.')}</p></>}
        <button className="secondary" onClick={()=>change({...defaults,theme})}><RotateCcw size={15}/>{t('모든 모션 보기')}</button>
      </div>}
    </main>
    {selected&&<Inspector entry={selected} list={list} studio={studio}/>}
  </>
}

const root=createRoot(document.getElementById('root')!)
root.render(<Gallery/>)
if(import.meta.hot) import.meta.hot.dispose(()=>{
  root.unmount()
  studio?.dispose()
})
