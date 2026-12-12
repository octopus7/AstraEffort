import {length,gates,carState,drive,format,smooth} from './physics'
import {navigatorPanel} from './navigation'
import {paceRecorder,direction,gapText,millis} from './pace'
import {createScene} from './scene'
import {synth,rpm} from './sound'
import {recorder} from './replay'
import {medals,rank,target} from './medals'
import {paints} from './paints'
const $=id=>document.getElementById(id)
const visible=(id,yes)=>$(id).toggleAttribute('hidden',!yes)
const label=(id,text)=>{
  const el=$(id),s=String(text)
  if(el.textContent!==s)el.textContent=s
}
const audio=synth()
let scene
try{ scene=createScene($('world')) }catch(error){
  label('loading','WebGL 2 is required. Enable graphics acceleration and reload.')
  throw error
}
let c=carState(),mode='home',previous='',count=0,view=0,clock=0,until=0,resuming=false
let storage
try{storage=window.localStorage}catch{}
const pace=paceRecorder(storage),replay=recorder(storage,pace.best)
const paintKey='orbit-rally.livery'
let colorIndex=-1
function selectPaint(i,save=true){
  if(i===colorIndex)return
  colorIndex=i
  const p=paints[i]
  scene.repaint(p)
  label('paintName',p[0]+' '+p[1])
  options.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
  if(save)try{storage.setItem(paintKey,p[0])}catch{}
}
const options=paints.map(([num,name,body,roof,trim],i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label',b.title=num+' '+name)
  b.style.cssText='--coat:'+body+';--stripe:'+roof+';--trim:'+trim
  b.onclick=e=>{selectPaint(i);if(e.detail)b.blur()}
  $('paints').append(b)
  return b
})
let savedColor
try{savedColor=storage.getItem(paintKey)}catch{}
selectPaint(Math.max(0,paints.findIndex(p=>p[0]===savedColor)),false)
const keys={left:0,right:0,up:0,down:0,hand:0}
const pressed=new Set(),touches=new Map()
const touchBtns=[...document.querySelectorAll('[data-key]')]
const binds={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'down',ArrowDown:'down',KeyW:'up',ArrowUp:'up',Space:'hand'}
function input(){
  const t=[...touches.values()]
  for(const k in keys)keys[k]=+(t.includes(k)||[...pressed].some(code=>binds[code]===k))
  if(t.includes('hand'))keys.up=1
  for(const b of touchBtns)b.classList.toggle('active',t.includes(b.dataset.key))
}
function clear(){pressed.clear();touches.clear();input()}
let currentGoal
function goal(){
  if(currentGoal&&c.t*1000<currentGoal.ms)return
  const next=target(pace.best,c.t)
  if(currentGoal===next)return
  currentGoal=next
  visible('goal',!!next)
  if(next){
    $('goal').style.color=next.color
    label('goalTime',next.name+'  '+format(next.ms/1000))
  }
}
function state(next){
  mode=next
  audio.state(next)
  document.body.dataset.mode=mode
  const run=next==='run'||next==='count'
  visible('home',next==='home')
  visible('hud',run)
  if(run)visible('speed',view>.61)
  visible('panel',!run&&next!=='home')
  visible('stop',run)
  visible('ghost',run&&replay.available)
  document.querySelector('nav').hidden=!run&&next!=='home'
  label('pb',format(pace.best))
  if(next==='home'){
    const top=medals[rank(pace.best)-1]
    label('bestCaption',top?top.name+' best':pace.best?'Personal best':'Bronze target')
    label('best',format(pace.best??medals[0].ms/1000))
    $('record').style.color=top?.color??(pace.best?'white':medals[0].color)
    $('record').querySelector('use').setAttribute('href',top||!pace.best?'#medal':'#clock')
  }
  document.activeElement?.blur()
  if(run)return
  clear()
  if(next==='home')return
  visible('award',false)
  $('rankLine').style.color=''
  const help=next==='help',pause=next==='pause'
  visible('guide',help);visible('results',next==='finish')
  visible('limits',pause)
  if(pause)$('limits').innerHTML=medals.map((m,i)=>
    '<div style="color:'+m.color+'"><svg><use href="#medal"/></svg>'+m.name+'<b>'+format(m.ms/1000)+'</b><span>'+(rank(pace.best)>i?'✓':'')+'</span></div>').join('')
  visible('menu',!help);visible('restart',pause)
  label('caption',help?'Orbit Rally':'Ember Pass  /  Time Trial')
  label('modalTitle',help?'Controls':pause?'Paused':'Finish!')
  label('accept',help?'Back':pause?'Resume':'Race again')
}
function home(){c=carState();view=0;state('home')}
function start(){
  resuming=false
  audio.unlock();clear();c=carState();count=3.45;view=0;until=0;pace.reset();replay.reset()
  currentGoal=null;state('count');hud();audio.note(440)
}
function pause(){
  if(mode==='pause'){resuming=true;state(previous)}
  else if(mode==='run'||mode==='count'){previous=mode;state('pause')}
}
function accept(){
  if(mode==='pause')pause()
  else if(mode==='help')home()
  else if(mode==='home'||mode==='finish')start()
}
function split(mark){
  label('signal','Split '+mark)
  label('crossing',format(c.marks[mark-1]))
  const diff=pace.delta(gates[mark-1])
  label('difference',diff===null?'':gapText(diff))
  $('difference').dataset.gap=direction(diff)
  until=c.t+2.1
  audio.note(620)
}
function finish(){
  const rows=$('splits')
  rows.replaceChildren()
  rows.parentNode.classList.toggle('first',pace.delta(length)===null)
  c.marks.forEach((t,i)=>{
    const row=rows.insertRow(),diff=pace.delta(gates[i])
    const leg=millis(t)-millis(c.marks[i-1]||0)
    row.insertCell().textContent=i===3?'Finish':'Split '+(i+1)
    row.insertCell().textContent=format(leg/1000)
    row.insertCell().textContent=format(t)
    const gap=row.insertCell()
    if(diff===null&&pace.best)gap.textContent='—'
    if(diff!==null){
      gap.textContent=gapText(diff)
      gap.dataset.gap=direction(diff)
    }
  })
  // Save after building the table, so a new record compares to the previous run.
  const isBest=pace.save(c.t,!replay.available)
  replay.save(c.t,isBest,pace.best)
  label('final',format(c.t))
  label('resultBest',isBest?'New personal best':'Personal best   '+format(pace.best))
  state('finish')
  const level=rank(c.t),award=medals[level-1],next=medals[level]
  visible('award',!!award)
  $('rankLine').style.color=award?.color??'white'
  label('modalTitle',award?award.name+' medal':'Finish!')
  label('nextMedal',next?((millis(c.t)-next.ms)/1000).toFixed(3)+'s to '+next.name+'  ·  '+format(next.ms/1000):'All four medals earned')
  audio.note(660)
}
$('accept').onclick=accept
$('menu').onclick=home
$('controls').onclick=()=>state('help')
$('start').onclick=$('restart').onclick=start
$('stop').onclick=pause
function icon(id,name,text){
  $(id).querySelector('use').setAttribute('href','#'+name)
  $(id).setAttribute('aria-label',text)
  $(id).title=text
}
function toggleSound(){
  const on=audio.toggle()
  icon('sound',on?'speaker':'muted',on?'Mute':'Unmute')
}
$('sound').onclick=toggleSound
function ghostButton(){
  const on=replay.enabled
  $('ghost').setAttribute('aria-pressed',String(on))
  icon('ghost','rival',on?'Hide best ghost (G)':'Show best ghost (G)')
}
function toggleGhost(){
  if(!replay.available)return
  replay.toggle();ghostButton()
  $('ghost').blur()
}
$('ghost').onclick=toggleGhost
ghostButton()
visible('fullscreen',document.fullscreenEnabled)
$('fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()}catch{}
}
document.onfullscreenchange=()=>icon('fullscreen',document.fullscreenElement?'restore':'full',document.fullscreenElement?'Exit full screen':'Full screen')
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if((e.code==='Enter'||e.code==='Space')&&document.activeElement?.tagName==='BUTTON'){
    if(e.code!=='Space'||(mode!=='run'&&mode!=='count'))return
    document.activeElement.blur()
  }
  if(mode==='home'&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){
    e.preventDefault()
    if(!e.repeat)selectPaint((colorIndex+(e.code==='ArrowRight'?1:-1)+paints.length)%paints.length)
    document.activeElement?.blur()
    return
  }
  if(e.code in binds){e.preventDefault();pressed.add(e.code);input()}
  if(e.repeat)return
  if(e.code==='Enter')accept()
  if(e.code==='KeyM')toggleSound()
  if(e.code==='KeyG'&&(mode==='count'||mode==='run'))toggleGhost()
  if(e.code==='KeyR'&&mode!=='home'&&mode!=='help')start()
  if(e.code==='Escape'||e.code==='KeyP'){
    if(mode==='help'||mode==='finish')home();else pause()
  }
})
addEventListener('keyup',e=>{pressed.delete(e.code);input()})
function blur(){clear();if(mode==='run'||mode==='count')pause()}
addEventListener('blur',blur)
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
for(const b of touchBtns){
  b.onpointerdown=e=>{
    e.preventDefault();b.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,b.dataset.key);input()
  }
  b.onpointermove=e=>{
    if(!touches.has(e.pointerId))return
    const now=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]')
    if(now&&now.parentElement===b.parentElement&&touches.get(e.pointerId)!==now.dataset.key){
      touches.set(e.pointerId,now.dataset.key);input()
    }
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{touches.delete(e.pointerId);input()}
}
document.oncontextmenu=e=>e.preventDefault()
const radar=navigatorPanel()
function hud(){
  const k=Math.round(c.v*3.6)
  label('elapsed',format(c.t));label('kph',String(k).padStart(3,'0'))
  const gear=Math.min(6,1+Math.floor(k/32)),gas=keys.up&&!keys.down?1:0
  const rev=rpm(k,gear,gas)
  label('gear',gear)
  $('rpm').setAttribute('width',9*Math.ceil(rev*10))
  audio.tick(c,gear,rev,gas)
  const burst=c.boost>0,sliding=c.drift>.1||c.charge>0,loose=c.off>.33
  const state=burst?(c.gas?'Boost':'Accelerate'):loose?'Off track':c.charge>=1?'Release':sliding?'Drift':''
  visible('driftInfo',!!state);label('driftState',state)
  $('speed').dataset.status=burst?'boost':loose?'loose':sliding&&c.charge<1?'drift':''
  $('rev').setAttribute('stroke-dasharray',Math.max(1.2,Math.min(100,100*k/224))+' 100')
  $('charge').style.transform='scaleX('+(burst?c.boost/1.09:loose?1:c.charge)+')'
  label('dist',((length-c.s)/1000).toFixed(2)+' km left')
  $('fill').style.transform='scaleX('+c.s/length+')'
  goal()
  const delta=pace.live()
  visible('pace',delta!==null)
  if(delta!==null){
    const ms=Math.sign(delta)*Math.round(Math.abs(delta)/10)*10
    label('gap',gapText(ms,2))
    const relation=direction(ms)
    if($('pace').dataset.gap!==relation){
      $('pace').dataset.gap=relation
      label('relation',relation)
    }
  }
  const inSplit=c.t<until
  $('cue').classList.toggle('split',inSplit)
  if(!inSplit)label('signal',mode==='count'?Math.min(3,Math.ceil(count)):c.t<.84?'Go!':'')
  radar(c,replay.car)
}
let last=performance.now(),accumulator=0,firstRender=true
const dt=1/120
function frame(now){
  // No animation callback is guaranteed while a tab is hidden. Preserve the
  // fractional physics tick and rebase on the first visible frame.
  const seconds=mode==='pause'||resuming?0:Math.max(0,Math.min(.1,(now-last)*.001))
  resuming=false
  last=now
  clock+=seconds
  accumulator+=seconds
  while(accumulator>=dt){
    accumulator-=dt
    if(mode==='count'){
      const n=Math.ceil(count)
      count-=dt
      view=smooth((3.45-count)/1.4)
      if(count<=0){state('run');audio.note(880)}
      else if(n<=3&&Math.ceil(count)<n)audio.note(440)
    }else if(mode==='run'){
      const mark=drive(c,keys,dt)
      replay.step(keys,dt)
      pace.sample(c)
      scene.sample(c,dt)
      if(mark===4)finish()
      else if(mark)split(mark)
    }
  }
  if(mode==='count')visible('speed',view>.61)
  if(mode==='run'||mode==='count')hud()
  scene.show(c,view,mode==='run'?seconds:0,clock,mode==='pause'||mode==='help'||mode==='finish',mode==='run'?replay.car:null)
  if(firstRender){visible('loading',false);firstRender=false}
  requestAnimationFrame(frame)
}
home();requestAnimationFrame(frame)
