import {spawn} from 'node:child_process';
import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync,copyFileSync,renameSync,realpathSync,statSync} from 'node:fs';
import {join,resolve,sep} from 'node:path';
import {homedir} from 'node:os';
import {extract,validate} from './browser.mjs';

export function run(exe,args,cwd,input=''){
 return new Promise((done,reject)=>{
  const proc=spawn(exe,args,{cwd,windowsHide:true,stdio:['pipe','ignore','pipe'],timeout:15*60*1000});
  let last='';
  proc.stderr.setEncoding('utf8');proc.stderr.on('data',s=>last=(last+s).slice(-2000));
  proc.on('error',reject);proc.stdin.on('error',()=>{});proc.stdin.end(input);
  proc.on('close',code=>code===0?done():reject(Error(exe+' ('+code+') '+last.slice(-500))));
 })
}
export async function generate(p,job,meta){
 const prompt=[
  'Use your built-in image_generation tool once for a new original square opaque PNG material texture sheet for a stylized '+(p.theme==='Industrial'?'industrial revolution circa 1900':p.theme==='Fantasy'?'fantasy action':'multi-era environment')+' game 3D prop. No web, no shell, no code execution, no subagents, no API or CLI fallback.',
  'The asset is '+p.name+' ('+p.brief+'). Make a flat, unlit 2 by 2 atlas. Equal squares meet exactly at 50% width and 50% height. All pixels filled. No dividers, margins, labels, images of the object, lettering, lighting gradients, contact shadows, hardware, or borders.',
  'Top-left, top-right, bottom-left, bottom-right respectively: '+meta.tiles.join('; ')+'. Each is a subtle medium-value gray, low saturation, softly hand-painted swatch of fine-scale natural variations, adapted to this asset. Texture samples must tile. Only microdetails, no large symbols or icons. Pigment color is applied later.',
  'Return only the absolute path of the new generated PNG in your generated_images directory as your final answer. Do not edit, overwrite, copy or move files yourself. The local conversion program will copy it. If unavailable say so.'
 ].join('\n');
 write(join(job,'prompt.txt'),prompt);
 const npmBin=join(process.env.APPDATA||homedir(),'npm/node_modules/@openai/codex/bin/codex.js');
 const cli=process.env.PF_CODEX||process.env.FW_CODEX||process.env.IW_CODEX|| (existsSync(npmBin)?npmBin:'codex');
 const script=cli.endsWith('.js');
 const reply=join(job,'work','reply.txt'),start=Date.now();
 await run(script?process.execPath:cli,[...(script?[cli]:[]),'exec','--ephemeral','--sandbox','read-only','--enable','image_generation','-m','gpt-6.3-astra','-c','model_reasoning_effort="max"','-C',job,'--output-last-message',reply,'-'],job,prompt);
 const answer=read(reply,'utf8').trim();
 const path=answer.match(/(?:[A-Za-z]:[\\/]|\/)[^\r\n\x60"<>]*?generated_images[\\/][^\r\n\x60"<>]*?\.png/i)?.[0];
 if(!path||!existsSync(path))throw Error('Codex 이미지 생성 결과를 찾지 못했습니다. 로그인 및 내장 이미지 생성 권한을 확인해 주세요.');
 const root=realpathSync(join(process.env.CODEX_HOME||join(homedir(),'.codex'),'generated_images'));
 const actual=realpathSync(path);
 if(!actual.startsWith(root+sep)||statSync(actual).mtimeMs<start-2000)throw Error('이번 요청의 새 이미지가 아닙니다.');
 const bytes=read(actual);
 if(bytes.readUInt32BE(0)!==0x89504e47)throw Error('PNG 결과가 아닙니다.');
 copyFileSync(actual,join(job,'generated.png'));
}
export async function processAsset(p,job,mark,createImage){
 mkdirSync(join(job,'work'),{recursive:true});
 mark('extract');
 const meta=await extract(p.id,job);
 const manifest=resolve('mesh','Cargo.toml');
 const exe=resolve('mesh','target','release','fantasy-mesh'+(process.platform==='win32'?'.exe':''));
 if(!existsSync(exe))await run('cargo',['build','--locked','--release','--manifest-path',manifest],process.cwd());
 mark('image');await createImage(p,job,meta);
 mark('bake');await run(exe,[job],process.cwd());
 mark('validate');await validate(p.id,job);
 renameSync(join(job,'work','baked.glb'),join(job,'model.glb'));
}
