// Capture actual inspector frames at their native timing. Requires Chrome and FFmpeg.
import { chromium } from 'playwright-core'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { unzipSync } from 'fflate'
import assert from 'node:assert/strict'

const {version}=JSON.parse(readFileSync('package.json','utf8'))
const {clips}=JSON.parse(new TextDecoder().decode(unzipSync(readFileSync('MotionLab-v'+version+'-animations.zip'))['motions.json']))
const modern=process.argv.includes('--modern')
const playlist=modern
  ?['W032','W031','W073','W074','W075','W076','W077','W078','W079','W080',
    'W065','W067','W068','W069','W070','W071','W072','W066',
    ...clips.filter(c=>c.actors===2 && c.code>='W129').map(c=>c.code)]
  :['M001','M090','M008','M122','M175','W002','W011','W019','W025','W028']
if(modern)assert.deepEqual([...playlist].sort(),clips.filter(c=>c.sourceTheme==='modern'&&c.actors===2).map(c=>c.code))
const fps=30
const out=modern?'Screenshots/modern-duo-v1.2.mp4':'Screenshots/preview.mp4'
mkdirSync('Screenshots',{recursive:true})
mkdirSync('.qa/reel',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-an','-pix_fmt','yuv420p','-vcodec','libx264','-preset','fast','-crf','16','-movflags','+faststart',out],{windowsHide:true,stdio:['pipe','inherit','inherit']})
const finish=once(encoder,'exit')
let count=0
try{
  const p=await browser.newPage({locale:'ko-KR',viewport:{width:1440,height:960},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(resolve('dist/index.html')).href+(modern?'?group=duo&original=1':'?theme=all'))
  await p.locator('canvas[data-drawn]').first().waitFor()
  await p.evaluate(()=>document.fonts.ready)
  await p.addStyleTag({content:modern?'dialog{width:954px}.viewport{height:660px}':'dialog{width:1282px}.viewport{height:720px}'})
  for(const [i,code] of playlist.entries()){
    const clip=clips.find(c=>c.code===code)
    const n=Math.round(clip.duration*fps)
    const card=p.locator('.card').filter({hasText:code})
    await card.locator('.open').click()
    await p.locator('dialog canvas[data-drawn]').waitFor()
    assert.equal(await p.locator('dialog h2').textContent(),clip.title)
    await p.evaluate(async({clip,i,total})=>{
      const canvas=document.createElement('canvas')
      canvas.width=1280;canvas.height=720
      const ctx=canvas.getContext('2d',{alpha:false})
      const source=document.querySelector('dialog canvas')
      const range=document.querySelector('.timeline input')
      const warm=clip.theme==='fantasy'
      const color=warm?'#edc78e':'#91dac5'
      const font='"Pretendard Variable",sans-serif'
      await document.fonts.load('700 23px Cinzel')
      window.captureFrame=async t=>{
        range.value=t
        range.dispatchEvent(new Event('input',{bubbles:true}))
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
        const bg=ctx.createRadialGradient(640,288,0,640,300,755)
        bg.addColorStop(0,getComputedStyle(source).getPropertyValue('--sky').trim()||'#314355')
        bg.addColorStop(1,'#0b1019')
        ctx.fillStyle='#141c28'
        ctx.fillRect(0,0,1280,720)
        ctx.fillStyle=bg
        ctx.fillRect(0,0,1280,720)
        if(clip.actors===2){
          ctx.drawImage(source,328,0,952,660)
          const panel=ctx.createLinearGradient(0,0,405,0)
          panel.addColorStop(0,'#0d1420')
          panel.addColorStop(.805,'#101925')
          panel.addColorStop(1,'rgba(16,25,37,0)')
          ctx.fillStyle=panel
          ctx.fillRect(0,0,405,720)
          ctx.textAlign='left'
          ctx.font='600 17px '+font
          for(const [k,role] of ['대원',clip.partner].entries()){
            ctx.fillStyle=k?'#86c8f2':'#abb688'
            ctx.beginPath()
            ctx.arc(51,250+k*31,5,0,Math.PI*2)
            ctx.fill()
            ctx.fillStyle='#c2d1db'
            ctx.fillText(role,69,256+k*31)
          }
          for(const [k,marker] of clip.markers.entries()){
            const active=marker.time<=t*clip.duration&&(!clip.markers[k+1]||clip.markers[k+1].time>t*clip.duration)
            ctx.fillStyle=active?color:'#718299'
            ctx.font='500 15px monospace'
            ctx.fillText(marker.time.toFixed(2),44,390+k*35)
            ctx.font=(active?'700':'500')+' 18px '+font
            ctx.fillText(marker.label,103,390+k*35)
          }
        }else ctx.drawImage(source,0,0,1280,720)
        const shade=ctx.createLinearGradient(0,642,0,720)
        shade.addColorStop(0,'rgba(8,13,22,0)')
        shade.addColorStop(1,'rgba(8,13,22,.87)')
        ctx.fillStyle=shade
        ctx.fillRect(0,642,1280,78)
        ctx.textAlign='left'
        ctx.fillStyle=color
        ctx.font='700 23px Cinzel,serif'
        ctx.fillText('MotionLab',44,55)
        ctx.fillRect(44,78,42,2)
        ctx.font='650 17px '+font
        ctx.fillText((warm?'판타지':'현대전')+'    /    '+clip.label+(clip.actors===2?'    /    2인':''),44,115)
        ctx.fillStyle='#f6f7fc'
        ctx.font='700 36px '+font
        ctx.fillText(clip.title,42,165,335)
        ctx.fillStyle='#bfcbda'
        ctx.font='500 19px '+font
        ctx.fillText(clip.en,44,197,327)
        ctx.textAlign='right'
        ctx.font='650 19px monospace'
        ctx.fillStyle=color
        ctx.fillText(clip.code,1236,55)
        ctx.textAlign='left'
        ctx.font='650 18px '+font
        ctx.fillText(clip.actors===2?(i+1)+' / '+total:clip.markers.filter(m=>m.time<=t*clip.duration).at(-1)?.label??'',44,670)
        ctx.textAlign='right'
        ctx.fillStyle='#becad7'
        ctx.font='500 17px monospace'
        ctx.fillText((t*clip.duration).toFixed(2)+' / '+clip.duration.toFixed(2)+' s',1236,670)
        const w=(1192-8*(total-1))/total
        for(let k=0;k<total;k++){
          const x=44+(w+8)*k
          ctx.fillStyle=k<i?'#9cadc0':'#354150'
          ctx.fillRect(x,692,w,4)
          if(k===i){ctx.fillStyle=color;ctx.fillRect(x,692,w*t,4)}
        }
        return canvas.toDataURL('image/jpeg',.965).split(',')[1]
      }
    },{clip,i,total:playlist.length})
    for(let k=0;k<n;k++){
      const data=Buffer.from(await p.evaluate(t=>window.captureFrame(t),k/n),'base64')
      if(k===Math.round(n*.51))writeFileSync('.qa/reel/'+code+'.jpg',data)
      if(!encoder.stdin.write(data))await once(encoder.stdin,'drain')
      count++
    }
    await p.keyboard.press('Escape')
    await p.locator('dialog').waitFor({state:'detached'})
    console.log(code,clip.title,n,count)
  }
  assert.deepEqual(errors,[])
}finally{
  encoder.stdin.end()
  await browser.close()
}
assert.equal((await finish)[0],0)
console.log(out,count,'frames',count/fps,'seconds')
