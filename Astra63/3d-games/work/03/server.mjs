import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
export const root=new URL('../../public/games/03/',import.meta.url)
export function server(){
  return createServer(async (req,res)=>{
    const p=new URL(req.url,'http://localhost').pathname
    if(p==='/'||p==='/games/03'){res.writeHead(302,{Location:'/games/03/'});res.end();return}
    const file=p.replace(/^\/games\/03\//,'')||'index.html'
    const ext=file.split('.').pop()
    const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',woff2:'font/woff2',txt:'text/plain'}
    if(/^[\w.-]+$/.test(file)&&types[ext])try{
      const data=await readFile(new URL(file,root))
      res.writeHead(200,{'Content-Type':types[ext],'Cache-Control':'no-store'});res.end(data);return
    }catch{}
    res.writeHead(404);res.end()
  })
}
if(pathToFileURL(process.argv[1]).href===import.meta.url) {
  const port=Number(process.env.PORT||8303)
  server().listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/games/03/'))
}
