import {browserTest} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {readFile,writeFile,readdir,stat} from 'node:fs/promises'
const tag=process.argv[2]||'model'
const day=JSON.parse(await readFile('checks/09-board.json','utf8')).planned
const root='../../public/games/05/'
const files=Object.fromEntries(await Promise.all((await readdir(root)).map(async name=>[name,(await stat(root+name)).size])))
const report={start:new Date(),files,total:Object.values(files).reduce((x,y)=>x+y),views:{}}
await browserTest(async(page,{errors,requests,loadedMs})=>{
  report.loadedMs=loadedMs
  const key=k=>page.keyboard.press(k)
  const wait=t=>page.waitForTimeout(t)
  const drag=async(button,x,y,dx,dy)=>{
    await page.mouse.move(x,y);await page.mouse.down({button})
    await page.mouse.move(x+dx,y+dy,{steps:4});await page.mouse.up({button})
    await page.mouse.move(977,320)
  }
  const zoom=async n=>{for(let i=0;i<Math.abs(n);i++){await page.mouse.wheel(0,Math.sign(n)*180);await wait(45)}}
  const output=process.argv.includes('--cache-shots')?'.cache/promo/':'checks/'
  const shot=name=>process.argv.includes('--no-shots')?undefined:page.screenshot({path:output+tag+'-'+name+'.png'})
  await page.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype,info=window.workload={calls:0,tris:0,offscreen:0}
    const bind=gl.bindFramebuffer
    let target=null
    gl.bindFramebuffer=function(mode,buffer){
      if(mode!==this.READ_FRAMEBUFFER)target=buffer
      return bind.call(this,mode,buffer)
    }
    for(const fn of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
      const draw=gl[fn]
      gl[fn]=function(...args){
        info.calls++
        if(args[0]===4){
          const count=args[fn.includes('Elements')?1:2]/3*(fn.includes('Instanced')?args.at(-1):1)
          info.tris+=count
          if(target)info.offscreen+=count
        }
        return draw.apply(this,args)
      }
    }
  })
  const sample=async(name,duration=1800)=>{
    const result=await page.evaluate(duration=>new Promise(resolve=>{
      const samples=[],w=window.workload
      let last=0,first=0
      function frame(t){
        if(!first)first=t
        if(last)samples.push([t-last,w.calls,w.tris,w.offscreen])
        last=t;w.calls=w.tris=w.offscreen=0
        if(t-first<duration)return requestAnimationFrame(frame)
        const percentile=(i,p)=>samples.map(s=>s[i]).sort((a,b)=>a-b)[Math.floor(samples.length*p)]
        const mean=i=>Math.round(samples.reduce((n,a)=>n+a[i],0)/samples.length)
        resolve({frames:samples.length,ms:+(t-first).toFixed(1),fps:+(samples.length*1000/(t-first)).toFixed(2),
          medianMs:+percentile(0,.5).toFixed(2),p95Ms:+percentile(0,.95).toFixed(2),
          meanCalls:mean(1),meanTris:mean(2),meanOffscreen:mean(3),offscreenFrames:samples.filter(a=>a[3]>0).length,
          medianCalls:percentile(1,.5),medianTris:percentile(2,.5)})
      }
      requestAnimationFrame(frame)
    }),duration)
    report.views[name]=result;console.log(name,result)
  }
  const reload=async()=>{
    await page.reload();await page.waitForSelector('#loading',{state:'detached'})
    await page.waitForFunction(()=>document.querySelector('#station').textContent.length>1)
    await wait(940)
  }
  const crew=process.argv[3]==='crew',before=tag.startsWith('before')
  if(crew){
    const dawn=JSON.parse(await readFile('checks/07-rear.json','utf8')).paid
    await page.addInitScript(({dawn,day})=>{
      const freight=sessionStorage.getItem('newShift')?dawn:day
      localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight,sound:true}))
    },{dawn,day})
  }
  await reload()
  report.renderer=await page.evaluate(()=>{
    const gl=document.querySelector('#world').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  const vapor=process.argv[3]==='vapor',boiler=process.argv[3]==='boiler'||vapor,cab=process.argv[3]==='cab'||boiler
  const wheel=process.argv[3]==='wheel'
  const receiver=wheel&&process.argv.includes('--receiver')
  if(process.argv[3]==='trackside'||cab||process.argv[3]==='gear'||wheel){
    const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
    const act=p=>page.waitForFunction(x=>document.querySelector('#action').textContent.startsWith(x),p,{timeout:18000})
    const progress=p=>page.waitForFunction(x=>parseFloat(document.querySelector('#progress').style.transform.slice(7))>=x,p,{timeout:14000})
    const orbit=(dx,dy)=>drag('right',dx<0?776:286,332,dx,dy)
    const measure=async key=>{await wait(1100);await shot(key);await sample(key)}
    const load=async f=>{
      await page.evaluate(f=>sessionStorage.setItem('viewState',JSON.stringify({freight:f,sound:true})),f)
      await reload()
    }
    await page.addInitScript(()=>localStorage.setItem('prairie-freight.game.v1',sessionStorage.getItem('viewState')))
    const farm=JSON.parse(await readFile('checks/final18-model.json','utf8')).loaded
    await load(farm)
    report.loaded=await state()
    assert.equal(report.loaded.jobs,22);assert.equal(report.loaded.amount,12)
    if(process.argv[3]==='gear'||wheel){
      if(wheel){
        await orbit(-417,-41);await zoom(-9)
        await measure('left')
        if(process.argv.includes('--repeat-left')){
          for(let i=1;i<=3;i++)await sample('left'+i,4000)
        }
        await key('f');await wait(740)
      }
      await orbit(36,-38);await zoom(-9)
      await wait(1100)
      if(!receiver&&(!wheel||!before))await shot('gear')
      await sample('gear')
      if(process.argv.includes('--repeat-side')){
        for(let i=1;i<=3;i++)await sample('side'+i,4000)
      }
      await key('Space');await act('En route')
      await progress(.116);await sample('run',3000)
      await act('Whistle');await key('b')
      await wait(310)
      if(receiver&&!process.argv.includes('--stamp')){
        await orbit(-395,-3);await wait(1060)
        await shot('left-run')
      }else if(!before)await shot('running')
      await key('f');await page.locator('[data-rate="4"]').click()
      await page.mouse.move(977,320);await act('Unload &')
      report.arrival=await state()
      assert.equal(report.arrival.cash,5424);assert.equal(report.arrival.amount,12)
      assert.equal(report.arrival.signals,1)
      await key('Space');await act('Load ');report.paid=await state()
      assert.equal(report.paid.cash,5617);assert.equal(report.paid.jobs,23)
      report.dayShaders=await page.evaluate(()=>window.programReport)
      await load(day)
      if(!before)await shot('farm')
      await sample('farm')
      await orbit(-9,-20);await zoom(-9);await wait(1100)
      if(!before&&!receiver)await shot('dusk')
      await sample('dusk')
      if(receiver){
        await page.setViewportSize({width:1920,height:1080})
        await key('f');await wait(740)
        await orbit(-392,-35);await zoom(-9)
        await measure('receiver')
      }
      if(process.argv.includes('--narrow')){
        await page.setViewportSize({width:390,height:844})
        await key('f');await wait(620)
        await drag('right',180,374,39,-35)
        await page.mouse.move(198,360);await zoom(-11)
        if(receiver){await wait(1100);await sample('narrow')}
        else await measure('narrow')
        await key('p');await act('Resume');await wait(950);await sample('held',850)
        await key('m');await page.waitForSelector('#atlas[open]');await key('3')
        await wait(1450)
        const remote=await state()
        assert.equal(remote.amount,12);assert.equal(remote.stop,0);assert.equal(remote.cash,6202)
        await key('f');await wait(1100)
        await key('p');await act('Depart');await wait(880);await sample('resumed',1200)
        const restored=await state()
        assert.equal(remote.miles,restored.miles);assert.equal(restored.amount,remote.amount)
        report.restored={stop:restored.stop,miles:restored.miles,cash:restored.cash,amount:restored.amount}
      }
      report.duskShaders=await page.evaluate(()=>window.programReport)
      report.end=new Date();report.errors=errors
      assert(requests.every(url=>url.startsWith('http://127.0.0.1:')))
      await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2),{flag:'wx'})
      return
    }
    if(vapor){
      await orbit(68,-26);await zoom(-4);await page.mouse.wheel(0,-85)
      await measure('idle')
      await key('Space');await act('En route')
      // Stop on the first real render past the fixed route marker, avoiding
      // the round trip between a Playwright wait and a second keyboard call.
      const freeze=async amount=>{
        await page.waitForFunction(p=>{
          if(parseFloat(document.querySelector('#progress').style.transform.slice(7))<p)return false
          document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',bubbles:true}))
          document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyP',bubbles:true}))
          return true
        },amount,{timeout:13000})
        await act('Resume')
        await wait(945)
        const actual=await page.evaluate(()=>parseFloat(document.querySelector('#progress').style.transform.slice(7)))
        assert(actual>=amount&&actual<amount+.01)
        ;(report.markers??=[]).push({amount,actual})
        return state()
      }
      report.launch=await freeze(.011)
      await shot('depart')
      await key('p')
      report.bridge=await freeze(.148);await shot('bridge')
      await key('p');await sample('run',1600)
      await act('Whistle');await key('b')
      await wait(330);await shot('whistle')
      await key('f');await page.locator('[data-rate="4"]').click()
      await page.mouse.move(952,320);await act('Unload &')
      report.arrival=await state();assert.equal(report.arrival.cash,5424);assert.equal(report.arrival.amount,12)
      await wait(935);await shot('arrival')
      await key('Space');await act('Load ');report.paid=await state()
      assert.equal(report.paid.cash,5617);assert.equal(report.paid.jobs,23)
      report.dayShaders=await page.evaluate(()=>window.programReport)
      if(!before){
        await load(day);await shot('farm');await sample('farm')
        await orbit(-9,-20);await zoom(-9);await measure('dusk')
        await page.setViewportSize({width:390,height:844});await key('f');await wait(600)
        await page.mouse.move(200,368);await zoom(-11);await measure('narrow')
        report.duskShaders=await page.evaluate(()=>window.programReport)
      }
      report.end=new Date();report.errors=errors
      assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
      await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
      return
    }
    if(boiler){
      await orbit(-61,4);await zoom(-9);await measure('funnel')
      await orbit(-352,5);await measure('rail')
      report.dayShaders=await page.evaluate(()=>window.programReport)
      if(!before){
        await orbit(402,6);await measure('valves')
        await orbit(51,-42)
        await key('Space');await act('En route')
        await progress(.132);await shot('riverside');await sample('riverside',1250)
        await act('Whistle');await key('b')
        await progress(.52);await key('p');await wait(650)
        report.paused=await state()
        assert.equal(report.paused.signals,1);assert.equal(report.paused.phase,'rolling')
        assert.equal(report.paused.cash,5424);assert.equal(report.paused.amount,12)
        await key('p');await key('f');await page.locator('[data-rate="4"]').click()
        await page.mouse.move(952,320);await act('Unload &')
        report.arrival=await state();assert.equal(report.arrival.cash,5424);assert.equal(report.arrival.amount,12)
        await key('Space');await act('Load ');report.paid=await state()
        assert.equal(report.paid.cash,5617);assert.equal(report.paid.jobs,23)
        await load(day);await shot('farm');await sample('farm')
        await orbit(-9,-20);await zoom(-9);await measure('dusk')
        await key('m');await page.waitForSelector('#atlas[open]');await key('3')
        await wait(1490);await key('v')
        const onMap=await state()
        assert.equal(onMap.cash,6202);assert.equal(onMap.amount,12);assert.equal(onMap.stop,0)
        await key('f');await wait(1260)
      }else await load(day)
      await page.setViewportSize({width:390,height:844});await key('f');await wait(600)
      await page.mouse.move(200,368);await zoom(-11);await measure('narrow')
      if(!before){
        await drag('right',198,290,72,-41);await wait(1100);await shot('profile')
        await drag('right',165,290,-165,32);await wait(1100);await shot('portrait-front')
        await page.setViewportSize({width:320,height:700});await key('f');await wait(500)
        await page.mouse.move(160,300);await zoom(-11);await wait(1100);await shot('small')
      }
      report.duskShaders=await page.evaluate(()=>window.programReport)
      report.end=new Date();report.errors=errors
      assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
      await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
      return
    }
    if(cab){
      // Reuse the profile and dusk views from round 19. Look back into the cab
      // from the opposite end as well, to check the open sashes and roof crown.
      await orbit(174,-46);await zoom(-9);await measure('cab')
      await orbit(58,77);await wait(1050);await shot('roof')
      if(!before){
        await orbit(-181,-70);await measure('right-close')
        await orbit(-478,3);await measure('left-close')
        await orbit(244,12);await wait(1120);await shot('number')
        await orbit(172,39);await wait(1160);await shot('valves')
        await orbit(51,-42)
      }else await orbit(-232,-31)
      await key('Space');await act('En route')
      await progress(.132);await shot('riverside');await sample('riverside',1250)
      await act('Whistle');await key('b')
      await progress(.52);await key('p');await wait(650)
      report.paused=await state()
      assert.equal(report.paused.signals,1);assert.equal(report.paused.phase,'rolling')
      assert.equal(report.paused.cash,5424);assert.equal(report.paused.amount,12)
      await key('p');await key('f');await page.locator('[data-rate="4"]').click()
      await page.mouse.move(952,320);await act('Unload &')
      report.arrival=await state();assert.equal(report.arrival.cash,5424);assert.equal(report.arrival.amount,12)
      await key('Space');await act('Load ');report.paid=await state()
      assert.equal(report.paid.cash,5617);assert.equal(report.paid.jobs,23)
      await load(day)
      if(!before){
        await shot('farm');await sample('farm')
        await orbit(-9,-20);await zoom(-9);await measure('dusk')
        await orbit(183,-26)
      }else{await orbit(174,-46);await zoom(-9)}
      await measure('lantern')
      if(!before){
        await key('m');await page.waitForSelector('#atlas[open]');await key('3')
        await wait(1490);await key('v')
        const onMap=await state()
        assert.equal(onMap.cash,6202);assert.equal(onMap.amount,12);assert.equal(onMap.stop,0)
        await key('f');await wait(1330)
        await page.setViewportSize({width:390,height:844});await key('f');await wait(600)
        await page.mouse.move(200,368);await zoom(-11);await wait(1060);await shot('narrow')
      }
      report.end=new Date();report.errors=errors
      assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
      await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
      return
    }
    await orbit(51,-39);await zoom(-5);await page.mouse.wheel(0,-84)
    await measure('right')
    await orbit(-478,3);await measure('left')
    if(!before){
      await zoom(-3);await measure('left-close')
      await orbit(478,-3);await measure('right-close')
      await orbit(-62,54);await wait(935);await shot('valves')
      await orbit(51,-42)
    }
    await key('Space');await act('En route')
    await progress(.132);await shot('riverside');await sample('riverside',1250)
    await act('Whistle');await key('b')
    if(!before){await zoom(1);await page.mouse.wheel(0,116)}
    await orbit(before?28:-439,before?42:33)
    await progress(.522);await key('p');await wait(1120);await shot('wire');await sample('wire',1300)
    report.paused=await state()
    assert.equal(report.paused.phase,'rolling');assert.equal(report.paused.signals,1)
    assert.equal(report.paused.amount,12);assert.equal(report.paused.cash,5424)
    await key('p');await key('f');await page.locator('[data-rate="4"]').click()
    await page.mouse.move(952,320);await act('Unload &')
    report.arrival=await state();assert.equal(report.arrival.cash,5424);assert.equal(report.arrival.amount,12)
    await key('Space');await act('Load ');report.paid=await state()
    assert.equal(report.paid.cash,5617);assert.equal(report.paid.jobs,23)
    if(!before){
      await load(day);await shot('farm');await sample('farm')
      await orbit(-9,-20);await zoom(-9);await measure('dusk')
      await orbit(-185,0);await wait(1080);await shot('nose')
      await key('m');await page.waitForSelector('#atlas[open]');await key('3')
      await wait(1490);await shot('mine')
      await key('v');assert.equal((await state()).cash,6202);assert.equal((await state()).amount,12)
      await key('f');await wait(1330)
      await page.setViewportSize({width:390,height:844});await key('f');await wait(600)
      await page.mouse.move(200,368);await zoom(-11);await wait(1060);await shot('narrow')
    }
    report.end=new Date();report.errors=errors
    assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
    await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
    return
  }
  if(process.argv[3]==='express'){
    const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
    const speed=async n=>{await page.locator('[data-rate="'+n+'"]').click();await page.mouse.move(976,279)}
    const act=p=>page.waitForFunction(x=>document.querySelector('#action').textContent.startsWith(x),p,{timeout:19000})
    const resume=async f=>{
      await page.evaluate(f=>sessionStorage.setItem('express-save',JSON.stringify({freight:f,sound:true})),f)
      await reload()
    }
    await page.addInitScript(()=>{
      const save=sessionStorage.getItem('express-save')
      if(save)localStorage.setItem('prairie-freight.game.v1',save)
    })
    const broadside=async label=>{
      await drag('right',681,350,51,-39);await zoom(-7);await wait(1120)
      await shot(label);await sample(label)
    }
    // Use a completed Blackridge shipment to earn the afternoon farm view.
    // Preserve the exact loaded snapshot so every subsequent comparison is repeatable.
    if(before){
      const mine=JSON.parse(await readFile('checks/final14-model.json','utf8')).paid
      await resume(mine);await speed(4);await page.locator('[data-hops="2"]').first().click()
      await key('Space');await act('Depart')
      report.mine=await state()
      assert.equal(report.mine.amount,12);assert.equal(report.mine.hops,2)
      await key('Space');await act('En route');await act('Unload &')
      assert.equal((await state()).cash,4908)
      await key('Space');await act('Load ');await speed(1)
      await key('Space');await act('Depart')
      report.loaded=await state()
      assert.equal(report.loaded.stop,0);assert.equal(report.loaded.cash,5424)
      assert.equal(report.loaded.jobs,22);assert.equal(report.loaded.amount,12)
      await wait(2550)
    }else{
      report.loaded=JSON.parse(await readFile('checks/before18-model.json','utf8')).loaded
      await resume(report.loaded)
    }
    assert.equal((await state()).upgrades,7)
    await broadside('express')
    await drag('right',662,351,-62,71);await wait(1010);await shot('dome');await sample('dome')
    await drag('right',662,351,31,-53);await wait(970)
    await key('Space');await act('En route')
    await page.waitForFunction(()=>parseFloat(document.querySelector('#progress').style.transform.slice(7))>=.136)
    await shot('rolling');await sample('rolling')
    await act('Whistle');await key('b');await wait(358);await shot('whistle')
    if(!before){
      await drag('right',795,314,-438,54);await wait(925)
      await shot('receiver')
      await wait(1100);await shot('opposite')
      await drag('right',249,314,438,-54);await wait(750)
    }
    await speed(4);await act('Unload &')
    if(!before){await wait(359);await shot('chime')}
    report.arrival=await state();assert.equal(report.arrival.cash,5424);assert.equal(report.arrival.amount,12)
    assert.equal(report.arrival.signals,1)
    await key('Space');await act('Load ');report.paid=await state()
    assert.equal(report.paid.cash,5617);assert.equal(report.paid.jobs,23)
    await resume(day)
    assert.equal((await state()).jobs,28)
    if(!before){await shot('farm');await sample('farm')}
    await broadside('dusk')
    report.end=new Date();report.errors=errors
    assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
    await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
    return
  }
  if(process.argv[3]==='front'){
    const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
    const act=p=>page.waitForFunction(x=>document.querySelector('#action').textContent.startsWith(x),p,{timeout:18000})
    const speed=async n=>{await page.locator('[data-rate="'+n+'"]').click();await page.mouse.move(901,285)}
    const distance=p=>page.waitForFunction(x=>parseFloat(document.querySelector('#progress').style.transform.slice(7))>=x,p,{timeout:16000})
    report.trips=[]
    for(const night of [false,true]){
      if(night){
        await page.addInitScript(f=>localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true})),day)
        await reload()
        if(!before){await shot('farm');await sample('farm')}
      }
      const prefix=night?'night':'day'
      await drag('right',683,390,-45,-20);await zoom(-7);await wait(1240)
      await shot(prefix+'-head');await sample(prefix+'-head')
      await drag('right',674,380,-151,-12);await wait(1100)
      await shot(prefix+'-plate');await sample(prefix+'-plate')
      await drag('right',652,390,126,13);await wait(760)
      if(!night){await key('Space');await act('Depart')}
      const loaded=await state()
      assert.equal(loaded.amount,night?12:8);assert.equal(loaded.stop,0)
      await key('Space');await act('En route')
      await distance(.13);await shot(prefix+'-run');await sample(prefix+'-run')
      await key('f');await speed(4);await act('Whistle');await key('b')
      await act('Unload &');const arrival=await state()
      assert.equal(arrival.cash,loaded.cash);assert.equal(arrival.amount,loaded.amount)
      assert.equal(arrival.signals,1)
      await key('Space');await act('Load ');const paid=await state()
      assert.equal(paid.jobs,loaded.jobs+1);assert.equal(paid.cash,loaded.cash+loaded.amount*14+25)
      report.trips.push({prefix,units:loaded.amount,prior:loaded.cash,arrival:arrival.cash,signals:arrival.signals,paid:paid.cash,jobs:paid.jobs})
    }
    report.end=new Date();report.errors=errors
    assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
    await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
    return
  }
  if(process.argv[3]==='drawbar'){
    const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
    const act=name=>page.waitForFunction(n=>document.querySelector('#action').textContent.startsWith(n),name,{timeout:18000})
    const speed=n=>page.locator('[data-rate="'+n+'"]').click()
    const progress=p=>page.waitForFunction(v=>parseFloat(document.querySelector('#progress').style.transform.slice(7))>=v,p,{timeout:16000})
    const cab=async(name,x,y)=>{
      await drag('left',710,391,x,y)
      await drag('right',534,349,185,-43);await zoom(-7);await wait(1310)
      await shot(name);await sample(name)
    }
    await cab('cab',-107,-83)
    await key('f');await wait(720)
    await drag('left',710,391,-86,-93)
    await drag('right',534,349,74,-83)
    await zoom(-7);await wait(1240);await shot('feed');await sample('feed')
    await key('f');await wait(720)
    report.trips=[]
    for(let i=0;i<4;i++){
      await speed(4);await key('Space');await act('Depart')
      const loaded=await state()
      assert.equal(loaded.amount,8);assert.equal(loaded.stop,i)
      await key('Space');await act('En route')
      if(i===3){
        await progress(.217);await speed(1);await page.mouse.move(835,313)
        await wait(240);await shot('turning');await sample('turning')
        await progress(.39);await key('p');await wait(700)
        report.curve=await state()
        assert.equal(report.curve.phase,'rolling')
        assert.equal(report.curve.amount,8);assert.equal(report.curve.cash,632)
        await drag('left',719,387,-44,-66)
        await drag('right',525,384,115,68);await zoom(-5);await wait(1160)
        await shot('bend')
        await key('f');await wait(630);await key('p');await speed(4)
      }
      await act('Unload &')
      const arrival=await state()
      assert.equal(arrival.cash,loaded.cash);assert.equal(arrival.amount,loaded.amount)
      await key('Space');await act('Load ');const paid=await state()
      assert.equal(paid.cash,loaded.cash+8*[14,16,19,22][i]);assert.equal(paid.jobs,i+1)
      report.trips.push({from:i,units:loaded.amount,cash:paid.cash})
    }
    await page.addInitScript(f=>localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true})),day)
    await reload()
    if(!before){await shot('farm');await sample('farm')}
    await cab('evening',-212,-131)
    report.end=new Date();report.errors=errors
    assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
    await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
    return
  }
  if(process.argv[3]==='cargo'){
    const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
    const act=name=>page.waitForFunction(n=>document.querySelector('#action').textContent.startsWith(n),name,{timeout:18000})
    const speed=n=>page.locator('[data-rate="'+n+'"]').click()
    const goods=['grain','mail','coal','tools']
    report.trips=[]
    for(const [i,kind] of goods.entries()){
      const start=await state()
      assert.equal(start.stop,i)
      await key('Space');await act('Depart')
      const loaded=await state()
      assert.equal(loaded.amount,8)
      await drag('left',782,404,121,15)
      await drag('right',690,378,155,17)
      await zoom(-7);await wait(1250);await shot(kind);await sample(kind)
      await key('f');await wait(520);await speed(4);await key('Space')
      if(i===0){
        await page.waitForFunction(()=>parseFloat(document.querySelector('#progress').style.transform.slice(7))>.3)
        await speed(1);await page.mouse.move(854,270);await wait(490)
        await shot('haul');await sample('haul')
        await speed(4)
      }
      await act('Unload &')
      const arrival=await state()
      assert.equal(arrival.cash,start.cash);assert.equal(arrival.amount,8)
      await key('Space');await act('Load ');await speed(1)
      const paid=await state()
      assert.equal(paid.cash,start.cash+8*[14,16,19,22][i])
      assert.equal(paid.jobs,i+1);assert.equal(paid.stop,(i+1)%4)
      report.trips.push({kind,amount:loaded.amount,cashBefore:arrival.cash,cashAfter:paid.cash})
    }
    await page.addInitScript(f=>localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true})),day)
    await reload()
    if(!before){await shot('farm');await sample('farm')}
    await key('t');await wait(2520)
    await shot('tail');await sample('tail')
    if(!before){
      await page.mouse.move(761,333);await zoom(-4);await wait(1210);await shot('zoom')
      await page.setViewportSize({width:390,height:844});await wait(860)
      await page.mouse.move(198,306);await zoom(-6);await wait(1210);await shot('zoom-mobile')
    }
    report.end=new Date();report.errors=errors
    assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
    await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
    return
  }
  if(crew){
    const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
    const act=name=>page.waitForFunction(n=>document.querySelector('#action').textContent.startsWith(n),name,{timeout:18000})
    assert.equal((await state()).caboose,1)
    if(!before){await shot('farm');await sample('farm')}
    await drag('left',605,376,347,96)
    await drag('right',538,355,209,-44)
    await zoom(-7);await wait(1270);await shot('rear');await sample('rear')
    await key('t');await wait(1800);await shot('watch');await sample('watch')
    await page.evaluate(()=>sessionStorage.setItem('newShift','yes'))
    await reload();await act('Load ')
    const prior=report.prior=await state()
    await key('c');await page.locator('[data-rate="4"]').click();await key('Space');await act('Depart')
    report.loaded=await state()
    assert.equal(report.loaded.hops,2);assert.equal(report.loaded.caboose,1)
    await key('t');await wait(1520);await key('Space')
    await page.waitForFunction(()=>parseFloat(document.querySelector('#progress').style.transform.slice(7))>.51)
    await page.locator('[data-rate="1"]').click();await page.mouse.move(891,374)
    await wait(800);await shot('running');await sample('running')
    await page.locator('[data-rate="4"]').click()
    await act('Unload &')
    report.arrived=await state()
    assert.equal(report.arrived.cash,prior.cash);assert.equal(report.arrived.amount,report.loaded.amount)
    const fee=Number((await page.locator('#fare').textContent()).slice(2))
    await key('Space');await act('Load ');report.paid=await state()
    assert.equal(report.paid.cash,prior.cash+fee);assert.equal(report.paid.jobs,21)
    assert.equal(report.paid.stop,2);assert.equal(report.paid.caboose,1)
    await key('f');await wait(1620)
    await drag('left',605,376,347,97);await drag('right',538,355,210,-43)
    await zoom(-7);await wait(1260);await shot('sun');await sample('sun')
    report.end=new Date();report.errors=errors
    assert(requests.every(u=>u.startsWith('http://127.0.0.1:')))
    await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
    return
  }else if(process.argv[3]==='stock'){
    await drag('left',782,404,-9,-55)
    await drag('right',690,378,126,-39)
    await zoom(-7);await wait(1170)
    await shot('tender');await sample('tender')
    await key('f');await wait(880)
    await drag('left',782,404,90,-10)
    await drag('right',690,378,40,-38)
    await zoom(-7);await wait(1170);await shot('freight')
    await key('Space');await page.waitForFunction(()=>document.querySelector('#action').textContent.startsWith('Depart'))
    await wait(360);await shot('loaded')
    if(tag.startsWith('before')){
      report.end=new Date();report.errors=errors
      await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
      return
    }
    await key('f');await wait(460);await key('Space')
    await page.locator('[data-rate="4"]').click()
    await page.waitForFunction(()=>Number(document.querySelector('#progress').style.transform.slice(7,-1))>=.627)
    await key('p');await key('v');await wait(685)
    report.curve=await page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
    assert.equal(report.curve.phase,'rolling');assert.equal(report.curve.amount,8);assert.equal(report.curve.cash,240)
    assert(report.curve.fraction>=.62&&report.curve.fraction<.68)
    await drag('left',782,404,92,-7);await drag('right',690,378,123,25)
    await zoom(-4);await wait(1320);await shot('curve')
    await page.addInitScript(()=>{
      if(!sessionStorage.getItem('stockChecked')){
        localStorage.removeItem('prairie-freight.game.v1');sessionStorage.setItem('stockChecked','yes')
      }
    })
    await reload()
  }else if(process.argv[3]==='depot'){
    await drag('left',782,404,-235,-30)
    await drag('right',690,378,0,-25)
    await zoom(-1);await page.mouse.wheel(0,-92);await wait(1200)
    await shot('water');await sample('water')
    await key('f');await wait(860)
    await drag('left',782,404,-379,42)
    await drag('right',690,378,12,16)
    await zoom(-3);await wait(1200);await shot('tank')
    await key('f');await wait(850)
    await drag('left',633,404,222,290)
    await zoom(-2);await wait(1200);await shot('grove')
    await key('3');await wait(2800);await shot('mine');await sample('mine')
    await key('f');await wait(1580)
    if(tag.startsWith('before')){
      report.end=new Date();report.errors=errors
      await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
      return
    }
  }
  await shot('wide');await sample('wide')
  await drag('left',782,404,-165,-136)
  await drag('right',692,390,-18,-60)
  await zoom(-7);await wait(1250)
  await shot('engine');await sample('engine')
  await drag('right',692,390,-77,24);await wait(940);await shot('front')
  await key('f');await wait(800);await key('Space')
  await page.waitForFunction(()=>document.querySelector('#action').textContent.startsWith('Depart'))
  await key('Space');await wait(950);await zoom(-7);await wait(1100)
  await shot('tracking');await sample('tracking')
  await key('v')
  report.train=await page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  assert.equal(report.train.phase,'rolling')
  assert.equal(report.train.cash,240);assert.equal(report.train.amount,8)
  await page.evaluate(f=>localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true})),day)
  await page.addInitScript(f=>localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true})),day)
  await reload();await shot('farm');await sample('farm')
  await zoom(-7);await wait(1140);await shot('dusk')
  report.end=new Date();report.errors=errors
  assert(requests.every(url=>url.startsWith('http://127.0.0.1:')))
  await writeFile('checks/'+tag+'-model.json',JSON.stringify(report,null,2))
})
