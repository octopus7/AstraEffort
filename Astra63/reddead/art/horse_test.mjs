// Headless smoke test, render contact sheet from local GLB and runtime animation.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync } from 'node:fs';
import { extname } from 'node:path';
import { once } from 'node:events';
const close = process.argv.includes('--close')
const html=`<link rel="icon" href="data:,"><body style="margin:0;background:#50453b"><script type=importmap>{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script><script type="module">
import * as T from 'three'
import {loadHorse,makeHorse} from './horse.js'
await loadHorse()
const camera=new T.OrthographicCamera(-1.7,1.7,1.2,-1.2,.01,63)
const scene=new T.Scene()
const renderer=new T.WebGLRenderer({antialias:true})
renderer.setSize(1280,900)
renderer.autoClear=false
document.body.append(renderer.domElement)
renderer.setScissorTest(true)
scene.background=new T.Color(0x706956)
scene.add(new T.HemisphereLight(0xffeada,0x90684d,1.64))
const sun=new T.DirectionalLight(0xffefdb,2.5)
sun.position.set(2.35,5,-2)
scene.add(sun)
for (let n=0;n<4;n++){
  const {root,seat,update}=makeHorse()
  scene.add(root)
  const opt=[{mounted:false},{drink:true},{speed:10,wet:1},{speed:1.3,tag:true}][n]
  for(let j=0;j<226;j++)update(1/60,{...opt,time:j/60})
  camera.position.set(...[[4,.99,0],[4,.99,0],[4,.99,0],[-1.7,2.3,4]][n])
  camera.lookAt(0,1.087,-.16)
  if(${close}){
    const [eye,focus]=[
      [[.17,1.95,4],[0,.985,.875]],
      [[3,.68,-2],[0,.54,-1]],
      [[1.68,1.83,.47],[0,1.16,.025]],
      [[2.4,2.04,-2.61],[0,1.78,-1.14]]
    ][n]
    camera.zoom=1.56
    camera.position.set(...eye)
    camera.lookAt(...focus)
  }
  camera.updateProjectionMatrix()
  renderer.setViewport((n%2)*640,n>1?0:450,640,450)
  renderer.setScissor((n%2)*640,n>1?0:450,640,450)
  renderer.clear()
  renderer.render(scene,camera)
  console.log(n,'Draws '+renderer.info.render.calls+' Triangles '+renderer.info.render.triangles+' seat '+seat.getWorldPosition(new T.Vector3()).toArray())
  scene.remove(root)
}
document.body.id='done'
</script></body>`;
const server = createServer((req,res)=>{
  if(req.url==='/') return res.writeHead(200,{'Content-Type':'text/html'}).end(html)
  const local=/^\/(?:horse|clove|groom|fibers|land)\.js$/.test(req.url)
  const asset=/^\/(?:models\/(?:horse|clove-head)\.glb|(?:build|examples)\/[\w./-]+\.js)$/.test(req.url)
  if((!local&&!asset)||req.url.includes('..'))return res.writeHead(404).end()
  res.writeHead(200,{ 'Content-Type':extname(req.url)==='.js'?'text/javascript':'model/gltf-binary' });
  res.end(readFileSync((local?'src':req.url.includes('.glb')?'public':'node_modules/three')+req.url));
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
let browser
try{
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  const page=await browser.newPage({viewport:{width:1280,height:900}})
  page.on('console',msg=>{console.log(msg.text()); if(msg.type()==='error')process.exitCode=1})
  page.on('pageerror',e=>{ console.error(e);process.exitCode=1 })
  await page.goto('http://127.0.0.1:'+server.address().port)
  await page.waitForSelector('body#done')
  mkdirSync('.cache/clove',{recursive:true})
  await page.screenshot({path:close?'.cache/clove/horse-close.png':'.cache/clove/horse.png'})
} finally {
  if(browser)await browser.close()
  server.close()
}

