import {build} from 'esbuild';
import {zipSync} from 'three/addons/libs/fflate.module.js';
import {readFileSync as read,writeFileSync as write,mkdirSync,statSync} from 'node:fs';
import {resolve,relative} from 'node:path';
import {scoreOrder} from './order.js';
import {gzipSync} from 'node:zlib';
import {summary} from './stats/summary.mjs';
const get=p=>JSON.parse(read(p,'utf8'));
const catalog=get('catalog.json');
const size=catalog.length;
const stats=summary('stats',new Set(catalog.map(p=>p.code)));
const items=catalog.map(({id,folder,code,name,category,theme,source,detail})=>{
 const dir='CodeOnly/'+folder+'/'+id+'/';
 const {triangles}=get(dir+'render.json');
 if(!triangles||!statSync(dir+'model.js').size)throw Error(id);
 return {id,folder,code,name,category,theme,source,detail,triangles}
});
if(items.length!==size)throw Error('Unexpected size '+items.length);
mkdirSync('.local',{recursive:true});
// Group static module definitions for the Pages upload limit. Factories run only on demand.
const benchmark=process.argv.includes('--compare');
const rows=[];
const shown=scoreOrder(items);
for(const width of benchmark?[0,6,12,24,32,48,'adaptive']:['adaptive']){
const order=width?shown:items;
const loaders=[],groups=[];
for(let i=0;i<items.length;){
 const capacity=width==='adaptive'?(i===0?16:24):(width||6);
 const file='models-'+i+'.js';
 const block=order.slice(i,i+capacity);
 groups.push({i,block});
 i+=block.length;
 const exports=block.map(({folder,id,code})=>{
  loaders.push(JSON.stringify(id)+':()=>import("./'+file+'").then(m=>m.'+code+')');
  return 'export * as '+code+' from "../CodeOnly/'+folder+'/'+id+'/model.js";';
 });
 write('.local/'+file,exports.join('\n'));
}
write('.local/edition.js','export const stats='+JSON.stringify(stats)+';export const items='+JSON.stringify(items)+';export const models={'+loaders.join(',')+'};');
const outdir=resolve('.local/dist-'+size);
const res=await build({entryPoints:['showcase.js'],outdir,bundle:true,splitting:true,format:'esm',minify:true,target:'es2022',write:false,chunkNames:'assets/[name]-[hash]'});
const files={};
for(const f of res.outputFiles)files[relative(outdir,f.path).replaceAll('\\','/')]=f.contents;
if(benchmark){
 const keys=Object.keys(files);
 const chunks=groups.map(({i,block})=>{
  const key=keys.find(k=>k.startsWith('assets/models-'+i+'-'));
  return {codes:block.map(p=>p.code),bytes:gzipSync(files[key]).length};
 });
 const cost=arr=>{
  const set=new Set(arr.map(p=>p.code)),selected=chunks.filter(c=>c.codes.some(k=>set.has(k)));
  return {requests:selected.length,gzipBytes:selected.reduce((n,c)=>n+c.bytes,0)}
 };
 const row={width:width||'original',desktop:cost(shown.slice(0,15)),mobile:cost(shown.slice(0,4)),all:cost(shown),meanSingle:Math.round(chunks.reduce((s,c)=>s+c.bytes*c.codes.length,0)/items.length)};
 rows.push(row);console.log(JSON.stringify(row));continue;
}
let html=read('index.html','utf8').replace(/<script type="importmap">.+?<\/script>/,'')
 .replace('src="crest.svg"','src="/crest.svg"')
 .replace('/app.js','/showcase.js').replace('소품 도감</title>','소품 쇼케이스</title>')
 .replace(/<div class="meter">[\s\S]*?<\/a>/,'<div class="finder" style="margin-left:auto"><label><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6"/></svg><input type="search" aria-label="소품 검색" placeholder="소품 검색"></label></div>')
 .replace(/<div class="tools">[\s\S]*?(?=<div class="row filters">)/,'')
 .replace(/<button id="toggle"[\s\S]*?<\/a>/,'')
 .replace('<div id="actions"></div>','<small>드래그로 회전 · 휠로 확대 · 방향키로 이전 / 다음</small>')
 .replace('3D 소품 도감','3D 소품 도감 · '+size.toLocaleString('ko-KR'));
const worker=await build({entryPoints:['web-export/worker.js'],bundle:true,format:'esm',minify:true,write:false,target:'es2022'});
files['uv-worker.js']=worker.outputFiles[0].contents;
files['index.html']=Buffer.from(html);
files['style.css']=Buffer.from(read('style.css','utf8')+'\n.caption{margin-bottom:16px}article{cursor:pointer}header .finder{order:0;width:auto;margin-top:0;min-width:0}header .finder input{width:min(30vw,190px)}header h1{white-space:nowrap}@media(max-width:500px){header .finder label{padding:0 8px} header .finder input{width:20vw}}');
files['style.css']=Buffer.concat([files['style.css'],read('visitor.css')]);
files['crest.svg']=read('crest.svg');
files['three-license.txt']=read('node_modules/three/LICENSE');
files['_headers']=Buffer.from('/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n');
if(Object.keys(files).length>1000||Object.values(files).some(b=>b.length>25*1024*1024))throw Error('Pages direct upload limit exceeded');
const name='PropFoundry-Cloudflare.zip';
const zip=zipSync(files,{level:7});write(name,zip);
console.log(name,zip.byteLength,'bytes, files:',Object.keys(files).length);
}
if(benchmark)write('.local/bundle-costs.json',JSON.stringify(rows,null,2));
