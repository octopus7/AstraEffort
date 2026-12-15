// Render three six-second sets directly with the model rigs on an orthographic stage.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {build} from 'esbuild';
const {chromium}=createRequire(import.meta.url)('playwright');
const sets=[['hq','power','factory','scout','harvester','tank'],
  ['radar','lab','helipad','engineer','mech','vtol'],
  ['pylon','airfield','orb','bike','walker','dropship']];
const ids=sets.flat();
const imports=ids.map(id=>'import '+id+" from './src/models/"+id+".js';").join('\n');
const src=imports+'\nconst factories={'+ids.join(',')+'};\n'+`
import {Studio,measure,contactShadow} from './src/studio.js';
import {createPalette,setTeamColor} from './src/materials.js';
import {optimize} from './src/optimize.js';
import {Group,Vector3} from 'three';
const canvas=document.createElement('canvas');
const s=new Studio(canvas,{capture:true});
const m=createPalette();
s.size(1280,800);
s.key.shadow.mapSize.setScalar(2048);
s.az=0;s.el=.445;
s.grid.visible=false;s.height=15;
s.target.set(0,1.65,0);
s.lights(17,s.target);
s.floor.material.color.setHex(0xd8d5d4);
let items=[];
window.stage=(names)=>{
 for(const {model,shadow} of items){model.dispose();shadow.material.dispose()}
 s.subject.clear();
 items=names.map((id,i)=>{
   const raw=factories[id](m),info=measure(raw,id);
   const model=optimize(raw,i<3);
   const shadow=contactShadow(info.extent.x,info.extent.z);
   const pivot=new Group();
   pivot.add(model.root,shadow);s.subject.add(pivot);
   const scale=Math.min(6.4/info.w,5.85/info.h);
   pivot.scale.setScalar(scale);
   const a=info.az;
   const focus=info.target.clone().applyAxisAngle(new Vector3(0,1,0),-a);
   pivot.position.set((i%3-1)*7.73-focus.x*scale,0,
    (((focus.y*scale-1.65)*Math.cos(s.el))-(i<3?3.57:-3.46))/Math.sin(s.el)-focus.z*scale);
   return {model,shadow,pivot,a};
 });
};
window.take=(t,team)=>{
 setTeamColor(m,team);
 for(const [i,{model,pivot,a}] of items.entries()){
   const b=i<3?Math.max(0,Math.min(1,(t-.11*i)/3.85)):1;
   model.update(t,b,1);
   pivot.rotation.y=-a+.185*Math.sin(t*Math.PI/3);
 }
 s.draw();return canvas.toDataURL('image/jpeg',.964);
};
`;
mkdirSync('.work/reel',{recursive:true});mkdirSync('previews',{recursive:true});
await build({stdin:{contents:src,resolveDir:process.cwd()},outfile:'.work/reel.js',bundle:true});
writeFileSync('.work/reel.html','<body><script src="reel.js"></script>');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,args:['--use-angle=swiftshader']});
const fps=24;
try{
 const page=await browser.newPage();
 page.on('pageerror',e=>console.error(e));
 await page.goto(pathToFileURL(process.cwd()+'/.work/reel.html').href);
 let index=0;
 for(const [i,ids] of sets.entries()){
   await page.evaluate(ids=>window.stage(ids),ids);
   for(let j=0;j<fps*6;j++){
     const t=j/fps;
     const color=['#2354de','#cf2f43','#019e86'][i];
     const out=await page.evaluate(([t,c])=>window.take(t,c),[t,color]);
     writeFileSync('.work/reel/'+String(index++).padStart(4,'0')+'.jpg',Buffer.from(out.split(',')[1],'base64'));
     if(index%24===0)console.log(index, new Date().toISOString());
   }
 }
}finally{await browser.close()}
execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-framerate',String(fps),'-i','.work/reel/%04d.jpg','-frames:v','432','-c:v','libx264','-threads','4','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart','previews/Warfare.mp4']);

