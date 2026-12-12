import {missions} from './combat.js'
const $=id=>document.getElementById(id)
const icon=id=>'<svg><use href="#'+id+'"/></svg>'
const number=i=>String(i+1).padStart(2,'0')
const store='xeno-siege-02-v1'
const valid=n=>Number.isSafeInteger(n)&&n>0?n:0
function readProfile(){
  let raw
  try{raw=JSON.parse(localStorage.getItem(store))}catch{}
  const best=Object.fromEntries(missions.map((_,i)=>[i,valid(raw?.best?.[i])]))
  const profile={best,record:valid(raw?.record),mute:raw?.mute===true}
  // A checkpoint contains only completed campaign scores, never a running fight.
  const legs=raw?.checkpoint
  if(Array.isArray(legs)&&legs.length&&legs.length<missions.length&&
      legs.every((n,i)=>valid(n)&&n<=best[i]&&n<100000&&n%50===0))profile.checkpoint=legs
  return profile
}
let data=readProfile()
const points=n=>n.toLocaleString('en-US')
let campaign=null
const total=(scores=campaign)=>scores.reduce((sum,n)=>sum+n,0)
let temporary=false
function save(){
  try{localStorage.setItem(store,JSON.stringify(data));temporary=false}
  catch{temporary=true}
}
const panel=$('panel'), tool=$('audio'), full=$('fullscreen'), pause=$('pausegame')
let screen='home', level=0, controlFrom='home', loading, game, ctx
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
const sounds={
  select:[470,870,.095,.075],hover:[630,720,.045,.021],enter:[230,930,.29,.092],
  fire:[372,40,.102,.061,'sawtooth'],kill:[150,34,.165,.108,'triangle'],cast:[512,156,.27,.044,'sawtooth'],
  hurt:[125,33,.33,.125,'square'],reload:[210,70,.19,.055],ready:[500,940,.11,.06],dash:[245,44,.22,.062,'sawtooth'],
  pulse:[800,49,.58,.086,'triangle'],clear:[372,744,.33,.052],won:[440,880,.58,.096],lost:[200,40,.8,.091,'triangle'],
  warn:[560,424,.18,.036,'square'],wave:[310,619,.31,.06],ram:[230,39,.21,.074,'triangle'],
  jammed:[320,1260,.36,.065,'sine'],strike:[160,36,.27,.078,'triangle']
}
function audio(type){
  if(data.mute||!window.AudioContext) return
  if(!ctx){if(!navigator.userActivation?.hasBeenActive)return;try{ctx=new AudioContext()}catch{return}}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  if(!sounds[type])return
  const [a,b,d,v,wave='sine']=sounds[type], t=ctx.currentTime
  const src=ctx.createOscillator(),gain=ctx.createGain()
  src.type=wave
  src.frequency.setValueAtTime(a,t)
  src.frequency.exponentialRampToValueAtTime(b,t+d)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(v,t+.005)
  gain.gain.exponentialRampToValueAtTime(.0001,t+d)
  src.connect(gain).connect(ctx.destination);src.start();src.stop(t+d+.02)
}
function setTool(el,ico,title){
  el.innerHTML=icon(ico)
  el.title=title
  el.setAttribute('aria-label',title)
}
function syncSound(){setTool(tool,data.mute?'silent':'sound',data.mute?'Enable sound':'Mute sound')}
syncSound()
tool.onclick=()=>{data.mute=!data.mute;save();syncSound();audio('select')}
if(!document.fullscreenEnabled)full.hidden=true
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Full screen is unavailable in this browser.')}}
document.addEventListener('fullscreenchange',()=>setTool(full,document.fullscreenElement?'shrink':'full',document.fullscreenElement?'Exit full screen':'Full screen'))
let toast
function notify(s){
  $('alert').textContent=s;$('alert').hidden=false
  clearTimeout(toast);toast=setTimeout(()=>$('alert').hidden=true,3500)
}
for(let i=0;i<52;i++){
  const e=document.createElement('i'), r=Math.random
  e.style.cssText='left:'+r()*96+'%;top:'+(50+r()*62)+'%;width:'+(1+r()*1.6)+'px;height:'+(1+r()*5)+'px;animation-delay:-'+r()*9+'s;animation-duration:'+(3+r()*6)+'s'
  $('embers').append(e)
}
const action=(code,label,symbol,primary=false)=>'<button class="action '+(primary?'gold':'')+'" data-go="'+code+'">'+icon(symbol)+label+(primary?'<b></b>':'')+'</button>'
const back=()=>'<button class="back" data-go="back">'+icon('arrow')+'Back</button>'
const head=(a,b)=>'<span class="kicker">'+a+'</span><h2>'+b+'</h2>'
function view(name,html=''){
  screen=name
  document.body.classList.toggle('in-game',!!game)
  document.body.classList.toggle('playing',name==='play')
  $('landing').hidden=name!=='home'
  panel.hidden=$('shade').hidden=!html
  panel.innerHTML=html
  panel.scrollTop=0
  pause.hidden=name!=='play'
  $('touch').hidden=name!=='play'||!touch
  document.activeElement?.blur()
}
function syncStart(){
  const scores=data.checkpoint,start=$('start')
  start.classList.toggle('saved',!!scores)
  start.querySelector('span').innerHTML=scores?'Continue<small>'+number(scores.length)+' / '+missions[scores.length].name+' · '+points(total(scores))+' pts</small>':'Start Campaign'
  $('replay').hidden=!scores
}
syncStart()
// An older menu tab changing sound must not write an obsolete checkpoint.
window.addEventListener('storage',e=>{
  if(temporary||e.key!==store&&e.key!==null)return
  const previous=data.checkpoint
  data=readProfile()
  syncSound()
  if(screen==='home')syncStart()
  if(screen==='confirm'&&String(previous)!==String(data.checkpoint))home()
})
function home(){
  campaign=null
  if(game){game.destroy();game=null}
  syncStart()
  view('home')
}
function choose(){
  campaign=null
  view('select',head(data.record?'Campaign Best  /  '+points(data.record):'Single missions','Mission Select')+'<div class="grid">'+missions.map((m,i)=>'<button class="mission" data-go="'+i+'"><img src="./map'+i+'.webp" alt=""><em>'+number(i)+'</em><strong>'+m.name+'</strong><span>'+m.zone+'</span>'+(data.best[i]?'<small>BEST '+points(data.best[i])+'</small>':'')+'</button>').join('')+'</div>'+back())
}
function controls(){
  controlFrom=screen
  manual(touch)
}
function manual(pad){
  const rows=pad?[
    ['move','Move','Drag the left stick.'],
    ['target','Auto-fire','Hold the crosshair.'],
    ['bolt','Dash','Tap to dodge or ram.'],
    ['burst','Pulse','Tap to clear enemy fire.']
  ]:[['Move','W A S D','Arrows'],['Aim & fire','Left click'],['Auto-fire','Hold F'],['Dash','Space'],['Pulse blast','E'],['Reload','R'],['Pause / Resume','Esc','P'],['Mute sound','M']]
  const entry=pad?([symbol,name,tip])=>icon(symbol)+'<span><b>'+name+'</b>'+tip+'</span>':
    ([desc,...keys])=>desc+'<span>'+keys.map(key=>'<kbd>'+key+'</kbd>').join(' ')+'</span>'
  const tip=pad?'Slide from Fire to Dash or Pulse. Slide back to use another skill. Reloads are automatic.':
    'Dash forward to ram ground enemies. Pulse clears incoming fire. Chain kills within 3 seconds for up to 4x points.'
  view('controls','<div class="manual">'+head(pad?'Touch screen':'Keyboard &amp; mouse','Controls')+
    '<div id="bindings" class="'+(pad?'gestures':'')+'">'+rows.map(row=>'<div>'+entry(row)+'</div>').join('')+
    '</div><p>'+tip+'</p><div class="manualNav">'+back()+'<button class="back" data-go="swap">'+(pad?'Keyboard':'Touch')+icon('arrow')+'</button></div></div>')
}
function getEngine(){
  if(window.Xeno)return Promise.resolve(window.Xeno)
  if(!loading)loading=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='./game.js'
    script.onload=()=>window.Xeno?resolve(window.Xeno):reject(Error('Engine unavailable'))
    script.onerror=()=>reject(Error('Could not load the game'))
    document.head.appendChild(script)
  }).catch(e=>{loading=null;throw e})
  return loading
}
async function deploy(i){
  if(game){game.destroy();game=null}
  // Retrying replaces the current leg. Only completed earlier legs are banked.
  if(campaign)campaign.length=i
  level=i
  audio('enter')
  view('loading',head('Mission '+number(i)+'  /  '+missions[i].name,'Deploying')+'<p>'+missions[i].brief+'</p>')
  try{
    const engine=await getEngine()
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    if(screen!=='loading')return
    game=engine({level,touch,audio,done,halt,failed})
    view('play')
    game.start()
  }catch(e){failed(e)}
}
function failed(e){
  console.error(e)
  game?.destroy();game=null
  view('error',head('System offline','Launch interrupted')+'<p>Xeno Siege needs WebGL 2 and local game files. Enable hardware acceleration or try a different browser.</p>'+back())
}
function bank(){
  return campaign?'<p class="bank">Campaign total &nbsp; <b>'+points(total())+'</b> &nbsp; / &nbsp; '+campaign.length+' of 5 cleared</p>':''
}
let interruption=''
function halt(reason){
  if(screen!=='play')return
  game.stop()
  interruption=reason==='rotate'?'Screen rotated. Lift your fingers, then tap Resume.':
    reason?.type?(touch?'Controls released. Tap Resume when ready.':'Controls released. Press P to resume.'):''
  if(!interruption)audio('select')
  showPause()
}
function showPause(){
  const names=['Wave','Kills','Health','Ammo']
  const stats=game.status().map((n,i)=>'<div><strong>'+n+'</strong>'+names[i]+'</div>').join('')
  view('pause','<div class="report pause">'+head('Mission '+number(level)+'  /  '+missions[level].name,'Paused')+
    (interruption?'<p class="interrupt">'+interruption+'</p>':'')+'<div class="stats situation">'+stats+'</div>'+bank()+
    '<div class="actions">'+action('resume','Resume','play',true)+action('retry','Restart Mission','again')+action('controls','Controls','pad')+action('home','Main Menu','home')+'</div></div>')
}
function resume(){view('play');game.start()}
function journey(record,scores=campaign){
  const badge=record?'New campaign best':scores.length===missions.length?'Best  '+points(data.record):temporary?'Session only':'Saved &nbsp;·&nbsp; '+scores.length+' / 5 cleared'
  const stages=missions.map((m,i)=>{
    const cleared=i<scores.length
    return '<li class="'+(cleared?'cleared':i===scores.length?'next':'')+'"><img alt="" src="./map'+i+'.webp"><span>'+m.name+'</span><strong>'+(cleared?points(scores[i]):i===scores.length?'UP NEXT':'–')+'</strong></li>'
  }).join('')
  return '<div class="journey"><div class="tally">Campaign total <b>'+points(total(scores))+'</b><span>'+badge+'</span></div><ol>'+stages+'</ol></div>'
}
function done(run){
  const win=run.outcome==='won', last=win&&level===missions.length-1
  let record=false
  const personal=win&&run.score>data.best[level]
  if(win){
    if(personal)data.best[level]=run.score
    if(campaign){
      campaign[level]=run.score
      if(last)delete data.checkpoint
      else data.checkpoint=campaign.slice()
      if(last&&total()>data.record){data.record=total();record=true}
    }
    save()
  }
  audio(win?'won':'lost')
  const stats=[['Mission score',points(run.score)],['Kills',run.kills+' / '+run.total],['Accuracy',Math.round(run.hits/Math.max(1,run.shots)*100)+'%'],['Best streak',run.longest]]
  const heading=last?'Haven Saved':win?'Mission Clear':'Marine Down'
  const copy=win?run.mission.end:level===4?'Move into the green lane or use Pulse to break the Regent’s wall.':'Dash through incoming fire. Use Pulse when the swarm closes in.'
  const progress=campaign&&win?journey(record):bank()
  view('done','<div class="report">'+head('Mission '+number(level)+'  /  '+run.mission.name+(personal?'  /  New best':''),heading)+'<p>'+copy+'</p><div class="stats">'+stats.map(([k,v])=>'<div><strong>'+v+'</strong>'+k+'</div>').join('')+'</div>'+progress+'<div class="actions">'+
    (win&&!last?action('next','Next Mission','play',true):last?action('replay','New Campaign','again',true):action('retry','Try Again','again',true))+
    (win&&!last?action('retry','Replay Mission','again'):action('missions','Mission Select','layers'))+action('home','Main Menu','home')+'</div></div>')
}
function goBack(){
  if(screen==='controls'&&controlFrom==='pause')showPause()
  else if(screen==='pause') resume()
  else if(screen==='play') halt()
  else if(screen!=='home'&&screen!=='loading') home()
}
function start(){campaign=data.checkpoint?.slice()||[];deploy(campaign.length)}
function fresh(){campaign=[];deploy(0)}
function replay(){
  if(!data.checkpoint)return fresh()
  view('confirm','<div class="report confirm">'+head('Current checkpoint','New Campaign?')+
    '<p>Clearing Earth will replace this checkpoint. Your best scores will stay.</p>'+
    journey(false,data.checkpoint)+'<div class="actions">'+action('home','Keep Checkpoint','arrow',true)+action('fresh','Start Over','again')+'</div></div>')
}
const route={start,missions:()=>{if(game){game.destroy();game=null}choose()},controls,swap:()=>manual(!$('bindings').classList.contains('gestures')),back:goBack,resume,retry:()=>deploy(level),next:()=>deploy(level+1),replay,fresh,home,pausegame:halt}
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  const key=button.dataset.go||button.id
  if(key in route){audio('select');route[key]()}
  else if(/^[0-4]$/.test(key))deploy(Number(key))
})
document.addEventListener('pointerover',e=>{if(screen!=='play'&&e.target.closest('button')&&e.pointerType==='mouse')audio('hover')})
document.addEventListener('keydown',e=>{
  if(e.repeat)return
  if(e.code==='KeyM'){tool.click();return}
  if(e.code==='Escape'||e.code==='KeyP'&&(screen==='play'||screen==='pause')){goBack();return}
  if(screen==='play'||screen==='loading')return
  const options=[...(screen==='home'?$('primary'):panel).querySelectorAll('button:not([hidden])')]
  const n=options.indexOf(document.activeElement)
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault()
    const vertical=/Up|Down/.test(e.code)
    let next=n<0?0:(n+(/Up|Left/.test(e.code)?-1:1)+options.length)%options.length
    // The pause actions form two rows on wide displays and one list on phones.
    if(n>=0&&screen==='pause'&&options[0].offsetTop===options[1].offsetTop){
      next=vertical?(n+2)%4:n+(n%2?-1:1)
    }
    options[next]?.focus();audio('hover')
  }
  if(e.code==='Enter'&&document.activeElement===document.body){e.preventDefault();options[0]?.click()}
})
pause.addEventListener('pointerdown',e=>e.preventDefault())
window.addEventListener('blur',halt)
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
// Prioritize the title assets. Once painted, prepare the first sortie
// without a second delay or another request on a quick Start click.
window.addEventListener('load',()=>{
  if(navigator.connection?.saveData)return
  getEngine().catch(()=>{})
},{once:true})
