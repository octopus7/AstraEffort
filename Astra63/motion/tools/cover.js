import { Walker, forward, right } from '../src/motion.js'

// Developer-only still camera. The cover uses the live street, full light
// probe volume and the same controller that drives the playable character.
export function renderCover({renderer,camera,scene,post,athlete,light,shadow,debug,fit}) {
  const w=new Walker()
  const walk=forward(0).multiplyScalar(1.4)
  for(let i=0;i<100;i++)w.step(walk)
  const width=2560, height=1440
  const canvas=renderer.domElement
  const savePosition=camera.position.clone(),saveRotation=camera.quaternion.clone()
  try {
    renderer.setPixelRatio(1)
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    camera.fov=47
    camera.updateProjectionMatrix()
    post.resize(width,height)
    const yaw=.165
    const target=w.p.clone().addScaledVector(right(yaw),-.83)
    target.y=1.02
    camera.position.copy(target).addScaledVector(forward(yaw),-3.21)
    camera.position.y=1.31
    camera.lookAt(target)
    athlete.update(w)
    shadow(w)
    light.update(w.p)
    debug(w,false)
    post.render(scene)
    canvas.toBlob(blob=>{
      if(!blob)return
      const a=document.createElement('a')
      a.href=URL.createObjectURL(blob)
      a.download='orange-grove-cover-'+Date.now()+'.webp'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    },'image/webp',.87)
  } finally {
    camera.position.copy(savePosition)
    camera.quaternion.copy(saveRotation)
    fit()
  }
}
