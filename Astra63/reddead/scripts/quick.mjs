import {openGame,status} from './browser.mjs'
import {opening} from '../src/game.js'
import fs from 'node:fs'
fs.mkdirSync('.cache',{recursive:true})
const game=await openGame({save:process.argv[2]?{...opening(),...JSON.parse(process.argv[2])}:undefined})
const p=game.page
try{
 await p.waitForTimeout(1800);console.log(await status(p))
 await p.screenshot({path:'.cache/a.jpg',quality:92})
 await p.keyboard.press('e')
 await p.waitForTimeout(550);await p.screenshot({path:'.cache/b.jpg',quality:92})
}finally{await game.close()}
