import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {pixels} from './png-reader.mjs'
import {capture} from './capture.mjs'
import {paints} from './src/paints.js'
import {road,drive,carState,length,format} from './src/physics.js'

const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
const report={utc:new Date().toISOString(),errors:[],runs:[],sizes:[]}
const server=await serve()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const normal={width:1280,height:720}
  const p=await browser.newPage({viewport:normal})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(()=>{
    let frame,now
    window.requestAnimationFrame=f=>{frame=f;return 1}
    window.advanceMs=ms=>{now+=ms;frame(now)}
    window.tick=n=>{
      if(!now){now=performance.now();frame(now)}
      if(n===0)frame(now)
      for(let i=0;i<n;i++){now+=100;frame(now)}
    }
  })
  const tick=n=>p.evaluate(n=>window.tick(n),n)
  const text=id=>p.textContent('#'+id)
  const shot=name=>capture(p,dir,'pace-'+name,['ghost-4','ghost-off','ghost-on'].includes(name))
  const read=()=>p.evaluate(()=>{
    const t=id=>document.getElementById(id).textContent
    return {elapsed:t('elapsed'),speed:t('kph'),best:t('pb'),live:!document.getElementById('pace').hidden?t('gap')+' '+t('relation'):null,gate:t('signal'),time:t('crossing'),diff:t('difference')}
  })
  const setup=async()=>{
    await p.goto(server.url)
    await p.evaluate(()=>document.fonts.ready)
    await tick(1)
  }
  let best=null
  const inputs={up:'ArrowUp',left:'ArrowLeft',right:'ArrowRight',hand:'Space'}
  const ms=t=>Math.round(1000*t)
  for(const variant of ['normal','slide','late','legacy']){
    // Reproduce a numeric PB recorded before traces and ghosts were introduced.
    if(variant==='legacy')await p.evaluate(()=>{
      localStorage.removeItem('orbit-rally.ember-pass.1.pace')
      localStorage.removeItem('orbit-rally.ember-pass.1.ghost1')
    })
    await setup()
    if(process.argv[3]){
      const index=paints.findIndex(c=>c[0]===process.argv[3])
      assert(index>=0)
      if(variant==='normal')for(let i=0;i<index;i++)await p.keyboard.press('ArrowRight')
      report.paint=paints[index].slice(0,2).join(' ')
      assert.equal(await text('paintName'),report.paint)
    }
    if(best)assert.equal(await text('best'),format(best.t))
    if(variant==='slide'){
      report.ghost={views:[]}
      for(const delay of [2,4,7]){
        await p.keyboard.press('Enter')
        assert(await p.isVisible('#ghost'))
        await tick(34+delay)
        await p.evaluate(()=>window.advanceMs(58.334))
        await p.keyboard.down('ArrowUp');await tick(35)
        await p.evaluate(()=>window.advanceMs(41.667))
        await p.keyboard.down('ArrowRight');await p.keyboard.down('Space');await tick(5)
        const snapshot=await read()
        assert.equal(snapshot.speed,'122')
        assert.equal(snapshot.elapsed,format(485/120+delay/10))
        const frame=await shot('ghost-'+delay)
        const view={delay:delay/10,...snapshot}
        report.ghost.views.push(view)
        if(delay===4){
          await p.keyboard.press('KeyG');await tick(0)
          assert.equal(await p.getAttribute('#ghost','aria-pressed'),'false')
          assert.equal((await read()).elapsed,snapshot.elapsed)
          const hidden=await shot('ghost-off')
          assert(!hidden.equals(frame))
          await p.locator('#ghost').dispatchEvent('click');await tick(0)
          assert.equal(await p.getAttribute('#ghost','aria-pressed'),'true')
          const shown=await shot('ghost-on')
          // MSAA on the WebGL surface may differ by one intensity step at
          // a few edges on redraw. Check all RGB pixels, plus the ghost area.
          const [original,restored,off]=[frame,shown,hidden].map(pixels)
          let changed=0,maxError=0,hiddenGhost=0
          for(let i=0;i<original.length;i+=3){
            const x=i/3%1280,y=Math.floor(i/3840)
            const error=Math.max(...[0,1,2].map(k=>Math.abs(original[i+k]-restored[i+k])))
            if(error>0)changed++
            maxError=Math.max(maxError,error)
            if(x>=600&&x<710&&y>=300&&y<412&&Math.abs(original[i+1]-off[i+1])>24)hiddenGhost++
          }
          report.ghost.pixelCheck={changed,maxError,hiddenGhost}
          assert(maxError<=1&&changed<=256&&hiddenGhost>500,JSON.stringify(report.ghost.pixelCheck))
          report.ghost.toggle=true
          await p.setViewportSize({width:390,height:844})
          await tick(0);await shot('ghost-phone')
          await p.setViewportSize(normal);await tick(1)
          await p.keyboard.up('ArrowRight');await p.keyboard.up('Space');await tick(4)
          report.ghost.boost=await read()
          assert.equal(report.ghost.boost.speed,'145')
          await shot('ghost-burst')
          await p.setViewportSize({width:390,height:844});await tick(0)
          await shot('ghost-burst-phone')
          await p.setViewportSize(normal);await tick(0)
        }
        await p.keyboard.up('ArrowRight');await p.keyboard.up('ArrowUp');await p.keyboard.up('Space')
        await setup()
      }
      assert.deepEqual(report.errors,[])
    }
    const run={variant,checks:{},cues:[]}
    if(variant==='normal')assert(!await p.isVisible('#ghost'))
    const c=carState(),keys={left:0,right:0,up:0,hand:0,down:0}
    const hold=async(key,on)=>{
      if(keys[key]===+on)return
      keys[key]=+on
      await p.keyboard[on?'down':'up'](inputs[key])
    }
    await p.keyboard.press('Enter')
    assert.equal(await p.isVisible('#ghost'),variant==='slide'||variant==='late')
    await hold('up',variant!=='late')
    await tick(35)
    const advance=n=>{for(let i=0;i<n&&c.s<length;i++)drive(c,keys,1/120)}
    advance(Math.round(Number((await text('elapsed')).slice(3))*120))
    for(let f=0;f<900&&c.s<length;f++){
      const r=road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a
      const desired=r*c.v*c.v*.39/6-1.8*c.x-.23*c.vx
      const opening=variant==='slide'&&f<41
      await hold('left',!opening&&desired< -5)
      await hold('right',opening?f>=35:desired>5)
      await hold('hand',opening&&f>=35)
      if(variant==='late')await hold('up',f>=21)
      const before=c.sector
      advance(12);await tick(1)
      if(f===39||f===50||f===68){
        const snap=run.checks[f+1]=await read()
        assert.equal(snap.elapsed,format(c.t))
        if(variant==='slide'&&f===39)await shot('slide')
        if(variant==='slide'&&f===68)await shot('leading')
        if(variant==='normal'||variant==='legacy')assert.equal(snap.live,null)
      }
      if(c.sector!==before&&before<3){
        const snap=await read()
        run.cues.push(snap)
        assert.equal(snap.time,format(c.marks[before]))
        if(variant==='legacy')assert.equal(snap.diff,'')
        else if(best){
          const diff=ms(c.marks[before])-ms(best.marks[before])
          assert.equal(snap.diff,(diff<0?'−':'+')+(Math.abs(diff)/1000).toFixed(3)+'s')
        }
        if(before===1&&best)await shot(variant+'-split')
        if(before===1&&variant==='slide'){
          report.hud=[]
          for(const [width,height] of [[390,844],[568,320],[320,568],[844,390]]){
            await p.setViewportSize({width,height});await tick(0)
            const bounds=await p.evaluate(()=>{
              const rect=el=>el.getBoundingClientRect()
              const [pace,split,progress]=['pace','cue','progress'].map(k=>rect(document.getElementById(k)))
              const overlaps=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
              return {w:innerWidth,h:innerHeight,overlap:overlaps(pace,split)||overlaps(split,progress)||overlaps(pace,progress),fits:split.left>=0&&split.right<=innerWidth}
            })
            report.hud.push(bounds)
            if(width===390||width===568)await shot('hud-'+width)
            assert(bounds.fits&&!bounds.overlap,JSON.stringify(bounds))
          }
          await p.setViewportSize(normal);await tick(0)
        }
      }
    }
    for(const key in inputs)await hold(key,false)
    assert.equal(await p.getAttribute('body','data-mode'),'finish')
    run.time=await text('final')
    assert.equal(run.time,format(c.t))
    run.board=await p.locator('#splits tr').evaluateAll(rows=>rows.map(r=>[...r.cells].map(a=>a.textContent)))
    run.title=await text('resultBest')
    run.medal=await text('modalTitle')
    run.next=await text('nextMedal')
    assert.equal(run.medal,variant==='slide'?'Platinum medal':'Gold medal')
    assert(await p.isVisible('#award'))
    if(variant==='normal')assert.match(run.next,/0.099s to Platinum/)
    if(variant==='slide')assert.equal(run.next,'All four medals earned')
    for(let i=0;i<4;i++){
      const row=run.board[i]
      assert.equal(row[2],format(c.marks[i]))
      assert.equal(row[1],format((ms(c.marks[i])-ms(c.marks[i-1]||0))/1000))
      if(variant==='legacy'&&i<3)assert.equal(row[3],'—')
      else if(best){
        const diff=ms(c.marks[i])-ms(best.marks[i])
        assert.equal(row[3],(diff<0?'−':'+')+(Math.abs(diff)/1000).toFixed(3)+'s')
      }else assert.equal(row[3],'')
    }
    if(variant==='slide'){
      assert.match(run.checks[40].live,/behind/)
      assert.match(run.checks[69].live,/ahead/)
      assert(c.t<best.t)
      await shot('record')
      for(const [width,height] of [[390,844],[844,390],[320,568],[568,320]]){
        await p.setViewportSize({width,height});await tick(1)
        const box=await p.locator('#results table').boundingBox()
        const menu=await p.locator('#menu').boundingBox()
        const bounds={width,height,box,menu}
        report.sizes.push(bounds)
        if(width===390||height===320)await shot('board-'+width)
        assert(box.x>=0&&box.x+box.width<=width&&menu.y+menu.height<=height,JSON.stringify(bounds))
      }
      await p.setViewportSize(normal)
    }
    if(variant==='late'){
      assert(c.t>best.t)
      await shot('later')
    }
    if(variant==='legacy'){
      await shot('legacy')
      assert.equal(await p.evaluate(()=>localStorage.getItem('orbit-rally.ember-pass.1.pace')),null)
      report.runs.push(run)
      continue
    }
    if(!best||c.t<best.t)best=c
    run.stored=await p.evaluate(()=>{
      const trace=localStorage.getItem('orbit-rally.ember-pass.1.pace'),data=JSON.parse(trace)
      const raw=localStorage.getItem('orbit-rally.ember-pass.1.ghost1')
      const [record,inputs]=JSON.parse(raw)
      return {points:data.length,chars:trace.length,finish:data.at(-1),replay:{chars:raw.length,events:inputs.length,record}}
    })
    assert.equal(run.stored.finish,ms(best.t))
    assert.equal(run.stored.points,1601)
    assert.equal(run.stored.replay.record,ms(best.t))
    report.runs.push(run)
    console.log(variant,run.time,run.checks[40].live,run.checks[69].live,run.board[3],run.stored)
  }
  await setup()
  report.restored=await text('best')
  assert.equal(report.restored,format(best.t))
  report.homeMedal=await text('bestCaption')
  assert.equal(report.homeMedal,'Platinum best')
  await shot('medal-home')
  await p.keyboard.press('Enter');await tick(1)
  await p.keyboard.press('KeyP')
  assert.equal(await p.locator('#limits span').allTextContents().then(list=>list.filter(Boolean).length),4)
  assert(!await p.isVisible('#award'))
  await shot('medal-pause')
  report.pauseLayout=[]
  for(const [width,height] of [[320,568],[568,320],[844,390],[390,844],[1280,720]]){
    await p.setViewportSize({width,height});await tick(0)
    const box=await p.locator('button#restart').boundingBox()
    report.pauseLayout.push({width,height,box})
    assert(box&&box.x>=0&&box.y+box.height<=height)
    if(height===320)await shot('pause-568')
  }
  await p.locator('#restart').dispatchEvent('click')
  await tick(1)
  assert.equal(await p.getAttribute('body','data-mode'),'count')
  assert((await text('goalTime')).includes('Platinum'))
  assert.deepEqual(report.errors,[])
  writeFileSync(dir+'/pace.json',JSON.stringify(report,null,2))
}finally{await browser.close();server.close()}
