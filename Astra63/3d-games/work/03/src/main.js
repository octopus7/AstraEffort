import './game.css'
import './atlas.css'
import './save.css'
import './finish.css'
import './watch.css'
import './journal.css'
import {activities,places,entries,files,capes} from './journal.js'
import {atNight,nightReady} from './game.js'
import {releaseLight} from './night.js'
import {board,leap,ferry,rideHud} from './ride.js'
import {canBoard,manifest,course,voyagePhase,arrive,shipHud,invite} from './airship.js'
import {atShell,alight,trailStart,charge,springOff,drift,turtleHud} from './turtles.js'
import {canWatch,buds,petalTarget,atKite,atSpring,canSing} from './game.js'
import {startChorus,conduct,answer,chorusHud} from './chorus.js'
import {startKite,flyKite} from './kite.js'
import {journeys} from './save.js'
import {mapButtons} from './atlas.js'
import {localCount,setCourse,keepExploring,ringCount,trackedRing,ringOffset,ringAligned,leapTarget,atSeal,chooseCrystal} from './game.js'
import {newRun,update,islands,coins,clamp,hypot,cos,sin,dist,destination,respawn,atan2,heading,wrap,gate,birdTask} from './game.js'
import {world} from './world.js'
import {lineUp} from './trail.js'
import {whistle} from './flock.js'
import {wet} from './streams.js'
import {logo} from './logo.js'
import {startSound,chime,toggle} from './sound.js'
const el=id=>document.getElementById(id)
const canvas=el('scene')
const roster=journeys(),bluePreview={...newRun(),blue:true}
let slot=roster.current,resetIndex=0
let savePending=false,savedAt=0,noteUntil=0,justRestored=false
const coarse=matchMedia('(pointer:coarse)').matches
const hint=el('hint'),event=el('event'),marker=el('marker')
hint.firstElementChild.dataset.key=coarse?'↑':'Space'
const task=el('friendTask')
const purse=el('whistle')
const choices=el('choices')
const slots=[...document.querySelectorAll('#slots i')]
const controls=coarse?
  [['Move / Steer','Left stick'],['Look around','Drag the sky'],['Jump / Glide','Tap / Hold ↑'],['Follow trail','Hold marker'],['Travel Journal','Map → Journal']]:
  [['Move / Steer','WASD or arrows'],['Look around','Drag or Q / E'],['Jump / Glide','Tap / Hold Space'],['Face / Follow','Tap / Hold F'],['Map / Journal / Skyship','Tab / J / V'],['Coins / Pause','C / Esc']]
let scene,s=null,mode='title',age=0,alertUntil=0
let watch=null
let last=performance.now(),lookId=null,stick=null,jumpId=null,lastX=0,lastY=0,jump=false,stickX=0,stickY=0
const keys=new Set()
function resetInputs(){
  if(s)s.follow=null
  keys.clear();jump=false;stickX=stickY=0
  el('thumb').style.transform='';stick=jumpId=lookId=null
}
function scorecard(){
  const crown=s.taken.size===coins.length,wings=s.rings.size===ringCount
  const prize=crown&&wings?'Sky Crown &amp; Prism Wings earned!':crown?'Sky Crown earned!':
    wings?'Prism Wings earned!':'You opened the castle gate!'
  const rows=[['gem','Sky crystals',s.found.size,3],['coin','Coins',s.taken.size,coins.length],['hoop','Wind rings',s.rings.size,ringCount]]
  const birds=s.friends.map(f=>f.bird.name).join(' &amp; ')
  return '<p>'+prize+'</p><div class="tally">'+rows.map(([icon,name,n,target])=>
    '<span><i class="'+icon+'"></i>'+name+'<strong>'+n+' / '+target+'</strong></span>').join('')+'</div>'+
    (birds?'<div>Flying friends<strong>'+birds+'</strong></div>':'')+
    '<div><span>Time &nbsp;<strong>'+clockText(s.elapsed)+'</strong></span><span>Falls &nbsp;<strong>'+s.falls+'</strong></span></div>'
}
function setMode(next) {
  resetInputs()
  mode=next
  const choosing=mode==='trips'||mode==='replace'
  el('trips').hidden=!choosing
  el('trips').inert=mode==='replace'
  if(s&&(next==='pause'||next==='win'||next==='map'))save()
  if(next==='title'){
    const file=slot.saved
    el('title').classList.toggle('hasSave',!!file)
    el('playText').textContent=file?'Continue':'Play'
    el('saveSummary').hidden=!file
    if(file){
      el('savedIsland').textContent=islands[file.island].name
      el('savedGems').textContent=file.found.size+'/3'
      el('savedCoins').textContent=file.taken.size+'/30'
    }
  }
  el('title').hidden=mode!=='title'
  el('hud').hidden=mode!=='play'
  el('pauseBtn').hidden=mode!=='play'
  el('cover').hidden=mode==='play'||mode==='title'||mode==='map'||mode==='watch'||mode==='book'||mode==='trips'
  el('cover').classList.toggle('won',mode==='win')
  el('cover').classList.toggle('replace',mode==='replace')
  el('cover').classList.toggle('manual',mode==='guide'||mode==='pause')
  el('atlas').hidden=mode!=='map'
  el('book').hidden=mode!=='book'
  el('watch').hidden=mode!=='watch'
  document.querySelector('nav').hidden=mode==='map'||mode==='win'||mode==='watch'||mode==='book'||choosing
  if(mode==='trips'){
    files(roster)
    el('closeTrips').focus({preventScroll:true})
    return
  }
  if(mode==='map'||mode==='book')entries(s)
  if(mode==='book'){
    el('board').disabled=!canBoard(s)
    el('board').firstElementChild.textContent=canBoard(s)?'Skyship':s.call&&!s.call.done?'Busy':'Land first'
    el('toMap').focus({preventScroll:true})
    return
  }
  if(mode==='map'){
    el('memory').hidden=!s.sights
    mapButtons(s,el('ports'))
    el('mapTotal').textContent=s.taken.size+' / '+coins.length
    el('ringTotal').textContent=s.rings.size+' / '+ringCount
    el('closeMap').focus({preventScroll:true})
    return
  }
  if(!el('cover').hidden){
    const win=mode==='win',guide=mode==='guide',replace=mode==='replace'
    el('more').hidden=!win
    el('resume').classList.toggle('gold',!win&&!replace)
    el('back').classList.toggle('gold',replace)
    el('heading').textContent=win?'Crownspire Awakes!':guide?'How to Play':'Paused'
    el('copy').innerHTML=win?scorecard():'<ul><li><i class="lift"></i>Fly from blue pads. Tap jump near the calf to soar longer.</li><li><i class="hoop"></i>Steer through wind rings.</li><li><i class="gem"></i>Collect 3 sky crystals to open the castle gate.</li></ul><section>'+controls.map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join('')+'</section>'
    if(mode==='pause'){
      const msg=!slot.local?'Session only · Browser storage unavailable':slot.saved?
        'Saved on this device · '+islands[s.island].name:'Progress saves when you collect or land'
      el('copy').insertAdjacentHTML('beforeend','<small>'+msg+'</small>')
    }
    if(replace){
      const file=roster.files[resetIndex].saved
      el('heading').textContent='Reset '+capes[resetIndex]+'?'
      el('copy').innerHTML='<p>This erases the journey at <strong>'+islands[file.island].name+'</strong>, including all items and journal entries.</p>'+
        '<div><span>Crystals <strong>'+file.found.size+'/3</strong></span><span>Coins <strong>'+file.taken.size+'/30</strong></span><span>Rings <strong>'+file.rings.size+'/8</strong></span></div>'+
        '<small>'+capes[1-resetIndex]+' will stay as it is.</small>'
    }
    el('resume').textContent=replace?'Erase & Restart':win?'Travelers':guide?(slot.saved?'Continue':'Play'):'Resume'
    el('back').textContent=replace?'Cancel':guide?'Back':'Title Screen'
    el(replace?'back':win?'more':'resume').focus({preventScroll:true})
  }else document.activeElement?.blur()
}
function clockText(time){return Math.floor(time/60)+':'+String(Math.floor(time)%60).padStart(2,'0')}
function say(text,seconds=2,gem=0,caught=false){
  event.textContent=text
  event.dataset.gem=gem
  event.classList.toggle('caught',caught)
  alertUntil=s.elapsed+seconds
  event.hidden=false
}
function save(){
  if(!s)return
  slot.write(s);savePending=false;savedAt=s.elapsed
}
function start(fresh=false){
  startSound()
  if(fresh)slot.write(null)
  const restore=slot.saved
  s=restore||newRun();s.blue=slot.blue;scene.prepare(true)
  setMode('play');chime('start')
  event.hidden=true;alertUntil=0;savePending=false;savedAt=s.elapsed
  noteUntil=0;el('saveNote').hidden=true
  justRestored=!!restore
  if(restore)noteUntil=s.elapsed+2.3
  stats()
}
function stats(){
  el('count').textContent=s.found.size+' / 3'
  el('money').textContent=s.taken.size
  const names=[]
  for(const socket of slots){
    const i=Number(socket.dataset.id),lit=s.found.has(i)
    socket.classList.toggle('lit',lit)
    socket.title=islands[i].crystal+' crystal · '+(lit?'Collected':islands[i].name)
    if(lit)names.push(islands[i].crystal)
  }
  el('slots').setAttribute('aria-label',names.length?'Crystals collected: '+names.join(', '):'No crystals collected')
}
function onEvent(name,o){
  if(['coin','gem','land','return','rescue','friend','crown','ring','arrived'].includes(name))savePending=true
  if(name==='step'||name==='touch'){
    const origin=islands[s.island]
    if(wet(s.island,s.x-origin.x,s.z-origin.z)){
      scene.splash(s)
      chime('splash')
      return
    }
  }
  chime(name,o?.island)
  if(name==='bloom'){
    savePending=true
    const n=buds.filter(p=>s.blooms&p.bit).length
    scene.burst(o.x,o.y+.78,o.z,0xff608e,n===3?42:20)
    if(n===3){
      chime('fox')
      say('Blossom Fox!  ·  Jump together',3.25,2)
    }else if(!s.hunt&&!s.windRoute)say('Follow the petals  ·  '+n+' / 3',2.46,2)
  }
  if(name==='coin'){if(!o.bird)scene.burst(o.x,o.y,o.z,0xffc520,11);stats()}
  if(name==='ring'){
    say(s.rings.size===ringCount?'All 8 rings · Prism Wings earned!':'Wind Ring  ·  '+s.rings.size+' / '+ringCount,1.66,3,true)
  }
  if(name==='miss')say('Ring missed · Try the return flight',1.32)
  if(name==='crown'){
    scene.burst(s.x,s.y+2,s.z,0xffc61c,49)
    say('All 30 coins · Sky Crown earned!',3.1,3)
  }
  if(name==='friend'){
    scene.burst(o.x,o.y,o.z,o.plume,24)
    say(o.name+' joined!  ·  '+(coarse?'Tap coins':'B')+' to fetch',3.1,o.island)
  }
  if(name==='greet')say(o?'Special delivery  ·  +'+o+' coin'+(o===1?'':'s'):s.friends.map(f=>f.bird.name).join(' & ')+'  ♫',1.83,3)
  if(name==='gem'){
    scene.burst(o.x,o.y,o.z,islands[o.island].gem,45)
    const name=islands[o.island].crystal+' Crystal'
    say(s.found.size===3?name+' · Gate unlocked!':name+' · '+s.found.size+' / 3',2,o.island)
    stats()
  }
  if(name==='launch'){event.hidden=true;scene.burst(s.x,s.y+.2,s.z,0x4bf7fd)}
  if(name==='rescue'){resetInputs();noteUntil=0}
  if(name==='land'){scene.burst(s.x,s.y+.1,s.z,0xffefaf,11);justRestored=false;noteUntil=s.elapsed+1.8}
  if(name==='return'){
    say('Back on solid ground',1.6)
    if(!s.sights&&s.course==null&&!s.windRoute&&!s.hunt)s.meetUntil=s.elapsed+6
  }
  if(name==='locked'&&!atSeal(s))say('Gate locked')
  if(name==='win')setMode('win')
}
function togglePause(){
  if(mode==='play')setMode('pause')
  else if(mode==='pause')setMode('play')
  else if(mode==='guide')setMode('title')
  else if(mode==='trips')setMode(s?.won?'win':'title')
  else if(mode==='replace')setMode('trips')
  else if(mode==='map')setMode('play')
  else if(mode==='book')setMode('map')
}
el('mapBtn').onclick=()=>setMode('map')
el('journal').onclick=()=>setMode('book')
el('invite').onclick=()=>{if(mode==='book'&&nightReady(s))chooseIsland(4,null,true)}
el('toMap').onclick=()=>setMode('map')
el('entries').onclick=e=>{
  const item=e.target.closest('[data-visit]')
  if(item)chooseIsland(Number(item.dataset.visit),null,true)
}
el('closeMap').onclick=()=>setMode('play')
window.addEventListener('resize',()=>{if(mode==='map')mapButtons(s,el('ports'))})
function chooseIsland(index,ring,visit=false){
  s.meetUntil=0
  setCourse(s,index,ring,visit)
  save()
  event.hidden=true
  setMode('play')
  if((s.windRoute||s.visit)&&!s.flight){faceGoal();s.follow=null}
  if(visit&&!s.visit&&s.fox)say('Blossom Fox!  ·  Jump together',2.5,2)
}
el('ringPins').onclick=e=>{
  const pin=e.target.closest('[data-ring]')
  if(pin&&!pin.disabled)chooseIsland(null,Number(pin.dataset.ring))
}
el('huntRings').onclick=()=>chooseIsland(null,trackedRing(s)??-1)
el('ports').onclick=e=>{
  const port=e.target.closest('[data-isle]')
  if(port)chooseIsland(Number(port.dataset.isle))
}
el('mainQuest').onclick=()=>chooseIsland(null)
el('more').onclick=()=>{
  keepExploring(s)
  setMode('map')
}
el('play').onclick=()=>start()
el('newGame').onclick=()=>setMode('trips')
el('closeTrips').onclick=togglePause
el('files').onclick=e=>{
  if(mode!=='trips')return
  const button=e.target.closest('button')
  if(!button)return
  if(button.dataset.reset!=null){
    resetIndex=Number(button.dataset.reset)
    setMode('replace')
    return
  }
  const i=Number(button.dataset.pick)
  if(s?.won&&roster.files[i]===slot){el('more').click();return}
  slot=roster.choose(i)
  start()
}
el('guide').onclick=()=>setMode('guide')
el('pauseBtn').onclick=togglePause
function meetCalf(){
  return s.meetUntil>s.elapsed&&s.ground&&!s.follow&&!s.hunt&&!s.sights&&
    !atSeal(s)&&destination(s)!==gate&&!atNight(s)&&!atSpring(s)&&!atKite(s)&&!canWatch(s)
}
function boardShip(){
  if((mode!=='play'&&mode!=='book')||!canBoard(s))return
  watch={from:mode,time:0,ship:manifest(s)}
  el('watch').className='airship'
  el('steer').hidden=false
  el('chorus').hidden=el('skyStars').hidden=true
  el('sing').classList.remove('calling')
  shipHud(s,watch.ship,el('watch'))
  chime('start')
  setMode('watch')
}
function changeStop(step){
  if(!watch?.ship||watch.ship.depart!=null)return
  course(watch.ship,step,watch.time)
  shipHud(s,watch.ship,el('watch'))
  chime('coin')
}
el('board').onclick=boardShip
el('portLeft').onclick=()=>changeStop(-1)
el('portRight').onclick=()=>changeStop(1)
function observe(jumped=false){
  const turtle=mode==='play'&&atShell(s)
  if(mode==='play'&&!turtle&&meetCalf())return chooseIsland(0,null,true)
  const kite=mode==='play'&&atKite(s)
  const pond=mode==='play'&&atSpring(s)
  const night=mode==='play'&&atNight(s)
  if(mode==='play'?!kite&&!pond&&!night&&!turtle&&!canWatch(s):mode!=='map'||!s.sights)return
  watch={from:mode,time:0,song:-10,kite:kite?startKite(s.stars):null,chorus:pond?startChorus(s.verse):null}
  el('watch').className=''
  el('voyage').hidden=true
  el('leave').textContent='Back'
  el('watch').classList.toggle('night',night)
  el('watch').classList.toggle('ride',turtle)
  el('watch').classList.toggle('turtle',turtle)
  el('watch').classList.toggle('kite',kite)
  el('watch').classList.toggle('pond',pond)
  el('chorus').hidden=!pond
  el('skyStars').hidden=!kite
  el('steer').hidden=true
  el('sing').hidden=false
  document.querySelector('#watch header span').textContent=night?'Crownspire':kite?'Goldleaf Mill':'Windward Point'
  document.querySelector('#watch h2').textContent=night?'Lantern Night':kite?'Star Kite':pond?'Frog Chorus':'Cloudwhale Crossing'
  watch.ready=!night&&!kite&&!pond&&!!s.bells
  el('sing').firstElementChild.textContent=night?'Light a lantern':kite?'Fly again':watch.ready?s.bells===15?'Ride again':'Resume ride':'Call the calf'
  if(turtle){
    watch.turtle=trailStart(jumped===true&&s.shells===4?1:s.shells,s.elapsed)
    if(jumped===true)watch.turtle.land=s.elapsed
    turtleHud(watch.turtle);chime('shell',jumped===true?1:0)
  }else if(night){watch.night={lights:[],count:0};chime('opening')}
  else if(pond)refreshVerse()
  else if(kite){kiteHud();chime('launch')}
  else if(!s.sights){s.sights=1;save();chime('ring')}
  setMode('watch')
}
const singers=[...el('chorus').querySelectorAll('button')]
function refreshVerse(){
  chorusHud(watch.chorus,el('watch'),el('sing'))
}
singers.forEach((button,i)=>button.onclick=()=>{
  const q=watch?.chorus
  if(!q||q.phase!=='echo')return
  if(answer(q,i,chime)&&q.verse>s.verse){
    s.verse=q.verse;save()
  }
  refreshVerse()
})
function kiteHud(){
  const mask=watch.kite.mask,done=mask===31
  let n=0
  for(const star of el('skyStars').children){
    const lit=!!(mask&(1<<n++))
    star.classList.toggle('lit',lit)
  }
  el('skyStars').setAttribute('aria-label',el('skyStars').querySelectorAll('.lit').length+' / 5 stars')
  el('sing').hidden=!done
  el('steer').hidden=done
  el('steer').textContent=coarse?'Drag the kite to the stars':'WASD or drag to catch stars'
  document.querySelector('#watch h2').textContent=done?'Kite aloft!':'Star Kite'
}
function steer(e){
  const k=watch?.kite
  if(k&&e.pointerId===k.pointer)k.aim={x:e.clientX/innerWidth,y:e.clientY/innerHeight}
}
el('watch').onpointerdown=e=>{
  if(watch?.turtle&&e.button===0&&!e.target.closest('#leave')&&watch.turtle.index<4){
    if(charge(watch.turtle,e.pointerId))el('watch').setPointerCapture(e.pointerId)
    return
  }
  if(watch?.ride&&e.target===el('watch')&&e.button===0&&watch.ride.bits!==15)el('sing').click()
  if(watch?.night&&e.target===el('watch')&&e.button===0)light(e.clientX/innerWidth,e.clientY/innerHeight)
  if(!watch?.kite||e.target!==el('watch')||e.button!==0)return
  el('watch').setPointerCapture(e.pointerId)
  watch.kite.pointer=e.pointerId
  steer(e)
}
el('watch').onpointermove=steer
el('watch').onlostpointercapture=e=>{
  if(watch?.turtle)springOff(watch.turtle,e.pointerId,true)
  if(watch?.kite?.pointer===e.pointerId)watch.kite.pointer=null
}
el('observe').onclick=el('memory').onclick=observe
// Dragging a kite can suppress the next synthetic click. Keep the gesture
// and the menus on one pointer path, including dynamically added buttons.
for(const area of [purse,el('mapBtn'),el('observe'),el('watch'),el('atlas'),el('book')]){
  area.onpointerup=e=>{
    if(watch?.turtle&&springOff(watch.turtle,e.pointerId)){chime('jump');return}
    if(e.pointerType!=='touch')return
    const btn=e.target.closest('button')
    if(btn?.contains(document.elementFromPoint(e.clientX,e.clientY)))btn.click()
  }
  area.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
}
function light(x,y){
  if(!releaseLight(watch,x,y))return
  el('watch').querySelector('header span').textContent='Crownspire  ·  '+watch.night.count+' lit'
  chime('lantern',watch.night.count)
}
el('sing').onclick=()=>{
  if(watch?.ship){
    if(watch.ship.depart==null){
      watch.ship.depart=watch.time
      shipHud(s,watch.ship,el('watch'))
      chime('depart')
    }else if(invite(s,watch.ship,watch.time)){
      watch.ship.rally=watch.time
      watch.ship.ask=false
      shipHud(s,watch.ship,el('watch'))
      chime('flock')
    }
    return
  }
  if(watch?.turtle){
    if(watch.turtle.index===4)el('leave').click()
    return
  }
  if(watch?.ride&&watch.ride.bits!==15){
    if(leap(watch.ride))chime('jump')
    return
  }
  if(watch?.night){light();return}
  if(watch?.chorus){
    const q=watch.chorus
    if(q.phase==='echo'||q.phase==='done'){
      watch.chorus=startChorus(q.verse%3)
      refreshVerse()
    }
    return
  }
  if(watch?.kite){
    if(watch.kite.mask===31){watch.kite=startKite(0);kiteHud();chime('launch')}
    return
  }
  if(watch&&watch.time-watch.song>2.7){
    if(!watch.ready){
      watch.song=watch.time
      chime('whale')
    }else{
      watch.ride=board(s.bells)
      el('watch').classList.add('ride')
      rideHud(watch.ride)
      chime('launch')
    }
  }
}
el('leave').onclick=()=>{
  if(!watch)return
  const from=watch.from
  watch=null
  setMode(from)
}
// A choice faces the correct wind pad. The usual hold-to-walk prompt
// then takes over, so a single tap never commits the player to a flight.
function selectSeal(id){
  if(mode!=='play'||choices.hidden||!chooseCrystal(s,id))return
  choices.hidden=true
  faceGoal()
  s.follow=null
  chime('coin')
}
choices.onclick=e=>selectSeal(Number(e.target.closest('button')?.dataset.id))
function sealChoices(){
  if(!choices.hidden)return
  choices.hidden=false
  choices.innerHTML=[2,1,3].filter(id=>!s.found.has(id)).map((id,k)=>
    '<button data-id="'+id+'"><b>'+islands[id].crystal+'</b>'+islands[id].name+
      (coarse?'':'<kbd>'+(k+1)+'</kbd>')+'</button>').join('')
}
function faceGoal(){
  if(mode!=='play'||s.flight||s.rescue)return
  const target=destination(s)
  if(!choices.hidden&&target.to!=null)chooseCrystal(s,target.to)
  if(s.visit||target.coin!=null||target.to!=null||target===gate)lineUp(s,target)
  else {s.lookPad=false;s.turnTo=heading(s,target);s.autoTurn=.88}
  marker.blur()
}
let guidePointer=null
marker.onpointerdown=e=>{
  if(e.button!==0||mode!=='play')return
  guidePointer=e.pointerId
  marker.setPointerCapture(e.pointerId)
  faceGoal()
}
marker.onlostpointercapture=()=>{
  if(s&&guidePointer!==null)s.follow=null
  guidePointer=null
}
marker.onclick=e=>{if(e.detail===0){faceGoal();s.follow=null}}
purse.onclick=()=>{
  purse.blur()
  if(mode!=='play'||!whistle(s))return
  chime('whistle')
  const names=s.friends.map(f=>f.bird.name).join(' & ')
  say(s.call.jobs.some(j=>j.coin)?'Fetching coins!':names+'  ♫',2.29,1)
}
task.onclick=()=>{
  if(mode!=='play'||s.flight)return
  setCourse(s,s.hunt?null:s.island)
  save()
  task.blur()
}
el('resume').onclick=()=>{
  if(mode==='pause')return setMode('play')
  if(mode==='win')return setMode('trips')
  if(mode==='replace')slot=roster.choose(resetIndex)
  start(mode==='replace')
}
el('back').onclick=()=>{
  if(mode==='replace')return setMode('trips')
  save();s=null;setMode('title')
}
el('audio').onclick=()=>{
  const on=toggle()
  el('audio').setAttribute('aria-label',on?'Mute sound':'Enable sound')
  el('audio').querySelector('use').setAttribute('href',on?'#sound':'#mute')
  el('audio').blur()
}
el('fullscreen').hidden=!document.fullscreenEnabled
el('fullscreen').onclick=()=>{
  const action=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  action?.catch(()=>{el('fullscreen').hidden=true})
  el('fullscreen').blur()
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  const code=e.code
  if(mode==='trips'&&!e.repeat&&/^(Digit|Numpad)[12]$/.test(code)){
    el('pick'+(Number(code.at(-1))-1)).click();return
  }
  if(code==='KeyV'&&!e.repeat&&(mode==='play'||mode==='book'))return boardShip()
  if(!e.repeat&&code==='KeyJ'&&(mode==='map'||mode==='play'||mode==='book')){
    setMode(mode==='book'?'map':'book');return
  }
  if(mode==='book'&&!e.repeat&&/^(Digit|Numpad)[1234]$/.test(code)){
    chooseIsland(Number(code.at(-1))-1,null,true);return
  }
  if(mode==='book'&&!e.repeat&&(code==='Digit5'||code==='Numpad5')){el('invite').click();return}
  if(mode==='watch'){
    if(code==='KeyM'&&!e.repeat)el('audio').click()
    if(watch.ship&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(code)){
      e.preventDefault()
      if(!e.repeat)changeStop(code==='KeyA'||code==='ArrowLeft'?-1:1)
      return
    }
    if(watch.turtle&&code==='Space'&&watch.turtle.index<4){
      e.preventDefault()
      if(!e.repeat)charge(watch.turtle,code)
      return
    }
    if(watch.chorus&&!e.repeat&&/^(Digit|Numpad)[123]$/.test(code))singers[Number(code.at(-1))-1].click()
    if(watch.kite&&/^(Arrow|Key[WASD])/.test(code)){e.preventDefault();keys.add(code)}
    if(code==='Escape'||code==='Space'){
      e.preventDefault()
      if(!e.repeat)el(code==='Space'?'sing':'leave').click()
    }
    return
  }
  if(code==='Enter'&&mode==='play'&&!e.repeat&&(atShell(s)||canWatch(s)||atKite(s)||atSpring(s)||atNight(s)||meetCalf())){e.preventDefault();observe();return}
  if(code==='Tab'&&mode==='play'){
    e.preventDefault()
    if(!e.repeat)setMode('map')
    return
  }
  if(code==='Escape'||code==='KeyP'){if(!e.repeat)togglePause();return}
  if(code==='KeyM'){if(!e.repeat)el('audio').click();return}
  if(mode==='title'&&(code==='Enter'||code==='Space')&&document.activeElement.tagName!=='BUTTON'){
    e.preventDefault();if(!e.repeat)start();return
  }
  if(mode!=='play')return
  if(!choices.hidden&&!e.repeat&&/^Digit[1-3]$/.test(code))selectSeal(Number(choices.children[Number(e.key)-1]?.dataset.id))
  if(code==='Space'||code.startsWith('Arrow'))e.preventDefault()
  if(code==='Space'&&!e.repeat)jump=true
  if(code==='KeyF'&&!e.repeat)faceGoal()
  if(code==='KeyB'&&!e.repeat)purse.click()
  if(code==='KeyC'&&!e.repeat)task.click()
  if(code==='KeyR'&&!e.repeat){respawn(s);say('Back at your checkpoint')}
  keys.add(code)
})
window.addEventListener('keyup',e=>{
  if(watch?.turtle&&springOff(watch.turtle,e.code))chime('jump')
  keys.delete(e.code)
  if(s&&e.code==='KeyF')s.follow=null
})
window.addEventListener('blur',()=>{
  if(watch?.turtle)springOff(watch.turtle,watch.turtle.input,true)
  resetInputs();if(mode==='play')togglePause()
})
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')togglePause()})
const pad=el('pad')
// The stick owns its drag. Keep the browser from treating a quick release
// as a page fling and suppressing the player's next tap on the HUD.
pad.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
function adjustStick(e) {
  const b=pad.getBoundingClientRect()
  const x=(e.clientX-b.left-b.width/2)/(b.width*.39),y=(e.clientY-b.top-b.height/2)/(b.height*.39)
  const l=Math.max(1,hypot(x,y))
  stickX=x/l;stickY=-y/l
  el('thumb').style.transform='translate('+stickX*71+'%,'+(-stickY*71)+'%)'
}
canvas.onpointerdown=e=>{
  if(mode==='play'&&lookId===null){
    canvas.setPointerCapture(e.pointerId)
    lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY
  }
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);stick=e.pointerId;adjustStick(e)}
el('up').onpointerdown=e=>{el('up').setPointerCapture(e.pointerId);jump=true;jumpId=e.pointerId}
window.onpointermove=e=>{
  if(mode!=='play')return
  if(e.pointerId===stick)adjustStick(e)
  if(e.pointerId===lookId&&!s.rescue){
    const k=(e.pointerType==='mouse'?3.4:4.3)/Math.max(455,Math.min(innerWidth,innerHeight))
    s.yaw+=(e.clientX-lastX)*k
    s.pitch=clamp(s.pitch+(e.clientY-lastY)*k*.69,.015,.96)
    lastX=e.clientX;lastY=e.clientY;s.autoTurn=0;s.follow=null
  }
}
window.onpointerup=window.onpointercancel=e=>{
  if(e.pointerId===lookId)lookId=null
  if(e.pointerId===stick){stickX=stickY=0;stick=null;el('thumb').style.transform=''}
  if(e.pointerId===jumpId)jumpId=null
}
window.oncontextmenu=e=>e.preventDefault()
function move(dt) {
  s.narrow=innerWidth<innerHeight*.78
  const key=(a,b)=>Number(keys.has(a)||keys.has(b))
  const turn=key('KeyE')-key('KeyQ')
  if(turn&&!s.rescue){s.autoTurn=0;s.follow=null;s.yaw+=turn*dt*2.55}
  let x=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+stickX
  let y=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+stickY
  const len=Math.max(1,hypot(x,y))
  const input={x:x/len,y:y/len,jump,held:keys.has('Space')||jumpId!==null}
  if(s.meetUntil&&(x||y||jump||s.follow))s.meetUntil=0
  while(dt>0){
    const slice=Math.min(dt,1/90),y=s.y
    update(s,input,slice,onEvent);dt-=slice;jump=input.jump=false
    if(alight(s,y,slice)){save();observe(true);break}
  }
}
function hud(cam){
  purse.disabled=!s.friends.length||!s.ground
  purse.classList.toggle('busy',!!s.call&&!s.call.done)
  const title=s.friends.length?'Whistle for your birds to fetch coins (B)':'Coins'
  if(purse.title!==title||purse.dataset.count!==String(s.taken.size)){
    purse.title=title;purse.dataset.count=s.taken.size;purse.setAttribute('aria-label',title+' · '+s.taken.size)
  }
  if(s.rescue){
    const r=s.rescue,q=el('quest'),ready=!r.spin&&!r.q
    const label=r.spin?'Sky spin!':'Cloudwhale rescue'
    if(q.textContent!==label)q.textContent=label
    q.hidden=false
    q.className='flying'
    event.hidden=marker.hidden=task.hidden=choices.hidden=el('observe').hidden=el('saveNote').hidden=true
    marker.className=''
    hint.hidden=!ready
    hint.className='leap'
    el('up').classList.toggle('leap',ready)
    if(ready&&hint.lastElementChild.textContent!=='Sky spin')hint.lastElementChild.textContent='Sky spin'
    return
  }
  const turtle=atShell(s),kite=atKite(s),pond=atSpring(s),night=atNight(s),meet=meetCalf(),near=turtle||canWatch(s)||kite||pond||night||meet
  el('observe').hidden=!near
  if(near){
    const name=turtle?(s.shells?'Turtle Trail':'Help Pebble'):meet?'Find the calf':night?'Lantern Night':kite?'Fly a kite':pond?'Frog chorus':'Use telescope',label=el('observe').firstElementChild
    if(label.textContent!==name)label.textContent=name
  }
  if(s.elapsed>alertUntil)event.hidden=true
  const show=s.elapsed<noteUntil&&!s.flight
  const note=el('saveNote')
  if(show&&note.hidden){
    note.lastElementChild.textContent=slot.local?(justRestored?'Journey restored':'Checkpoint saved'):'Session only'
    note.classList.toggle('temporary',!slot.local)
  }
  if(note.hidden===show)note.hidden=!show
  const target=destination(s),d=dist(s,target),isGate=target===gate,isPad=target.to!=null
  const bird=birdTask(s),isCoin=target.coin!=null,localVisit=s.visit&&!isPad
  const hunt=!!s.windRoute
  el('mapBtn').classList.toggle('active',s.course!=null||hunt)
  if(task.hidden===!!bird)task.hidden=!bird
  if(bird){
    const local=bird.coins.filter(c=>s.taken.has(c.coin)).length
    const label=(s.hunt?'Tracking · ':'Wake ')+bird.name
    if(el('friendName').textContent!==label){
      task.setAttribute('aria-pressed',String(s.hunt))
      task.classList.toggle('sunny',bird.island===3)
      task.title=s.hunt?'Return to crystal guidance':'Track this island’s coins (C)'
      el('friendName').textContent=label
    }
    const count=local+' / '+bird.coins.length
    if(el('localCoins').textContent!==count)el('localCoins').textContent=count
  }
  const quest=el('quest')
  const sealed=atSeal(s)&&!s.returnPad&&!s.follow
  if(sealed){
    sealChoices()
    quest.className='sealed'
    const title=innerWidth<552&&innerHeight<=550?'Gate locked':
      s.found.size===2?'Gate locked · Last crystal':'Gate locked · Pick a crystal'
    if(quest.textContent!==title)quest.textContent=title
    quest.hidden=false
    event.hidden=note.hidden=marker.hidden=hint.hidden=true
    return
  }
  choices.hidden=true
  quest.classList.remove('sealed')
  quest.hidden=!event.hidden
  const destinationName=s.flight?s.flight.song!=null?'Whale Song':islands[s.flight.to].name:isPad?islands[target.to].name:''
  const text=turtle?(s.shells?'Turtle Trail  ·  '+s.shells+' / 4':'Lost baby turtle'):s.flight?destinationName:hunt?('Rings '+s.rings.size+' / '+ringCount+'  ·  '+(s.windRoute.length>1?'Via ':'')+destinationName):isCoin?(bird?'Collect 7 coins to wake '+bird.name:
    islands[s.island].name+'  ·  Coins '+localCount(s,s.island)+' / '+islands[s.island].coins.length):
    localVisit?s.course===2?'Pink buds  ·  '+buds.filter(p=>s.blooms&p.bit).length+' / 3':'Find the '+places[s.course].toLowerCase():
    s.visit?s.course===4?'Lantern Night at Crownspire':activities[s.course]+'  ·  '+islands[s.course].name:
    s.course!=null?'Travel to '+islands[s.course].name:isGate?'Enter the castle gate':
    s.returnPad?'Find the '+islands[s.returnPad.to].crystal+' Crystal':
    isPad?s.found.size===3?'Travel to Crownspire':'Collect the three sky crystals':'Find the '+islands[target.island].crystal+' Crystal'
  if(quest.textContent!==text)quest.textContent=text
  quest.classList.toggle('flying',!!s.flight)
  quest.classList.toggle('rings',hunt&&!s.flight)
  const leap=!!leapTarget(s,target)
  const following=s.follow?.time>.23
  const toPad=!s.flight&&isPad&&!!cam.path&&(s.ground||following)
  let tip=''
  if(!s.flight){
    if(localVisit)tip=following?'Following trail':coarse?'Hold marker to walk':'Hold F to follow the trail'
    else if(petalTarget(s)&&!leap)tip='Follow the pink petals'
    else if(s.island===2&&!s.blooms&&!isPad&&!isCoin&&!leap&&buds.some(p=>dist(p,s)<3.64))tip='Walk up to a pink bud'
    else if(toPad)tip=following?'Walking to wind pad':coarse?'Hold island name to walk':'Tap F to look   ·   Hold F to walk'
    else if(s.island===0&&s.course==null)tip='Step onto a blue wind pad to fly'
    else if(isCoin)tip=s.follow?.time>.23?'Following the trail':cam.path?
      coarse?'Hold the coin marker to follow the trail':'Tap F to look  ·  Hold F to follow the trail':
      coarse?'Tap the coin marker to look':'Press F to face the coin'
    else if(leap)tip='Leap to crystal'
    else if(d<5&&!isPad&&!isGate&&s.ground)tip=coarse?'Move toward the crystal + tap ↑':'Move toward the crystal + Space'
    else if(isPad&&!cam.path)tip=coarse?'Tap island name to look':'Press F to face the wind pad'
  }
  const path=s.flight||(isPad&&d<4&&(!hunt||s.follow?.time>.23)&&Math.abs(wrap(target.yaw-s.yaw))<.86?target:null)
  const ring=path&&!path.passed&&!s.rings.has(path.ring)
  // Ground arrows show the turns. Anchor the name to the destination
  // instead of jumping from corner to corner as the traveler walks.
  const turn=isPad?target:cam.path?.[0]||target
  const p=cam.project(turn.x,turn!==target?s.y+1.26:target.y+(isPad?1.97:isCoin?.74:1.76),turn.z)
  const delta=wrap(heading(s,turn)-s.yaw)
  const margin=isPad||localVisit?Math.min(.3,99/innerWidth):Math.min(.2,62/innerWidth)
  const offset=Math.abs(delta)>Math.PI*.5||p.depth<0||p.x<margin||p.x>1-margin
  const depart=toPad&&s.island===0&&s.course==null&&!hunt&&!s.found.size&&!offset&&target.to===1&&!near&&(!ring||following)
  const ready=ring&&s.flight&&ringAligned(path)
  const compact=ring&&innerWidth<innerHeight&&innerHeight<810&&innerWidth<740
  if(depart)tip=coarse||innerWidth<1030||following?'':'WASD to move  ·  Drag to look'
  else if(ring){
    const left=path.side<0
    const dir=coarse?(left?'Steer left':'Steer right'):(left?'Hold A':'Hold D')
    tip=ready?'On course  ·  Wind Ring':!s.flight?'Fly '+(left?'left':'right')+' for the Wind Ring':(left?'◀  '+dir:dir+'  ▶')+'   ·   Wind Ring'
    if(compact)tip=(ready?'On course':s.flight?dir:left?'Fly left':'Fly right')+'\nWind Ring'
    hint.style.setProperty('--line',50+(path.shift||0)/ringOffset*36+'%')
    hint.style.setProperty('--aim',left?'14%':'86%')
  }
  const sing=canSing(s),jumpBtn=el('up')
  if(sing&&ring&&!coarse&&innerWidth>=800)tip+='  ·  Space to soar'
  if(jumpBtn.classList.contains('soar')!==sing){
    jumpBtn.classList.toggle('soar',sing)
    jumpBtn.setAttribute('aria-label',sing?'Call the calf to soar longer':'Jump or glide')
  }
  hint.classList.toggle('wind',!!ring)
  hint.classList.toggle('route',!depart&&(toPad||localVisit)&&!ring)
  hint.classList.toggle('leap',leap)
  jumpBtn.classList.toggle('leap',leap||sing)
  hint.classList.toggle('compact',!!compact)
  hint.classList.toggle('aligned',!!ready)
  hint.hidden=near||!tip||(!event.hidden&&!leap&&!toPad)
  if(hint.lastElementChild.textContent!==tip)hint.lastElementChild.textContent=tip
  // Put the first flight within thumb reach. Keep a moving finger on the
  // same control while the path and steering cues change behind it.
  if(depart){
    marker.hidden=false
    if(marker.className!=='depart'){
      marker.className='depart'
      marker.style.left='50%'
      marker.style.top='auto'
      marker.textContent=destinationName
      marker.title='Hold to walk to the blue wind pad and fly'
    }
    const action=following?'Keep holding':coarse?'Hold to fly':'Hold F to fly'
    if(marker.dataset.action!==action)marker.dataset.action=action
    marker.style.setProperty('--walk',Math.round(s.follow?clamp(1-(d-1.16)/7.37,0,1)*100:0)+'%')
    return
  }
  if(marker.className==='depart'){
    marker.className=''
    marker.title='Face your next stop (F)'
  }
  // Anchor this action below the traveler. A floating marker would cover
  // the opening and disappear off screen whenever the camera turns away.
  marker.classList.toggle('gate',isGate&&!s.flight)
  marker.classList.toggle('visit',localVisit)
  if(isGate&&!s.flight){
    marker.hidden=s.won
    marker.classList.remove('route','onTarget')
    marker.classList.toggle('walking',!!following)
    marker.style.left='50%'
    marker.style.top='auto'
    const label=following?'Entering…':cam.path&&s.ground?
      coarse?'Hold to enter':'Hold F to enter':coarse?'Face gate':'F to face gate'
    if(marker.textContent!==label)marker.textContent=label
    return
  }
  const side=delta<0
  marker.hidden=!!s.flight||leap||!!s.leap||(!localVisit&&!hunt&&!isPad&&d<(isCoin?.6:3.1))||s.won
  if(!marker.hidden){
    marker.classList.toggle('route',isPad||localVisit)
    marker.classList.toggle('walking',(isPad||localVisit)&&following)
    marker.style.left=100*(offset?side?margin:1-margin:p.x)+'%'
    const head=cam.project(s.x,s.y+2.06,s.z)
    const acrossPlayer=Math.abs(p.x-head.x)*innerWidth<Math.max(110,innerHeight*.18)
    const limit=acrossPlayer?Math.max(.22,head.y-53/innerHeight):.68
    const edgeHeight=s.narrow&&s.friends.length?.30:bird&&innerHeight<=425?.36:.44
    marker.style.top=100*(offset?edgeHeight:Math.min(limit,clamp(p.y,event.hidden?.207:.33,.68)))+'%'
    marker.classList.toggle('onTarget',!offset)
    const label=(offset&&side?'◀  ':'')+(isPad?destinationName:localVisit?places[s.course]:(isCoin?'Coin  ':'')+Math.round(cam.pathLength||d)+' m')+(offset&&!side?'  ▶':'')
    if(marker.textContent!==label)marker.textContent=label
  }
}
function frame(now) {
  const dt=clamp((now-last)/1000,.0001,.09)
  last=now
  if(mode==='play')move(dt)
  if(s&&(savePending||s.elapsed-savedAt>12))save()
  if(mode==='title'||mode==='play'||mode==='win') age+=dt
  if(watch){
    watch.time+=dt
    if(watch.chorus&&conduct(watch.chorus,dt,chime))refreshVerse()
    if(watch.kite){
      const key=(a,b)=>Number(keys.has(a)||keys.has(b))
      if(flyKite(watch.kite,key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),
          key('KeyS','ArrowDown')-key('KeyW','ArrowUp'),dt,innerWidth/innerHeight,innerHeight)){
        s.stars|=watch.kite.mask
        save();kiteHud()
        chime(watch.kite.mask===31?'crown':'ring')
      }
    }
    if(watch.ship){
      const r=watch.ship
      const ask=invite(s,r,watch.time)
      if(ask!==!!r.ask){r.ask=ask;shipHud(s,r,el('watch'))}
      if(voyagePhase(r,watch.time)>=1){
        arrive(s,r.list[r.index])
        watch=null;scene.prepare(true);setMode('play')
        alertUntil=0;event.hidden=el('saveNote').hidden=true
        onEvent('land');stats();save()
      }
    }else if(watch.turtle){
      const r=watch.turtle,landed=drift(r,dt)
      if(landed){
        chime('shell',landed)
        if(landed>s.shells){s.shells=landed;save()}
      }
      turtleHud(r)
    }else if(watch.ride){
      const r=watch.ride
      if(ferry(r,dt)){
        s.bells|=r.bits;save()
        chime('bell',r.index)
        if(r.bits===15)chime('friend')
      }
      rideHud(r)
    }else{
      const called=watch.time-watch.song<(watch.night?.34:2.7)
      if(!called&&!watch.ready&&watch.song>=0&&!watch.night&&!watch.chorus&&!watch.kite){
        watch.ready=true
        el('sing').firstElementChild.textContent='Ride the calf'
      }
      el('sing').classList.toggle('calling',called)
    }
  }
  const chart=mode==='trips'||mode==='replace'?'trips':mode==='book'||mode==='map'?mode:false
  const preview=chart==='trips'?roster.files:slot.saved||(slot.blue?bluePreview:null)
  const cam=scene.paint(chart?now*.001:age,s,dt,1,chart,preview,watch)
  if(mode==='play'){
    hud(cam)
    if(s.call?.hands>.14)marker.hidden=hint.hidden=true
  }
  requestAnimationFrame(frame)
}
try{
  el('logo').innerHTML=logo()
  scene=world(canvas)
  scene.paint(0,null,.016)
  setMode('title')
  el('loading').hidden=true
  requestAnimationFrame(frame)
}catch(err){
  el('loading').textContent=err.message
  console.error(err)
}
