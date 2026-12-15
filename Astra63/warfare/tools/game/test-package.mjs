import {checkHost} from './check-host.mjs';
import {openBrowser,createPage} from './browser-shell.mjs';
import {pathToFileURL} from 'node:url';
import {mkdirSync,copyFileSync,readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const root='.work/check-release',web=root+'/web',single=root+'/단일 파일';
mkdirSync(web,{recursive:true});
mkdirSync(single,{recursive:true});
copyFileSync('release/Warfare.html',single+'/Warfare.html');
const win=process.platform==='win32';
const entries=execFileSync(win?'tar':'unzip',[win?'-tf':'-Z1','release/Warfare-web.zip'],{encoding:'utf8'}).trim().split(/\r?\n/);
assert.equal(new Set(entries).size,entries.length);
assert(entries.includes('concepts/B-cobalt.avif'));
assert.equal(entries.filter(f=>f.startsWith('concepts/')&&f.endsWith('.avif')).length,11);
assert(!entries.some(f=>f.startsWith('concepts/')&&f.endsWith('.png')));
assert(entries.every(f=>/^[a-zA-Z0-9_.\/-]+$/.test(f)&&!f.startsWith('/')&&!f.includes('..')&&!/\.(mp4|webm|zip|json)$/i.test(f)));
if(win)execFileSync('tar',['-xf','release/Warfare-web.zip','-C',web]);
else execFileSync('unzip',['-oq','release/Warfare-web.zip','-d',web]);
for(const file of entries)assert(readFileSync(web+'/'+file).equals(readFileSync(file)),'ZIP mismatch: '+file);
console.log('PASS ZIP byte comparison for all',entries.length,'files');
assert.equal(readdirSync(web+'/public/models').length,42);
assert.equal(readdirSync(web+'/public/thumbs').length,42);
const browser=await openBrowser();
try{
  for(const [name,path] of [['single',single+'/Warfare.html'],['zip',web+'/index.html']]){
    const {page,q,action,click,check,snap,playing}=await createPage(browser,1280,720);
    const base=pathToFileURL(process.cwd()+'/'+path).href;
    const requests=new Set();
    await page.context().setOffline(true);
    page.on('request',r=>{if(!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))requests.add(r.url().split('#')[0]);});
    try {
      await page.goto(base);await q('[data-viewer]').waitFor();await snap(name+'-menu');
      await click('[data-viewer]');await q('#list button').first().waitFor();
      assert.equal(await q('#list button').count(),21);
      await click('#art');await q('#compare').waitFor();
      const sheet=await q('#reference').evaluate(async img=>{
        await img.decode();
        const type=img.src.startsWith('blob:')?(await fetch(img.src)).headers.get('content-type'):null;
        return {width:img.naturalWidth,height:img.naturalHeight,src:img.src,type};
      });
      assert.deepEqual([sheet.width,sheet.height],[1536,1024]);
      if(name==='single')assert.equal(sheet.type,'image/avif');
      else assert(sheet.src.endsWith('/concepts/B-cobalt.avif'));
      await page.waitForFunction(()=>Array.from(document.querySelectorAll('#compare img')).every(i=>i.naturalWidth>0));
      await snap(name+'-art');await click('#close');
      const ready=page.waitForEvent('download',{timeout:28000});
      await click('#glb');const glb=await ready;
      const file=readFileSync(await glb.path());
      assert.equal(file.toString('ascii',0,4),'glTF');assert.equal(file.readUInt32LE(8),file.length);
      await click('[data-hex="#e63c49"]');await click('#units');
      await page.waitForFunction(()=>Array.from(document.querySelectorAll('#list img')).every(i=>i.src.startsWith('data:image')&&i.naturalWidth));
      await click('a.identity');await q('[data-action="launch"]').waitFor();await action('launch');await playing();
      await page.waitForFunction(()=>Array.from(document.querySelectorAll('#dock img')).every(i=>i.src.startsWith('data:image')&&i.naturalWidth));
      await page.keyboard.press('KeyI');await action('planBuild');
      await page.keyboard.press('KeyR');await page.mouse.click(809,381);
      await q('.task.done').first().waitFor({timeout:40000});
      await snap(name+'-play');
      await page.keyboard.press('Space');await action('home','#popup');
      await page.reload();await q('[data-action="launch"]').waitFor();
      assert.match(await q('.launchMain').innerText(),/이어하기/);
      assert.equal([...requests].filter(r=>!r.startsWith('file:')).length,0);
      if(name==='single')assert.deepEqual([...requests],[base]);
      check();console.log('PASS offline',name,requests.size,'local files, GLB',file.length);
    }catch(e){await snap(name+'-failure');console.error(page.url(),[...requests].slice(-4));throw e;}
    finally{await page.close();}
  }
  await checkHost(browser,web,entries);
}finally{await browser.close();}
