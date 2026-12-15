import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Simulation} from '../../src/game/sim.js';
import {rules,nearBox} from '../../src/game/rules.js';

for(const id of [1,2,3,4]){
  test('mission '+id+' accepts every orientation at the recommended site',()=>{
    for(let quarter=0;quarter<4;quarter++){
      const sim=new Simulation(id),kind=sim.mission.facility,{x,z}=sim.map.suggested;
      const spec=rules[kind],p=sim.canPlace(kind,x,z,null,quarter);
      assert.equal(p.ok,true);assert.equal(p.yaw,quarter*Math.PI/2);
      assert.equal(p.w,quarter%2?spec.d:spec.w);assert.equal(p.d,quarter%2?spec.w:spec.d);
      const action=sim.place(kind,x,z,null,quarter);
      assert(action.ok);const e=sim.get(action.id);
      assert.equal(e.w,p.w);assert.equal(e.d,p.d);assert.equal(e.yaw,p.yaw);
      assert(!sim.canPlace('power',e.x,e.z).ok);
      for(let n=0;n<20*spec.duration+2;n++)sim.tick();
      assert.equal(e.build,1);assert.equal(e.hp,e.maxHp);
      const resumed=new Simulation(id,sim.snapshot());
      assert.equal(resumed.get(e.id).yaw,p.yaw);
      if(id===2||id===3){
        const unit=id===2?'scout':'tank',actors=resumed.mine(unit);
        assert(resumed.train(unit,e.id).ok);
        for(let n=0;n<20*rules[unit].duration+2;n++)resumed.tick();
        const spawned=resumed.mine(unit).at(-1);
        assert.equal(resumed.mine(unit).length,actors.length+1);
        assert(nearBox(spawned,e)>=spawned.r-.001);
        assert.equal(spawned.yaw,p.yaw);
        if(id===2)assert((spawned.x-e.x)*Math.sin(p.yaw)+(spawned.z-e.z)*Math.cos(p.yaw)>0);
      }
    }
  });
}
test('the recommended plot moves when another building occupies the foundation',()=>{
  for(let id=1;id<=4;id++){
    const s=new Simulation(id),kind=s.mission.facility;
    const prev=s.map.suggested;
    assert(s.place('power',prev.x,prev.z).ok);
    for(let n=0;n<5;n++)s.tick();
    const p=s.map.suggested;
    assert.notDeepEqual(p,prev);
    assert(s.canPlace(kind,p.x,p.z).ok);
    assert(s.place(kind,p.x,p.z).ok);
  }
});
