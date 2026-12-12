// Try one legacy bookmark on the new fountain and a second one on the path beside it.
import {openGame} from './browser.mjs'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const checks=[]
for(const z of [27.047,26.121]){
  const initial=[-8.15,z,Math.PI,-.28,false]
  const {page,errors,close}=await openGame(false,{setup:p=>p.addInitScript(a=>localStorage.setItem('astra:neon-walk:1:spot',JSON.stringify(a)),initial)})
  try{
    const before=await page.evaluate(()=>({text:document.querySelector('#start').textContent,p:walkTest.p}))
    if(z>27){
      assert.equal(before.text,'Start walking')
      assert.equal(before.p.z,16.07)
    }else{
      assert.equal(before.text,'Resume walk')
      assert.equal(before.p.z,z)
    }
    await page.click('#start')
    await page.keyboard.down('s')
    await page.waitForFunction(()=>walkTest.travel>1.162)
    await page.keyboard.up('s')
    const after=await page.evaluate(()=>({p:walkTest.p,d:walkTest.travel,ctx:walkTest.audio.ctx.state,playing:walkTest.playing}))
    assert(after.playing&&after.ctx==='running')
    assert.deepEqual(errors,[])
    checks.push({initial,before,after,errors})
  }finally{await close()}
}
console.log(JSON.stringify(checks))
if(process.argv.includes('--save'))await writeFile('survey/pond034/bookmarks.json',JSON.stringify(checks,null,2),{flag:'wx'})
