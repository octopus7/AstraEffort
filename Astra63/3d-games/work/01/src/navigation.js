import {corners,gates,length,road} from './physics.js'

// The centreline uses a smoothstep heading. Each bend reaches peak curvature
// at its midpoint. Announce the following bend as soon as we pass that apex.
export const turns=corners.map(([start,end,heading],index)=>{
  const delta=heading-(corners[index-1]?.[2]||0)
  const rate=Math.abs(delta)/(end-start),right=delta>0
  const level=rate<.36?0:rate<.60?1:2
  const name=['Easy ','','Tight '][level]+(right?'Right':'Left')
  return {start,end,right,level,name,index,entry:start+(end-start)*.19,apex:(start+end)*.5}
})
const finish={index:turns.length,name:'Finish',level:3,entry:length}
const colors=['#69fbdd','#d9ff36','#ffb34d','#ffffff']
export function routeNote(s){
  const turn=turns.find(t=>s<t.apex)||finish
  const distance=Math.max(0,turn.entry-s)
  return {turn,meters:Math.ceil(distance/5)*5}
}
export function navigatorPanel(){
  const node=id=>document.getElementById(id)
  const map=node('chart').getContext('2d'),panel=node('navigator')
  const distance=node('turnDistance')
  const disc=map.createRadialGradient(180,180,18,180,180,175)
  disc.addColorStop(0,'#140e2e73');disc.addColorStop(.88,'#170f30a3');disc.addColorStop(1,'#110c26c9')
  function stroke(color,w){map.lineWidth=w;map.strokeStyle=color;map.stroke()}
  function circle(x,y,r){map.beginPath();map.arc(x,y,r,0,6.284)}
  function fill(color){map.fillStyle=color;map.fill()}
  let active=null,range=-1
  return function radar(c,ghost){
    const {turn,meters}=routeNote(c.s),color=colors[turn.level]
    if(active!==turn){
      active=turn
      panel.style.setProperty('--turn',color)
      panel.dataset.index=turn.index
      node('turnName').textContent=turn.name
      node('turnSymbol').setAttribute('href',turn===finish?'#flag':'#turn'+turn.level)
      node('turnIcon').style.transform=turn.right||turn===finish?'':'scaleX(-1)'
    }
    if(range!==meters){
      range=meters
      panel.classList.toggle('now',!meters)
      distance.textContent=meters?meters+' m':'Now'
    }
    const origin=road(c.s,c.x)
    const axis=origin.a*.72+road(c.s+90).a*.28
    const scale=1.48
    map.clearRect(0,0,360,360)
    circle(180,180,170);fill(disc);stroke('#fff5',2)
    map.save();map.clip()
    map.lineJoin='round';map.lineCap='round'
    // Heading ticks and a faint ring keep the map readable against red gravel.
    circle(180,180,107);stroke('#ffffff24',1.8)
    map.save();map.translate(180,180);map.beginPath()
    for(let i=0;i<40;i++){
      map.moveTo(0,-164);map.lineTo(0,i%5?-159:-152)
      map.rotate(Math.PI/20)
    }
    stroke('#ffffff67',2.7);map.restore()
    map.translate(180,282);map.rotate(-axis)
    function project(s){
      const p=road(s)
      return [(p.x-origin.x)*scale,(p.z-origin.z)*scale]
    }
    function path(a,b){
      map.beginPath()
      for(let s=a;s<b;s+=3)map.lineTo(...project(s))
      map.lineTo(...project(b))
    }
    const limit=Math.min(c.s+210,length)
    path(c.s-46,limit)
    stroke('#130d29ef',28);stroke('#fff7fa',12)
    if(turn!==finish){
      path(Math.max(c.s,turn.start),Math.min(limit,turn.end))
      stroke(color,15)
      if(c.s<turn.entry-12){
        circle(...project(turn.entry),10)
        fill(color);stroke('#170b26',4)
      }
    }
    for(const gate of gates){
      if(gate<c.s+5||gate>limit)continue
      map.save();map.translate(...project(gate));map.rotate(road(gate).a)
      map.fillStyle='#110b29';map.fillRect(-21,-9,42,18)
      map.fillStyle='#fff'
      for(let i=0;i<6;i++)map.fillRect(-21+i*7,-7+i%2*7,7,7)
      map.restore()
    }
    if(ghost&&Math.abs(ghost.s-c.s)<205){
      const p=road(ghost.s,ghost.x)
      circle((p.x-origin.x)*scale,(p.z-origin.z)*scale,11)
      fill('#46faff');stroke('#16172d',4)
    }
    map.rotate(origin.a+c.yaw)
    map.beginPath();map.moveTo(0,-29);map.lineTo(-20,18);map.lineTo(0,10);map.lineTo(20,18);map.closePath()
    stroke('#180d31',9);fill('#d9ff36');stroke('#ffffed',2)
    map.restore()
  }
}
