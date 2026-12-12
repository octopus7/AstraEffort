// Run from the project folder with Node. No browser, network or external packages.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const {readScene,separateClothes} = require("../scene.js");
const {suits,seasons,poses} = require("../catalog.js");
const rig = require("../pose.js");
const {newGame,act,saveData,restore,allModels,modelPath,requiredModels,cardsFor,loadingEstimate} = require("../game.js");
const vm = require("node:vm");
const measured = {};

assert.equal(suits.length,12);
assert.equal(seasons.length,4);
assert.equal(new Set(allModels).size,18);
for (const id of allModels) {
  const file=fs.readFileSync(path.join(__dirname,"..",modelPath(id)));
  assert.ok(file.length<=25*1024**2);
  measured[id]=file.length;
  const {doc:d,bytes}=readScene(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength));
  let triangles=0;
  for (const img of d.images || []) {
    assert.ok(!img.uri);
    const data=bytes(img.bufferView);
    assert.equal(img.mimeType,data[0]===255?"image/jpeg":"image/png");
  }
  assert.equal(d.nodes.length,d.meshes.length);
  if (modelPath(id).startsWith("outfits/")) {
    const sleeve=d.meshes.find(m=>m.name===id+" | Sleeves");
    assert.equal(rig.joint(sleeve.name),3);
  }
  for (const node of d.nodes) {
    assert.deepEqual(Object.keys(node).sort(),["mesh","name"]);
    if (modelPath(id).startsWith("outfits/")) assert.ok(node.name.startsWith(id+" | "));
    for (const part of d.meshes[node.mesh].primitives) {
      const attrs=part.attributes, count=d.accessors[attrs.POSITION].count;
      for (const [name,index] of Object.entries(attrs)) {
        const a=d.accessors[index], b=bytes(a.bufferView);
        assert.equal(a.count,count);
        assert.equal(a.byteOffset||0,0);
        if (name==="COLOR_0") {
          assert.equal(a.type,"VEC4");
          assert.equal(a.componentType,5121);
          assert.equal(b.length,4*count);
          assert.ok(a.normalized);
        } else {
          assert.equal(a.componentType,5126);
          const vals=new Float32Array(b.buffer,b.byteOffset,b.length/4);
          assert.ok(vals.every(Number.isFinite));
          assert.equal(vals.length,count*(name==="TEXCOORD_0"?2:3));
        }
      }
      if (/^14 |\| (Kidskin gloves|Riding gloves)$/.test(node.name)) {
        assert.equal(rig.joint(node.name),3);
        const delta=d.accessors[part.targets[0].POSITION],data=bytes(delta.bufferView);
        assert.equal(delta.count,count);
        assert.equal(delta.type,"VEC3");
        assert.equal(delta.componentType,5126);
        const values=new Float32Array(data.buffer,data.byteOffset,data.byteLength/4);
        assert.equal(values.length,3*count);
        assert.ok(values.every(Number.isFinite) && values.some(x=>Math.abs(x)>.01));
      }
      const ix=d.accessors[part.indices],b=bytes(ix.bufferView);
      const ib=ix.componentType===5123 ? Uint16Array : Uint32Array;
      assert.ok([5123,5125].includes(ix.componentType));
      assert.equal(ix.count%3,0);
      triangles+=ix.count/3;
      assert.ok(new ib(b.buffer,b.byteOffset,ix.count).every(index=>index<count));
      const texture=d.materials[part.material].pbrMetallicRoughness.baseColorTexture;
      if (texture) {
        assert.ok(attrs.TEXCOORD_0!==undefined);
        assert.ok(d.images[d.textures[texture.index].source]);
      }
    }
  }
  if(id==="Princess"){
    const {base,winterBase,aqua}=separateClothes(d.meshes);
    assert.equal(base.length,16);
    assert.equal(winterBase.length,14);
    assert.equal(aqua.length,3);
  }
  const costume=suits.find(s=>s.key===id);
  if (costume?.winter) {
    assert.equal(costume.ribbon.length,3);
    assert.ok(d.nodes.some(n=>n.name===id+" | Footwear"));
    assert.ok(d.nodes.some(n=>!n.name.includes("| Accessory") && !n.name.includes("| Footwear")));
  }
  console.log(id,d.nodes.length,"meshes,",triangles,"triangles");
}

assert.equal(rig.poses.length,poses.length);
assert.equal(rig.joint("01 • Face"),2);
assert.equal(rig.joint("Cranberry | Accessory beret"),2);
assert.equal(rig.joint("Cranberry | Princess coat"),1);
assert.equal(rig.joint("Frost | Ermine capeline"),4);
for (const a of rig.poses) for (const b of rig.poses) {
  for (const t of [0,.25,.5,.75,1]) {
    const {joints,spread}=rig.interpolate(a,b,t);
    assert.equal(joints.length,32);
    assert.ok(spread.every(v=>v>=0 && v<=1));
    for(let i=0;i<32;i+=4) assert.ok(Math.abs(Math.hypot(...joints.slice(i,i+4))-1)<1e-5);
  }
}
let state=newGame();
const press=(...ids)=>ids.forEach(id=>act(state,id,suits));
for (const [i] of poses.entries()) {
  const before=state.pose;
  press("poses","pose"+i);
  assert.equal(state.previewPose,i);
  assert.equal(restore(saveData(state)).pose,before);
  press("close");
  assert.equal(state.previewPose,before);
  press("poses","pose"+i,"applyPose");
  state=restore(saveData(state));
  assert.equal(state.pose,i);
  assert.equal(state.previewPose,i);
  assert.equal(state.screen,"main");
  for (const [equipped] of suits.entries()) {
    const look={...state,equipped};
    act(look,"poses");
    assert.deepEqual(requiredModels(look),requiredModels({...look,screen:"main"}));
  }
}
press("poses","pose72","close","wardrobe","suit1","equip","seasons","season2","camera","close");
assert.equal(state.pose,poses.length-1);
for(const pose of [undefined,null,"1",-1,7,1.5]) {
  const old=restore(JSON.stringify({...JSON.parse(saveData(state)),pose}));
  assert.equal(old.pose,0);
  assert.equal(old.equipped,1);
  assert.equal(old.season,2);
}
console.log("6 poses, transitions, hand morphs, clothing, preview, cancel and legacy saves passed.");
state=newGame();
for(const choice of [1,2,3,0]){
  const original=state.equipped;
  press("wardrobe","suit"+choice,"spinL");
  assert.equal(state.preview,choice);
  assert.equal(state.equipped,original);
  press("close");
  assert.equal(state.preview,original);
  press("wardrobe","suit"+choice,"equip");
  state=restore(saveData(state));
  assert.equal(state.equipped,choice);
  assert.equal(state.angle,0);
  const hearts=state.hearts;
  press("talk","close","talk","close");
  assert.equal(state.hearts,hearts+1);
  press("tomorrow","advance");
  assert.equal(state.history.at(-1).suit,choice);
  assert.equal(state.talked,false);
}
press("talk","close","tomorrow","advance","journal","next");
assert.equal(state.hearts,5);
assert.equal(state.page,1);
press("previous","close","settings","part1","full","close");
assert.equal(state.page,0);
assert.equal(state.full,true);
assert.deepEqual(state.visible,[true,false,true,true]);
assert.deepEqual(restore("{}"),newGame());
console.log("Wardrobe, persistence, journal, conversation and settings checks passed.");

const legacy=JSON.parse(saveData(state));
delete legacy.season;
legacy.history.forEach(e=>delete e.season);
state=restore(JSON.stringify(legacy));
assert.equal(state.season,1);
assert.ok(state.history.every(e=>e.season===1));
assert.deepEqual(requiredModels(newGame()),["Princess","Architecture","Furniture","Garden"]);
assert.deepEqual(restore("{"),newGame());
assert.deepEqual(restore(JSON.stringify({...legacy,equipped:12})),newGame());
const originalDay=state.day;
for (const i of [3,0,1,2,3]) {
  const current=state.equipped;
  press("seasons","season"+i);
  state=restore(saveData(state));
  assert.equal(state.season,i);
  assert.equal(state.day,originalDay);
  assert.equal(state.equipped,current);
  assert.ok(requiredModels(state).includes(seasons[i].key));
  assert.ok(!requiredModels(state).includes("Garden") || i===1);
}
for (let i=4;i<suits.length;i++) {
  const current=state.equipped,rack=Math.floor(i/4);
  press("wardrobe","rack"+rack);
  assert.ok(cardsFor(state).includes(i));
  assert.ok(requiredModels(state).length<=9);
  press("suit"+i,"spinR","close");
  assert.equal(state.preview,current);
  press("wardrobe","rack"+rack,"suit"+i,"equip");
  state=restore(saveData(state));
  assert.equal(state.equipped,i);
  assert.equal(requiredModels(state).length,5);
  assert.ok(requiredModels(state).includes(suits[i].key));
  press("tomorrow","advance");
  assert.equal(state.history.at(-1).suit,i);
  assert.equal(state.history.at(-1).season,3);
}
press("journal");
assert.deepEqual(cardsFor(state),[11,10,9,8]);
press("next");
assert.deepEqual(cardsFor(state),[7,6,5,4]);
press("close","wardrobe","rack0","suit0","equip");
assert.equal(state.equipped,0);
assert.equal(requiredModels(state).length,4);
console.log("Season selection, legacy saves, 8 winter looks and lazy model lists passed.");

// Run only the actual entry page scripts. No network, renderer or storage writes
// are available here. A restored page must also refresh after Back navigation.
assert.deepEqual(require("../sizes.js"),measured,"Run node tools/site.cjs to refresh model sizes");
const read=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8");
const landing=read("index.html");
assert.match(landing,/<form action="play\.html">/);
assert.doesNotMatch(landing,/\.glb|<canvas|<iframe|<img|prefetch|preload/i);
const fields=Object.fromEntries([...landing.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,{}]));
const handlers={};
let stored=null;
const context=vm.createContext({
  window:{addEventListener:(event,fn)=>{handlers[event]=fn;}},
  localStorage:{getItem:()=>stored},
  document:{getElementById:id=>fields[id]}, location:{protocol:"https:"}
});
const scripts=[];
for (const [,file,js] of landing.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)) {
  if (file) scripts.push(file);
  vm.runInContext(file?read(file):js,context);
}
assert.deepEqual(scripts,["catalog.js","sizes.js","game.js"]);
const sum=ids=>ids.reduce((n,id)=>n+measured[id],0);
const mb=bytes=>(bytes/1e6).toFixed(1);
for (const [season,{name}] of seasons.entries()) {
  for (const [equipped,look] of suits.entries()) {
    const s={...newGame(),season,equipped,preview:equipped};
    const ids=requiredModels(s),estimate=loadingEstimate(s);
    assert.equal(estimate.initial,sum(ids));
    assert.equal(estimate.base+estimate.garden+estimate.equipped,estimate.initial);
    stored=saveData(s);
    handlers.pageshow();
    assert.equal(fields.start.disabled,false);
    assert.equal(fields.total.textContent,mb(sum(ids)));
    assert.equal(fields.look.textContent,name+" 정원 · "+look.name);
    act(s,"wardrobe");
    for (let tab=0;tab<3;tab++) {
      act(s,"rack"+tab);
      const more=requiredModels(s).filter(id=>!ids.includes(id));
      assert.equal(fields["rack"+tab].textContent,"+ "+mb(sum(more))+" MB");
    }
  }
}
stored="bad save";
handlers.storage();
assert.equal(fields.total.textContent,mb(sum(requiredModels(newGame()))));
console.log("Lightweight entry, restored sessions and first-use bytes for 48 looks and 144 tabs passed.");
