// Run at the project root with node tools/game/test-maps.mjs.
import assert from 'node:assert/strict';
import { createMap } from '../../src/game/maps.js';
import { Simulation } from '../../src/game/sim.js';
import { rules, missions, DT, dist, nearBox, snap } from '../../src/game/rules.js';
import { CameraRig } from '../../src/game/camera.js';

const biomes=['coast','grove','mesa','highland'];
const land=t=>t<=2 || t===6;
const tile=(m,x,z)=>m.tiles[Math.floor(z)*m.w+Math.floor(x)];
const desc=({kind='',x,z})=>kind+'('+x+', '+z+')';
let routes=0;

function validateGeometry(map) {
  const {id,w,h,tiles,home,bridges}=map;
  assert.equal(map.biome,biomes[id-1]);
  assert(Number.isInteger(w)&&Number.isInteger(h)&&Number.isInteger(map.seed));
  assert(tiles instanceof Uint8Array);
  assert.equal(tiles.length,w*h);
  assert(tiles.every(t=>t<=6));
  assert.equal(bridges.length,[0,1,1,3][id-1]);
  // Any movement target painted on the map must belong to the main island
  // network. Orthogonal fill intentionally excludes diagonal-only squeezes.
  const seen=new Set([Math.floor(home.z)*w+Math.floor(home.x)]);
  for (const k of seen) {
    for (const n of [k-w,k-1,k+1,k+w]) if (land(tiles[n])) seen.add(n);
  }
  assert.equal(seen.size,tiles.filter(land).length,'unreachable patches of land');
  for (const [k,t] of tiles.entries()) {
    if (k<w || k>=w*h-w || k%w===0 || k%w===w-1) assert.equal(t,3,'open map edge');
    if (t>2) {
      const dx=Math.max(0,Math.abs(k%w+.5-home.x)-.5);
      const dz=Math.max(0,Math.abs(Math.floor(k/w)+.5-home.z)-.5);
      assert(dx*dx+dz*dz>=100,'home needs a clear 20m diameter');
    }
  }

  let area=0;
  for (const b of bridges) {
    const east=b.w>b.d, length=Math.max(b.w,b.d), width=Math.min(b.w,b.d);
    assert(width>=5 && length>width);
    area+=length*width;
    const deck=(along,across)=>tile(map,b.x+(east?along:across),b.z+(east?across:along));
    for (let i=.5-length/2;i<length/2;i++) {
      for (let j=.5-width/2;j<width/2;j++) assert.equal(deck(i,j),6,'deck mismatch');
      for (const s of [-1,1]) assert.equal(deck(i,s*(width/2+.5)),3,'shore under rail');
    }
    for (let j=.5-width/2;j<width/2;j++) {
      for (const s of [-1,1]) assert(deck(s*(length/2+.5),j)<=2,'bridge misses bank');
    }
  }
  assert.equal(tiles.filter(t=>t===6).length,area,'unlisted bridge tile');
}

// Check the initial view against reserved HUD space at laptop resolutions.
// Keep the full build pad visible, not just its centre.
function verifyOpening(sim) {
  const {map,mission}=sim, pad=map.suggested, facility=rules[mission.facility];
  const truck=sim.mine('harvester')[0];
  const ore=map.veins.slice().sort((a,b)=>dist(truck,a)-dist(truck,b))[0];
  for (const [width,height] of [[1280,720],[1366,768]]) {
    const rig=new CameraRig(map,width,height);
    function visible(x,z,y=0) {
      const p=rig.project(x,z,y);
      const hidden=p.x<0 || p.x>width || p.y<0 || p.y>height*.84 ||
        (p.x<238 && p.y<175) || (p.x<230 && p.y>height-180) ||
        (p.x>width-230 && p.y>height-258) || (p.x>width*.8 && p.y<60);
      assert(!hidden,'M'+map.id+' initial HUD obstruction at '+desc({x,z}));
    }
    for (const p of sim.mine()) visible(p.x,p.z,p.building?2:1);
    visible(ore.x,ore.z,1.4);
    for (const u of [-.5,.5]) for (const v of [-.5,.5]) {
      visible(pad.x+u*facility.w,pad.z+v*facility.d);
    }
  }
}

function verifyStart(sim) {
  const {map,nav,entities}=sim, {id,spawns,home,veins,sites,suggested}=map;
  const own=spawns.filter(s=>!s.team).map(s=>s.kind);
  const mustHave=['hq','power','harvester','scout','scout','engineer'];
  if (id>=2) mustHave.push('refinery');
  if (id>=3) mustHave.push('barracks');
  if (id===4) mustHave.push('factory','turret');
  for (const k of mustHave) {
    const index=own.indexOf(k);
    assert(index!==-1,'missing starting '+k);
    own.splice(index,1);
  }
  assert(entities.some(p=>p.kind==='hq' && !p.team && dist(p,home)===0));
  assert(map.approaches.length>=2);
  const targets=sites.filter(s=>s.target);
  assert.equal(targets.length,[1,1,2,0][id-1]);
  assert(targets.every(s=>s.kind===(id===1?'cache':'relay')));
  assert(veins.length>=3 && veins.every(v=>v.amount>0 && v.r>0 && tile(map,v.x,v.z)<=2));
  assert(sites.every(s=>['relay','cache','wreck'].includes(s.kind) && tile(map,s.x,s.z)<=2));
  assert(entities.every(e=>!e.team || dist(home,e)>25),'initial guard too close');

  for (const e of entities) {
    const name=desc(e);
    assert(Number.isFinite(e.x+e.z+e.yaw));
    if (!e.building) {
      assert(nav.free(e.x,e.z,e.r),name+' intersects an obstacle');
      for (const other of entities) {
        if (other!==e && !other.building) assert(dist(e,other)>=e.r+other.r,name+' touches '+desc(other));
      }
      continue;
    }
    assert.equal(e.x,snap(e.x,e.w));
    assert.equal(e.z,snap(e.z,e.d));
    for (let j=e.z-e.d/2;j<e.z+e.d/2;j++) {
      for (let i=e.x-e.w/2;i<e.x+e.w/2;i++) assert(tile(map,i,j)<=2,name+' outside buildable ground');
    }
    for (const other of entities) {
      if (other!==e && other.building) {
        assert(Math.abs(other.x-e.x)>=(e.w+other.w)/2 || Math.abs(other.z-e.z)>=(e.d+other.d)/2,
          name+' overlaps '+desc(other));
      }
    }
    for (const p of [...sites,...veins]) assert(nearBox(p,e)>(p.r || 1.6),name+' overlaps '+desc(p));
  }

  // Use the game's actual prices, tech prerequisites, fog, snapping and
  // placement rules. No special visibility pass or unlimited test budget.
  const kind=missions[id].facility;
  const result=sim.canPlace(kind,suggested.x,suggested.z);
  assert(result.ok,'suggested site rejected: '+result.reason);
  assert.equal(result.x,suggested.x);
  assert.equal(result.z,suggested.z);
  assert(dist(home,suggested)<17);
  for (const e of entities) {
    if (!e.building) assert(nearBox(e,result)>e.r,'suggested site would displace '+desc(e));
  }
  assert(sim.place(kind,suggested.x,suggested.z).ok);
}

// Follow real navigation orders through the completed layout. At every tick
// the whole circle must stay clear, including on diagonal shoreline bends.
function travel(nav,start,target,r,range=.15) {
  const unit={x:start.x,z:start.z,r,speed:6,yaw:0,air:false};
  const label=desc(start)+' -> '+desc(target)+' r='+r;
  assert(nav.free(unit.x,unit.z,r),'blocked origin '+label);
  for (let t=0;t<1200;t++) {
    const arrived=nav.move(unit,target.x,target.z,range,DT);
    assert.notEqual(arrived,'blocked',label);
    assert(nav.free(unit.x,unit.z,r),'penetration '+label);
    if (arrived) {
      assert(dist(unit,target)<=range+1e-5,'stopped short '+label);
      routes++;
      return unit;
    }
  }
  assert.fail('timeout '+label);
}

function verifyTravel(sim) {
  const {map,nav}=sim;
  const hq=sim.mine('hq')[0],harvester=sim.mine('harvester')[0],depot=sim.mine('refinery')[0];
  const heavy=rules.heavy.r;
  const start={x:hq.x,z:hq.z+hq.d/2+heavy+.45};
  for (const e of sim.entities) {
    if (!e.building) assert(nav.free(e.x,e.z,e.r),desc(e)+' blocked after construction');
    if (e.building && !e.team && ['hq','barracks','factory','refinery'].includes(e.kind)) {
      const r=e.kind==='barracks'?rules.shield.r:e.kind==='factory'?heavy:harvester.r;
      assert(nav.free(e.x,e.z+e.d/2+r+.45,r),desc(e)+' has no production exit');
    }
  }
  for (const target of map.sites) {
    for (const r of [rules.scout.r,rules.tank.r,heavy]) {
      travel(nav,start,target,r,target.kind==='wreck'?1.6+r+.52:2.15);
    }
  }
  for (const approach of map.approaches) {
    travel(nav,approach,hq,heavy,hq.r+heavy+.5);
    travel(nav,start,approach,rules.buggy.r);
  }
  for (const b of map.bridges) {
    const dx=b.w>b.d ? b.w/2+2 : 0,dz=b.d>b.w ? b.d/2+2 : 0;
    const from={x:b.x-dx,z:b.z-dz},to={x:b.x+dx,z:b.z+dz};
    const centre=travel(nav,from,b,heavy);
    travel(nav,centre,to,heavy);
  }
  for (const v of map.veins) {
    const ore=travel(nav,harvester,v,harvester.r,v.r+harvester.r+.65);
    travel(nav,ore,depot,harvester.r,harvester.r+.65*depot.w+.46);
  }
}

function deliveryTime(sim) {
  const h=sim.mine('harvester')[0], refinery=sim.mine('refinery')[0];
  const ore=sim.veins.slice().sort((a,b)=>dist(h,a)-dist(h,b))[0];
  assert(sim.canSee(ore.x,ore.z),'opening vein hidden');
  assert(sim.veins.every(v=>dist(v,refinery)>=15),'ore too close to refinery');
  const deposits=[];
  for (let tick=0;tick<1000 && deposits.length<3;tick++) {
    sim.tick();
    if (sim.deliveries>deposits.length) deposits.push(sim.time);
  }
  assert.equal(deposits.length,3,'home mining loop stalled');
  const cycle=deposits[2]-deposits[1];
  assert(cycle>=6 && cycle<=11,'unexpected ore cycle '+cycle);
  return cycle;
}

for (const invalid of [0,5,1.5,'1',null,undefined]) assert.throws(()=>createMap(invalid),RangeError);
for (let id=1;id<=4;id++) {
  const sim=new Simulation(id),map=sim.map,copy=createMap(id);
  assert.deepEqual(map,copy);
  for (const key of ['tiles','spawns','veins','sites','bridges','approaches','suggested','home','camera']) {
    assert.notEqual(copy[key],map[key]);
    if (Array.isArray(map[key]) && map[key].length) assert.notEqual(copy[key][0],map[key][0]);
  }
  assert.notEqual(copy.tiles.buffer,map.tiles.buffer);
  validateGeometry(map);
  verifyOpening(sim);
  verifyStart(sim);
  verifyTravel(sim);
  const cycle=deliveryTime(sim);
  assert.deepEqual(map,copy,'simulation mutated level definition');
  console.log('M'+id,map.biome,map.w+'x'+map.h,'ore return interval',cycle.toFixed(2)+'s');
}
console.log('Verified',routes,'routes after placing the recommended facilities.');
