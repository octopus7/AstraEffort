// Capture real WebGL frames immediately after the renderer, keyed by the audio clock.
import {openGame} from './browser.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
const folder='survey/'+(process.argv[2]||'petals024')+'/'
const {page,errors,close}=await openGame()
try{
  await page.click('#start')
  const snaps=await page.evaluate(async()=>{
    const {p,audio}=walkTest
    Object.assign(p,{x:-12.185,z:-5.958,yaw:.212,pitch:-.672})
    const leaves=audio.zones.filter(z=>z.type==='leaf')
    const zone=leaves.find(z=>z.x< -11&&z.x> -14&&z.z< -6&&z.z> -8)
    const snaps=[],out=audio.ctx.createAnalyser(),v=new Float32Array(2048)
    zone.pan.connect(out)
    const t=performance.now()
    while(performance.now()-t<14000&&snaps.length<4){
      await new Promise(requestAnimationFrame)
      const age=audio.ctx.currentTime-zone.struck
      const [label,lo,hi]=[['fall',-.131,-.057],['tap',.041,.105],['roll',.26,.34],['rest',.909,1.055]][snaps.length]
      if(zone.serial===0||age<lo||age>hi)continue
      out.getFloatTimeDomainData(v)
      snaps.push({label,age,id:zone.serial,struck:zone.struck,rms:Math.sqrt(v.reduce((s,n)=>s+n*n,0)/v.length),data:document.getElementById('view').toDataURL('image/png').split(',')[1]})
    }
    return {p,leaves:leaves.map(({x,y,z})=>[x,y,z]),snaps}
  })
  const g=createCanvas(1280,720).getContext('2d')
  for(const o of snaps.snaps){
    const bytes=Buffer.from(o.data,'base64');delete o.data
    await writeFile(folder+o.label+'.png',bytes)
    g.drawImage(await loadImage(bytes),0,0)
    const data=g.getImageData(0,0,1280,720).data
    let maxY=0,num=0
    for(let y=210;y<720;y++)for(let x=580;x<930;x++){
      const i=(y*1280+x)*4,r=data[i],h=data[i+1],b=data[i+2]
      if(h>114&&b>88&&h-r>68&&h>b+12){num++;maxY=y}
    }
    Object.assign(o,{maxY,num})
  }
  console.log(snaps)
  await writeFile(folder+'leaf-test.json',JSON.stringify({snaps,errors},null,2))
  assert.equal(snaps.snaps.length,4)
  const [fall,tap,roll,rest]=snaps.snaps
  assert(fall.id===tap.id&&tap.id===roll.id)
  assert(tap.rms>.0001&&fall.rms<.00001)
  assert.deepEqual(errors,[])
}finally{await close()}

