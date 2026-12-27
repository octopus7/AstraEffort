import { memo, useEffect, useMemo, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Pause, Play, Search, Star, X, Repeat2, Timer, Maximize2, Grid2X2,
  RotateCcw, SearchX, CircleAlert, CirclePlay, ChevronDown, ListFilter, Sword,
  Hand, Crosshair, Footprints, WandSparkles, Skull, Swords, Columns2, ArrowUp
} from 'lucide-react'
import { byId, filterEntries, groups, schools, familyOf, themeOf, themes, families, totals,
  modernFilters, quickFilters, containsSchool,
  type Entry, type Mode, type School, type Family, type Theme } from './catalog'
import { EffectButton, icons, palette, SortPicker, Speed, StarButton } from './controls'
import { defaults, useLab, modes } from './state'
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

function Header(){
  const speed=useLab(s=>s.speed), playing=useLab(s=>s.playing)
  const theme=useLab(s=>s.theme)
  return <header>
    <div className="wrap head">
      <a className="identity" href="./" aria-label="MotionLab 처음으로">
        <img src="./crest.svg" width="44" height="44" alt=""/>
        <h1>Motion<span>Lab</span></h1>
      </a>
      <div className="themes" role="group" aria-label="테마">
        {(['all','fantasy','modern'] as Theme[]).map(k=>{
          const Icon=k==='fantasy'?Sword:k==='modern'?Crosshair:Grid2X2
          return <button key={k} aria-pressed={theme===k} onClick={()=>useLab.setState({
            theme:k,group:'all',query:'',mode:'all'
          })}><Icon size={15}/>{themes[k]}<small>{totals[k]}</small></button>
        })}
      </div>
      <div className="global">
        <EffectButton/>
        <div className="divider"/>
        <Speed value={speed} update={speed=>useLab.setState({speed})}/>
        <button className="primary toggle" onClick={()=>useLab.setState({playing:!playing})}
          aria-label={playing?'전체 일시정지':'전체 재생'} title="스페이스바">
          {playing?<Pause fill="currentColor" size={15}/>:<Play fill="currentColor" size={15}/>}
          <span>{playing?'전체 정지':'전체 재생'}</span>
        </button>
      </div>
    </div>
  </header>
}

const Card=memo(function Card({entry}:{entry:Entry}){
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(()=>studio?.register(canvas.current!,entry),[entry])
  const Icon=icons[entry.group]
  return <article style={palette(entry)} className="card">
    <button className="open" onClick={()=>useLab.setState({active:entry.id})} aria-label={entry.title+(entry.partner?' 2인':'')+' 상세 보기'}>
      <span className="art">
        <canvas ref={canvas} width={1} height={1} aria-hidden="true"/>
        <span className="code">{entry.code}</span>
        <Maximize2 className="expand" size={16}/>
      </span>
      <span className="caption">
        <span className="card-title">{entry.title}</span>
        <span className="duration"><Timer size={13}/>{entry.duration.toFixed(2)}s</span>
        {entry.partner&&<span className="pair-tag">2인</span>}
        <span className="metadata">
          <span className="kind"><Icon size={14}/>{schools[entry.group].label}</span>
          <i/>{entry.loop?<Repeat2 size={14}/>:<CirclePlay size={13}/>}
          {entry.loop?'반복':'단발'}
        </span>
      </span>
    </button>
    <StarButton entry={entry}/>
  </article>
})

const categoryIcons={melee:Swords,spells:WandSparkles,mobility:Footprints,role:Hand,enemy:Skull,military:Crosshair}
function CompareBar() {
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
  return <section className="compare-bar" aria-label="모션 비교">
    <span className="compare-caption"><Columns2 size={16}/>진행률 맞춤</span>
    <div className="angle-buttons">
      {(['default','front','side','back'] as const).map((a,i)=>
        <button key={a} onClick={()=>change({angle:a})} aria-pressed={angle===a}>
          {['기본','정면','측면','후면'][i]}
        </button>)}
    </div>
    <div className="compare-time">
      <button className="icon-button" aria-label={playing?'비교 일시정지':'비교 재생'}
        onClick={()=>change({playing:!playing})}>
        {playing?<Pause size={15} fill="currentColor"/>:<Play size={15} fill="currentColor"/>}
      </button>
      <input ref={slider} type="range" min="0" max="1" step="0.001" defaultValue=".5"
        aria-label="모든 모션 진행률" title="같은 진행률로 비교 · 기본 속도에서 한 주기 3초"
        onInput={e=>studio?.seekAll(+e.currentTarget.value)}/>
      <output aria-live="off" ref={percent}>50%</output>
    </div>
    <button className="icon-button end-compare" aria-label="비교 닫기" onClick={()=>change({compare:false})}>
      <X size={18}/>
    </button>
  </section>
}

function BackToTop(){
  const top=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    const toggle=()=>{if(top.current) top.current.hidden=window.scrollY<window.innerHeight}
    toggle()
    window.addEventListener('scroll',toggle,{passive:true})
    return ()=>window.removeEventListener('scroll',toggle)
  },[])
  return <button ref={top} hidden className="to-top" aria-label="맨 위로"
    onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>
    <ArrowUp size={19}/>
  </button>
}

function Categories(){
  const {theme,group,change}=useLab()
  const all=groups.filter(key=>theme==='all'||themeOf(key)===theme)
  const categories=(Object.keys(families) as Family[]).filter(k=>all.some(s=>familyOf(s)===k))
  const school=all.find(s=>s===group)
  return <nav className="filters" aria-label="모션 분류">
    <button aria-pressed={group==='all'} onClick={()=>change({group:'all'})}><Grid2X2 size={14}/>전체</button>
    {theme==='modern'?quickFilters.map(k=>{
      const filter=modernFilters[k]
      const Icon=icons[filter.groups[0]]
      return <button key={k} aria-pressed={school?containsSchool(k,school):group===k} onClick={()=>change({group:k})}>
        <Icon size={15}/>{filter.label}
      </button>
    }):categories.map(k=>{
        const Icon=categoryIcons[k]
        return <button key={k} aria-pressed={school?familyOf(school)===k:group===k}
          onClick={()=>change({group:k})}><Icon size={15}/>{families[k]}</button>
      })}
      <label className={'select subfilter'+(school?' chosen':'')}>
        <ListFilter size={16}/>
        <select aria-label="세부 분류" value={school??'all'}
          onChange={e=>change({group:e.target.value as School|'all'})}>
          <option value="all">{school?'모든 분류':'세부 분류'}</option>
          {categories.map(k=><optgroup key={k} label={families[k]}>
            {all.filter(key=>familyOf(key)===k).map(key=><option key={key} value={key}>
              {schools[key].label} ({schools[key].items.length})
            </option>)}
          </optgroup>)}
        </select>
        <ChevronDown size={14}/>
      </label>
  </nav>
}

function Gallery(){
  const {theme,group,mode,query,sort,stars,active,compare,change,error}=useLab()
  const {list,counts}=useMemo(()=>filterEntries({theme,group,mode,query,sort},stars),
    [theme,group,mode,query,sort,stars])
  const input=useRef<HTMLInputElement>(null)
  const selected=byId.get(active)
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
        <div className="tabs" role="group" aria-label="모션 유형">
          {(Object.keys(modes) as Mode[]).map(k=><button key={k} aria-pressed={mode===k}
            onClick={()=>change({mode:k})}>
            {k==='stars'&&<Star size={15}/>}
            {modes[k]}<small>{counts[k]}</small>
          </button>)}
        </div>
        <div className="finder">
          <button className="secondary compare-toggle" aria-pressed={compare} onClick={()=>change({compare:!compare})}
            aria-label="모션 비교" title="여러 모션을 같은 진행률과 시점으로 비교">
            <Columns2 size={16}/><span>모션 비교</span>
          </button>
          <label className="search">
            <Search size={17}/>
            <input ref={input} type="search" aria-label="모션 검색" placeholder="이름, 번호, 태그 검색" value={query}
              onChange={e=>change({query:e.target.value})}/>
            {query?<button aria-label="검색 지우기" onClick={()=>{change({query:''});input.current?.focus()}}><X size={16}/></button>:<kbd>/</kbd>}
          </label>
          <SortPicker/>
        </div>
      </div>
      <Categories/>
      {compare&&<CompareBar/>}
      {error&&<p className="warning" role="alert"><CircleAlert size={18}/>{error}</p>}
      <section className="grid" aria-label="모션 목록">
        {list.map(entry=><Card key={entry.id} entry={entry}/>)}
      </section>
      <BackToTop/>
      {list.length===0&&<div className="empty">
        {mode==='stars'&&!stars.length?<><Star/><h2>즐겨찾기에 담은 모션이 없습니다</h2><p>카드의 별을 누르면 여기에서 모아 볼 수 있습니다.</p></>:
          <><SearchX/><h2>일치하는 모션이 없습니다</h2><p>검색어나 분류를 변경해 보세요.</p></>}
        <button className="secondary" onClick={()=>change({...defaults,theme})}><RotateCcw size={15}/>모든 모션 보기</button>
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
