// Continue from the outpost earned by test-freeplay.mjs --showcase.
// Run ten more drills without resetting the base, then reach one game hour.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {Simulation} from '../../src/game/sim.js';
import {readArchive} from '../../src/game/archive.js';
import {rules,dist,research} from '../../src/game/rules.js';

const profile=readArchive(readFileSync('.work/game/expanded-base.json','utf8'));
let sim=new Simulation(4,profile.slots.find(slot=>slot.sim.mapId===4).sim);
const home=sim.map.home;
const active=unit=>rules[unit.kind].damage&&!unit.building;
let restored=0;
function restore(){
  sim=new Simulation(4,sim.snapshot());
  assert(sim.won&&sim.freeplay&&sim.tech===research.length);
  restored++;
}
function advance(){
  sim.events.length=0;
  sim.tick();
  assert(!sim.lost,'outpost lost at '+sim.time);
}
function respond(){
  const group=sim.mine().filter(active).filter(u=>u.status!=='attack');
  const target=sim.entities.filter(e=>e.team&&e.wave).sort((a,b)=>dist(a,home)-dist(b,home))[0];
  // Keep group footprints small enough to fit the narrow bridges.
  if(target&&group.length){
    const air=group.filter(u=>u.air),land=group.filter(u=>!u.air);
    for(const team of [air,land.slice(0,9)])if(team.length)
      assert(sim.order(team.map(u=>u.id),'attackMove',target.x,target.z).ok);
  }
  for(const b of sim.mine().filter(e=>e.building&&e.hp<e.maxHp&&!e.fixing))sim.fix(b.id);
}

for(let n=1;n<=10;n++){
  for(let j=sim.mine('jet').length;j<5;j++)if(!sim.train('jet').ok)break;
  while(sim.population.count+sim.population.pending<40&&sim.credits>1000){
    if(!sim.train('tank').ok)break;
  }
  for(let i=0;i<300;i++)advance();
  assert(sim.startRaid().ok);
  for(let step=0;step<3600&&sim.drillActive;step++){
    if(step%100===0)respond();
    if(step===180)restore();
    advance();
  }
  assert(!sim.drillActive&&sim.assaults===n,'drill '+n+' incomplete');
  restore();
  sim.order(sim.mine().filter(active).map(u=>u.id),'move',home.x,home.z+5);
}
while(sim.time<3600){
  advance();
  if(sim.steps%1200===0)restore();
}
assert(sim.won&&sim.freeplay&&!sim.lost&&!sim.drillActive);
assert.equal(sim.assaults,10);
assert(sim.time>=3600&&restored>=40);
console.log('PASS ongoing outpost',JSON.stringify({time:sim.time,assaults:sim.assaults,restored,
  credits:sim.credits,bytes:Buffer.byteLength(JSON.stringify(sim.snapshot()))}));

