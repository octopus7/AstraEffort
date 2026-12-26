import {relativeDir} from '../paths.mjs';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {appendFileSync,writeFileSync,readFileSync} from 'node:fs';
import {join} from 'node:path';

async function visit(code,fn){
 const b=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false});
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage();
  await page.setContent('<canvas width=640 height=640></canvas>');await page.addScriptTag({content:b.outputFiles[0].text});
  return await fn(page);
 }finally{await browser.close()}
}
export async function extract(id,job){
 const dir=join(job,'work'),path=join(dir,'faces.bin');
 writeFileSync(path,'');
 const meta=await visit("import {createProp} from './"+relativeDir(id)+"/model.js';import {capture} from './pipeline/extract.js';window.go=()=>capture(createProp)",async page=>{
  await page.exposeFunction('append',s=>appendFileSync(path,Buffer.from(s,'base64')));
  await page.exposeFunction('pixelFile',(i,s)=>writeFileSync(join(dir,'src'+Number(i)+'.png'),Buffer.from(s,'base64')));
  return page.evaluate(()=>window.go());
 });
 // Each swatch receives related materials, keeping material identity in original tint and vertex colors.
 const families=new Map();
 for(const m of meta.materials){
  const label=m.name.toLowerCase();
  m.family=/leaf|fern|grass|petal|foliage|vine|moss|leaves|reed|stem|bud|flower/.test(label)?'plant fibers':
   /wood|timber|plank|pine|bark|oak|cedar|stave|walnut|maple/.test(label)?'fine wood grain':
   /stone|rock|granite|brick|basalt|marble|slate|mortar|sand|soil|clay|earth/.test(label)?'granular mineral':
   /cloth|linen|wool|weave|canvas|velvet|silk|rope|burlap/.test(label)?'woven cloth':
   /leather|hide|strap|suede/.test(label)?'leather':
   /crystal|glass|gem|jewel|quartz|amber|opal|ice|sapphire|diamond|emerald/.test(label)?'fine crystal':
   m.metal>.38||/metal|bronze|gold|steel|brass|iron|copper/.test(label)?'brushed metal':'painted surface';
 }
 for(const [k,n] of meta.runs){const f=meta.materials[k].family;families.set(f,(families.get(f)||0)+n)}
 const main=[...families.keys()].sort((a,b)=>families.get(b)-families.get(a)).slice(0,4);
 for(const m of meta.materials)m.tile=Math.max(0,main.indexOf(m.family));
 meta.tiles=Array.from({length:4},(_,i)=>main[i%main.length]);
 writeFileSync(join(dir,'meta.json'),JSON.stringify(meta));
 return meta;
}
export async function validate(id,job){
 const glb=readFileSync(join(job,'work','baked.glb'));
 const json=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
 if(glb.toString('ascii',0,4)!=='glTF'||glb.readUInt32LE(4)!==2||glb.readUInt32LE(8)!==glb.length||json.buffers.some(x=>x.uri)||!json.images?.length||json.images.some(x=>x.uri||x.bufferView==null)||json.materials.some(x=>!x.pbrMetallicRoughness.baseColorTexture))throw Error('Invalid GLB or missing textures');
 const shot=await visit("import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {mount} from './stage.js';import * as mod from './"+relativeDir(id)+"/model.js';window.load=async data=>{const gltf=await new GLTFLoader().parseAsync(data,'');const s=mount(document.querySelector('canvas'),{view:mod.view,createProp:()=>gltf.scene});s.show();return {info:s.info,image:s.renderer.domElement.toDataURL()}}",async page=>{
  return page.evaluate(async b64=>{const buf=Uint8Array.from(atob(b64),v=>v.charCodeAt(0));return await window.load(buf.buffer)},glb.toString('base64'));
 });
 const report=JSON.parse(readFileSync(join(job,'uv.json')));
 if(shot.info.triangles!==report.triangles||!report.triangles||report.overlaps!==0)throw Error('GLB mesh verification failed');
 writeFileSync(join(job,'preview.png'),Buffer.from(shot.image.split(',')[1],'base64'));
 writeFileSync(join(job,'validation.json'),JSON.stringify({...shot.info,embeddedImages:json.images.length,bytes:glb.length},null,2));
 return shot.info;
}
