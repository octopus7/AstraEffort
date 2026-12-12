import {bundle} from './bundle.mjs'
import {readFileSync,writeFileSync,copyFileSync,mkdirSync,readdirSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dest='../../public/games/01/'
mkdirSync(dest,{recursive:true})
await bundle({outfile:dest+'orbit.js'})
const fonts = [['oxanium',700],['barlow',600]]
for(const [font,weight] of fonts) copyFileSync('node_modules/@fontsource/'+font+'/files/'+font+'-latin-'+weight+'-normal.woff2',dest+font+'.woff2')
const file=f=>readFileSync(f,'utf8')
const licenses = ['three','@fontsource/oxanium','@fontsource/barlow'].map(pkg=>pkg+'\n'+file('node_modules/'+pkg+'/LICENSE')).join('\n\n')
writeFileSync(dest+'licenses.txt',licenses)
const html=file('src/page.html').replace('/* CSS */',file('src/style.css'))
writeFileSync(dest+'index.html',html)
let total=0
for(const name of readdirSync(dest)){const n=statSync(dest+name).size;total+=n;console.log(name,n)}
console.log('Total',total,'bytes')
