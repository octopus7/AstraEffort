import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.52,.34,1];

export function createProp(){
  const prop = new THREE.Group(), batches = new Map();
  const paint = (name, color, metalness=.44, roughness=.54) =>
    new THREE.MeshStandardMaterial({name, color, metalness, roughness});
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const yAxis = vec(0,1,0), xAxis = vec(1,0,0);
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
  function beam(m,a,b,h,d,ch=0){
    const v=vec(...b).sub(vec(...a)), p=vec(...a).addScaledVector(v,.5);
    part(m,block(v.length(),h,d,ch),p.x,p.y,p.z,align(xAxis,v.normalize()));
  }
  function rod(m,a,b,r,n=12,r2=r){
    const v=vec(...b).sub(vec(...a)), p=vec(...a).addScaledVector(v,.5);
    part(m,new THREE.CylinderGeometry(r2,r,v.length(),n),p.x,p.y,p.z,align(yAxis,v.normalize()));
  }
  function stud(m,x,y,z,r,s=1){
    const g=new THREE.SphereGeometry(r,8,2,0,2*Math.PI,0,Math.PI/2);
    g.scale(1,.63,1).rotateX(Math.PI*s/2);
    part(m,g,x,y,z);
  }

  // 4 m span along X between square cuts, 1.50 m boardway, boards at 1.48 m,
  // handrail 1.10 m above. Pin shoes sit at y=0, centred at +/-1.78 m.
  const iron = paint('Petrol green ironwork',0x255253);
  const lip = paint('Worn verdigris edges',0x427371);
  const shadow = paint('Blacked wrought iron',0x263b43,.56);
  const red = paint('Red lead arch web',0x963f2e);
  const redLip = paint('Terracotta flange edges',0xc56840,.41);
  const redStrap = paint('Oxide splice plates',0x71332b);
  const brass = paint('Aged bronze castings',0xd1994d,.68,.35);
  const zinc = paint('Galvanised rivet heads',0x99a59c,.67,.41);
  const sill = paint('Oiled pitch pine',0x9b5b2d,.09,.55);
  const oak = [0xb07842,0xb8814b,0xa56a3e,0xc08b56].map((c,i)=>paint('Seasoned oak board '+(i+1),c,.04,.74));
  const grain = paint('Oak medullary streaks',0x935d36,.04,.74);
  const signs=[-1,1];
  // The arch is a circular segment built from a recessed web and rolled flanges.
  const crown=1.066, rise=.852, span=1.78, R=(span*span+rise*rise)/(2*rise);
  const cy=crown-R, alpha=Math.asin(span/R);
  const arcY=(x)=>cy+Math.sqrt(R*R-x*x);
  function rib(m,z,r0,r1,d){
    const s=new THREE.Shape();
    for(let j=0;j<=32;j++){
      const a=alpha*(j/16-1);
      s[j?'lineTo':'moveTo']((R+r0)*Math.sin(a),(R+r0)*Math.cos(a));
    }
    for(let j=32;j>=0;j--){
      const a=alpha*(j/16-1);
      s.lineTo((R+r1)*Math.sin(a),(R+r1)*Math.cos(a));
    }
    s.closePath();
    part(m,new THREE.ExtrudeGeometry(s,{bevelEnabled:false,depth:d}),0,cy,z-d*.5);
  }
  for(let i=0;i<20;i++){
    const x=-1.9+i*.2;
    box(oak[(i*7+Math.floor(i/4))%4],x,1.44,0,.196,.08,1.50,.006);
    for(const s of signs){
      const t=(i*5+(s+1)*2)%7;
      box(grain,x+.014*(t-3),1.48035,s*(.28+.04*(t-3)),.003,.001,.16+.061*t);
      rod(shadow,[x,1.479,s*.574],[x,1.483,s*.574],.012,6);
    }
  }
  for(let i=-4;i<=4;i++){
    const x=i*.48775;
    box(iron,x,1.311,0,.074,.162,1.42,.005);
    box(lip,x,1.227,0,.098,.018,1.45);
  }
  for(const s of signs){
    const z=.737*s;
    for(let i=-3;i<=3;i++) {
      rod(zinc,[s*1.986,1.305,i*.196],[s*1.998,1.305,i*.196],.016,8);
    }
    box(iron,0,1.28,z,4,.212,.084,.006);
    for(const y of [1.178,1.38]) box(lip,0,y,z,4,.038,.171,.006);
    box(shadow,0,1.213,z+s*.043,4,.018,.012);
    box(brass,0,1.342,z+s*.044,4,.011,.009);
    for(let i=-8;i<=8;i++){
      const x=i*.24;
      if(i%2===0) box(lip,x,1.278,z+s*.054,.06,.166,.031,.005);
      for(const y of [1.24,1.312]) stud(i%2?zinc:brass,x,y,z+s*(i%2?.042:.069),.012,s);
    }
    rib(red,z,-.092,.092,.078);
    for(const t of signs){
      rib(redStrap,z,t*.073,t*.087,.125);
      rib(redLip,z,t*.085,t*.109,.174);
    }
    for(let i=-18;i<=18;i++){
      const a=alpha*i/19;
      const x=R*Math.sin(a),y=cy+R*Math.cos(a);
      const major=i%5===0;
      if(major){
        const q=new THREE.Quaternion().setFromAxisAngle(vec(0,0,1),-a);
        part(redStrap,block(.099,.155,.118,.005),x,y,z,q);
      }
      for(const k of signs) stud(major?brass:redLip,x,y,z+k*(major?.059:.039),major?.023:.013,k);
    }
    // Transverse diaphragms and vertical stiffeners tie the deck to the arch.
    for(const t of signs){
      for(const off of [.80,1.17,1.49,span]){
        const x=off*t, bottom=arcY(x)+(off===span?.02:.10), top=1.18;
        const w=off===span?.171:.081;
        box(iron,x,(bottom+top)/2,z,w,top-bottom,.096,.007);
        box(lip,x,(bottom+top)/2,z+s*.052,w*.58,top-bottom,.019,.004);
        box(lip,x,1.132,z,w+.07,.051,.138,.006);
        if(off!==span){
          const a=Math.asin(x/R);
          const q=new THREE.Quaternion().setFromAxisAngle(vec(0,0,1),-a);
          part(iron,block(.152,.035,.145,.004),x,cy+Math.sqrt((R+.111)**2-x*x),z,q);
        }
        if(off===span) {
          box(shadow,x,.121,z,.372,.122,.284,.017);
          box(iron,x,.035,z,.44,.07,.365,.009);
          box(lip,x,.087,z,.379,.04,.317,.007);
          for(const a of signs){
            rod(iron,[x,.223,z+a*.038],[x,.223,z+a*.141],.141,16);
            rod(brass,[x,.223,z+a*.14],[x,.223,z+a*.161],.104,16);
            rod(shadow,[x,.223,z+a*.159],[x,.223,z+a*.178],.068,8);
            stud(zinc,x,.223,z+a*.178,.037,a);
          }
          for(const y of [.389,.495,.984,1.086])stud(brass,x,y,z+s*.061,.014,s);
          box(iron,x,.375,z,.204,.064,.15,.009);
          box(lip,x,1.067,z,.216,.056,.153,.007);
        }
      }
    }
    // Pierced railing with circular bronze eyes and interrupted diagonal straps.
    const pz=s*.717;
    for(const y of [1.667,2.371]) box(iron,0,y,pz,4,.049,.053,.006);
    box(lip,0,2.399,pz,4,.015,.071,.003);
    box(iron,0,2.502,pz,4,.043,.088,.004);
    box(sill,0,2.548,pz,4,.064,.11,.012);
    for(let i=-2;i<=2;i++){
      const x=i*.956, end=Math.abs(i)===2;
      box(iron,x,2.018,pz,end?.102:.081,1.077,end?.116:.092,.008);
      box(shadow,x,1.484,pz,.158,.042,.171,.005);
      box(lip,x,1.543,pz,.135,.092,.136,.005);
      box(brass,x,1.603,pz,.134,.023,.14,.004);
      box(lip,x,2.416,pz,.122,.075,.124,.008);
      box(brass,x,2.465,pz,.119,.027,.123,.003);
      box(iron,x,2.574,pz,.146,.039,.151,.006);
      if(end){
        rod(brass,[x,2.592,pz],[x,2.648,pz],.057,10,.036);
        part(brass,new THREE.SphereGeometry(.06,12,7),x,2.679,pz);
      }
      for(const y of [1.67,2.37]) stud(brass,x,y,pz+s*(end?.058:.046),.016,s);
      if(i===2) continue;
      const cx=x+.478;
      for(const a of signs)for(const b of signs){
        beam(iron,[cx+a*.441,2.019+b*.343,pz],[cx+a*.092,2.019+b*.071,pz],.041,.039,.005);
      }
      part(iron,new THREE.TorusGeometry(.112,.028,6,20),cx,2.019,pz);
      part(brass,new THREE.TorusGeometry(.113,.013,5,20),cx,2.019,pz+s*.024);
    }
  }
  for(const x of [-1.78,-1.35,-.8,0,.8,1.35,1.78]){
    const y=arcY(x);
    box(iron,x,y,0,.077,.115,1.42,.005);
    box(lip,x,y-.058,0,.126,.02,1.42);
  }
  for(const s of signs)for(const t of signs){
    rod(shadow,[s*1.76,.25,t*.681],[s*.788,.884,-t*.681],.023,8);
    rod(redStrap,[s*.79,.903,t*.681],[0,1.086,-t*.681],.019,8);
  }
  return finish();
}
