import {t,lang} from './lang/text.js';
import {stats} from './.local/edition.js';
import {readLikes,compact,adjusted} from './stats/likes.js';

const messages={like:'좋아요에 추가했습니다',unlike:'좋아요에서 지웠습니다',uv:'UV 미리보기',glb:'다운로드 시작'};
const actionURL=/^\/(like|unlike|uv|glb)\/[FIM]\d{3}\/?$/;
const dialog=document.querySelector('dialog');
const note=document.querySelector('#note');
let timer;

// Each virtual page is a confirmation of a completed action. A URL alone
// must never toggle a like, run the exporter or open a download.
export function clearActivity(){
 clearTimeout(timer);
 note.hidden=true;
 if(actionURL.test(location.pathname))history.replaceState(null,'','/'+location.search+location.hash);
}
clearActivity();
window.addEventListener('popstate',()=>{
 clearActivity();
 if(dialog.open)dialog.close();
});
document.addEventListener('input',e=>{
 if(e.target.matches('input[type=search],select,#shared'))clearActivity();
},true);
document.addEventListener('click',e=>{
 if(e.target.closest('[data-theme],[data-group],#prop-state,#language'))clearActivity();
},true);

export function activity(action,code,temporary=false){
 if(!Object.hasOwn(messages,action)||!/^([FIM]\d{3})$/.test(code))return;
 clearActivity();
 // Keep the actual filter query intact. Cloudflare Web Analytics groups by path.
 try{history.pushState({action,code},'','/'+action+'/'+code+location.search+location.hash)}catch{}
 (dialog.open?dialog:document.body).append(note);
 note.textContent=code+' · '+t(messages[action])+(temporary?' · '+t('이 탭에만 저장됩니다'):'');
 note.hidden=false;
 timer=setTimeout(clearActivity,3000);
}

const icon='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 21C9 18 2 14 2 8.4C2 3 8.5 1.2 12 6C15.5 1.2 22 3 22 8.4C22 14 15 18 12 21Z"/></svg>';
const prefix='propfoundry.like.';
export function likes(items,redraw){
 const saved=new Set(),buttons=new Map();
 const historyByCode=new Map(),through=stats.through?Date.parse(stats.through):-1;
 function remember(code,rows){
  historyByCode.set(code,compact(rows,through));
  if(rows.at(-1)?.[1])saved.add(code);else saved.delete(code);
 }
 const filter=document.createElement('button');
 filter.id='liked-only';filter.innerHTML=icon+'<span>'+t('내 좋아요')+'</span><i></i>';
 document.querySelector('.themes>div').after(filter);
 const detail=document.createElement('button');
 detail.className='heart';dialog.querySelector('.close').before(detail);
 let only=false,current;
 const count=()=>{filter.querySelector('i').textContent=saved.size;filter.setAttribute('aria-pressed',String(only))};
 filter.onclick=()=>{clearActivity();only=!only;count();redraw()};
 if(stats.asOf){
  const stamp=document.createElement('small');
  stamp.id='as-of';stamp.textContent=t('추정치')+' · '+t('집계 기준일')+' '+stats.asOf;
  stamp.title=stats.through+' · '+stats.processedAt;
  document.querySelector('.subtitle').after(stamp);
 }
 function paint(button,p){
  const active=saved.has(p.code);
  const hint=t(active?'좋아요 취소':'좋아요')+' · '+p.name;
  button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',hint);
  button.title=hint;
  const total=adjusted(stats.counts[p.code]?.likes??0,historyByCode.get(p.code)??[],through);
  button.dataset.code=p.code;
  button.innerHTML=icon+(stats.asOf||total?'<span>'+total.toLocaleString(lang)+'</span>':'');
 }
 function update(p,rows){
  remember(p.code,rows);
  paint(buttons.get(p.code),p);
  if(current===p)paint(detail,p);
  count();if(only)redraw();
 }
 function toggle(p){
  const active=!saved.has(p.code);
  const rows=historyByCode.get(p.code)??[];
  const at=Math.max(Date.now(),rows.at(-1)?.[0]??0);
  const next=[...rows,[at,active]];
  let temporary=false;
  try{
   localStorage.setItem(prefix+p.code,JSON.stringify(next));
  }catch{temporary=true}
  update(p,next);
  activity(active?'like':'unlike',p.code,temporary);
 }
 detail.onclick=()=>toggle(current);
 try{
  for(const p of items){
   const raw=localStorage.getItem(prefix+p.code);
   if(raw)remember(p.code,readLikes(raw));
  }
 }catch{}
 count();
 window.addEventListener('storage',e=>{
  if(e.key===null){
   for(const p of items)if(historyByCode.has(p.code))update(p,[]);
  }else if(e.key.startsWith(prefix)){
   const p=items.find(p=>prefix+p.code===e.key);
   if(p)update(p,readLikes(e.newValue));
  }
 });
 return {
  accepts:p=>!only||saved.has(p.code),
  card(p){
   const b=document.createElement('button');b.className='heart';
   b.onclick=e=>{e.stopPropagation();toggle(p)};
   buttons.set(p.code,b);paint(b,p);return b;
  },
  open(p){
   current=p;paint(detail,p);
   for(const [id,key] of [['uv-preview','uv'],['export-glb','glb']]){
    const b=document.getElementById(id);
    if(stats.asOf)b.dataset.total=(stats.counts[p.code]?.[key]??0).toLocaleString(lang);
   }
  }
 };
}
