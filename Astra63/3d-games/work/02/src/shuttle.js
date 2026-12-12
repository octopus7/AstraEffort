import * as T from 'three'
import {Parts,group,gradientTexture} from './geometry.js'
import {clamp,waveDelay} from './combat.js'

const ice='+#cfffff',blue='+#17cfff',orange=0xff7228,pale=0xe4eef2,steel=0x415070,dark=0x17253e

export function ferry(scene,halo){
  const body=group(scene),p=new Parts(body),jets=[]
  p.plate(pale,.14,0,0,6.35,1.87,2.42)
  p.plate(steel,.19,-.71,0,6.61,.82,2.18)
  p.plate(pale,-2.46,.02,0,2.73,1.49,2.19,0,0,.115)
  // The sloping cockpit and lower chin taper into the same nose.
  const frames=[[-5.03,-.42,-.18,.42],[-4.45,-.63,.13,.86],[-3.34,-.81,1.02,1.17],[-2.39,-.77,1.03,1.18]]
  const slices=frames.map(([x,min,max,r])=>[[x,min,-r*.68],[x,min,r*.68],[x,min+.14,r],[x,max,r*.87],[x,max,-r*.87],[x,min+.14,-r]])
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
    const a=slices[j],b=slices[j+1],n=(i+1)%6
    const tint=i===0?steel:i===3&&j===1?0x206586:i>=2&&i<=4&&j?0x153352:pale
    p.face(tint,[a[i],b[i],b[n],a[n]])
  }
  p.face(pale,slices[0])
  p.plate(orange,-.48,1,0,3.34,.41,1.75)
  p.plate(dark,1.47,1.03,0,1.62,.44,1.74)
  p.plate(steel,3.25,.36,0,2.19,1.18,1.76,0,0,.24)
  p.plate(pale,.91,.08,0,1.94,.32,7.31)
  for(const k of [-1,1]){
    p.box(orange,-1.97,.09,k*1.212,.39,1.43,.095)
    p.plate(dark,-.14,.35,k*1.226,2.85,.55,.08)
    for(let i=0;i<5;i++)p.plate(ice,-1.23+i*.54,.35,k*1.268,.312,.27,.082)
    p.plate(steel,1.96,.33,k*1.225,1.18,.942,.084)
    p.box(orange,1.96,.33,k*1.28,.73,.24,.064)
    p.plate(pale,-2.68,-.26,k*1.18,1.21,.97,.099)
    for(const x of [-2.87,-2.48])for(const h of [-1,1])
      p.box(orange,x,-.26+h*.138,k*1.248,.382,.159,.044,0,0,h*.79)
    p.link('box',blue,[-4.34,.116,k*.815],[-3.31,.851,k*1.092],.071)
    p.plate(0x235e7d,-2.96,.644,k*1.101,.634,.234,.082)
    p.plate(orange,3.62,1.3,k*.73,1.21,1.98,.205,0,0,-.53)
    p.plate(pale,4,1.92,k*.73,1.14,.38,.218,0,0,-.1)
    p.plate(steel,1.22,.047,k*3.3,3.21,1.07,1.18,0,-k*.1)
    p.plate(orange,.42,.21,k*3.26,1.77,1.05,1.26,0,-k*.1)
    p.plate(pale,.92,.36,k*3.29,1.67,.85,1.27,0,-k*.1)
    p.plate(dark,2.68,.04,k*3.447,.58,.91,1.014)
    p.plate(blue,3.01,.04,k*3.447,.22,.664,.77)
    p.plate(ice,3.14,.04,k*3.447,.15,.45,.58)
    p.plate(ice,-3.64,-.43,k*1.113,.62,.115,.1)
    p.plate(dark,1.45,.12,k*3.962,1.68,.303,.089)
    p.box(ice,1.46,.12,k*4.018,1.38,.083,.043)
    for(const x of [-2.43,1.9]){
      p.plate(dark,x,-1,k*.88,.878,.64,.74)
      p.plate(blue,x,-1.33,k*.88,.74,.135,.58)
      const plume=group(body,x,-1.38,k*.88),j=new Parts(plume)
      j.fang(blue,[0,0,0],[0,-1.72,0],.65)
      j.fang(ice,[0,0,.09],[0,-1.21,.09],.44)
      j.finish(false)
      const light=new T.Sprite(halo)
      light.position.y=-.44;light.scale.set(2.1,3.3,1)
      plume.add(light);jets.push(plume)
    }
  }
  p.finish(false)
  return {body,jets}
}

export function evacuation(scene){
  const halo=new T.SpriteMaterial({map:gradientTexture([[0,'#c4ffffee'],[.28,'#52e3ff93'],[1,'#00bcff00']]),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const lead=ferry(scene,halo),last=ferry(scene,halo)
  function fly({body,jets},x,y,z,yaw,bank,gas,t){
    body.position.set(x,y,z)
    body.rotation.set(-bank*.55,yaw,bank,'YXZ')
    for(const [j,flame] of jets.entries()){
      flame.visible=gas>.01
      flame.scale.y=gas*(1+.12*Math.sin(33*t+j*2.7))
      flame.rotation.z=-bank*2.6
    }
  }
  return run=>{
    const t=run.time
    lead.body.visible=t<6.3
    if(lead.body.visible)fly(lead,-11.94-2.2*t-1.25*t*t,4.61+.79*t+.23*t*t,-20.3+2.74*t,.97-.091*t,-.144-.016*t,1.023,t)
    const u=run.kills===run.total?clamp(1-run.wait/waveDelay,0,1):0
    const a=u*u,gas=clamp(u*6,0,1)
    scene.userData.craft=lead.body.visible?lead:last
    fly(last,6.4-16.8*a*u,4.06+4.45*a,-38.1+17.9*a,.72-.37*a,-.183*a,gas*1.51,t)
  }
}
