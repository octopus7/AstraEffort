import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Simulation} from '../../src/game/sim.js';
import {Profile} from '../../src/game/profile.js';
import {encodeArchive,readArchive,restoreArchive,maxArchiveBytes} from '../../src/game/archive.js';

function data(id){
  const s=new Simulation(id),map=s.map;
  assert(s.place(s.mission.facility,map.suggested.x,map.suggested.z).ok);
  for(let i=0;i<(id===4?750:240);i++)s.tick();
  const selected=s.mine('scout').map(e=>e.id);
  return {sim:s.snapshot(),camera:{...map.camera,height:30},speed:3,selected,groups:[['3',selected]]};
}
test('all four slots plus recovery and group hotkeys survive import',()=>{
  const source=new Profile(null),dest=new Profile(null);
  for(const id of [1,2,3,4]){
    const payload=data(id);
    if(id<4)source.complete(id);
    source.save(id,payload);
    if(id===4)source.checkpoint(payload);
  }
  dest.change({teamColor:'#985623',muted:true});
  const raw=encodeArchive(source);
  assert(raw.length<maxArchiveBytes);
  restoreArchive(dest,readArchive(raw));
  assert.equal(dest.prefs.muted,true);assert.equal(dest.prefs.teamColor,'#985623');
  assert.deepEqual(dest.completed,[1,2,3]);assert.equal(dest.unlocked,4);
  assert.equal(dest.last,4);
  for(let i=1;i<=4;i++){
    const previous=source.load(i),copy=dest.load(i);
    assert.deepEqual(copy.groups,previous.groups);
    assert.equal(copy.sim.time,previous.sim.time);
    const restored=new Simulation(i,copy.sim);restored.tick();
    assert(!restored.lost);
  }
  assert.equal(dest.recover().sim.time,source.recover().sim.time);
  dest.clear(4);assert.equal(dest.recover(),null);
});
test('import merges progress and preserves unlisted bases',()=>{
  const first=new Profile(null),second=new Profile(null);
  second.save(2,data(2));second.complete(1);second.complete(2);
  first.save(1,data(1));
  restoreArchive(second,readArchive(encodeArchive(first)));
  assert.equal(second.unlocked,3);assert.equal(second.last,1);
  assert.equal(second.load(2).sim.mapId,2);
});
test('malformed files cannot write partial mission state',()=>{
  const p=new Profile(null);
  p.save(1,data(1));p.complete(1);p.save(2,data(2));
  const raw=encodeArchive(p);
  for(const breakIt of [
    a=>a.format='Warfare',a=>a.completed=[],a=>a.completed=[1,4],a=>a.saves=[],
    a=>a.saves[1]=a.saves[0],a=>a.saves[0].sim.fog=[],
    a=>a.saves[1].sim.entities[0].kind='hello',a=>a.saves[1].speed=100,
    a=>a.saves[0].camera.x=null,a=>a.saves[0].groups=[['f',[1]]],
    a=>a.saves[1].sim.entities[0].prototype={},a=>a.checkpoint=a.saves[0]
  ]){
    const a=JSON.parse(raw);breakIt(a);
    assert.throws(()=>restoreArchive(p,readArchive(JSON.stringify(a))));
    assert.equal(encodeArchive(p),raw);
  }
  assert.throws(()=>readArchive('broken'));
  assert.throws(()=>readArchive(' '.repeat(maxArchiveBytes+1)));
});
