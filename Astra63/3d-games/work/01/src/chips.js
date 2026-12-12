import * as T from 'three'
import {rng} from './physics.js'

// Rounded shards with a tilted cleavage face. Work in texels on a torus so
// the highest fragment and both derivatives agree across the wrap boundary.
function deposit(){
  const rand=rng(69257),n=512,count=n*n
  const height=new Float32Array(count),color=new Float32Array(count)
  const data=new Uint8ClampedArray(count*4)
  let cx,cy
  for(let k=0;k<8400;k++){
    // Small chips accumulate around larger ones, with clean intervening soil.
    if(k%4===0){cx=rand()*n;cy=rand()*n}
    const reach=k%4?4+22*rand():0
    const x=cx+reach*(rand()-.5),y=cy+reach*(rand()-.5)
    const r=1.03+(k%4?2.87:4.26)*rand()**2.7
    const angle=rand()*6.283,c=Math.cos(angle)/r,s=Math.sin(angle)/r
    const elong=1.01+.87*rand(),tilt=rand()*.64-.32
    const peak=r*(.23+.31*rand()),tint=rand()*.64-.25
    for(let j=Math.floor(y-r-1);j<=y+r+1;j++)for(let i=Math.floor(x-r-1);i<=x+r+1;i++){
      const u=(i-x)*c+(j-y)*s,v=((j-y)*c-(i-x)*s)*elong
      const e=1-u*u-v*v+.23*u*v*(u+v)
      if(e<-.48)continue
      const index=(j&511)*512+(i&511)
      const z=peak*Math.min(e,.72+.21*u+tilt*v,1.29+.9*v-.49*u)
      if(z>height[index]){
        height[index]=z
        color[index]=tint*Math.min(1,3*e)-.16*Math.max(0,1-4*e)
      }else if(!height[index])color[index]=Math.min(color[index],-.16*(1+2*e))
    }
  }
  for(let i=0;i<count;i++){
    const row=i&~511
    data[i*4]=128+255*color[i]
    data[i*4+1]=128+63*(height[row|((i+1)&511)]-height[row|((i-1)&511)])
    data[i*4+2]=128+63*(height[(i+n)&(count-1)]-height[(i-n)&(count-1)])
    data[i*4+3]=Math.min(255,245*height[i])
  }
  const t=new T.DataTexture(new Uint8Array(data.buffer),n,n,T.RGBAFormat)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.anisotropy=2;t.generateMipmaps=true;t.needsUpdate=true
  return t
}
export const chips=deposit()

// The upper surface of each embedded shard interrupts the tyre print at
// exactly the same world coordinate, including while the rear axle slides.
export const chipsGL=`
  uniform sampler2D chips;
  const mat2 chipBasis=mat2(.93,-.367,.367,.93);
  vec2 chipUV(vec2 p){
    return chipBasis*p*.192+.021*sin(p.yx*vec2(.85,1.18)+p*.24);
  }
  vec4 fragmentsAt(vec2 p){return texture2D(chips,chipUV(p));}
`
