import {asset} from '../assets.js';
import {icon} from './icons.js';
import {pad2,formatTime,missions,titleOf} from './rules.js';

const wordmark=`<svg viewBox="0 0 605 82" role="img" aria-label="WARFARE" class="wordmark" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="face" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f7faff"/>
      <stop offset=".56" stop-color="#e7eeff"/><stop offset="1" stop-color="#b8d4ff"/>
    </linearGradient>
    <path id="letterA" fill-rule="evenodd" d="M0 74 23 2H60L81 74H56L53 60H27L23 74ZM32 42H49L42 19H39Z"/>
    <path id="letterR" fill-rule="evenodd" d="M0 2H62L73 13V40L61 50L76 74H49L37 53H24V74H0ZM24 20V35H46L49 32V23L46 20Z"/>
  </defs>
  <g fill="url(#face)" transform="translate(17 1) skewX(-11)">
    <path d="M0 2H25L29 48H31L42 2H65L73 48H75L84 2H109L87 74H58L52 39H50L40 74H11Z"/>
    <use href="#letterA" x="102"/><use href="#letterR" x="187"/>
    <path d="M267 2H334L329 21H291V32H327L322 51H291V74H267Z"/>
    <use href="#letterA" x="329"/><use href="#letterR" x="414"/>
    <path d="M494 2H576V20H518V29H571V46H518V56H576V74H494Z"/>
  </g>
</svg>`;
export const smallButton=(id,glyph,label,extra='')=>
  `<button type="button" class="square" data-action="${id}" title="${label}" aria-label="${label}" ${extra}>${icon(glyph)}</button>`;
export const thumb=(name,cls='')=>`<img class="thumb ${cls}" data-model="${name}" alt="" draggable="false" src="${asset('public/thumbs/'+name+'.png')}">`;
export const paneButton=(key,glyph,text,accent='')=>`<button class="barBtn ${accent}" data-action="${key}">${icon(glyph)}<span>${text}</span></button>`;

export function mainMenu(profile) {
  const last=profile.last<=profile.unlocked?profile.last:profile.unlocked,m=missions[last||1];
  return `<div class="splashTools">
    ${smallButton('mute',profile.prefs.muted?'mute':'sound',profile.prefs.muted?'소리 켜기':'소리 끄기')}
    ${smallButton('full','fullscreen','전체 화면')}
  </div>
  <div class="landing">
    <div class="brand">
      <h1>${wordmark}</h1>
      <div class="chapter"><i></i><b>코발트 전선</b><i></i></div>
    </div>
    <nav aria-label="게임 메뉴" class="menuActions">
      <button class="launch" data-action="launch">
        <span class="opening">${icon('play')}</span>
        <span class="launchMain">${last?'이어하기':'작전 개시'}</span>
        <span class="launchTarget">${pad2(m.id)} · ${m.name}</span>
      </button>
      <button data-action="operations">${icon('map')}<span>작전 선택</span>${icon('next')}</button>
      <a href="${asset('viewer.html')}" data-viewer>${icon('gallery')}<span>모델 도감</span>${icon('next')}</a>
      <button data-action="settings">${icon('settings')}<span>환경 설정</span>${icon('next')}</button>
    </nav>
  </div>
  <div class="splashFoot">
    <button data-action="help">${icon('help')} 조작 안내</button>
    ${profile.persistent?'':'<span>이 창에서만 진행 상황이 유지됩니다.</span>'}
  </div>`;
}

export function panel(title,body,options={}) {
  const {back='back',className='',subtitle='',closable=true}=options;
  return `<div class="panel ${className}">
    <div class="panelHead"><div>${subtitle?'<span class="micro">'+subtitle+'</span>':''}<h2 id="modalName">${title}</h2></div>
    ${closable?smallButton(back,'close','닫기'):''}</div>${body}</div>`;
}
export function missionSelect(profile) {
  const slots=profile.list();
  const cards=missions.slice(1).map(m=>{
    const done=profile.completed.includes(m.id),locked=m.id>profile.unlocked;
    const save=slots.find(s=>s.id===m.id);
    return `<article class="opCard op-${m.id} ${locked?'locked':''}">
      <div class="opImage"><div class="art"></div><div class="opInfo"><span class="opNum">${pad2(m.id)}</span>
        ${done?'<span class="opDone">'+icon('check')+' 확보</span>':locked?icon('lock'):''}</div></div>
      <div class="opBody">
        <h3>${m.name}</h3><p>${m.short}</p>
        <div class="unlockLine">${thumb(m.facility)}<div><small>신규 시설</small><b>${titleOf(m.facility)}</b></div></div>
        <div class="opControls">
          ${locked?`<span class="opLocked">${icon('lock')} 이전 작전 달성 시 개방</span>`:
          `<button class="barBtn ${save?'blue':'gold'}" data-action="open" data-index="${m.id}">
            ${icon('play')} ${save?'이어하기 · '+formatTime(save.time):'작전 개시'}
          </button>${save?smallButton('fresh','restart','처음부터 진행','data-index="'+m.id+'"'):''}`}
        </div>
      </div>
    </article>`;
  }).join('');
  return panel('작전 선택',`<div class="opGrid">${cards}</div>
    <div class="opFoot"><span>${profile.persistent?'각 지역의 기지와 부대가 이 브라우저에 따로 저장됩니다.':'이 창을 닫기 전에 진행 상황을 파일로 저장하세요.'}</span>
      <button class="files" data-action="archive">${icon('save')} 저장 관리</button></div>`,
    {className:'operations',subtitle:'싱글플레이'});
}
export function archivePanel(profile,candidate) {
  const saves=profile.list();
  if(candidate){
    const rows=candidate.slots.map(({sim})=>{
      const id=sim.mapId;
      const existing=saves.some(s=>s.id===id);
      return `<li><b>${pad2(id)} · ${missions[id].name}</b><time>${formatTime(sim.time)}</time>
        <span class="${existing?'overlap':''}">${existing?'교체':'추가'}</span></li>`;
    }).join('');
    const replace=saves.some(save=>candidate.slots.some(s=>s.sim.mapId===save.id));
    return panel('저장 파일을 불러올까요?',`<ul class="slotPreview">${rows}</ul>
      <p class="explain">${replace?'교체로 표시된 지역의 기존 기록은 덮어씁니다. 다른 지역과 환경 설정은 유지됩니다.':'표시된 지역의 기지와 부대를 추가합니다. 환경 설정은 유지됩니다.'}</p>
      <div class="footActions">${paneButton('back','close','취소')}${paneButton('confirmImport','check','불러오기','gold')}</div>`,{className:'archiveBox',subtitle:'진행 상황 확인'});
  }
  return panel('저장 관리',`<p class="explain">작전 진행 상황과 방어 직전 기록을 파일로 보관하거나 다른 기기에서 이어갈 수 있습니다.</p>
    <div class="archiveOptions">
    ${saves.length?paneButton('exportSave','download','파일로 저장 · '+saves.length+'개 지역','blue'):''}
    ${paneButton('importSave','upload','저장 파일 선택')}
    <input type="file" id="archivePicker" accept=".json,application/json" hidden>
    </div><p class="archiveWarning" role="alert" hidden></p>
    <div class="footActions">${paneButton('back','prev','작전 선택')}</div>`,{className:'archiveBox'});
}
export function pauseMenu(sim,profile) {
  return panel('일시 정지',`<nav class="paneList">
    ${paneButton('back','play','계속하기','gold')}
    ${paneButton('save','save','진행 상황 저장')}
    ${paneButton('plans','book','시설 설계도')}
    ${paneButton('photo','eye','사진 모드')}
    ${paneButton('settings','settings','환경 설정')}
    ${paneButton('help','help','조작 안내')}
    ${paneButton('restart','restart','다시 시작')}
    ${paneButton('home','home',profile.persistent?'저장 후 주 메뉴':'주 메뉴로')}
  </nav>`,{className:'pauseBox',subtitle:'작전 '+pad2(sim.mapId)+' · '+sim.mission.name+'　'+formatTime(sim.time)});
}

export function settingsPanel(prefs) {
  const levels=[['auto','자동'],['low','낮음'],['medium','보통'],['high','높음']];
  const swatches=['#2354de','#058c7a','#9843e2','#ef9212','#e63c49','#304454'];
  const palette=(key,label,colors)=>`<div class="option tint"><span>${label}</span><div class="colors">
    ${colors.map(v=>`<button data-action="color" data-paint="${key}" data-color="${v}" aria-label="${label} ${v}" aria-pressed="${v===prefs[key]}" style="--color:${v==='auto'?'#365279':v}" title="${v==='auto'?'자동 대비':v}">${v==='auto'?'A':''}</button>`).join('')}
    <label class="colorPicker" title="직접 선택">${icon('plus')}<input type="color" aria-label="${label} 직접 선택" data-option="${key}" value="${prefs[key]==='auto'?'#df3347':prefs[key]}"></label>
    </div></div>`;
  const slider=(key,label)=>`<label class="option"><span>${label}</span>
    <input type="range" min="0" max="100" step="1" value="${Math.round(prefs[key]*100)}" data-option="${key}">
    <output id="${key}Value">${Math.round(prefs[key]*100)}</output></label>`;
  const check=(key,label)=>`<label class="option switch"><span>${label}</span><input type="checkbox" data-option="${key}" ${prefs[key]?'checked':''}><i></i></label>`;
  return panel('환경 설정',`<div class="opts">
    <div class="subhead">${icon('sound')} 소리</div>
    ${slider('music','배경 음악')} ${slider('sfx','효과음')} ${check('muted','전체 음소거')}
    <div class="subhead">${icon('eye')} 화면과 조작</div>
    <label class="option"><span>화질</span><select data-option="quality">
      ${levels.map(([v,label])=>`<option value="${v}" ${prefs.quality===v?'selected':''}>${label}</option>`).join('')}</select></label>
    ${check('edge','화면 가장자리로 이동')}${check('tips','작전 도움말 표시')}
    ${palette('teamColor','아군 진영',swatches)}
    ${palette('enemyColor','상대 진영',['auto','#df3347','#2354de','#8d39c9','#dd7b10','#118875'])}
  </div>
  <div class="footActions">${paneButton('back','check','완료','blue')}</div>`,{className:'settingsBox'});
}

export function helpPanel() {
  const rows=[
    ['클릭 · 드래그','아군 한 명 또는 여러 명을 선택합니다. Shift로 선택을 더하고, 더블클릭으로 화면 안의 같은 종류를 모읍니다.'],
    ['우클릭','지면으로 이동하거나 적, 광맥, 보급품, 중계기에 상황에 맞는 명령을 내립니다. 생산 시설은 집결지를 설정합니다.'],
    ['Shift + 우클릭','현재 명령 뒤에 최대 12개 지점을 예약합니다. 전장과 미니맵에서 사용할 수 있습니다. 일반 우클릭이나 Z로 예약을 해제합니다.'],
    ['W A S D · 방향키','전장을 둘러봅니다. 마우스 가운데 버튼을 누르고 끌어도 됩니다. 휠로 확대하고 축소합니다.'],
    ['건설 · 생산','오른쪽에서 시설을 고르고 R로 회전한 뒤 녹색 지점을 클릭하세요. Shift를 누르면 연속 건설합니다. 부대 카드를 누르면 생산을 예약합니다.'],
    ['B · T · I','B는 건설, T는 부대 생산, I는 시설 설계도입니다. 설계도에서 개방 순서와 생산 가능한 부대를 확인하세요.'],
    ['F · H · Q','F는 목표 위치, H는 본부, Q는 전투 부대 전체 선택입니다. 미니맵 클릭으로도 이동할 수 있습니다.'],
    ['C · C 두 번','선택한 부대 위치로 이동합니다. 두 번 누르면 카메라가 부대를 따라가며 화면을 움직이면 해제됩니다.'],
    ['Ctrl + 숫자','선택한 부대를 1~9에 등록하세요. 숫자로 다시 선택하고 두 번 누르면 해당 부대로 이동합니다.'],
    ['M · X · P','M은 이동, X는 공격 이동, P는 순찰입니다. 명령을 고른 뒤 지면을 클릭하세요.'],
    ['V · 사진 모드','시간을 멈추고 선택한 모델이나 전장을 둘러봅니다. 드래그로 회전하고 우클릭 드래그로 이동합니다. Enter로 사진을 저장하고 V로 돌아옵니다.'],
    ['Space · Esc','Space로 일시 정지합니다. Esc는 현재 명령 취소 또는 메뉴 열기입니다.'],
    ['터치','탭으로 선택하고 지면을 다시 탭해 이동합니다. 한 손가락으로 화면을 끌고 두 손가락으로 확대합니다. 길게 누른 뒤 끌면 여러 명을 선택합니다.'],
  ];
  return panel('조작 안내',`<div class="helpList">${rows.map(([key,line])=>`<div><b>${key}</b><p>${line}</p></div>`).join('')}</div>
  <div class="footActions">${paneButton('back','check','확인','blue')}</div>`,{className:'helpBox'});
}
export function resetPanel(id) {
  return panel('작전을 다시 시작할까요?',`<p class="explain">${missions[id].name}의 기지와 부대를 처음 상태로 되돌립니다. 열린 작전과 다른 지역의 저장 기록은 유지됩니다.</p>
    <div class="footActions">${paneButton('back','close','취소')}${paneButton('confirmReset','restart','다시 시작','gold')}</div>`);
}
export function successPanel(sim) {
  const next=missions[sim.mapId+1],outpost=sim.mapId===4;
  const title=outpost?'해협 안정화':'거점 확보';
  const text=outpost?'구름 해협의 보급로가 열렸습니다. 시설을 하나씩 연구해 기지를 확장하고, 원할 때 방어 훈련을 시작하세요.':
    next.name+' 작전이 열렸습니다. 여기 남으면 새 시설을 지금 기지에 바로 지을 수 있습니다.';
  return panel(title,`<div class="resultBody">
      <div class="art op-${sim.mapId}"></div>
      <div class="unlocked">${thumb(next?.facility||'silo')}<div>
        <small>${outpost?'연구 개방':'다음 작전 · '+next.name}</small>
        <h3>${outpost?'자유 건설':titleOf(next.facility)+' 개방'}</h3></div></div>
      <p>${text}</p>
      <dl><div><dt>작전 시간</dt><dd>${formatTime(sim.time)}</dd></div>
      <div><dt>정제 수익</dt><dd>${sim.earned.toLocaleString('ko-KR')}</dd></div>
      <div><dt>생산한 부대</dt><dd>${Object.values(sim.trained).reduce((n,v)=>n+v,0)}</dd></div></dl>
    </div>
    <div class="footActions">${outpost?paneButton('back','play','기지 계속 운영','gold'):
        paneButton('back','building','여기 남기')+paneButton('next','next','다음 작전','gold')}</div>`,
    {className:'results',subtitle:'작전 '+pad2(sim.mapId)+' · '+sim.mission.name});
}
export function defeatPanel(sim) {
  return panel('본부를 잃었습니다',`<p class="explain">주변에 방어 부대를 모으고 전력 여유를 확보해 보세요. 저장해 둔 진척은 유지됩니다.</p>
    <div class="footActions">${paneButton('home','home','주 메뉴')}${paneButton('retrySave','save',sim.mapId===4?'방어 직전으로':'저장 불러오기')}${paneButton('confirmReset','restart','다시 도전','gold')}</div>`,
    {closable:false,subtitle:sim.mission.name,className:'lost'});
}
export function errorPanel(reason) {
  return panel('작전을 열지 못했습니다',`<p class="explain">${reason}</p>
    <div class="footActions">${paneButton('home','home','주 메뉴로','blue')}</div>`,{closable:false});
}
export function launchScreen(id) {
  const m=missions[id];
  return `<div class="op-${id} prepare"><div class="art"></div><div>
    <span class="micro">작전 ${pad2(id)}</span><h2>${m.name}</h2><p>${m.short}</p>
    <div class="loadingTrack"></div></div></div>`;
}
