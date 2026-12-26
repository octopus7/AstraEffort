import * as THREE from 'three';

// 소금 평원 균열판. Repeat on a 4 m grid along X and Z, at the same Y.
// Salt lips reach the walking plane (Y=0), with lower pans between them.
export const view = [.51, 1.35, .82];

export function createProp() {
  const model = new THREE.Group();
  model.name = '소금 평원 균열판';
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  const C = h=>new THREE.Color(h);
  const {sin, cos, PI, hypot, floor, min, max, abs, ceil} = Math;
  const TAU = 2*PI;
  let state = 2709187;
  function rand() {
    state = (Math.imul(1664525,state)+1013904223)>>>0;
    return state / 4294967296;
  }
  const mix = (a,b,t)=>a+(b-a)*t;
  const nearest = x=>x-4*Math.round(x/4);
  const sides = [[0,1],[0,-1],[2,1],[2,-1]];
  const pos=[], color=[], uv=[];
  const vert=(p,c)=>[p.x,p.y,p.z,c.r,c.g,c.b];
  function add(a,b,c) {
    for(const p of [a,b,c]){
      pos.push(p[0],Math.min(p[1],0),p[2]);
      color.push(p[3],p[4],p[5]);
      uv.push(.5+p[0]/4+p[1]*.13,.5+p[2]/4+p[1]*.11);
    }
  }
  function cut(poly,dist){
    const result=[];
    let a=poly.at(-1), da=dist(a);
    for(const b of poly){
      const db=dist(b);
      if((da<0)!==(db<0))result.push(a.map((v,i)=>mix(v,b[i],da/(da-db))));
      if(db>=0)result.push(b);
      a=b; da=db;
    }
    return result;
  }
  // Clip *finished* pans, including their ridges, at the module boundary.
  // Adjacent copies therefore carry a single uninterrupted surface.
  function face(a,b,c,wall=true){
    const x0=min(a[0],b[0],c[0]),x1=max(a[0],b[0],c[0]);
    const z0=min(a[2],b[2],c[2]),z1=max(a[2],b[2],c[2]);
    if(x0>=-2&&x1<=2&&z0>=-2&&z1<=2){add(a,b,c);return}
    for(let x=ceil((-2-x1)/4);x<=floor((2-x0)/4);x++)
      for(let z=ceil((-2-z1)/4);z<=floor((2-z0)/4);z++){
        let poly=[a,b,c].map(p=>[p[0]+4*x,p[1],p[2]+4*z,p[3],p[4],p[5]]);
        for(const [i,s] of sides){
          if(!poly.length)break;
          poly=cut(poly,p=>2-s*p[i]);
        }
        if(poly.length<3)continue;
        for(let i=2;i<poly.length;i++)add(poly[0],poly[i-1],poly[i]);
        if(wall)for(let i=0;i<poly.length;i++){
          const p=poly[i],q=poly[(i+1)%poly.length];
          if(!sides.some(([j,s])=>abs(2-s*p[j])<1e-8&&abs(2-s*q[j])<1e-8))continue;
          const bottom=p=>[p[0],-.071,p[2],.356,.232,.135];
          add(p,bottom(p),bottom(q));add(p,bottom(q),q);
        }
      }
  }
  const points=[];
  for(let row=0;row<6;row++)for(let col=0;col<6;col++){
    points.push([nearest((col+.25+.48*(row%2)+.82*(rand()-.5))*2/3-2),
                 nearest((row+.5+.81*(rand()-.5))*2/3-2)]);
  }
  function pan(i){
    const [x,z]=points[i];
    let polygon=[[x-1,z-1],[x+1,z-1],[x+1,z+1],[x-1,z+1]];
    for(const [a,b] of points){
      const dx=nearest(a-x), dz=nearest(b-z), d2=dx*dx+dz*dz;
      if(d2>0&&d2<3.88)polygon=cut(polygon,p=>d2*.5-dx*(p[0]-x)-dz*(p[1]-z));
    }
    return polygon;
  }
  function stain(x,z) {
    return .52*sin(PI*(x*1.5+.5*z))+.34*cos(PI*(2*z-x))+.14*cos(PI*(4.5*x+3*z));
  }
  function geode(x,y,z,w,h){
    const n=5, phase=rand()*TAU;
    const snow=C(0xfff6e8).lerp(C(0xeadac2),rand());
    const a=[],b=[];
    for(let j=0;j<n;j++){
      const t=phase+TAU*j/n, r=w*(.63+.44*rand());
      a.push(vert(V(x+r*cos(t),y-h*.9,z+r*sin(t)),C(0xc6a37e)));
      b.push(vert(V(x+r*.72*cos(t),y+h*(.46+.36*rand()),z+r*.72*sin(t)),snow));
    }
    const top=vert(V(x+.16*w,y+h,z),C(0xfffbef));
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      face(a[j],b[j],a[k],false);face(a[k],b[j],b[k],false);face(b[j],top,b[k],false);
    }
  }
  // Incipient hairline splits follow the triangulated contour of a pan.
  function seam(a,b){
    const bed=C(0x966b4e), edge=C(0xe9ccb1);
    let prev;
    function run(p,q,t,w){
      const point=(f,col)=>[mix(p[0],q[0],f),mix(p[1],q[1],f)+.00039,
        mix(p[2],q[2],f),col.r,col.g,col.b];
      const half=min(.23,w/hypot(q[0]-p[0],q[2]-p[2]));
      const next=[point(t-half,bed),point(t,bed),point(t+half,edge)];
      if(prev)for(let i=0;i<2;i++){
        face(prev[i],prev[i+1],next[i],false);
        face(prev[i+1],next[i+1],next[i],false);
      }
      prev=next;
    }
    for(let i=0;i<6;i++){
      run(a[i],b[i],.27+.44*rand(),.0004+.0016*i);
      if(i<5)run(a[i+1],b[i],.21+.58*rand(),.003+.0016*i);
    }
  }

  for(let j=0;j<points.length;j++){
    const [x,z]=points[j], nucleus=V(x,0,z);
    const corners=pan(j);
    const height=-.027-.011*rand();
    const body=C(0xcbb59d).lerp(C(0xe1e1dc),rand());
    const center=vert(V(x,height,z),body.clone().multiplyScalar(.82+.17*stain(x,z)));
    const ring=[];
    for(let k=0;k<corners.length;k++){
      const p=corners[k],q=corners[(k+1)%corners.length];
      const len=hypot(q[0]-p[0],q[1]-p[1]), n=max(1,ceil(len/.094));
      for(let m=0;m<n;m++){
        const a=m/n, X=mix(p[0],q[0],a), Z=mix(p[1],q[1],a);
        // Identical rippling on both sides of each salt boundary.
        const sx=X+.017*sin(PI*(4*Z+X))+.006*cos(PI*(8*X+5*Z));
        const sz=Z+.016*cos(PI*(4*X-.5*Z))-.006*sin(PI*(9*Z-5*X));
        const d=V(sx-x,0,sz-z), l=d.length();
        const stain0=stain(sx,sz), wash=.955+.13*stain0+.104*(rand()-.5);
        const broken=rand();
        const gap=.005+.014*broken+.005*stain0+(m===0?.005:0);
        const w=min(l*.28,.052+.037*rand());
        const off=min(-.013,height+.006*stain0+.005*(rand()-.5));
        const crest=-.005-.016*broken-.004*stain0;
        function v(dist,h,col){
          const p=nucleus.clone().addScaledVector(d,1-dist/l);
          p.y=h;
          return vert(p,col.clone().multiplyScalar(wash));
        }
        const low=body.clone().lerp(C(0xb48665),max(0,stain0)*.53);
        const powder=C(0xfff7ee).lerp(C(0xe3ccaf),rand()*.46);
        ring.push([
          v(l*(.44+.08*rand()),off,low),
          v(gap+w*1.06,off+.002,body.clone().lerp(C(0xf7ebd8),.35)),
          v(gap+w*.62,mix(off,crest,.44),body.clone().lerp(powder,.6)),
          v(gap+w*.31,crest,powder),
          v(gap+w*.132,crest-.004,powder.clone().multiplyScalar(.91)),
          v(gap,crest-.019,C(0xc4a584)),
          v(gap*.72,-.072,C(0x84583e))
        ]);
      }
    }
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      const inner=p=>{
        const u=mix(x,p[0],.55), v=mix(z,p[2],.55);
        return vert(V(u,height+.001*sin(10*v+u),v),body.clone()
          .multiplyScalar(.84+.18*stain(u,v)+.049*sin(21*v+9*u)));
      };
      const c=inner(a[0]),d=inner(b[0]);
      face(center,d,c);face(c,d,a[0]);face(a[0],d,b[0]);
      for(let k=0;k<a.length-1;k++){
        face(a[k],b[k],a[k+1]); face(b[k],b[k+1],a[k+1]);
      }
      if(rand()>.966)seam(a,b);
      if(rand()>.825){
        const p=a[3];
        if(abs(p[0])>1.93||abs(p[2])>1.93)continue;
        const r=.016+.02*rand();
        geode(p[0],p[1]-.004,p[2],r,min(.021,-p[1]+.004));
        if(rand()<.58)geode(mix(p[0],b[3][0],.33),mix(p[1],b[3][1],.33)-.008,
          mix(p[2],b[3][2],.33),r*.64,.013);
      }
    }
  }
  // Mineral bed visible in the cracks and in exposed cut edges.
  const top=[], bottom=[];
  for(const [x,z] of [[-2,-2],[2,-2],[2,2],[-2,2]]){
    top.push(vert(V(x,-.0708,z),C(0x886149)));
    bottom.push(vert(V(x,-.116,z),C(0x9e7354)));
  }
  add(top[0],top[2],top[1]);add(top[0],top[3],top[2]);
  add(bottom[0],bottom[1],bottom[2]);add(bottom[0],bottom[2],bottom[3]);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    add(bottom[i],top[i],top[j]); add(bottom[i],top[j],bottom[j]);
  }
  const geo=new THREE.BufferGeometry();
  for(const [key,data,n] of [['position',pos,3],['color',color,3],['uv',uv,2]])
    geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
  geo.computeVertexNormals();
  // Wind smooths the shallow central depressions. Keep fracture normals sharp.
  const normals=geo.getAttribute('normal');
  const N=V(0,1,0),up=V(0,1,0);
  for(let i=0;i<normals.count;i++){
    N.fromBufferAttribute(normals,i);
    if(N.y>.89){
      N.lerp(up,min(.9,(N.y-.89)*9)).normalize();
      normals.setXYZ(i,N.x,N.y,N.z);
    }
  }
  const mat=new THREE.MeshStandardMaterial({
    name:'Sun-bleached halite over ochre sediment',roughness:.79,metalness:0,color:0xc2c2be,
    vertexColors:true,side:THREE.DoubleSide
  });
  const salt=new THREE.Mesh(geo,mat);
  salt.name='Crusted salt pans';
  model.add(salt);
  return model;
}
