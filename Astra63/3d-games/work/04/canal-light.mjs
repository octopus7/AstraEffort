// Chrome, one saved player pose. Measure the real stereo outputs of the individual sounds.
import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const old=process.argv.includes('--old'),preview=process.argv.includes('--preview')
const dir=preview?'.cache/sky-test':old?'survey/old035':'survey/petal035'
const pose=[2.6,-28.08,-.097,.219,false]
const {page,errors,close}=await openGame(false,{preview,setup:page=>page.addInitScript(p=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify(p)),pose)})
try{
  await mkdir(dir,{recursive:true})
  assert.equal(await page.locator('#start').textContent(),'Resume walk')
  await page.click('#start')
  await page.waitForFunction(()=>walkTest.audio.railState?.center>8)
  await page.evaluate(()=>{
    const a=walkTest.audio,c=a.ctx,burst=a.burst.bind(a)
    const meter=channel=>{const m=c.createAnalyser();m.fftSize=2048;return m}
    const music=meter()
    a.master.connect(music)
    const arr=new Float32Array(2048)
    const power=m=>{m.getFloatTimeDomainData(arr);let sum=0;for(const v of arr)sum+=v*v;return Math.sqrt(sum/arr.length)}
    window.level=()=>power(music)
    window.notes=[]
    a.burst=function(node,t,f,v,life,...rest){
      if(f===157&&life===1.51){
        const split=c.createChannelSplitter(2),m=[meter(),meter()]
        node.connect(split);m.forEach((a,i)=>split.connect(a,i))
        const note={t,v,boat:a.railState.boat},s=[0,0]
        notes.push(note)
        const poll=setInterval(()=>{
          s[0]+=power(m[0])**2;s[1]+=power(m[1])**2
          note.pan=node.pan.value
          note.rightDb=10*Math.log10((s[1]+1e-15)/(s[0]+1e-15))
          note.signal=Math.sqrt(s[0]+s[1])
          if(c.currentTime>t+.6){clearInterval(poll);node.disconnect(split)}
        },18)
      }
      return burst(node,t,f,v,life,...rest)
    }
  })
  await page.waitForFunction(()=>walkTest.audio.railState.boat>4.67)
  const state=await page.evaluate(()=>({p:walkTest.p,x:walkTest.audio.railState.boat,frame:walkTest.frame}))
  const png=await page.screenshot()
  state.xEnd=await page.evaluate(()=>walkTest.audio.railState.boat)
  console.log('Pose',state)
  for(const [i,key] of ['x','z','yaw','pitch'].entries())assert(Math.abs(state.p[key]-pose[i])<.001)
  await writeFile(dir+'/sky.png',png,{flag:preview?'w':'wx'})
  await page.waitForFunction(()=>walkTest.audio.railState.boat>9.63)
  state.notes=await page.evaluate(()=>notes)
  if(old)assert.equal(state.notes.length,0)
  else{
    assert.equal(state.notes.length,4)
    assert(state.notes[0].rightDb< -1&&state.notes[3].rightDb>1)
    assert(state.notes.every(n=>n.signal>.001))
  }
  state.raw=await page.evaluate(()=>level())
  await page.keyboard.press('m')
  await page.waitForTimeout(660)
  state.mute=await page.evaluate(()=>level())
  await page.keyboard.press('m')
  await page.keyboard.down('a')
  await page.waitForTimeout(990)
  await page.keyboard.up('a')
  state.end=await page.evaluate(()=>({level:level(),p:walkTest.p,steps:walkTest.audio.count}))
  console.log(state)
  assert(state.mute<1e-5&&state.raw>.0001&&state.end.level>.0001&&state.end.steps>0)
  assert.deepEqual(errors,[])
  await writeFile(dir+'/test.json',JSON.stringify({...state,errors},null,2),{flag:preview?'w':'wx'})
}finally{await close()}
