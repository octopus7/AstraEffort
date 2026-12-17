import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const levels=['low','medium','high','xhigh','max','ultra'];
const names=[...levels,...levels.map(l=>'textured/'+l),...levels.map(l=>'glb/'+l)];
const arg=process.argv[2];
if(!names.includes(arg)&&arg!=='all')throw Error('Choose an effort, textured/effort, or all');
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const audit={started_at_utc:new Date().toISOString(),browser:browser.version(),cases:{}};
try {
 for(const id of arg==='all'?names:[arg]){
  const page=await browser.newPage({viewport:{width:900,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()==='warning'&&!m.text().includes('ReadPixels')) console.warn(m.text().slice(0,500))});
  const textured=id.startsWith('textured/');
  const glb=id.startsWith('glb/');
  if(!existsSync(id+(glb?'/cottage.glb':'/model.js')))throw Error('Missing '+id);
  const result=await build({stdin:{contents:[
    "import {mount} from './stage.js';",
    glb?"import {fromGLB} from './glb-stage.js';import binary from './"+id+"/cottage.glb';":"import {createCottage} from './"+id+"/model.js';",
    textured?"import url from './"+id+"/atlas.png';":"const url=null;",
    "window.run=async()=>{ const atlas=url?new Image():null; if(atlas){atlas.src=url;await atlas.decode()} window.stage=mount(document.querySelector('canvas'),"+(glb?"await fromGLB(binary.buffer)":"createCottage")+",atlas); }"
  ].join('\n'),resolveDir:process.cwd()},loader:{'.png':'dataurl','.glb':'binary'},bundle:true,write:false});
  await page.setContent('<style>body{margin:0}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas>');
  await page.addScriptTag({content:result.outputFiles[0].text});
  await page.evaluate(()=>window.run());
  const metrics=await page.evaluate(()=>{
    const {scene,camera}=window.stage;
    let h1=2166136261,h2=0x9e3779b9,meshes=0,triangles=0;
    const buf=new Float32Array(1),bits=new Uint32Array(buf.buffer);
    function feed(x){
      if(!Number.isFinite(x))throw Error('Nonfinite geometry');
      buf[0]=x;h1=Math.imul(bits[0]^h1,16777619);h2=Math.imul(h2+bits[0],65599);
    }
    scene.traverse(o=>{
      if(!o.isMesh)return;
      meshes++;
      const g=o.geometry, pos=g.attributes.position,idx=g.index;
      for(const n of o.matrixWorld.elements)feed(n);
      const count=idx?idx.count:pos.count;
      triangles+=count/3;
      for(let j=0;j<count;j++){
        const i=idx?idx.getX(j):j;
        feed(pos.getX(i));feed(pos.getY(i));feed(pos.getZ(i));
      }
    });
    return {meshes,triangles,positionSignature:[h1,h2].map(x=>(x>>>0).toString(16).padStart(8,'0')).join(''),
      camera:[...camera.matrixWorld.elements,...camera.projectionMatrix.elements]};
  });
  audit.cases[id]=metrics;
  for(const [view,angle] of [['preview',0],['back',Math.PI]]){
    const shot=await page.evaluate(a=>{const s=window.stage; s.angle(a); const r=s.renderer; return {data:r.domElement.toDataURL(),buildMs:s.buildMs,calls:r.info.render.calls,triangles:r.info.render.triangles,textures:r.info.memory.textures}},angle);
    const {data,...info}=shot;
    const png=Buffer.from(data.split(',')[1],'base64');
    if(!process.argv.includes('--audit-only'))await writeFile(id+'/'+view+'.png',png);
    metrics[view]={...info,sha256:createHash('sha256').update(png).digest('hex')};
    console.log(id,view,info);
    if(!info.triangles)errors.push('No triangles drawn');
  }
  await page.close();
  if(errors.length)throw Error(errors.join('\n').slice(0,3000));
 }
 if(arg==='all'){
   audit.finished_at_utc=new Date().toISOString();
   audit.elapsed_seconds=(Date.parse(audit.finished_at_utc)-Date.parse(audit.started_at_utc))/1000;
   await writeFile('geometry.json',JSON.stringify(audit,null,2)+'\n');
   for(const level of levels){
     const a=audit.cases[level],b=audit.cases['textured/'+level];
     assert.equal(a.positionSignature,b.positionSignature,'geometry mismatch: '+level);
     assert.deepEqual(a.camera,b.camera,'camera mismatch: '+level);
     assert.notEqual(a.preview.sha256,b.preview.sha256,'identical render: '+level);
     assert(b.preview.textures>a.preview.textures,'missing surface texture: '+level);
   }
 }
}finally{await browser.close()}
