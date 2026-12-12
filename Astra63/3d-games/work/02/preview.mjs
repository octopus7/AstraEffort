import {open,pub} from './browser.mjs'
import {execFileSync} from 'node:child_process'
const {page,close,click,deploy}=await open()
try{
  await page.screenshot({path:'evidence/title.png'})
  for(const i of [0,1,2,3,4]){
    await deploy(i||undefined)
    await page.waitForTimeout(950)
    const name='evidence/arena'+i+'.png'
    await page.screenshot({path:name})
    console.log(i,await page.locator('body').getAttribute('class'))
    execFileSync('magick',[name,'-crop','646x418+275+162','+repage','-resize','440x','-quality','83','art/map'+i+'.webp'])
    await page.keyboard.press('Escape')
    await page.locator('[data-go=home]').click({timeout:4500})
  }
  await click('missions')
  await page.waitForTimeout(450)
  await page.screenshot({path:'evidence/select.png'})
}finally{await close()}
