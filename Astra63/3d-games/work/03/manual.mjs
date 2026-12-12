import {chromium} from 'playwright-core'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
const before=process.argv.includes('--before'),web=server().listen(0,'127.0.0.1')
const chrome=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const url='http://127.0.0.1:'+web.address().port+'/games/03/',id=(before?'old-':'')+'manual',base='.cache/evidence/'+id
const log={browser:chrome.version(),errors:[],checks:[]}
try{
  for(const [width,height,touch] of [[568,320,true],[390,844,true],[1280,720,false],[320,568,true],[844,390,true],[667,375,false],[768,1024,true],[1024,576,false],[360,640,true],[640,360,true],[480,320,false],[740,550,true]]){
    const p=await chrome.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
    p.on('pageerror',e=>log.errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
    p.on('request',r=>{if(!r.url().startsWith(url))log.errors.push(r.url())})
    p.setDefaultTimeout(4000)
    await p.addInitScript(()=>{let q=[],t=0;window.requestAnimationFrame=f=>q.push(f)
      window.tick=()=>{t=t?t+60:performance.now();const list=q;q=[];for(const f of list)f(t)}})
    const tick=(n=1)=>p.evaluate(n=>{while(n--)window.tick()},n)
    const click=s=>touch?p.locator(s).tap():p.locator(s).click()
    const check=async stage=>{
      const status=await p.evaluate(()=>{
        const issues=[],boxes=[],cover=document.querySelector('#cover')
        for(const el of cover.querySelectorAll('article,h2,button,#copy div,#copy p,#copy section,#copy small,#copy li')){
          const b=el.getBoundingClientRect()
          if(!b.width)continue
          if(b.x<0||b.right>innerWidth||b.y<0||b.bottom>innerHeight||el.scrollWidth>el.clientWidth+1)issues.push('clip '+(el.id||el.tagName))
          if(el.tagName==='BUTTON'&&!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))issues.push('blocked '+el.id)
          if(el.tagName==='ARTICLE'||el.tagName==='SECTION')continue
          if(boxes.some(r=>r.x<b.right-.5&&r.right>b.x+.5&&r.y<b.bottom-.5&&r.bottom>b.y+.5))issues.push('overlap '+(el.id||el.tagName))
          boxes.push(b)
        }
        return {overflow:cover.scrollHeight-cover.clientHeight,issues,guide:cover.innerText}
      })
      const file=base+'-'+width+'-'+stage+'.png'
      if(!process.argv.includes('--brief'))await p.screenshot({path:file})
      log.checks.push({width,height,touch,stage,...status})
      if(status.issues.length||status.overflow)console.log(width,stage,status.overflow,status.issues)
    }
    await p.goto(url);await tick(12);await p.evaluate(()=>document.fonts.ready)
    await click('#guide');await check('guide')
    await click('#resume');await tick(12)
    if(touch)await click('#pauseBtn');else await p.keyboard.press('Escape')
    await check('pause')
    if(touch)await click('#resume');else await p.keyboard.press('Enter')
    await tick()
    assert.ok(await p.locator('#hud').isVisible())
    await p.close()
  }
  console.log('checked',log.checks.length,log.errors)
  assert.deepEqual(log.errors,[])
  if(!before)assert.ok(log.checks.every(q=>!q.issues.length&&!q.overflow&&/Journal/i.test(q.guide)&&/Hold/.test(q.guide)))
}finally{await writeFile(base+'.json',JSON.stringify(log,null,2)+'\n');await chrome.close();web.close()}
