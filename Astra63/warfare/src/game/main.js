import {planPanel,firstPlan,inspectPlan} from './plans.js';
import {encodeArchive,readArchive,restoreArchive,maxArchiveBytes} from './archive.js';
import {paintPortraits} from '../portraits.js';
import {opponentPaint} from '../materials.js';
import {Profile} from './profile.js';
import {Mixer} from './audio.js';
import {World} from './world.js';
import {Simulation} from './sim.js';
import {Session} from './session.js';
import {icon} from './icons.js';
import * as menu from './menu.js';

const byId=id=>document.getElementById(id);
const splash=byId('titleScreen'),game=byId('game'),popup=byId('popup'),loading=byId('loading');
const profile=new Profile(),prefs=profile.prefs,audio=new Mixer(prefs);
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
let session=null,world=null,lastTime=0,toastTimer,resetId=0,busy=false,modal='',previousFocus=null;
const trail=[];
let candidate=null,planChoice=null;
function exportSave(){
  const raw=encodeArchive(profile);
  const file=new Blob([raw],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);
  a.download='Warfare-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.json';
  document.body.append(a);
  a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
async function importSave(input) {
  const file=input.files[0];
  if(!file||session||modal!=='archive')return;
  try {
    if(file.size>maxArchiveBytes)throw Error('size');
    const next=readArchive(await file.text());
    if(input.isConnected&&modal==='archive'){
      candidate=next;
      openModal('confirmFile');
    }
  } catch {
    if(!input.isConnected)return;
    input.value='';
    const warning=popup.querySelector('.archiveWarning');
    warning.hidden=false;
    warning.textContent='파일을 읽을 수 없습니다. 코발트 전선에서 저장한 JSON 파일을 선택하세요.';
  }
}
function toast(message) {
  const node=byId('toast');node.hidden=false;node.textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>node.hidden=true,2350);
}
function paintTitle() {
  splash.innerHTML=menu.mainMenu(profile);
}
function muteUI() {
  document.querySelectorAll('[data-action="mute"]').forEach(el=>{
    el.innerHTML=icon(prefs.muted?'mute':'sound');
    el.title=prefs.muted?'소리 켜기':'소리 끄기';el.setAttribute('aria-label',el.title);
  });
}
function openModal(kind,remember=true,reason='') {
  if(session?.photo)session.togglePhoto();
  if(remember&&modal)trail.push(modal);
  if(!modal)previousFocus=document.activeElement;
  modal=kind;
  if(kind!=='confirmFile')candidate=null;
  if(session)session.freeze(true);
  audio.pause(!!session);
  game.inert=splash.inert=true;
  const sim=session?.sim;
  const template={
    plans:()=>planPanel(sim),
    archive:()=>menu.archivePanel(profile),confirmFile:()=>menu.archivePanel(profile,candidate),
    pause:()=>menu.pauseMenu(sim,profile),settings:()=>menu.settingsPanel(prefs),
    help:menu.helpPanel,operations:()=>menu.missionSelect(profile),
    reset:()=>menu.resetPanel(resetId),success:()=>menu.successPanel(sim),
    defeat:()=>menu.defeatPanel(sim),error:()=>menu.errorPanel(reason)
  }[kind];
  popup.innerHTML=template();popup.hidden=false;popup.scrollTop=0;
  if(kind==='plans'){
    planChoice=firstPlan(sim);
    inspectPlan(popup,sim,planChoice);
  }
  paintPortraits(popup,prefs.teamColor);
  popup.querySelector('.gold,[data-action="back"],button')?.focus({preventScroll:true});
}
function closeAll() {
  modal='';trail.length=0;
  popup.hidden=true;popup.replaceChildren();
  game.inert=splash.inert=false;
  audio.pause(false);
  if(session) {
    session.freeze(false);byId('playfield').focus({preventScroll:true});
  } else if(previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
  previousFocus=null;
}
function back() {
  if(modal==='defeat'||modal==='error')return;
  const last=trail.pop();
  if(modal==='success')session?.continueOutpost();
  if(last)openModal(last,false);
  else closeAll();
}
function save(announce=false,checkpoint=false) {
  if(!session||session.sim.lost)return;
  const state=session.save();
  if(checkpoint && session.sim.mapId===4)profile.checkpoint(state);
  const stored=profile.save(session.sim.mapId,state);
  if(announce)toast(stored&&profile.persistent?'작전 진행 상황을 저장했습니다.':'현재 창에서만 진행 상황이 유지됩니다.');
  return stored;
}
function closeGame() {
  if(session){save();session.dispose();session=null;}
  world?.clear();
  closeAll();
  game.hidden=true;splash.hidden=false;
  paintTitle();audio.switch('menu');
}
function outcome(event) {
  if(event==='victory') {
    profile.complete(session.sim.mapId);save();
    openModal('success',false);
  } else openModal('defeat',false);
}
async function start(id,resume=true,restoreDefense=false) {
  if(busy||id<1||id>profile.unlocked)return;
  busy=true;
  if(session && session.sim.mapId!==id)save();
  loading.innerHTML=menu.launchScreen(id);loading.hidden=false;
  const payload=restoreDefense?(profile.recover()||profile.load(id)):resume?profile.load(id):null;
  if(session){session.dispose();session=null;}
  closeAll();
  try {
    await frame();await frame();
    const sim=new Simulation(id,payload?.sim);
    sim.teamColor=prefs.teamColor;
    sim.enemyColor=opponentPaint(sim.teamColor,prefs.enemyColor);
    game.hidden=false;
    world??=new World(byId('playfield'),{quality:prefs.quality});
    world.quality=prefs.quality;
    const rig=world.load(sim,game.clientWidth,game.clientHeight);
    if(payload)rig.restore(payload.camera);
    session=new Session({sim,world,rig,prefs,audio,save,outcome,pause:()=>openModal('pause'),toast,speed:payload?.speed||1});
    session.restoreUi(payload);
    audio.switch(sim.map.biome);
    session.draw(0);
    splash.hidden=true;
    byId('playfield').focus({preventScroll:true});
    save(false,!payload&&id===4);
    if(!profile.persistent)toast('브라우저 저장이 꺼져 있습니다. 현재 창에서 이어할 수 있습니다.');
    await frame();
  } catch(err) {
    console.error(err);
    session?.dispose();session=null;
    game.hidden=true;splash.hidden=false;
    openModal('error',false,payload?'저장된 작전을 열지 못했습니다. 작전 선택에서 처음부터 시작할 수 있습니다.':'WebGL 2를 지원하는 브라우저에서 하드웨어 가속을 켜고 다시 시도하세요.');
  } finally {lastTime=performance.now();loading.hidden=true;busy=false;}
}
async function fullscreen() {
  try {
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {toast('이 브라우저에서는 전체 화면을 사용할 수 없습니다.');}
}
function change(key,value) {
  profile.change({[key]:value});
  if(['music','sfx','muted'].includes(key)) {
    audio.unlock();audio.apply();muteUI();
    if(byId(key+'Value'))byId(key+'Value').textContent=String(Math.round(prefs[key]*100));
  }
  if(key==='quality')world?.setQuality(prefs.quality);
  if(key==='teamColor'||key==='enemyColor') {
    for(const el of popup.querySelectorAll('[data-paint="'+key+'"]'))el.setAttribute('aria-pressed',String(el.dataset.color===value));
    const custom=popup.querySelector('[data-option="'+key+'"]');
    if(custom&&value!=='auto')custom.value=value;
    if(session){
      session.sim.teamColor=prefs.teamColor;
      session.sim.enemyColor=opponentPaint(prefs.teamColor,prefs.enemyColor);
      session.draw(0);
    }
  }
  if(key==='tips')session?.refresh();
  if(key==='quality')session?.draw(0);
}
popup.addEventListener('input',e=>{
  const t=e.target,key=t.dataset.option;
  if(key)change(key,t.type==='checkbox'?t.checked:t.type==='range'?Number(t.value)/100:t.value);
});
popup.addEventListener('change',e=>{
  if(e.target.dataset.option==='sfx')audio.play('ready');
  if(e.target.id==='archivePicker')importSave(e.target);
});
popup.addEventListener('click',e=>{if(e.target===popup)back();});
document.addEventListener('pointerdown',()=>audio.unlock(),{capture:true});
let hoverAt=0;
document.addEventListener('pointerover',e=>{
  const b=e.target.closest('button,a');
  if(b&&!b.contains(e.relatedTarget)&&performance.now()>hoverAt) {
    audio.play('hover');hoverAt=performance.now()+100;
  }
});
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]');
  if(!button||button.disabled||busy)return;
  const action=button.dataset.action,index=Number(button.dataset.index);
  audio.play('click');
  switch(action) {
    case 'launch':start(profile.last<=profile.unlocked?profile.last||1:profile.unlocked);break;
    case 'open':start(index);break;
    case 'mute':change('muted',!prefs.muted);break;
    case 'full':fullscreen();break;
    case 'color':change(button.dataset.paint,button.dataset.color);break;
    case 'photo':
      if(session){closeAll();session.togglePhoto();}
      break;
    case 'photoReset':case 'photoEnd':case 'photoPlus':case 'photoMinus':case 'photoSave':
      session?.photo?.action(action);break;
    case 'plans':
      if(session)openModal('plans');
      break;
    case 'inspectPlan':
      if(session&&modal==='plans'){
        planChoice=button.dataset.kind;
        inspectPlan(popup,session.sim,planChoice);
        paintPortraits(popup,prefs.teamColor);
      }
      break;
    case 'planStudy':case 'planBuild':case 'planLocate': {
      if(!session||modal!=='plans')break;
      const site=session.sim.mine(planChoice)[0];
      closeAll();
      session.cancel();
      if(action==='planLocate'&&site){session.select([site.id]);session.focus(site);}
      else {
        session.tab='build';session.closed=false;
        if(action==='planBuild')session.chooseBuilding(planChoice);
        else if(action==='planStudy')session.action('research');
      }
      break;
    }
    case 'exportSave':if(!session&&modal==='archive')exportSave();break;
    case 'importSave':if(!session&&modal==='archive')byId('archivePicker').click();break;
    case 'confirmImport':
      if(!session&&candidate&&modal==='confirmFile'){
        restoreArchive(profile,candidate);candidate=null;
        closeAll();paintTitle();openModal('operations');
        toast(profile.persistent?'기지와 부대를 불러왔습니다.':'이 창에서만 진행 상황이 유지됩니다.');
      }
      break;
    case 'pause':case 'archive':case 'settings':case 'help':case 'operations':openModal(action);break;
    case 'back':back();break;
    case 'save':save(true);break;
    case 'home':closeGame();break;
    case 'fresh':case 'restart':
      resetId=index||session.sim.mapId;openModal('reset');break;
    case 'retrySave':start(session.sim.mapId,true,session.sim.mapId===4);break;
    case 'confirmReset':start(modal==='defeat'?session.sim.mapId:resetId,false);break;
    case 'next':start(session.sim.mapId+1);break;
    default:if(session&&!modal)session.action(action,button);
  }
});
window.addEventListener('keydown',e=>{
  if(busy||e.isComposing)return;
  audio.unlock();
  if(session?.photo&&!modal){session.photo.key(e);return;}
  if(session&&!modal&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.code==='KeyV'){
    e.preventDefault();session.togglePhoto();return;
  }
  if(session&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.code==='KeyI'&&(!modal||modal==='plans')){
    e.preventDefault();
    if(modal)back();else openModal('plans');
    return;
  }
  if(modal) {
    if(e.key==='Escape'||(modal==='pause'&&e.code==='Space')){e.preventDefault();if(!e.repeat)back();}
    if(e.key==='Tab'){
      const nodes=[...popup.querySelectorAll('button:not(:disabled),input:not([hidden]),select')];
      const first=nodes[0],last=nodes.at(-1);
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    }
  } else if(session)session.key(e);
  else if(e.key==='Enter'&&document.activeElement===document.body)start(profile.last||1);
});
window.addEventListener('keyup',e=>session?.keyUp(e));
window.addEventListener('resize',()=>session?.resize());
window.addEventListener('pagehide',()=>{save();audio.hide(true);});
window.addEventListener('pageshow',()=>{audio.hide(false);});
document.addEventListener('visibilitychange',()=>{
  audio.hide(document.hidden);
  if(document.hidden) {
    if(session&&!modal&&!busy)openModal('pause');
    save();
  }
  lastTime=0;
});
window.addEventListener('blur',()=>session?.resetInput());
window.addEventListener('contextmenu',e=>{if(!game.hidden)e.preventDefault();});
window.addEventListener('storage',e=>{
  if(e.key==='warfare.team'&&/^#[\da-f]{6}$/i.test(e.newValue)) {
    prefs.teamColor=e.newValue;
    if(session){session.sim.teamColor=e.newValue;session.sim.enemyColor=opponentPaint(e.newValue,prefs.enemyColor);}
  }
});
byId('playfield').addEventListener('webglcontextlost',e=>{
  e.preventDefault();save();
  if(session&&!modal)openModal('pause');
  toast('그래픽 연결이 끊겼습니다. 복구 후 이어서 플레이하세요.');
});
byId('playfield').addEventListener('webglcontextrestored',()=>{if(session)start(session.sim.mapId);});
function run(t) {
  const dt=lastTime?Math.min(.25,(t-lastTime)*.001):0;
  lastTime=t;
  if(!busy && session && !modal && !document.hidden) {
    try {session.draw(dt);}
    catch(error) {
      console.error(error);
      session.dispose();session=null;
      openModal('error',false,'게임 실행을 멈췄습니다. 마지막 저장 시점에서 이어할 수 있습니다.');
    }
  }
  requestAnimationFrame(run);
}
paintTitle();requestAnimationFrame(run);
