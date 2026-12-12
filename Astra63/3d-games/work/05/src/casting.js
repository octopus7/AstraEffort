import * as T from 'three'

// Closed rings along the casting. Adjacent rings share vertices across the
// angular seam so a moving highlight runs continuously around the shoulder.
function loft(count,outline,point){
  const g=new T.BufferGeometry(),pos=[],idx=[],n=outline.length
  for(let i=0;i<count;i++){
    for(let j=0;j<n;j++){
      const k=i*n+j,next=i*n+(j+1)%n
      pos.push(...point(i,...outline[j]))
      if(i<count-1)idx.push(k,next,k+n,next,next+n,k+n)
    }
  }
  for(const end of [0,count-1]){
    const center=pos.length/3,base=end*n
    pos.push(...point(end,0,0))
    for(let j=0;j<n;j++){
      const a=base+j,b=base+(j+1)%n
      if(end)idx.push(center,a,b)
      else idx.push(center,b,a)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// Radial station, half width, half depth. The neck tapers, then the roots
// spread into the hub and the tyre seat. The broad side has a slight crown.
const section=[[1,0],[.88,.62],[.54,.928],[0,1],[-.54,.928],[-.88,.62],[-1,0],[-.88,-.62],[-.54,-.928],[0,-1],[.54,-.928],[.88,-.62]]
const web=[[.164,.049,.073],[.198,.046,.067],[.233,.038,.062],[.293,.035,.055],[.456,.031,.049],[.528,.033,.05],[.563,.041,.051],[.584,.064,.053],[.604,.094,.056]]
export const castSpoke=loft(web.length,section,(i,y,z)=>{
  const [x,w,h]=web[i]
  return [x,w*y,h*z]
})

// The counterweight is a crescent with rounded ends. Its outer edge follows
// the wheel seat, while the inner edge thickens across the central spokes.
export const plugRadius=t=>.533+.104*t*t
const flange=[[1,0],[1,-.68],[.97,-.88],[.9,-.98],[.71,-1],[-.72,-1],[-.92,-.96],[-1,-.71],[-1,0],[-1,.71],[-.92,.96],[-.72,1],[.71,1],[.9,.98],[.97,.88],[1,.68]]
export const balance=loft(33,flange,(i,r,z)=>{
  const t=(i-16)/16,tip=Math.max(0,Math.abs(t)*8-7)
  const rho=plugRadius(t)+(.128-.104*t*t)*r*(1-.68*tip*tip)
  return [rho*Math.cos(t),rho*Math.sin(t),.089*z*(1-.54*tip*tip)]
})

// A single turned steel section. The rail runs at 0.62 from the centre,
// leaving the inner flange clear of the rail head and neighbouring wheel.
export function tyre(r){
  return [[.509,r-.069],[.509,r+.006],[.512,r+.019],[.518,r+.025],[.526,r+.0265],
    [.533,r+.024],[.539,r+.016],[.544,r+.008],[.551,r+.003],[.562,r+.001],
    [.578,r+.0007],[.62,r],[.678,r-.0016],[.699,r-.0035],[.708,r-.008],[.713,r-.016],
    [.714,r-.023],[.714,r-.058],[.708,r-.066],[.693,r-.069],[.509,r-.069]]
}

// Only the index changes with distance. Keep the original bevel normals,
// contact profile, seam vertices and end caps at both levels of detail.
export function recordRings(rings,g,offset){
  if(g===castSpoke||g===balance){
    rings.push([offset,g===balance?flange.length:section.length,g.attributes.position.count-2])
  }else if(g.isLatheGeometry||g.type==='LatheGeometry'){
    const {segments,points}=g.parameters
    if(segments>=32&&segments%2===0)rings.push([offset,points.length,g.attributes.position.count])
  }
}

export function wheelIndex(g,rings){
  const full=g.index,ids=full.array,short=[]
  const remap=ids.constructor.from({length:g.attributes.position.count},(_,i)=>i)
  for(const [start,width,length] of rings){
    for(let i=start+width;i<start+length;i+=2*width){
      for(let k=i;k<i+width;k++)remap[k]-=width
    }
  }
  for(let i=0;i<ids.length;i+=3){
    const a=remap[ids[i]],b=remap[ids[i+1]],c=remap[ids[i+2]]
    if(a!==b&&b!==c&&a!==c)short.push(a,b,c)
  }
  const reduced=new T.BufferAttribute(new ids.constructor(short),1)
  return far=>g.setIndex(far?reduced:full)
}
