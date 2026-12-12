import * as T from 'three'

// Sweep an axial section around the X axle. Closed rings share the seam and
// have continuous normals. Separate sweeps keep the bead and flange distinct.
export function revolve(side,rows,n,arch=false,mapped=false){
  const pos=[],ix=[],uv=[],count=arch?n+1:n
  for(const [x,r] of rows){
    const start=pos.length/3
    for(let i=0;i<count;i++){
      const f=Math.PI*((arch?1:2)*i/n-.5)
      const y=r*Math.cos(f),z=r*Math.sin(f)
      pos.push(side*x,y,z)
      if(mapped)uv.push(.5-side*z,.5+y)
      if(start&&i<n){
        const a=start+i-count,b=start+(i+1)%count-count
        ix.push(a,b,a+count,b,b+count,a+count)
      }
    }
  }
  // Seal the two cut ends of the arch independently so the rounding of
  // the outer shoulder does not bleed into its lower return.
  if(arch)for(const end of [0,n]){
    const start=pos.length/3
    for(const [x,r] of rows)pos.push(side*x,0,end?r:-r)
    for(let j=2;j<rows.length;j++){
      if(end)ix.push(start,start+j,start+j-1)
      else ix.push(start,start+j-1,start+j)
    }
  }
  if(side<0)ix.reverse()
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  if(mapped)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);g.computeVertexNormals()
  return g
}

// Six forged Y spokes. Taper the stems and chamfer each edge rather than
// stretching a square section between the hub and rim.
export function spokes(side){
  const pos=[],ix=[]
  for(let k=0;k<6;k++){
    const a=k*Math.PI/3,c=Math.cos(a),s=Math.sin(a)
    function branch(rows){
      const start=pos.length/3
      for(const [x,r,d,w] of rows){
        const i=pos.length/3
        for(const [h,b] of [[-.034,-w],[-.006,-w],[0,.005-w],[0,w-.005],[-.006,w],[-.034,w]]){
          pos.push(side*(x+h),r*c-(d+b)*s,r*s+(d+b)*c)
        }
        if(i>start)for(let j=0;j<6;j++){
          const p=i+j,q=i+(j+1)%6
          ix.push(p-6,p,q,q,q-6,p-6)
        }
      }
    }
    branch([[.2,.056,0,.034],[.214,.114,0,.027],[.222,.154,.003,.024]])
    for(const t of [-1,1])branch([[.218,.14,.009*t,.015],[.229,.203,.039*t,.013],[.226,.28,.081*t,.018]])
  }
  if(side<0)ix.reverse()
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(ix)
  const flat=g.toNonIndexed()
  flat.computeVertexNormals()
  return flat
}
