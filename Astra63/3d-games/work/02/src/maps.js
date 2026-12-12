import * as T from 'three'
import {harbor} from './harbor.js'
import {moon} from './moon.js'
import {gate,briars} from './gate.js'
import {clearing,sunlight} from './glade.js'
import {rainforest} from './rainforest.js'
import {hive} from './hive.js'
import {haven} from './haven.js'
import {strikes} from './strike.js'
import {Parts,group,rng} from './geometry.js'
const tones=[
  ['#284882','#ffac74','#ffaf82',0xffdec2,0xabcaff,0x414c61,0x606779,0xffa05a],
  ['#010417','#192545','#424661',0xfff4df,0x96acff,0x484661,0x827e80,0x81afff],
  ['#036276','#8bf4c8','#4aabb3',0xffef9f,0xa5ecff,0x233655,0x487453,0x42f9ad],
  ['#0c082e','#fd7382','#983969',0xffd9d3,0xbdc9ff,0x38184b,0x65214b,0xff6799],
  ['#00031c','#121536','#1d3767',0xf7eeed,0xcce5ff,0x455078,0x43526a,0x54eaff]
]
export function landscape(scene,index){
  const r=rng(811+index),[zenith,horizon,haze,key,sky,base,ground,rim]=tones[index]
  scene.fog=new T.FogExp2(index===0?0xff9c81:haze,[.0089,.0075,.0177,.015,.0098][index])
  const sun=new T.DirectionalLight(key,index===1?3.6:2.85)
  sun.position.set(-16,21,8)
  sun.target.position.set(0,0,-7)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-21,right:21,bottom:-23,top:23,near:1,far:74})
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.bias=-.0003;sun.shadow.normalBias=.021
  const back=new T.DirectionalLight(rim,2.38)
  back.position.set(5,6,-11)
  scene.add(new T.HemisphereLight(sky,base,1.84),sun,sun.target,back)
  const g=new T.SphereGeometry(137,40,28)
  const c=new T.Color(),array=[]
  for(let i=0;i<g.attributes.position.count;i++){
    const t=g.attributes.position.getY(i)/137
    c.set(horizon).lerp(new T.Color(zenith),Math.min(1,Math.pow(Math.max(0,t)*2.15,.82)))
    array.push(c.r,c.g,c.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(array,3))
  const dome=new T.Mesh(g,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false}))
  scene.add(dome)
  const skyObjects=group(scene),skyline=new Parts(skyObjects)
  if(index===1||index>=3){
    const stars=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1100},()=>[(r()-.5)*152,r()*54,-82-r()*5]).flat(),3))
    skyObjects.add(new T.Points(stars,new T.PointsMaterial({color:0xc1dbff,size:.115,fog:false})))
  }
  let update,impact
  if(index===0){
    dome.visible=false
    update=harbor(scene)
  }
  if(index===1)update=moon(scene)
  if(index===2||index===3)for(let i=0;i<44;i++){
    const x=(r()-.5)*147,z=-58-r()*16
    const h=18*r()+7
    skyline.put('spire',base,x,h/2-3,z,14+r()*18,h,19,.1,r(),r()-.5)
  }
  skyline.finish(false)
  if(index===2){
    const roots=clearing(scene)
    const shafts=sunlight(scene)
    rainforest(scene,roots)
    const door=gate(scene),thorns=briars(scene)
    update=run=>{door(run);thorns.animate(run);shafts(run.time)}
    impact=thorns.impact
  }
  if(index===3)update=hive(scene)
  if(index===4)update=haven(scene)
  if(index===1||index>=3){
    const ground=strikes(scene,index),backdrop=update
    update=(run,camera)=>{backdrop(run,camera);ground.update(run)}
    impact=ground.impact
  }
  return {dome,skyObjects,update,impact}
}
