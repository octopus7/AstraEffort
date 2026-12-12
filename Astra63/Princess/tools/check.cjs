// Run from the project folder with Node. No browser, network or external packages.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const {readScene,separateClothes} = require("../scene.js");
const {suits,seasons,poses,posePageSize} = require("../catalog.js");
const smileKeys=[["wave","delight","welcome"],["cheer","bloom","pout"],["surprise","dream","hooray"]];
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
          assert.equal(vals.length,count*(name.startsWith("TEXCOORD_")?2:3));
        }
      }
      const joint=rig.joint(node.name);
      if (/^14 |\| (Kidskin gloves|Riding gloves)$/.test(node.name)) {
        assert.equal(joint,3);
        assert.deepEqual(d.meshes[node.mesh].extras.targetNames,["Open palm","fist"]);
        assert.equal(part.targets.length,2);
      }
      if (id==="Princess" && [5,6,7].includes(joint)) {
        const keys=joint===7?["hide","purse"]:["blink","joy"];
        assert.deepEqual(d.meshes[node.mesh].extras.targetNames,keys);
        assert.equal(part.targets.length,keys.length);
        if (joint===5) assert.ok(attrs.TEXCOORD_1!==undefined);
      }
      for (const target of part.targets||[]) {
        const delta=d.accessors[target.POSITION],data=bytes(delta.bufferView);
        assert.equal(delta.count,count);
        assert.equal(delta.type,"VEC3");
        assert.equal(delta.componentType,5126);
        const values=new Float32Array(data.buffer,data.byteOffset,data.byteLength/4);
        assert.equal(values.length,3*count);
        assert.ok(values.every(Number.isFinite) && values.some(x=>Math.abs(x)>.001));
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
    assert.equal(base.length,19);
    assert.equal(winterBase.length,17);
    assert.equal(aqua.length,3);
    const mouth=d.meshes.find(m=>rig.joint(m.name)===7);
    assert.ok(mouth.primitives.every(p=>d.materials[p.material].name==="Ink"));
    const decals=d.meshes.filter(m=>rig.joint(m.name)===9);
    assert.equal(decals.length,3);
    const used=new Set();
    for (const [group,mesh] of decals.entries()) {
      const [smile]=mesh.primitives;
      assert.deepEqual(mesh.extras.targetNames,smileKeys[group]);
      assert.equal(smile.targets.length,3);
      const mat=d.materials[smile.material];
      assert.equal(mat.alphaMode,"BLEND");
      const map=mat.pbrMetallicRoughness.baseColorTexture;
      const image=d.images[d.textures[map.index].source];
      assert.equal(image.mimeType,"image/png");
      const png=bytes(image.bufferView), header=new DataView(png.buffer,png.byteOffset);
      const file=group===0?"EliseSmiles.png":"EliseReactions.png";
      assert.ok(fs.readFileSync(path.join(__dirname,file)).equals(png));
      assert.deepEqual([header.getUint32(16),header.getUint32(20),png[25]],[1024,1536,6]);
      const uv=bytes(d.accessors[smile.attributes.TEXCOORD_0].bufferView);
      const coords=new Float32Array(uv.buffer,uv.byteOffset,uv.length/4);
      assert.ok(coords.every(v=>v>0 && v<1));
      for(const [slot,target] of smile.targets.entries()){
        const b=bytes(d.accessors[target.POSITION].bufferView);
        const delta=new Float32Array(b.buffer,b.byteOffset,b.length/4);
        for(let i=0;i<coords.length/2;i++) {
          const row=Math.floor(3*coords[2*i+1]);
          const tile=group===0?row:2*row+Math.floor(2*coords[2*i]);
          assert.equal(delta[i*3+2]>.001,tile===slot+Math.max(0,group-1)*3);
        }
        assert.equal(rig.poses.filter(p=>p.decal===mesh.name && p.mouth[slot]===1).length,1);
      }
      assert.equal(smile.attributes.TEXCOORD_1,undefined);
      used.add(map.index);
    }
    assert.equal(used.size,2);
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
assert.equal(poses.length,12);
assert.equal(posePageSize,6);
assert.deepEqual(rig.poses.slice(0,6).map(p=>p.mouth.slice(0,3)),[
  [0,0,0],[1,0,0],[0,1,0],[0,0,0],[0,0,1],[0,0,0]
]);
assert.deepEqual(["01 • Face","02 • Eyes","03 • Lashes","04 • Expression","04 • Smile decals"].map(rig.joint),[8,5,6,7,9]);
assert.deepEqual([-100,0,90,105,rig.blinkDuration,500].map(rig.blinkAt),[0,0,1,1,0,0]);
assert.deepEqual(rig.eyelids(rig.poses[1],1),[1,0,0,1]);
assert.equal(new Set(rig.poses.map(p=>JSON.stringify([p.lids,p.mouth,p.gaze]))).size,poses.length);
assert.equal(rig.joint("Cranberry | Accessory beret"),2);
assert.equal(rig.joint("Cranberry | Princess coat"),1);
assert.equal(rig.joint("Frost | Ermine capeline"),4);
for (const a of rig.poses) for (const b of rig.poses) {
  for (const t of [0,.25,.5,.75,1]) {
    const pose=rig.interpolate(a,b,t);
    const {joints,spread,mouth,gaze}=pose;
    assert.ok([...mouth,...gaze,...pose.brows].every(Number.isFinite));
    assert.equal(pose.decal,(t<.5?a:b).decal);
    assert.ok(pose.fist>=0 && pose.spread.every(v=>v+pose.fist<=1.000001));
    assert.ok(pose.blush>=0 && pose.blush<=1);
    assert.deepEqual(mouth.slice(0,3),(t<.5?a:b).mouth.slice(0,3));
    assert.ok(mouth.every(v=>v>=0 && v<=1) && mouth.filter(v=>v>0).length<=1);
    for (const ms of [0,45,90,170,250]) {
      const lids=rig.eyelids(pose,rig.blinkAt(ms));
      assert.ok(lids.every(v=>v>=-1e-6 && v<1.000001));
      for (const side of [0,1]) {
        const closed=lids[side]+lids[side+2];
        assert.ok(closed<=1.000001);
        if(ms===90)assert.ok(Math.abs(closed-1)<1e-6);
      }
    }
    assert.equal(joints.length,32);
    assert.ok(spread.every(v=>v>=0 && v<=1));
    for(let i=0;i<32;i+=4) assert.ok(Math.abs(Math.hypot(...joints.slice(i,i+4))-1)<1e-5);
  }
}
let state=newGame();
const press=(...ids)=>ids.forEach(id=>act(state,id,suits));
press("poses","posePage1");
assert.equal(state.previewPose,6);
press("pose10","posePage9");
assert.equal(state.previewPose,10);
press("close");
assert.equal(state.previewPose,0);
for (const [i] of poses.entries()) {
  const before=state.pose;
  press("poses","posePage"+Math.floor(i/posePageSize),"pose"+i);
  assert.equal(state.previewPose,i);
  assert.equal(restore(saveData(state)).pose,before);
  press("close");
  assert.equal(state.previewPose,before);
  press("poses","posePage"+Math.floor(i/posePageSize),"pose"+i,"applyPose");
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
for(const pose of [undefined,null,"1",-1,poses.length,1.5]) {
  const old=restore(JSON.stringify({...JSON.parse(saveData(state)),pose}));
  assert.equal(old.pose,0);
  assert.equal(old.equipped,1);
  assert.equal(old.season,2);
}
console.log(poses.length,"poses, expressions, blinks, hand shapes, clothing, preview, cancel and legacy saves passed.");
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

const languages=require("../language.js"),texts=require("../ui.js");
assert.equal(languages.detect(["ko-KR","en-US"]),"ko");
assert.equal(languages.detect(["EN-gb","ko"]),"en");
assert.equal(languages.detect(["fr-FR","ko_KR"]),"ko");
assert.equal(languages.detect(["de","zh-Hans"]),"en");
assert.doesNotMatch(JSON.stringify(texts.en),/[가-힣]/);
const english=languages.catalog("en");
assert.equal(english.poses.length,poses.length);
assert.equal(new Set(english.poses).size,poses.length);
assert.doesNotMatch(JSON.stringify(english),/[가-힣]/);
assert.deepEqual(english.suits.map(s=>s.key),suits.map(s=>s.key));
assert.deepEqual(english.seasons.map(s=>s.key),seasons.map(s=>s.key));
for (const [i,look] of english.suits.entries()) {
  const player=restore(saveData({...newGame(),equipped:i}),"en");
  act(player,"talk");
  assert.ok(player.line.startsWith(look.line));
  assert.doesNotMatch(player.line,/[가-힣]/);
  for(const id of ["close","poses","pose1","applyPose","seasons","season2","tomorrow","advance"]){
    act(player,id);
    assert.doesNotMatch(player.toast,/[가-힣]/);
  }
  const resumed=restore(saveData(player),"ko");
  assert.equal(resumed.lang,"ko");
  assert.equal(resumed.history.at(-1).suit,i);
  assert.equal(resumed.pose,1);
  assert.equal(resumed.season,2);
  assert.equal(saveData(player),saveData(resumed));
}

// Exercise the real landing scripts without a browser or any network access.
assert.deepEqual(require("../sizes.js"),measured,"Run node tools/site.cjs to refresh model sizes");
const read=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8");
const landing=read("index.html");
assert.match(landing,/<form id="launch" action="play\.html">/);
assert.doesNotMatch(landing,/\.glb|<canvas|<iframe|<img|prefetch|preload/i);
const fields=Object.fromEntries([...landing.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,{}]));
const labels=Array.from(landing.matchAll(/<\w+([^>]*)data-en="([^"]+)">([^<]*)</g),([,attrs,en,ko])=>{
  const id=attrs.match(/id="([^"]+)"/)?.[1];
  return Object.assign(fields[id]||{},{textContent:ko,dataset:{en}});
});
const handlers={},location={protocol:"https:",search:""},navigator={languages:["ko-KR"]};
let stored=null,preferred=null,focused="";
for(const code of ["ko","en"]) {
  assert.ok(landing.includes('id="lang-'+code+'" form="launch" name="lang" value="'+code+'"'));
  Object.assign(fields["lang-"+code],{value:code,focus(){focused=code;}});
}
const document={documentElement:{},getElementById:id=>fields[id],querySelectorAll:()=>labels,
  querySelector:()=>({setAttribute(){}})};
const localStorage={
  getItem:key=>key==="princess.salon.v1"?stored:preferred,
  setItem(key,value){assert.equal(key,"princess.salon.language.v1");preferred=value;}
};
const context=vm.createContext({
  window:{addEventListener:(event,fn)=>{handlers[event]=fn;}},
  document,location,navigator,localStorage,URLSearchParams
});
const scripts=[];
for (const [,file,js] of landing.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)) {
  if (file) scripts.push(file);
  vm.runInContext(file?read(file):js,context);
}
assert.deepEqual(scripts,["catalog.js","language.js","sizes.js","game.js"]);
handlers.pageshow();
assert.equal(focused,"ko");
assert.equal(preferred,null);
navigator.languages=["fr","en-US"];
handlers.pageshow();
assert.equal(focused,"en");
assert.equal(fields["lang-en"].checked,true);
assert.equal(fields.start.textContent,"Start game");
assert.equal(document.documentElement.lang,"en");
assert.ok(labels.every(label=>label.textContent===label.dataset.en));
fields["lang-ko"].onchange();
assert.equal(preferred,"ko");
assert.equal(fields.start.textContent,"게임 시작");
handlers.pageshow();
assert.equal(focused,"ko");
location.search="?lang=en";
handlers.pageshow();
assert.equal(focused,"en");
location.search="";
const sum=ids=>ids.reduce((n,id)=>n+measured[id],0);
const mb=bytes=>(bytes/1e6).toFixed(1);
for(const lang of ["ko","en"]) {
  fields["lang-"+lang].onchange();
  const catalog=languages.catalog(lang);
  for (const [season,{name}] of catalog.seasons.entries()) {
    for (const [equipped,look] of catalog.suits.entries()) {
      const s={...newGame(lang),season,equipped,preview:equipped};
      const ids=requiredModels(s),estimate=loadingEstimate(s);
      assert.equal(estimate.initial,sum(ids));
      assert.equal(estimate.base+estimate.garden+estimate.equipped,estimate.initial);
      stored=saveData(s);
      handlers.pageshow();
      assert.equal(fields.start.disabled,false);
      assert.equal(fields.total.textContent,mb(sum(ids)));
      assert.equal(fields.look.textContent,name+(lang==="en"?" Garden":" 정원")+" · "+look.name);
      act(s,"wardrobe");
      for (let tab=0;tab<3;tab++) {
        act(s,"rack"+tab);
        const more=requiredModels(s).filter(id=>!ids.includes(id));
        assert.equal(fields["rack"+tab].textContent,"+ "+mb(sum(more))+" MB");
      }
    }
  }
}
stored="bad save";
handlers.storage();
assert.equal(fields.total.textContent,mb(sum(requiredModels(newGame()))));
localStorage.getItem=localStorage.setItem=()=>{throw Error("Storage unavailable");};
location.protocol="file:";
handlers.pageshow();
assert.equal(focused,"en");
assert.match(fields.warning.textContent,/folder/);
fields["lang-ko"].onchange();
assert.equal(document.documentElement.lang,"ko");
assert.match(fields.warning.textContent,/폴더/);
console.log("Language focus, storage fallback and loading estimates for 96 localized looks and 288 tabs passed.");
