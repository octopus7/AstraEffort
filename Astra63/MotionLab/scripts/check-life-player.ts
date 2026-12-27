/** Browser side of check-life-glb.mjs. Load the bytes from the download,
 * independent of the gallery's in-memory Three.js scene or animation. */
import {
  AnimationMixer, Color, DirectionalLight, HemisphereLight, LoopOnce, Mesh, PerspectiveCamera,
  Scene, SkinnedMesh, Vector3, WebGLRenderer, type Object3D,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import life from '../src/life'
import { contactsOf } from '../src/life/motion'
import { setupView, fov } from '../src/framing'
import { createProp } from '../src/modern/props'
import { createRig } from '../src/rig'
import { joints } from '../src/types'

function worst() {
  const result={mm:0,name:'',at:0}
  return {result,add:(distance:number,name:string,at:number)=>{
    if(!Number.isFinite(distance)) throw new Error(name+' non-finite at '+at)
    if(distance*1000>result.mm) Object.assign(result,{mm:distance*1000,name,at})
  }}
}

// Measuring only a pivot misses a stationary wheel, a half-turned page or
// the tip of a broom. Follow extremal vertices in all three local axes.
function extremes(mesh:Mesh) {
  const attr=mesh.geometry.getAttribute('position')
  const indices=[0,0,0,0,0,0]
  for(let i=1;i<attr.count;i++)for(let axis=0;axis<3;axis++){
    const x=attr.getComponent(i,axis),lo=2*axis,hi=lo+1
    if(x<attr.getComponent(indices[lo],axis))indices[lo]=i
    if(x>attr.getComponent(indices[hi],axis))indices[hi]=i
  }
  return [...new Set(indices)].map(i=>new Vector3().fromBufferAttribute(attr,i))
}

const renderer=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(320,256)
const loader=new GLTFLoader()
const sheet=document.createElement('canvas')
sheet.width=1920
sheet.height=4*294
const drawing=sheet.getContext('2d')!
export function snapshot(){ return sheet.toDataURL('image/png') }

export async function replay(index:number,slot=index) {
  const m=life[index]
  const file=document.querySelector('input')!.files![0]
  const gltf=await loader.parseAsync(await file.arrayBuffer(),'')
  const clip=gltf.animations[0],scene=gltf.scene
  if(gltf.animations.length!==1||clip.name!==m.id||!clip.validate()||Math.abs(clip.duration-m.duration)>1e-5)
    throw new Error(m.id+' invalid clip')
  const lookup=(name:string)=>{
    const n=scene.getObjectByName(name)
    if(!n) throw new Error(m.id+' missing node '+name)
    return n
  }
  const mixer=new AnimationMixer(scene)
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  const actors=[createRig(),...(m.partner?[createRig()]:[])]
  const props=createProp(m.prop!)
  const nodes=props.meshes.map(node=>[node,lookup(node.name),extremes(node)] as const)
  const bones=actors.flatMap((rig,i)=>joints.map(j=>[rig.bones[j],lookup((i?'partner_':'')+j)] as const))
  const contacts=contactsOf(m).map(([side,name,socket,start=0,end=1])=>({
    hand:lookup((side.startsWith('partner')?'partner_':'')+(side.endsWith('L')?'gripL':'gripR')),
    item:lookup(name),socket,start,end,
  }))
  const skeleton=worst(),feet=worst(),grip=worst(),objects=worst(),surface=worst()
  const a=new Vector3(),b=new Vector3()
  const compare=(node:Object3D,played:Object3D)=>a.setFromMatrixPosition(node.matrixWorld)
    .distanceTo(b.setFromMatrixPosition(played.matrixWorld))
  const n=Math.ceil(m.duration*120)
  // Include reverse seeks, exact markers, all contact changes and interpolated ticks.
  const times=[.967,.121,.64,.037,...m.markers.map(e=>e.at),...contacts.flatMap(c=>[c.start,c.end]),
    ...Array.from({length:n+1},(_,i)=>i/n)]
  const seek=(t:number)=>{
    action.reset().play()
    mixer.setTime(t*clip.duration)
    scene.updateMatrixWorld(true)
  }
  for(const t of times) {
    const p=m.sample(t)
    actors[0].apply(p)
    if(m.partner) actors[1].apply(m.partner.sample(t,p))
    props.apply(t)
    seek(t)
    for(const [source,played] of bones) {
      const error=compare(source,played)
      skeleton.add(error,played.name,t)
      if(source.name.startsWith('foot'))feet.add(error,played.name,t)
    }
    for(const [source,played,vertices] of nodes){
      objects.add(compare(source,played),played.name,t)
      for(const p of vertices) surface.add(a.copy(p).applyMatrix4(source.matrixWorld)
        .distanceTo(b.copy(p).applyMatrix4(played.matrixWorld)),played.name,t)
    }
    for(const {hand,item,socket,start,end} of contacts)if(t>=start&&t<=end){
      grip.add(a.setFromMatrixPosition(hand.matrixWorld)
        .distanceTo(b.fromArray(socket).applyMatrix4(item.matrixWorld)),hand.name+'/'+item.name,t)
    }
  }

  const preview=new Scene()
  preview.background=new Color(0x243344)
  const key=new DirectionalLight(0xffe8cd,2.4),fill=new DirectionalLight(0xbadbff,1.1)
  key.position.set(-3,4.5,4);fill.position.set(4,1.8,3)
  preview.add(scene,key,fill,new HemisphereLight(0xd6e6ff,0x8290bb,1.9))
  const camera=new PerspectiveCamera(fov,1.25,.045,60)
  setupView(camera,m,1.25)
  if(slot%8===0)drawing.clearRect(0,0,sheet.width,sheet.height)
  const x=slot%2*960,y=Math.floor(slot%8/2)*294
  drawing.fillStyle='#111a26'
  drawing.fillRect(x,y,960,38)
  drawing.fillStyle='#f2e7ce'
  drawing.font='bold 18px sans-serif'
  drawing.fillText('L'+String(index+1).padStart(3,'0')+'    '+m.title,x+14,y+25)
  const hashes:number[]=[]
  for(const [i,t] of [0,m.preview!,m.loop?.85:1].entries()){
    seek(t)
    renderer.render(preview,camera)
    drawing.drawImage(renderer.domElement,x+i*320,y+38)
    const pixels=drawing.getImageData(x+i*320,y+38,320,256).data
    let hash=31
    for(let k=0;k<pixels.length;k+=16)hash=(Math.imul(31,hash)+pixels[k]*19+pixels[k+1]+pixels[k+2])|0
    hashes.push(hash)
  }
  mixer.stopAllAction()
  mixer.uncacheRoot(scene)
  scene.traverse(n=>{
    if(n instanceof SkinnedMesh)n.skeleton.dispose()
    if(n instanceof Mesh) {
      n.geometry.dispose()
      const materials=Array.isArray(n.material)?n.material:[n.material]
      for(const mat of materials){
        mat.roughnessMap?.dispose()
        mat.metalnessMap?.dispose()
        mat.emissiveMap?.dispose()
        mat.dispose()
      }
    }
  })
  return {id:m.id,frames:times.length,tracks:clip.tracks.length,
    rendered:new Set(hashes).size,skeleton:skeleton.result,feet:feet.result,
    grip:grip.result,objects:objects.result,surface:surface.result}
}
