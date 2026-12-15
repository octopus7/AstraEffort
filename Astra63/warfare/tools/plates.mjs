// Offscreen WebGL renders from live models. Run with a local playwright installation.
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const ids=readdirSync('src/models').filter(s=>s.endsWith('.js')).map(s=>s.replace('.js',''));
const imports=ids.map(id=>'import '+id+" from './src/models/"+id+".js';").join('\n');
mkdirSync('.work',{recursive:true});mkdirSync('public/thumbs',{recursive:true});
await build({stdin:{contents:imports+'\nconst factories={'+ids.join(',')+'};\n'+`
  import {Studio,measure,contactShadow} from './src/studio.js';
  import {createPalette} from './src/materials.js';
  import {byId} from './src/catalog.js';
  const canvas=document.createElement('canvas');
  document.body.appendChild(canvas);
  const s=new Studio(canvas,{capture:true});
  const m=createPalette();
  s.grid.visible=false;
  s.size(368,288);
  window.plate=(id,kind='thumb',t=0,b=1,angle=0)=>{
    const model=factories[id](m),info=measure(model,id);
    s.subject.clear();
    const thumb=kind==='thumb';
    s.size(thumb?368:760,thumb?288:704);
    const st=contactShadow(info.extent.x,info.extent.z);
    s.subject.add(model.root,st);
    model.root.traverse(o=>{if(o.isMesh) {o.castShadow=!o.material.transparent;o.receiveShadow=true;}});
    model.update(t,b,+(kind==='active'||['drone','jet','vtol','jetpack'].includes(id)));
    s.target.copy(info.target);s.az=info.az+angle;s.el=info.el;
    s.height=Math.max(info.w/s.aspect,info.h)*(thumb?1.12:1.20);
    s.lights(Math.max(info.w,info.h)*.86,info.target);
    s.scene.background=thumb?null:s.floor.material.color;
    s.floor.visible=!thumb;
    s.draw();
    const out=canvas.toDataURL('image/png');
    model.root.traverse(o=>o.geometry?.dispose());st.material.dispose();
    return [out,info.triangles];
  };
`,resolveDir:process.cwd()},bundle:true,outfile:'.work/plates.js',format:'iife'});
writeFileSync('.work/plates.html','<meta charset="utf-8"><body><script src="plates.js"></script>');
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome',args:['--use-angle=swiftshader']});
try {
 const page=await browser.newPage();
 page.on('pageerror',e=>console.error(e));page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())});
 await page.goto(pathToFileURL(process.cwd()+'/.work/plates.html').href);
 const targets=process.argv.slice(2);
 for(const id of targets.length?targets:ids) {
   for(const kind of process.env.DETAIL?['thumb','detail']:['thumb']) {
     const [out,tris]=await page.evaluate(([id,kind])=>window.plate(id,kind),[id,kind]);
     writeFileSync((kind==='thumb'?'public/thumbs/':'.work/')+id+'.png',Buffer.from(out.split(',')[1],'base64'));
     console.log(id,kind,tris);
   }
 }
} finally { await browser.close(); }

