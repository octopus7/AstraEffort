import * as THREE from 'three'

// Resolve short, diffuse occlusion rays at the vertices of the finished
// model. The acceleration tree and all intersections are transient. The only
// result retained by the scene is a scalar colour multiplier on each vertex.
export function shadeCorners(geo){
  const p=geo.attributes.position.array,n=geo.attributes.normal.array
  const kind=geo.attributes.params.array,f=geo.index.array
  const tri=f.length/3
  const order=new Uint32Array(tri), center=new Float32Array(f.length)
  for(let i=0;i<tri;i++){
    order[i]=i*3
    for(let j=0;j<3;j++)center[i*3+j]=(p[f[3*i]*3+j]+p[f[3*i+1]*3+j]+p[f[3*i+2]*3+j])/3
  }
  const bounds=new Float32Array(tri*9)
  let top=0
  function build(start,end){
    const idx=top
    top+=9
    let x0=1e4,y0=1e4,z0=1e4,x1=-1e4,y1=-1e4,z1=-1e4
    for(let i=start;i<end;i++){
      const k=order[i]
      for(let j=k;j<k+3;j++){
        let h=f[j]*3,x=p[h],y=p[h+1],z=p[h+2]
        if(x<x0)x0=x;if(x>x1)x1=x
        if(y<y0)y0=y;if(y>y1)y1=y
        if(z<z0)z0=z;if(z>z1)z1=z
      }
    }
    bounds[idx]=x0;bounds[idx+1]=y0;bounds[idx+2]=z0
    bounds[idx+3]=x1;bounds[idx+4]=y1;bounds[idx+5]=z1
    if(end-start>7){
      const a=x1-x0,b=y1-y0,c=z1-z0, axis=a>b&&a>c?0:b>c?1:2
      const mid=(bounds[idx+axis]+bounds[idx+axis+3])*.5
      let l=start,r=end-1
      while(l<=r){
        const v=order[l]
        if(center[v+axis]<mid)l++
        else{order[l]=order[r];order[r--]=v}
      }
      if(l===start||l===end)l=(start+end)>>>1
      build(start,l);build(l,end)
    }else{bounds[idx+6]=start;bounds[idx+7]=end}
    bounds[idx+8]=top
  }
  build(0,tri)
  const hit=(x,y,z,dx,dy,dz,r)=>{
    const ix=1/dx, iy=1/dy, iz=1/dz
    const loX=dx>0?0:3,loY=dy>0?1:4,loZ=dz>0?2:5
    const hiX=3-loX,hiY=5-loY,hiZ=7-loZ
    for(let node=0;node<top;){
      const lo=Math.max((bounds[node+loX]-x)*ix,(bounds[node+loY]-y)*iy,(bounds[node+loZ]-z)*iz,0)
      const hi=Math.min((bounds[node+hiX]-x)*ix,(bounds[node+hiY]-y)*iy,(bounds[node+hiZ]-z)*iz,r)
      if(hi<lo){node=bounds[node+8];continue}
      const end=bounds[node+7]
      for(let i=bounds[node+6];i<end;i++){
        const k=order[i], a=f[k]*3,b=f[k+1]*3,c=f[k+2]*3
        const ax=p[a],ay=p[a+1],az=p[a+2]
        const ex=p[b]-ax,ey=p[b+1]-ay,ez=p[b+2]-az
        const fx=p[c]-ax,fy=p[c+1]-ay,fz=p[c+2]-az
        const hx=dy*fz-dz*fy,hy=dz*fx-dx*fz,hz=dx*fy-dy*fx
        const det=ex*hx+ey*hy+ez*hz
        if(Math.abs(det)<1e-6)continue
        const vx=x-ax,vy=y-ay,vz=z-az
        const u=(vx*hx+vy*hy+vz*hz)/det
        if(u<0||u>1)continue
        const qx=vy*ez-vz*ey,qy=vz*ex-vx*ez,qz=vx*ey-vy*ex
        const v=(dx*qx+dy*qy+dz*qz)/det
        if(v<0||u+v>1)continue
        const s=(fx*qx+fy*qy+fz*qz)/det
        if(s>.08&&s<r)r=s
      }
      node+=9
    }
    return r
  }
  const ao=new Float32Array(p.length/3)
  const count=28
  const rays=Array.from({length:count},(_,k)=>{
    const y=1-2*(k+.5)/count, r=Math.sqrt(1-y*y), a=2.399963*k+.38
    return [r*Math.cos(a),y,r*Math.sin(a)]
  })
  for(let i=0;i<p.length;i+=3){
    const type=kind[i]
    if(type===5||type===6){ao[i/3]=1;continue}
    const nx=n[i],ny=n[i+1],nz=n[i+2], bias=type>=7?.75:2.1
    const x=p[i]+nx*bias,y=p[i+1]+ny*bias,z=p[i+2]+nz*bias
    let total=0,avg=0
    for(let j=0;j<count;j++){
      const d=rays[j],dx=d[0],dy=d[1],dz=d[2]
      const w=dx*nx+dy*ny+dz*nz
      if(w<.04)continue
      const s=hit(x,y,z,dx,dy,dz,124)
      total+=w
      avg+=w*(1-s/124)/(1+s*.022)
    }
    ao[i/3]=1-.87*avg/Math.max(.1,total)
  }
  geo.setAttribute('openness',new THREE.BufferAttribute(ao,1))
}
