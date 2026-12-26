import fs from 'node:fs';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
const catalog=JSON.parse(fs.readFileSync('catalog.json'));
const path=p=>'./CodeOnly/'+p.folder+'/'+p.id+'/model.js';
const modern=process.argv.includes('--modern');
const kind=modern?'modern':'industrial';
const expansion=catalog.filter(p=>modern?p.source==='Modern':p.source==='Industrial'&&parseInt(p.id)>=513&&parseInt(p.id)<=768);
if(expansion.length!==(modern?64:256))throw Error('Unexpected collection size for '+kind);
fs.mkdirSync('.local/'+kind,{recursive:true});
const items=expansion.filter(p=>/\bsetState\b/.test(fs.readFileSync(path(p),'utf8')));
const imports=items.map(p=>p.code+':()=>import("'+path(p)+'")').join(',');
const src=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mount} from './stage.js';
const c=document.createElement('canvas');
c.width=c.height=450;
const renderer=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const gen=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
const env=gen.fromScene(room,.035);
gen.dispose();room.dispose();
const assets={${imports}};
window.check=async function(code){
 const mod=await assets[code]();
 if(!mod.setState)return null;
 const root=mod.createProp();
 const stage=mount(c,{...mod,createProp:()=>root},false,{renderer,env});
 const ctx=renderer.getContext();
 function pixels(){
  stage.show();const dst=new Uint8Array(c.width*c.height*4);
  ctx.readPixels(0,0,c.width,c.height,ctx.RGBA,ctx.UNSIGNED_BYTE,dst);
  return dst;
 }
 stage.show();
 const base=pixels();
 mod.setState(root,true);
 const alt=pixels();
 mod.setState(root,false);
 const restored=pixels();
 stage.dispose();
 const compare=x=>{
   let sum=0,max=0,difference=0;
   for(let i=0;i<x.length;i++){
    const e=Math.abs(x[i]-base[i]);
    sum+=e;max=Math.max(e,max);if(e>4)difference++;
   }
   return {mean:sum/x.length,max,difference}
 };
 const on=compare(alt),off=compare(restored);
 return {changed:on.difference>0,restored:off.mean<.05&&off.difference<400,on,off};
}`},bundle:true,write:false});
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const rows=[];
try{
 const page=await browser.newPage();
 page.on('pageerror',e=>console.error(e.message));
 await page.addScriptTag({content:src.outputFiles[0].text});
 for(const p of items){
  const result=await page.evaluate(code=>window.check(code),p.code);
  if(result)rows.push({code:p.code,...result});
 }
 const issues=rows.filter(x=>!x.changed||!x.restored);
 console.log('Interactive renders',rows.length,'issues',issues);
 fs.writeFileSync('.local/'+kind+'/state-check.json',JSON.stringify(rows,null,2));
 if(issues.length)process.exitCode=1;
}finally{await browser.close()}
