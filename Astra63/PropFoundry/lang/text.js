import ui from './ui.js';

const supported=['en','ja','ko'];
const key='propfoundry.language';
export function detect(preferences){
 return preferences.map(s=>s.toLowerCase().split('-')[0]).find(s=>supported.includes(s))||'en';
}
const params=new URLSearchParams(globalThis.location?.search);
let selected=params.get('lang');
if(!selected)try{selected=localStorage.getItem(key)}catch{}
if(!supported.includes(selected))selected='';
const automatic=detect(globalThis.navigator?.languages?.length?navigator.languages:[globalThis.navigator?.language||'en']);
export const lang=selected||automatic;
export const translate=(pair,original)=>pair?.[supported.indexOf(lang)]??original;
export const t=s=>translate(ui[s],s);
export const count=n=>n.toLocaleString(lang)+(lang==='en'&&n===1?' item':t('개'));
export const stars=n=>n+(lang==='en'&&n===1?' star':t('점'));

export function translatePage(){
 document.documentElement.lang=lang;
 document.title=t(document.title);
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode, s=node.data.trim();
  if(Object.hasOwn(ui,s))node.data=node.data.replace(s,t(s));
  else if(s.startsWith('3D 소품 도감 ·'))node.data=node.data.replace('3D 소품 도감',t('3D 소품 도감'));
 }
 for(const k of ['aria-label','placeholder','title']){
  for(const el of document.querySelectorAll('['+k+']'))el.setAttribute(k,t(el.getAttribute(k)));
 }
 const select=document.createElement('select');
 select.id='language';
 select.setAttribute('aria-label',t('언어'));
 for(const [code,label] of [['',t('자동')+' · '+automatic.toUpperCase()],['ko','한국어'],['en','English'],['ja','日本語']])select.add(new Option(label,code));
 select.value=selected;
 select.onchange=()=>{
  const url=new URL(location.href);
  if(select.value)url.searchParams.set('lang',select.value);
  else url.searchParams.delete('lang');
  try{
   if(select.value)localStorage.setItem(key,select.value);
   else localStorage.removeItem(key);
  }catch{}
  location.replace(url);
 };
 document.querySelector('.themes').append(select);
}
