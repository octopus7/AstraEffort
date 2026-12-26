import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.63,.365,1];

export function createProp() {
  // Machine-shop dimensions below are in millimetres. Batch the finished castings by finish.
  const out = new THREE.Group(), byFinish = new Map();
  const pi = Math.PI, V = (x,y,z)=>new THREE.Vector3(x,y,z), Y = V(0,1,0);
  const metal = (name,color,metalness=.55,roughness=.36,props={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...props});
  function add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index) g=g.toNonIndexed();
    if(rx.isQuaternion) g.applyQuaternion(rx);
    else if(rx||ry||rz) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    if(!byFinish.has(m)) byFinish.set(m,[]);
    byFinish.get(m).push(g);
  }
  function finish(){
    for(const [m,all] of byFinish){
      const batch=mergeGeometries(all);
      batch.scale(.001,.001,.001);
      for(const key of ['position','normal','uv']){
        if(!batch.attributes[key].array.every(Number.isFinite)) throw Error('Non-finite '+key+' on '+m.name);
      }
      const obj=new THREE.Mesh(batch,m); obj.name=m.name;
      out.add(obj);
    }
    return out;
  }
  function box(m,x,y,z,w,h,d,r=0,...rot){
    add(r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d),m,x,y,z,...rot);
  }
  function link(m,a,b,r,n=10,rect=0){
    const p=V(...a), v=V(...b).sub(p), len=v.length(); p.addScaledVector(v,.5);
    add(rect ? new THREE.BoxGeometry(r,len,rect) : new THREE.CylinderGeometry(r,r,len,n),
        m,p.x,p.y,p.z,new THREE.Quaternion().setFromUnitVectors(Y,v.normalize()));
  }

  // 12 m transverse station arch. Spring line at y=0, which sits atop 5 m columns;
  // 4 m circular rise above the seats. Repeat this rib every 4 m along Z.
  out.name='Twelve metre riveted trainshed rib';
  const teal=metal('Dark teal structural enamel',0x255052,.42,.37);
  const shade=metal('Oiled undersides',0x192f36,.47,.41);
  const green=metal('Patinated teal gussets',0x326963,.36,.39);
  const rim=metal('Sun-worn flange corners',0x4c8173,.42,.38);
  const oxide=metal('Red oxide lattice',0xac4931,.36,.43);
  const oxideEdge=metal('Rubbed vermilion edges',0xd97b48,.39,.36);
  const bronze=metal('Manganese bronze',0x99602f,.67,.36);
  const ochre=metal('Old gold lining',0xe7b865,.55,.33);
  const nickel=metal('Burnished nut faces',0x99988b,.68,.31);
  const darkSteel=metal('Blackened steel',0x364750,.66,.36);
  const ends=[-1,1];
  // The outer crown has radius 6500. Each flange terminates in the plane of its seat.
  const arc=(u,r,z=0)=>{
    const a=u*Math.acos(2620/r);
    return [Math.sin(a)*r,Math.cos(a)*r-2500,z];
  };
  // Sweep a solid section with a clipped corner around the circular profile.
  // Independent UV strips retain sharp arrises and follow the rolled member.
  function member(m,r0,r1,z0,z1,lo=-1,hi=1,bevel=0){
    const shape=bevel?[
      [r0+bevel,z0],[r1-bevel,z0],[r1,z0+bevel],[r1,z1-bevel],
      [r1-bevel,z1],[r0+bevel,z1],[r0,z1-bevel],[r0,z0+bevel]
    ]:[[r0,z0],[r1,z0],[r1,z1],[r0,z1]];
    const count=Math.max(2,Math.ceil((hi-lo)*40)),verts=[],tex=[],faces=[];
    for(let q=0;q<shape.length;q++){
      const p=verts.length/3;
      for(let j=0;j<=count;j++){
        const t=j/count,u=lo+(hi-lo)*t;
        const a=arc(u,...shape[q]),b=arc(u,...shape[(q+1)%shape.length]);
        verts.push(...a,...b);tex.push(t,0,t,1);
        if(j<count){
          const k=p+j*2;faces.push(k,k+1,k+2,k+2,k+1,k+3);
        }
      }
    }
    for(const u of [lo,hi]){
      const k=verts.length/3;
      for(const [r,z] of shape){
        verts.push(...arc(u,r,z));tex.push((r-r0)/(r1-r0),(z-z0)/(z1-z0));
      }
      for(let i=1;i<shape.length-1;i++) {
        if(u===lo)faces.push(k,k+i+1,k+i);else faces.push(k,k+i,k+i+1);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
    g.setIndex(faces);g.computeVertexNormals();add(g,m);
  }
  function plate(m,x,y,z,w,h,d,a,r=0){box(m,x,y,z,w,h,d,r,0,0,-a)}
  function rivet(m,x,y,z,r,t){
    add(new THREE.CylinderGeometry(r*.69,r,12,7),m,x,y,z+t*4,t*pi/2);
  }
  // The two built-up chords, each with broad flanges to carry the glazing purlins.
  for(const [r,width] of [[5560,490],[6320,564]]){
    member(teal,r+13,r+167,-135,135);
    member(shade,r,r+36,-width/2,width/2,-1,1,6);
    member(green,r+145,r+180,-width/2,width/2,-1,1,6);
    for(const t of ends){
      member(teal,r+29,r+152,150*t-26,150*t+26);
      member(ochre,r+68,r+94,t*178-4,t*178+4);
      member(rim,r+155,r+173,t*width/2-3,t*width/2+3);
    }
  }
  // Alternating lattice in two planes with full transverse diaphragms at the splices.
  const step=.064,angle=Math.acos(2620/6030);
  for(const t of ends){
    for(let i=-14;i<14;i++){
      const lo=i*step,hi=(i+1)*step;
      const a=arc(lo,i%2?5690:6360,120*t),b=arc(hi,i%2?6360:5690,120*t);
      link(oxide,a,b,97,0,77);
      link(oxideEdge,[a[0],a[1],161*t],[b[0],b[1],161*t],24,0,12);
    }
    for(let i=-13;i<=13;i++){
      const u=i*step;
      for(const r of [5650,6410]){
        const [x,y]=arc(u,r);
        rivet(i%2?bronze:ochre,x,y,t*182,24,t);
      }
    }
  }
  for(const i of [-10,-5,0,5,10]){
    const u=i*step;
    member(green,5710,6340,-119,119,u-.009,u+.009);
    for(const t of ends){
      const [x,y]=arc(u,6028);
      plate(teal,x,y,185*t,170,658,58,u*angle,12);
      plate(rim,x,y,216*t,85,580,12,u*angle);
      for(const d of ends){
        const [bx,by]=arc(u,6030+210*d);
        rivet(ochre,bx,by,222*t,32,t);
      }
    }
  }

  // Narrow straps across the exposed roof flange lock the rolled lengths together.
  for(const u of [-.84,-.64,-.32,.32,.64,.84]){
    member(teal,6472,6521,-289,289,u-.019,u+.019,6);
    for(const dz of [-190,0,190]){
      const a=u*Math.acos(2620/6500);
      add(new THREE.CylinderGeometry(25,33,24,7),bronze,6531*Math.sin(a),
        6531*Math.cos(a)-2500,dz,0,0,-a);
    }
  }
  // Full-depth end shoes, hinge bosses, sole plates and through bolts.
  for(const s of ends){
    const x=5425*s;
    box(darkSteel,x,31,0,1150,62,796,17);
    box(bronze,x,70,0,1090,18,762,7);
    box(teal,x,104,0,1056,66,712,14);
    const [a,b]=s===1?[.837,1]:[-1,-.837];
    member(teal,5580,6475,-160,160,a,b,18);
    for(const t of ends){
      const z=t*222;
      member(green,5650,6420,z-24,z+24,a,b,11);
      member(ochre,5747,5780,z-29,z+29,a,b);
      member(ochre,6295,6328,z-29,z+29,a,b);
      for(const u of [.86,.975]){
        for(const r of [5704,5838,6216,6365]){
          const [px,py]=arc(s*u,r);
          rivet(ochre,px,py,247*t,27,t);
        }
      }
      const [bx,by]=arc(.922*s,6040);
      link(shade,[bx,by,t*242],[bx,by,t*266],189,32);
      link(bronze,[bx,by,t*266],[bx,by,t*287],156,28);
      link(ochre,[bx,by,t*286],[bx,by,t*299],135,28);
      link(teal,[bx,by,t*298],[bx,by,t*311],112,24);
      link(darkSteel,[bx,by,t*310],[bx,by,t*335],73,8);
      link(nickel,[bx,by,t*333],[bx,by,t*345],44,10);
      for(const d of ends){
        const px=x+d*394,pz=303*t;
        link(shade,[px,132,pz],[px,155,pz],55,12);
        link(nickel,[px,151,pz],[px,199,pz],40,6);
        link(darkSteel,[px,198,pz],[px,212,pz],24,10);
      }
    }
  }
  // Raised bolted splice at the crown. The central forged pin is accessible from either face.
  member(shade,5570,6495,-206,206,-.054,.054,14);
  for(const t of ends){
    const z=236*t;
    member(teal,5610,6456,z-28,z+28,-.049,.049,14);
    member(green,5680,6395,z-39,z+39,-.043,.043,9);
    for(const s of ends){
      for(const d of ends){
        const [x,y]=arc(.035*s,6030+d*267);
        rivet(ochre,x,y,276*t,33,t);
      }
      box(ochre,s*235,3530,278*t,17,378,12);
    }
    link(shade,[0,3530,t*274],[0,3530,t*304],198,32);
    link(ochre,[0,3530,t*303],[0,3530,t*316],167,32);
    link(bronze,[0,3530,t*315],[0,3530,t*328],140,28);
    link(darkSteel,[0,3530,t*327],[0,3530,t*370],100,8);
    link(nickel,[0,3530,t*369],[0,3530,t*390],59,10);
  }
  return finish();
}
