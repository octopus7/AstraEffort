// Coordinates are the concept cells. Each model has one persistent public ID.
const sets = [
  ['cobalt',3,'hq:건설 본부:Command HQ|power:발전소:Power plant|factory:차량 공장:Vehicle factory|scout:정찰 보병:Scout|harvester:자원 채집차:Harvester|tank:경전차:Light tank'],
  ['buildings',2,'barracks:병영:Barracks|refinery:광석 정제소:Refinery|radar:레이더 기지:Radar station|helipad:헬리패드:Helipad'],
  ['units',2,'buggy:정찰 버기:Recon buggy|apc:병력 수송차:Troop carrier|engineer:공병:Engineer|vtol:수직이착륙기:VTOL'],
  ['industry',3,'silo:자원 저장고:Ore silo|lab:연구소:Tech lab|repair:정비소:Repair bay|clinic:의무소:Field hospital|gate:기지 관문:Base gate|solar:태양광 발전소:Solar plant'],
  ['mobility',2,'heavy:중전차:Heavy tank|mech:정찰 보행기:Scout mech|rig:이동 건설차:Mobile rig|jet:요격기:Interceptor'],
  ['field',2,'tower:감시탑:Watchtower|drone:작업 드론:Utility drone|medic:의무병:Medic|shield:방패병:Shield trooper'],
  ['outpost',3,'turret:방어 포탑:Turret|pylon:전력탑:Power pylon|bunker:벙커:Bunker|wall:방벽:Wall|hive:드론 격납고:Drone hive|airfield:비행장:Airfield'],
  ['logistics',2,'dozer:불도저:Dozer|bike:정찰 바이크:Recon bike|pod:에너지 포드:Energy pod|dropship:수송선:Dropship'],
  ['support',2,'orb:보호막 생성기:Shield generator|ambulance:구급차:Ambulance|jetpack:비행 보병:Jet trooper|walker:운반 보행기:Cargo walker']
];
const cells = new Map();
for(const [sheet,columns,list] of sets) list.split('|').forEach((part,i)=>{
  const [id,ko,en] = part.split(':');
  cells.set(id,{id,ko,en,sheet,columns,col:i%columns,row:Math.floor(i/columns)});
});
export const buildings = 'hq power factory barracks refinery radar helipad silo lab repair clinic gate solar tower turret pylon bunker wall hive airfield orb'.split(' ');
export const units = 'scout harvester tank buggy apc engineer vtol heavy mech rig jet drone medic shield dozer bike pod dropship ambulance jetpack walker'.split(' ');
export const catalog = [...buildings,...units].map((id,i)=>({
  ...cells.get(id),type:i<buildings.length?'building':'unit', index:i%buildings.length, number:i+1
}));
export const byId = Object.fromEntries(catalog.map(info=>[info.id,info]));
export const conceptPath = sheet => 'concepts/B-'+sheet+'.avif';

