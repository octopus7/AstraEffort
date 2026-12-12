import {Clockwork,SPAN,letters,RELEASE} from './engine.js'
import {levels} from './levels.js'
import {createView,colors} from './view.js'
import {soundscape} from './music.js'

const $=id=>document.getElementById(id)
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const pad=n=>String(n).padStart(2,'0')
const N=levels.length
const touch=matchMedia('(pointer:coarse)').matches
const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches
const key='second-hand-v1'
const profile={unlocked:0,current:0,finished:false,muted:false,takes:{}}
function store() {
  try {localStorage.setItem(key,JSON.stringify(profile))}
  catch {$('saved').hidden=false}
}
try {
  const p=JSON.parse(localStorage.getItem(key))
  if(p && Number.isInteger(p.unlocked)&&p.unlocked>=0&&p.unlocked<N) {
    profile.unlocked=p.unlocked
    profile.finished=p.finished===true && p.unlocked===N-1
    profile.muted=p.muted===true
    profile.current=Number.isInteger(p.current)&&p.current>=0&&p.current<=p.unlocked?p.current:p.unlocked
    for(let i=0;i<=p.unlocked;i++) if(Array.isArray(p.takes?.[i])) profile.takes[i]=p.takes[i]
  }
} catch {$('saved').hidden=false}
const sound=soundscape(profile.muted)
const canvas=$('stage'),hud=$('hud'),labels=$('worldLabels')
const panel=$('panel'),overlay=$('overlay'),tip=$('tip').querySelector('span')
const actions={ArrowRight:0,KeyD:0,ArrowDown:1,KeyS:1,ArrowLeft:2,KeyA:2,ArrowUp:3,KeyW:3}
let view,game,modal='',winAge=0,sceneTime=0,delay=0,message='',lastFrame=0,accumulator=0
let lastQuality=0,frameCount=0,slow=0,pointer,resizeDirty=false
const cues=[],holds=new Map()
function content(el,s) {if(el.textContent!==s) el.textContent=s}
function soundIcon() {
  $('audio').innerHTML=svg(profile.muted?'muted':'volume')
  $('audio').ariaLabel=profile.muted?'Turn sound on':'Mute sound'
}
function mute() {
  profile.muted=!profile.muted
  sound.toggle(profile.muted);soundIcon();store()
}
function showGame(active) {
  hud.hidden=$('help').hidden=$('pause').hidden=labels.hidden=!active
  $('cover').hidden=active
  $('ending').hidden=true
  $('utility').hidden=false
  document.body.className=active?'playing':'title'
}
function clearKeys() {
  holds.clear()
  if(game)game.held=-1
}
function title() {
  closePanel()
  clearKeys()
  game=null;message='';winAge=0;delay=0
  view.board(null)
  cues.length=0;labels.replaceChildren()
  const replay=profile.finished&&profile.current===N-1
  content($('startText'),replay?'Replay finale':profile.current||profile.unlocked||profile.takes[0]?.length?'Continue · '+pad(profile.current+1):'Begin')
  $('start').disabled=false
  showGame(false)
  view.draw(sceneTime,.016,0)
}
function play(index,fresh=false) {
  if(index>profile.unlocked || index<0)return
  closePanel()
  clearKeys();sound.start();sound.restart()
  message='';delay=0;winAge=0;accumulator=0
  const l=levels[index]
  if(fresh)delete profile.takes[index]
  game=new Clockwork(l,profile.takes[index],onEvent)
  profile.current=index;store()
  showGame(true);content($('total'),pad(index+1)+' / '+N)
  content($('levelTitle'),l.name)
  view.board(game)
  setLabels()
  ui()
  view.draw(sceneTime,.016)
  lastFrame=0
}
function notify(text,length=1.85) {message=text;delay=length}
function onEvent(kind,value) {
  const l=game.level,final=l.index===N-1
  sound.fx(kind,kind==='win'?final:value)
  if(kind==='win') {
    delete profile.takes[l.index]
    profile.unlocked=Math.max(profile.unlocked,Math.min(N-1,l.index+1))
    if(final)profile.finished=true
    profile.current=Math.min(l.index+1,N-1)
    store()
    clearKeys()
    winAge=.001
    hud.hidden=labels.hidden=$('utility').hidden=true
    if(final) document.body.className='awakening'
    return
  }
  if(['sync','arm','saved','undo','empty','cancel'].includes(kind)) {
    clearKeys()
    $('rewind').classList.remove('flash')
    void $('rewind').offsetWidth
    $('rewind').classList.add('flash')
    if(kind==='saved'||kind==='undo') {
      profile.takes[l.index]=game.archive
      store()
    }
    delay=0
  }
  switch(kind) {
    case 'saved':notify('Echo '+game.archive.length+' saved. Move to start playback.',1.45);break
    case 'undo':notify('Last echo erased.');break
    case 'sync':notify('Rewound. Move to start together.',1.2);break
    case 'cancel':notify('Take cancelled. Your echoes are safe.',1.4);break
    case 'empty':notify('Empty take. Reach a tile before saving.');break
    case 'full':notify('Three echoes active. Undo one to record again.');break
    case 'gear':if(!game.complete)notify('One more gear to collect.',1.1);else delay=0;break
    case 'step':if(delay>0 && !game.bag.size)delay=0;break
  }
}
function setLabels() {
  labels.replaceChildren();cues.length=0
  const l=game.level
  function add(n,className,html,bridge=false) {
    const el=document.createElement(bridge?'div':'button')
    el.className='target '+className
    if(n.net>=0)el.style.setProperty('--hue','#'+colors[n.net].toString(16))
    el.innerHTML=html
    if(!bridge) {
      el.dataset.target=n.key
      el.ariaLabel='Walk to '+n.type+(n.net>=0?' '+letters[n.net].toUpperCase():'')
      el.onclick=()=>walk(n)
    }
    labels.append(el)
    cues.push({n,el,bridge})
  }
  const tag=i=>'<span class="tag">'+letters[i].toUpperCase()+'<small></small></span>'
  const arrow='<div class="guide">'+svg('go')+'</div>'
  for(const n of l.nodes) {
    if(!n.type||n.type==='start')continue
    if(n.net>=0)add(n,n.type+(n.type!=='lift'?' letter':''),tag(n.net))
    else if(n.type==='gear')add(n,'gear',arrow)
    else {
      const locks=l.requires.map(i=>'<b style="--hue:#'+colors[i].toString(16)+'">'+letters[i].toUpperCase()+'</b>').join('')
      add(n,'socket',(locks?'<div class="lockRow">'+locks+'</div>':'')+arrow)
    }
  }
  for(const b of l.bridges)add({x:(b.a.x+b.b.x)/2,z:(b.a.z+b.b.z)/2,y:b.a.y,net:b.net},'bridge',tag(b.net),true)
  placeLabels()
}
function placeLabels() {
  if(!game)return
  for(const {n,el,bridge} of cues){
    const h=bridge?.062:n.type==='plate'?.27:n.type==='lever'?.61:n.type==='lift'?.16:n.type==='socket'?1.13:.75
    const [x,y]=view.point(n.x,n.y+h,n.z)
    el.style.transform='translate(-50%,-50%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'
    if(n.type==='lever'||n.type==='plate') {
      el.style.setProperty('--rise',Math.round(y-view.point(n.x,n.y+1.9,n.z)[1]+3)+'px')
    }
    if(n.type==='lever') {
      el.style.setProperty('--idle',Math.round(y-view.point(n.x,n.y+1.11,n.z)[1]+2)+'px')
      const plateBehind=n.edges[3]?.to.type==='plate'
      el.classList.toggle('compact',plateBehind&&Math.abs(y-view.point(n.x,n.y+1.9,n.z)[1])<44)
    }
  }
}
function guide() {
  const g=game,l=g.level,here=g.player.node
  if(delay>0)return message
  if(g.wait!==-1)return 'Waiting for '+letters[g.wait].toUpperCase()+'. '+(g.archive.length?'Move away to cancel.':'Record an echo to power it.')
  if(g.recording) {
    if(here?.type==='plate')return l.index>=16&&here.net===0?'The plate stays on for 3 seconds. Head for lever A.':'Save here to hold the plate, or move for a 3-second pulse.'
    if(here?.type==='lever')return 'Save echo here to keep holding '+here.ch.toUpperCase()+'.'
    if(l.index===1)return 'Walk to lever A. Stand on it to open the bridge.'
    if(here?.type==='gear')return 'Only your present self can carry gears.'
    if(!g.running)return 'Move to start the 10-second recording.'
    return 'Save echo to finish early. Your echo holds the last tile.'
  }
  if(g.complete) {
    if(here===l.exit&&!g.unlocked) {
      const missing=l.requires.filter(i=>!g.power[i]).map(i=>letters[i].toUpperCase()).join(' + ')
      return 'Socket waiting for '+missing+'. '+(g.archive.length?'Echoes repeat every 10 seconds.':'Record an echo at the lever.')
    }
    if((l.index===14||l.index===17)&&!g.unlocked)return 'Touch the round plate just before the socket.'
    return (g.unlocked?'Walk to the gold socket to fit the ':'Power the socket and fit the ')+(g.bag.size===1?'gear.':'gears.')
  }
  if(l.index===0)return touch?'Tap the floating gear to walk to it.':'Click the floating gear to walk, or use WASD / arrow keys.'
  if(l.index===1)return g.archive.length?'Walk to the gear. Your echo will open the bridge.':'Choose Record to send your past self to lever A.'
  if(l.index===2 && !g.archive.length)return 'Record a walk to A. Save your echo on the lever.'
  if(l.index===3 && g.archive.length)return 'Head for the gear. The powered lift will carry you up.'
  if(here?.type==='lever'&&!g.archive.length)return 'Record the walk here to leave an echo on this lever.'
  return l.objective
}
function ui() {
  if(!game||game.won)return
  const g=game,rec=g.recording,len=g.archive.length
  document.body.classList.toggle('recording',rec)
  content($('gears'),g.bag.size+' / '+g.level.gears.length)
  $('inventory').classList.toggle('complete',g.complete)
  content($('record').querySelector('span'),rec?'Save echo':'Record')
  const undo=$('undo')
  undo.disabled=!rec&&!len
  content(undo.querySelector('span'),rec?'Cancel':'Undo')
  undo.ariaLabel=rec?'Cancel this recording':'Erase the last echo'
  $('record').disabled=!rec&&len>=3
  $('sync').disabled=rec||!g.running&&!g.track.length
  content($('modeName'),rec?'REC':len?(g.running?'Playing':'Ready'):'Echoes')
  const t=rec||len?g.time:0
  content($('seconds'),((SPAN-t)/60).toFixed(1))
  const pct=(100*t/SPAN).toFixed(2)+'%'
  $('needle').style.left=$('fill').style.width=pct
  $('sweep').style.transform='rotate('+(.6*t)+'deg)'
  const slots=$('echoes').children
  for(let i=0;i<3;i++) {
    slots[i].classList.toggle('on',i<len)
    slots[i].classList.toggle('active',rec&&i===len)
    const mark=$('rail').children[2+i]
    mark.hidden=i>=len
    if(i<len) {
      const track=g.archive[i],s=track[track.length-1],end=s[0]+s[3]
      mark.style.left=(100*end/SPAN)+'%'
      mark.classList.toggle('lit',t>=end)
    }
  }
  content(tip,guide())
  for(const {n,el} of cues) {
    const got=g.bag.has(n.key)
    if(n.type==='gear')el.hidden=got
    el.classList.toggle('hot',!rec&&(n.type==='gear'&&!got||n.type==='socket'&&g.complete))
    if(n.net>=0) {
      const remaining=(g.timers.get(n.key)||0)-g.t
      const on=n.type==='plate'?remaining>0:n.type==='lever'?g.occupied.has(n.key):g.power[n.net]
      el.classList.toggle('holding',g.occupied.has(n.key))
      el.firstElementChild.classList.toggle('live',!!on)
      content(el.querySelector('small'),n.type==='plate'&&remaining>0&&remaining<RELEASE?(remaining/60).toFixed(1):'')
    } else if(n.type==='socket') {
      el.querySelectorAll('b').forEach((b,i)=>b.classList.toggle('live',g.power[g.level.requires[i]]))
    }
  }
}
function walk(n) {
  if(!game||game.won||modal)return
  sound.start()
  game.go(n)
  view.highlight(null)
}
function command(action) {
  if(modal||!game||game.won)return
  sound.start()
  if(action==='record')game.record()
  if(action==='sync'&&!game.recording)game.sync()
  if(action==='undo'&&(game.recording||game.archive.length))game.undo()
  ui()
}

function closePanel() {
  modal=''
  overlay.hidden=true
  panel.replaceChildren()
  overlay.className=''
  lastFrame=0
  if(game&&!game.won)labels.hidden=false
}
function showPanel(which) {
  clearKeys()
  modal=which
  overlay.hidden=false
  labels.hidden=true
  overlay.className=which==='win'?'victory':''
  const l=game?.level
  const done=profile.finished?N:profile.unlocked
  const heading=(small,big)=>'<div class="eyebrow">'+small+'</div><h2 id="panelTitle">'+big+'</h2>'
  const button=(id,text,cls='secondary')=>'<button id="'+id+'" class="'+cls+'">'+text+'</button>'
  let html=which==='win'?'':'<button class="close" id="close" aria-label="Close">'+svg('xIcon')+'</button>'
  if(which==='pause') {
    html+=heading('Chamber '+pad(l.index+1),'Paused')+button('resume','Resume','primary')+
      button('rules','How to play')+button('levels','Chambers')+
      button('clear','Restart chamber')+button('leave','Return to title','quiet')
  } else if(which==='clear') {
    html+=heading(l.name,'Restart chamber?')+'<p>This clears the echoes in this chamber. Your unlocked chambers stay open.</p>'+
      button('erase','Start over','primary')+button('resume','Keep playing')
  } else if(which==='hint') {
    html+=heading('Clockmaker’s notes',l.name)+'<p>'+l.hint+'</p>'+
      '<div class="keyline"><span><strong>Walk</strong> · Tap a tile or device, or use WASD / arrows. Walk onto a lever to hold it. A round plate stays on for 3 seconds.</span>'+
      '<span><strong>Record (R)</strong> · Rewind, then move to start. Press again to save early. Up to three echoes repeat every 10 seconds. Each diamond marks when an echo reaches its last tile.</span>'+
      '<span><strong>Sync (Space)</strong> · Rewind everyone and return the gears. <strong>Undo (Backspace)</strong> cancels a take or erases the last echo.</span>'+
      '<span>Only you can collect gears. Power all switches with a matching letter together.</span></div>'+button('resume','Got it','primary')
  } else if(which==='levels') {
    html+=heading('The clock tower','Chambers')+'<div id="grid">'+levels.map((level,i)=>{
      const locked=i>profile.unlocked
      return '<button '+(locked?'disabled':'data-chamber="'+i+'"')+' class="'+(i===profile.current?'current ':'')+(i<done?'done':'')+'" aria-label="'+(locked?'Locked chamber '+(i+1):level.name)+'">'+(locked?svg('lock'):pad(i+1))+'</button>'
    }).join('')+'</div><div class="legend">'+done+' of '+N+' restored</div>'
  } else if(which==='win') {
    html+=heading('Chamber '+pad(l.index+1)+' restored',l.name)+
      '<div class="winRow">'+svg('cog')+game.bag.size+' fitted &nbsp; '+svg('echo')+game.archive.length+' '+(game.archive.length===1?'echo':'echoes')+'</div>'+
      button('next','Next chamber '+svg('go'),'primary')+
      button('again','Replay','quiet')
  }
  panel.innerHTML=html;panel.scrollTop=0
  const bind=(id,fn)=>{const b=$(id);if(b)b.onclick=fn}
  bind('resume',closePanel);bind('close',closePanel)
  bind('levels',()=>showPanel('levels'));bind('clear',()=>showPanel('clear'))
  bind('rules',()=>showPanel('hint'));bind('erase',()=>play(l.index,true))
  bind('leave',title);bind('again',()=>play(l.index,true));bind('next',()=>play(l.index+1))
  for(const b of panel.querySelectorAll('[data-chamber]')) b.onclick=()=>play(Number(b.dataset.chamber))
  ;(panel.querySelector('.primary')||panel.querySelector('.current'))?.focus({preventScroll:true})
}
function inputs() {
  $('start').onclick=()=>play(profile.current)
  $('home').onclick=title
  $('chapter').onclick=$('select').onclick=()=>showPanel('levels')
  $('audio').onclick=mute
  $('help').onclick=()=>showPanel('hint')
  $('pause').onclick=()=>showPanel('pause')
  $('record').onclick=()=>command('record')
  $('sync').onclick=()=>command('sync')
  $('undo').onclick=()=>command('undo')
  overlay.onclick=e=>{if(e.target===overlay&&modal!=='win')closePanel()}
  canvas.onpointerdown=e=>{pointer={id:e.pointerId,x:e.clientX,y:e.clientY}}
  canvas.onpointercancel=()=>pointer=null
  canvas.onpointerup=e=>{
    if(!game||!pointer||pointer.id!==e.pointerId||game.won||modal)return
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
    pointer=null
    if(e.pointerType==='touch'&&Math.hypot(dx,dy)>28) {
      const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3)
      game.press(dir);game.release(dir)
    } else {
      const n=view.pick(e.clientX,e.clientY)
      if(n)walk(n)
    }
  }
  canvas.onpointermove=e=>{
    if(e.pointerType==='touch'||!game||modal||game.won)return
    const n=view.pick(e.clientX,e.clientY)
    canvas.style.cursor=n?'pointer':'default';view.highlight(n)
  }
  canvas.onpointerleave=()=>view.highlight(null)
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
    const k=e.code
    if(k==='KeyM'&&!e.repeat){mute();return}
    if(modal) {
      if(k==='Tab') {
        const choices=[...panel.querySelectorAll('button:enabled')]
        const i=choices.indexOf(document.activeElement)
        choices[(i+(e.shiftKey?-1:1)+choices.length)%choices.length]?.focus({preventScroll:true})
        e.preventDefault()
      } else if(['Escape','KeyP','KeyH'].includes(k)&&!e.repeat&&modal!=='win')closePanel()
      else if(modal==='win'&&k==='Enter'&&document.activeElement!==$('again')){e.preventDefault();if(!e.repeat)$('next').click()}
      return
    }
    if(!game) {
      if((k==='Enter'||k==='Space')&&!e.repeat&&!document.activeElement.matches('button')){e.preventDefault();$('start').click()}
      return
    }
    if(game.won)return
    if(Object.hasOwn(actions,k)) {
      e.preventDefault()
      if(e.repeat)return
      sound.start()
      holds.set(k,actions[k]);game.press(actions[k]);view.highlight(null)
      return
    }
    if(['Space','Backspace','KeyR','KeyZ','Escape','KeyP','KeyH'].includes(k))e.preventDefault()
    if(e.repeat)return
    if(k==='KeyR')command('record')
    if(k==='Space')command('sync')
    if(k==='Backspace'||k==='KeyZ')command('undo')
    if(k==='Escape'||k==='KeyP')showPanel('pause')
    if(k==='KeyH')showPanel('hint')
  })
  window.addEventListener('keyup',e=>{
    if(!game||!holds.has(e.code))return
    game.release(holds.get(e.code));holds.delete(e.code)
    if(holds.size)game.held=Array.from(holds.values()).pop()
  })
  window.addEventListener('resize',()=>{resizeDirty=true})
  window.addEventListener('blur',clearKeys)
  document.addEventListener('visibilitychange',()=>{
    lastFrame=0;clearKeys()
    if(document.hidden&&game?.running&&!modal)showPanel('pause')
    if(game)sound.pause(document.hidden)
  })
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    if(game&&!game.won&&!modal)showPanel('pause')
    $('reason').textContent='Graphics paused. Your saved echoes are safe.'
    $('error').hidden=false
  })
  canvas.addEventListener('webglcontextrestored',()=>{$('error').hidden=true;resizeDirty=true})
}
function frame(ms) {
  const elapsed=lastFrame?Math.max(0,(ms-lastFrame)/1000):0
  lastFrame=ms
  const dt=Math.min(.16,elapsed)
  if(resizeDirty){view.resize();placeLabels();resizeDirty=false}
  if(!modal) {
    sceneTime+=dt
    delay-=dt
    if(game&&!game.won) {
      accumulator+=60*dt
      while(accumulator>=.999999) {game.step();accumulator--}
      ui()
    }
    if(game?.won) {
      winAge+=dt
      if(game.level.index!==N-1) {
        if(winAge>=.98)showPanel('win')
      } else if(winAge>=6.65&&$('ending').hidden) {
        $('ending').hidden=false;document.body.className='final'
        $('utility').hidden=false
        $('help').hidden=$('pause').hidden=true
      }
    }
  }
  const finale=game?.level.index===N-1&&game.won
  sound.update(game?game.archive.length:0,finale)
  if(!modal||frameCount%10===0) view.draw(sceneTime,modal?0:dt,finale?(motion?winAge:6):0)
  frameCount++
  const wall=performance.now()
  if(!document.hidden&&lastDraw&&wall-lastQuality>3000) {
    slow=wall-lastDraw>44?slow+1:Math.max(0,slow-1)
    if(slow>23) {view.lower();slow=0;lastQuality=wall}
  }
  lastDraw=wall
  requestAnimationFrame(frame)
}
let lastDraw=0
function init() {
  try {
    view=createView(canvas)
    $('echoes').innerHTML=svg('echo').repeat(3)
    inputs();soundIcon();title()
    requestAnimationFrame(frame)
  } catch(err) {
    console.error(err)
    $('reason').textContent=/webgl/i.test(err.message)?'This game needs WebGL 2. Check hardware acceleration and try again.':'The tower could not be assembled. Please reload your game.'
    $('error').hidden=false
  }
}
init()
