import * as T from 'three'

// Each car follows its own tangent. Work from the actual socket centres,
// including when the caboose is approaching the last wagon after an award.
const halves=[3.62,2.095,2.905,2.905,2.905,2.905]
const a=new T.Vector3(),b=new T.Vector3(),scale=new T.Vector3()
const pose=new T.Matrix4(),axis=new T.Vector3(),up=new T.Vector3(),side=new T.Vector3()
export function pin(car,index,end,depth,z,out){
  const u=Math.cos(car.rotation.y),v=-Math.sin(car.rotation.y),x=end*(halves[index]-depth)
  return out.set(car.position.x+x*u-z*v,car.position.y,car.position.z+x*v+z*u)
}

// The hose centre follows a sagging line. Construct tube rings perpendicular
// to the tangent so the bore stays round when the distance changes.
const rings=20,sides=10,stride=(rings+1)*sides
const cos=[],sin=[],span=[],dip=[]
for(let i=0;i<=rings;i++){
  span.push(Math.cos(i*Math.PI/rings));dip.push(Math.sin(i*Math.PI/rings))
}
for(let i=0;i<sides;i++){
  cos.push(Math.cos(i*2*Math.PI/sides));sin.push(Math.sin(i*2*Math.PI/sides))
}
function hoses(material){
  const g=new T.BufferGeometry(),index=[],color=[],surface=[],c=new T.Color()
  const attribute=()=>new T.BufferAttribute(new Float32Array(6*stride*3),3).setUsage(T.DynamicDrawUsage)
  const p=attribute(),n=attribute()
  for(let line=0;line<6;line++)for(let j=0;j<=rings;j++){
    const collar=Math.abs(j-rings/2)<=1
    c.setHex(collar?(j===rings/2?0xefd398:0xac6b3f):0x2c2a29)
    for(let i=0;i<sides;i++){
      const k=line*stride+j*sides+i,l=k+(i+1)%sides-i
      if(j<rings)index.push(k,l,k+sides,l,l+sides,k+sides)
      color.push(c.r,c.g,c.b)
      surface.push(collar?.32:.67,collar?.72:.03)
    }
  }
  g.setAttribute('position',p);g.setAttribute('normal',n)
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setAttribute('surface',new T.Float32BufferAttribute(surface,2))
  g.setIndex(index)
  const mesh=new T.Mesh(g,material)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.name='Tender feeds and brake hoses'
  function lay(line,from,to,y){
    const dx=to.x-from.x,dz=to.z-from.z,len=Math.hypot(dx,dz)
    const water=line<2
    const r=water?.054:.04
    // Limit the curvature at the low point to keep the inside of the bend
    // from folding into itself on the shortest span.
    const sag=Math.min(len*len/(7.8*r),T.MathUtils.clamp((water?.686:.561)-.29*len,.235,water?.608:.517))
    side.set(-dz/len,0,dx/len)
    for(let j=0;j<=rings;j++){
      const t=.5*(1-span[j]),h=y-sag*dip[j]
      const rad=r*(j===rings/2?1.48:Math.abs(j-rings/2)===1?1.26:1)
      axis.set(dx*dip[j],-2*sag*span[j],dz*dip[j]).normalize()
      up.crossVectors(side,axis)
      for(let i=0;i<sides;i++){
        const v=line*stride+j*sides+i,nx=cos[i]*up.x+sin[i]*side.x,ny=cos[i]*up.y,nz=cos[i]*up.z+sin[i]*side.z
        p.setXYZ(v,from.x+dx*t+rad*nx,from.y+h+rad*ny,from.z+dz*t+rad*nz)
        n.setXYZ(v,nx,ny,nz)
      }
    }
  }
  function finish(lines){
    g.setDrawRange(0,lines*rings*sides*6)
    for(const attr of [p,n]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,lines*stride*3)
      attr.needsUpdate=true
    }
  }
  return {mesh,lay,finish}
}

export function makeDrawgear(cars,bar,knuckles,tail,material){
  const group=new T.Group(),pipe=hoses(material)
  const joints=new T.InstancedMesh(knuckles.geometry,knuckles.material,4)
  joints.instanceMatrix.setUsage(T.DynamicDrawUsage)
  joints.castShadow=joints.receiveShadow=true
  joints.name='Coupled knuckles'
  group.add(bar,joints,tail,pipe.mesh)
  joints.boundingSphere=new T.Sphere(new T.Vector3(),26)
  pipe.mesh.geometry.boundingSphere=joints.boundingSphere
  bar.matrixAutoUpdate=false
  let lastX,lastZ,lastRear,lastLength
  function update(){
    const back=cars[4].visible?4:3,crew=cars[5].visible
    const f=cars[0].position,rear=cars[5].position
    const gap=crew?rear.distanceTo(cars[back].position):Infinity
    const connected=gap<6.22
    const count=back-1+Number(connected)
    if(lastX===f.x&&lastZ===f.z&&lastRear===gap&&lastLength===back)return
    lastX=f.x;lastZ=f.z;lastRear=gap;lastLength=back
    joints.boundingSphere.center.copy(cars[2].position)
    for(let k=0;k<=count;k++){
      const i=k,j=k===back?5:k+1
      pin(cars[i],i,-1,.174,0,a)
      pin(cars[j],j,1,.174,0,b)
      const dx=a.x-b.x,dz=a.z-b.z
      pose.makeRotationY(Math.atan2(-dz,dx)).scale(scale.set(Math.hypot(dx,dz),1,1))
      pose.setPosition((a.x+b.x)/2,a.y,(a.z+b.z)/2)
      if(k===0){
        bar.matrix.copy(pose);bar.matrixWorldNeedsUpdate=true
        for(let d=0;d<2;d++){
          const z=(2*d-1)*.894
          pin(cars[0],0,-1,.073,z,a)
          pin(cars[1],1,1,.073,z,b)
          pipe.lay(d,b,a,1.143)
        }
      }else{
        joints.setMatrixAt(k-1,pose)
        pin(cars[i],i,-1,.047,.369,a)
        pin(cars[j],j,1,.047,-.369,b)
        pipe.lay(k+1,b,a,.787)
      }
    }
    joints.count=count;joints.instanceMatrix.needsUpdate=true
    pipe.finish(2+count)
    tail.visible=!connected
    if(tail.visible){
      tail.position.copy(cars[back].position)
      tail.rotation.y=cars[back].rotation.y
    }
  }
  return {group,bar,joints,tail,hose:pipe.mesh,update}
}
