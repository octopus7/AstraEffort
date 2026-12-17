import {engine,loadExtras} from './render.js';
import {t,localize} from './languages.js';

const shapes={
 image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 doc:'<path d="M6 2.5h8l5 5v14H6zM14 3v5h5M9 12h7m-7 4h5"/>',
 triangle:'<path d="m12 3 10 17H2Z" fill="currentColor" fill-opacity=".09"/><path d="m12 3 1 11 9 6m-9-6L2 20"/>',
 check:'<rect x="3" y="3" width="18" height="18" rx="2"/><path stroke="none" fill="currentColor" d="M3 3h6v6H3zm12 0h6v6h-6zM9 9h6v6H9zm-6 6h6v6H3zm12 0h6v6h-6z"/>',
 coins:'<ellipse cx="10" cy="6" rx="7.5" ry="3"/><path d="M2.5 6v4c0 1.6 3.4 3 7.5 3m7.5-7v3M2.5 10v4c0 1.6 3.3 3 7 3"/><ellipse cx="16" cy="14" rx="5.5" ry="2.5"/><path d="M10.5 14v4.5C10.5 20 13 21 16 21s5.5-1 5.5-2.5V14"/>',
 watch:'<circle cx="12" cy="13.5" r="8"/><path d="M10 2h4m-2 .5v3m0 3v5l3 1.6M18 7l2-2"/>',
 expand:'<path d="M14 4h6v6m0-6-6 6m-4 10H4v-6m0 6 6-6"/>',
 pause:'<path d="M9 5v14m6-14v14" stroke-width="3"/>',
 play:'<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 reset:'<path d="M4 10a8 8 0 1 1 1.5 7M4 4v6h6"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',plus:'<path d="M5 12h14m-7-7v14"/>',minus:'<path d="M5 12h14"/>'
};
const get=id=>document.getElementById(id);
const icon=name=>'<svg class="ico-'+name+'" aria-hidden="true" viewBox="0 0 24 24">'+shapes[name]+'</svg>';
const levels={low:'Low',medium:'Medium',high:'High',xhigh:'XHigh',max:'Max',ultra:'Ultra'};
const fmt=n=>n.toLocaleString('en-US');
const size=b=>b>=1e6?(b/1e6).toFixed(2)+' MB':b>=1000?(b/1e3).toFixed(1)+' KB':b+' B';
function duration(n){
  n=Math.round(n);
  return Math.floor(n/60)+t.minute+String(n%60).padStart(2,'0')+t.second;
}
function metric(name,text){return '<span class="metric" title="'+t.legends[name]+'">'+icon(name)+text+'</span>'}
function scale(level){
  return '<span class="scale" aria-hidden="true">'+Object.keys(levels).map((l,i)=>'<i class="'+(i<=Object.keys(levels).indexOf(level)?'on':'')+'" style="height:'+(3+i*2)+'px"></i>').join('')+'</span>'+levels[level];
}
const row=(k,v)=>'<div class="row"><span>'+k+'</span><strong>'+v+'</strong></div>';
function assets(c,full=false){
 const parts=c.type==='glb'?[['triangle',t.mesh,c.mesh]]:[['doc',t.code,c.code]];
 if(c.texture)parts.push(['check',t.texture,c.texture]);
 return parts.map(([name,text,value])=>full?row(metric(name,text),size(value)):metric(name,size(value))).join('');
}
export function gallery(cards,factories,bytes){
  const list=get('gallery'),detail=get('detail'),image=get('image');
  let current=null,mode='all';
  const filtered=()=>cards.filter(c=>mode==='all'||c.type===mode);
  const more=get('loadMore');
  let busy=false,failed=false,complete=false,count=0;
  const offline=location.protocol==='file:';
  const labelBytes=offline?bytes.local:bytes.web;
  function moreLabel(){
    if(complete)return;
    get('initial').querySelector('strong').textContent=t.titles.code;
    more.disabled=busy;
    more.setAttribute('aria-busy',String(busy));
    more.title=t.loadInfo+' · '+t.download+' '+size(bytes.web)+(offline?' · '+t.local+' '+size(bytes.local):'');
    const label=busy?t.downloading:failed?t.retry:t.loadMore;
    const amount=busy?count+' / 12':'+'+size(labelBytes);
    more.innerHTML=icon('download')+'<span>'+label+'</span><b>'+amount+'</b>';
    more.setAttribute('aria-label',label+' · '+(busy?'':offline?t.local:t.download)+' '+amount);
    more.hidden=false;
  }
  list.replaceChildren();
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  for(const type of Object.keys(t.titles)){
    const b=document.createElement('button');
    b.dataset.type=type;b.setAttribute('aria-pressed',type===mode);
    b.onclick=()=>{
      mode=type;
      for(const button of get('filters').children)button.setAttribute('aria-pressed',button===b);
      for(const card of cards)card.element.hidden=mode!=='all'&&mode!==card.type;
    };
    get('filters').append(b);
  }
  function createCard(c,i){
    const base=c.type==='textured'?cards.find(x=>x.id===c.level).usage:null;
    c.cost={};
    for(const key of ['total_tokens','cached_input_tokens','elapsed_seconds','output_tokens'])c.cost[key]=c.usage[key]+(base?.[key]||0);
    const el=document.createElement('button');
    el.className='card';el.dataset.index=i;el.dataset.case=c.id;
    el.innerHTML='<span class="view"><canvas></canvas><span class="tag">'+scale(c.level)+'</span><span class="expand">'+icon('expand')+'</span></span><span class="summary"></span>';
    c.element=el;c.ctx=el.querySelector('canvas').getContext('2d',{alpha:false});
    el.onclick=()=>open(c);
  }
  cards.forEach((c,i)=>{createCard(c,i);list.append(c.element)});
  function translate(){
    localize();
    moreLabel();
    get('legend').innerHTML=Object.entries(t.legends).map(([k,v])=>'<div>'+icon(k)+v+'</div>').join('');
    for(const b of get('filters').children){
      const type=b.dataset.type;
      b.innerHTML=t.titles[type]+(type==='all'?'<small>'+cards.length+'</small>':'');
    }
    for(const c of cards){
      const el=c.element;
      el.setAttribute('aria-label',t.expand+' · '+levels[c.level]+' · '+t.titles[c.type]);
      el.querySelector('.summary').innerHTML='<span class="row"><span class="title">'+t.titles[c.type]+'</span><span class="total" title="'+fmt(c.total)+' '+t.bytes+'">'+size(c.total)+'</span></span>'+
        '<span class="stats"><span class="group">'+assets(c)+'</span><span class="group">'+metric('watch',duration(c.cost.elapsed_seconds))+metric('coins',fmt(c.cost.total_tokens))+'</span></span>';
      const error=el.querySelector('.error');
      if(error)error.textContent=t.renderError;
    }
    if(current)populate(current);
    if(image.open)labelImage();
    sync();
  }
  let view;
  try{view=engine(cards,factories,get('big'),get('progress'),sync)}
  catch(e){list.textContent=t.glError;throw e}
  more.onclick=async()=>{
    if(busy||complete)return;
    busy=true;count=0;moreLabel();
    try{
      const extra=await loadExtras(n=>{count=n;moreLabel()});
      Object.assign(factories,extra.factories);
      const all=cards.flatMap(base=>[base,...extra.cards.filter(c=>c.level===base.level)]);
      cards.splice(0,cards.length,...all);
      cards.forEach((c,i)=>{
        if(!c.element)createCard(c,i);
        c.element.dataset.index=i;
        list.append(c.element);
        view.observe(c);
      });
      complete=true;
      get('initial').hidden=true;
      more.hidden=true;
      get('filters').hidden=false;
      translate();
      if(!detail.open)get('filters').firstElementChild.focus({preventScroll:true});
    }catch(error){
      busy=false;failed=true;moreLabel();
      console.warn('Optional models',error);
    }
  };
  function sync(){
    const title=view.playing?t.pause:t.play;
    get('spin').innerHTML=icon(view.playing?'pause':'play')+title;
    get('spin').setAttribute('aria-label',title);
    get('motion').innerHTML=icon(view.animating?'pause':'play');
    get('motion').title=view.animating?t.pause:t.play;
    get('motion').setAttribute('aria-label',get('motion').title);
  }
  function labelImage(){
    const label=current?levels[current.level]+' '+t.titles[current.type]+' '+t.atlas:t.referenceAlt;
    image.querySelector('img').alt=label;
    image.setAttribute('aria-label',label);
  }
  function showImage(src){
    image.querySelector('img').src=src;
    labelImage();image.showModal();
  }
  get('reference').onclick=()=>showImage('Reference/Cottage_01.png');
  get('guide').onclick=()=>get('help').showModal();
  get('spin').onclick=()=>{view.toggle();sync()};
  get('reset').onclick=()=>view.reset();
  get('motion').onclick=()=>{view.motion();sync()};
  get('home').onclick=()=>{view.home();sync()};
  get('larger').onclick=()=>view.zoom(1.2);
  get('smaller').onclick=()=>view.zoom(1/1.2);
  function populate(c){
    const info=get('facts');
    const bill=c.cost, extra=c.usage;
    info.innerHTML='<div class="level">'+scale(c.level)+'</div><h2>'+t.titles[c.type]+'</h2>'+
      row(c.type==='glb'?t.glbFile:t.total,size(c.total))+assets(c,true)+
      (c.type==='glb'?row(t.metadata,size(c.overhead)):'')+
      (c.drawCalls?row(t.calls,fmt(c.triangles)+' / '+fmt(c.drawCalls)):'')+'<hr>'+
      row(metric('watch',t.time),duration(bill.elapsed_seconds))+row(metric('coins',t.tokens),fmt(bill.total_tokens))+
      row(t.cached,fmt(bill.cached_input_tokens))+row(t.output,fmt(bill.output_tokens))+
      (c.type==='textured'?'<p>'+t.base+'<br>'+t.extra+' '+duration(extra.elapsed_seconds)+' · '+fmt(extra.total_tokens)+' '+t.unit+'</p>':'')+
      '<p>'+t.notes[c.id]+'</p>'+
      (c.atlas?'<button class="swatch"><img src="'+c.previewURL+'" alt="">'+t.swatch+'</button>':'')+
      '<hr><div><a href="'+(c.type==='glb'?c.asset:c.download)+'" download>'+t.save(c.type==='glb'?'GLB':'JS')+'</a>'+
      (c.type==='textured'?'<a href="'+c.atlas+'" download>'+t.save('PNG')+'</a>':'')+
      (c.type==='glb'?'<a href="'+c.id+'/build.py" download>'+t.save('Python')+'</a>':'')+
      (c.type!=='code'?'<a target="_blank" rel="noopener" href="'+c.id+'/NOTES.md">'+t.mapping+'</a>':'')+'</div>';
    if(c.atlas)info.querySelector('.swatch').onclick=()=>showImage(c.previewURL);
    const chosen=filtered();
    get('position').textContent=String(chosen.indexOf(c)+1).padStart(2,'0')+' / '+chosen.length;
  }
  function open(c){
    current=c;
    populate(c);
    get('facts').parentElement.scrollTop=0;
    if(!detail.open)detail.showModal();
    detail.scrollTop=0;
    view.open(c);sync();
  }
  function step(n){const group=filtered();open(group[(group.indexOf(current)+n+group.length)%group.length])}
  get('next').onclick=()=>step(1);get('prev').onclick=()=>step(-1);
  detail.onclose=()=>{view.close();current=null};
  document.addEventListener('keydown',e=>{
    if(!detail.open||image.open)return;
    if(e.key==='ArrowLeft')step(-1);
    if(e.key==='ArrowRight')step(1);
  });
  for(const dlg of document.querySelectorAll('dialog')){
    dlg.querySelector('.close').onclick=()=>dlg.close();
    dlg.onclick=e=>{
      if(e.target!==dlg)return;
      const rect=dlg.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dlg.close();
    };
  }
  window.addEventListener('hashchange',translate);
  translate();
}
