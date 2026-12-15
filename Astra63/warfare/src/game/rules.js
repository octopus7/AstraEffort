import {byId} from '../catalog.js';

// All costs use refined amber. Distances are in world units, durations in seconds.
export const DT = 1 / 20;
export const maxWaypoints = 12;
export const missions = [
  null,
  {id:1, name:'파도곶', chapter:'해안 전초기지', facility:'refinery', cash:1450,
   short:'광석을 정제하고 해변의 보급품을 회수하세요.',
   brief:'파도곶의 본부가 가동됐습니다. 해안에 흩어진 호박석을 정제하면 주둔지를 넓힐 수 있습니다. 첫 수송이 끝나면 해변에 남은 보급품을 찾아주세요.'},
  {id:2, name:'솔바람 고개', chapter:'숲길의 신호', facility:'barracks', cash:1600,
   short:'보병을 양성해 숲속 중계기를 확보하세요.',
   brief:'솔숲 너머에서 희미한 신호가 들려옵니다. 병영을 세우고 새 대원들과 함께 끊긴 중계망을 복구하세요. 고갯길에 상대 정찰대가 남아 있습니다.'},
  {id:3, name:'호박석 분지', chapter:'두 갈래 길', facility:'factory', cash:2300,
   short:'차량 부대를 꾸려 두 중계기를 연결하세요.',
   brief:'분지의 두 길목을 연결하면 해협까지 보급로가 이어집니다. 차량 공장을 가동해 기동대를 편성하세요. 중계기를 확보하는 순서는 자유입니다.'},
  {id:4, name:'구름 해협', chapter:'해협의 파수꾼', facility:'radar', cash:2650,
   short:'레이더를 가동하고 본부를 세 차례 지켜내세요.',
   brief:'해협 너머에서 낯선 신호가 다가오고 있습니다. 레이더 기지를 가동해 접근로를 파악하세요. 전초기지가 안정되면 이곳에서 새 시설을 계속 연구할 수 있습니다.'}
];

export const rules = {};
function structure(id,w,d,cost,duration,power,hp,phase,requires,info,options={}) {
  rules[id]={...byId[id],building:true,w,d,r:Math.max(w,d)*.5,cost,duration,power,hp,phase,requires,info,vision:12,zone:12,...options};
}
structure('hq',6,6,0,8,30,2000,1,null,'기지를 확장하고 공병과 채집차를 배치합니다.',{vision:23,zone:20});
structure('power',5,5,260,5,85,680,1,'hq','주변 시설에 전력을 공급합니다.',{vision:14});
structure('refinery',7,7,500,7,-25,1050,1,'hq','채집차가 싣고 온 호박석을 크레딧으로 바꿉니다.',{zone:16,vision:16});
structure('barracks',6,5,400,6,-15,830,2,'refinery','정찰 보병과 지원 병력을 훈련합니다.',{vision:15});
structure('factory',7,7,700,8,-30,1120,3,'barracks','장갑 차량과 정찰 차량을 생산합니다.',{vision:15,zone:15});
structure('radar',5,5,550,7,-20,820,4,'factory','해협 전역을 탐색하고 적의 접근을 미리 알립니다.',{vision:31});
structure('turret',3,3,340,5,-10,680,4,'radar','기지 부근의 적을 자동으로 견제합니다.',{range:12.6,damage:26,cooldown:.84,vision:15,zone:0});
structure('silo',5,4,300,5,-5,760,5,'refinery','정제 수익을 20% 높입니다. 최대 3개까지 적용됩니다.');
structure('solar',6,5,390,5,140,590,5,'power','넓은 집광판으로 전력 생산량을 늘립니다.');
structure('tower',4,4,250,5,-4,550,5,'barracks','넓은 시야를 확보하는 감시 시설입니다.',{vision:25,zone:5});
structure('repair',7,7,520,7,-15,940,5,'factory','반경 12m의 아군 차량과 항공기를 자동 정비합니다.',{heal:18,aura:12});
structure('clinic',6,5,360,6,-10,700,5,'barracks','주변 보병을 치료하고 의료 부대를 지원합니다.',{heal:13,aura:12});
structure('wall',5,1.5,90,2,0,820,5,'hq','접근로를 차단하는 튼튼한 방벽입니다.',{zone:0,vision:5});
structure('gate',8,3,180,4,-3,850,5,'hq','아군 통행로를 표시하고 근처에 건설 범위를 만듭니다.',{zone:10});
structure('pylon',4,4,240,4,25,490,5,'power','작은 부지에 전력과 넓은 건설 범위를 제공합니다.',{zone:22,vision:23});
structure('bunker',5,5,450,6,-8,1400,5,'tower','가까이 접근하는 상대 부대를 막습니다.',{range:9.5,damage:21,cooldown:.55,vision:13,zone:0});
structure('lab',5,6,680,8,-25,890,5,'radar','실험 차량과 첨단 시설의 제작에 필요합니다.');
structure('hive',6,4,490,6,-16,800,5,'lab','소형 지원 드론과 채집 보행기를 제작합니다.');
structure('helipad',6,7,560,7,-16,820,5,'lab','수직이착륙기와 비행 보병을 배치합니다.');
structure('airfield',8,9,810,9,-28,1080,5,'helipad','수송선과 빠른 요격기를 운용합니다.',{vision:17});
structure('orb',5,6,680,8,-28,810,5,'lab','반경 12m의 아군이 받는 피해를 35% 줄입니다.',{aura:12});

export const research = ['silo','solar','tower','repair','clinic','wall','gate','pylon','bunker','lab','hive','helipad','airfield','orb'];
export const buildingOrder = ['refinery','barracks','factory','radar','turret','power',...research];
export const unitOrder = ['scout','engineer','harvester','buggy','tank','apc','bike','dozer','rig','medic','ambulance','shield','mech','heavy','pod','drone','walker','vtol','jetpack','jet','dropship'];
function unit(id,producer,cost,duration,hp,r,speed,range,damage,cooldown,phase,info,options={}) {
  rules[id]={...byId[id],building:false,w:2*r,d:2*r,r,cost,duration,hp,speed,range,damage,cooldown,
    phase,producer,info,vision:Math.max(12,range+4),...options};
}
unit('scout','barracks',95,3,115,.55,4.8,8,13,.72,2,'시야가 넓고 빠르게 움직이는 경보병입니다.',{foot:true,vision:16});
unit('engineer','hq',100,3.8,105,.58,4.4,0,0,0,1,'주변 건물과 기계를 수리합니다. 중계기를 빠르게 연결합니다.',{foot:true,heal:20,aura:5.3});
unit('harvester','hq',280,6,380,1.4,4.9,0,0,0,1,'가까운 광맥과 정제소를 오가며 자동으로 채집합니다.',{capacity:160});
unit('tank','factory',320,6.5,410,1.32,4.5,10.2,45,1.46,3,'튼튼한 장갑으로 기동대의 선두를 맡습니다.');
unit('buggy','factory',185,4,180,1.13,7.2,8.6,15,.69,3,'먼 길을 탐색하고 중계기를 빠르게 확보합니다.',{vision:19});
unit('apc','factory',285,5.8,430,1.37,5.1,7,13,.7,4,'가까운 보병을 최대 4명까지 태워 이동합니다.',{transport:4});
unit('bike','factory',140,3.6,135,.78,8.6,7.3,11,.57,4,'빠른 기동으로 외곽을 정찰합니다.',{vision:17});
unit('dozer','factory',220,4.6,440,1.45,4.1,0,0,0,4,'주변 건물을 신속히 보수하는 건설 지원차입니다.',{heal:33,aura:7});
unit('rig','factory',720,9,540,1.65,3.6,0,0,0,5,'평지에서 새 건설 본부로 전개할 수 있습니다.',{requires:'pylon'});
unit('medic','barracks',155,4,120,.63,4.7,0,0,0,5,'근처 아군 보병의 체력을 회복합니다.',{foot:true,requires:'clinic',heal:14,aura:6.5});
unit('ambulance','clinic',245,5,260,1.25,6,0,0,0,5,'넓은 범위에서 보병을 치료합니다.',{heal:19,aura:9});
unit('shield','barracks',205,4.5,325,.72,3.5,6,14,.76,5,'내구성이 높은 선두 보병입니다.',{foot:true,requires:'bunker'});
unit('heavy','factory',520,8.2,680,1.65,3.5,11,69,1.82,5,'느리지만 오랫동안 전선을 유지합니다.',{requires:'lab'});
unit('mech','factory',345,6.5,305,1.14,5.5,9.8,24,.88,5,'가시거리가 긴 고기동 보행기입니다.',{requires:'lab',vision:21});
unit('pod','factory',455,7.4,315,1.49,4.4,14,50,1.88,5,'먼 거리에서 아군을 지원합니다.',{requires:'lab',vision:15});
unit('drone','hive',195,4,105,.8,6.6,0,0,0,5,'지형을 넘어 기계와 건물을 정비합니다.',{air:true,heal:14,aura:6.6});
unit('walker','hive',375,6,495,1.48,4.2,0,0,0,5,'많은 양의 광석을 한 번에 운반합니다.',{capacity:270});
unit('vtol','helipad',410,7,295,1.65,7.5,10,29,1,5,'물 위와 절벽 너머로 이동하는 비행 부대입니다.',{air:true,vision:18});
unit('jetpack','helipad',215,4.5,165,.7,6.1,8,18,.8,5,'지형에 구애받지 않는 정찰 보병입니다.',{air:true,foot:true,vision:17});
unit('jet','airfield',545,8,280,1.9,10,10.5,37,1.05,5,'항공 정찰과 신속 대응을 담당합니다.',{air:true,vision:21});
unit('dropship','airfield',485,8,465,2.2,6.7,0,0,0,5,'보병 최대 8명을 건너편에 내려놓습니다.',{air:true,transport:8});

export const titleOf = id=>byId[id]?.ko || '';
export const pad2 = n=>String(n).padStart(2,'0');
export const formatTime = t=>pad2(Math.floor(t/60))+':'+pad2(Math.floor(t)%60);
export const dist = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const clamp = (n,min,max)=>Math.min(max, Math.max(min,n));
export const snap = (x,size)=>Math.round(x-size/2)+size/2;
export const nearBox = (a,b)=>Math.hypot(Math.max(0,Math.abs(a.x-b.x)-b.w/2),Math.max(0,Math.abs(a.z-b.z)-b.d/2));

