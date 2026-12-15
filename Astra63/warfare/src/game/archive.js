import {Simulation} from './sim.js';

// Portable progress contains no device-specific preferences. Only a validated
// candidate is offered for import, before anything in the current profile changes.
const format='warfare.cobalt.save/1';
export const maxArchiveBytes=6*1024*1024;
export function encodeArchive(profile) {
  return JSON.stringify({format,completed:profile.completed,
    saves:profile.list().map(s=>profile.load(s.id)),checkpoint:profile.recover()});
}
function requireValue(test) {
  if(!test)throw new Error('지원하지 않거나 손상된 저장 파일입니다.');
}
const mission=id=>Number.isInteger(id)&&id>=1&&id<=4;
const list=arr=>Array.isArray(arr)&&arr.length<2048&&arr.every(id=>Number.isSafeInteger(id)&&id>0);

function checked(payload) {
  const {sim,camera,speed,selected=[],groups=[]}=payload||{};
  const id=sim?.mapId;
  requireValue(mission(id)&&[1,1.5,2,3].includes(speed)&&Array.isArray(sim.entities)&&sim.entities.length<=2048);
  requireValue(camera&&[camera.x,camera.z,camera.height].every(Number.isFinite)&&camera.height>0);
  requireValue(list(selected)&&Array.isArray(groups)&&groups.length<=10&&groups.every(g=>Array.isArray(g)&&
    g.length===2&&typeof g[0]==='string'&&/^[1-9]$/.test(g[0])&&list(g[1])));
  // Use the same restore path as a live game, including map, roster and fog checks.
  const restored=new Simulation(id,sim);
  requireValue(restored.time>=0&&!restored.lost);
  return {sim:restored.snapshot(),camera:{x:camera.x,z:camera.z,height:camera.height},speed,
    selected,groups:groups.map(([key,units])=>[String(key),units])};
}

export function readArchive(raw) {
  requireValue(typeof raw==='string'&&raw.length<=maxArchiveBytes);
  const parsed=JSON.parse(raw);
  requireValue(parsed?.format===format);
  const {completed,saves,checkpoint}=parsed;
  requireValue(Array.isArray(completed)&&completed.length<=4&&completed.every((n,i)=>n===i+1));
  requireValue(Array.isArray(saves)&&saves.length>=1&&saves.length<=4);
  const slots=saves.map(checked),ids=slots.map(s=>s.sim.mapId);
  requireValue(new Set(ids).size===slots.length&&ids.every(id=>id<=completed.length+1));
  const recovery=checkpoint==null?null:checked(checkpoint);
  requireValue(!recovery||(ids.includes(4)&&recovery.sim.mapId===4));
  return {completed,slots,recovery};
}

export function restoreArchive(profile,candidate) {
  for(const id of candidate.completed)profile.complete(id);
  // Save oldest first so 이어하기 still points to the most recent game.
  for(const payload of candidate.slots.slice().reverse())profile.save(payload.sim.mapId,payload);
  const fourth=candidate.slots.find(p=>p.sim.mapId===4);
  if(fourth)profile.checkpoint(candidate.recovery||fourth);
}
