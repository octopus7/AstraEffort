import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import {
  Bone, ChevronLeft, ChevronRight, Download, Loader2, Mouse, Pause, Play,
  Repeat2, RotateCcw, StepBack, StepForward, X, ZoomIn, Route
} from 'lucide-react'
import type { Angle } from './framing'
import { schools, type Entry } from './catalog'
import { EffectButton, icons, palette, Speed, StarButton } from './controls'
import { useLab } from './state'
import type { Player, Studio } from './studio'
import {paths,partnerPaths,type Path} from './guides'
import {reach} from './loadout'

function SaveClip({entry}:{entry:Entry}) {
  const [status,setStatus]=useState<'idle'|'saving'|'error'>('idle')
  async function download(){
    setStatus('saving')
    try {
      const {exportGlb}=await import('./export')
      const buffer=await exportGlb([entry])
      const url=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}))
      const a=document.createElement('a')
      a.href=url
      a.download=entry.code+'-'+entry.id+'.glb'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(url),30000)
      setStatus('idle')
    } catch(error) {
      console.error(error)
      setStatus('error')
    }
  }
  return <button className="primary save" disabled={status==='saving'} onClick={download}
    title={entry.partner?'두 인물과 동작을 하나의 GLB에 저장합니다.':'캐릭터와 장비, 60fps 애니메이션을 저장합니다. 무대와 이펙트는 제외됩니다.'}>
    {status==='saving'?<Loader2 size={16} className="spin"/>:<Download size={16}/>}
    {status==='error'?'다시 시도':status==='saving'?'변환 중':'GLB 저장'}
  </button>
}

interface Props {entry:Entry; list:Entry[]; studio?:Studio}
const angles:Record<Angle,string>={default:'시점 초기화',front:'정면',side:'측면',back:'후면'}
const close=()=>useLab.setState({active:''})
const fps=60

export function Inspector({entry,list,studio}:Props) {
  const dialog=useRef<HTMLDialogElement>(null)
  const canvas=useRef<HTMLCanvasElement>(null)
  const scrub=useRef<HTMLInputElement>(null)
  const stamp=useRef<HTMLOutputElement>(null)
  const frame=useRef<HTMLElement>(null)
  const markers=useRef<HTMLDivElement>(null)
  const [,refresh]=useReducer((n:number)=>n+1,0)
  const player=useMemo<Player>(()=>{
    const {compare,playing,speed}=useLab.getState()
    return {
    paused:compare?!playing:matchMedia('(prefers-reduced-motion: reduce)').matches, repeat:true, speed,
    time:compare?(studio?.progress??0)*entry.duration:0, bones:false, path:'off',
    update(time){
      const progress=time/entry.duration
      if(scrub.current){
        scrub.current.value=String(progress)
        scrub.current.style.setProperty('--progress',progress*100+'%')
      }
      if(stamp.current) stamp.current.value=time.toFixed(2)
      if(frame.current) frame.current.textContent=String(Math.round(time*fps)).padStart(3,'0')+' F'
      if(markers.current){
        const i=entry.markers.filter(marker=>marker.at<=progress+1e-7).length-1
        const nodes=markers.current.children
        for(let k=0;k<nodes.length;k++) nodes[k].classList.toggle('current',k===i)
      }
      if(this.paused&&time===entry.duration) refresh()
    },
  }},[entry,studio])

  useLayoutEffect(()=>{
    const d=dialog.current!
    d.showModal()
    return ()=>d.close()
  },[])
  useLayoutEffect(()=>{
    player.update(player.time)
    if(!studio){ player.paused=true; return }
    return studio.inspect(canvas.current!,entry,player)
  },[entry,player,studio])

  const index=list.indexOf(entry)
  const canChange=list.length>1||(index<0&&list.length>0)
  function navigate(dir:number){
    if(!canChange) return
    const next=index<0?(dir>0?0:list.length-1):(index+dir+list.length)%list.length
    useLab.setState({active:list[next].id})
  }
  function update(patch:Partial<Player>){
    Object.assign(player,patch)
    refresh()
    studio?.wake()
  }
  function toggle(){
    if(player.paused&&player.time>=entry.duration) player.time=0
    update({paused:!player.paused})
  }
  function seek(time:number){
    update({paused:true,time:Math.min(entry.duration,Math.max(0,time))})
    player.update(player.time)
  }
  function step(delta:number){
    const f=player.time*fps
    seek(((delta<0?Math.ceil(f-1e-6):Math.floor(f+1e-6))+delta)/fps)
  }
  useEffect(()=>{
    function key(e:KeyboardEvent) {
      if(e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLSelectElement) return
      if(e.code==='Space'){ if(!e.repeat) toggle() }
      else if(e.key===','||e.key==='.') step(e.key===','?-1:1)
      else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        if(e.target===scrub.current) step(e.key==='ArrowLeft'?-1:1)
        else navigate(e.key==='ArrowLeft'?-1:1)
      }
      else if(e.key==='Home') seek(0)
      else if(e.key==='End') seek(entry.duration)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  })
  const Icon=icons[entry.group]
  const error=useLab(s=>s.error)
  return <dialog ref={dialog} aria-labelledby="clip-title" onCancel={close}
    onClick={e=>{if(e.target===dialog.current)close()}} style={palette(entry)}>
    <div className="inspector">
      <div className="detail-header">
        <span className="code">{entry.code}{entry.partner&&<span className="pair-tag">2인</span>}</span>
        <div><h2 id="clip-title">{entry.title}</h2><p lang="en">{entry.en}</p></div>
        <span className="kind"><Icon size={15}/>{schools[entry.group].label}</span>
        <StarButton entry={entry}/>
        <button className="icon-button close" aria-label="닫기" title="닫기 (Esc)" onClick={close}><X size={22}/></button>
      </div>
      <div className="viewport">
        <canvas ref={canvas} width={1} height={1} aria-label={entry.title+' 3D 미리보기'}/>
        {error&&<span className="warning">{error}</span>}
        <div className="views">
          {(Object.keys(angles) as Angle[]).map(k=><button key={k} onClick={()=>player.reset?.(k)}
            title={angles[k]} aria-label={angles[k]}>{k==='default'?<RotateCcw size={15}/>:angles[k]}</button>)}
        </div>
        <div className="layers">
          <label className={'trajectory'+(player.path==='off'?'':' enabled')} title="인물과 장비의 이동 경로 · 점 사이 간격은 전체 길이의 5%">
            <Route size={15}/>
            <select value={player.path} onChange={e=>update({path:e.target.value as Path})} aria-label="이동 궤적">
              {(Object.keys(paths) as (keyof typeof paths)[]).map(k=><option value={k} key={k}>
                {k==='off'&&player.path==='off'?'궤적':
                 k==='gripR'&&entry.group==='engineer'?'삽 끝':
                 k==='gripR'&&entry.group==='signals'?'오른 유도봉':
                 k==='gripL'&&entry.group==='signals'?'왼 유도봉':
                 k==='gripR'&&reach(entry.weapon,'R')?'무기 끝':
                 k==='gripL'&&reach(entry.weapon,'L')?(entry.weapon==='shield'?'방패':'왼 단검'):paths[k]}
              </option>)}
              {entry.partner&&<optgroup label={entry.partner.role}>
                {Object.entries(partnerPaths).map(([key,label])=><option key={key} value={key}>{label}</option>)}
              </optgroup>}
              {entry.partner?.radio&&<option value="radio">무전기</option>}
            </select>
          </label>
          <button title="뼈대 표시" aria-pressed={player.bones} aria-label="뼈대 표시"
            onClick={()=>update({bones:!player.bones})}><Bone size={15}/><span>뼈대</span></button>
          <EffectButton compact/>
        </div>
        {canChange&&<>
          <button className="prev nav" title="이전 모션 (←)" aria-label="이전 모션" onClick={()=>navigate(-1)}><ChevronLeft/></button>
          <button className="next nav" title="다음 모션 (→)" aria-label="다음 모션" onClick={()=>navigate(1)}><ChevronRight/></button>
        </>}
        <span className="help"><Mouse size={14}/>드래그 회전<ZoomIn size={14}/>휠 확대</span>
        <span className="frame" ref={frame}/>
      </div>
      <div className="transport">
        <div className="beats" ref={markers}>
          {entry.markers.map(({at,label},i)=><button key={i} onClick={()=>seek(at*entry.duration)}
            title={(at*entry.duration).toFixed(2)+'초'}><i/>{label}</button>)}
        </div>
        <div className="timeline">
          <input type="range" ref={scrub} min="0" max="1" step="any" defaultValue="0"
            aria-label="재생 위치" onInput={e=>seek(Number(e.currentTarget.value)*entry.duration)}/>
          <div>{entry.markers.map(({at},i)=><i key={i} style={{left:(at*100)+'%'}}/>)}</div>
        </div>
        <div className="playback">
          <button className="icon-button big-play" onClick={toggle} title="재생 / 일시정지 (Space)"
            aria-label={player.paused?'재생':'일시정지'}>
            {player.paused?<Play size={17} fill="currentColor"/>:<Pause size={17} fill="currentColor"/>}
          </button>
          <button className="icon-button" aria-label="이전 프레임" title="이전 프레임 (,)" onClick={()=>step(-1)}><StepBack size={17}/></button>
          <button className="icon-button" aria-label="다음 프레임" title="다음 프레임 (.)" onClick={()=>step(1)}><StepForward size={17}/></button>
          <button className="icon-button" aria-pressed={player.repeat} aria-label="반복 재생"
            title="반복 재생" onClick={()=>update({repeat:!player.repeat})}><Repeat2 size={18}/></button>
          <span className="time"><output ref={stamp} aria-live="off">0.00</output> / {entry.duration.toFixed(2)}s</span>
          <Speed value={player.speed} update={speed=>update({speed})}/>
          <SaveClip key={entry.id} entry={entry}/>
        </div>
      </div>
    </div>
  </dialog>
}
