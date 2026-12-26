import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.61,.33,1];

export function createProp(){
  const prop = new THREE.Group(), batches = new Map();
  const paint = (name, color, metalness=.44, roughness=.54) =>
    new THREE.MeshStandardMaterial({name, color, metalness, roughness});
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const yAxis = vec(0,1,0);
  const align = (axis,direction) => new THREE.Quaternion().setFromUnitVectors(axis,direction);
  function part(mat,g,x,y,z,q) {
    if (q) g.applyQuaternion(q);
    g.translate(x,y,z);
    if (!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(g.index ? g.toNonIndexed() : g);
  }
  function finish(){
    for(const [mat,shapes] of batches){
      const mesh = new THREE.Mesh(mergeGeometries(shapes),mat);
      mesh.name = mat.name;
      prop.add(mesh);
    }
    return prop;
  }
  // Flat rolled faces, narrow chamfers and clipped corners. Each bevel uses 44 triangles.
  function block(w,h,d,b){
    if(!b) return new THREE.BoxGeometry(w,h,d);
    const dims=[w/2,h/2,d/2], points=[], uv=[];
    b=Math.min(b, ...dims.map(t=>t*.95));
    const corner=(f,s)=>vec(...dims.map((a,i)=>s[i]*(a-(i===f?0:b))));
    const signs=[-1,1];
    function face(a,c,e,f){
      const n=c.clone().sub(a).cross(e.clone().sub(a));
      const verts=f?[a,c,e,a,e,f]:[a,c,e];
      if(n.dot(a)<0) verts.reverse();
      for(const v of verts){
        points.push(v.x,v.y,v.z);
        const u=Math.abs(n.x),v2=Math.abs(n.y),w=Math.abs(n.z);
        if(u>v2 && u>w) uv.push(v.z,v.y);
        else if(v2>w) uv.push(v.x,v.z);
        else uv.push(v.x,v.y);
      }
    }
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(i+2)%3;
      for(const s of signs){
        const p=(u,v)=>{const t=[]; t[i]=s; t[j]=u; t[k]=v; return corner(i,t)};
        face(p(-1,-1),p(1,-1),p(1,1),p(-1,1));
        for(const t of signs){
          const l=[s,t,-1],r=[s,t,1]; l[i]=r[i]=s; l[j]=r[j]=t; l[k]=-1; r[k]=1;
          face(corner(i,l),corner(j,l),corner(j,r),corner(i,r));
        }
      }
    }
    for(const x of signs)for(const y of signs)for(const z of signs){
      const s=[x,y,z];
      face(corner(0,s),corner(1,s),corner(2,s));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  const box=(m,x,y,z,w,h,d,b=0)=>part(m,block(w,h,d,b),x,y,z);
  function rod(m,a,b,r,n=12,r2=r){
    const v=vec(...b).sub(vec(...a)), p=vec(...a).addScaledVector(v,.5);
    part(m,new THREE.CylinderGeometry(r2,r,v.length(),n),p.x,p.y,p.z,align(yAxis,v.normalize()));
  }
  function stud(m,x,y,z,r,s=1){
    const g=new THREE.SphereGeometry(r,8,2,0,2*Math.PI,0,Math.PI/2);
    g.scale(1,.63,1).rotateX(Math.PI*s/2);
    part(m,g,x,y,z);
  }

  // A 4 m safety barrier. Top of the continuous rolled handle is 1.10 m
  // above the deck. The fixing shoes and kick plate end at x = +/-2 m.
  const enamel=paint('Bottle green stove enamel',0x20635d,.39,.5);
  const edge=paint('Silver green rolled edges',0x52847c,.47,.45);
  const clamp=paint('Deep green malleable iron',0x254745,.51,.51);
  const gold=paint('Ochre handrail paint',0xe39a37,.32,.46);
  const copper=paint('Drawn copper ferrules',0xbd6534,.58,.42);
  const zinc=paint('Zinc dipped woven wire',0xaab8b5,.64,.41);
  const steel=paint('Blue steel return wires',0x869fa4,.59,.45);
  const nuts=paint('Warm brass screw heads',0xd6aa60,.64,.42);
  const dark=paint('Blackened washers',0x303e45,.59,.57);
  const ivory=paint('Cream safety edging',0xe4d7b2,.31,.56);
  const pitch=1.904, signs=[-1,1];
  // Each strand passes over and under its neighbours on alternating rows.
  // Each clear diamond is 148 mm between centres, using 13 mm round wire.
  function strand(left,i,j,step){
    const count=Math.min(10-j,step>0?24-i:i);
    const pts=[],norm=[],tex=[],ind=[];
    const n=8,a=Math.SQRT1_2;
    for(let k=0;k<=count;k++){
      const x=left+(i+step*k)*.074, y=.169+(j+k)*.074;
      const z=((k+j)%2?1:-1)*step*.007;
      for(let h=0;h<=n;h++){
        const angle=h*Math.PI*2/n;
        const u=Math.cos(angle)*a, v=Math.sin(angle);
        pts.push(x-u*.0065,y+step*u*.0065,z+v*.0065);
        norm.push(-u,step*u,v);
        tex.push(h/n,k*.105);
        if(k<count && h<n){
          const v0=k*(n+1)+h, v1=v0+n+1;
          ind.push(v0,v0+1,v1+1,v0,v1+1,v1);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
    g.setIndex(ind);
    part(step>0?zinc:steel,g,0,0,0);
  }
  // The toe board is flanged in both directions and fixes to each pipe socket.
  box(enamel,0,.086,0,4,.133,.04,.005);
  box(clamp,0,.029,0,4,.021,.071,.003);
  box(edge,0,.143,0,4,.024,.079,.004);
  for(const s of signs){
    box(ivory,0,.117,.021*s,4,.014,.004);
    for(let k=-7;k<=7;k++) if(k) stud(nuts,k*.242,.072,s*.02,.011,s);
  }
  for(const s of signs){
    const c=s*pitch*.5, left=c-.888;
    for(const t of signs){
      for(let i=0;i<=24;i+=2)if(i+t>=0 && i+t<=24)strand(left,i,0,t);
      for(let j=2;j<10;j+=2)strand(left,t===1?0:24,j,t);
    }
    // Opposed face strips clamp the woven ends into the rectangular frame.
    for(const t of signs){
      const x=c+t*.888, y=.539+t*.37;
      box(enamel,x,.539,0,.042,.783,.044,.005);
      box(enamel,c,y,0,1.776,.042,.044,.005);
      for(const face of signs){
        box(edge,x,.539,face*.024,.022,.764,.009,.002);
        box(edge,c,y,face*.024,1.778,.023,.009,.002);
        for(let i=-3;i<=3;i++)stud(dark,c+i*.239,y,face*.028,.0068,face);
        for(const e of signs){
          // Mitred corner fishplates cut from sheet steel.
          const v=.539+e*.37;
          const path=new THREE.Shape([[.018,.018],[-.126,.018],[-.126,-.016],
            [-.016,-.126],[.018,-.126]].map(([u,w])=>new THREE.Vector2(u*t,w*e)));
          path.closePath();
          const g=new THREE.ExtrudeGeometry(path,{depth:.012,bevelEnabled:true,
            bevelSegments:1,bevelSize:.0016,bevelThickness:.0012});
          part(clamp,g,x,v,face*.033-.006);
          for(const [u,w] of [[.09,0],[.018,.018],[0,.09]])
            stud(nuts,x-t*u,v-e*w,face*.04,.010,face);
        }
      }
    }
  }
  const tube=(m,x,y0,y1,r,n=16,r2=r)=>rod(m,[x,y0,0],[x,y1,0],r,n,r2);
  for(const x of [-pitch,0,pitch]){
    box(dark,x,.012,0,.192,.024,.253,.004);
    box(clamp,x,.031,0,.179,.022,.235,.005);
    for(const u of signs)for(const t of signs){
      const bx=x+u*.061,bz=t*.086;
      rod(steel,[bx,.042,bz],[bx,.048,bz],.018,10);
      rod(nuts,[bx,.047,bz],[bx,.065,bz],.014,6);
    }
    tube(enamel,x,.043,x===0?1.046:.918,.04);
    tube(enamel,x,.041,.137,.084,12,.065);
    tube(clamp,x,.134,.197,.066);
    tube(edge,x,.193,.222,.064,12,.052);
    tube(copper,x,.218,.239,.053);
    for(const y of [.308,.795]){
      tube(clamp,x,y-.047,y+.047,.052);
      for(const t of signs){
        const width=x===0?.198:.146, u=x===0?x:x-Math.sign(x)*.026;
        box(edge,u,y,t*.043,width,.059,.026,.007);
        stud(nuts,x,y,t*.056,.0135,t);
        for(const s of signs) if(x*s<=0)stud(dark,x+s*.071,y,t*.056,.009,t);
      }
    }
    tube(copper,x,.858,.922,.049);
    tube(nuts,x,.882,.897,.051);
  }
  // Two bent returns and a union over the centre post.
  const elbow=.133,end=pitch-elbow;
  for(const s of signs){
    const g=new THREE.TorusGeometry(elbow,.04,16,12,Math.PI/2);
    if(s===-1)g.rotateZ(Math.PI/2);
    part(gold,g,s*end,.918,0);
    for(const x of [end-.046,.094]){
      rod(copper,[s*(x-.022),1.051,0],[s*(x+.022),1.051,0],.0475,16);
      rod(nuts,[s*(x-.006),1.051,0],[s*(x+.006),1.051,0],.049,16);
    }
  }
  rod(gold,[-end,1.051,0],[end,1.051,0],.04,16);
  tube(clamp,0,.919,1.015,.054,14,.044);
  box(enamel,0,1.024,0,.155,.065,.108,.013);
  for(const t of signs)stud(nuts,0,1.025,t*.054,.018,t);
  return finish();
}
