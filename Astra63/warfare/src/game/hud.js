import {coverage} from './coverage.js';
import {paintPortraits} from '../portraits.js';
import {icon} from './icons.js';
import {smallButton,thumb} from './menu.js';
import {rules,missions,unitOrder,buildingOrder,research,formatTime,pad2,titleOf,clamp} from './rules.js';

const fmt=n=>Math.floor(n).toLocaleString('ko-KR');
const pct=n=>Math.floor(100*clamp(n,0,1));
const find=id=>document.getElementById(id);
const status={move:'이동 중',idle:'대기 중',hold:'위치 사수',attack:'교전 중',build:'건설 중',work:'채집 중',return:'운송 중',train:'생산 중',capture:'확보 중',repair:'수리 중'};
const orders={move:'이동',attackMove:'공격 이동',patrol:'순찰',hold:'사수',stop:'정지',rally:'집결지',repair:'수리'};
function markup(node,html) {
  if(node.__html!==html){node.innerHTML=html;node.__html=html;return true;}
  return false;
}
const tag=(glyph,text)=>`<span>${icon(glyph)}${text}</span>`;
const quick=(action,text,glyph='next')=>`<button class="tinyAction" data-action="${action}">${text}${icon(glyph)}</button>`;
const cmd=(action,glyph,text,tooltip='',extra='')=>`<button class="cmd" data-action="${action}" title="${tooltip||text}" ${extra}>${icon(glyph)}<span>${text}</span></button>`;
const wrap=(image,title,text,action='')=>`<div class="guideIcon">${image}</div><div class="guideBody"><b>${title}</b><span>${text}</span></div>${action}`;
const harvestOnHold=sim=>sim.has('harvester')&&sim.mine('harvester').every(e=>e.order?.mode==='hold');
const resumeOre=()=>quick('resume-ore','채집 재개','play');
const goalsTemplate=(sim)=>{
  const tasks=sim.objectives();
  return tasks.map((t,i)=>`<button class="task ${t.done?'done':i===sim.stage?'now':''}" data-action="goal">
    <i>${t.done?icon('check'):''}</i><span>${t.label}</span>${typeof t.total==='number'&&t.total>1?`<em>${t.count}/${t.total}</em>`:''}
    ${i===sim.stage?icon('pin'):''}</button>`).join('');
};
function guide(s) {
  const sim=s.sim,id=sim.mapId,kind=sim.mission.facility,stage=sim.stage;
  if(s.preview) {
    const {valid,reason}=s.preview;
    return wrap(thumb(kind===s.placing?kind:s.placing),titleOf(s.placing)+' 배치',
      s.touched?valid?'위치를 탭한 후 건설을 누르세요.':reason:'클릭 또는 Enter 건설 · R 회전 · 우클릭 취소',
      smallButton('rotate','restart','90° 회전 · R')+(s.touched?quick('finish-placement','건설','check'):'')+smallButton('cancel','close','배치 취소'));
  }
  if(s.mode)return wrap(icon('pointer'),orders[s.mode],'목적지를 선택하세요.',smallButton('cancel','close','명령 취소'));
  if(!s.prefs.tips)return '';
  if(sim.won) {
    if(id<4){
      const fresh=missions[id+1].facility;
      if(!sim.built[fresh]&&!sim.mine(fresh).length)
        return wrap(thumb(fresh),titleOf(fresh)+' 개방','이 기지에서 새 시설을 먼저 지어 볼 수 있습니다.',quick('reward-build','배치','build'));
      return wrap(icon('check'),'거점 확보','기지를 계속 확장하거나 다음 작전으로 이동하세요.',quick('next','다음 작전'));
    }
    return wrap(icon('flag'),'해협 자유 작전',sim.tech===research.length?'모든 시설이 열렸습니다. 원하는 위치에 기지를 확장하세요.':'건설 탭에서 다음 시설을 연구해 기지를 확장하세요.');
  }
  if(stage===0) {
    const active=sim.mine(kind)[0];
    if(active)return wrap(thumb('engineer'),'건설 진행 중',titleOf(kind)+'의 구조물이 펼쳐지고 있습니다.');
    return wrap(thumb('engineer'),'새 시설 · '+titleOf(kind)+' 건설','표시된 부지나 기지 근처의 평지를 선택하세요.',quick('quick-build','배치','build'));
  }
  if(stage===1){
    if(!sim.mine(kind).length && id<4)return wrap(thumb(kind),titleOf(kind)+' 다시 건설','운영을 계속하려면 시설을 복구하세요.',quick('quick-build','배치','build'));
    if(id===1) {
      if(!sim.has('refinery'))return wrap(thumb('refinery'),'정제소 다시 건설','채집차가 돌아올 곳이 필요합니다.',quick('quick-build','배치','build'));
      if(!sim.has('harvester'))return wrap(thumb('harvester'),'채집차 요청','부대 탭에서 채집차를 생산하세요.');
      if(harvestOnHold(sim))return wrap(thumb('harvester'),'채집차 위치 사수 중','사수 명령을 해제하면 채집을 다시 시작합니다.',resumeOre());
      return wrap(thumb('harvester'),'첫 광석 운송','채집차가 자동으로 광맥과 정제소를 오갑니다.',quick('goal','보기','eye'));
    }
    if(id===4)return wrap(thumb('radar'),'해협 방어','부대를 보충하고 접근하는 상대 부대를 막으세요.',quick('select-team','부대 선택','units'));
    return wrap(thumb(id===2?'scout':'tank'),id===2?'보병 2명 훈련':'차량 2대 생산',
      id===2?'병영에서 정찰 보병을 두 번 누르세요.':'차량 공장에서 기동대를 편성하세요.',quick('barracks',id===2?'훈련':'생산','units'));
  }
  const label=id===1?'보급품':'중계기';
  return wrap(thumb('scout'),label+' 확보',s.touched?'부대 선택 후 미니맵의 금색 표시를 길게 누르세요.':'Q로 부대 선택 후 F로 이동해 '+label+'을 우클릭하세요.',quick('select-team','부대 선택','units'));
}
function piece(e,s) {
  const spec=rules[e.kind],sim=s.sim;
  if(e.build<1)return cmd('sell','cancel','건설 취소','건설 취소 및 전액 반환');
  if(e.building) {
    const production=unitOrder.some(k=>rules[k].producer===e.kind&&sim.unlocked(k));
    const buttons=[];
    if(production)buttons.push(cmd('trainMenu','units','생산'),cmd('order','flag','집결지','집결지 지정','data-mode="rally"'));
    if(e.hp<e.maxHp)buttons.push(cmd('fix','repair',e.fixing?'수리 중지':'수리','크레딧 1당 체력 7 회복'));
    if(e.kind!=='hq')buttons.push(cmd('sell','sell',s.hud.confirmSale?'판매 확정 +'+Math.round(spec.cost*.6*e.hp/e.maxHp):'건물 판매','건물 판매 · 현재 체력에 따라 비용의 최대 60% 반환'));
    return buttons.join('');
  }
  const many=s.selected.size>1;
  const actions=[['move','move','이동','M'],['attackMove','attack','공격 이동','X'],['patrol','patrol','순찰','P'],['hold','hold','사수','G'],['stop','stop','정지','Z']];
  if(!many&&!spec.damage)actions.splice(1,2);
  let buttons=actions.map(([mode,glyph,label,key])=>cmd('order',glyph,label,label+' · '+key,`data-mode="${mode}" aria-pressed="${mode===s.mode}"`)).join('');
  if(!many&&spec.transport)buttons+=cmd('board','units','탑승','근처 보병 탑승')+(e.passengers?.length?cmd('unload','move','하차'):'');
  if(!many&&e.kind==='rig')buttons+=cmd('deploy','build','전개','현재 위치에 본부 전개');
  return buttons;
}
function selectionTemplate(s) {
  const list=s.selection(),cur=list[0];
  if(!cur)return '';
  let title=titleOf(cur.kind);
  const many=list.length>1;
  if(many&&list.some(e=>e.kind!==cur.kind))title='혼성 부대';
  if(many)title+=' × '+list.length;
  const kinds=[...new Set(list.map(e=>e.kind))];
  let details='';
  if(many&&kinds.length>1) {
    details=`<div class="members">${kinds.map(k=>`<button data-action="selectType" data-kind="${k}" title="${titleOf(k)} 선택">${thumb(k)}<em>${list.filter(e=>e.kind===k).length}</em></button>`).join('')}</div>`;
  } else if(!many&&cur.queue.length) {
    details=`<div class="queue">${cur.queue.map((q,i)=>`<button title="${titleOf(q.kind)} 생산 취소" data-action="cancelQueue" data-slot="${i}">${thumb(q.kind)}${icon('close')}${!i?'<i id="taskProgress"></i>':''}</button>`).join('')}</div>`;
  }
  return `<div class="selectionTop">
    <button data-action="focusSelection" title="선택 위치 보기 · C 두 번으로 따라가기" class="face">${thumb(cur.kind)}</button>
    <div class="summary"><b>${title}</b><div class="hp"><i id="hpbar"></i></div><div id="state"></div></div>
    <div class="commands">${piece(cur,s)}</div>
    ${smallButton('clearSelection','close','선택 해제')}
  </div>${details}`;
}

function selectionTip(s) {
  const sim=s.sim;
  if(!s.prefs.tips||!s.selected.size||s.placing||s.mode||sim.won)return '';
  const combat=s.selection().some(e=>!e.building&&rules[e.kind].damage);
  if(sim.stage===2) {
    const target=sim.mapId===1?'보급품':'중계기';
    if(!combat)return '<span>'+target+' 주변을 정찰하세요.</span>'+quick('select-team','전투 부대 선택','units');
    const text=s.touched?'목표 보기 후 '+target+' 표시를 탭하세요.':'F로 '+target+' 위치를 보고 표시를 우클릭하세요.';
    return '<span>'+text+'</span>'+quick('goal','목표 보기','pin');
  }
  if(sim.stage===1&&sim.mapId===1&&harvestOnHold(sim))return '<span>채집차가 사수 명령으로 멈췄습니다.</span>'+resumeOre();
  if(sim.stage===1&&sim.mapId===1)return '<span>채집차가 광맥과 정제소를 자동으로 오갑니다.</span>'+quick('goal','채집차 보기','eye');
  if(sim.stage===1&&sim.mapId<4){
    const label=sim.mapId===2?'정찰 보병':'차량';
    if(!sim.mine(sim.mission.facility).length)return '<span>생산 시설을 복구하세요.</span>'+quick('quick-build','배치','build');
    const queued=sim.mine(sim.mission.facility).reduce((n,e)=>n+e.queue.length,0);
    const missing=2-sim.objectives()[1].count-queued;
    return missing>0?'<span>'+label+' 카드를 '+(missing===1?'한':'두')+' 번 눌러 생산하세요.</span>'+quick('barracks','생산 목록','units'):'<span>'+label+' 생산 중 · 생산이 끝나면 중계기를 확보하세요.</span>';
  }
  if(sim.stage===1&&sim.mapId===4)return '<span>'+(sim.wave===3||sim.cleared===2?'두 방향에서 접근합니다. 남은 적의 위치를 확인하세요.':'기지로 접근하는 적을 막으세요.')+'</span>'+quick('goal',sim.waveAt?'접근로 보기':'적 위치','pin');
  return '';
}

export class Hud {
  constructor(session) {
    this.s=session;
    this.el=find('hud');
    const {sim,prefs}=session;
    this.filter=null;this.notes=[];this.confirmSale=0;
    this.el.innerHTML=`
      <div id="hudTop">
        <div class="opHeading glass">
          ${smallButton('pause','menu','일시 정지 · Esc')}
          <button class="opText" data-action="center-home" title="본부로 이동 · H">
            <span>${pad2(sim.mapId)}</span><b>${sim.mission.name}</b>
          </button>
        </div>
        <div class="resources glass">
          <div class="cash" title="크레딧 · 자원 채집차가 호박석을 운반해 획득합니다.">${icon('coin')}<strong id="credits"></strong></div>
          <div id="powerStat" title="전력 사용량 / 공급량">${icon('power')}<strong id="power"></strong></div>
          <div title="활동 중인 부대 / 보유 한도">${icon('units')}<strong id="population"></strong></div>
        </div>
        <div class="timeControls glass">
          <b id="elapsed"></b>
          <button data-action="speed" title="게임 속도 변경" id="rate"></button>
          ${smallButton('mute',prefs.muted?'mute':'sound',prefs.muted?'소리 켜기':'소리 끄기')}
          ${smallButton('help','help','조작 안내')}
          ${smallButton('pause','pause','일시 정지 · Space')}
        </div>
      </div>
      <section id="objectives" class="glass">
        <div class="taskHead"><button data-action="goal" title="목표로 이동 · F">${icon('flag')}<span id="objLabel">작전 목표</span></button>
          <button data-action="plans" title="시설 설계도 · I" aria-label="시설 설계도" id="planBook">${icon('book')}</button>
          <button data-action="goal-collapse" aria-label="작전 목표 접기" id="objToggle">${icon('collapse')}</button></div>
        <div id="objectivesList"></div>
      </section>
      <div id="warning"></div>
      <div id="notifications" aria-live="polite"></div>
      <section class="mapWrap glass" id="mapWrap">
        <div class="mapViewport"><canvas id="mini" aria-label="미니맵"></canvas></div>
        <div class="mapTools">
          ${smallButton('center-home','home','본부로 이동 · H')}
          ${smallButton('armies','units','전투 부대 선택 · Q')}
          ${smallButton('zoomOut','minus','축소')}
          ${smallButton('zoomIn','plus','확대')}
          ${smallButton('mini-toggle','map','미니맵 접기')}
        </div>
      </section>
      <section id="dock" class="glass">
        <div class="dockTabs"><button data-action="tab" data-tab="build" title="건설 · B">${icon('building')}건설</button>
        <button data-action="tab" data-tab="train" title="부대 · T">${icon('units')}부대</button>
        <button data-action="toggle-dock" id="dockToggle" aria-label="생산 목록 접기"></button></div>
        <div id="dockFilter"></div><div id="shelf"></div><div id="research"></div>
      </section>
      <section id="bottomCenter"><div id="stepHint"></div><div class="glass guide" id="guide"></div><div id="selection" class="glass"></div></section>
      <div id="hoverInfo" class="glass" hidden></div>`;
    this.map=find('mapWrap');this.dock=find('dock');this.list=find('shelf');this.tip=find('hoverInfo');
    this.objectives=find('objectives');this.goalList=find('objectivesList');
    this.selection=find('selection');this.guide=find('guide');
    this.abort=new AbortController();
    const signal=this.abort.signal;
    this.el.addEventListener('pointerover',e=>{
      const b=e.target.closest('.card');
      if(b&&e.pointerType!=='touch')this.showTip(b);
    },{signal});
    this.el.addEventListener('pointerout',e=>{
      const b=e.target.closest('.card');
      if(b&&!b.contains(e.relatedTarget))this.hideTip();
    },{signal});
    this.list.addEventListener('scroll',()=>this.hideTip(),{signal});
  }
  resetSelection() {
    this.confirmSale=0;
    if(this.filter && this.s.active()?.kind!==this.filter)this.filter=null;
  }
  notice(text,sound='ready',point=null) {
    const now=this.s.clock;
    if(this.s.sim.mapId===4&&(this.s.sim.waveAt||this.s.sim.wave>this.s.sim.cleared||this.s.sim.drillActive)) {
      if(sound==='ready'||text.includes('상대 부대가 이동합니다'))return;
      this.notes=[];
    }
    this.notes=this.notes.filter(n=>n.text!==text&&n.until>now).slice(-1);
    this.notes.push({text,point,until:now+3.8,type:sound});
    this.drawNotices();
  }
  drawNotices() {
    this.notes=this.notes.filter(n=>n.until>this.s.clock);
    markup(find('notifications'),this.notes.map(n=>{
      const type=n.type==='warning'?'warning':n.type==='unlock'?'star':n.type==='objective'?'flag':'check';
      const attrs=n.point&&Number.isFinite(n.point.x)?` data-action="point" data-x="${n.point.x}" data-z="${n.point.z}"`:' disabled';
      return `<button class="notice ${type}"${attrs}>${icon(type)}<span>${n.text}</span></button>`;
    }).join(''));
  }
  hideTip() {this.tip.hidden=true;}
  showTip(button) {
    const kind=button.dataset.kind,d=rules[kind];
    if(!d)return;
    const why=this.s.sim.reason(kind),zone=coverage(kind);
    this.tip.innerHTML=`<b>${d.ko}</b><p>${d.info}</p>
      <div class="tipStats">${tag('coin',d.cost)}${tag('clock',d.duration+'초')}
      ${d.building?tag('power',(d.power>0?'+':'')+d.power):tag('shield',d.hp)}</div>
      ${zone?'<small>'+zone.label+' · '+zone.size+'m</small>':''}
      ${d.producer?'<small>생산 시설 · '+titleOf(d.producer)+'</small>':''}
      ${why?'<em>'+why+'</em>':''}`;
    this.tip.hidden=false;
    const p=button.getBoundingClientRect(),dock=this.dock.getBoundingClientRect();
    this.tip.style.left=Math.max(8,dock.left-this.tip.offsetWidth-10)+'px';
    this.tip.style.top=clamp(p.top,10,innerHeight-this.tip.offsetHeight-14)+'px';
  }
  renderShelf(force) {
    const s=this.s,sim=s.sim;
    this.dock.classList.toggle('closed',s.closed);
    for(const button of this.dock.querySelectorAll('[data-tab]'))button.setAttribute('aria-pressed',String(s.tab===button.dataset.tab));
    markup(find('dockToggle'),icon(s.closed?'expand':'collapse'));
    if(s.closed)return;
    const build=s.tab==='build',filter=build?null:this.filter;
    const kinds=(build?buildingOrder:unitOrder).filter(k=>sim.unlocked(k)&&(!filter||rules[k].producer===filter));
    const recommended=k=>sim.won&&sim.mapId<4?k===missions[sim.mapId+1].facility&&!sim.built[k]:sim.stage===0?k===sim.mission.facility:sim.stage===1&&sim.mapId!==1&&k===['','','scout','tank','tank'][sim.mapId];
    const visible=kinds.filter(k=>k!=='turret'||sim.has('radar')||sim.built.radar);
    if(build&&(sim.stage===0||sim.won&&sim.mapId<4))visible.sort((a,b)=>Number(recommended(b))-Number(recommended(a)));
    markup(find('dockFilter'),filter?`<button data-action="allProduction">${icon('prev')}${titleOf(filter)} · 전체 보기</button>`:'');
    const cards=visible.map(k=>{
      const d=rules[k];
      return `<button class="card" data-action="${build?'build':'train'}" data-kind="${k}" aria-label="${d.ko} ${d.cost} 크레딧">
        <span class="cardPhoto">${thumb(k)}</span>
        <span class="cardLabel">${d.ko}</span><span class="cardCost">${icon('coin')}${d.cost}</span>
        <em class="cardCount"></em><i class="cardProgress"></i><i class="cardLock">${icon('lock')}</i>
      </button>`;
    }).join('');
    if(markup(this.list,cards)){
      const discovery=build&&sim.tech>0&&this.lastTech!=null&&this.lastTech<sim.tech;
      this.list.scrollTop=discovery?this.list.scrollHeight:0;
      if(build)this.lastTech=sim.tech;
      this.hideTip();
    }
    // Aggregate once per HUD refresh. An expanded outpost can have 20+ visible cards.
    const sites=new Map(),production=new Map();
    for(const e of sim.mine()){
      if(e.build<1&&!sites.has(e.kind))sites.set(e.kind,e);
      for(const q of e.queue){
        const entry=production.get(q.kind);
        if(entry)entry.count++;
        else production.set(q.kind,{progress:q.progress,count:1});
      }
    }
    for(const card of this.list.children) {
      const k=card.dataset.kind;
      const why=sim.reason(k),lack=why.startsWith('크레딧');
      const producing=production.get(k),site=sites.get(k);
      card.classList.toggle('ineligible',!!why);
      card.classList.toggle('funds',lack);
      const recent=sim.tech>0&&k===research[sim.tech-1]&&!sim.built[k];
      card.classList.toggle('recommended',(recommended(k)||recent)&&!why&&!site&&!producing);
      card.classList.toggle('choosing',s.placing===k);
      const count=card.querySelector('.cardCount'),bar=card.querySelector('.cardProgress');
      const amount=producing?.count||0;
      markup(count,amount?String(amount):'');
      const progress=site?.build??producing?.progress??0;
      bar.style.width=pct(progress)+'%';
    }
    const project=sim.project,next=research[sim.tech];
    const eligible=sim.mapId===4&&sim.won;
    markup(find('research'),eligible&&build?`${next?`<button class="study" data-action="research" ${project?'disabled':''}>
        ${icon('star')}${titleOf(next)} 연구 <em>${project?pct(project.progress)+'%':icon('coin')+(150+sim.tech*25)}</em>
        </button>`:''}<button class="raid" data-action="raid" ${sim.entities.some(e=>e.wave)?'disabled':''}>${icon('shield')} 추가 방어 훈련</button>`:'');
  }
  renderSelection() {
    const s=this.s,cur=s.active();
    if(!cur) {markup(this.selection,'');this.selection.hidden=true;return;}
    this.selection.hidden=false;
    markup(this.selection,selectionTemplate(s));
    const units=s.selection(),many=units.length>1;
    const hp=units.reduce((n,u)=>n+u.hp,0),max=units.reduce((n,u)=>n+u.maxHp,0);
    const fill=find('hpbar');
    fill.style.width=pct(hp/max)+'%';
    fill.style.background=hp/max<.3?'var(--red)':'var(--mint)';
    let info=cur.fixing?'수리 중':status[cur.status]||'대기 중';
    if(cur.build<1)info='건설 '+pct(cur.build)+'%';
    else if(!cur.fixing&&cur.status==='idle'){
      const def=rules[cur.kind],zone=coverage(cur.kind);
      if(def.power<0&&s.sim.power.low)info='전력 부족';
      else if(zone)info=(cur.kind==='pylon'?'확장':zone.label.split(' ')[0])+' '+zone.size+'m';
      else if(def.power>0)info='전력 +'+def.power;
      else if((cur.kind==='refinery'||cur.kind==='silo')&&s.sim.bonus>0)info='정제 +'+Math.round(100*s.sim.bonus)+'%';
      else if(cur.building)info='가동 중';
    }
    if(cur.capacity)info=(cur.status==='hold'?'사수 · ':'광석 ')+cur.cargo+'/'+cur.capacity;
    if(cur.passengers)info='탑승 '+cur.passengers.length+'/'+rules[cur.kind].transport;
    if(cur.queue.length){
      info=titleOf(cur.queue[0].kind)+' '+pct(cur.queue[0].progress)+'%';
      const progress=find('taskProgress');if(progress)progress.style.width=pct(cur.queue[0].progress)+'%';
    }
    const extra=Math.max(0,...units.map(u=>u.waypoints?.length||0));
    markup(find('state'),`<span>${Math.ceil(hp)} / ${max}</span> <span>${extra?'명령 예약 +'+extra:many?'':info}</span>`);
  }
  update(force=false){
    const s=this.s,sim=s.sim;
    if(this.confirmSale&&s.clock>=this.confirmSale)this.confirmSale=0;
    markup(find('credits'),fmt(sim.credits));
    markup(find('power'),sim.power.used+'<i>/</i>'+sim.power.total);
    find('powerStat').classList.toggle('low',sim.power.low);
    markup(find('population'),sim.population.count+'<i>/</i>'+sim.population.limit);
    markup(find('elapsed'),formatTime(sim.time));
    markup(find('rate'),s.speed+'×');
    this.objectives.classList.toggle('folded',s.fold);
    markup(find('objToggle'),icon(s.fold?'expand':'collapse'));
    markup(find('objLabel'),sim.won?'거점 확보':'작전 목표');
    markup(this.goalList,goalsTemplate(sim)+(sim.won?sim.mapId<4?quick('next','다음 작전'):quick('plans','시설 연구 '+sim.tech+' / '+research.length,'book'):'')); 
    let warning='';
    if(sim.waveAt)warning='<button data-action="goal" data-state="approach">'+icon('radar')+((sim.wave===2?'양방향 · ':'')+(sim.wave+1))+'차 접근까지 '+Math.max(0,Math.ceil(sim.waveAt-sim.time))+'초 '+icon('pin')+'</button>';
    if(sim.wave>sim.cleared||sim.drillActive)warning='<button data-action="goal" data-state="active">'+icon('shield')+(sim.drillActive?'방어 훈련':sim.wave+'차 방어')+' · 남은 적 '+sim.entities.filter(e=>e.wave).length+'기 '+icon('pin')+'</button>';
    if(sim.power.low)warning+=tag('power','전력 부족 · 발전소 필요');
    markup(find('warning'),warning);
    this.map.classList.toggle('minimized',s.minimized);
    this.drawNotices();this.renderShelf(force);this.renderSelection();
    const hint=selectionTip(s);
    markup(find('stepHint'),hint);
    const content=guide(s);
    this.guide.hidden=!content||!!(s.selected.size&&!s.mode&&!s.preview);
    if(!this.guide.hidden)markup(this.guide,content);
    paintPortraits(this.el,sim.teamColor);
  }
  dispose() {
    this.abort.abort();this.el.replaceChildren();
  }
}
