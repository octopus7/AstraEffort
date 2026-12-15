// node tools/game/record.mjs [--draft] / Chrome + FFmpeg
import {build} from 'esbuild';
import {plugins} from '../registry.mjs';
import {openBrowser} from './browser-shell.mjs';
import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';

const draft=process.argv.includes('--draft'),fps=draft?2:24;
const dir='.work/'+(draft?'reel-check':'gameplay');
mkdirSync(dir,{recursive:true});
const out=draft?dir+'/draft.mp4':'previews/Gameplay.mp4';
const source=readFileSync('index.html','utf8').replace('<head>','<head><base href="../../">')
  .replace('src="public/game.js"','src="'+dir+'/capture.js"')
  .replace('</head>','<style>*,*::before,*::after{animation:none!important;transition:none!important;}</style></head>');
writeFileSync(dir+'/reel.html',source);
const scoreExport={name:'offline-score',setup(plugin){
  plugin.onLoad({filter:/[\\/]music\.js$/},({path})=>({contents:readFileSync(path,'utf8')+'\nexport {instruments, createScore};'}));
}};
await build({entryPoints:['tools/game/capture-game.js'],bundle:true,plugins:[...plugins,scoreExport],
  format:'iife',outfile:dir+'/capture.js'});
const browser=await openBrowser();
const shots=[
  [0,0,2.5,'title'],
  [1,0,10,'build',[25.5,49,28],[27.8,46,20]],
  [2,0,7.5,'build',[26,52,27],[25,45,19]],
  [2,24,5,'battle',[70,25,21],[75,23,19]],
  [3,0,5,'build',[28,65,27],[27,72,19]],
  [3,19,2.5,'convoy',[27,72,19],[30,70,23]],
  [3,29,5,'battle',[35,29,24],[31,22,19]],
  [4,0,5,'build',[30,66,30],[22,61,20]],
  [4,73,5,'defend',[50,60,22],[51,60,18]],
  [4,126,5,'defend',[46,77,22],[46,76,19]],
  [4,134,7.5,'research',[31,68,32],[22,64,24],3]
];
const errors=[];
const frameName=n=>dir+'/'+String(n).padStart(4,'0')+'.jpg';
let frames=0;
try {
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  page.on('pageerror',e=>{console.error(e); errors.push(e.message);});
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,300)); errors.push(m.text());}});
  await page.goto(pathToFileURL(process.cwd()+'/'+dir+'/reel.html').href);
  for(const [id,from,duration,mode,a,b,rate] of shots){
    const begin=frames/fps;
    await page.evaluate(settings=>window.enter(settings),{id,from,begin,duration,mode,a,b,rate});
    if(!id)await page.evaluate(async()=>{const image=new Image(); image.src='concepts/keyart.avif'; await image.decode();});
    for(let i=0;i<duration*fps;i++){
      if(!id&&i)copyFileSync(frameName(0),frameName(frames));
      else {
        if(draft){
          await page.evaluate(async ([t,f])=>{
            for(let k=0;k<4;k++)await window.drawFrame((t+k/4)/f,1/(4*f));
          },[i,fps]);
        } else await page.evaluate(([t,f])=>window.drawFrame(t/f,1/f),[i,fps]);
        await page.screenshot({type:'jpeg',quality:96,path:frameName(frames),timeout:30000});
      }
      if(errors.length)throw Error(errors[0]);
      frames++;
    }
    console.log(new Date().toISOString(),frames,mode,JSON.stringify(await page.evaluate(()=>window.summary())));
  }
  const data=await page.evaluate(t=>window.mix(t),frames/fps);
  writeFileSync(dir+'/mix.pcm',Buffer.from(data,'base64'));
} finally {await browser.close();}
execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-framerate',String(fps),'-i',dir+'/%04d.jpg',
  '-f','s16le','-ar','24000','-ac','2','-i',dir+'/mix.pcm','-frames:v',String(frames),'-vf',
  'scale=in_range=full:out_range=tv,format=yuv420p,fade=t=out:st='+(frames/fps-.55)+':d=0.5',
  '-c:v','libx264','-threads','4','-crf','16','-c:a','aac','-ar','48000','-b:a','160k',
  '-af','loudnorm=I=-16:TP=-1.5:LRA=9','-movflags','+faststart',out]);
console.log(out,frames,frames/fps,'seconds');
