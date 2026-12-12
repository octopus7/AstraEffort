import http from 'node:http'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const dir=fileURLToPath(new URL('../../public/games/01/',import.meta.url))
export async function serve(){
  const server=http.createServer((req,res)=>{
    const name=req.url.split('?')[0].split('/').pop()||'index.html'
    if(!/^[\w.-]+\.(html|js|woff2|txt)$/.test(name)||!fs.existsSync(dir+name)){res.writeHead(404);res.end();return}
    res.setHeader('Content-Type',({html:'text/html; charset=utf-8',js:'text/javascript',woff2:'font/woff2',txt:'text/plain'})[name.split('.').pop()])
    fs.createReadStream(dir+name).pipe(res)
  })
  for(let i=0;i<12;i++){
    try{
      await new Promise((resolve,reject)=>{
        server.once('error',reject)
        server.listen(31001+Math.floor(Math.random()*8700),'127.0.0.1',()=>{
          server.off('error',reject);resolve()
        })
      })
      break
    }catch(err){if(err.code!=='EADDRINUSE'||i===11)throw err}
  }
  return {url:'http://127.0.0.1:'+server.address().port+'/games/01/',close:()=>server.close()}
}
