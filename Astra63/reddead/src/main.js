import './style.css'
import {floorY,smooth} from './land.js'
import {opening,restore,saveData,updateSim,nearby,conversation,finishTalk,startChase,mount,surface,topics} from './game.js'
import {createWorld} from './world.js'
import {createAudio} from './audio.js'
import {openLedger} from './ledger.js'
import {hud,$} from './hud.js'
const saveKey='mercy-creek-v1',keys=new Set(),audio=createAudio()
let s=restore(localStorage.getItem(saveKey)),world,drag=false,dialog=null,loaded=false,toastId,frames=[],lastSave=0
const ui={talk:null,pause:false,fail:false,book:false,hide:false}
const idle=()=>ui.talk||ui.pause||ui.fail||ui.book
function toast(t){
 $('toast').textContent=t;$('toast').style.opacity=1;clearTimeout(toastId)
 toastId=setTimeout(()=>$('toast').style.opacity=0,3300)
}
function save(){
 if(ui.fail)return
 try{localStorage.setItem(saveKey,saveData(s));lastSave=s.time}catch{toast('이 브라우저에서 저장할 수 없습니다')}
}
function menu(on){
 keys.clear();ui.pause=on;$('pause').hidden=!on;$('reset').textContent='새로운 여정';if(on)save()
}
function book(map=false){
 keys.clear();ui.book=true;audio.cue('paper')
 openLedger({...s,page:map?'map':''},()=>{ui.book=false;audio.cue('paper');if(s.phase==='read')toast('토비에게 다시 말을 걸어 출발하세요')})
}
function startTalk(){
 const k=nearby(s)
 if(!k){toast('조금 더 가까이 다가가세요');return}
 keys.clear();s.speed=0;ui.talk=k
 dialog={text:conversation(s,k),line:0}
 audio.cue(['ink','cloth','tracks'].includes(k)?'clue':'talk')
 $('talk').hidden=false;renderText()
}
function renderText(){
 const box=$('talk')
 box.querySelector('h2').textContent=topics[ui.talk][2]
 box.querySelector('p').textContent=dialog.text[dialog.line]
 box.querySelector('footer').innerHTML='<kbd>E</kbd> '+(dialog.line<dialog.text.length-1?'다음':s.phase==='choose'?'선택 확정':'계속')+'　 <kbd>Esc</kbd> 물러나기'
}
function advance(cancel=false){
 if(!cancel&&++dialog.line<dialog.text.length){renderText();return}
 const key=ui.talk
 ui.talk=null;$('talk').hidden=true;dialog=null
 if(cancel)return
 const result=finishTalk(s,key)
 save()
 if(result==='epilogue'){audio.cue('finish');toast('여정 완료　·　비가 지운 길')}
 if(result==='book')book()
 if(result==='ride'){world.reset(Math.PI);toast('남쪽으로 달려요!　Shift + W')}
 if(result==='end'){
   audio.cue('finish');world.reset(s.yaw);toast('다음 날 아침　·　'+(s.ending==='print'?'첫 호외가 나오다':'인쇄소가 문을 닫다'))
 }
}
function retry(){
 keys.clear();startChase(s);ui.fail=false;$('lost').hidden=true;world.reset(s.yaw);save()
}
function input(e){
 if(!world||ui.book)return
 audio.start()
 const k=e.code
 if(e.repeat)return
 if(ui.fail){if(k==='Enter'||k==='KeyE'||k==='Space')retry();return}
 if(ui.talk){
   if(k==='Escape')advance(true)
   else if(['KeyE','Enter','Space'].includes(k))advance()
   return
 }
 if(k==='Escape'&&world.inspecting&&!ui.pause){world.inspect(s);return}
 if(k==='Escape'){menu(!ui.pause);return}
 if(ui.pause)return
 if(ui.climb&&['KeyE','KeyF','KeyH'].includes(k))return
 if((k==='KeyZ'||k==='KeyN')&&!ui.climb){
   if(world.inspect(s,k==='KeyN'?'nell':'clove')){
     if(ui.photo)ui.hide=false
     ui.photo=false
   }
   else toast(k==='KeyN'?'멈추면 넬을 가까이 볼 수 있습니다':'클로버 곁에 멈추면 가까이 볼 수 있습니다')
   return
 }
 keys.add(k)
 if(k==='KeyF'){
  const before={...s}
  if(mount(s,world.blocks)){
   const from=s.mounted?before:s
   ui.climb={x:from.x,z:from.z,yaw:from.yaw,ground:floorY(from.x,from.z),elapsed:0,lift:s.mounted?0:1}
   audio.cue('mount');save()
  }
  else toast(s.phase==='chase'?'추격 중에는 내릴 수 없습니다':'말 가까이의 평지에서 시도하세요')
 }
 if(k==='KeyH'&&!s.mounted){audio.cue('whistle');s.call=true}
 if(k==='KeyE')startTalk()
 if(k==='KeyP'){ui.photo=!ui.photo;ui.hide=ui.photo}
 if(k==='KeyV')ui.hide=!ui.hide
 if(k==='KeyM'||k==='KeyJ')book(k==='KeyM')
}
function bind(){
 const quality=$('quality')
 quality.value=world.quality
 quality.disabled=!world.canHDR
 quality.onchange=()=>{world.setQuality(quality.value);wasIdle=false}
 addEventListener('resize',()=>{wasIdle=false})
 for(const k of ['sens','volume']){
  const el=$(k);el.value=localStorage.getItem('mc-'+k)??el.value
  el.oninput=()=>localStorage.setItem('mc-'+k,el.value)
 }
 addEventListener('keydown',input)
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>{keys.clear();drag=false})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){
   keys.clear();save();if(!idle())menu(true)
   audio.update(.01,{...s,volume:0,paused:true})
 }})
 addEventListener('pagehide',save)
 addEventListener('pointerdown',()=>audio.start())
 $('game').onpointerdown=e=>{drag=true;$('game').setPointerCapture(e.pointerId)}
 addEventListener('pointerup',()=>drag=false)
 addEventListener('pointermove',e=>{if(!idle()&&drag)world.orbit(e.movementX*.005*$('sens').value,e.movementY*.004*$('sens').value)})
 $('game').onwheel=e=>{if(!idle())world.zoom(Math.sign(e.deltaY)*.104)}
 $('talk').onclick=()=>advance()
 $('retry').onclick=retry;$('menuBtn').onclick=()=>menu(true)
 $('bookBtn').onclick=()=>book();$('mapBtn').onclick=()=>book(true)
 $('resume').onclick=()=>menu(false)
 $('reset').onclick=()=>{
  if($('reset').textContent==='새로운 여정'){$('reset').textContent='저장 덮어쓰고 시작';return}
  clearTimeout(toastId);$('toast').style.opacity=0
  s=opening();save();menu(false);ui.photo=false;ui.climb=null;ui.hide=false;world.reset(1.02,.13)
 }
}
function simulate(dt){
 if(ui.climb){
   const m=ui.climb;m.elapsed+=dt
   const f=smooth(0,.79,m.elapsed);m.lift=s.mounted?f:1-f
   if(f>=1)ui.climb=null
   return
 }
 const down=(...a)=>a.some(k=>keys.has(k))
 const controls={forward:+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),steer:+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),run:down('ShiftLeft','ShiftRight'),slow:down('KeyC'),trot:down('KeyX')}
 while(dt>1e-6){
  const h=Math.min(1/60,dt);dt-=h
  const result=updateSim(s,controls,world.blocks,h)
  if(result==='caught'){keys.clear();audio.cue('fail');ui.fail=true;$('lost').hidden=false;return}
  if(result==='escape'){audio.cue('finish');toast('따돌렸다. 이제 토비의 운명은 내 손에 달렸다.');save()}
 }
 if(s.time-lastSave>4&&s.phase!=='chase')save()
}
let prev,wasIdle=false
function frame(now){
 const interval=Math.max(0,now-prev),dt=Math.min(.1,interval*.001);prev=Math.max(prev,now)
 if(!idle()){simulate(dt);if(loaded&&frames.length<10000)frames.push(interval)}
 if(!idle()||!wasIdle||ui.talk){
   const data=world.draw(dt,s,ui)
   hud(s,world,data.yaw,ui)
   audio.update(dt,{...s,...data,volume:+$('volume').value,paused:ui.pause||ui.fail||ui.book,chase:s.phase==='chase',surface:surface(s)})
 }else hud(s,world,0,ui)
 wasIdle=idle()
 requestAnimationFrame(frame)
}
export async function boot(note){
 note('넬과 클로버, 초원을 준비합니다')
 world=await createWorld($('game'))
 if(s.time>0)world.reset(s.yaw)
 note('철교와 마을을 불러옵니다')
 await world.preload(note)
 // The first pass creates the shadow maps used by the reflected view.
 world.draw(0,s,ui)
 const view=world.draw(0,s,ui)
 hud(s,world,view.yaw,ui)
 $('gate').classList.add('present')
 await world.present()
 bind()
 audio.start()
 const ready=performance.now();prev=ready
 if(s.time>0&&s.phase!=='chase')toast('저장된 여정을 이어갑니다')
 requestAnimationFrame(frame)
 loaded=true
 if(location.search.includes('measure')){
  window.mercy={get state(){return {...s}},get ui(){return {...ui}},get frames(){return frames.slice()},resetFrames(){frames=[]},info:()=>world.info(),gpu:world.gpu,ready,blocks:world.blocks}
 }
}

