import * as THREE from 'three'
import { box, mat, lit, roadYaw, roadX, rand, sources } from './core.js'
import { buildHouses } from './houses.js'
import { buildProps, captureCarProbe } from './props.js'
import { buildDrains } from './drains.js'
import { buildVegetation } from './vegetation.js'
import { assets } from './assets.js'
import { batch } from './batch.js'
import { sky } from './sky.js'
import { bakeIrradiance, lightGrid, bindLighting } from './irradiance.js'
import { road } from './road.js'
import { fixtureShadows } from './shadows.js'
import { film } from './film.js'
import { walker } from './walk.js'

const screen=document.querySelector('canvas')
const status=document.querySelector('#status')
const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))

function background(root) {
  const rng=rand(667)
  for(const sign of [-1,1]) {
    const s=sign<0?-26:63
    const g=new THREE.Group()
    g.position.set(roadX(s),0,-s)
    g.rotation.y=roadYaw(s)+(sign<0?Math.PI:0)
    root.add(g)
    box(g,mat('concrete',0x747071),0,.83,0,28,1.66,.31)
    box(g,mat('roof',0x4f565c),0,1.7,0,28,.1,.45)
    for(let i=-3;i<=3;i++){
      const x=i*5.8,h=4+rng()*4,z=-3-rng()*3
      box(g,mat('stucco',0x908887),x,h*.5,z,5.65,h,4)
      box(g,mat('roof',0x3a3c46),x,h,z,6.32,.29,5.4)
      for(const dx of [-1.55,.27,1.8])for(const y of [2.6,4.6]) {
        if(y>h-.8)continue
        box(g,mat('metal',0x222431),x+dx,y,z+2,1.28,1.21,.07)
        for(const offset of [-.29,.29])box(g,lit(rng()<.25?0xffb579:0x34404b,.64),x+dx+offset,y,z+2.044,.55,1.11,.03)
      }
    }
  }
}

export async function main() {
  const renderer=new THREE.WebGLRenderer({canvas:screen,powerPreference:'high-performance',alpha:false})
  if(!renderer.extensions.has('EXT_color_buffer_float'))throw Error('HDR 렌더링을 지원하는 WebGL 2 그래픽 장치가 필요합니다.')
  const camera=new THREE.PerspectiveCamera(62,1,.045,126)
  const scene=new THREE.Scene()
  const controls=walker(screen,camera)
  const world=new THREE.Group()
  const finishLoading=assets((count,total)=>{
    status.textContent=`장면 파일을 불러오는 중 · ${count} / ${total}`
  })
  await next()
  buildHouses(world)
  buildProps(world)
  buildVegetation(world)
  buildDrains(world)
  background(world)
  batch(world,scene)
  status.textContent='골목의 간접광을 계산하는 중'
  await next()
  // Start the HDR request alongside the light bake and attach its rejection
  // handler in this same turn, even if the server fails immediately.
  const dusk=sky(renderer,scene)
  const lights={...lightGrid(bakeIrradiance(scene)), ...fixtureShadows(renderer,scene)}
  bindLighting(scene,lights)
  const asphalt=road(scene,lights)
  const post=film(renderer,camera)
  status.textContent='하늘과 표면을 불러오는 중'
  await Promise.all([dusk,finishLoading()])
  captureCarProbe(renderer,scene)
  let resolution=1, windowTime=0, samples=0
  const options = new URLSearchParams(location.search)
  const inspect = options.has('inspect')
  const adaptive = options.get('quality')!=='full'
  function resize(){
    const scale=resolution*Math.min(devicePixelRatio,Math.sqrt(2560*1440/(innerWidth*innerHeight)),1.65)
    const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale)
    camera.fov=innerWidth>innerHeight ? 62:76
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
    asphalt.resize(w,h)
    post.resize(w,h)
  }
  resize()
  addEventListener('resize',resize)
  status.textContent='하늘과 젖은 길을 비추는 중'
  await next()
  renderer.info.autoReset=false
  let elapsed=0, last=performance.now(),frame=0
  function draw(now) {
    if(document.hidden) {last=now;requestAnimationFrame(draw);return}
    const dt=Math.max(0,Math.min(.25,(now-last)*.001))
    last=now
    // Keep collision, gait and easing independent of GPU frame duration.
    const count=Math.max(1,Math.ceil(dt*60))
    for(let i=0;i<count;i++){
      elapsed+=dt/count
      controls.tick(dt/count,elapsed)
    }
    if(inspect){
      screen.dataset.pose=JSON.stringify({x:camera.position.x,s:-camera.position.z,
        eye:camera.position.y,yaw:camera.rotation.y,pitch:camera.rotation.x,
        fov:camera.fov,buffer:[screen.width,screen.height]})
    }
    if(adaptive && frame>12){
      windowTime+=dt
      samples++
      if(windowTime>1.65) {
        const average=windowTime/samples
        const adjusted=average>.035 ? Math.max(.55,resolution-.15)
          : average<.019 ? Math.min(1,resolution+.075) : resolution
        if(Math.abs(resolution-adjusted)>.01){resolution=adjusted;resize()}
        windowTime=samples=0
      }
    }
    renderer.info.reset()
    asphalt.reflect(renderer,camera,elapsed)
    post.draw(scene,elapsed,dt)
    frame++
    if(frame===3){
      const intro=document.querySelector('#load')
      intro.classList.add('hidden')
      intro.inert=true
      setTimeout(()=>intro.remove(),650)
      controls.show()
      screen.dataset.ready='true'
      console.info('Ameagari',sources.length,'emitters',renderer.info.render.triangles,'tris per frame including mirror',renderer.info.render.calls,'draws')
    }
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
}
