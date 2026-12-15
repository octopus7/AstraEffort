const $=id=>document.getElementById(id)
const storage='pangyo.bus.1'
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const prefs={volume:60,sensitivity:100,quality:'auto',exposure:100,rain:70,...(read(storage+'.prefs')||{})}
let app=null,mode='',loading=false,api,ctx,graphicsLost=false
const gate=$('gate'),panel=$('panel'),overlay=$('overlay'),canvas=$('world')
if($('gateNote').textContent.includes('__SIZE__'))$('gateNote').innerHTML='<span></span>데스크톱 브라우저 &nbsp; / &nbsp; 개발 빌드'
function saved(){const m=read(storage);return m?.version===1&&Number.isInteger(m.stage)&&m.stage>0&&m.stage<5?m.stage:0}
function title(){
 $('startText').textContent=saved()?'임무 이어하기':'임무 시작'
 $('waves').setAttribute('d',prefs.volume?'M16 8q4 4 0 8m3-11q7 7 0 14':'m16 9 6 6m-6 0 6-6')
}
title()
function apply(){
 write(storage+'.prefs',prefs);title()
 app?.settings()
}
$('sound').onclick=()=>{prefs.volume=prefs.volume?0:60;apply()}
function lock(){
 if(document.pointerLockElement!==canvas){
  try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
 }
}
function hide(){
 mode='';overlay.hidden=true;panel.className=''
 if(gate.hidden){lock();app.resume()}
}
function dialog(id,label,content,buttons){
 mode=id;panel.className=id==='map'?'map':''
 overlay.classList.toggle('tune',gate.hidden&&id==='settings')
 overlay.hidden=false
 panel.innerHTML=(id==='map'?'<canvas width="600" height="710" id="chart"></canvas>':'')+'<div><div class="cap">PANGYO &nbsp; / &nbsp; 01</div><h2 id="modalTitle">'+label+'</h2>'+content+'</div>'
 for(const [text,cb,primary] of buttons){
  const button=document.createElement('button');button.textContent=text;button.className=primary?'primary':'outline'
  button.onclick=cb;panel.lastElementChild.append(button)
 }
 panel.querySelector('button')?.focus({preventScroll:true})
}
const row=(label,v)=>'<div class="row"><span>'+label+'</span>'+v+'</div>'
const keys=[['이동 · 달리기','WASD · Shift'],['시점 이동','마우스 / 방향키'],['상호작용','E'],['펄스 방출','왼쪽 클릭 / F'],['점프','Space'],['지도 · 일시정지','M · Esc'],['화면 정보 숨기기','V']]
function back(){if(gate.hidden)pause();else hide()}
function help(){
 dialog('how','조작법',keys.map(([a,b])=>row(a,'<kbd>'+b+'</kbd>')).join('')+'<p>포인터가 고정되지 않을 때는 마우스로 드래그해 둘러보세요. 드론에 조준점이 닿으면 붉은색으로 바뀝니다.</p>',[['돌아가기',back,true]])
}
let previewFrame=0
function preview(){
 cancelAnimationFrame(previewFrame)
 let count=8
 function draw(){
  if(mode!=='settings'||!gate.hidden||graphicsLost)return
  app.render()
  if(--count)previewFrame=requestAnimationFrame(draw)
 }
 previewFrame=requestAnimationFrame(draw)
}
window.addEventListener('resize',()=>{if(mode==='settings')preview()})
function settings(){
 const range=(id,label,lo,hi,step=1)=>row(
  '<label for="'+id+'">'+label+'</label><output for="'+id+'" id="'+id+'Value"></output>',
  '<input aria-label="'+label+'" id="'+id+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'">')
 const quality=row('화질','<select aria-label="화질" id="quality"><option value="auto">자동</option><option value="low">성능 우선</option><option value="high">화질 우선</option><option value="ultra">시네마틱</option></select>')
 dialog('settings','설정',range('volume','음량',0,100)+range('sensitivity','시점 감도',25,200)+
  quality+range('exposure','화면 밝기',60,150,5)+range('rain','렌즈 빗방울',0,100,5)+'<p id="qualityHint"></p>',[['돌아가기',back,true]])
 const hint={
  auto:'그래픽 환경에 따라 성능 우선 또는 화질 우선을 선택합니다.',
  low:'반사와 그림자 해상도를 낮추고 렌즈 빗방울 효과를 끕니다.',
  high:'부드러운 그림자와 빛이 스며드는 안개를 표현합니다.',
  ultra:'더 정밀한 반사와 그림자를 위해 해상도를 높입니다. 고성능 그래픽 카드에 권장합니다.'
 }
 for(const id of ['volume','sensitivity','quality','exposure','rain']){
  const el=$(id)
  function describe(){
   if(id==='quality')$('qualityHint').textContent=hint[el.value]
   else $(id+'Value').textContent=el.value+'%'
  }
  el.value=prefs[id];describe()
  el.oninput=()=>{
   prefs[id]=id==='quality'?el.value:+el.value
   apply();describe()
   if(id==='quality'||id==='exposure'||id==='rain')preview()
  }
 }
 if(gate.hidden)preview()
}
$('how').onclick=help;$('settings').onclick=settings
$('credits').onclick=()=>dialog('credits','제작 정보','<p>판교 〈마지막 버스〉<br>Three.js · WebGL 2 · Vite</p><p>실제 지형에서 영감을 얻은 가상의 이야기입니다. 인물과 사건, 일부 도로 및 외관은 게임을 위해 재구성했습니다.</p><p>지도 원자료 <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap 기여자 · ODbL</a><br>표지 일러스트 · OpenAI 이미지 생성<br>음향 · 실시간 합성</p>',[['닫기',hide,true]])
function menu(){
 mode='';overlay.hidden=true;gate.hidden=false;$('hud').hidden=true;app.stop();title();document.exitPointerLock?.()
}
function pause(){
 const buttons=[['계속하기',hide,true],['지도',map],['조작법',help],['설정',settings]]
 if(!app.state().explore)buttons.push(['임무 처음부터',()=>dialog('reset','임무 재시작','<p>현재 체크포인트를 지우고 판교역에서 시작할까요?</p>',[['처음부터 시작',()=>{write(storage,null);restart(0)},true],['취소',pause]])])
 buttons.push(['시작 화면',menu])
 dialog('pause','일시정지','',buttons)
}
function map(){
 const s=app.state()
 const b=s.explore?app.stops.map(([, ,z],i)=>({z,i})).sort((a,b)=>b.z-a.z)
  .map(({i})=>[app.stops[i][0],()=>{app.travel(i);hide()}]):[]
 dialog('map','판교 작전 지도','<p id="key">▲ 현재 위치 &nbsp; ◇ 목표 &nbsp; <span style="color:#76ddc2">━ 보행로</span> &nbsp; <span style="color:#ff9175">■ 진입 불가</span></p><p>'+(s.explore?'장소를 선택하면 바로 이동합니다.':app.objective())+'</p>',[...b,['지도 닫기',hide,true]])
 if(s.explore){
  const choices=document.createElement('div')
  choices.className='destinations'
  const buttons=panel.querySelectorAll('button')
  for(const button of Array.from(buttons).slice(0,-1))choices.append(button)
  buttons[buttons.length-1].before(choices)
 }
 app.paintMap($('chart'))
}
function restart(stage,explore=false){app.reset(stage,explore);hide()}
function open(id){
 if(!app||!gate.hidden||mode)return
 app.pause();document.exitPointerLock?.()
 const s=app.state()
 if(id==='map')return map()
 if(id==='dead')return dialog(id,'통신 두절','<p>보호막이 소진됐습니다. 드론의 교란이 멈추면 보호막이 회복됩니다.</p>',[['체크포인트 재시도',()=>restart(s.stage),true],['시작 화면',menu]])
 if(id==='end')return dialog(id,'마지막 버스 출발','<p>박대박 병장, 두 승객 모두 탑승했습니다.</p>'+row('드론 해제',s.score+' 기')+row('이번 플레이',Math.floor(s.elapsed/60)+'분 '+Math.floor(s.elapsed%60)+'초'),[['자유 탐색',()=>restart(0,true),true],['시작 화면',menu]])
 pause()
}
async function enter(explore){
 if(loading||graphicsLost)return
 loading=true
 for(const el of gate.querySelectorAll('button'))el.disabled=true
 $('loading').hidden=false;$('gateNote').textContent='판교역과 주변 거리를 준비하고 있습니다…'
 try{
  const started=performance.now()
  ctx??=new AudioContext();ctx.resume().catch(()=>{})
  lock()
  api??=await import('./main.js')
  if(!app)app=api.create(canvas,prefs,ctx,open,stage=>write(storage,{stage,version:1}),lock)
  app.reset(explore?0:saved(),explore)
  $('gateNote').textContent='판교역의 노을과 주변 조명을 준비하고 있습니다…'
  await app.prepare(note=>{$('gateNote').textContent=note})
  if(graphicsLost)return
  app.render()
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
  if(graphicsLost)return
  gate.hidden=true;app.resume()
  if(location.search.includes('measure'))window.pangyo={...app,boot:performance.now()-started}
  $('gateNote').textContent='데스크톱 브라우저  /  준비 완료'
 }catch(error){
  document.exitPointerLock?.()
  $('gateNote').textContent='시작하지 못했습니다. WebGL 2와 연결 상태를 확인하고 다시 시도하세요.'
  console.error(error)
 }finally{
  loading=false;$('loading').hidden=true
  for(const el of gate.querySelectorAll('button'))el.disabled=false
 }
}
// A GPU reset must not advance the mission while the player cannot see it.
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 graphicsLost=true
 document.exitPointerLock?.()
 dialog('lost','그래픽 연결 일시 중단','<p>화면이 복구되면 이어서 플레이할 수 있습니다. 복구되지 않으면 마지막 저장 지점에서 다시 시작하세요.</p>',[
  ['다시 불러오기',()=>location.reload(),true]
 ])
})
canvas.addEventListener('webglcontextrestored',()=>requestAnimationFrame(()=>{
 graphicsLost=false;mode='';overlay.hidden=true
 if(gate.hidden){
  const state=app.state()
  open(state.dead?'dead':state.ending>7?'end':'pause')
 }else if(!loading) $('gateNote').textContent='그래픽 연결 복구 완료'
}))
$('start').onclick=()=>enter(false);$('explore').onclick=()=>enter(true)
document.addEventListener('keydown',e=>{
 if(e.repeat||loading||graphicsLost)return
 if(mode){
  if(e.code==='Escape'||(e.code==='KeyM'&&mode==='map')){
   if(['dead','end'].includes(mode))return
   if(['settings','how','reset'].includes(mode))back();else hide()
  }
 }else if(gate.hidden){
  if(e.code==='Escape')open('pause')
  if(e.code==='KeyM')open('map')
 }else if(e.code==='Enter'&&e.target===document.body)enter(false)
})
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&!loading&&!mode&&!gate.hidden)open('pause')})
window.addEventListener('blur',()=>{if(!loading)open('pause')})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!loading)open('pause')})
