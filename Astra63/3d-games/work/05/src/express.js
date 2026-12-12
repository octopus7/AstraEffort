import * as T from 'three'
import {letters} from './letters.js'

function mesh(points,index,normals){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(index)
  if(normals)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  else g.computeVertexNormals()
  return g
}

// Raised serif letters. Planar caps meet a curved chamfer. Short edges at
// the root of a serif limit the width of the return so it cannot fold over.
function relief(){
  const p=[],n=[],index=[]
  let left=0
  for(const id of [0,1,2,3,0,4,4]){
    const data=Uint8Array.from(atob(letters[id]),c=>c.charCodeAt(0))
    const base=p.length/3
    let read=1+data[0],end=left
    for(let j=1;j<=data[0];j++){
      const loop=Array.from({length:data[j]},()=>new T.Vector2(left+data[read++],data[read++]-120))
      const start=p.length/3
      for(let i=0;i<loop.length;i++){
        const o=loop[i],a=o.clone().sub(loop[i?i-1:loop.length-1]),b=loop[(i+1)%loop.length].clone().sub(o)
        const width=Math.min(4,.38*a.length(),.38*b.length())
        const d=a.normalize().add(b.normalize()).normalize()
        end=Math.max(end,o.x)
        for(const [k,z,r] of [[1,-.003,1],[1,.011,.944],[.68,.014,.7],[0,.015,0]]){
          p.push((o.x+k*width*d.y)/1500,o.y/1500-k*width*d.x/1500,z)
          n.push(r*d.y,-r*d.x,Math.sqrt(1-r*r))
        }
        const a0=start+i*4,b0=start+((i+1)%loop.length)*4
        for(let h=0;h<3;h++){
          const x=a0+h,y=b0+h
          index.push(x,y,y+1,x,y+1,x+1)
        }
      }
    }
    for(;read<data.length;read++)index.push(base+data[read]*4+3)
    left=end+24
  }
  return mesh(p,index,n).translate(-(left-24)/3000,0,0)
}

// Sweep a rolled moulding around four tangent quarter-circles. The back
// edge seats just inside the round boiler jacket, even at its lower corners.
function surround(profile){
  const p=[],index=[],m=profile.length
  for(let i=0;i<40;i++){
    const corner=Math.floor(i/10),a=Math.PI/2*(corner+i%10/9)
    for(const [r,z] of profile){
      const x=(corner===1||corner===2?-.455:.455)+r*Math.cos(a)
      const y=(corner>1?-.101:.101)+r*Math.sin(a)
      p.push(x,y,z||Math.sqrt(.792**2-(y-.037)**2)-.004)
    }
    for(let j=0;j<m-1;j++){
      const a=i*m+j,b=(i+1)%40*m+j
      index.push(a,b,b+1,a,b+1,a+1)
    }
  }
  return mesh(p,index)
}

export const stamp=relief()
export const seat=surround([[.055,0],[.061,.831],[.06,.843],[.054,.849],[.031,.851]])
export const rim=surround([[.052,.841],[.061,.847],[.063,.856],[.06,.867],[.055,.873],
  [.049,.874],[.043,.87],[.038,.865],[.034,.866],[.029,.871],[.023,.871],[.019,.865],[.019,.853]])
