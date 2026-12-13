// Turn Vite's single entry build into a self-contained file:// edition.
// Embed assets without changing their bytes. Three's LoadingManager maps
// each URL to the corresponding local Blob when the standalone page opens.
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join, extname } from 'node:path'

const template=await readFile('dist/index.html','utf8')
const tag=template.match(/<script type="module"[^>]* src="\.?\/(assets\/[^"]+\.js)"><\/script>/)
if(!tag)throw Error('A single Vite entry script is required')
const source=await readFile(join('dist',tag[1]),'utf8')
const license=await readFile('node_modules/three/LICENSE','utf8')
const tags=[]
for(const dir of ['','surfaces/']) {
  for(const name of (await readdir('public/'+dir)).sort()){
    const type={'.png':'image/png','.jpg':'image/jpeg','.hdr':'application/octet-stream'}[extname(name)]
    if(!type)continue
    const bytes=await readFile('public/'+dir+name)
    tags.push('<script type="application/x-ameagari" data-asset="'+dir+name+'" data-mime="'+type+'">'+bytes.toString('base64')+'</script>')
  }
}
const credits='<!--\nSky HDRI: The Sky Is On Fire, Greg Zaal, Poly Haven, CC0.\nhttps://polyhaven.com/a/the_sky_is_on_fire\n'+license+'\n-->'
const inline='<script type="module">'+source.replace(/<\/script/gi,'<\\/script')+'</script>'
const html=template.replace(tag[0],'').replace('</body>',()=>[credits,...tags,inline,'</body>'].join('\n'))
await writeFile('dist/Ameagari.html',html)
console.log('Offline edition: dist/Ameagari.html ('+tags.length+' assets)')
