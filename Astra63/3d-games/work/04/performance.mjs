import {openGame} from './browser.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const name=process.argv[2]||'draft'
const {page,errors,close}=await openGame()
const results=[]
const crossing=process.argv.includes('--boat')?[['ferry',4.673,-28.115,.369,.118],['stern',12.936,-27.81,.878,-.01]]:[]
const more=process.argv.includes('--drains')?[['drain',-.476,13.515,.053,-.948],['inlet',-.59,12.589,.01,-1.346]]:[]
if(process.argv.includes('--vinyl'))more.push(['vinyl',-7.05,-4.69,-.046,.092],['window',-6.59,-5.59,.055,-.108])
if(process.argv.includes('--bouquet'))more.push(['florist',-13.31,-4.05,-.048,-.05],['leaf',-12.14,-6.08,.213,-.479])
if(process.argv.includes('--tea'))more.push(['teahouse',-29.071,1.82,1.578,-.063],['teapot',-30.04,1.834,1.574,-.151])
if(process.argv.includes('--glass'))more.push(['glass',-29.249,-27.078,1.571,.048],['bell',-30.713,-27.103,1.571,.294])
if(process.argv.includes('--chef'))more.push(['noodles',6.24,-23.365,Math.PI,.061],['kitchen',4.35,-25.23,-2.65,.162])
if(process.argv.includes('--quay'))more.push(['floats',-1.335,-28.018,-.005,-.2877],['floatSide',-1.335,-28.018,-.953,-.122])
if(process.argv.includes('--boxes'))more.push(['whale',28.799,-14.5,1.57,.215],['porthole',29.703,-16.037,2.042,.063],['dusk',29.845,5.092,1.193,.072],['gallery',29.14,10.992,-.031,.012])
if(process.argv.includes('--fox'))more.push(['westAlley',-1.943,-1.737,1.072,-.154],['crosswalk',.05,-.551,0,-.207],['eastAlley',11.721,-1.954,1.185,-.177])
if(process.argv.includes('--carp'))more.push(['carp',-.04,11.85,.016,.869],['return',-.09,1.849,3.14,.818])
if(process.argv.includes('--pond'))more.push(['pond',-8.161,24.038,3.128,-.237],['frog',-8.812,25.72,Math.PI,-.23])
try{
  await page.click('#start')
  await page.waitForTimeout(635)
  for(const [spot,x,z,yaw,pitch] of [['entry',-.34,16.07,.053,.059],['arcade',1.848,3.456,-Math.PI/2,.059],['water',-.3,-26.36,-1.54,.059],...crossing,['canal',-.2,-25.93,-.402,.341],['shrine',.15,22.57,3.1,.295],['center',0,-4,2.05,.1],['gate',.01,16.17,3.142,.19],['lanterns',20.856,25.151,1.591,.152],['pier',26.716,-4.212,-1.554,.381],['deck',28.619,17.866,.043,.134],['market',-28.672,-22.814,3.193,.22],['fish',-28.625,-3.899,1.566,.098],...more].filter(([id])=>process.argv.includes('--street-check')?['canal','shrine','center','gate','pier'].includes(id):!process.argv.includes('--recheck')||['bell','noodles','kitchen','floatSide'].includes(id))){
    const stats=await page.evaluate(async([x,z,yaw,pitch])=>{
      Object.assign(walkTest.p,{x,z,yaw,pitch})
      const stamps=[],first=walkTest.audio.railState?.boat
      for(let i=0;i<144;i++)stamps.push(await new Promise(r=>requestAnimationFrame(r)))
      const a=stamps.slice(24).map((t,i)=>t-stamps[i+23]).sort((a,b)=>a-b)
      const canvas=document.getElementById('view')
      return {boatX:[first,walkTest.audio.railState?.boat],meanFps:Math.round(1200000/(stamps.at(-1)-stamps[23]))/10,medianMs:+a[60].toFixed(2),p95Ms:+a[113].toFixed(2),over33:a.filter(v=>v>33.4).length,canvas:[canvas.width,canvas.height],frames:a.length}
    },[x,z,yaw,pitch])
    results.push({spot,...stats})
    console.log(spot,stats)
  }
  if(process.argv.includes('--tracks')){
    await page.evaluate(()=>Object.assign(walkTest.p,{x:-.34,z:16.07,yaw:.053,pitch:-1.12}))
    await page.keyboard.press('c')
    await page.waitForTimeout(592)
    await page.keyboard.down('s')
    const run=await page.evaluate(async()=>{
      const f=[],landings=[]
      for(let i=0;i<361;i++){
        f.push(await new Promise(requestAnimationFrame))
        const a=walkTest.audio
        if(a.count>landings.length)landings.push(a.surface)
      }
      const ms=f.slice(1).map((v,i)=>v-f[i]).sort((a,b)=>a-b)
      return {spot:'walking',frames:360,meanFps:Math.round(3600000/(f.at(-1)-f[0]))/10,
        medianMs:+ms[180].toFixed(1),p95Ms:+ms[342].toFixed(1),over33:ms.filter(t=>t>33.4).length,
        canvas:[document.querySelector('canvas').width,document.querySelector('canvas').height],landings}
    })
    await page.keyboard.up('s')
    assert(run.landings.includes('puddle')&&run.landings.includes('stone'))
    results.push(run);console.log(run)
  }
  assert.deepEqual(errors,[])
  await writeFile('performance-'+name+'.json',JSON.stringify({results,errors},null,2))
}finally{await close()}
