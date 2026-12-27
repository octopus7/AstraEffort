// Browser side of check-apocalypse.mjs. Re-open the actual download with
// Three's GLTFLoader. Compare all joints, rigid props and moving gun parts
// in world space, then render both scenes through the same camera and lights.
import {AnimationMixer, LoopOnce, LoopRepeat, Quaternion, Vector3, WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import motions,{groups} from '../src/apocalypse/index.ts'
import {joints} from '../src/types.ts'
import {World} from '../src/world.ts'

const renderer=new WebGLRenderer({alpha:true,antialias:true})
renderer.setClearColor(0,0)
const width=336,height=264
renderer.setSize(width*1.5,height*1.5)
const v=new Vector3(),w=new Vector3(),q=new Quaternion(),r=new Quaternion()
const loader=new GLTFLoader()

function paint(world) {
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  renderer.render(world.scene,world.camera)
  ctx.drawImage(renderer.domElement,0,0,width,height)
  return canvas
}

function compare(world,scene,code){
  const m=world.motion
  const input=paint(world)
  world.scene.remove(world.rig.group)
  if(world.prop)world.scene.remove(world.prop.root)
  world.scene.add(scene)
  const saved=paint(world)
  const pixels=c=>c.getContext('2d').getImageData(0,0,width,height).data
  const a=pixels(input),b=pixels(saved)
  let delta=0,lit=0
  for(let i=0;i<a.length;i+=4){
    for(let k=i;k<i+4;k++) delta+=Math.abs(a[k]-b[k])
    if(b[i+3]>140&&Math.max(b[i],b[i+1],b[i+2])>100)lit++
  }
  const panel=document.createElement('section')
  const bar=document.createElement('div')
  bar.textContent=code+'   '+m.title
  const legend=document.createElement('span')
  legend.textContent='원본     /     GLB'
  bar.append(legend)
  const sky=groups[m.group].sky
  for(const c of [input,saved])c.style.background='radial-gradient(ellipse at 50% 40%, '+sky+', transparent 72%),#101926'
  panel.append(input,saved,bar)
  document.body.append(panel)
  world.scene.remove(scene)
  world.scene.add(world.rig.group)
  if(world.prop)world.scene.add(world.prop.root)
  return {meanPixelError:delta/a.length,lit}
}

window.checkTake=async({base64,id,code,mannequin})=>{
  const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
  const {scene,animations}=await loader.parseAsync(bytes.buffer,'')
  const m=motions.find(x=>x.id===id)
  const [clip]=animations
  if(animations.length!==1||clip.name!==id||Math.abs(m.duration-clip.duration)>1e-5)throw Error(id+' clip')
  if(!scene.getObjectByName(mannequin?'Mannequin':'Survivor')?.isSkinnedMesh)throw Error(id+' skin')
  const world=new World({...m,mannequin}),mixer=new AnimationMixer(scene)
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  const live=[...joints.map(j=>world.rig.bones[j]),...world.prop?.meshes??[]]
  if(m.part)live.push(world.rig.group.getObjectByName(m.part.name))
  const nodes=live.map(x=>scene.getObjectByName(x.name))
  if(nodes.some(n=>!n))throw Error(id+' missing '+live.filter((_,i)=>!nodes[i]).map(n=>n.name).join())
  let position=0,rotation=0,seam=0,checks=0,worst=''
  function seek(t,loop=false){
    world.pose(t,false)
    action.reset().setLoop(loop?LoopRepeat:LoopOnce,loop?Infinity:1).play()
    mixer.setTime((t+(loop?2:0))*clip.duration)
    scene.updateMatrixWorld(true)
    for(let i=0;i<nodes.length;i++){
      const d=v.setFromMatrixPosition(live[i].matrixWorld).distanceTo(w.setFromMatrixPosition(nodes[i].matrixWorld))
      if(d>position){position=d;worst=live[i].name+' @ '+t.toFixed(5)}
      if(loop)seam=Math.max(seam,d)
      rotation=Math.max(rotation,q.copy(live[i].quaternion).normalize().angleTo(r.copy(nodes[i].quaternion).normalize()))
      checks++
    }
  }
  try{
    world.frame(width/height)
    for(const t of [0,.5,.25,.75,.013,.681,.369,.911,.113,...m.markers.map(b=>b.at),1])seek(t)
    if(m.loop)seek(.25,true)
    // Test between samples as well as on the authored beats.
    const frames=Math.ceil(m.duration*120)
    for(let i=1;i<frames;i++)seek(i/frames)
    seek(m.preview)
    return {position,rotation,seam,worst,checks,...compare(world,scene,code)}
  }finally{
    mixer.stopAllAction()
    world.dispose()
    scene.traverse(node=>{
      if(!node.isMesh)return
      node.skeleton?.dispose()
      node.geometry.dispose()
      for(const material of [node.material].flat()){
        for(const value of Object.values(material))if(value?.isTexture){
          value.image?.close?.()
          value.dispose()
        }
        material.dispose()
      }
    })
  }
}
