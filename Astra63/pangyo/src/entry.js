import {preferences,climate,skies,storage} from './climate.js'
import {icon} from './icons.js'
import youtube from './yt_icon_red_digital.png?inline'

const $=id=>document.getElementById(id)
const panel=$('panel'),canvas=$('world'),content=$('content')
let app,loaded=false,lost=false,hintTimer
function load(){
 try{return JSON.parse(localStorage.getItem(storage))}catch{return null}
}
const prefs=preferences(load())
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
function labels(){
 $('skyIcon').innerHTML=icon(prefs.sky)
 $('skyName').textContent=skies[prefs.sky].name
 $('sound').innerHTML=icon(prefs.volume?'volume':'mute')
 $('sound').setAttribute('aria-label',prefs.volume?'소리 끄기':'소리 켜기')
}
function apply(){
 try{localStorage.setItem(storage,JSON.stringify(prefs))}catch{}
 labels()
 app.settings()
}
async function volume(v){
 prefs.volume=v
 if(v)try{await app.enableSound()}catch{
  prefs.volume=0
  hint('이 브라우저에서는 소리를 켤 수 없습니다.')
 }
 apply()
}
function hint(text){
 clearTimeout(hintTimer)
 if(!text){$('hint').hidden=true;return}
 $('hint').querySelector('span').textContent=text
 $('hint').hidden=false
 hintTimer=setTimeout(()=>{$('hint').hidden=true},4200)
}
function clean(value){
 if(!loaded||lost)return
 $('tour').hidden=value;$('restore').hidden=!value
 document.body.classList.toggle('clean',value)
 hint()
}
function close(){
 if(!panel.open)return
 panel.close()
 app.block(false)
}
function show(mode,title,body){
 hint()
 app.block(true)
 panel.className=mode
 $('panelTitle').textContent=title
 content.innerHTML=body
 panel.showModal()
}
const range=(id,title,min=0,max=100,step=1)=>
 '<label class="range" for="'+id+'">'+title+'<output id="'+id+'Value" for="'+id+'"></output>'+
 '<input type="range" id="'+id+'" aria-label="'+title+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>'
function bindRange(id){
 const input=$(id)
 input.value=prefs[id]
 const sync=()=>{
  $(id+'Value').textContent=input.value+'%'
  input.style.setProperty('--pct',(input.value-input.min)/(input.max-input.min)*100+'%')
 }
 sync()
 input.oninput=()=>{
  sync()
  if(id==='volume')volume(+input.value)
  else{prefs[id]=+input.value;apply()}
 }
}
function weather(){
 const choices=Object.entries(skies).map(([key,{name}])=>
  '<button data-sky="'+key+'">'+icon(key)+name+'</button>').join('')
 show('weather','날씨','<div class="presets">'+choices+'</div>'+range('rain','강수량')+range('mist','안개 농도')+
 '<button id="resetSky" class="reset">기본 날씨로 돌아가기</button>')
 const presets=content.querySelectorAll('[data-sky]')
 function select(){
  for(const b of presets)b.setAttribute('aria-pressed',String(b.dataset.sky===prefs.sky))
  bindRange('rain');bindRange('mist')
 }
 function set(key){
  const {rain,mist}=skies[key]
  Object.assign(prefs,{sky:key,rain,mist})
  apply();select()
 }
 presets.forEach(b=>b.onclick=()=>set(b.dataset.sky))
 $('resetSky').onclick=()=>set('sunset')
 select()
}
function credits(){
 show('credits','제작 정보',
  '<div class="about"><h3>판교 투어</h3><p>판교역과 운중천, 테크노밸리 일대를 자유롭게 둘러보는 3D 투어입니다.</p>'+
  '<a class="channel" href="https://www.youtube.com/@bleng_ue" target="_blank" rel="noopener noreferrer" aria-label="유튜브 @bleng_ue 채널 열기"><img src="'+youtube+'" alt="">@bleng_ue</a>'+
  '<p>거리와 건물은 지도와 항공사진, 로드뷰를 참고해 재구성했습니다. 조형물의 위치와 크기, 옥상 식재와 시설은 자료를 바탕으로 추정했습니다. 거미음료와 공중 이동은 상상으로 더한 체험입니다.</p>'+
  '<p>지도 · <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap 기여자</a> · <a target="_blank" rel="noopener" href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a><br>거리 참고 · <a target="_blank" rel="noopener" href="https://kko.to/hjLnogaJ0i">카카오맵 스카이뷰·로드뷰</a><br>그래픽 · Three.js · WebGL 2<br>음향 · 실시간 합성</p></div>')
}
function settings(){
 show('settings','투어 설정',
  '<label class="quality">화질<select id="quality" aria-label="화질"><option value="auto">자동</option><option value="low">성능 우선</option><option value="high">화질 우선</option><option value="ultra">시네마틱</option></select></label>'+
  range('exposure','화면 밝기',60,150,5)+range('sensitivity','시점 감도',25,200,5)+range('volume','주변 소리')+
  '<details open><summary>둘러보는 방법</summary><p>원하는 방향으로 패드를 밀거나 길게 누르세요. 바깥쪽까지 밀면 더 빠르게 이동합니다. 화면을 드래그하면 걸으면서 시선을 돌릴 수 있어요.</p>'+
  '<p>투어 지도에서 옥상을 고르면 정원과 테라스 12곳에 바로 갈 수 있어요. 한화 옥상정원은 조형물·정원 코스의 첫 장소입니다.</p>'+
  '<p>벽을 향해 점프를 길게 누르면 옥상에 오릅니다. 판교역 1번 출구 자판기에서 거미음료를 마시면 발사 버튼이 생겨요. 꾹 누른 채 밀어 방향을 바꾸고, 놓으면 관성으로 이동합니다.</p>'+
  '<p>WASD 이동 · Shift 달리기 · 방향키 시점 · Space 점프 · F 또는 우클릭 발사 · M 지도 · V 풍경 보기</p></details>'+
  '<button class="reset" id="about">제작 정보</button>')
 $('about').onclick=credits
 $('quality').value=prefs.quality
 $('quality').onchange=()=>{prefs.quality=$('quality').value;apply()}
 for(const id of ['exposure','sensitivity','volume'])bindRange(id)
}
const course=()=>app.state().roof>=0?'roof':app.state().art>=0
const list=collection=>collection==='roof'?app.roofStops:collection?app.artStops:app.stops
const current=collection=>collection==='roof'?app.state().roof:collection?app.state().art:app.state().index
function visit(i,collection){
 hint();close()
 const n=list(collection).length
 app.travel((i+n)%n,collection)
}
function step(delta){
 const collection=course()
 visit(current(collection)+delta,collection)
}
function map(collection=course()){
 const here=current(collection)
 const places=list(collection)
 const plan=panel.open&&content.classList.contains('planOnly')
 $('streets').setAttribute('aria-pressed',String(!collection))
 $('art').setAttribute('aria-pressed',String(collection===true))
 $('roofs').setAttribute('aria-pressed',String(collection==='roof'))
 const pins=[],items=[]
 places.forEach(([name,,,,,area],i)=>{
  const [x,y]=app.pinPosition(i,collection)
  const active=i===here?' aria-current="location"':''
  const n=String(i+1).padStart(2,'0')
  pins.push('<button style="left:'+x+'%;top:'+y+'%" title="'+name+'" aria-label="지도에서 '+name+' 이동" data-stop="'+i+'"'+active+'>'+n+'</button>')
  items.push('<button aria-label="'+name+'" data-stop="'+i+'"'+active+'><b>'+n+'</b><div>'+name+'<small>'+area+'</small></div>'+icon('right')+'</button>')
 })
 show('map','투어 지도','<div class="tabs"><button aria-pressed="true">장소 목록</button><button aria-pressed="false">지도 보기</button></div>'+
  '<div class="mapBody"><div class="paper"><div class="plan"><canvas id="chart" width="1190" height="1460"></canvas><span class="north">N</span>'+pins.join('')+'</div>'+
  '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></div>'+
  '<div class="places">'+items.join('')+'</div></div>')
 app.paintMap($('chart'),collection)
 content.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>visit(+b.dataset.stop,collection))
 const tabs=content.querySelectorAll('.tabs button')
 tabs.forEach((b,i)=>b.onclick=()=>{
  content.classList.toggle('planOnly',i===1)
  tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===b)))
  if(!i)focusStop()
 })
 function focusStop(){
  const current=content.querySelector('.places [aria-current]')
  if(current)current.parentElement.scrollTop=current.offsetTop-(current.parentElement.clientHeight-current.offsetHeight)/2
 }
 content.className=''
 if(plan)tabs[1].click()
 else focusStop()
}

$('credits').onclick=credits
$('drink').onclick=()=>{hint();app.consume()}
$('weather').onclick=weather
$('settings').onclick=settings
$('sound').onclick=()=>volume(prefs.volume?0:60)
$('clean').onclick=()=>clean(true)
$('restore').onclick=()=>clean(false)
$('radar').onclick=$('map').onclick=()=>map()
$('streets').onclick=()=>map(false)
$('art').onclick=()=>map(true)
$('roofs').onclick=()=>map('roof')
$('prev').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
$('close').onclick=close
panel.oncancel=e=>{e.preventDefault();close()}
panel.addEventListener('pointerdown',e=>{
 if(e.target!==panel)return
 const rect=panel.getBoundingClientRect()
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)close()
})
if(document.fullscreenEnabled){
 $('full').hidden=false
 $('full').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()
  }catch{hint('전체 화면을 열 수 없습니다.')}
 }
 document.addEventListener('fullscreenchange',()=>{
  $('full').innerHTML=icon(document.fullscreenElement?'exit':'full')
  $('full').setAttribute('aria-label',document.fullscreenElement?'전체 화면 종료':'전체 화면')
 })
}
document.addEventListener('keydown',e=>{
 if(!loaded||lost||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 if(panel.open){
  if(e.code==='KeyM'&&panel.className==='map')close()
  return
 }
 if(e.code==='KeyM'){clean(false);map()}
 else if(e.code==='KeyV')clean(!$('tour').hidden)
 else if(e.code==='Escape')clean(false)
 else if(e.code==='KeyE'&&!$('drink').hidden)app.consume()
 else if(e.code==='KeyW')hint()
})
for(const el of [canvas,$('stick'),$('jump'),$('fire')])el.addEventListener('pointerdown',()=>hint())
document.addEventListener('visibilitychange',()=>{
 if(!loaded||lost)return
 if(document.hidden)app.pause()
 else app.resume()
})
const report=text=>{$('status').textContent=text}
function fallback(text){
 $('boot').hidden=false;$('tour').hidden=true;$('restore').hidden=true
 $('boot').classList.add('error')
 report(text);$('retry').hidden=false
}
$('retry').onclick=()=>location.reload()
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();lost=true
 if(panel.open)close()
 fallback('그래픽 연결이 끊어졌습니다. 복구를 기다리고 있어요.')
})
canvas.addEventListener('webglcontextrestored',()=>requestAnimationFrame(()=>{
 if(!loaded){location.reload();return}
 lost=false
 $('boot').hidden=true
 clean(false);app.resume()
}))
async function start(){
 labels()
 const started=performance.now()
 try{
  const {create}=await import('./main.js')
  app=create(canvas,prefs,climate,report)
  $('total').textContent=app.stops.length
  await app.prepare()
  if(lost)return
  app.render()
  await new Promise(ok=>requestAnimationFrame(ok))
  if(lost)return
  loaded=true
  $('boot').hidden=true;$('tour').hidden=false
  if(!document.hidden)app.resume()
  if(prefs.volume)document.addEventListener('pointerdown',()=>volume(prefs.volume),{once:true})
  hint()
  if(new URLSearchParams(location.search).has('measure'))window.pangyo={...app,boot:performance.now()-started}
 }catch(e){
  console.error(e)
  fallback('거리를 불러올 수 없습니다. WebGL 2 지원 여부와 연결 상태를 확인해 주세요.')
 }
}
start()
