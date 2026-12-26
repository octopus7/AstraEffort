import {localize} from './lang/catalog.js';
import {t,count,stars} from './lang/text.js';
import {controls,label,description,featuredOrder,scoreOrder,showAssessment} from './filters.js';
import {thumbnails} from './stage.js';
const $=s=>document.querySelector(s),grid=$('#grid'),dialog=$('dialog'),nav=$('nav'),search=$('input');
const narrow=controls(redraw);
const watch=thumbnails((id,v)=>import('/CodeOnly/'+id+'/model.js?v='+v));
const phases={queued:'대기 중',extract:'메시 추출',image:'이미지 생성',bake:'UV · 베이크',validate:'GLB 검사',done:'GLB',failed:'실패 · 재시도'};
let data=[],filter='all',last='',current,live,token=0,usingGLB=false,seq=0,timer;
const pending=p=>!p.version||p.job&&!['failed','done'].includes(p.job.stage);
const match={all:p=>true,unrated:p=>p.version&&!p.rating,rated:p=>p.rating,busy:pending,glb:p=>p.job};
const url=p=>'/CodeOnly/'+p.id+'/',file=p=>url(p)+'GLB/'+p.job.key+'/model.glb';
const spin='<span class="spin"></span>';
function note(message){$('#note').textContent=message;$('#note').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('#note').hidden=true,4000)}
async function update(path,id,rating){
 try{
  const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,rating})});
  const body=await r.json();if(!r.ok)throw Error(body);
  await refresh();if(path==='convert')note(t('GLB 작업 대기열에 추가했습니다.'));
 }catch(e){note(t(e.message))}
}
function actions(p){
 const disabled=p.version?'':' disabled';
 let html='<div class="stars" aria-label="'+p.name+' · '+t('별점')+'">';
 for(let i=1;i<=5;i++)html+='<button data-rate="'+i+'" class="'+(i<=p.rating?'lit':'')+'" aria-label="'+stars(i)+'" aria-pressed="'+(i===p.rating)+'" title="'+(i===p.rating?t('별점 지우기'):stars(i))+'"'+disabled+'><svg viewBox="0 0 24 24"><path d="m12 2 3 6.2 6.9 1-5 4.8 1.2 6.9-6.1-3.3-6.1 3.3L7 14 2 9.2l6.9-1Z"/></svg></button>';
 const ready=p.job?.stage==='done';
 return html+'</div><button data-convert title="'+(ready?t('GLB 다운로드'):t('이미지 생성 · UV 배치 · GLB 변환'))+'" class="convert"'+(pending(p)?' disabled':'')+'>GLB '+(ready?'↓':'→')+'</button>'
}
function bind(el,p){
 el.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{const n=+b.dataset.rate;update('rating',p.id,p.rating===n?0:n)});
 el.querySelector('[data-convert]').onclick=()=>{
  if(p.job?.stage==='done')location.href=file(p)+'?download';
  else update('convert',p.id);
 }
}
function filtered(scope=narrow(data)){
 const a=scope.filter(match[filter]);
 const by=$('#order').value;
 if(by==='score')return scoreOrder(a);
 if(by==='featured')return featuredOrder(a);
 return a.sort((a,b)=>by==='recent'?b.version-a.version:by==='high'?b.rating-a.rating:by==='low'?(a.rating||6)-(b.rating||6):0)
}
const nodes=new Map();
function redraw(){
 const scope=narrow(data);
 const n=data.filter(match.rated).length;
 $('#score').textContent=n+' / '+data.length;$('progress').max=data.length;$('progress').value=n;
 for(const b of document.querySelectorAll('[data-filter]')){
  b.classList.toggle('on',b.dataset.filter===filter);
  b.querySelector('i').textContent=scope.filter(match[b.dataset.filter]).length;
  b.onclick=()=>{filter=b.dataset.filter;redraw()}
 }
 const list=filtered(scope);
 $('#count').textContent=count(list.length);
 $('#empty').hidden=!!list.length;
 const keep=new Set(list.map(p=>p.id));
 for(const el of Array.from(grid.children))if(!keep.has(el.id))el.remove();
 list.forEach((p,i)=>{
  let el=nodes.get(p.id);
  if(!el){el=document.createElement('article');el.id=p.id;nodes.set(p.id,el)}
  const key=JSON.stringify(p);
  if(key!==el.dataset.key){
    const reused=el.querySelector('canvas[data-prop]');
    el.dataset.key=key;
    const state=p.job?'<span class="badge '+p.job.stage+'">'+(pending(p)?spin:'')+t(phases[p.job.stage])+'</span>':'';
    el.innerHTML='<button class="art" aria-label="'+p.name+' · '+t('3D 보기')+'" '+(p.version?'':'disabled')+'>'+label(p)+''+state+
     (p.version?'<canvas width="1" height="1" data-prop="'+p.id+'" data-v="'+p.version+'"></canvas><span class="status">'+spin+'</span>':'<span class="waiting">'+spin+t('제작 중')+'</span>')+'</button>'+
     '<div class="caption"><h3>'+p.name+'</h3><small>'+p.category+'</small></div><div class="actions">'+actions(p)+'</div>';
    if(reused&&+reused.dataset.v===p.version)el.querySelector('canvas').replaceWith(reused);
    el.querySelector('.art').onclick=()=>openProp(p);
    bind(el,p);
  }
  if(grid.children[i]!==el)grid.insertBefore(el,grid.children[i]||null);
 });
 watch();if(current)details();
}
function details(){
 const p=data.find(p=>p.id===current);
 showAssessment(p.code);
 $('#title').textContent=p.name;$('#num').textContent=p.code;
 $('#details').textContent=description(p)+'  ·  '+p.info.triangles.toLocaleString()+' '+t('삼각형');
 $('#actions').innerHTML=actions(p);bind($('#actions'),p);
 $('#toggle').hidden=$('#download').hidden=p.job?.stage!=='done';
 $('#toggle').textContent=usingGLB?t('코드 보기'):t('GLB 보기');
 if(p.job?.stage==='done')$('#download').href=file(p)+'?download';
 $('#jobinfo').textContent=p.job?t(phases[p.job.stage])+'   '+(t(p.job.error)||'CodeOnly/'+p.folder+'/'+p.id+'/GLB/'+p.job.key+'/'):t('드래그로 회전 · 휠로 확대 · 방향키로 이전 / 다음');
}
function unload(){token++;live?.dispose();live=null;$('#canvas').replaceChildren()}
async function openProp(p,glb=false){
 unload();current=p.id;usingGLB=glb;const key=token;
 if(!dialog.open)dialog.showModal();details();$('#loading').innerHTML=spin+' '+t('3D 불러오는 중');
 try{
  const [{mount},mod]=await Promise.all([import('./stage.js'),import(url(p)+'model.js?v='+p.version)]);
  let model=mod;
  if(glb){
   const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
   const {scene}=await new GLTFLoader().loadAsync(file(p));model={view:mod.view,createProp:()=>scene};
  }
  if(key!==token)return;
  const canvas=document.createElement('canvas');$('#canvas').append(canvas);
  live=mount(canvas,model,true);$('#loading').textContent='';
 }catch(e){if(key===token)$('#loading').textContent=t('3D 로딩 실패')+' · '+e.message}
}
function step(n){
 const list=filtered().filter(p=>p.version);if(!list.length)return;
 const i=list.findIndex(p=>p.id===current);openProp(list[(i+n+list.length)%list.length]);
}
$('#home').onclick=()=>live?.show();$('#toggle').onclick=()=>openProp(data.find(p=>p.id===current),!usingGLB);
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
dialog.onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};$('.close').onclick=()=>dialog.close();
dialog.onclose=()=>{unload();current=null};

$('#order').onchange=redraw;
async function refresh(){
 const version=++seq;
 try{const r=await fetch('/api/props');if(!r.ok)throw Error();const s=await r.text();if(version!==seq||last===s)return;data=JSON.parse(s).map(localize);redraw();last=s}
 catch(e){note(t('로컬 서버 연결을 확인해 주세요.'))}
}
async function poll(){
 if(!document.hidden)await refresh();
 setTimeout(poll,!data.length||data.some(pending)?3000:30000);
}
poll();document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
