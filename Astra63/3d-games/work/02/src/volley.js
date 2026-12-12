import {hitRadius,intercept} from './wisp.js'

// A held stick can slide along an arena edge. Split the path where each
// component reaches a boundary, then check the remaining moving sphere.
export function crossing(p,o){
  let {x,z,vx,vz}=p
  if(!vx&&!vz)return intercept(p,o)
  const toX=vx?((vx>0?7.6:-7.6)-x)/vx:Infinity
  const toZ=vz?((vz>0?5.6:-6)-z)/vz:Infinity
  let t=0
  for(;;){
    const edge=Math.min(vx?toX:Infinity,vz?toZ:Infinity)
    const contact=t+intercept({x,z},t?{...o,x:o.x+o.vx*t,y:o.y+o.vy*t,z:o.z+o.vz*t}:o,vx,vz)
    if(contact<=edge)return contact
    x+=vx*(edge-t);z+=vz*(edge-t)
    if(edge===toX)vx=0
    if(edge===toZ)vz=0
    t=edge
  }
}

// Only tell the player to stop after testing *all* three lanes. The nearest
// orb on screen need not be the one that will cross the player's movement.
export function volleyRisk(run,other){
  const p=run.player
  let time=Infinity,still=Infinity,threat=null
  const paths=[]
  for(const o of run.orbs){
    if(!o.queen||o.z>p.z+hitRadius)continue
    const t=crossing(p,o)
    const rest=intercept(p,o)
    paths.push(o)
    if(rest<still)still=rest
    if(t<time){time=t;threat=o}
  }
  if(!paths.length)return
  const danger=time<Infinity&&time>=p.immune&&!p.boost
  const stop=danger&&still===Infinity&&!other
  const action=stop?'STOP':p.pulse<=0?'PULSE':p.dash<=0?'DASH':'DODGE'
  const label=danger?action+'  '+(Math.ceil(time*10)/10).toFixed(1)+'s':
    time===Infinity&&still<Infinity&&!other?'KEEP MOVING':''
  return {paths,threat:danger?threat:null,time,stop,label}
}
