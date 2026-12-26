import {spawn} from 'node:child_process';
import {setTimeout as wait} from 'node:timers/promises';
const url='http://127.0.0.1:'+(process.env.PORT||4178)+'/';
async function ready(){
 try{
  const r=await fetch(url,{signal:AbortSignal.timeout(1500)});
  return r.ok&&(await r.text()).includes('PropFoundry · 소품 도감');
 }catch{return false}
}
if(!await ready()){
 const child=spawn(process.execPath,['server.mjs'],{stdio:'inherit'});
 let attempts=0;
 while(!await ready()){
  if(child.exitCode!=null||attempts++>40)throw Error('Cannot connect to '+url);
  await wait(160);
 }
}
console.log(url);
if(process.platform==='win32')spawn('explorer.exe',[url],{windowsHide:true,stdio:'ignore',detached:true}).unref();
