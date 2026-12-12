import * as T from 'three'
import {createTower} from './tower.js'
import {createWatchmaker} from './watchmaker.js'
import {createWorkshop} from './mechanisms.js'
import {HIGH,route} from './engine.js'

export const colors=[0x36f3e1,0xc797ff,0xff7568]
const GOLD=0xffd054, max=Math.max, min=Math.min
const direction=new T.Vector3(.42,.74,1).normalize()
const right=new T.Vector3(1,0,-.42).normalize()
const up=direction.clone().cross(right)
const tmp=new T.Vector3()
const clamp=k=>Math.min(1,Math.max(k,0))
function disc(radius, tint, opacity, r2=0) {
  const mesh =new T.Mesh(new T.RingGeometry(r2,radius,40),new T.MeshBasicMaterial({color:tint,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}))
  mesh.rotation.x=-Math.PI/2
  return mesh
}
function shadow() {
  const root=new T.Group()
  for (let i=0;i<4;i++) {
    const m=disc(.31+i*.073,0x160d29,.235-i*.039)
    m.position.set(i*.05,.018+i*.002,0)
    m.scale.y=.77
    root.add(m)
  }
  return root
}
function squares(l) {
  // Gather contiguous rectangles to keep the stone galleries and trim seamless.
  const left=new Set(l.nodes.filter(n=>n.type!=='lift')),out=[]
  for (const n of left) {
    const get=(i,j)=>l.byId.get(n.key+i+16*j)
    const okay=(i,j)=>left.has(get(i,j)) && get(i,j).y===n.y
    let w=1,h=1,best=0,lim=10
    for(let j=0;okay(0,j);j++) {
      let i=0
      while(i<lim&&okay(i,j)) i++
      lim=i
      if((j+1)*i>best) {best=(j+1)*i;w=i;h=j+1}
    }
    for(let i=0;i<w;i++) for(let j=0;j<h;j++) left.delete(get(i,j))
    out.push([n.x+w-1,n.y,n.z+h-1,w*2,h*2])
  }
  return out
}

export function createView(canvas) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.setClearColor(0x211932)
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-10,10,6,-6,.1,140)
  const main=new T.DirectionalLight(0xffdda0,2.25),rim=new T.DirectionalLight(0xa7bdff,1.4)
  main.position.set(-4,7,4);rim.position.set(3,3,-5)
  scene.add(main,rim,new T.HemisphereLight(0xffedfc,0x9e74c3,1.75))
  const backdrop=new T.Group()
  scene.add(backdrop)
  const tower=createTower(backdrop)
  const party=[0,1,2,3].map(i=>{
    const doll=createWatchmaker(i)
    doll.shadow=shadow()
    scene.add(doll.root,doll.shadow)
    return doll
  })
  const focus=disc(.56,0xffe687,.9,.515),hover=disc(.67,0xfff8b0,.65,.62)
  const marker=disc(.48,0xfffcbe,.85,.39)
  const path=new T.InstancedMesh(new T.SphereGeometry(.057,6,4),new T.MeshBasicMaterial({color:0xffedb3}),140)
  path.frustumCulled=false
  scene.add(focus,hover,marker,path)
  const atmosphere=particles(scene)
  const celebrate=chimeLights(scene)
  let winTime=0
  let workshop,level,devices=[],crossings=[],W,H,camW,camH,px,py,resolution=1.65
  let titleMode=true,game,selected=null
  function board(g) {
    game=g
    workshop?.dispose()
    workshop=createWorkshop(scene)
    titleMode=!g; selected=null;winTime=0
    level=g?.level
    if(!g) {
      workshop.platform(3.4,0,-1.4,5.2,4.4)
      workshop.platform(-.55,-.42,-3.6,2.7,2.6)
      workshop.platform(6.45,-.92,-4,3,3)
      workshop.device('lever',-.55,-.42,-3.6,colors[0])(1,1)
    } else {
      for(const floor of squares(level)) workshop.platform(...floor)
      devices=level.nodes.filter(n=>n.type&&n.type!=='start').map(n=>({
        n,draw:workshop.device(n.type,n.x,n.y,n.z,colors[n.net]??GOLD),v:0
      }))
      crossings=level.bridges.map(b=>{
        const {a,net,len,dir}=b
        return {b,v:0,draw:workshop.bridge((a.x+b.b.x)/2,a.y,(a.z+b.b.z)/2,dir?1.58:2*(len-1),dir?2*(len-1):1.58,colors[net])}
      })
    }
    workshop.finish()
    resize()
  }
  function frame(cx,cy,width,height) {
    px=cx;py=cy;camW=width;camH=height
    camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2
    const center=tmp.copy(right).multiplyScalar(cx).addScaledVector(up,cy)
    camera.position.copy(center).addScaledVector(direction,42)
    camera.lookAt(center)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  let layout={}
  function resize() {
    W=canvas.clientWidth;H=canvas.clientHeight
    const ratio=W/H
    if(!H||!W) return
    const dpr=Math.min(window.devicePixelRatio||1,resolution,Math.sqrt(2350000/(W*H)))
    renderer.setPixelRatio(dpr)
    renderer.setSize(W,H,false)
    if(titleMode) {
      const narrow=ratio<.92
      const w=narrow?Math.max(8.8,ratio*12):Math.max(14.2,ratio*7.55)
      frame(narrow?2.95:0,narrow?2.1:2.54,w,w/ratio)
    } else {
      const bounds=[Infinity,-Infinity,Infinity,-Infinity]
      for (const n of level.nodes) {
        const p=tmp.set(n.x,n.y,n.z)
        const x=p.dot(right), y=p.dot(up)
        bounds[0]=min(bounds[0],x-1.23);bounds[1]=max(bounds[1],x+1.23)
        bounds[2]=min(bounds[2],y-.76)
        bounds[3]=max(bounds[3],y+((n.type==='lift'?HIGH:0)+1.65)*up.y)
      }
      const [left,r,bot,top]=bounds
      const stacked=W<=620&&H>480
      const padAbove=stacked?92:Math.min(115,H*.153)
      const padBelow=stacked?Math.min(204,H*.34):Math.min(151,H*.226)
      const height=max((top-bot)/max(.48,1-(padAbove+padBelow)/H), (r-left+.82)/ratio,10.55)
      const idealY=(top+bot)/2+height*(padAbove-padBelow)/H/2
      layout={cx:(left+r)/2,cy:idealY,h:height,w:height*ratio}
      frame(layout.cx,layout.cy,layout.w,layout.h)
    }
  }
  const point=(x,y,z)=>{
    tmp.set(x,y,z)
    return [(0.5+(tmp.dot(right)-px)/camW)*W,(0.5-(tmp.dot(up)-py)/camH)*H]
  }
  function pick(x,y) {
    if(titleMode) return null
    const world=tmp.copy(right).multiplyScalar((x/W-.5)*camW+px).addScaledVector(up,(.5-y/H)*camH+py)
    let best,score=Infinity
    for(const n of level.nodes) {
      const d=(n.y-world.y)/direction.y
      const dx=world.x+direction.x*d-n.x,dz=world.z+direction.z*d-n.z
      if(Math.abs(dx)<1.05&&Math.abs(dz)<1.05&&dx*dx+dz*dz<score) {
        score=dx*dx+dz*dz;best=n
      }
    }
    return best
  }
  function destination() {
    marker.visible=!!game.destination
    path.count=0
    const target=game.destination
    if(!target) return
    marker.position.set(target.x,target.y+.054,target.z)
    const p=game.player
    let n=p.node||p.to
    const m=new T.Matrix4()
    for(const edge of route(level,n,target,game.power)) {
      if(edge.crossing&&!game.power[edge.crossing.net]) break
      const d=edge.to
      for(let i=0;i<5*edge.len;i++) {
        const k=i/(5*edge.len)
        if(path.count<140) path.setMatrixAt(path.count++,m.makeTranslation(n.x+(d.x-n.x)*k,n.y+(d.y-n.y)*k+.084,n.z+(d.z-n.z)*k))
      }
      n=d
    }
    path.instanceMatrix.needsUpdate=true
  }
  function draw(time,dt=0,ending=0) {
    const restore=clamp(ending*.56)
    winTime=game?.won?winTime+dt:0
    const ease=clamp((ending-.82)/3.45)
    if(ending) {
      const u=ease*ease*(3-2*ease),ratio=W/H
      const finish=clamp((ending-4.27)/2.5)
      const close=finish*finish*(3-2*finish)
      const h=layout.h*(1-u)+u*max(14.25-2.65*close,ratio>=.92?14/ratio:11.7/ratio)
      frame(layout.cx*(1-u)+(ratio>=.92?.18+.52*close:2.3)*u,layout.cy*(1-u)+u*(4.89-1.55*close),h*ratio,h)
    }
    const dialOffset=titleMode?0:Math.min(0,layout.cy+layout.h*.413-5.63)*(1-ease)
    backdrop.position.copy(up).multiplyScalar(dialOffset)
    tower.update(time,restore,level?.index??0)
    workshop.update(time)
    atmosphere(time,ending,game)
    celebrate(level?.exit,winTime,ending)
    path.count=0;focus.visible=hover.visible=marker.visible=false
    if(titleMode) {
      for(const [i,v] of party.entries()) {
        const visible=i<=1
        v.root.visible=v.shadow.visible=visible
        if(!visible) continue
        v.root.scale.setScalar(i?1.18:2.08)
        v.root.position.set(i?-.55:3.36,i?-.31:.025,i?-3.6:-1.37)
        v.root.rotation.y=i?1.15:.91
        v.animate({time,pulling:!!i})
        v.shadow.scale.setScalar(i?1:1.95)
        v.shadow.position.copy(v.root.position)
      }
    } else {
      const {player,actors,occupied,timers,bag}=game
      const easeV=(a,b,k=7)=>a+Math.sign(b-a)*min(Math.abs(b-a),dt*k)
      for(const d of devices) {
        const {n}=d
        if(n.type==='lift') {
          const rider=actors.find(p=>p.riding&&p.from===n || p.node===n || p.to===n&&p.moving || p.from===n&&p.moving)
          d.v=rider?rider.y:easeV(d.v,0,2.5)
        } else {
          const on=n.type==='gear'?bag.has(n.key):n.type==='socket'?winTime>.18:occupied.has(n.key)||timers.get(n.key)>game.t
          d.v=easeV(d.v,on?1:0,n.type==='socket'?3.5:7)
        }
        d.draw(d.v,time)
      }
      for(const d of crossings) {
        const {b}=d
        const on=game.power[b.net]||actors.some(p=>p.moving&&((p.from===b.a&&p.to===b.b)||(p.from===b.b&&p.to===b.a)))
        d.v=easeV(d.v,on?1:0,3.85)
        d.draw(d.v,time)
      }
      for(const [i,v] of party.entries()) {
        const p=actors[i]
        v.root.visible=v.shadow.visible=!!p
        if(!p) continue
        // Coincident traces fork by a few centimeters while leaving the start.
        const overlap=i&&actors.slice(0,i).some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.35)
        const shift=overlap?[0,-.46,.46,-.78][i]:0
        v.root.position.set(p.x+shift,p.y+(p.pulling?.148:p.node?.type==='plate'?.113:p.node?.type==='socket'?.156:.02),p.z+(overlap?-.19:0))
        v.root.scale.setScalar(i?.97:1.04)
        const seating=!i&&game.won
        if(seating) {
          const j=clamp(winTime*3.2)
          v.root.position.addScaledVector(right,-.76*j)
          v.root.position.y+=Math.sin(Math.PI*j)*.145-.126*j
        }
        const a=seating?(winTime<.47?2.07:.63):p.pulling?1.15:p.angle
        const diff=a-v.root.rotation.y
        v.root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(game.t===0?1:1-Math.exp(-dt*23))
        v.shadow.position.copy(v.root.position);v.shadow.scale.setScalar(.98)
        v.animate({time,speed:p.walk?1:0,phase:p.phase,carrying:!i&&bag.size>0&&winTime<.18,pulling:p.pulling||(seating&&winTime<.4),celebrating:seating&&winTime>=.4})
      }
      focus.visible=!game.won
      focus.position.copy(party[0].root.position); focus.position.y+=.033
      focus.material.color.setHex(game.recording?0xff483b:0xffe5a0)
      if(selected) {
        hover.visible=true;hover.position.set(selected.x,selected.y+.032,selected.z)
      }
      destination()
    }
    renderer.render(scene,camera)
  }
  return {board,resize,draw,point,pick,highlight(node){selected=node},lower(){if(resolution>.88){resolution=Math.max(.88,resolution-.26);resize()}}}
}

// The socket discharges into the glass as the mechanism catches. All
// fragments share one mesh, even during the bell's last long peal.
function chimeLights(scene) {
  const pieces=new T.InstancedMesh(new T.OctahedronGeometry(.045),new T.MeshBasicMaterial({color:0xffeba8}),120)
  const ring=disc(1,0xffe8a1,.87,.964)
  ring.rotation.set(-.13,.4,0,'YXZ')
  pieces.frustumCulled=false
  scene.add(pieces,ring)
  const o=new T.Object3D(),dial=new T.Vector3().copy(right).multiplyScalar(3.55).addScaledVector(up,5.62).addScaledVector(direction,-3)
  return (exit,t,ending)=>{
    ring.visible=false
    pieces.count=0
    if(!exit||t<.19||t>7.2)return
    const k=clamp((t-.19)*1.5)
    if(k<1) {
      ring.visible=true
      ring.position.set(exit.x,exit.y+.84,exit.z)
      ring.scale.setScalar(.32+k*1.23)
      ring.material.opacity=(1-k)*.9
    }
    for(let i=0;i<120;i++) {
      const a=i*2.4, wave=i%5
      if(!ending&&wave>1)continue
      const p=(t-.19-(wave<2?0:(wave-1)*1.21)-(i%7)*.017)/(wave<2?.82:2.25)
      if(p<0||p>1)continue
      const radius=(1.2+i%9*.21)*p
      if(wave===0||!ending) {
        o.position.set(exit.x+Math.cos(a)*radius,exit.y+.79+Math.sin(a)*radius+1.9*p-2.4*p*p,exit.z+Math.sin(i)*p)
      } else if(wave===1){
        o.position.set(exit.x,exit.y+.8,exit.z).lerp(dial,p)
        o.position.y+=Math.sin(Math.PI*p)*(2.26+Math.sin(a)*.52)
        o.position.x+=Math.sin(Math.PI*p)*Math.cos(a)
      } else {
        o.position.copy(dial).addScaledVector(right,(.32+radius*1.8)*Math.cos(a)).addScaledVector(up,(.32+radius*1.8)*Math.sin(a)+2*p*(1-p))
      }
      o.scale.setScalar(Math.sin(Math.PI*p)*1.45);o.scale.y*=1.72
      o.rotation.set(a+t,a,t+i)
      o.updateMatrix();pieces.setMatrixAt(pieces.count++,o.matrix)
    }
    pieces.instanceMatrix.needsUpdate=true
  }
}

function particles(scene) {
  let seed=432
  const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
  const count=146,points=Array.from({length:count},()=>[rand()*21-10.5,rand()*15-6,rand()*14-7,rand()*7])
  const drops=new T.InstancedMesh(new T.OctahedronGeometry(.034),new T.MeshBasicMaterial({color:0xcffeff,transparent:true,opacity:.56}),count)
  const paper=new T.InstancedMesh(new T.BoxGeometry(.24,.008,.158),new T.MeshBasicMaterial({color:0xffe5ae,side:T.DoubleSide}),16)
  const flares=new T.InstancedMesh(new T.OctahedronGeometry(.03),new T.MeshBasicMaterial({color:0xffca60}),count)
  const motes=new T.InstancedMesh(new T.OctahedronGeometry(.045),new T.MeshBasicMaterial({color:0x97fffb,transparent:true,opacity:.74}),54)
  scene.add(drops,paper,flares,motes)
  for(const m of [drops,paper,flares,motes]) m.frustumCulled=false
  const o=new T.Object3D()
  const place=(group,i,x,y,z,s=1)=>{o.position.set(x,y,z);o.scale.setScalar(s);o.updateMatrix();group.setMatrixAt(i,o.matrix)}
  let last=-1
  return (time,end,g)=>{
    for(let i=0;i<count;i++) {
      const [x,y,z,h]=points[i]
      if(last!==end) {
        o.rotation.set(.26,.2,.2)
        const height=((y+21-end*(4+h*.35))%15+15)%15-6
        o.position.set(x,height,z);o.scale.set(.63,h*.34+1,.5);o.updateMatrix();drops.setMatrixAt(i,o.matrix)
        if(i<16) {
          o.rotation.set(h+end,h+2*end,h*2+end)
          place(paper,i,x+end*.78,((y+21-end*.78)%15+15)%15-6,z,1.24)
        }
      }
      o.rotation.z=time
      place(flares,i,x,((y+6+time*.17)%15)-6,z,(.6+.47*Math.sin(h+time*1.85)))
    }
    if(last!==end) drops.instanceMatrix.needsUpdate=paper.instanceMatrix.needsUpdate=true
    flares.instanceMatrix.needsUpdate=true;last=end
    motes.count=0
    if(g) for(const p of g.echoes) for(let i=0;i<18;i++) {
      const [,y,,h]=points[i],k=(h+time*1.1)%1
      place(motes,motes.count++,p.x+Math.cos(h*17)*.41-Math.sin(p.angle)*k*(p.walk?1:0),p.y+k*1.47,p.z+Math.sin(y*3)*.38-Math.cos(p.angle)*k*(p.walk?1:0),1-k*.8)
    }
    motes.instanceMatrix.needsUpdate=true
  }
}
