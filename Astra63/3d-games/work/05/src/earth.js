import * as T from 'three'
import {seed} from './line.js'

// A faint, tileable layer of short, dry brush marks at ground scale.
export function stubble(){
  const c=document.createElement('canvas')
  c.width=c.height=512
  const pen=c.getContext('2d'),r=seed(6751)
  pen.fillStyle='#dddacf';pen.fillRect(0,0,512,512)
  for(let i=0;i<1800;i++){
    const x=r()*512,y=r()*512
    const light=r()<.57
    pen.fillStyle=light?'#fffefa3f':'#89633635'
    for(let j=0;j<7;j++){
      const u=(x+r()*30)%512,v=(y+r()*21)%512,l=1.2+r()**2*7
      pen.beginPath();pen.moveTo(u,v);pen.lineTo(u+l,v-.57*l);pen.lineTo(u+l*.58,v+1.9)
      pen.fill()
    }
  }
  const m=new T.CanvasTexture(c)
  m.wrapS=m.wrapT=T.RepeatWrapping
  m.repeat.set(1050/23,920/23);m.anisotropy=4
  return m
}

// A soft contact falloff darkens the ballast and soil under the rolling
// stock and buildings. Directional cast shadows stay fully dynamic.
const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
function makeShadow(power,opacity) {
  const n=64,data=new Uint8Array(n*n*4).fill(255)
  for(let x=0;x<n;x++)for(let y=0;y<n;y++){
    const a=Math.abs((x+.5)/n*2-1),b=Math.abs((y+.5)/n*2-1)
    const t=(a**power+b**power)**(1/power)
    data[4*(y*n+x)+3]=Math.round(255*(1-T.MathUtils.smoothstep(t,.26,1)))
  }
  const tex=new T.DataTexture(data,n,n)
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
  return new T.MeshBasicMaterial({map:tex,transparent:true,color:0x28170e,opacity,depthWrite:false})
}
const foot=makeShadow(2,.51),sill=makeShadow(6,.59)
export function stockShade(cars){
  cars.forEach((car,i)=>{
    const shade=new T.Mesh(plane,sill)
    shade.scale.set(i===0?8.45:i===1?5.44:7.4,1,3.71)
    shade.position.y=-.116
    car.add(shade)
  })
}
export function siteShade(group,i) {
  const pads=[[-5,-3.41,33.14,4.48],[16.16,-5.41,7.42,6.2]]
  const ellipses=[]
  for(const x of [-1.5,1.5])for(const z of [-1.5,1.5])ellipses.push([16.16+x,-5.41+z,1.85,1.85])
  if(i===0) {
    pads.push([-13,-12,15.2,15.95],[17,-26,11,10])
    ellipses.push([-20.4,-13,7.9,7.9],[-24.7,-14,7.6,7.6],[2.16,-15.77,5.6,5.6])
  }
  if(i===1)for(let j=0;j<6;j++)pads.push([(j-2.7)*9.27,-13.3,12,14])
  if(i===2) {
    pads.push([4.1,-11.51,9.4,7],[-13,-8.4,18,10])
    for(const x of [-3,1,5])ellipses.push([x,-5.45,4.61,3.2])
  }
  if(i===3)pads.push([-8,-17,43,23],[-7,-7.64,12,9.5],[-16,-6,10.3,5.9],[5,-7,11.5,8.3])
  if(group.userData.pads)ellipses.push(...group.userData.pads)
  for(const [list,mat] of [[pads,sill],[ellipses,foot]]){
    const m=new T.InstancedMesh(plane,mat,list.length),matrix=new T.Matrix4()
    list.forEach(([x,z,w,d,angle=0],index)=>{
      matrix.makeRotationY(angle).scale(new T.Vector3(w,1,d)).setPosition(x,.041,z)
      m.setMatrixAt(index,matrix)
    })
    group.add(m)
  }
}
