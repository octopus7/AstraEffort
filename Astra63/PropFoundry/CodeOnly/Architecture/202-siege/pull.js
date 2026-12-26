import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Joint hardware for both halves. Centre of the through-bolt at 1.28 m.
export function addPull(root, right) {
  const iron=[], brass=[], patina=[];
  const { cos, sin, PI } = Math;
  function part(bucket, geo, y, z, x=0) {
    bucket.push(geo.translate(x,y,z));
  }
  // Forged rosette, progressively rolled edges, raised lip and hammered boss.
  function disc(bucket, radii, y=0, x=0, lobes=0, n=24){
    const p=[], uv=[], idx=[];
    for(let i=0;i<radii.length;i++){
      const [r,h]=radii[i];
      for(let j=0;j<n;j++){
        const a=j*2*PI/n, d=r*(1+lobes*cos(8*a));
        p.push(x+d*cos(a),y+d*sin(a),h);
        uv.push(.5+3*d*cos(a),.5+3*d*sin(a));
        if(i) {
          const k=i*n+j,l=i*n+(j+1)%n;
          idx.push(k-n,l-n,l);
          if(r>0) idx.push(k-n,l,k);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    g.computeVertexNormals();
    bucket.push(g);
  }
  disc(iron,[[.15,-.006],[.15,.009],[.143,.017],[.126,.018],[.12,.014],[0,.014]],0,0,.09,32);
  disc(patina,[[.116,.014],[.11,.019],[.06,.019],[0,.018]],0,0,.073,32);
  disc(brass,[[.069,.018],[.068,.028],[.059,.034],[.045,.035],[.04,.04],[0,.04]]);
  for(let i=0;i<8;i++){
    const a=PI*i/4;
    disc(brass,[[.013,.018],[.012,.025],[.007,.029],[0,.03]],.092*cos(a),.092*sin(a),0,8);
  }
  // Vertical staple leaves the heavy ring free to rock.
  part(patina,new THREE.TorusGeometry(.037,.014,8,20).rotateY(PI/2),0,.060);
  disc(iron,[[.032,.038],[.032,.055],[.024,.063],[0,.063]]);
  disc(patina,[[.041,-.007],[.04,.008],[.032,.017],[0,.018]],-.247);
  const ring = new THREE.TorusGeometry(.123,.0185,10,44);
  const p = ring.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i), a=Math.atan2(y,x);
    const d=.123+(Math.hypot(x,y)-.123)*(1.14-.20*sin(a));
    p.setXYZ(i,cos(a)*d,sin(a)*d,z*(1.08-.16*sin(a)));
  }
  ring.computeVertexNormals();
  part(brass,ring.rotateX(.145),-.122,.061);
  for (const side of [-1,1]){
    for (let k=0;k<2;k++){
      const a=-PI/2+side*(.58+k*.13);
      part(k?patina:brass,new THREE.TorusGeometry(.021,.004,7,12)
          .rotateX(PI/2).rotateZ(a).rotateX(.145),-.122+.1217*sin(a),.061+.0178*sin(a),.123*cos(a));
    }
  }
  for(const [geos,color,metalness,roughness,name] of [
    [iron,0x39434a,.53,.5,'Pull • dark forged escutcheon'],
    [patina,0x69432b,.48,.55,'Pull • deep bronze patina'],
    [brass,0xd99740,.71,.35,'Pull • burnished brass']
  ]){
    const m=new THREE.Mesh(mergeGeometries(geos),new THREE.MeshStandardMaterial({color,metalness,roughness}));
    m.name=m.material.name=name;
    m.position.set(right?-.48:.48,1.28,.09);
    root.add(m);
  }
}
