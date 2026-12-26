// Run from PropFoundry. Pass --modern for the Modern Warfare collection.
import fs from 'node:fs';
import {chromium} from 'playwright-core';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
const read=f=>JSON.parse(fs.readFileSync(f));
const dir=p=>'CodeOnly/'+p.folder+'/'+p.id+'/';
const all=read('catalog.json');
const modern=process.argv.includes('--modern');
const kind=modern?'modern':'industrial';
const candidates=all.filter(p=>modern?p.source==='Modern':p.source==='Industrial'&&Number(p.code.slice(1))>=513&&Number(p.code.slice(1))<=768);
assert.equal(candidates.length,modern?64:256);
const start=Number(process.argv[2])||(modern?1:513),end=Number(process.argv[3])||(modern?64:768);
const items=candidates.filter(p=>+p.code.slice(1)>=start&&+p.code.slice(1)<=end);
const mandatory=new Set(modern?candidates.filter(p=>/\bToggle\b/.test(p.brief)).map(p=>+p.code.slice(1)):[641,644,649,652,653,657,658,659,660,666,667,671,672,674,675,676]);
const results=[],errors=[];
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
try{
 for(let i=0;i<items.length;i+=32){
  const list=items.slice(i,i+32);
  const entries=list.map(p=>JSON.stringify(p.code)+":()=>import('./"+dir(p)+"model.js')");
  const code="import * as T from 'three'; window.T=T; window.pick={"+entries.join(',')+"}";
  const src=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false});
  const page=await browser.newPage();
  await page.route('**/*',route=>route.abort());
  await page.addScriptTag({content:src.outputFiles[0].text});
  for(const p of list){
   try{
    const path=dir(p),preview=read(path+'render.json');
    if(process.argv.includes('--fresh'))for(const f of ['preview.png','back.png'])assert(fs.statSync(path+f).size>1000,'empty '+f);
    if(process.argv.includes('--fresh'))assert(fs.statSync(path+'model.js').mtimeMs<=fs.statSync(path+'render.json').mtimeMs,'rerender after edits');
    const report=await page.evaluate(async code=>{
     const {createProp,setState,view}=await window.pick[code]();
     if(view&&(!view.every(Number.isFinite)||view.length!==3||!Math.hypot(...view)))throw Error('camera');
     const root=createProp();
     if(!root?.isGroup)throw Error('expected Group');
     let meshes=0,triangles=0;
     const mats=new Set(),maps=new Set();
     root.updateMatrixWorld(true);
     root.traverse(o=>{
      if(o.isLight||o.isLine||o.isPoints||o.isSprite||o.isInstancedMesh)throw Error('unsupported type');
      if(!o.isMesh)return;
      meshes++;
      if(!o.matrixWorld.elements.every(Number.isFinite)||!o.matrixWorld.determinant())throw Error('transform');
      const g=o.geometry,a=g.attributes.position;
      if(!a?.count||g.attributes.normal?.count!==a.count)throw Error('attributes');
      for(const [name,attr] of Object.entries(g.attributes))if(!attr.array.every(Number.isFinite))throw Error('nonfinite '+name);
      if(g.index&&!g.index.array.every(x=>x>=0&&x<a.count))throw Error('index');
      triangles+=(g.index?.count||a.count)/3;
      const m=o.material;
      if(!m.isMeshStandardMaterial||![...m.color.toArray(),m.roughness,m.metalness,m.opacity].every(Number.isFinite))throw Error('material');
      mats.add(m);for(const x of Object.values(m))if(x?.isTexture)maps.add(x);
     });
     const box=new T.Box3().setFromObject(root,true);
     const snapshot=()=>{
      root.updateMatrixWorld(true);
      const active=[];
      root.traverseVisible(o=>{
       if(!o.isMesh)return;
       if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('nonfinite alternate');
       active.push([o.name,o.matrixWorld.elements,o.material.color.toArray(),o.material.opacity,o.geometry.attributes.position.count])
      });
      if(!active.length)throw Error('empty state');
      return JSON.stringify(active)
     };
     const before=snapshot();
     const second=createProp();
     if(root===second)throw Error('reused group');
     if(setState){
       setState(root,true);
       const changed=snapshot();
       setState(root,true);
       if(changed!==snapshot())throw Error('non-idempotent');
       setState(root,false);
       if(before!==snapshot())throw Error('did not restore');
     }
     return {meshes,triangles,textures:maps.size,materials:mats.size,min:box.min.toArray(),max:box.max.toArray(),alternate:!!setState};
    },p.code);
    assert.equal(preview.id,p.id);assert.equal(preview.triangles,report.triangles);assert.equal(preview.meshes,report.meshes);
    assert(report.triangles>0&&Number.isInteger(report.triangles));
    assert(report.min.every(Number.isFinite)&&report.max.every(Number.isFinite));
    if(mandatory.has(+p.code.slice(1)))assert(report.alternate,'setState missing');
    results.push({code:p.code,name:p.name,...report})
   }catch(e){errors.push({code:p.code,error:e.message.slice(0,240)})}
  }
  await page.close();
 }
}finally{await browser.close()}
fs.mkdirSync('.local/'+kind,{recursive:true});
fs.writeFileSync('.local/'+kind+'/report-'+start+'-'+end+'.json',JSON.stringify({results,errors},null,2));
console.log('Verified',results.length,'of',items.length,'triangles',results.reduce((n,p)=>n+p.triangles,0),'interactive',results.filter(p=>p.alternate).length);
console.log('Errors',errors);
if(errors.length)process.exitCode=1;
