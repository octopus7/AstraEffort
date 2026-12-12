import {createRenderer} from './render.js'
import {move,spawn,presets,clamp} from './walk.js'
import {soundscape} from './sound.js'

const $=id=>document.getElementById(id)
const canvas=$('station')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const coarse=matchMedia('(pointer: coarse)').matches

async function boot(){
  const app=await createRenderer(canvas,window.stationAssets)
  const sound=soundscape()
  const locationFor=i=>{
    const start=spawn(i)
    if(!i&&innerWidth/innerHeight<.64)start.z=10.42
    return start
  }
  let view=locationFor(0),targetZoom=view.zoom
  let last=0,elapsed=0,walking=0,dx=0,dz=0,stickX=0,stickZ=0,stickId=null
  let frame=0,lastDraw=0,dirty=true,active=null,idle=0,fading=0,hint=0
  const keys=new Set(),pointers=new Map()
  const wake=()=>{
    document.body.classList.remove('idle')
    clearTimeout(idle)
    if(!active)idle=setTimeout(()=>document.body.classList.add('idle'),4800)
  }
  function dismissHint(){
    clearTimeout(hint)
    $('hint').style.opacity=0
  }
  function menu(which=null){
    active=which===active?null:which
    for(const [id,btn] of [['places','views'],['help','guide']]){
      $(id).hidden=active!==id
      $(btn).setAttribute('aria-expanded',String(active===id))
    }
    if(active){stop();dismissHint()}
    wake()
  }
  function reset(i){
    stop()
    menu()
    dismissHint()
    canvas.focus({preventScroll:true})
    clearTimeout(fading)
    if(!reduced)$('blink').classList.add('active')
    fading=setTimeout(()=>{
      view=locationFor(i);targetZoom=view.zoom
      dirty=true
      $('blink').classList.remove('active')
    },reduced?0:156)
  }
  for(const [i,p] of presets.entries()){
    const btn=document.createElement('button')
    btn.type='button'
    btn.textContent=p.title
    const kbd=document.createElement('kbd')
    kbd.textContent=i+1
    btn.append(kbd)
    btn.addEventListener('click',()=>reset(i))
    $('places').append(btn)
  }
  $('views').onclick=()=>menu('places')
  $('guide').onclick=()=>menu('help')
  $('sound').onclick=async()=>{
    menu()
    try{
      const enabled=await sound.toggle()
      $('sound').setAttribute('aria-pressed',String(enabled))
      $('sound').title=enabled?'환경음 끄기 (M)':'환경음 켜기 (M)'
    }catch{
      $('sound').title='이 브라우저는 환경음을 지원하지 않습니다'
      $('sound').disabled=true
    }
  }
  $('fullscreen').hidden=!document.fullscreenEnabled
  $('fullscreen').onclick=async()=>{
    menu()
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{$('fullscreen').hidden=true}
  }
  document.addEventListener('fullscreenchange',()=>{
    $('fullscreen').setAttribute('aria-pressed',String(!!document.fullscreenElement))
    $('fullscreen').title=document.fullscreenElement?'전체 화면 종료 (F)':'전체 화면 (F)'
    app.resize();dirty=true
  })
  function aim(yaw,pitch){
    view.yaw+=yaw
    view.pitch=clamp(view.pitch+pitch,-1.43,1.43)
    dirty=true
  }
  function zoom(value){targetZoom=clamp(value,.74,2.6);dirty=true;dismissHint()}
  function clearStick(){
    stickId=null;stickX=stickZ=0
    $('stick').firstElementChild.style.transform=''
  }
  function stop(){
    clearStick()
    keys.clear()
    pointers.clear()
    dx=dz=walking=0
  }
  function pad(e){
    const rect=$('stick').getBoundingClientRect()
    const x=e.clientX-rect.left-rect.width/2,z=e.clientY-rect.top-rect.height/2
    const d=Math.max(32,Math.hypot(x,z))
    stickX=x/d;stickZ=z/d
    $('stick').firstElementChild.style.transform='translate('+stickX*31+'px,'+stickZ*31+'px)'
  }
  $('stick').onpointerdown=e=>{
    if(stickId!==null)return
    menu()
    dismissHint()
    stickId=e.pointerId
    $('stick').setPointerCapture(stickId)
    pad(e)
  }
  $('stick').onpointermove=e=>{if(e.pointerId===stickId)pad(e)}
  $('stick').onlostpointercapture=$('stick').onpointercancel=$('stick').onpointerup=e=>{if(e.pointerId===stickId)clearStick()}
  canvas.onpointerdown=e=>{
    if(e.button!==0||pointers.size>1)return
    menu()
    dismissHint()
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,[e.clientX,e.clientY])
  }
  function distance(){
    const [a,b]=pointers.values()
    return Math.max(4,Math.hypot(a[0]-b[0],a[1]-b[1]))
  }
  canvas.onpointermove=e=>{
    const last=pointers.get(e.pointerId)
    if(!last)return
    const x=e.clientX,y=e.clientY
    const pinch=pointers.size===2?distance():0
    pointers.set(e.pointerId,[x,y])
    if(pinch)zoom(targetZoom*distance()/pinch)
    else{
      const gain=Math.min(.0055,2.35/Math.min(innerWidth*1.15,innerHeight))/view.zoom
      aim((last[0]-x)*gain,(y-last[1])*gain)
    }
  }
  canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey)return
    e.preventDefault()
    zoom(targetZoom*Math.exp(-clamp(e.deltaY,-152,152)*.00145))
    wake()
  },{passive:false})
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return
    const c=e.code
    if(['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(c))e.preventDefault()
    if(e.repeat)return
    if(c==='KeyH'||c==='Escape'){
      if(c==='KeyH')$('overlay').hidden=!$('overlay').hidden
      else $('overlay').hidden=false
      menu();canvas.focus()
      return
    }
    if(c==='KeyR')reset(0)
    else if(/^Digit[1-5]$/.test(c))reset(Number(c.at(-1))-1)
    else if(c==='KeyF'&&!$('fullscreen').hidden)$('fullscreen').click()
    else if(c==='KeyM')$('sound').click()
    else if(c==='Slash'){$('overlay').hidden=false;menu('help')}
    else if(c==='Equal'||c==='NumpadAdd')zoom(targetZoom*1.18)
    else if(c==='Minus'||c==='NumpadSubtract')zoom(targetZoom/1.18)
    else if(['KeyW','KeyS','KeyD','KeyA','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(c)){
      if(active)menu()
      keys.add(c);dismissHint()
    }
  })
  window.onkeyup=e=>keys.delete(e.code)
  window.onblur=stop
  window.addEventListener('resize',()=>{
    if(view.x===0&&(view.z===10.42||view.z===presets[0].z))view.z=locationFor(0).z
    dirty=true
  })
  document.addEventListener('visibilitychange',()=>{stop();last=0;dirty=true})
  window.addEventListener('pointermove',wake)
  $('controls').onfocusin=wake
  const key=name=>Number(keys.has(name))
  let slow=0,quick=0,quality=1
  function tick(now){
    const delta=last?now-last:16,dt=clamp(delta*.001,0,.052)
    last=now
    elapsed+=dt
    let speed=0
    if(!active){
      const turn=1.58*dt/view.zoom
      const yaw=key('ArrowRight')-key('ArrowLeft'),pitch=key('ArrowUp')-key('ArrowDown')
      if(yaw||pitch)aim(yaw*turn,pitch*turn)
      const a=key('KeyD')-key('KeyA')+stickX,b=key('KeyS')-key('KeyW')+stickZ
      const vel=(key('ShiftLeft')||key('ShiftRight')?4.45:2.21)/Math.max(1,Math.hypot(a,b))
      const k=1-Math.exp(-15*dt)
      dx+=(a*vel-dx)*k;dz+=(b*vel-dz)*k
      if(Math.hypot(dx,dz)>.009){
        const sin=Math.sin(view.yaw),cos=Math.cos(view.yaw)
        const x0=view.x,z0=view.z
        move(view,(cos*dx-sin*dz)*dt,(sin*dx+cos*dz)*dt)
        speed=Math.hypot(view.x-x0,view.z-z0)/Math.max(.00001,dt)
        walking+=speed*dt
        dirty=true
      }
      if(Math.abs(targetZoom-view.zoom)>.0001){
        view.zoom+=(targetZoom-view.zoom)*(reduced?1:1-Math.exp(-16*dt))
        dirty=true
      }
    }
    const moving=dirty||pointers.size||keys.size
    if(moving||(!reduced&&now-lastDraw>65)){
      const bob=reduced?0:.012*Math.sin(walking*8)*Math.min(speed,1)
      app.draw({...view,y:view.y+bob},reduced?0:elapsed)
      lastDraw=now;dirty=false
      sound.update(view,speed)
      if(moving&&frame>18&&delta<130){
        slow=delta>35?slow+1:Math.max(slow-1,0)
        quick=delta<19?quick+1:0
        if(slow>16&&quality>.63){quality-=.13;app.quality(quality);slow=0;dirty=true}
        if(quick>160&&quality<.96){quality=Math.min(quality+.13,1);app.quality(quality);quick=0;dirty=true}
      }
    }
    frame++
    requestAnimationFrame(tick)
  }
  tick(performance.now())
  $('loading').hidden=true
  $('overlay').hidden=false
  hint=setTimeout(dismissHint,4600)
  wake()
}
boot().catch(err=>{
  console.error(err)
  $('loading').textContent='3D 화면을 불러올 수 없습니다. WebGL 2와 하드웨어 가속을 지원하는 브라우저에서 다시 열어 주세요.'
})
