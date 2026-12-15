import {icon} from './icons.js';
import {missions,unitOrder,rules,titleOf,pad2,research} from './rules.js';
import {panel,paneButton,thumb} from './menu.js';

const campaign=missions.slice(1).map(m=>m.facility);
const available=sim=>sim.mapId===4&&sim.won;

export function firstPlan(sim){
  if(available(sim))return research[Math.min(sim.tech,research.length-1)];
  return missions[sim.phase].facility;
}
function related(kind){
  if(kind==='radar')return ['turret'];
  if(kind==='refinery')return ['harvester'];
  return unitOrder.filter(id=>(rules[id].requires||rules[id].producer)===kind);
}
function card(sim,id){
  const rank=research.indexOf(id),chapter=campaign.indexOf(id)+1,opened=sim.unlocked(id),next=rank===sim.tech;
  const glyph=opened?'check':next?'star':'lock';
  const label=chapter?'작전 '+pad2(chapter):'연구 '+pad2(rank+1);
  return `<button data-action="inspectPlan" data-kind="${id}" aria-pressed="false"
    class="planTile ${opened?'known':next?'nextPlan':'unknown'}" aria-label="${label} ${titleOf(id)}">
    <span>${pad2(chapter||rank+1)}</span>${icon(glyph)}${thumb(id)}
    <b>${titleOf(id)}</b></button>`;
}

export function planPanel(sim){
  const late=available(sim);
  const list=late?research:campaign;
  const label=late?'해협 연구 · '+sim.tech+' / '+research.length:'작전별 개방 · '+sim.phase+' / 4';
  const note=late?'앞선 연구가 끝나면 다음 설계도가 열립니다.':'구름 해협을 지키면 추가 시설 14종을 순서대로 연구할 수 있습니다.';
  return panel('시설 설계도',`<div class="planLayout">
    <div class="planProgress">
      <div class="planTiles">${list.map(k=>card(sim,k)).join('')}</div>
      <p>${icon('star')}${note}</p>
    </div>
    <div id="planDetail" aria-live="polite"></div>
    </div>`,{className:'plansBox'+(late?' extended':''),subtitle:label});
}

export function inspectPlan(root,sim,id){
  const card=root.querySelector('[data-action="inspectPlan"][data-kind="'+id+'"]');
  if(!card)return;
  for(const tile of root.querySelectorAll('.planTile'))tile.setAttribute('aria-pressed',String(tile===card));
  const rank=research.indexOf(id),chapter=campaign.indexOf(id)+1,def=rules[id],opened=sim.unlocked(id);
  const extra=related(id);
  let status,action='';
  if(opened){
    const active=sim.mine(id)[0];
    const blocked=sim.reason(id);
    status=active?active.build<1?'건설 중':sim.power.low&&def.power<0?'전력 부족':'현재 가동 중':blocked||'건설 가능';
    if(active)action=paneButton('planLocate','pin','시설 보기','blue');
    else if(!blocked)action=paneButton('planBuild','build','배치하기','gold');
  } else if(rank===sim.tech){
    const price=150+rank*25;
    status=sim.project?'연구 중 · '+Math.floor(sim.project.progress*100)+'%':
      sim.credits<price?'연구에 '+Math.ceil(price-sim.credits)+' 크레딧 더 필요':'연구 가능 · 10초';
    if(!sim.project&&sim.credits>=price)action=paneButton('planStudy','star','연구 시작 · '+price,'gold');
  } else status=chapter?pad2(chapter)+' · '+missions[chapter].name+'에서 개방':titleOf(research[rank-1])+' 연구 후 개방';
  const image=thumb(id,'planHero');
  const items=extra.map(k=>`<span title="${rules[k].info}">${thumb(k)}${titleOf(k)}</span>`).join('');
  const fmt=def.power>0?'+'+def.power:def.power;
  root.querySelector('#planDetail').innerHTML=`<div class="planArt">
      <div>${icon(opened?'check':sim.tech===rank?'star':'lock')}${status}</div>${image}</div>
    <div class="planInfo"><h3>${titleOf(id)}</h3><p>${def.info}</p>
    <div class="planNumbers"><span>${icon('coin')} 건설 ${def.cost}</span><span>${icon('clock')} ${def.duration}초</span><span>${icon('power')} ${fmt}</span></div>
    ${items?'<div class="planUnlocks">'+items+'</div>':''}
    ${action}</div>`;
}
