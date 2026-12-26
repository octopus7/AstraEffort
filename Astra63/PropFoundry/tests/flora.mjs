import {chromium} from 'playwright-core';
import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';
import {catalog,relativeDir} from '../paths.mjs';
import assert from 'node:assert/strict';
const plants=catalog.filter(p=>p.source==='Fantasy'&&parseInt(p.id)>512&&parseInt(p.id)<=640);
assert.equal(plants.length,128);
const browser=await chromium.launch({channel:'chrome',headless:true});
const stats=[];
try{
 for(let start=0;start<plants.length;start+=16){
  const rows=plants.slice(start,start+16);
  const code=rows.map(p=>'import * as '+p.code+' from "./'+relativeDir(p.id)+'/model.js";').join('\n')+'window.models={'+rows.map(p=>p.code).join(',')+'};';
  const res=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false});
  const page=await browser.newPage();
  await page.addScriptTag({content:res.outputFiles[0].text});
  const group=await page.evaluate(()=>Object.entries(window.models).map(([code,mod])=>{
   const obj=mod.createProp();obj.updateMatrixWorld(true);
   let meshes=0,triangles=0,vertices=0,weightMin=1,weightMax=0,yMin=Infinity,yMax=-Infinity;
   obj.traverse(o=>{
    if(!o.isMesh)return;
    meshes++;
    const {position:p,windWeight:w}=o.geometry.attributes;
    if(!w||w.count!==p.count||w.itemSize!==1)throw Error(code+' missing windWeight on '+o.name);
    vertices+=p.count;triangles+=(o.geometry.index?.count||p.count)/3;
    const m=o.matrixWorld.elements;
    for(let i=0;i<p.count;i++){
     const v=w.getX(i),y=m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13];
     if(!Number.isFinite(v)||v<0||v>1||!Number.isFinite(y))throw Error(code+' invalid weight or coordinate '+v);
     weightMin=Math.min(weightMin,v);weightMax=Math.max(weightMax,v);yMin=Math.min(yMin,y);yMax=Math.max(yMax,y);
    }
   });
   return {code,meshes,triangles,vertices,weightMin,weightMax,yMin,yMax};
  }));
  await page.close();stats.push(...group);
 }
}finally{await browser.close()}
mkdirSync('.local',{recursive:true});
writeFileSync('.local/flora-weights.json',JSON.stringify(stats,null,2));
assert(stats.every(r=>r.meshes>0&&r.triangles>0&&r.triangles<30000));
console.log(stats.length,'plants,',stats.reduce((n,r)=>n+r.meshes,0),'meshes,',stats.reduce((n,r)=>n+r.vertices,0),'vertex weights,',stats.filter(r=>r.weightMax===0).map(r=>r.code),'rigid');
