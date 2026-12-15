import {build} from 'esbuild';
import {plugins} from '../registry.mjs';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const dir=process.env.TEST_OUTPUT||'.work/scenes';
mkdirSync(dir,{recursive:true});
const source=`
import {World} from './src/game/world.js';
import {Simulation} from './src/game/sim.js';
import {rules} from './src/game/rules.js';
const c=document.querySelector('canvas');
const world=new World(c,{quality:'${process.env.QUALITY||'high'}',capture:true});
window.frame=(id,mode,seconds)=>{
  const sim=new Simulation(id);
  const rig=world.load(sim,innerWidth,innerHeight);
  const kind=sim.mission.facility,p=sim.map.suggested;
  let ghost=null;
  if(mode==='placement')ghost={...sim.canPlace(kind,p.x,p.z),valid:true};
  if(mode==='base'||mode==='island') {
    sim.place(kind,p.x,p.z);
    for(let i=0;i<235;i++)sim.tick();
  }
  if(mode==='island'){
    rig.restore({x:sim.map.w/2,z:sim.map.h/2,height:55});
    sim.fog.fill(2);for(const e of sim.entities)e.visible=true;
  }
  if(mode==='detail'){
    rig.restore({x:p.x,z:p.z,height:18});
    sim.place(kind,p.x,p.z);
    for(let i=0;i<rules[kind].duration*20*.65;i++)sim.tick();
  }
  if(mode==='fall'){
    rig.restore({x:id===1?14.25:55.4,z:id===1?68:26.8,height:18});sim.fog.fill(2);
  }
  if(mode==='invalid'){
    ghost={...sim.canPlace('turret',sim.map.home.x,sim.map.home.z),valid:false};
  }
  if(mode==='shore'){
    rig.restore({x:sim.map.home.x-10,z:sim.map.home.z+8,height:22});sim.fog.fill(2);
  }
  world.draw(seconds,.016,ghost);
  world.draw(seconds+.04,.04,ghost);
  const r=world.r.info.render;
  return {calls:(world.detail?.calls||0)+r.calls,triangles:(world.detail?.triangles||0)+r.triangles,texture:world.r.info.memory.textures};
};`;
await build({stdin:{contents:source,resolveDir:process.cwd()},outfile:dir+'/render.js',bundle:true,plugins,format:'iife',logLevel:'info'});
writeFileSync(dir+'/render.html','<!doctype html><meta charset=utf-8><style>body{margin:0}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas><script src="render.js"></script>');
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try{
  const page=await browser.newPage({viewport:{width:1360,height:800}});
  page.on('pageerror',err=>{console.error(err);errors.push(err.message)});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,1800));}});
  await page.goto(pathToFileURL(process.cwd()+'/'+dir+'/render.html').href);
  for(const sample of (process.argv.length>2?process.argv.slice(2):['1-start','1-placement','4-start','2-base','3-base','1-base','1-shore','4-island'])) {
    const [id,mode]=sample.split('-');
    const info=await page.evaluate(([id,mode])=>window.frame(Number(id),mode,2.5),[id,mode]);
    console.log(sample,info);
    await page.screenshot({path:dir+'/'+sample+'.png'});
    if(errors.length)throw Error('Renderer errors occurred');
  }
}finally{await browser.close();}

