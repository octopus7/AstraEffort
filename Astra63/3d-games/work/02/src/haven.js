import * as T from 'three'
import {canvas,group,Parts,rng,gradientTexture} from './geometry.js'
import {earthrise} from './moon.js'
import {ferry} from './shuttle.js'
import {waveDelay,clamp} from './combat.js'
import {energyWall} from './wall.js'
import {floor} from './surface.js'

const sides=[-1,1],cyan='+#5cf5ff',lamp='+#e6ffff',amber='+#ffaa26'
const steel=0x526783,silver=0xacbbca,ink=0x101a2c,slate=0x28384e,orange=0xd86722

function deck(scene){
  const tex=canvas(1024,1024,(c,w,h)=>{
    const r=rng(55)
    function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
    rect(0,0,w,h,'#1d2d42')
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){
      const width=w/6,x=i*width,y=j*width
      c.save();c.translate(x,y)
      const g=c.createLinearGradient(0,0,0,width)
      g.addColorStop(0,'#354c64');g.addColorStop(1,'#536580')
      rect(1,1,width-2,width-2,g)
      rect(1,1,width-2,1,'#7892a9')
      rect(8,12,1,width-25,'#354c64')
      for(let k=0;k<2;k++){
        const a=k?width-17:7
        rect(a,5,10,3,'#152840')
        rect(a,8,10,1,'#7c8fa2')
        rect(a,width-13,10,5,'#2b3b4f')
        rect(a+2,width-12,5,2,'#637890')
      }
      c.strokeStyle='#2f485d';c.lineWidth=1
      c.beginPath();c.moveTo(18,34);c.lineTo(31,21);c.lineTo(142,21);c.lineTo(151,30);c.stroke()
      c.restore()
    }
    for(const k of sides){
      c.save();c.translate(512,0);c.scale(k,1)
      rect(362,0,145,h,'#263647')
      rect(367,0,5,h,'#ffe393')
      rect(380,0,2,h,'#8196a4')
      rect(251,0,16,h,'#20344b')
      for(let j=0;j<64;j++){
        rect(253,j*16,12,4,'#0a1d33')
        rect(392,j*16,64,9,'#445166')
        if(j%2===0){
          c.save();c.translate(386,j*16);c.transform(1,.48,0,1,0,0)
          rect(0,0,18,16,'#cf832b');c.restore()
        }
      }
      for(let j=0;j<4;j++){
        const y=j*256
        c.fillStyle='#adcbd3a6'
        c.beginPath();c.moveTo(0,y+74);c.lineTo(41,y+98);c.lineTo(41,y+115);c.lineTo(0,y+91);c.fill()
        rect(47,y+58,2,84,'#bdcfd674')
        rect(250,y+61,18,62,'#4d6680')
        for(let j=0;j<4;j++)rect(253,y+66+14*j,12,7,'#e6a945')
        const g=c.createRadialGradient(391,y+131,1,391,y+131,187)
        g.addColorStop(0,'#4ddfff66');g.addColorStop(1,'#609dff00')
        rect(204,y-56,374,374,g)
      }
      c.restore()
    }
    for(let i=0;i<11000;i++)rect(w*r(),h*r(),.8+6*r(),.9,i%2?'#11192f28':'#faffff15')
  })
  tex.wrapT=T.RepeatWrapping;tex.repeat.y=2.75;tex.anisotropy=4
  floor(scene,tex,24,66,-.012,-20,.71,.22)
}

function word(scene,x,y,z,w,h,paint){
  const map=canvas(768,160,(c,W,H)=>{
    c.textBaseline='middle';c.textAlign='center'
    c.font='700 129px Barlow, sans-serif'
    paint(c,W,H)
  })
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false}))
  m.position.set(x,y,z);scene.add(m)
  return m
}
function hull(scene){
  const p=new Parts(scene)
  p.box(ink,0,13.4,-14,31,1,57)
  for(const k of sides){
    const x=k*12.4
    p.box(slate,x,1,-13,2.14,2,55)
    p.box(silver,x,2,-13,2.2,.18,55)
    p.box(slate,x,11.9,-13,2.14,3,55)
    p.box(ink,k*10.5,12.4,-13,2.2,1.4,55)
    p.box(slate,k*1.3,12.1,-13,2.6,1.5,55)
    for(let j=0;j<3;j++){
      const X=k*(8.3-j*.43)
      p.pipe(j===0?orange:steel,[X,12.03,12],[X,12.03,-40],.345)
    }
    for(let j=0;j<8;j++){
      const z=11-j*7
      // Heavy portal frames with tall open observation windows.
      p.box(ink,x,6.2,z,2.8,12.4,1.34)
      p.box(steel,k*11.82,4.56,z+.689,1.52,5.94,.071)
      p.box(ink,k*11.82,4.42,z+.745,1.32,5.41,.073)
      p.box(cyan,k*11.33,4.65,z+.798,.093,4.36,.082)
      for(let j=0;j<7;j++)p.box(j===6?amber:slate,k*11.92,3.22+j*.47,z+.805,.77,.251,.09,0,0,.18*k)
      p.box(steel,k*11.18,4.8,z,.57,8.4,1.07)
      p.box(silver,k*10.85,4.68,z,.14,7.29,.88)
      p.box(orange,k*10.74,3.64,z,.13,1.96,.89)
      p.box(ink,k*10.69,5.84,z,.24,3.5,.4)
      p.box(cyan,k*10.54,5.84,z,.08,2.93,.183)
      p.box(slate,k*10.73,1.21,z,1.04,2.4,1.64)
      p.box(amber,k*10.17,1.82,z,.097,.16,1.62)
      p.link('box',ink,[x,6.17,z],[k*6.39,12.64,z],1.77,1.53)
      p.link('box',steel,[k*11.16,6.42,z],[k*6,12,z],1.14,1.67)
      p.link('box',cyan,[k*10.65,6.83,z+.852],[k*6.44,11.35,z+.852],.116)
      p.box(slate,k*4.43,11.45,z,8.93,1.17,1.84)
      p.box(ink,k*4.43,10.81,z,6.14,.21,1.01)
      p.box(lamp,k*4.43,10.67,z,5.64,.12,.55)
      p.box(lamp,k*1.87,11.26,z-3.52,.22,.24,5.78)
      p.box(steel,k*12.21,8.59,z-3.55,.43,.17,6)
      p.box(slate,k*12.15,5.33,z-3.48,.24,6.81,.19)
      p.box(silver,k*11.4,2.39,z-3.41,.25,.18,6.08)
      p.box(ink,k*11.15,1.23,z-3.48,.91,1.78,5.58)
      p.box(steel,k*10.66,1.31,z-3.48,.12,1.38,5.27)
      p.box(cyan,k*10.53,1.88,z-3.48,.19,.084,4.92)
      p.box('+#7ce1ff',k*8.49,.014,z-3.47,.11,.025,4.34)
      for(let i=0;i<8;i++)p.box(ink,k*10.54,.85,z-1.86-i*.46,.12,.57,.23,0,0,-k*.23)
      if(j%2===0){
        const c=group(scene,k*10.43,3.62,z+.71)
        word(c,0,0,0,1.44,.9,(ctx,W,H)=>{ctx.fillStyle='#ffe8bc';ctx.fillText('0'+(j/2+1),W/2,84)})
        c.rotation.y=-k*1.05
      }
    }
  }
  p.finish(false)
  // Orbital structures outside the glazing stand against a moving planet.
  const outer=new Parts(scene),r=rng(458)
  for(const k of sides)for(let i=0;i<19;i++){
    const x=k*(22+r()*21),z=21-i*3.21,y=r()*9-2.5
    outer.box(ink,x,y-7,z,3.22,14,3.28)
    outer.box(steel,x,y,z,2.96,.26,3.34)
    outer.box(orange,x,y-1.18,z,3.26,.48,3.35)
    outer.box(slate,x,y+.94,z,.13,1.94,.12)
    outer.box('+#ff415e',x,y+2,z,.19,.31,.2)
    for(let j=0;j<5;j++)outer.box(j%2?cyan:lamp,x-1.62*k,y-2-j*.51,z,.12,.11,2.28)
  }
  outer.finish(false)
}

function shelter(scene){
  const p=new Parts(scene),gate=group(scene),panels=[]
  for(const k of sides){
    p.box(slate,k*11,6,-39.75,7.8,13,1.73)
    p.box(steel,k*8.55,4.67,-38.51,2.91,9.3,1.05)
    p.box(orange,k*8.55,3.86,-37.95,2.93,2,.14)
    p.box(ink,k*7.56,4.44,-37.64,1.15,8.88,1.35)
    p.box(silver,k*6.99,4.4,-37.14,.34,8.8,.76)
    p.box(lamp,k*8.47,7.12,-37.81,.27,2.61,.12)
    p.box(slate,k*11.41,5,-38.56,1.83,10,1.76)
    for(let i=0;i<7;i++)p.box(ink,k*12.45,1.9+i*.65,-37.52,2.15,.36,.4)
    const slide=group(gate),d=new Parts(slide)
    d.box(ink,3.51*k,4.26,-39,7.02,8.62,.59)
    d.box(steel,3.55*k,4.24,-38.64,6.86,8.31,.17)
    d.box(silver,3.56*k,4.18,-38.38,6.32,7.81,.43)
    d.box(orange,3.56*k,3.86,-38.082,6.34,2.03,.19)
    d.box(ink,.24*k,4.26,-38,.41,8.6,.15)
    d.box(amber,.23*k,4.26,-37.88,.107,8.32,.19)
    for(const v of sides){
      d.link('box',slate,[k*6.6,4.18+v*2.03,-38.1],[k*4.96,4.18+v*3.87,-38.1],.47,.33)
      for(let i=0;i<3;i++)d.link('box',lamp,[k*(1.84+i*1.3),3.86,-37.93],[k*(1.17+i*1.3),3.86+v*.63,-37.93],.215)
      for(let i=0;i<9;i++)d.box(ink,k*(1+i*.64),4.22+v*3.43,-38.1,.29,.22,.27)
    }
    d.finish(false)
    panels.push({slide,k})
  }
  p.box(ink,0,11,-39,29,5,2.4)
  p.box(steel,0,10.2,-37.73,20,3.65,1.22)
  p.box(ink,0,10.2,-36.99,16.4,3,.54)
  p.box(silver,0,8.57,-36.94,18.2,.23,.4)
  p.box(slate,0,3.1,-51,25,6.25,.69)
  for(let i=-8;i<=8;i++)p.box(i%2?lamp:cyan,i*1.42,5,-50,.68,.26,.27)
  const label=word(scene,0,10.22,-36.66,13.46,2.69,(c,w,h)=>{
    c.fillStyle='#e2fcff';c.fillText('HAVEN',279,80)
    c.fillStyle='#ffb234';c.fillText('05',614,80)
    c.fillRect(485,30,7,103)
  })
  p.finish(false)
  const lamps=group(scene),lights=new Parts(lamps)
  for(const k of sides){
    lights.box(lamp,7.52*k,4.35,-36.91,.46,8.25,.13)
    lights.box(lamp,7.22*k,10.18,-36.63,1.18,1.26,.12)
    for(let j=0;j<9;j++)lights.box(lamp,k*9.04,.029,-3.6*j-2,.24,.035,1.07)
  }
  lights.finish(false)
  const signal=new T.MeshBasicMaterial()
  lamps.children[0].material=signal
  const halo=new T.SpriteMaterial({map:gradientTexture([[0,'#c4ffffee'],[.28,'#52e3ff93'],[1,'#00bcff00']]),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const ship=ferry(scene,halo)
  ship.body.rotation.y=.61;ship.body.scale.setScalar(1.41)
  return run=>{
    const done=run.total===run.kills,t=run.time
    label.material.opacity=run.wave===2&&!done?.21:1
    const u=done?clamp(1-run.wait/waveDelay,0,1):0
    const a=clamp(u*1.65,0,1),open=a*a*(3-2*a)
    for(const {slide,k} of panels)slide.position.x=7.03*k*open
    const strength=done?1:.68+.32*Math.sin(t*5)
    signal.color.set(done?0x26ffa4:0xff6031).multiplyScalar(strength)
    scene.userData.glow=done?-1:strength
    ship.body.visible=done
    ship.body.position.set(1.57-u,2.18+1.15*u*u,-45+3.2*u)
    for(const plume of ship.jets)plume.scale.y=u*(.79+.11*Math.sin(t*30))
  }
}

export function haven(scene){
  deck(scene);hull(scene)
  const planet=earthrise(scene,-43,-10,-49,26),gate=shelter(scene),wall=energyWall(scene)
  return run=>{gate(run);wall(run);planet(run.time)}
}
