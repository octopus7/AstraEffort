import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {paint} from './finish'
import {createRide,radius} from './ride'
import {ghostVisibility} from './replay'

// Bake the existing opaque car parts into one hologram when a replay is first
// needed. Wheels retain their contact pose. No second model or paint download.
function silhouette(car){
  const parts=[]
  for(const [i,group] of car.root.children.entries())for(const item of group.children){
    if(!item.isMesh||item.material.transparent&&item.material.defines?.LAMINATE===undefined||(!i&&item.material.map))continue
    const geo=item.geometry.index?item.geometry.toNonIndexed():item.geometry.clone()
    item.updateMatrix();geo.applyMatrix4(item.matrix)
    if(i)geo.translate(group.position.x,radius,group.position.z)
    geo.deleteAttribute('uv')
    const color=item.material.color
    const tone=color?Math.max(color.r,color.g,color.b):.25
    geo.setAttribute('shade',new T.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(tone),1))
    parts.push(geo)
  }
  const geo=mergeGeometries(parts)
  parts.forEach(p=>p.dispose())
  return geo
}
export function ghostCar(car){
  const root=new T.Group(),ride=createRide()
  const opacity={value:0}
  let label
  function prepare(){
    const geo=silhouette(car)
    // A depth pass prevents transparent back faces from filling the cabin.
    const depth=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,depthWrite:true,colorWrite:false,side:T.DoubleSide}))
    const body=new T.Mesh(geo,new T.ShaderMaterial({
      uniforms:{alpha:opacity},transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`
        attribute float shade;
        varying float tint,edge,height;
        void main(){
          vec4 pos=modelViewMatrix*vec4(position,1.);
          vec3 n=normalize(normalMatrix*normal);
          edge=pow(max(0.,1.-abs(dot(n,normalize(pos.xyz)))),2.);
          tint=.1+.59*shade+.22*n.y;
          height=position.y;
          gl_Position=projectionMatrix*pos;
        }`,
      fragmentShader:`
        uniform float alpha;
        varying float tint,edge,height;
        void main(){
          float glow=smoothstep(.65,1.,sin(height*66.))*.17;
          vec3 color=mix(vec3(.015,.19,.41),vec3(.29,1.,1.),clamp(tint+edge+glow,0.,1.));
          gl_FragColor=vec4(color,alpha*(.67+.14*tint+.17*edge));
        }`
    }))
    depth.material.forceSinglePass=body.material.forceSinglePass=true
    depth.renderOrder=3;body.renderOrder=4
    const map=paint(192,88,g=>{
      g.fillStyle='#121738'
      g.beginPath();g.moveTo(14,0);g.lineTo(192,0);g.lineTo(178,64)
      g.lineTo(116,64);g.lineTo(96,86);g.lineTo(76,64);g.lineTo(0,64);g.fill()
      g.fillStyle='#6fffff';g.font='italic 900 48px Arial';g.textAlign='center'
      g.fillText('BEST',96,50)
    })
    label=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}))
    label.renderOrder=5
    root.add(depth,body,label)
  }
  function update(c,other){
    if(other&&!label)prepare()
    const fade=other?ghostVisibility(c,other):0
    root.visible=fade>.015
    if(!root.visible)return
    ride.sample(other,0)
    root.position.set(ride.path.x,ride.base,ride.path.z)
    root.rotation.set(ride.pitch,-ride.angle,ride.roll,'YXZ')
    opacity.value=label.material.opacity=fade
    const size=1.05+.058*(other.s-c.s)
    label.scale.set(size,size*.46,1);label.position.set(0,2.26+.3*size,0)
  }
  return {root,update}
}
