import test from 'node:test';
import assert from 'node:assert/strict';
import {Simulation} from '../../src/game/sim.js';
import {dist,maxWaypoints} from '../../src/game/rules.js';
const step=(s,seconds)=>{for(let i=0;i<seconds*20;i++)s.tick();};

test('queued routes survive reload and finish in the requested order',()=>{
  let s=new Simulation(1);
  const worker=s.mine('engineer')[0];
  const id=worker.id;
  const pts=[[31,57],[36,47],[25,41]];
  for(const [x,z] of pts)assert(s.order([id],'move',x,z,null,true).ok);
  assert.equal(worker.waypoints.length,2);
  step(s,.5);s=new Simulation(1,s.snapshot());
  const unit=s.get(id);
  const goals=[unit.order,...unit.waypoints];
  let last=unit.order;
  const result=[];
  for(let i=0;i<450&&unit.order;i++){
    s.tick();if(unit.order!==last){assert(dist(unit,last)<2);result.push(last);last=unit.order;}
  }
  assert.deepEqual(result,goals);assert.equal(unit.waypoints.length,0);assert.equal(unit.order,null);
});

test('orders may be replaced, cancelled, or held, and stale routes never resume',()=>{
  const s=new Simulation(1),scouts=s.mine('scout'),ids=scouts.map(u=>u.id);
  for(let i=0;i<=maxWaypoints;i++)assert(s.order(ids,'move',28,55,null,true).ok);
  assert.equal(s.order(ids,'move',22,51,null,true).ok,false);
  const snapshot=s.snapshot(),q=snapshot.entities.find(e=>e.id===ids[0]).waypoints;
  q.push({...q[0]});assert.throws(()=>new Simulation(1,snapshot));
  for(const action of ['move','hold','stop']){
    s.order(ids,action,16,53);
    assert(scouts.every(u=>!u.waypoints.length));
    if(action==='stop')assert(scouts.every(u=>u.order===null));
    s.order(ids,'move',25,52,null,true);s.order(ids,'move',20,51,null,true);
    assert(scouts.every(u=>u.waypoints.length));
  }
});

test('a capture order queued after a move and an ore trip queued after driving complete',()=>{
  const s=new Simulation(1),worker=s.mine('harvester')[0],site=s.currentTarget;
  const {x,z}=s.map.suggested;
  assert(s.place('refinery',x,z).ok);
  step(s,7.25);
  const ids=s.mine('scout').map(e=>e.id),vein=s.veins[0];
  assert(s.order(ids,'move',34,55).ok);
  assert(s.order(ids,'capture',site.x,site.z,site.id,true).ok);
  assert(s.order([worker.id],'move',24,52).ok);
  assert(s.order([worker.id],'harvest',vein.x,vein.z,vein.id,true).ok);
  step(s,75);
  assert(site.captured);assert(s.deliveries>0);assert(s.won);
});
