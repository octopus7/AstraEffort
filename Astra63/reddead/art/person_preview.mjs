// Headless actor look-development. Run from the game directory after exporting the GLBs.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const html=`<body style="margin:0"><script type=importmap>{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script><script type="module">
import * as T from 'three'
import {loadHorse,makeHorse} from './horse.js'
import {loadPerson,makePerson} from './person.js'
await Promise.all([loadHorse(),loadPerson()])
const scene=new T.Scene()
const renderer=new T.WebGLRenderer({antialias:true})
renderer.setSize(1470,1120)
renderer.autoClear=false
document.body.append(renderer.domElement)
renderer.setScissorTest(true)
scene.background=new T.Color(0x706956)
scene.add(new T.HemisphereLight(0xffeada,0x90684d,1.64))
const sun=new T.DirectionalLight(0xffefdb,2.5)
sun.position.set(2.35,5,-2)
scene.add(sun)
for(let i=0;i<6;i++){
  const mounted=i<=2
  const a=makeHorse()
  const role=['nell','nell','nell','nell','sheriff','printer'][i]
  const b=makePerson(role)
  const parent=mounted?a.root:b.root
  if(mounted)a.seat.add(b.root)
  scene.add(parent)
  const speed=[0,2,10,1.5,0,0][i]
  for(let j=0;j<120;j++){
    const opts={speed,time:j/60, paper:i===5,mounted}
    a.update(1/60,opts)
    b.update(1/60,opts)
  }
  const camera=new T.PerspectiveCamera(34,490/560,.01,90)
  camera.position.set(...[[6.1,1.6,0],[.6,2.55,3],[5.25,2.2,-2.3],[1.02,1.14,3.3],[1.08,1.27,-3.33],[1.64,1.16,-2.89]][i])
  camera.lookAt(0,i===1?1.82:mounted?1.30:.916,-.10)
  renderer.setViewport((i%3)*490,i>2?0:560,490,560)
  renderer.setScissor((i%3)*490,i>2?0:560,490,560)
  renderer.clear()
  renderer.render(scene,camera)
  scene.remove(parent)
}
document.body.id='done'
</script></body>`
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1470,height:1120}})
page.on('console',msg=>console.log(msg.text()))
page.on('pageerror',e=>console.error(e))
await page.route('**/*',async route=>{
  const url=new URL(route.request().url()).pathname
  if(url==='/')return route.fulfill({status:200,body:html,contentType:'text/html'})
  if(!/^\/(?:[\w-]+\.js|models\/(?:horse|person|clove-head|nell-head)\.glb|(?:build|examples)\/[\w./-]+\.js)$/.test(url)||url.includes('..'))return route.abort()
  const path=(url.startsWith('/models/')?'public':url.indexOf('/',1)<0?'src':'node_modules/three')+url
  return route.fulfill({status:200,body:readFileSync(path),contentType:url.endsWith('js')?'text/javascript':'model/gltf-binary'})
})
await page.goto('http://localhost/')
await page.waitForSelector('body#done',{timeout:8000})
await page.screenshot({path:process.argv[2]??'.cache/person-preview.png'})
}finally{await browser.close()}
