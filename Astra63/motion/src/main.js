import * as T from 'three'
import { addResidences } from './residences.js'
import { addGardens } from './gardens.js'
import { addStreetProps } from './streetProps.js'
import { addRoad } from './road.js'
import { loadSurfaces, lightStreet, finish } from './light.js'
import { horizon,footShadows,cameraClearance } from './world.js'
import { createAthlete } from './athlete.js'
import { Walker,dt,forward,right,trials,trialInput,trialOffset } from './motion.js'
import { FootReport,drawMap,overlay } from './inspect.js'
import { terrain } from './terrain.js'

const el=id=>document.getElementById(id)
const progress=(n,label)=>{
  document.querySelector('progress').value=n
  document.querySelector('#loading p').textContent=label
}
const frame=()=>new Promise(res=>requestAnimationFrame(res))

async function start(){
  const canvas=el('world')
  const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.13,350)
  const tex=loadSurfaces()
  await frame()
  addResidences(scene)
  progress(1,'거리와 정원을 만들고 있습니다…')
  await frame()
  const obstacles=[...addGardens(scene),...addStreetProps(scene)]
  const clearCamera=cameraClearance(obstacles)
  addRoad(scene,await tex)
  horizon(scene)
  const athlete=createAthlete(scene),shadow=footShadows(scene),debug=overlay(scene)
  progress(2,'하늘과 반사광을 계산하고 있습니다…')
  await frame()
  const light=await lightStreet(renderer,scene,obstacles)
  const post=finish(renderer,camera,light.floating)
  progress(3,'첫걸음을 준비하고 있습니다…')
  const fit=()=>{
    const ratio=Math.min(devicePixelRatio,1.75,Math.sqrt(2650000/(innerWidth*innerHeight)))
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth,innerHeight,false)
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<.85?59:48
    camera.updateProjectionMatrix()
    post.resize(canvas.width,canvas.height)
  }
  fit()
  window.addEventListener('resize',fit)

  let walker=new Walker(obstacles),report=new FootReport()
  let test=null,paused=false,rate=1,alternate=false,trialSpeed=3.6,extra=0,view=0
  let yaw=-.072, pitch=.134, zoom=3.82, shoulder=.43
  let drag=null,hints,stick=new T.Vector2(),touchRun=false,lastMap=-5
  const pivot=new T.Vector3()
  const keys=new Set()
  const presets=[[-.072,.134,3.82,.43,'기본 시점'],[Math.PI*.5,.05,3.78,0,'측면 시점'],[Math.PI,.09,3.65,0,'정면 시점'],[0,.86,4.6,0,'높은 시점']]
  function notify(text){
    clearTimeout(hints);el('toast').textContent=text
    el('toast').classList.add('visible')
    hints=setTimeout(()=>el('toast').classList.remove('visible'),1500)
  }
  function cameraMode(id,announce=true){
    view=id
    const preset=presets[view]
    ;[yaw,pitch,zoom,shoulder]=preset
    if(announce)notify(preset[4])
  }
  function panel(show){
    el('panel').hidden=!show
    el('lab').setAttribute('aria-expanded',show)
  }
  function freeze(on){
    paused=on
    el('pause').textContent=on?'계속 재생':'일시정지'
  }
  function toggleRate(){
    rate=rate===1?.25:1
    el('slow').setAttribute('aria-pressed',rate<1)
    el('rate').textContent=rate===1?'1.0×':'0.25×'
    notify(rate===1?'기본 속도':'슬로 모션  ·  ¼ 배속')
  }
  function stopTest(){
    test=null
    document.querySelectorAll('#tests button').forEach(b=>b.classList.remove('on'))
    document.querySelector('#trace div').style.width='0'
  }
  function reset(home=true){
    keys.clear();stick.set(0,0)
    walker=new Walker(obstacles)
    report=new FootReport()
    freeze(false);stopTest()
    if(home)cameraMode(0,false)
    pivot.copy(walker.p)
    lastMap=-5
    extra=0
  }
  function doTest(id) {
    reset(false);panel(true)
    const offset=trialOffset(trialSpeed,alternate)
    test={id,offset,duration:trials[id].end+offset,finished:false,stance:''}
    document.querySelector('#tests [data-id="'+id+'"]').classList.add('on')
  }
  el('slow').onclick=toggleRate
  el('view').onclick=()=>cameraMode((view+1)%presets.length)
  el('lab').onclick=()=>panel(el('panel').hidden)
  el('close').onclick=()=>panel(false)
  el('pause').onclick=()=>freeze(!paused)
  el('one').onclick=()=>{freeze(true);extra+=2}
  el('mirror').onclick=()=>{
    alternate=!alternate
    el('mirror').setAttribute('aria-pressed',alternate)
    if(test)doTest(test.id)
  }
  const speedChoices=document.querySelectorAll('[data-speed]')
  for (const choice of speedChoices)choice.onclick=()=>{
    trialSpeed=Number(choice.dataset.speed)
    for(const b of speedChoices)b.setAttribute('aria-pressed',b===choice)
    if(test)doTest(test.id)
  }
  el('capture').onclick=()=>{
    // Read the freshly rendered framebuffer, before the browser clears it.
    post.render(scene)
    canvas.toBlob(blob=>{
      if(!blob){notify('장면을 저장할 수 없습니다');return}
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob)
      link.download='Orange-Grove-'+walker.state+'-'+Date.now()+'.jpg'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    },'image/jpeg',.96)
  }
  el('reset').onclick=()=>reset()
  for (const b of document.querySelectorAll('[data-id]'))b.onclick=()=>doTest(+b.dataset.id)
  const hotkeys={
    Tab:'lab',KeyC:'view',KeyT:'slow',KeyR:'reset',KeyP:'pause',Period:'one',KeyK:'capture',
    Digit1:'[data-id="0"]',Digit2:'[data-id="1"]',Digit3:'[data-id="2"]'
  }
  const movement=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Space','ShiftLeft','ShiftRight']
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(e.code in hotkeys||movement.includes(e.code))e.preventDefault()
    if(e.repeat)return
    if(import.meta.env.DEV && e.code==='KeyB'){
      import('../tools/cover.js').then(({renderCover})=>
        renderCover({renderer,camera,scene,post,athlete,light,shadow,debug,fit}))
    }
    if(e.code==='KeyH')el('hud').hidden=!el('hud').hidden
    else if(e.code==='Escape'){panel(false);el('hud').hidden=false}
    else if(e.code in hotkeys){
      const name=hotkeys[e.code]
      if(e.code==='Tab'||e.code.startsWith('Digit'))el('hud').hidden=false
      ;(name.startsWith('[')?document.querySelector(name):el(name)).click()
    }else if(movement.includes(e.code)){
      keys.add(e.code)
      if(test)stopTest()
      if(paused)freeze(false)
    }
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',()=>{keys.clear();stick.set(0,0);drag=null})
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId}}
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return
    yaw-=(e.clientX-drag.x)*.0055
    pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*.004,-.21,1.25)
    drag.x=e.clientX;drag.y=e.clientY
  }
  canvas.onpointerup=canvas.onpointercancel=()=>drag=null
  canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.00085),1.9,7.2)}
  const pad=el('stick')
  function analog(e){
    if(!pad.hasPointerCapture(e.pointerId))return
    const r=pad.getBoundingClientRect()
    stick.set(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2).multiplyScalar(1/40).clampLength(0,1)
    pad.firstElementChild.style.transform='translate('+stick.x*40+'px,'+stick.y*40+'px)'
  }
  pad.onpointerdown=e=>{stopTest();freeze(false);pad.setPointerCapture(e.pointerId);analog(e)}
  pad.onpointermove=analog
  pad.onpointerup=pad.onpointercancel=()=>{stick.set(0,0);pad.firstElementChild.style.transform=''}
  el('touchRun').onclick=()=>{touchRun=!touchRun;el('touchRun').setAttribute('aria-pressed',touchRun)}
  const has=(a,b)=>Number(keys.has(a)||keys.has(b))
  function input(){
    const x=has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')+stick.x
    const y=has('KeyW','ArrowUp')-has('KeyS','ArrowDown')-stick.y
    const speed=keys.has('Space')?6:has('ShiftLeft','ShiftRight')||touchRun?3.6:1.4
    return forward(yaw).multiplyScalar(y).addScaledVector(right(yaw),x).clampLength(0,1).multiplyScalar(speed)
  }
  function simulate() {
    if(test?.finished)return
    if(test && !test.stance && walker.time>=trials[test.id].curve[1][0]+test.offset)
      test.stance=walker.feet[0].air?'오른발':'왼발'
    walker.step(test?trialInput(test.id,walker.time,test.offset,trialSpeed):input())
    if(test||!el('panel').hidden)report.sample(walker)
    else report.previous.clear()
    if(test && walker.time>=test.duration)test.finished=true
  }
  function updateHUD(now){
    if(el('hud').hidden)return
    const speed=walker.speed.toFixed(1)
    if(el('speed').textContent!==speed)el('speed').textContent=speed
    const action=paused?'PAUSED':walker.state.toUpperCase()
    if(el('state').textContent!==action)el('state').textContent=action
    if(now-lastMap>48){drawMap(el('map'),walker,yaw,obstacles);lastMap=now}
    if(el('panel').hidden)return
    for(const [i,id] of ['left','right'].entries()){
      const f=walker.feet[i]
      el(id).textContent=f.air?'공중':f.pitch<-.12?'발끝':f.pitch>.095?'뒤꿈치':'접지'
    }
    el('distance').textContent=walker.travel.toFixed(1)+' m'
    const stat='미끄러짐 '+(report.slip*1000).toFixed(1)+' mm · 관통 '+(report.sink*1000).toFixed(1)+' mm'
    if(test) {
      document.querySelector('#trace div').style.width=Math.min(100,100*walker.time/test.duration)+'%'
      const label=test.finished?'완료':walker.time.toFixed(2)+'초'
      el('report').textContent=label+(test.stance?' · '+test.stance+' 지지':'')+'  /  '+stat
    } else el('report').textContent=report.samples?stat:'동작을 선택하거나 직접 움직여 보세요.'
  }
  let panelOffset=0
  function look(h) {
    const w=walker
    pivot.x=T.MathUtils.damp(pivot.x,w.p.x,9,h)
    pivot.z=T.MathUtils.damp(pivot.z,w.p.z,9,h)
    pivot.y=T.MathUtils.damp(pivot.y,w.baseY,12,h)
    const target=pivot.clone().addScaledVector(right(yaw),shoulder*Math.min(1,camera.aspect))
    const compact=innerWidth<=560 && innerHeight>570 && !el('panel').hidden && !el('hud').hidden
    panelOffset=T.MathUtils.damp(panelOffset,compact?.43:0,10,h)
    target.y+=1.06-panelOffset
    const offset=forward(yaw).multiplyScalar(-zoom*Math.cos(pitch))
    offset.y=zoom*Math.sin(pitch)
    camera.position.copy(target).add(offset)
    const p=camera.position
    clearCamera(p,target,w,h)
    p.y=Math.max(p.y,terrain(p.x,p.z)+.28)
    camera.lookAt(target)
  }
  let previous=0,accumulator=0
  function tick(now){
    const elapsed=previous?Math.min(.1,(now-previous)/1000):0
    previous=now
    accumulator+=paused?0:elapsed*rate
    while(accumulator>=dt){simulate();accumulator-=dt}
    while(extra>0){simulate();extra--}
    look(elapsed)
    athlete.update(walker)
    light.update(walker.p)
    shadow(walker)
    debug(walker,el('debug').checked&&!el('hud').hidden)
    updateHUD(now)
    post.render(scene)
  }
  reset()
  await frame()
  tick(0)
  el('hud').hidden=false
  el('loading').hidden=true
  renderer.setAnimationLoop(tick)
}
start().catch(error=>{
  console.error(error)
  progress(0,'장면을 열 수 없습니다. WebGL 2 지원을 확인해 주세요.\n'+error.message)
})
