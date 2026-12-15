import {asset,standalone} from './assets.js';
import {paintPortraits} from './portraits.js';
import * as T from 'three';
import registry from 'model-registry';
import { Studio, measure, contactShadow } from './studio.js';
import { createPalette, setTeamColor, defaultTeam } from './materials.js';
import { catalog, buildings, units, byId, conceptPath } from './catalog.js';
import { optimize } from './optimize.js';
import { icon } from './icons.js';
import { encodeGLB } from './encode.js';
const $ = id => document.getElementById(id);
const press=(el,active)=>el.setAttribute('aria-pressed',String(active));
const fmt=n=>String(n).padStart(2,'0');
const clamp=T.MathUtils.clamp;
const trio=['core','expansion','outpost'];
const names=['기본 기지','확장 기지','전초 기지'];
const types=['buildings','units'];
const library=catalog.filter(o=>registry[o.id]);
const colors=[['코발트',defaultTeam],['진홍','#e63c49'],['주황','#fc7b23'],['청록','#08a889'],['보라','#8b51dd']];
const palette=createPalette();
const canvas=$('screen');
const initial=location.hash.slice(1);
const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)');
const state={
  id:byId[initial]&&Object.hasOwn(registry,initial)?initial:'hq', page:0, overview:false, time:0, build:1,
  play:!motionQuery.matches, direction:0, auto:false, speed:1, motion:1, top:false, dirty:true
};
let studio, items=[], timer=performance.now(), collection;
const hasBuild=()=>state.overview || byId[state.id].type==='building';

function requestDraw(){ state.dirty=true }
function color(hex){
  setTeamColor(palette,hex);
  $('color').value=hex;
  paintPortraits($('list'),hex);
  for(const b of $('swatches').children) {
    const selected=b.dataset.hex===hex;
    press(b,selected);b.innerHTML=selected?icon('check'):'';
  }
  $('color').parentElement.style.background=colors.some(c=>c[1]===hex)?'':hex;
  try {localStorage.setItem('warfare.team',hex)}catch{}
  requestDraw();
}
function setPlayback(v) {
  state.play=v;
  $('play').innerHTML=icon(v?'pause':'play');
  $('play').title=v?'일시정지 (Space)':'재생 (Space)';
  $('play').setAttribute('aria-label',v?'일시정지':'재생');
  requestDraw();
}
function updatePlayer(){
  const assembly=hasBuild();
  const n=assembly?state.build:(state.time%6)/6;
  const bar=$('scrub');
  bar.value=Math.round(n*1000);
  bar.style.setProperty('--p',n*100+'%');
  $('progress').value=assembly?Math.round(n*100)+'%':(n*6).toFixed(1)+'s';
  $('reverse').style.color=state.direction<0?'#ffbf43':'';
}
function setupPlayer(){
  const assembly=hasBuild();
  $('motion').hidden=assembly;$('reverse').hidden=!assembly;
  $('scrub').setAttribute('aria-label',assembly?'건설 진행률':'동작 시간');
  $('replayLabel').textContent=assembly?'건설 재생':'다시 재생';
  $('motion').textContent=state.motion?'가동':'대기';
  press($('motion'),!!state.motion);
  setPlayback(state.play);updatePlayer();
}
function reset() {
  studio.zoom=1;
  state.top=false;state.auto=false;
  press($('rotate'),false);press($('overhead'),false);
  const actual=state.overview?collection:items[0].info;
  studio.az=actual.az; studio.el=actual.el;
  studio.target.copy(actual.target);
  resize();
}
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h||!items.length)return;
  const mobile=w<620;
  studio.size(w,h,Math.min(devicePixelRatio||1,1.8,Math.sqrt(2400000/(w*h))));
  const model=state.overview?collection:items[0].info;
  const xSpace=mobile?w-66:w-160;
  const ySpace=mobile?h-177:h<550?h-135:h-210;
  const maxH=Math.max(h*.48, Math.min(h*.79,ySpace));
  const maxW=Math.max(w*.64,xSpace);
  studio.height=Math.max(model.h*h/maxH,model.w*h/maxW);
  studio.offsetX=mobile?.035:.012;
  studio.offsetY=mobile? .012 : -.003;
  requestDraw();
}
function fillList(type,focus=false) {
  const list=$('list');
  const currentType=type==='building'?'buildings':'units';
  for(const k of types)press($(k),k===currentType);
  if(list.dataset.category!==type) {
    list.replaceChildren();
    for(const item of library.filter(i=>i.type===type)){
      const b=document.createElement('button');
      b.className='card';b.dataset.id=item.id;
      b.title=item.ko+' · '+item.en;
      const img=new Image();img.dataset.model=item.id;img.src=asset('public/thumbs/'+item.id+'.png');img.alt='';
      b.append(img,document.createTextNode(item.ko));
      b.onclick=()=>select(item.id);
      list.append(b);
    }
    list.dataset.category=type;
    paintPortraits(list,$('color').value||defaultTeam);
    list.scrollTop=0;list.scrollLeft=0;
  }
  for(const card of list.children){
    const selected=card.dataset.id===state.id&&!state.overview;
    press(card,selected);
    if(selected&&focus) card.scrollIntoView({block:'nearest',inline:'nearest'});
  }
}
function release(){
  for(const item of items){
    item.model.dispose();
    item.shadow.material.dispose();
  }
  items=[];studio.subject.clear();
}
function add(id,x=0,z=0,yaw=0,altitude=0) {
  if(!registry[id])return;
  const entry=byId[id];
  const raw=registry[id](palette);
  const info=measure(raw,id);
  const isBuilding=entry.type==='building';
  const model=optimize(raw,isBuilding);
  const shadow=contactShadow(info.extent.x,info.extent.z);
  const pivot=new T.Group();
  pivot.name=id;pivot.position.set(x,altitude,z);pivot.rotation.y=yaw;
  pivot.add(model.root,shadow);studio.subject.add(pivot);
  items.push({id,model,info,pivot,shadow,isBuilding});
}
function showLabels(){
  const entry=byId[state.id];
  const base=state.overview;
  press($('single'),!base);press($('base'),base);
  $('title').textContent=base?names[state.page]:entry.ko;
  $('en').textContent=base?['Main base','Expansion','Outpost'][state.page]:entry.en;
  $('code').textContent=base?'SET '+fmt(state.page+1):(entry.type==='unit'?'U':'B')+'–'+fmt(entry.index+1);
  $('counter').textContent=base?'SET '+fmt(state.page+1)+' / 03':fmt(library.indexOf(entry)+1)+' / '+fmt(library.length);
  $('glb').href=standalone?'#':'public/models/'+state.id+'.glb';
  $('glb').download=state.id+'.glb';
  $('glb').title='현재 진영색으로 GLB 다운로드';
  $('glb').hidden=base;$('art').hidden=base;
  $('stats').hidden=base;$('basePages').hidden=!base;
  if(!base){
    const {triangles,extent}=items[0].info;
    const dims=[extent.x,extent.z,extent.y].map(n=>n.toFixed(1)).join(' × ');
    $('stats').textContent=triangles.toLocaleString('en-US')+' tris  ·  '+dims+' m';
  }
  trio.forEach((id,i)=>press($(id),state.page===i));
  try {history.replaceState(null,'','#'+(base?trio[state.page]:state.id))}catch{}
  fillList(entry.type,true);
  setupPlayer();
  reset();
}
function fresh() {
  release();
  state.build=1;state.time=0;state.direction=0;state.motion=1;
}
function select(id){
  if(!registry[id])return;
  fresh();state.overview=false;state.id=id;state.page=Math.floor(byId[id].index/7);
  add(id);
  const info=items[0].info;
  studio.lights(Math.max(info.w,info.h)*.88,info.target);
  showLabels();
}
function showBase(page){
  fresh();state.overview=true;state.page=page;
  const baseIds=buildings.slice(page*7,page*7+7);
  const unitIds=units.slice(page*7,page*7+7);
  // Clear front sightlines for low structures, stagger the rightmost overhangs.
  const layouts=[
    [[-4,-6],[4,-6],[12,-6],[-12,2],[-12,-6],[-3.5,2],[6,2]],
    [[-12,-6],[-4,-6],[5,-6],[12,-6],[-9,2],[.1,2],[9,2]],
    [[-9,2],[-12,-6],[12,-6],[.1,2],[-5,-6],[4,-6],[8.5,2]]
  ];
  const positions=[
    [[-6,8],[-12,8],[0,8.8],[-3.2,8.6],[6.5,8.6],[-8.2,8.4],[12,4.4]],
    [[-12,8.7],[-6.6,8.1],[-1.3,9],[11.8,8.5],[4.3,8],[2.5,9],[6.2,8.3]],
    [[-12,8.3],[-7.5,8],[-3.4,8.6],[11.5,8.6],[1.3,8.7],[4,8.8],[6.7,8.3]]
  ];
  baseIds.forEach((id,i)=>add(id,...layouts[page][i]));
  unitIds.forEach((id,i)=>add(id,...positions[page][i],i%2?-.16:.06));
  collection={target:new T.Vector3(0,1.3,.6),az:.28,el:.76,w:35.8,h:23};
  studio.lights(22,collection.target);
  studio.grid.material.uniforms.cell.value=2;
  showLabels();
}
function browse(direction) {
  if(state.overview) return showBase((state.page+direction+3)%3);
  const i=library.indexOf(byId[state.id]);
  select(library[(i+direction+library.length)%library.length].id);
}
function animatePose(){
  for(const item of items){
    const b=item.isBuilding?state.build:1;
    item.model.update(state.time,b,state.overview?1:state.motion);
    item.shadow.material.opacity=(item.isBuilding?.42:.38)*(.55+.45*b);
  }
  studio.draw();state.dirty=false;
}
function frame(now) {
  const delta=Math.min(.15,(now-timer)*.001);
  timer=now;
  if(!$('compare').open && !document.hidden){
    if(state.play){
      const dt=delta*state.speed;
      state.time=(state.time+dt)%6;
      if(state.direction) {
        state.build=clamp(state.build+dt*state.direction/6,0,1);
        if(state.build===0||state.build===1) {
          state.direction=0;
          if(state.build===0)setPlayback(false);
        }
      }
      requestDraw();
    }
    if(state.auto) {studio.az+=delta*.28;requestDraw()}
    if(state.dirty){animatePose();updatePlayer()}
  }
  requestAnimationFrame(frame);
}
function compare(){
  const entry=byId[state.id];
  const img=$('reference');
  img.src=asset(conceptPath(entry.sheet));
  // The generator centers the scoops and two tail fins slightly outside the nominal cells.
  const bounds={
    scout:[0,500,516,489],harvester:[480,500,524,524],tank:[1018,500,518,518],
    bike:[620,0,634,600],pod:[0,604,603,650],dropship:[604,600,650,654],
    engineer:[0,618,590,636],vtol:[621,616,633,638],
    shield:[610,606,644,648],medic:[0,606,598,648],
    clinic:[0,499,481,525],gate:[484,501,549,523],
    jetpack:[0,612,587,642],walker:[598,609,656,645]
  };
  const cell=entry.columns===3?512:627;
  const [x,y,w,h]=bounds[entry.id]??[entry.col*cell,entry.row*cell,cell,cell];
  const scale=100/Math.max(w,h);
  img.style.width=entry.columns*cell*scale+'%'; img.style.height=2*cell*scale+'%';
  img.style.left=(50-(x+w/2)*scale)+'%';img.style.top=(50-(y+h/2)*scale)+'%';
  img.style.clipPath='inset('+[y,entry.columns*cell-x-w,2*cell-y-h,x].map((v,i)=>v/(i%2?entry.columns*cell:2*cell)*100+'%').join(' ')+')';
  $('compareTitle').textContent=entry.ko+' · 시안 비교';
  const {width,height}=canvas;
  const save=[studio.height,studio.zoom,studio.offsetX,studio.offsetY,studio.az,studio.el,studio.target.clone(),studio.grid.visible];
  studio.size(840,840);
  studio.offsetX=studio.offsetY=0;studio.zoom=1;
  const info=items[0].info;
  studio.height=Math.max(info.w,info.h)*1.14;
  studio.az=info.az;studio.el=info.el;studio.target.copy(info.target);studio.grid.visible=false;
  studio.draw();
  $('render').src=canvas.toDataURL();
  studio.size(width,height);
  [studio.height,studio.zoom,studio.offsetX,studio.offsetY,studio.az,studio.el,studio.target,studio.grid.visible]=save;
  studio.draw();
  $('compare').showModal();
}
function inputs() {
  for(const node of document.querySelectorAll('[data-icon]')) node.innerHTML=icon(node.dataset.icon);
  for(const [name,hex] of colors) {
    const b=document.createElement('button');
    b.className='swatch';b.style.setProperty('--paint',hex);b.dataset.hex=hex;
    b.title=name;b.setAttribute('aria-label',name);b.onclick=()=>color(hex);$('swatches').append(b);
  }
  $('color').oninput=e=>color(e.target.value);
  let stored;try{stored=localStorage.getItem('warfare.team')}catch{}
  color(/^#[a-f0-9]{6}$/i.test(stored)?stored:defaultTeam);
  $('bc').textContent=library.filter(i=>i.type==='building').length;
  $('uc').textContent=library.filter(i=>i.type==='unit').length;
  $('single').onclick=()=>select(state.id);
  $('base').onclick=()=>showBase(state.page);
  trio.forEach((id,i)=>$(id).onclick=()=>showBase(i));
  $('buildings').onclick=()=>fillList('building');
  $('units').onclick=()=>fillList('unit');
  $('next').onclick=()=>browse(1);$('prev').onclick=()=>browse(-1);
  $('fit').onclick=reset;
  $('grid').onclick=()=>{press($('grid'),studio.grid.visible=!studio.grid.visible);requestDraw()};
  $('rotate').onclick=()=>press($('rotate'),state.auto=!state.auto);
  $('wire').onclick=()=>{
    const v=!palette.ivory.wireframe;
    for(const mat of Object.values(palette))mat.wireframe=v;
    press($('wire'),v);requestDraw();
  };
  $('overhead').onclick=()=>{
    if(state.top)return reset();
    state.top=true;state.auto=false;press($('rotate'),false);press($('overhead'),true);
    studio.az=0;studio.el=Math.PI/2-.001;
    studio.target.set(0,0,state.overview?.4:0);
    const size=items[0].info.extent;
    studio.zoom=1;studio.height=state.overview?Math.max(30,35/studio.aspect):Math.max(size.z,size.x/studio.aspect)*1.49;
    requestDraw();
  };
  $('art').onclick=compare;
  $('glb').onclick=async e=>{
    const hex=$('color').value;
    if(hex===defaultTeam&&!standalone)return;
    e.preventDefault();
    const id=state.id;
    const link=$('glb');
    if(link.getAttribute('aria-busy')==='true')return;
    link.setAttribute('aria-busy','true');
    try {
      // A fresh authoring rig keeps the active preview and its timeline untouched.
      const {bytes}=await encodeGLB(id,registry[id](createPalette(hex)));
      const url=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));
      const a=document.createElement('a');
      a.href=url;a.download=id+(hex===defaultTeam?'':'-'+hex.slice(1))+'.glb';
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    }catch(error){
      console.error(error);
      $('loading').hidden=false;
      $('loading').textContent='진영색 GLB 저장에 실패했습니다. 기본 파란색 원본을 이용해 주세요.';
      setTimeout(()=>$('loading').hidden=true,4500);
    }finally{
      link.removeAttribute('aria-busy');
    }
  };
  $('close').onclick=()=>$('compare').close();
  $('compare').onclick=e=>{if(e.target===$('compare'))$('compare').close()};
  $('play').onclick=()=>{
    if(!state.play&&hasBuild()&&!state.direction&&state.build<1)state.direction=1;
    setPlayback(!state.play);
  };
  $('motion').onclick=()=>{state.motion=1-state.motion;state.time=0;setPlayback(true);setupPlayer()};
  $('replay').onclick=()=>{
    state.time=0;if(hasBuild()){state.direction=1;state.build=0;}
    setPlayback(true);
  };
  $('reverse').onclick=()=>{
    if(state.build===0)state.build=1;
    state.direction=-1;setPlayback(true);
  };
  $('speed').onclick=()=>{
    const speeds=[.25,.5,1,2,4];
    state.speed=speeds[(speeds.indexOf(state.speed)+1)%speeds.length];
    $('speed').textContent=state.speed+'×';
  };
  $('scrub').oninput=e=>{
    const k=e.target.valueAsNumber/1000;
    setPlayback(false);state.direction=0;
    if(hasBuild())state.build=k;else state.time=k*5.99999;
    updatePlayer();
  };
  document.addEventListener('keydown',e=>{
    if($('compare').open||e.target.tagName==='INPUT'||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}
    if(e.code==='ArrowLeft')browse(-1);
    if(e.code==='ArrowRight')browse(1);
    if(e.code==='KeyR')reset();
  });
  const pointers=new Map();
  let start,pan=false;
  const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(b.x-a.x,b.y-a.y)};
  const zoom=k=>{studio.zoom=clamp(studio.zoom*k,.48,5);requestDraw()};
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    start={x:e.clientX,y:e.clientY};pan=e.button!==0||e.shiftKey;
    state.auto=false;press($('rotate'),false);
  };
  canvas.onpointermove=e=>{
    const p=pointers.get(e.pointerId); if(!p)return;
    const before=pointers.size===2?distance():0;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;p.y=e.clientY;
    if(before>0){start=null;return zoom(distance()/before)}
    if(pan){
      const f=studio.height/studio.zoom/canvas.clientHeight;
      studio.target.addScaledVector(new T.Vector3().setFromMatrixColumn(studio.camera.matrix,0),-dx*f);
      studio.target.addScaledVector(new T.Vector3().setFromMatrixColumn(studio.camera.matrix,1),dy*f);
    }else{
      studio.az-=dx*.009;studio.el=clamp(studio.el+dy*.008,.10,Math.PI/2-.001);
      press($('overhead'),state.top=false);
    }
    requestDraw();
  };
  canvas.onpointercancel=e=>{pointers.delete(e.pointerId);start=null};
  canvas.onpointerup=e=>{
    pointers.delete(e.pointerId);
    if(state.overview&&start&&!pan&&Math.hypot(start.x-e.clientX,start.y-e.clientY)<4){
      const ray=new T.Raycaster();
      const rect=canvas.getBoundingClientRect();
      ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),studio.camera);
      const hits=ray.intersectObjects(items.map(i=>i.model.root),true);
      if(hits.length){
        let node=hits[0].object;
        while(node.parent&&node.parent!==studio.subject)node=node.parent;
        select(node.name);
      }
    }
    start=null;
  };
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))};
  canvas.ondblclick=reset;
}
try{
  studio=new Studio(canvas);
  inputs();
  if(trio.includes(initial))showBase(trio.indexOf(initial));else select(state.id);
  new ResizeObserver(resize).observe($('stage'));
  $('loading').hidden=true;
  animatePose();
  requestAnimationFrame(frame);
}catch(err){
  $('loading').hidden=false;
  $('loading').textContent='3D 보기를 시작할 수 없습니다. WebGL 2가 지원되는 브라우저에서 열어 주세요.';
  console.error(err);
}
