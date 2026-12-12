import {camera} from './draw.js'
import {islands,pads,gems,cos,sin,localCount,ringCount,trackedRing} from './game.js'
import {castleMotion,sails,crystal} from './actors.js'
import {sockets} from './relics.js'

// Use the same anchors to project the real island meshes and place their
// selection buttons. Pixel distances are converted on the camera's image plane.
function layout(w,h){
  const narrow=w<h*.96,span=Math.min(w*.326,h*.62)
  const size=Math.min(h*.22,w*.263)
  const home=h<410?.768:w<=550&&h<700?.724:.772
  return islands.map((o,i)=>({
    x:w/2+(i===2?-span:i===3?span:0),
    y:h*(i===0?home:i===4?.255:i===1?.508:.486),
    width:narrow&&(i===4||i===0)?Math.min(size*1.35,h*.206):i===1?size*.90:size
  }))
}
// Use the same point on the curved path for the painted lane and its hit area.
function lane(points,p,w,h){
  const a=points[p.id],b=points[p.to],vertical=a.x===b.x
  const bend=vertical&&w>=h*.86&&w>660&&h>460?(p.id?1:-1)*Math.min(w*.11,h*.164):0
  let mid=.5
  if(vertical&&!bend&&h<700)mid=p.id?h<460?.356:.42:.33
  if(!vertical&&w<550&&p.id!==1)mid=p.id?.41:h<700?.37:.59
  const lift=!vertical&&p.id===1&&w<=550?Math.min(w*.031,14):0
  const x=k=>a.x+(b.x-a.x)*k+bend*sin(Math.PI*k),y=k=>a.y+(b.y-a.y)*k-lift*sin(Math.PI*k)
  return {x,y,mid,n:Math.ceil((Math.hypot(a.x-b.x,a.y-b.y)+Math.abs(bend))/Math.max(10,h*.021))}
}
const lanes=pads.filter(p=>p.id<p.to)
export function mapButtons(s,container){
  const points=layout(innerWidth,innerHeight)
  const current=s.flight?.to??s.island
  const goal=trackedRing(s),next=s.windRoute?.[0],full=s.rings.size===ringCount
  const hunt=document.querySelector('#huntRings')
  hunt.hidden=full
  hunt.textContent=next?'Resume Hunt':'Hunt Rings'
  document.querySelector('#atlas footer span').textContent=full?'All wind rings found · Prism Wings earned':
    next?s.windRoute.reduce((str,p)=>str+' → '+islands[p.to].name,islands[current].name):
    s.taken.size===30?'Choose a gold ring to earn Prism Wings':'Choose an island or a gold ring'
  document.querySelector('#ringPins').innerHTML=lanes.map(p=>{
    const {x,y,mid}=lane(points,p,innerWidth,innerHeight),done=s.rings.has(p.ring)
    const active=s.windRoute?.find(q=>q.ring===p.ring)
    const name=islands[p.id].name+' ↔ '+islands[p.to].name
    const angle=active?Math.atan2(points[active.to].y-points[active.id].y,points[active.to].x-points[active.id].x):0
    return '<button class="pin'+(active?' route':'')+(goal===p.ring?' goal':'')+'" data-ring="'+p.ring+
      '" style="left:'+x(mid)+'px;top:'+y(mid)+'px;--angle:'+angle+'rad" title="'+name+
      '" aria-label="'+(done?'Collected':'Track')+' wind ring · '+name+'" '+(done?'disabled':'')+'><i></i></button>'
  }).join('')
  container.innerHTML=islands.map((o,i)=>{
    const {x,y,width}=points[i],n=localCount(s,i),full=n===o.coins.length
    const here=i===current,flag=here?s.flight?'Landing':'You':next?.to===i?'Next':s.course===i?'Target':''
    const label='<span>'+o.name+'</span><strong><i class="coin"></i>'+n+' / '+o.coins.length+'</strong>'
    return '<button type="button" class="isle'+(here?' here':'')+(full?' full':'')+'" data-isle="'+i+
      '" style="left:'+x+'px;top:'+(y+width*.167)+'px;--size:'+width+'px">'+
      (flag?'<b>'+flag+'</b>':'')+label+'</button>'
  }).join('')
}
export function atlas(m,s,isle,render,w,h,t){
  const cam=camera(0,14,20,0,.47,.83,w/h),points=layout(w,h),objects=[]
  const unit=48/(h*cam.lens[1])
  function spot(x,y,d=24){
    const X=d*(x/w*2-1)/cam.lens[0],Y=d*(1-y/h*2)/cam.lens[1]
    return [X,14+Y*cam.up[1]+d*cam.look[1],20+Y*cam.up[2]+d*cam.look[2]]
  }
  // The dashed lanes use the launch-pad graph, including the central transfer.
  for(const p of lanes){
    const {x,y,mid,n}=lane(points,p,w,h)
    const active=s.windRoute?.find(q=>q.ring===p.ring),done=s.rings.has(p.ring)
    const gold=s.windRoute?!!active:p.id===s.island||p.to===s.island
    for(let j=1;j<n;j++){
      const k=(j+(active?(active===p?1:-1)*(t*4%1):0))/n
      if(Math.abs(k-mid)*n<.86)continue
      m.frame(...spot(x(k),y(k),31),0,unit*(active?1.63:1))
      m.box(0,0,0,6.2,6.2,6.2,active?j%3?0xffc928:0xfffecc:done?0x59ffd6:gold?0xffe576:0xe1fbff,0,.785,0,1)
    }
  }
  for(let j=0;j<19;j++){
    const k=j*2.4
    m.frame(...spot(w*(.5+.47*sin(k)),h*(.5+.471*cos(k)),36),0,unit*(1+.37*cos(j))*Math.min(1,h/680))
    m.box(0,0,0,148,14,50,0xb5e7ff,0,0,0,1)
    m.box(-19,12,0,71,28,38,0xd8f5ff,0,0,0,1)
    m.box(37,9,0,42,16,29,0xcaf2ff,0,0,0,1)
  }
  for(const [i,o] of islands.entries()){
    const q=points[i],k=unit*q.width/(2*o.r)
    const [x,y,z]=spot(q.x,q.y)
    objects.push({mesh:isle(i),ox:x,oy:y,oz:z,size:k})
    m.frame(x,y,z,0,k)
    if(i===4)castleMotion(m,t,s)
    if(i===1)sockets(m,s,4.51,-1.115,.9)
    if(i===3){m.frame(x,y,z-1.3*k,0,k);sails(m,t)}
    // Plot each remaining coin at its game position on the miniature terrain.
    for(const c of o.coins)if(!s.taken.has(c.coin)){
      const scale=Math.max(k,unit*6.8)
      m.frame(x+(c.x-o.x)*k,y+(c.y-o.y+.17)*k,z+(c.z-o.z)*k,0,scale)
      m.box(0,0,0,.61,.61,.19,0xc06a19,0,.785,0,1)
      m.box(0,.04,.082,.48,.48,.29,0xffe451,0,.785,0,1)
    }
    if(o.gem&&!s.found.has(i)){
      const g=gems[i-1]
      m.frame(x+(g.x-o.x)*k,y+(g.y-o.y+.45)*k,z+(g.z-o.z)*k,t,k)
      crystal(m,o.gem,1.55,t)
    }
  }
  render(cam,objects,m,t,'atlas'+w+','+h)
  return cam
}
