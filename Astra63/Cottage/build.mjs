import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const levels=['low','medium','high','xhigh','max','ultra'];
const partial=process.argv.includes('--partial');
const offline=!process.argv.includes('--http-only');
const json=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const usage=json(partial?'usage.live.json':'usage.json');
const geometry=fs.existsSync('geometry.json')?json('geometry.json').cases:{};
const hash=b=>createHash('sha256').update(b).digest('hex');
const atlasHashes=new Set();
const cards=[], library={code:[],textured:[]};
fs.mkdirSync('dist',{recursive:true});
fs.mkdirSync('dist/source',{recursive:true});
if(offline)fs.mkdirSync('dist/local',{recursive:true});
function inspectGLB(path){
  const bytes=fs.readFileSync(path);
  assert.equal(bytes.toString('ascii',0,4),'glTF');
  assert.equal(bytes.readUInt32LE(4),2);
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  const end=20+bytes.readUInt32LE(12);
  const gltf=JSON.parse(bytes.toString('utf8',20,end));
  assert(gltf.buffers.length===1&&!gltf.buffers[0].uri);
  assert(gltf.images?.length>0 && gltf.images.every(x=>!x.uri&&x.bufferView!=null));
  const images=new Set(gltf.images.map(i=>i.bufferView));
  const geom=new Set();
  let triangles=0, texturedTriangles=0;
  for(const mesh of gltf.meshes)for(const p of mesh.primitives){
    assert((p.mode??4)===4);
    assert(p.attributes.NORMAL!=null&&p.attributes.POSITION!=null);
    const count=gltf.accessors[p.indices??p.attributes.POSITION].count/3;
    triangles+=count;
    const mat=gltf.materials[p.material];
    if(mat?.pbrMetallicRoughness?.baseColorTexture){
      assert(p.attributes.TEXCOORD_0!=null);
      texturedTriangles+=count;
    }
    for(const i of [...Object.values(p.attributes),p.indices])if(i!=null)geom.add(gltf.accessors[i].bufferView);
  }
  assert(texturedTriangles>0);
  const sum=set=>[...set].reduce((n,id)=>n+gltf.bufferViews[id].byteLength,0);
  const texture=sum(images), mesh=sum(geom);
  return {texture,mesh,overhead:bytes.length-texture-mesh,triangles,texturedTriangles,images:images.size};
}
for(const level of levels)for(const type of ['code','textured','glb']){
  const id=type==='code'?level:type+'/'+level;
  const isGLB=type==='glb', path=id+'/'+(isGLB?'cottage.glb':'model.js');
  if(partial&&(!fs.existsSync(path)||!usage[id]))continue;
  const source=fs.readdirSync(id).filter(f=>f.endsWith(isGLB?'.py':'.js')).sort().map(f=>id+'/'+f);
  const code=source.reduce((s,f)=>s+fs.statSync(f).size,0);
  const data={id,type,level,source,code,texture:0,mesh:0,usage:usage[id]};
  assert(data.usage);
  if(!partial)assert(data.usage.finished_at_utc);
  if(type!=='code'){
    const atlasPath=id+'/atlas.png';
    const gen=json(type+'/generation.json').find(g=>g.effort===level);
    const digest=hash(fs.readFileSync(atlasPath));
    assert.equal(digest,gen.sha256.toLowerCase());
    assert(!atlasHashes.has(digest));
    atlasHashes.add(digest);
    data.atlas=atlasPath;data.genSeconds=gen.elapsed_seconds;
    data.asset=isGLB?path:atlasPath;
    data.texture=gen.bytes;
    if(isGLB){
      Object.assign(data,inspectGLB(path));
      assert(fs.readFileSync(path).includes(fs.readFileSync(atlasPath)),id+' embedded atlas mismatch');
    }
    const bytes=fs.readFileSync(data.asset);
    data.assetHash=hash(bytes);
    data.assetBytes=bytes.length;
    if(offline){
      // Local-file compatibility only. No binary wrappers are fetched by the HTTP version.
      const dest='dist/local/'+id.replace('/','-')+'.js';
      const wrapper='window.cottageAsset('+JSON.stringify(id)+',"'+bytes.toString('base64')+'");';
      if(!fs.existsSync(dest)||fs.readFileSync(dest,'utf8')!==wrapper)fs.writeFileSync(dest,wrapper);
      data.localBytes=Buffer.byteLength(wrapper);
    }
  }
  data.total=isGLB?fs.statSync(path).size:code+data.texture;
  if(geometry[id]){
    const measured=geometry[id];
    if(isGLB&&!partial)assert.equal(data.triangles,measured.triangles);
    data.triangles=measured.triangles;
    data.drawCalls=measured.preview.calls;
  }
  if(!isGLB){
    data.download='dist/source/'+id.replace('/','-')+'.js';
    await build({entryPoints:[path],bundle:true,format:'esm',packages:'external',outfile:data.download});
    const name='case'+cards.length;
    library[type].push({id,name,path});
  }
  data.hashes=Object.fromEntries(source.map(p=>[p,hash(fs.readFileSync(p))]));
  cards.push(data);
}
if(!partial)assert.equal(cards.length,18);
fs.writeFileSync('dist/cases.json',JSON.stringify(cards,null,2)+'\n');
const imports=entries=>entries.map(({name,path})=>"import {createCottage as "+name+"} from './"+path+"';").join('\n');
const table=entries=>'{'+entries.map(({id,name})=>JSON.stringify(id)+':'+name).join(',')+'}';
// Max performs millions of AO ray casts. Run those on a worker in the gallery
// so navigation stays responsive. The original synchronous source is preserved.
const backgroundAO={name:'ambient-occlusion',setup(b){
  b.onLoad({filter:/[\\/]max[\\/]occlusion\.js$/},async args=>{
    const original=fs.readFileSync(args.path,'utf8');
    const index=original.indexOf('export function shadeCorners(');
    if(index<0)return;
    const worker=await build({stdin:{resolveDir:process.cwd(),contents:original.replace('export function','function')+`
      self.onmessage=({data})=>{
        const {position,normal,params,index}=data;
        const geo={index:{array:index},attributes:{position:{array:position},normal:{array:normal},params:{array:params}},
          setAttribute(name,value){this.attributes[name]=value}};
        shadeCorners(geo);
        const result=geo.attributes.openness.array;
        self.postMessage(result,[result.buffer]);
      };`},bundle:true,minify:true,write:false});
    return {resolveDir:process.cwd(),contents:original.replace('export function shadeCorners','function fallback')+
      "\nimport {shadeInBackground} from './ao-worker.js';\nexport function shadeCorners(g){shadeInBackground(g,"+JSON.stringify(worker.outputFiles[0].text)+",fallback)}"};
  });
}};
const common={bundle:true,plugins:[backgroundAO],minify:true,target:'es2022',legalComments:'eof',logLevel:'info'};
const entry=contents=>({contents,resolveDir:process.cwd(),sourcefile:'cottage-entry.js'});
const more=cards.filter(c=>c.type!=='code');
// The second classic script also works on file://. Give it the same Three.js
// constructors as the main renderer, without bundling a second engine.
const box='three/addons/geometries/RoundedBoxGeometry.js';
const extra=imports(library.textured)+'\nexport const cards='+JSON.stringify(more)+
  ';export const factories='+table(library.textured)+';';
await build({...common,stdin:entry(extra),format:'cjs',external:['three',box],
  banner:{js:'window.cottageExtras=(three,box)=>{const module={exports:{}};const require=id=>id==="three"?three:box;'},
  footer:{js:'return module.exports;};'},outfile:'dist/extra.js'});
const chunk=fs.statSync('dist/extra.js').size;
const bytes={web:chunk,local:chunk};
for(const c of more){
  bytes.web+=c.assetBytes;
  bytes.local+=c.localBytes??c.assetBytes;
}
const initial=cards.filter(c=>c.type==='code');
const code=[imports(library.code),"import {gallery} from './viewer.js';",
  "gallery("+JSON.stringify(initial)+","+table(library.code)+","+JSON.stringify(bytes)+")"].join('\n');
await build({...common,stdin:entry(code),format:'iife',outfile:'dist/gallery.js'});
console.log('Optional bytes',bytes);
console.table(cards.map(c=>({id:c.id,code:c.code,texture:c.texture,mesh:c.mesh,bytes:c.total})));
