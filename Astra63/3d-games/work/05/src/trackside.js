import * as T from 'three'
const {smoothstep,lerp}=T.MathUtils

// Keep the wide railway view, map and free camera unchanged. At the last
// notches of the follow zoom, shorten the view of the foreground only.
// Materials are collected before the train and its cargo enter the scene.
export function sightline(scene,renderer){
  const edge=new T.Plane(new T.Vector3(0,0,1),2000)
  const deck=new T.Plane(new T.Vector3(0,-1,0),.49)
  const planes=[edge,deck],whole=[],world=new T.Vector3()
  renderer.localClippingEnabled=true
  scene.traverse(obj=>{
    if(obj.isSprite||obj.userData.keepWhole)whole.push(obj)
    if(obj.parent?.userData.keepWhole)return
    if(!obj.isMesh||obj.material.transparent||obj.material.isShaderMaterial||obj.geometry.type==='PlaneGeometry')return
    obj.material.clippingPlanes=planes
    obj.material.clipIntersection=true
  })
  return (eye,engine,active)=>{
    const {dist,tilt,yaw}=eye
    if(!active||dist>=24||tilt>=.99){
      if(edge.constant!==2000){
        edge.constant=2000
        for(const prop of whole)prop.visible=true
      }
      return
    }
    // The cut follows the near rail in broadside views, then turns with
    // the observer as the pilot or tender comes around the corner.
    const turn=yaw-engine.yaw,f=Math.sin(turn),s=Math.cos(turn)
    const along=f*smoothstep(Math.abs(f),.24,.82)
    const dx=engine.dx*along-engine.dz*s,dz=engine.dz*along+engine.dx*s
    const extent=1.86*Math.abs(s)+4.6*Math.abs(along)
    const reach=lerp(extent,dist*1.72,Math.max(smoothstep(dist,15.5,24),smoothstep(tilt,.54,.99)))
    edge.normal.set(-dx,0,-dz)
    edge.constant=engine.x*dx+engine.z*dz+reach
    edge.normalize()
    for(const prop of whole)prop.visible=edge.distanceToPoint(prop.getWorldPosition(world))>=0
  }
}

export function zoomLimit(aspect,following){
  return following?lerp(13.65,10.65,smoothstep(aspect,.57,1.65)):15
}

// Distance required by the nearer edges of the cab and pilot, including
// perspective as the viewer turns. Keep horizontal room for the smoke hood.
export function engineFit(aspect,turn,pitch){
  if(aspect>=1.56)return 0
  const vertical=1/((aspect<1?.424475:.32492)*.926),k=vertical/aspect
  const s=Math.sin(turn),c=Math.cos(turn),rise=Math.sin(pitch),run=Math.cos(pitch)
  const side=t=>4.15*Math.abs(s*run+c*t)+1.37*Math.abs(c*run-s*t)
  const end=4.15*Math.abs(s)+1.37*Math.abs(c)
  const top=t=>end*Math.abs(run-t*rise)+Math.max(2.9*(rise+t*run),-1.91*(rise+t*run))
  return Math.max(2.9*rise+Math.max(side(k),side(-k)),top(vertical),top(-vertical))
}
