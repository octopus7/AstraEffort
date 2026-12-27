import { WebGLRenderer } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { type Entry } from './catalog'
import { type Angle } from './framing'
import { useLab } from './state'
import { World } from './world'
import type { Path } from './guides'

type Tile = {
  canvas:HTMLCanvasElement
  ctx:CanvasRenderingContext2D
  entry:Entry
}

export interface Player {
  paused:boolean
  repeat:boolean
  bones:boolean
  path:Path
  time:number
  speed:number
  update:(time:number)=>void
  reset?:(angle?:Angle)=>void
}

interface Detail {
  tile:Tile
  player:Player
  world:World
  controls:OrbitControls
}

function tile(canvas:HTMLCanvasElement,entry:Entry):Tile {
  const ctx=canvas.getContext('2d',{alpha:true})
  if(!ctx) throw new Error('Canvas 2D unavailable')
  ctx.globalCompositeOperation='copy'
  return {canvas,ctx,entry}
}

const beats: Record<string,number>={
  'azure-crescent':.505,'thunder-lance':.675,'frost-bloom':.745,'ember-volley':.727,
  'cleric-wellspring':.565,'faultsplitter':.50,'gale-waltz':.451,
  'cinder-whirl':.619,'reaction-freeze':.57,'eclipse-heart':.454,
  'guardian-ram':.49,'rogue-eclipse-cross':.427,'starbreaker-thrust':.456,
  'meridian-trace':.55,'orrery-call':.505,'blink-coordinates':.493,
  'arrested-second':.52,'polar-guidance':.43,'chorus-circle':.542,
  'vesper-gate':.634,'totality-overture':.54,'grave-legion':.66,'soul-tithe':.50,
  // Pick the action being named rather than the midpoint of its recovery.
  'modern-rifle-snap':.406, 'modern-rifle-burst':.339, 'modern-rifle-transfer':.206,
  'modern-rifle-kneel':.522, 'modern-rifle-shove':.438, 'modern-sidearm-pair':.26,
  'modern-sidearm-draw':.153, 'modern-sidearm-reload':.374, 'modern-sidearm-pivot':.417,
  'modern-tactical-sprint':.373, 'modern-tactical-brake':.64, 'modern-tactical-bound':.45,
  'modern-tactical-pivot':.777, 'modern-field-advance':.395, 'modern-field-throw':.523,
  'modern-handling-magazine':.477, 'modern-handling-charge':.514,
  'modern-handling-door':.417, 'modern-handling-overwatch':.2,'modern-handling-retain':.342,
  'modern-mobile-jog':.43, 'modern-mobile-slide':.75, 'modern-mobile-crossover':.43,
  'modern-mobile-launch':.39, 'modern-mobile-turnaround':.837, 'modern-mobile-sidle':.159,
  'modern-obstacle-ladder':.025, 'modern-obstacle-vault':.388, 'modern-obstacle-crawl':.23,
  'modern-obstacle-shimmy':.06, 'modern-obstacle-drop':.422, 'modern-obstacle-step':.34,
  'modern-obstacle-swing':.374,'modern-combatives-elbow':.424,'modern-combatives-block':.297,
  'modern-combatives-weave':.158, 'modern-combatives-clinch':.608, 'modern-combatives-counter':.599,
  'modern-combatives-knockdown':.318,
  'modern-teamwork-handshake':.44,'modern-teamwork-high-five':.434,'modern-teamwork-pack':.7,
  'modern-teamwork-radio':.45,'modern-teamwork-halt':.485,'modern-teamwork-watch':.445,
  'modern-teamwork-press':.206,'modern-teamwork-boost':.66,
  'modern-rescue-escort':.26,'modern-rescue-hand-up':.526,'modern-rescue-piggyback':.18,
  'modern-rescue-lower':.693,'modern-rescue-tap':.51,'modern-rescue-forearm':.59,
  'modern-rescue-roll':.59,'modern-rescue-gaze':.315,
  'modern-prone-settle':.32,'modern-prone-watch':.226,'modern-prone-drag':.72,'modern-prone-roll':.8,
  'modern-prone-brace':.56,'modern-prone-fall':.336,'modern-prone-flinch':.42,'modern-prone-rise':.52,
  'modern-drill-attention':.316,'modern-drill-rest':.718,'modern-drill-salute':.289,
  'modern-drill-march':.8,'modern-drill-about':.569,'modern-drill-dress':.405,
  'modern-drill-pledge':.313,'modern-drill-tribute':.538,
  'modern-signals-spool':.04,'modern-signals-taxi':.3,'modern-signals-steer':.33,
  'modern-signals-slow':.37,'modern-signals-hover':.637,'modern-signals-cutoff':.485,
  'modern-signals-clear':.782,'modern-signals-emergency':.379,
  'modern-scout-raise':.52,'modern-scout-sweep':.116,'modern-scout-range':.56,
  'modern-scout-sky':.465,'modern-scout-mark':.422,'modern-scout-hide':.692,
  'modern-scout-perimeter':.84,'modern-scout-refocus':.47,
  'modern-engineer-dig':.41,'modern-engineer-pry':.27,'modern-engineer-toss':.76,
  'modern-engineer-level':.52,'modern-engineer-tamp':.51,'modern-engineer-shoulder':.75,
  'modern-engineer-rest':.47,'modern-engineer-walk':.03,
  'modern-casualty-limp':.144,'modern-casualty-winded':.365,'modern-casualty-blast':.33,
  'modern-casualty-flash':.32,'modern-casualty-rally':.438,'modern-casualty-surrender':.812,
  'modern-casualty-collapse':.541,'modern-casualty-exhausted':.671,
}

export function previewTime(entry:Entry,seconds:number) {
  // A paused gallery is still useful on first visit. Open near a distinct
  // pose, then cycle from there without synchronizing unrelated attacks.
  const cue = entry.cues?.find(c=>['slash','fire','frost','lightning','heal','burst'].includes(c.kind))
  const start=entry.preview ?? beats[entry.id] ?? (cue?cue.at+(cue.end-cue.at)*.43:entry.loop?.25:.5)
  const length=entry.duration+(entry.loop?0:.24)
  return Math.min(1,((seconds+start*entry.duration)%length)/entry.duration)
}

/** One WebGL context for the whole gallery. Draw visible clips into a compact
 * atlas, then copy tiles into regular 2D canvases. This preserves scrolling,
 * rounded corners and dialog stacking without a context per card. */
export class Studio {
  private readonly renderer:WebGLRenderer
  private readonly tiles = new Map<HTMLCanvasElement,Tile>()
  private readonly visible = new Set<Tile>()
  private readonly recent = new Set<Tile>()
  private readonly pool = new Map<Entry,World>()
  private detail?:Detail
  private readonly visibility = new IntersectionObserver(entries=>{
    for(const entry of entries){
      const t=this.tiles.get(entry.target as HTMLCanvasElement)
      if(!t) continue
      if(entry.isIntersecting) {
        this.recent.delete(t)
        this.visible.add(t)
      } else if(this.visible.delete(t)) {
        this.recent.add(t)
      }
    }
    // An all-catalog scroll otherwise retains hundreds of high-DPI pixel
    // buffers. Keep only a few rows behind for smooth reverse scrolling.
    while(this.recent.size>18){
      const oldest=this.recent.values().next().value!
      this.recent.delete(oldest)
      oldest.canvas.width=oldest.canvas.height=1
      delete oldest.canvas.dataset.drawn
    }
    this.wake()
  })
  private readonly resize = new ResizeObserver(()=>this.wake())
  private readonly unsubscribe:()=>void
  private dirty=true
  private raf=0
  private seconds=0
  private phase=.5
  onProgress?:(fraction:number)=>void
  private last=0
  private lost=false

  constructor(){
    this.renderer=new WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
    this.renderer.setClearColor(0,0)
    this.renderer.autoClear=false
    const canvas=this.renderer.domElement
    canvas.addEventListener('webglcontextlost',()=>{
      this.lost=true
      useLab.setState({error:'그래픽 연결이 끊어졌습니다. 복구를 기다리는 중입니다.'})
    })
    canvas.addEventListener('webglcontextrestored',()=>{
      this.lost=false
      useLab.setState({error:''})
    })
    this.unsubscribe=useLab.subscribe(this.wake)
    document.addEventListener('visibilitychange',this.wake)
    window.addEventListener('resize',this.wake)
  }

  register(canvas:HTMLCanvasElement,entry:Entry){
    const t=tile(canvas,entry)
    this.tiles.set(canvas,t)
    this.visibility.observe(canvas)
    this.resize.observe(canvas)
    return ()=>{
      this.visibility.unobserve(canvas)
      this.resize.unobserve(canvas)
      this.tiles.delete(canvas)
      this.visible.delete(t)
      this.recent.delete(t)
    }
  }

  seekAll(fraction:number){
    this.phase=Math.max(0,Math.min(1,fraction))
    useLab.setState({playing:false})
    this.wake()
  }

  get progress(){return this.phase}

  inspect(canvas:HTMLCanvasElement,entry:Entry,player:Player) {
    const world=this.world(entry)
    const controls=new OrbitControls(world.camera,canvas)
    controls.minDistance=.7
    controls.maxDistance=18
    controls.maxPolarAngle=Math.PI*.54
    controls.minPolarAngle=.05
    controls.rotateSpeed=.8
    controls.addEventListener('change',this.wake)
    this.detail={tile:tile(canvas,entry),world,controls,player}
    this.resize.observe(canvas)
    player.reset=(angle='default')=>{
      controls.target.copy(world.frame(canvas.clientWidth/Math.max(1,canvas.clientHeight),angle))
      controls.update()
      this.wake()
    }
    const {compare,angle}=useLab.getState()
    player.reset(compare?angle:'default')
    this.last=0
    return ()=>{
      controls.dispose()
      this.resize.unobserve(canvas)
      this.detail=undefined
      player.reset=undefined
      this.last=0
      this.wake()
    }
  }

  private world(entry:Entry){
    const world=this.pool.get(entry)??new World(entry)
    this.pool.delete(entry)
    this.pool.set(entry,world)
    while(this.pool.size>Math.max(24,this.visible.size+2)){
      const key=this.pool.keys().next().value!
      this.pool.get(key)!.dispose()
      this.pool.delete(key)
    }
    return world
  }

  private size(w:number,h:number) {
    const r=this.renderer
    if(r.domElement.width!==w||r.domElement.height!==h) r.setSize(w,h,false)
    r.setScissorTest(false)
    r.clear()
    r.setScissorTest(true)
  }

  private draw(world:World,x:number,y:number,w:number,h:number){
    const r=this.renderer
    r.setViewport(x,y,w,h)
    r.setScissor(x,y,w,h)
    r.render(world.scene,world.camera)
  }

  private copy({canvas,ctx}:Tile,x:number,y:number,w:number,h:number){
    if(canvas.width!==w||canvas.height!==h){
      canvas.width=w
      canvas.height=h
      ctx.globalCompositeOperation='copy'
    }
    ctx.drawImage(this.renderer.domElement,x,y,w,h,0,0,w,h)
    if(!canvas.hasAttribute('data-drawn')) canvas.dataset.drawn='yes'
  }

  private drawGallery(effects:boolean) {
    if(!this.visible.size) return
    const {compare,angle}=useLab.getState()
    if(compare) this.onProgress?.(this.phase)
    const tiles=Array.from(this.visible)
    const first=tiles[0].canvas
    const cssW=first.clientWidth, cssH=first.clientHeight
    if(!cssW||!cssH) return
    const ratio=Math.min(Math.max(1.4,devicePixelRatio),1.8,Math.sqrt(3500000/(cssW*cssH*tiles.length)))
    const w=Math.max(1,Math.round(cssW*ratio)), h=Math.max(1,Math.round(cssH*ratio))
    const cols=Math.ceil(Math.sqrt(tiles.length*h/w))
    const rows=Math.ceil(tiles.length/cols)
    this.size(w*cols,h*rows)
    for(let i=0;i<tiles.length;i++){
      const {entry}=tiles[i]
      const world=this.world(entry)
      world.frame(w/h,compare?angle:'default')
      world.pose(compare?this.phase:previewTime(entry,this.seconds),effects)
      this.draw(world,i%cols*w,(rows-1-Math.floor(i/cols))*h,w,h)
    }
    for(let i=0;i<tiles.length;i++){
      this.copy(tiles[i],i%cols*w,Math.floor(i/cols)*h,w,h)
    }
  }

  private drawViewer({world,player,tile}:Detail,dt:number,effects:boolean) {
    const {canvas,entry}=tile
    if(!canvas.clientWidth||!canvas.clientHeight) return
    const ratio=Math.min(Math.max(1.3,devicePixelRatio),2,Math.sqrt(3700000/(canvas.clientWidth*canvas.clientHeight)))
    const w=Math.round(canvas.clientWidth*ratio), h=Math.round(canvas.clientHeight*ratio)
    if(canvas.width!==w||canvas.height!==h){
      // Preserve zoom during playback. Only reframe after an aspect change.
      if(Math.abs(world.camera.aspect-w/h)>.01) player.reset?.()
      world.camera.aspect=w/h
      world.camera.updateProjectionMatrix()
    }
    if(!player.paused){
      player.time+=dt*player.speed
      if(player.time>=entry.duration) {
        if(player.repeat) player.time%=entry.duration
        else { player.time=entry.duration; player.paused=true }
      }
    }
    this.size(w,h)
    world.pose(player.time/entry.duration,effects,player.bones,player.path)
    this.draw(world,0,0,w,h)
    this.copy(tile,0,0,w,h)
    player.update(player.time)
  }

  private frame=(now:number)=>{
    this.raf=0
    if(document.hidden||this.lost) { this.last=0; return }
    const {playing,effects,speed}=useLab.getState()
    const animate=this.detail?!this.detail.player.paused:playing&&this.visible.size>0
    if(animate) this.raf=requestAnimationFrame(this.frame)
    if(!this.dirty&&(!animate||(!this.detail&&now-this.last<1000/30-1))) return
    const dt=this.last?Math.min(.15,(now-this.last)/1000):0
    this.last=animate?now:0
    this.dirty=false
    if(this.detail) this.drawViewer(this.detail,dt,effects)
    else {
      if(playing){
        if(useLab.getState().compare) this.phase=(this.phase+dt*speed/3)%1
        else this.seconds+=dt*speed
      }
      this.drawGallery(effects)
    }
  }

  wake=()=>{
    this.dirty=true
    if(!this.raf) this.raf=requestAnimationFrame(this.frame)
  }

  dispose(){
    cancelAnimationFrame(this.raf)
    this.visibility.disconnect()
    this.resize.disconnect()
    this.unsubscribe()
    window.removeEventListener('resize',this.wake)
    document.removeEventListener('visibilitychange',this.wake)
    this.detail?.controls.dispose()
    this.pool.forEach(world=>world.dispose())
    this.renderer.dispose()
  }
}
