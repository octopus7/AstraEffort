// Run from warfare with node tools/game/test-navigation.mjs
import assert from 'node:assert/strict';
import { Navigation } from '../../src/game/navigation.js';
import { createMap } from '../../src/game/maps.js';
import { DT, rules } from '../../src/game/rules.js';

const EPS=1e-6;
const grid=(w=40,h=30)=>({w,h,tiles:new Uint8Array(w*h)});
const unit=(x,z,r=.55,speed=4.8,id=1,air=false)=>({x,z,r,speed,id,air,team:0,yaw:.32});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const bar=(map,x,z,w,h,tile=4)=>{
  for(let j=z;j<z+h;j++) for(let i=x;i<x+w;i++) map.tiles[j*map.w+i]=tile;
};
const close=(a,b)=>assert(Math.abs(a-b)<EPS,`Expected ${a} to equal ${b}`);
let seed=0x1c337, ticks=0, routes=0, freeChecks=0;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/2**32;

// Independent collision oracle. This uses unmerged map tiles directly, with
// no navigation data structures or precomputed clearance values.
function legal({map,buildings=[],obstacles=[]},x,z,r,air=false) {
  const {w,h,tiles}=map;
  if(x<r-EPS || z<r-EPS || x>w-r+EPS || z>h-r+EPS) return false;
  if(air) return true;
  const hits=(cx,cz,hw,hd)=>Math.hypot(Math.max(0,Math.abs(x-cx)-hw),Math.max(0,Math.abs(z-cz)-hd))<r-EPS;
  for(let j=Math.floor(z-r);j<=Math.floor(z+r);j++)
    for(let i=Math.floor(x-r);i<=Math.floor(x+r);i++) {
      const tile=tiles[j*w+i];
      if(tile>=3 && tile<=5 && hits(i+.5,j+.5,.5,.5)) return false;
    }
  for(const b of buildings) if(hits(b.x,b.z,b.w/2,b.d/2)) return false;
  for(const o of obstacles) if(Math.hypot(o.x-x,o.z-z)<r+o.r-EPS) return false;
  return true;
}
function scene(map,buildings=[],obstacles=[]) {
  const nav=new Navigation(map);
  nav.sync(buildings,obstacles);
  return {nav,map,buildings,obstacles};
}
function trip(s,u,goal,range=0,expected=true) {
  const {nav}=s;
  const initial={...u};
  if(!u.air) assert.equal(nav.reachable(u.x,u.z,goal.x,goal.z,u.r,range),expected===true);
  let result=false, it=0;
  while(result===false && it++<1800) {
    const {x,z}=u;
    result=nav.move(u,goal.x,goal.z,range,DT);
    const step=Math.hypot(x-u.x,z-u.z);
    assert(step<=u.speed*DT+EPS,'movement exceeded speed limit');
    assert(Number.isFinite(u.yaw));
    for(const f of [.25,.5,.75,1]) {
      assert(legal(s,x+(u.x-x)*f,z+(u.z-z)*f,u.r,u.air),
        'unit crossed a solid: '+JSON.stringify({id:s.map.id,x,z,u,goal,range}));
    }
    if(result===false) assert(step>EPS,'a moving unit made no progress');
    ticks++;
  }
  assert.equal(result,expected,'bad route '+JSON.stringify({map:s.map.id,initial,u,goal,range}));
  if(result===true) assert(distance(u,goal)<=range+EPS,'early arrival');
  assert.deepEqual(u,{...initial,x:u.x,z:u.z,yaw:u.yaw},'navigation modified external unit state');
  routes++;
}

// Both production exits are valid spaces. Only the east one connects to
// the rally point until the wall sealing the west yard is dismantled.
{
  const map=grid(),nav=new Navigation(map);
  const plant={x:15,z:15,w:6,d:6};
  const north={x:15,z:6,w:2,d:12},south={x:15,z:24,w:2,d:12};
  nav.sync([plant,north,south],[]);
  assert(nav.free(10,15,1.4) && nav.free(20,15,1.4));
  assert.equal(nav.reachable(10,15,32,15,1.4),false);
  assert.equal(nav.reachable(20,15,32,15,1.4),true);
  assert.equal(nav.reachable(15,15,32,15,1.4),false);
  assert.equal(nav.reachable(20,15,15,15,1.4),false);
  assert.equal(nav.reachable(20,15,15,15,1.4,4.4),true);
  nav.sync([plant,north],[]);
  assert.equal(nav.reachable(10,15,32,15,1.4),true);
  trip({map,nav,buildings:[plant,north]},unit(10,15,1.4),{x:32,z:15});
}

// Direct travel, facing, in-range target, stationary and air bounds.
{
  const s=scene(grid()),u=unit(2,3);
  assert.equal(s.nav.move(u,15,3,2,DT),false);
  close(u.yaw,Math.PI/2);
  trip(s,u,{x:15,z:3},2);
  close(u.x,13);
  const before={...u};
  assert.equal(s.nav.move(u,15,3,2,DT),true);
  assert.deepEqual(u,before);
  assert.equal(s.nav.move({...u,speed:0},24,3,.5,DT),'blocked');
  trip(s,unit(2,25,1.2,12,1,true),{x:39.9,z:20},1.11);
  assert.equal(s.nav.free(-.2,3,.5,true),false);
  assert.deepEqual(s.nav.nearest(100,-2,.6,true),{x:39.4,z:.6});
  assert.equal(s.nav.nearest(20,20,16),null);
}

// Walls, structures in progress, and a resource blocking the direct path.
{
  const map=grid(52,41);
  bar(map,7,0,2,29,5);bar(map,23,13,3,28,4);
  bar(map,30,0,5,41,3);bar(map,30,22,5,4,6);
  const blocks=[{x:16,z:21,w:5,d:5,build:0},{x:41.5,z:12.5,w:7,d:7,build:1}];
  const ores=[{x:39,z:27.2,r:1.6},{x:20,z:5.5,r:1.28}];
  const s=scene(map,blocks,ores);
  for(const r of [.55,.58,1.13,1.32,1.4,1.65]) {
    trip(s,unit(3,4,r),blocks[1],.63*blocks[1].w+r+.5);
    trip(s,unit(45,28,r),ores[0],ores[0].r+r+.65);
    trip(s,unit(43,28,r),{x:4,z:4},0);
  }
  trip(s,unit(3,4,2.01),{x:45,z:21},.12,'blocked');
  trip(s,unit(3,4,2.01,9,1,true),{x:45,z:21},.12);
  const {nav}=s;
  assert(!nav.free(16,21,.55));
  assert(nav.free(16,21,.55,true));
  assert(nav.free(13.5-.55,21,.55));
  assert(!nav.free(13.5-.54,21,.55));
  close(distance(nav.nearest(16,21,.55),blocks[0]),3.05);
  close(distance(nav.nearest(39.4,27.2,.55),ores[0]),2.15);
  const blank=grid();blank.tiles.fill(3);
  assert.equal(new Navigation(blank).nearest(10,10,.55),null);
}

// Navigation must notice same-object footprint mutations, building removal,
// blocked goal changes, and just-built structures in front of a moving unit.
{
  const map=grid(),nav=new Navigation(map),u=unit(5,4),goal={x:35,z:5};
  const block={x:20,z:6,w:3,d:9};
  nav.move(u,goal.x,goal.z,0,DT);
  nav.sync([block],[]);
  assert(!nav.free(20,4,.5));
  nav.move(u,goal.x,goal.z,0,DT);
  block.z=15;block.d=30;
  nav.sync([block],[]);
  const start=performance.now();
  for(let i=0;i<10000;i++) assert.equal(nav.move(u,goal.x,goal.z,0,DT),'blocked');
  console.log('10,000 repeated unreachable orders:',(performance.now()-start).toFixed(2),'ms');
  nav.sync([],[]);
  trip({map,nav},u,goal);
  nav.clear(u);
  nav.sync([],[{x:22.1,z:5,r:.3}]);
  trip({map,nav,obstacles:[{x:22.1,z:5,r:.3}]},unit(3,5,.55,80),{x:34,z:5});
}

// A fast unit cannot take a diagonal shortcut through two touching corners.
{
  const map=grid(16,16);
  bar(map,0,8,8,8,3);bar(map,8,0,8,8,4);
  const s=scene(map);
  trip(s,unit(4,4,.55,300),{x:11,z:11},.55,'blocked');
  trip(s,unit(4,4,.55,300,1,true),{x:11,z:11},.55);
}

// Both half-metre columns through this gap fail the clearance test. A body
// with a 2.5 m diameter just fits along the true centre line at x=12.25.
{
  const walls=[{x:5.5,z:15,w:11,d:6},{x:21.75,z:15,w:16.5,d:6}];
  const s=scene(grid(30,30),walls),end={x:24,z:25};
  trip(s,unit(4,5,1.13),end);
  trip(s,unit(4,5,1.25),end);
  trip(s,unit(4,5,1.26),end,0,'blocked');
  trip(s,unit(4,5,1.13,2000),end);
  const rotated=scene(grid(30,30),walls.map(b=>({x:b.z,z:b.x,w:b.d,d:b.w})));
  trip(rotated,unit(5,4,1.25),{x:25,z:24});
}

// A short interaction can have just one valid contact on a building face.
// None of the samples lie at the midpoints of these particular walls.
{
  const block={x:20.25,z:15.25,w:5,d:5},s=scene(grid(),[block]);
  trip(s,unit(2,4,.55),block,3.05);
  trip(s,unit(2,4,.55),block,3.04999,'blocked');
}

// A unit nudged to the inside of this bend has to move along the wall
// before it can see a graph vertex. Test entering as well as exiting.
{
  const map=grid(30,25);
  bar(map,9,7,2,1);bar(map,9,8,1,1);bar(map,10,12,1,1);
  const s=scene(map),p={x:10.397,z:10.427};
  trip(s,unit(p.x,p.z,1.48),{x:4,z:16});
  trip(s,unit(4,16,1.48),p);
}

// The diagonal gap between a deposit and a cliff is 2.87 m wide.
// Exercise the rasterization in every mirrored and rotated layout.
for(const transpose of [false,true]) for(const flip of [false,true]) for(const mirror of [false,true]) {
  const map=grid(30,20);
  bar(map,mirror?18:0,flip?11:0,12,9);
  bar(map,mirror?0:14,flip?0:13,16,7);
  const point=(x,z)=>{
    if(mirror) x=30-x;
    if(flip) z=20-z;
    return transpose ? {x:z,z:x} : {x,z};
  };
  const level=transpose ? {w:20,h:30,tiles:map.tiles.map((_,i)=>map.tiles[i%20*30+Math.floor(i/20)])} : map;
  const s=scene(level,[],[{...point(11.4,9.3),r:1.65}]),start=point(17,5),end=point(6,14);
  trip(s,unit(start.x,start.z,1.4),end);
  trip(s,unit(start.x,start.z,1.48),end,0,'blocked');
}

// A changing target should never trigger an early arrival at an old goal.
{
  const map=grid(46,36);bar(map,18,8,3,28);
  const {nav}=scene(map),u=unit(5,24),range=2.6;
  let caught=false;
  for(let i=0;i<450 && !caught;i++) {
    const target={x:34+Math.sin(i*.04),z:18+3*Math.cos(i*.035)};
    caught=nav.move(u,target.x,target.z,range,DT);
    assert.notEqual(caught,'blocked');
    nav.resolve([u],DT);
    assert(legal({map},u.x,u.z,u.r));
    if(caught) assert(distance(u,target)<=range+EPS);
  }
  assert.equal(caught,true);
}

// Separation has to displace across the contact normal when both vehicles
// are pinned against the sides of a deck and cannot yield in that direction.
{
  const map=grid(40,20);
  map.tiles.fill(3);bar(map,0,8,40,3,6);
  const {nav}=scene(map),a=unit(20,9.46,1.4,4,1),b=unit(20,9.54,1.4,4,2);
  nav.resolve([a,b],DT);
  assert(distance(a,b)>=2.799);
  for(const u of [a,b]) assert(legal({map},u.x,u.z,u.r));
}

// Opposing groups, same-position production, and one-lane bridge deadlocks.
function convoy(count,width,r,spacing,deck=0,opposing=true) {
  const map=grid(80,50);
  if(deck) {bar(map,29,0,22,50,3);bar(map,29,Math.floor(25-deck/2),22,deck,6);}
  const s=scene(map),units=[],targets=[],done=new Set();
  for(let side=0;side<(opposing?2:1);side++) for(let i=0;i<count;i++) {
    const x=15-Math.floor(i/width)*spacing, z=25+spacing*(i%width-(width-1)*.5);
    const u=unit(side?80-x:x,z,r,4.8,units.length+1);
    targets.push({x:80-u.x,z});
    units.push(u);
  }
  for(let t=0;t<1100 && done.size<units.length;t++) {
    for(let i=0;i<units.length;i++) if(!done.has(i)) {
      const u=units[i],g=targets[i];
      const result=s.nav.move(u,g.x,g.z,.32+.35*r,DT);
      assert.notEqual(result,'blocked',`convoy stalled in ${deck} m lane`);
      if(result===true) done.add(i);
    }
    s.nav.resolve(units,DT);
    for(const u of units) assert(legal(s,u.x,u.z,u.r));
    for(let i=0;i<units.length;i++) for(let j=0;j<i;j++) {
      const a=units[i],b=units[j];
      assert((a.x-b.x)**2+(a.z-b.z)**2>=(a.r+b.r-.19)**2,'convoy stacked up');
    }
  }
  assert.equal(done.size,units.length,'convoy did not finish');
  for(let i=0;i<25;i++) s.nav.resolve(units,DT);
  for(const a of units) for(const b of units) if(a.id<b.id) {
    assert(distance(a,b)>a.r+b.r-.012,'persistent unit overlap');
  }
  return units.map(u=>[u.x,u.z]);
}
{
  const nav=new Navigation(grid()), a=unit(5,4), b=unit(5,4,.55,4,2), plane=unit(5,4,1.8,8,3,true);
  nav.resolve([a,b,plane],DT);
  assert(distance(a,b)>1.099);
  close(plane.x,5);close(plane.z,4);
  convoy(32,8,.55,1.4);
  convoy(24,6,.55,1.4,5,false);
  convoy(16,4,.55,1.4,6);
  convoy(32,8,.55,1.4,6);
  convoy(1,1,1.4,3.1,3);
  convoy(6,3,1.4,3.1,6);
  assert.deepEqual(convoy(2,2,1.4,3.1,6),convoy(2,2,1.4,3.1,6));
}

// Six trucks shuttle through the same tight loading yard for 90 seconds.
// Idle infantry share the entrance and each truck occupies the collection
// point for 2.75 seconds. Check progress for every member of the queue.
{
  const depot={x:33.5,z:18.5,w:7,d:7},ore={x:14.5,z:27,r:1.65};
  const s=scene(grid(50,40),[
    {x:21,z:18,w:6,d:6},{x:22.5,z:28.5,w:7,d:7},depot,{x:9.5,z:22.5,w:5,d:5}
  ],[ore]);
  const trucks=Array.from({length:6},(_,i)=>({
    ...unit(33.5+i*3,24.5,i%2?1.48:1.4,5,i+1),goal:ore,loading:0,rounds:0
  }));
  const all=[...trucks,unit(16.59,22.95,.55,5,10),unit(17.07,25.02,.55,5,11)];
  for(let step=0;step<1800;step++) {
    for(const u of trucks) {
      if(u.loading>0) {u.loading--;continue;}
      const range=u.r+(u.goal===ore ? ore.r+.66 : depot.w*.65+.46);
      const result=s.nav.move(u,u.goal.x,u.goal.z,range,DT);
      assert.notEqual(result,'blocked','truck stalled at loading yard');
      if(result===true) {
        if(u.goal===depot) {u.rounds++;u.goal=ore;}
        else {u.loading=55;u.goal=depot;}
        s.nav.clear(u);
      }
    }
    s.nav.resolve(all,DT);
    for(const u of all) assert(legal(s,u.x,u.z,u.r));
  }
  for(const u of trucks) assert(u.rounds>=4,'one truck starved while others made deliveries');
}

// These legal refinery placements displace the starting harvester behind
// two scouts. Contact with them used to send it back to a cached turn.
for(const x of [28.5,29.5]) {
  const map=createMap(1);
  const all=map.spawns.map((p,i)=>({...rules[p.kind],...p,id:i+1}));
  const buildings=all.filter(p=>p.building && p.kind!=='gate');
  buildings.push({...rules.refinery,x,z:51.5});
  const obstacles=[...map.veins,...map.sites.filter(s=>s.kind==='wreck').map(s=>({...s,r:1.6}))];
  const s=scene(map,buildings,obstacles),units=all.filter(p=>!p.building);
  const u=units.find(p=>p.kind==='harvester'),vein=map.veins[0];
  let done=false;
  s.nav.resolve(units,DT);
  for(let i=0;i<240 && !done;i++) {
    done=s.nav.move(u,vein.x,vein.z,u.r+vein.r+.66,DT);
    s.nav.resolve(units,DT);
    assert(legal(s,u.x,u.z,u.r));
  }
  assert.equal(done,true,'harvester oscillated behind the starting squad');
}

for(let id=1;id<=4;id++) {
  const map=createMap(id);
  const spawns=map.spawns.map(item=>({...rules[item.kind],...item}));
  const buildings=spawns.filter(u=>u.building && u.kind!=='gate');
  const obstacles=[...map.veins,...map.sites.filter(s=>s.kind==='wreck').map(s=>({...s,r:1.6}))];
  const s=scene(map,buildings,obstacles), home=spawns.find(u=>u.kind==='harvester');
  for(let k=0;k<2000;k++) {
    const x=random()*map.w, z=random()*map.h, r=.48+random()*1.22;
    assert.equal(s.nav.free(x,z,r),legal(s,x,z,r));
    if(k%37===0) {
      const q=s.nav.nearest(x,z,r);
      assert(q && legal(s,q.x,q.z,r));
    }
    freeChecks++;
  }
  for(const r of [.55,.58,1.13,1.32,1.4,1.65]) {
    const p=s.nav.nearest(home.x,home.z,r);
    const targets=[
      ...map.sites.filter(site=>site.kind!=='wreck'), ...map.approaches,
      ...map.veins.map(v=>({...v,range:v.r+r+.65})),
      ...buildings.map(b=>({...b,range:.63*b.w+r+.5}))
    ];
    for(const goal of targets) trip(s,unit(p.x,p.z,r),goal,goal.range??(.32+r*.35));
  }
}
console.log(`Navigation passed: ${routes} routes, ${ticks} movement ticks, ${freeChecks} independent clearance checks, 8 convoy runs.`);
