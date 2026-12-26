import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {unzipSync} from 'three/addons/libs/fflate.module.js';
const get=path=>JSON.parse(fs.readFileSync(path));
import {catalog as all,relativeDir,findAsset} from '../paths.mjs';
import {names} from '../lang/catalog.js';
import categories from '../lang/categories.js';
import {detect} from '../lang/text.js';
import {assessment,reviews,scoreOrder,featuredOrder} from '../order.js';
const release=get('Archive/PropFoundry-1152.json');
const archive='Archive/PropFoundry-1152-Cloudflare.zip';
const archiveOnly={skip:fs.existsSync(archive)?false:'Local release ZIP is not included in Git'};

test('Astra 6.3 reviews cover each prop once and rank consistently inside filters',()=>{
 const limits=[35,25,20,20];
 assert.deepEqual(Object.keys(reviews).sort(),all.map(p=>p.code).sort());
 for(const {code} of all){
  const parts=reviews[code];
  assert.equal(parts.length,limits.length);
  assert(parts.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=limits[i]),code);
  assert.equal(assessment(code),parts.reduce((n,v)=>n+v,0));
 }
 const ranked=scoreOrder(all);
 assert(ranked.every(({code},i)=>!i||assessment(ranked[i-1].code)>=assessment(code)));
 const modern=p=>p.source==='Modern';
 assert.equal(all.filter(modern).length,64);
 assert.deepEqual(scoreOrder(all.filter(modern)),ranked.filter(modern));
 const missing={code:'future'};
 assert.equal(scoreOrder([missing,...all]).at(-1),missing);
 const same=all.filter(p=>assessment(p.code)===assessment('F001'));
 assert.deepEqual(scoreOrder(same),featuredOrder(same));
});

test('English and Japanese translations cover all prop names and categories',()=>{
 assert.equal(detect(['fr','ja-JP','ko-KR']),'ja');
 assert.equal(detect(['ko-KR','en']),'ko');
 assert.equal(detect(['es-MX']),'en');
 assert.deepEqual(Object.keys(names).sort(),all.map(p=>p.code).sort());
 for(const p of all){
  for(const pair of [names[p.code],categories[p.category],categories[p.detail]]){
   assert.equal(pair?.length,2,p.code);
   assert(pair.every(v=>v.trim()&&!/[가-힣<>"]/.test(v)),p.code);
  }
 }
});

test('unique identities and stable locations across both original projects',()=>{
 for(const key of ['id','code'])assert.equal(new Set(all.map(x=>x[key])).size,all.length);
 assert.equal(release.length,1152);
 for(const p of release){
  const found=findAsset(p.code);
  assert.equal(found.id,p.id);assert.equal(found.folder,p.folder);
  assert.equal(relativeDir(p.id),'CodeOnly/'+p.folder+'/'+p.id);
 }
 assert.equal(findAsset('F001').name,'여명의 대검');
 assert.equal(findAsset('I001').name,'탱크식 증기기관차');
 assert.equal(findAsset('F513').theme,'Shared');
 assert.equal(findAsset('F514').theme,'Fantasy');
});
test('released models have distinct code and valid render evidence',()=>{
 const scripts=new Set();
 for(const {id,code} of release){
  const dir=relativeDir(id)+'/';
  const js=fs.readFileSync(dir+'model.js','utf8');
  if(code.startsWith('F')&&parseInt(id)>512)assert(js.includes('windWeight'),id);
  assert.match(js,/createProp/,id);
  assert.doesNotMatch(js,/\b(fetch|XMLHttpRequest|GLTFLoader|TextureLoader)\b|data:image\//,id);
  scripts.add(createHash('sha256').update(js).digest('hex'));
  const r=get(dir+'render.json');assert.equal(r.id,id);
  assert(r.triangles>0&&r.meshes>0&&r.dimensions.every(v=>v>0&&Number.isFinite(v)),id);
  for(const x of ['preview.png','back.png'])if(fs.existsSync(dir+x))assert(fs.statSync(dir+x).size>5000,id);
 }
 assert.equal(scripts.size,release.length);
});
test('public release stays within Pages direct upload limits without private data or PNGs',archiveOnly,()=>{
 const files=unzipSync(fs.readFileSync(archive));
 assert(Object.keys(files).length<=1000);
 assert(Object.values(files).every(f=>f.length<=25*1024*1024));
 const html=Buffer.from(files['index.html']).toString();
 assert.doesNotMatch(html,/GLB|평가|별점|\/api\//);
 assert(!Object.keys(files).some(k=>/\.(png|jpe?g|webp|glb|mjs)$/.test(k)));
});
test('archived model chunks start with 16 featured props and continue in groups of 24',archiveOnly,()=>{
 const files=unzipSync(fs.readFileSync(archive));
 const starts=Object.keys(files).filter(k=>k.startsWith('assets/models-')).map(k=>Number(k.split('-')[1])).sort((a,b)=>a-b);
 const expected=[0];
 for(let i=16;i<release.length;i+=24)expected.push(i);
 assert.deepEqual(starts,expected);
 assert.equal(starts.length,get('docs/bundle-costs-1152.json').find(b=>b.width==='adaptive').all.requests);
});
