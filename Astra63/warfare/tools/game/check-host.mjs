import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {extname,join} from 'node:path';
import {createPage} from './browser-shell.mjs';

const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.png':'image/png','.avif':'image/avif','.js':'text/javascript; charset=utf-8','.glb':'model/gltf-binary',
  '.txt':'text/plain; charset=utf-8'};

// Emulate a static host under a nested, non-ASCII subdirectory. Only the
// explicit entries from this ZIP can be served, on an ephemeral loopback port.
export async function checkHost(browser,web,entries) {
  const root='/게임 테스트/warfare/';
  const catalog=new Map(entries.map(file=>[root+file,file]));
  catalog.set(root,'index.html');
  const misses=[],served=new Set();
  const server=createServer((req,res)=>{
    let pathname;
    try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}
    catch{res.writeHead(400).end();return;}
    const file=catalog.get(pathname);
    if(!file){misses.push(pathname);res.writeHead(404).end();return;}
    served.add(file);
    res.writeHead(200,{'Content-Type':types[extname(file)],'X-Content-Type-Options':'nosniff',
      'Cache-Control':'no-store'}).end(readFileSync(join(web,file)));
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port+root;
  const {page,q,click,action,snap,check,playing}=await createPage(browser,1280,800);
  try{
    const external=[];
    const origin=new URL(url).origin;
    await page.route('**/*',async route=>{
      const request=route.request().url();
      if(request.startsWith('data:')||request.startsWith('blob:')||new URL(request).origin===origin)return route.continue();
      external.push(request);await route.abort();
    });
    await page.goto(url);
    await action('operations');await q('.op-4.locked').waitFor();await action('back','#popup');
    await click('[data-viewer]');await q('#list button').first().waitFor();
    const art=page.waitForResponse(r=>r.url().endsWith('/concepts/B-cobalt.avif'));
    await click('#art');
    assert.equal((await art).headers()['content-type'],'image/avif');
    await q('#reference').evaluate(img=>img.decode());
    await click('#close');
    const download=page.waitForEvent('download');
    await click('#glb');const model=await download;
    assert.deepEqual(readFileSync(await model.path()),readFileSync(join(web,'public/models',model.suggestedFilename())));
    await click('[data-hex="#e63c49"]');await click('a.identity');
    await action('launch');await playing();
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('#dock img')).every(el=>el.naturalWidth&&el.src.startsWith('data:image')));
    await action('quick-build');await page.keyboard.press('Enter');
    await q('#selection:not([hidden])').waitFor();
    await page.keyboard.press('Space');await action('save','#popup');await action('home','#popup');
    await page.reload();await q('[data-action="launch"]').waitFor();
    assert.match(await q('.launchMain').innerText(),/이어하기/);
    await action('launch');await playing();await q('.task.done').first().waitFor({timeout:35000});
    await snap('hosted');
    assert.deepEqual(misses,[]);assert.deepEqual(external,[]);
    for(const file of ['index.html','viewer.html','public/game.js','public/viewer.js','public/game/portrait-atlas.js'])
      assert( served.has(file),'missing HTTP request for '+file);
    check();console.log('PASS nested HTTP path, Korean subfolder, team colors, GLB bytes, build and reload',served.size,'paths');
  }catch(e){await snap('host-failure');console.error(misses);throw e;}
  finally{await page.close();server.close();server.closeAllConnections();}
}

