import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs'
const html=readFileSync('dist/index.html','utf8')
const entry=new Set(['index.html','prairie.jpg',...Array.from(html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g),m=>m[1])])
const game=readdirSync('dist',{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>!entry.has(f)&&statSync('dist/'+f).isFile())
const bytes=game.reduce((sum,f)=>sum+statSync('dist/'+f).size,0)
if(!html.includes('__DOWNLOAD_BYTES__')||bytes<=0||game.some(f=>html.includes(f)))throw Error('Check landing page boundaries')
const three=readFileSync('node_modules/three/LICENSE','utf8').trim()
const vite=readFileSync('node_modules/vite/LICENSE.md','utf8').split(/^##? /m)[1].trim()
const notices='<!--\nThree.js\n'+three+'\n\n'+vite+'\n-->'
writeFileSync('dist/index.html',html.replace('__DOWNLOAD_BYTES__',String(bytes)).replace('</html>',notices+'\n</html>'))
console.log('Landing:',[...entry].join(', '),' / Game:',bytes,'bytes')
