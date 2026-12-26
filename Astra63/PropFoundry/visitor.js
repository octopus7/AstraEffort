import {t,lang} from './lang/text.js';
import {activity,clearActivity} from './activity.js';

// This module is imported only by the static showcase.
export function visitorTools(dialog){
 const viewer=dialog.querySelector('.viewer');
 const controls=document.createElement('div');
 controls.className='visitor-tools';
 controls.innerHTML='<button id="uv-preview"></button><button id="export-glb">GLB ↓</button>';
 dialog.querySelector('.meta').prepend(controls);
 const preview=controls.firstChild,download=controls.lastChild;
 download.title=t('텍스처 내장 GLB 다운로드')+' · '+t('표면 색상과 기존 텍스처를 고유 UV에 굽습니다.');
 download.setAttribute('aria-label',t('텍스처 내장 GLB 다운로드'));
 const panel=document.createElement('div');panel.id='uv-panel';panel.hidden=true;
 panel.innerHTML='<div class="uv-scroll"><canvas></canvas></div><div class="uv-bar">'+
  '<label><input type="checkbox" checked> '+t('UV 선')+'</label><output></output>'+
  '<button aria-label="'+t('축소')+'">−</button><button aria-label="'+t('확대')+'">+</button></div>';
 viewer.querySelector('#prev').before(panel);
 const lines=panel.querySelector('input'),canvas=panel.querySelector('canvas'),scroll=panel.firstChild;
 canvas.setAttribute('aria-label',t('기본색')+' · UV');
 const [minus,plus]=panel.querySelectorAll('button');
 const status=dialog.querySelector('#loading');
 let object,code,cache,controller,zoom=1,busy=false;
 function scale(n){
  zoom=Math.max(1,Math.min(n,8));
  const edge=Math.min(scroll.clientWidth,scroll.clientHeight)*zoom;
  canvas.style.width=canvas.style.height=edge+'px';
  scroll.classList.toggle('zoomed',zoom>1);
  minus.disabled=zoom===1;plus.disabled=zoom===8;
 }
 new ResizeObserver(()=>{if(!panel.hidden)scale(zoom)}).observe(scroll);
 minus.onclick=()=>scale(zoom/2);plus.onclick=()=>scale(zoom*2);
 scroll.onpointerdown=e=>{
  if(zoom>1&&e.pointerType==='mouse'&&e.button===0)scroll.setPointerCapture(e.pointerId);
 };
 scroll.onpointermove=e=>{
  if(e.pointerType==='mouse'&&scroll.hasPointerCapture(e.pointerId)){
   scroll.scrollLeft-=e.movementX;scroll.scrollTop-=e.movementY;
  }
 };
 function draw(){
  const {size,uv,atlas,triangles}=cache;
  canvas.width=canvas.height=Math.min(size,2048);
  const ctx=canvas.getContext('2d'),w=canvas.width;
  ctx.drawImage(atlas,0,0,w,w);
  if(lines.checked){
   ctx.lineWidth=1.2;ctx.strokeStyle='rgba(121,245,255,.9)';
   for(let i=0;i<uv.length;i+=6){
    if(i%6000===0)ctx.beginPath();
    ctx.moveTo(uv[i]*w,uv[i+1]*w);ctx.lineTo(uv[i+2]*w,uv[i+3]*w);
    ctx.lineTo(uv[i+4]*w,uv[i+5]*w);ctx.closePath();
    if(i%6000===5994||i+6===uv.length)ctx.stroke();
   }
  }
  panel.querySelector('output').textContent=size+'² · '+triangles.toLocaleString(lang)+' '+t('삼각형');
 }
 lines.onchange=draw;
 function toggle(show){
  panel.hidden=!show;viewer.classList.toggle('uv-open',show);
  preview.textContent=t(show?'3D로 돌아가기':'UV 미리보기');
  preview.setAttribute('aria-pressed',String(show));
  if(show){draw();scale(1);scroll.scrollTo(0,0)}
  else canvas.width=canvas.height=1;
 }
 function lock(active){
  busy=active;preview.disabled=download.disabled=active||!object;
 }
 function reset(model,id){
  controller?.abort();cache=null;object=model;code=id;
  toggle(false);lock(false);status.textContent='';
 }
 viewer.addEventListener('click',e=>{
  if(e.target.id==='prop-state')reset(object,code);
 });
 async function run(save){
  if(!object||busy)return;
  if(!save&&!panel.hidden){clearActivity();toggle(false);return}
  controller=new AbortController();
  const {signal}=controller;
  lock(true);
  status.textContent=t(save?'GLB 만드는 중':'UV 준비 중');
  try{
   if(!cache){
    const {prepare}=await import('./web-export/index.js');
    if(signal.aborted)return;
    const result=await prepare(object,{workerURL:'/uv-worker.js',signal});
    if(signal.aborted)return;
    cache=result;
   }
   if(save){
    const blob=await cache.glb();
    if(signal.aborted)return;
    const a=document.createElement('a');
    const url=URL.createObjectURL(blob);a.href=url;a.download=code+'.glb';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
   }else toggle(true);
   status.textContent='';
   activity(save?'glb':'uv',code);
  }catch(e){
   if(signal.aborted)return;
   console.error(e);status.textContent=t(save?'GLB 내보내기 실패':'UV 미리보기 실패');
  }finally{if(!signal.aborted)lock(false)}
 }
 preview.onclick=()=>run(false);download.onclick=()=>run(true);
 reset();
 return reset;
}
