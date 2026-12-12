import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extname,join } from 'node:path'
export function serve(port=4173){
  const root=fileURLToPath(new URL('../dist/',import.meta.url))
  const type={'.js':'text/javascript','.html':'text/html','.webp':'image/webp'}
  const server=createServer(async(req,res)=>{
    try {
      const url=new URL(req.url,'http://localhost')
      const name=url.pathname==='/'?'index.html':url.pathname.slice(1)
      if(!/^[a-z0-9-]+\.(js|html|webp)$/.test(name))throw Error('404')
      const buf=await readFile(join(root,name))
      res.writeHead(200,{'Content-Type':type[extname(name)],'Cache-Control':'no-store'})
      res.end(buf)
    } catch {res.writeHead(404);res.end()}
  })
  return server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
}
if(process.argv[1]===fileURLToPath(import.meta.url))serve(Number(process.env.PORT||4173))
