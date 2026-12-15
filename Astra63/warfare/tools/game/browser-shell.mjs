import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';

export const gameUrl=pathToFileURL(process.cwd()+'/index.html').href;
export const out=process.env.TEST_OUTPUT||'.work/game';
export async function openBrowser() {
  mkdirSync(out,{recursive:true});
  return chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling']});
}
export async function createPage(browser,width=1440,height=900,more={}) {
  const errors=[];
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',...more});
  page.setDefaultTimeout(15000);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,1250))});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,1200))}});
  page.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ERR_ABORTED'))errors.push(r.url())});
  const q=s=>page.locator(s);
  const click=s=>q(s).first().click();
  const action=(name,scope='')=>click(scope+' [data-action="'+name+'"]');
  const snap=async name=>{
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].filter(el=>el.getClientRects().length).map(el=>el.decode().catch(()=>{})));
    });
    await page.screenshot({path:out+'/'+name+'.png',animations:'disabled',timeout:30000});
    console.log(name);
  };
  const check=()=>assert.deepEqual(errors,[]);
  const load=async()=>page.goto(gameUrl);
  const playing=async()=>{
    await q('#game').waitFor({state:'visible'});
    await q('#loading').waitFor({state:'hidden'});
    await q('#credits').waitFor({state:'visible'});
  };
  return {page,q,click,action,snap,check,load,errors,playing};
}

