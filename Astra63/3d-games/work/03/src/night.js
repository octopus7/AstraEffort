import {lanternPost,nightReady,sin,cos,clamp,TAU} from './game.js'
import {camera} from './draw.js'
import {castleMotion,traveler} from './actors.js'
import {fox} from './grove.js'

const gold=0xffce59,ivory=0xfff1a2,ember=0xff721b
const shades=[0xff729a,0x57eeff,0xffc647,0xbb8dff,0x73ffcc]
// A light drifts from the terrace toward the selected point in the sky.
// In portrait the view widens vertically, keeping its full trail in frame.
export function releaseLight(watch,x,y){
  if(watch.time-watch.song<.34)return false
  watch.song=watch.time
  const q=watch.night,n=q.count++
  if(watch.time-(q.hop??-5)>1.75)q.hop=watch.time
  q.lights.push({n,start:watch.time,x:clamp(x??[.349,.74,.52,.19,.82][n%5],.145,.855),
    y:clamp(y??[.242,.28,.161,.376,.186][n%5],.15,.418)})
  if(q.lights.length>10)q.lights.shift()
  return true
}

function lantern(m,x,y,z,k,yaw,glows,c=ember){
  m.frame(x,y,z,yaw,k)
  const b=m.box.bind(m)
  b(0,0,0,.745,.821,.745,c,0,0,0,1)
  b(0,-.11,0,.771,.449,.77,0xffb32e,0,0,0,1)
  b(0,-.167,0,.792,.182,.792,ivory,0,0,0,1)
  for(const d of [-1,1]){
    b(0,d*.433,0,.601,.116,.601,0x912438)
    b(0,d*.398,0,.682,.05,.682,gold,0,0,0,1)
    if(k>.39)b(d*.327,0,.397,.045,.84,.031,0xff7a21,0,0,0,1)
  }
  if(k>.39){
    b(0,.014,.417,.23,.23,.051,ivory,0,.785,0,1)
    b(0,-.571,0,.091,.245,.091,0xff3758,0,0,0,1)
  }
  glows?.push([x,y,z+.39*k,k*1.53,c])
}
export function lanternStand(m,s,t){
  if(!nightReady(s)||s.island!==4&&s.flight?.to!==4)return
  const {x,z}=lanternPost
  for(const d of [-1,1]){
    m.frame(x+d*.99,3,z)
    m.box(0,.806,0,.16,1.64,.16,0xab3a21)
    m.box(0,.126,0,.46,.241,.46,0x183662)
    m.box(0,.262,0,.39,.066,.39,gold)
    m.box(0,1.637,0,.64,.085,.64,gold)
    lantern(m,x+d*.99,5.02,z,.68,t*.36+d)
  }
  lantern(m,x,4.29+.128*sin(t*2),z,.92,t*.85)
}

function bloom(m,x,y,z,r,f,n,glows){
  const col=shades[n%5],shape=n%3
  const fade=1-f,spread=r*(1-.94*fade**3)
  m.frame(x,y,z)
  for(let j=0;j<40;j++){
    const a=TAU*j/40
    let u=sin(a),v=cos(a)
    if(shape===0){
      u=u*u*u
      v=(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*.061+.1
    }else if(shape===1){
      const s=.52+.48*Math.abs((j%8)-4)*.25
      u*=s;v*=s
    }
    const X=u*spread,Y=v*spread-r*f*f*.445
    const size=r*(.048+.013*cos(j*5+f*11))*Math.min(1,fade*3.4)
    const tone=j%4===0?ivory:col
    m.box(X,Y,0,size,size*1.19,size,tone,0,f*5,0,1)
    if(f<.86){
      m.box(.86*X,.86*Y,0,size*.49,size*.91,size*.52,col,0,-a,0,1)
      if(!(j%2))glows.push([x+X,y+Y,z+.16,r*.219*fade,tone])
    }
    if(j%4===1){
      const q=r*(.18+.41*f)*sin(a*11)
      m.box(u*q,v*q-r*f*f*.48,.04,size,size,size,ivory,0,a,0,1)
    }
  }
  glows.push([x,y,z+.09,r*(.75+.21*f),col])
}
export function lanternNight(m,s,watch,ratio,render,isle,far){
  const t=watch.time,q=watch.night,narrow=ratio<1
  const cam=camera(0,2.28,6.46,0,narrow?-.058:-.04,narrow?1.37:1.09,ratio)
  const glows=[],b=m.box.bind(m)
  const front=narrow?-.57:-1.19
  const castle={mesh:isle(4),ox:narrow?.41:2.84,oy:-2.17,oz:-31,turn:-.21,size:narrow?.81:1}
  m.frame(castle.ox,castle.oy,castle.oz,castle.turn,castle.size)
  castleMotion(m,t,s)
  // Star lights run across the battlements and illuminate each tower.
  for(let j=-11;j<=11;j++){
    const x=j*.482,y=6.25-.52*cos(j*.47)
    b(x,y,1.43,.13,.194,.138,j%2?ivory:gold,0,.785,0,1)
  }
  for(const x of [-5.65,-1.081,1.081,5.65]){
    const inner=Math.abs(x)<2,z=inner?-2.2:.86
    glows.push([castle.ox+(x*.978+z*.208)*castle.size,
      castle.oy+(inner?9.75:6.1+.33*Math.sign(x))*castle.size,
      castle.oz+(z*.978-x*.208)*castle.size,2.48*castle.size,0xff832e])
  }
  // Pixel-space directions are converted into positions along the camera ray.
  function point(u,v,d){
    return cam.eye.map((x,j)=>x+d*(cam.look[j]+cam.right[j]*(2*u-1)/cam.lens[0]+cam.up[j]*(1-2*v)/cam.lens[1]))
  }
  const skySize=d=>d*Math.min(1,ratio)/cam.lens[1]
  const moon=point(.17,narrow?.18:ratio>1.56?.253:.235,47),size=skySize(47)*.117
  m.frame(...moon)
  for(let j=-6;j<=6;j++){
    const h=j/6.5
    b(0,h*size,0,Math.sqrt(1-h*h)*size*2,size*.159,size*.14,0xffefb5,0,0,0,1)
  }
  glows.push([...moon,size*3.28,0xffaa63])
  m.frame()
  for(let j=0;j<146;j++){
    const x=(j*.618)%1,y=.41*((j*.73841)%1)
    const p=point(x,y,51),k=.048+.043*sin(j*2+t*2.66)
    b(...p,k,k,k,ivory,0,.785,0,1)
    if(j%8===1){
      b(...p,.058,.41,.058,ivory,0,0,0,1)
      b(...p,.258,.055,.058,ivory,0,0,0,1)
    }
  }
  for(let j=0;j<54;j++){
    const x=(.618*j+.031*sin(t*.4+j))%1
    const y=.746-((t*.039+j*.49157)%1)*.963
    if(y<-.05||Math.abs(x-.527)<.122&&y>.26&&y<.67)continue
    const p=point(x,y,16+j%6*2.99)
    lantern(m,...p,.19+.091*(j%4),t*.32+j,glows,j%4?ember:0xff5277)
  }
  // Gold inlaid timber and the two rows of lantern posts on the overlook.
  m.frame()
  for(let j=-12;j<=12;j++){
    b(j*.574,-.164,.86,.565,.32,4.51,j%2?0x513549:0x653e42)
    for(const z of [-.95,1.41])b(j*.574,.002,z,.061,.021,.061,gold)
  }
  b(0,.012,.17,13.96,.021,1.91,0x28347e)
  for(let side of [-1,1]){
    for(const z of [-.84,1.14]){
      b(0,.027,z,13.89,.023,.072,gold,0,0,0,1)
      b(0,.026,z+side*.116,13.87,.019,.048,0xab561d)
    }
    for(let j=0;j<13;j++){
      const x=side*(1.91+.391*j)
      b(x,.028,.199,.293,.019,.293,0x4874a1,.785)
      if(j%3===0)b(x,.039,.199,.172,.018,.172,gold,.785,0,0,1)
    }
    b(0,.362,-1.16,14,.124,.14,0x812d30)
    b(0,.431,-1.16,14,.027,.146,gold,0,0,0,1)
    for(let j=0;j<3;j++){
      const x=side*((narrow?1.98:3.54)+j*1.44)
      m.frame()
      b(x,.678,-1.152,.22,1.37,.21,0x98322e)
      b(x,.183,-1.152,.381,.375,.389,0x243059)
      b(x,1.338,-1.152,.44,.108,.44,gold)
      lantern(m,x,1.762,-1.15,.791,.23*side,glows)
    }
    m.frame()
  }
  for(const [x,z] of [[front,0],[front+1.43,.179]]){
    b(x,.029,z,.918,.01,.471,0x171638)
    b(x,.029,z,.587,.012,.674,0x171638)
  }
  const scale=narrow?.87:1.01,lift=sin(Math.PI*clamp((t-watch.song)/.55,0,1))
  const lampX=front+.735*scale,lampY=1.329*scale+.036+.018*sin(t*2),lampZ=.125
  traveler(m,front,.047,0,.29,t,{...s,run:0,lift},scale)
  fox(m,{fox:{x:front+1.43,y:.033,z:.179,yaw:.63,side:1,born:-3,hop:q.hop??-5},run:0,elapsed:t},t,.613)
  if(t-watch.song>.52)lantern(m,lampX,lampY,lampZ,.47,t*.28,glows)
  for(const p of q.lights){
    const a=t-p.start
    if(a>=2.72)continue
    const dest=point(p.x,p.y,19),col=shades[p.n%5]
    if(a<1.12){
      for(let j=0;j<13;j++){
        const f=clamp((a-j*.026)/1.12,0,1)
        const X=lampX+(dest[0]-lampX)*f*f+.294*sin(f*Math.PI*2)
        const Y=lampY+(dest[1]-lampY)*f,Z=lampZ+(dest[2]-lampZ)*f
        if(!j)lantern(m,X,Y,Z,.48+f*.411,t*1.77,glows,col)
        else{
          m.frame(X,Y,Z)
          const k=.082*(1-j/13)
          b(.048*sin(j),0,0,k,k,k,j%2?ivory:col,0,t,0,1)
        }
      }
    }else bloom(m,...dest,skySize(19)*.234,(a-1.12)/1.6,p.n,glows)
  }
  m.lightStart=m.count
  for(const g of glows)m.glow(...g)
  render(cam,[castle,far],m,t,'dusk')
  return cam
}
