const start=document.querySelector('#enter'), label=document.querySelector('#beginLabel')
const status=document.querySelector('#progressNote'),gate=document.querySelector('#gate')
const bytes=Number(gate.dataset.bytes)
const message=Number.isFinite(bytes)?'예상 다운로드  ·  '+(bytes/1048576).toFixed(2)+' MiB':'로컬 개발 빌드'
status.textContent=message
try{if(JSON.parse(localStorage.getItem('mercy-creek-v1'))?.version===1)label.textContent='여정 이어가기'}catch{}
let failed=false
start.onclick=async()=>{
 if(failed){location.reload();return}
 start.disabled=true
 window.downloadAt=performance.now()
 gate.setAttribute('aria-busy','true')
 label.textContent='불러오는 중'
 status.textContent='게임과 렌더러를 준비합니다'
 try{
   const {boot}=await import('./main.js')
   await boot(t=>status.textContent=t)
   gate.hidden=true
 }catch(e){
   console.error(e)
   gate.classList.remove('present')
   failed=true;start.disabled=false
   gate.removeAttribute('aria-busy')
   label.textContent='다시 시도'
   gate.hidden=false
   status.textContent='연결 상태와 WebGL 2 지원을 확인해 주세요.'
 }
}
document.addEventListener('keydown',e=>{
 if(e.code==='Enter'&&!gate.hidden&&!start.disabled){
  e.stopImmediatePropagation();e.preventDefault();start.click()
 }
})
