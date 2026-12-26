import {findAsset,relativeDir} from './paths.mjs';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,openSync,closeSync,unlinkSync,renameSync,statSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const {id}=findAsset(process.argv[2]);
const dir=relativeDir(id)+'/';
const save=(name,data)=>{writeFileSync(dir+name+'.tmp',data);renameSync(dir+name+'.tmp',dir+name)};
mkdirSync('.local',{recursive:true});
async function acquire(){
  for(let i=0;i<600;i++){
    for(let j=0;j<3;j++){
      const path='.local/slot'+j;
      try{const fd=openSync(path,'wx');closeSync(fd);return ()=>unlinkSync(path)}
      catch(e){if(e.code!=='EEXIST')throw e;try{if(Date.now()-statSync(path).mtimeMs>180000)unlinkSync(path)}catch{}}
    }
    if(!i)console.log('Waiting for preview slot');
    await delay(600+Math.random()*300);
  }
  throw Error('Render queue timed out')
}
for(let i=0;!existsSync('stage.js')&&i<200;i++)await delay(1000);
const release=await acquire();
let browser;
try{
 const src=await build({stdin:{contents:"import {mount} from './stage.js'; import * as prop from './"+dir+"model.js'; window.start=()=>mount(document.querySelector('canvas'),prop);",resolveDir:process.cwd()},bundle:true,write:false});
 browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
 const page=await browser.newPage();
 let errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());else if(m.type()==='warning'&&!m.text().includes('ReadPixels'))console.warn(m.text().slice(0,240))});
 await page.setContent('<canvas width=800 height=800></canvas>');
 await page.addScriptTag({content:src.outputFiles[0].text});
 const info=await page.evaluate(()=>{window.s=window.start();return s.info});
 for(const [file,angle] of [['back.png',Math.PI],['preview.png',0]]){
   const data=await page.evaluate(a=>{s.show(a);return s.renderer.domElement.toDataURL()},angle);
   if(errors.length)throw Error(errors.join(' ').slice(0,1200));
   save(file,Buffer.from(data.split(',')[1],'base64'))
 }
 save('render.json',JSON.stringify({id,...info},null,2)+'\n');
 console.log(id,info);
}finally{try{await browser?.close()}finally{release()}}

