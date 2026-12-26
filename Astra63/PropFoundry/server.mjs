import {catalog,byId,folderPath,refreshCatalog} from './paths.mjs';
import http from 'node:http';
import fs from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const port=Number(process.env.PORT||4178);
const storage=resolve(process.env.FW_DATA||'.local');
fs.mkdirSync(storage,{recursive:true});
const read=(path,fallback)=>fs.existsSync(path)?JSON.parse(fs.readFileSync(path,'utf8')):fallback;
const props=process.env.FW_FIXTURE?resolve(process.env.FW_FIXTURE):resolve('CodeOnly');
const ratingsPath=resolve(storage,'ratings.json'), ratings=read(ratingsPath,{});
const jobs=new Map(),queue=[];
const jobPath=job=>resolve(folderPath(props,job.id),'GLB',job.key);
const active=j=>j&&!['done','failed'].includes(j.stage);
function save(path,data){
 fs.writeFileSync(path+'.tmp',JSON.stringify(data,null,2)+'\n');
 fs.renameSync(path+'.tmp',path);
}
function mark(job,stage,error=''){
 Object.assign(job,{stage,error,updated:new Date().toISOString()});
 save(resolve(jobPath(job),'job.json'),job);
}
function enqueue(id){
 const job={id,key:new Date().toISOString().replace(/[-:.]/g,'')+'-'+randomUUID().slice(0,8)};
 fs.mkdirSync(jobPath(job),{recursive:true});
 mark(job,'queued');jobs.set(id,job);queue.push(job);
 setImmediate(run);return job;
}
let busy=false;
async function run(){
 if(busy)return;
 busy=true;
 try{
  while(queue.length){
    const j=queue.shift();
    try{
     const {convert}=await import('./convert.mjs');
     await convert(catalog.find(p=>p.id===j.id),jobPath(j),stage=>mark(j,stage));
     mark(j,'done');
    }catch(e){console.error(j.id,e.message);mark(j,'failed',e.message.slice(-900))}
  }
 }finally{busy=false}
}
function recover(){
 for(const id of byId.keys()){
  const root=resolve(folderPath(props,id),'GLB');
  if(!fs.existsSync(root))continue;
  for(const key of fs.readdirSync(root).sort().reverse()){
   if(!/^\d{8}T\d{9}Z-[0-9a-f]{8}$/.test(key))continue;
   const j=read(resolve(root,key,'job.json'));
   if(j?.id!==id||j.key!==key)continue;
   if(j.stage==='queued')queue.push(j);
   else if(active(j))mark(j,'failed','서버가 종료되어 중단됐습니다. GLB 버튼으로 재시도하세요.');
   jobs.set(id,j);break;
  }
 }
 run();
}
const meta=new Map();
function state({id,name,category}){
 const path=resolve(folderPath(props,id),'render.json');
 const version=fs.statSync(path,{throwIfNoEntry:false})?.mtimeMs;
 if(version&&version!==meta.get(id)?.version)meta.set(id,{version,info:read(path)});
 const info=meta.get(id)?.info;
 const ready=Boolean(info&&version);
 const {code,theme,folder,source,detail}=byId.get(id);
 return {id,name,category,code,theme,folder,source,detail,rating:ratings[id]||0,version:ready?Math.round(version):0,info:ready?info:null,job:jobs.get(id)};
}
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.glb':'model/gltf-binary'};
const server=http.createServer(async(req,res)=>{
 const send=(value,code=200)=>{res.writeHead(code,{'Content-Type':'application/json;charset=utf-8'});res.end(JSON.stringify(value))};
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Cross-Origin-Resource-Policy','same-origin');
 res.setHeader('Cache-Control','no-store');
 try{
  const host=req.headers.host;
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(host))return send('로컬 접속만 가능합니다',403);
  const path=new URL(req.url,'http://'+host).pathname;
  if(req.method==='POST'){
   if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send('Invalid origin',403);
   let s='';for await(const chunk of req){s+=chunk;if(s.length>512)return send('Too long',413)}
   const {id,rating}=JSON.parse(s);
   const p=catalog.find(p=>p.id===id);
   if(!p||!state(p).version)return send('아직 준비되지 않았습니다.',409);
   if(path==='/api/rating'&&Number.isInteger(rating)&&rating>=0&&rating<=5){
    save(ratingsPath,{...ratings,[id]:rating});ratings[id]=rating;return send(state(p))
   }
   if(path==='/api/convert'){
    const prev=jobs.get(id);
    if(!prev||prev.stage==='failed')enqueue(id);
    return send(state(p),202)
   }
   return send('Bad request',400);
  }
  if(req.method!=='GET')return send('Invalid method',405);
  if(path==='/api/props'){refreshCatalog();return send(catalog.map(state))}
  if(path==='/api/ratings'){
   res.setHeader('Content-Disposition','attachment; filename="propfoundry-ratings.json"');
   return send(catalog.map(({id,code,name,category,theme,source})=>({id,code,name,category,theme,source,rating:ratings[id]||0})));
  }
  let file;
  if(path==='/')file=resolve('index.html');
  else if(/^\/lang\/[a-z0-9-]+\.js$/.test(path))file=resolve(path.slice(1));
  else if(['/app.js','/filters.js','/order.js','/stage.js','/style.css','/crest.svg'].includes(path))file=resolve(path.slice(1));
  else if(/^\/three\/[\w./-]+\.js$/.test(path))file=resolve('node_modules/three',path.slice(7));
  else {
   const [,id,tail]=path.match(/^\/CodeOnly\/([\w-]+)\/(.+)$/)||[];
   if(byId.has(id)){
    if(/^(?:preview\.png|[\w./-]+\.js)$/.test(tail))file=resolve(folderPath(props,id),tail);
    const j=jobs.get(id);
    if(j?.stage==='done'&&tail==='GLB/'+j.key+'/model.glb'){
     file=resolve(jobPath(j),'model.glb');
     if(req.url.endsWith('?download'))res.setHeader('Content-Disposition','attachment; filename="'+id+'.glb"')
    }
   }
  }
  if(!file||!(file.startsWith(process.cwd()+sep)||file.startsWith(props+sep))||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return send('Not found',404);
  res.setHeader('Content-Type',types[extname(file)]);
  fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
 }catch(e){console.error(e.message);send('요청을 처리하지 못했습니다.',500)}
});
server.listen(port,'127.0.0.1',()=>{recover();console.log('PropFoundry  http://127.0.0.1:'+port)});
// Preserve the old bookmarked gallery link. No second rating or conversion service.
if(port===4178)http.createServer((req,res)=>{
 const url=new URL('http://127.0.0.1:4178/');
 url.search=new URL(req.url,url).search;url.searchParams.set('source','Industrial');
 res.writeHead(302,{Location:url.href,'Cache-Control':'no-store'});res.end()
}).on('error',err=>console.warn('Old bookmark unavailable:',err.message)).listen(4189,'127.0.0.1');



