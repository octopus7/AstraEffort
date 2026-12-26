import {t,translatePage,count} from './lang/text.js';
import {assessment} from './order.js';
export {featuredOrder,scoreOrder} from './order.js';
const $=s=>document.querySelector(s);
const themes={All:'전체',Fantasy:'판타지',Industrial:'산업혁명',Modern:'현대 전장',Shared:'공용'};
const sources={Fantasy:'판타지 원본',Industrial:'산업혁명 원본',Modern:'현대 전장 원본'};
const params=new URLSearchParams(location.search);
let theme=Object.hasOwn(themes,params.get('theme'))?params.get('theme'):'All';
let folder=params.get('group')||'',source=params.get('source')||'';
const term=$('input[type=search]');
term.value=params.get('q')||'';
const bar=document.createElement('div');
bar.className='themes';
bar.innerHTML='<div role="group" aria-label="테마"></div><label><input type="checkbox" id="shared"> 공용 포함</label><select id="source" aria-label="원본 프로젝트"><option value="">모든 출처</option></select>';
for(const [key,title] of Object.entries(sources))bar.querySelector('select').add(new Option(title,key));
bar.querySelector('select').add(new Option('신규 식생 128종','Flora'));
const series={
 Expansion:['산업혁명 추가 256종',513,768],
 Buildings:['건물 부품 128종',513,640],
 OpenWorld:['오픈월드 128종',641,768]
};
for(const [key,[title]] of Object.entries(series))bar.querySelector('select').add(new Option(title,key));
$('.filters').before(bar);
translatePage();
for(const k in themes)themes[k]=t(themes[k]);
const shared=$('#shared'),select=$('#source'),nav=$('nav');
// Modern opens on the 64 originals. Preserve the existing shared defaults in other themes.
const include={modern:theme==='Modern'&&params.get('shared')==='1',classic:theme==='Modern'||params.get('shared')!=='0'};
const mode=k=>k==='Modern'?'modern':'classic';
shared.checked=include[mode(theme)];select.value=source;source=select.value;
const thematic=()=>Object.hasOwn(sources,theme);
function from(p){
 if(!source)return true;
 const n=Number(p.code.slice(1));
 if(source==='Flora')return p.source==='Fantasy'&&n>512&&n<=640;
 if(Object.hasOwn(series,source)){
  const [,lo,hi]=series[source];
  return p.source==='Industrial'&&n>=lo&&n<=hi;
 }
 return p.source===source;
}
function accepts(p,t){
 return t==='All'||p.theme===t||(t!=='Shared'&&include[mode(t)]&&p.theme==='Shared')
}
export function label(p){
 return '<span class="id" title="'+sourceTitle(p)+'">'+p.code+'</span><span class="theme '+p.theme+'">'+themes[p.theme]+'</span>';
}
const sourceTitle=p=>t(sources[p.source]||p.source);
export function showAssessment(code){
 const el=$('#assessment'),score=assessment(code);
 el.hidden=score==null;
 el.querySelector('strong').textContent=score==null?'':String(score);
}
export const description=p=>themes[p.theme]+' · '+p.category+' / '+p.detail+' · '+sourceTitle(p);
export function controls(draw){
 function changed(){
  const url=new URL(location.href);
  const preference=shared.checked===(theme!=='Modern')?'':Number(shared.checked).toString();
  for(const [k,v] of Object.entries({theme:theme==='All'?'':theme,group:folder,shared:preference,q:term.value.trim(),source})){
   if(v)url.searchParams.set(k,v);else url.searchParams.delete(k)
  }
  history.replaceState(null,'',url);draw();
 }
 for(const [id,title] of Object.entries(themes)){
  const b=document.createElement('button');b.dataset.theme=id;b.innerHTML=title+' <i></i>';
  b.onclick=()=>{theme=id;shared.checked=include[mode(theme)];changed()};bar.firstChild.append(b);
 }
 select.onchange=()=>{source=select.value;changed()};
 shared.onchange=()=>{include[mode(theme)]=shared.checked;changed()};term.oninput=changed;
 return data=>{
  const q=term.value.trim().toLowerCase();
  const base=data.filter(p=>from(p)&&[p.code,p.keywords,p.id,p.folder,themes[p.theme]].join(' ').toLowerCase().includes(q));
  shared.parentElement.hidden=!thematic();
  for(const b of bar.querySelectorAll('button[data-theme]')){
   const t=b.dataset.theme;b.classList.toggle('on',t===theme);b.setAttribute('aria-pressed',String(t===theme));
   b.querySelector('i').textContent=base.filter(p=>accepts(p,t)&&(!folder||p.folder===folder)).length;
  }
  const scoped=base.filter(p=>accepts(p,theme));
  const groups=new Map([['',t('전체')],...data.map(p=>[p.folder,p.category])]);
  const order=['','Vegetation','Terrain','Architecture','Village','Interior','Farming','Roads','Maritime','Craft','Equipment','Magic','Dungeons','Military','Transport','Industry','Mining','Cargo','Office'];
  const keys=[...new Set([...order,...groups.keys()])].filter(k=>groups.has(k));
  if(folder&&!groups.has(folder))folder='';
  if(nav.childElementCount!==keys.length){
   nav.replaceChildren(...keys.map(k=>{
    const button=document.createElement('button');button.textContent=groups.get(k);button.dataset.group=k;
    button.onclick=()=>{folder=k;changed()};return button
   }));
  }
  const counts=Object.groupBy(scoped,p=>p.folder);
  for(const b of nav.children){
   const k=b.dataset.group;
   b.classList.toggle('on',folder===k);b.setAttribute('aria-pressed',String(folder===k));
   b.title=count(k?(counts[k]?.length||0):scoped.length);
   b.disabled=!!k&&!counts[k]&&k!==folder;
  }
  return scoped.filter(p=>!folder||p.folder===folder)
 }
}
