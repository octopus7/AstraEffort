import {at,point,length,clamp} from './line.js'

// For the wide tracking shot only, survey fixed scenery once, then look ahead
// on the circular railway. No scene raycasts are needed during play.
export function clearanceProfile(scene){
  const width=324,depth=260,cell=1.5
  const top=new Float32Array(width*depth)
  scene.updateMatrixWorld(true)
  scene.traverse(obj=>{
    if(!obj.isMesh||obj.material.transparent||obj.material.isShaderMaterial)return
    const m=obj.matrixWorld.elements,pos=obj.geometry.attributes.position.array
    for(let j=0;j<pos.length;j+=3){
      const y=m[5]*pos[j+1]+m[13]
      if(y<1.5||y>34)continue
      const x=Math.floor((m[0]*pos[j]+m[8]*pos[j+2]+m[12]+243)/cell)
      const z=Math.floor((m[2]*pos[j]+m[10]*pos[j+2]+m[14]+310)/cell)
      if(x<0||x>=width||z<0||z>=depth)continue
      const k=x+z*width
      top[k]=Math.max(top[k],y)
    }
  })
  const n=600,raw=new Float32Array(n),smooth=new Float32Array(n)
  for(let i=0;i<n;i++){
    const s=length*i/n,origin=at(s-.5),eye=point(origin,13.89,36.89)
    let y=0
    for(let j=-12;j<=12;j+=1.4){
      const p=at(s+j)
      for(let t=.14;t<=1.06;t+=.028){
        const x=Math.floor((p.x+(eye.x-p.x)*t+243)/cell)
        const z=Math.floor((p.z+(eye.z-p.z)*t+310)/cell)
        const h=top[x+z*width]
        if(h>0)y=Math.max(y,.74+(h-.21)/t)
      }
    }
    raw[i]=clamp(Math.atan2(y-3.44,41.68),.192,.495)
  }
  // Start the rise before a ridge, not when the lens reaches the tree.
  for(let i=0;i<n;i++){
    let peak=0
    for(let j=-18;j<=18;j++){
      const a=clamp(1-(Math.abs(j)-3)/15,0,1)
      peak=Math.max(peak,(raw[(i+n+j)%n]-.192)*a*a*(3-2*a))
    }
    // At the farm the taller trees are out on the left edge of the frame.
    // Open the sightline gradually once the last wagon has cleared them.
    const station=length*Math.min(i,n-i)/n
    const ease=clamp((station-2)/20,0,1)
    smooth[i]=.192+peak*ease*ease*(3-2*ease)
  }
  return s=>{
    const u=s/length*n,j=Math.floor(u),k=u-j
    return smooth[j%n]*(1-k)+smooth[(j+1)%n]*k
  }
}
