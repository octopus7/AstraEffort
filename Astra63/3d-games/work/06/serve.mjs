import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const types={'index.html':'text/html; charset=utf-8','clock.js':'text/javascript'}
export function serve(port=0) {
  const server=http.createServer(async(req,res)=>{
    const path=new URL(req.url,'http://localhost/').pathname.replace(/^\/(?:games\/06\/)?/,'')||'index.html'
    if(Object.hasOwn(types,path)) {
      try {
        const data=await readFile(new URL('../../public/games/06/'+path,import.meta.url))
        res.writeHead(200,{'Content-Type':types[path],'Cache-Control':'no-store'})
        return res.end(data)
      } catch {}
    }
    res.writeHead(404);res.end()
  })
  return new Promise((resolve,reject)=>server.on('error',reject).listen(port,'127.0.0.1',()=>resolve(server)))
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const server=await serve(Number(process.argv[2])||8606)
  console.log('Second Hand • http://127.0.0.1:'+server.address().port+'/games/06/')
}
