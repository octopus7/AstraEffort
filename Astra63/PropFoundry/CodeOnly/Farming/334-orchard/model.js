import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// A stitched straw skep on its own raised hive floor and projecting alighting board.
export const view=[.47,.31,1];

export function createProp(){
  const hive=new THREE.Group();hive.name='벌통';
  const V=THREE.Vector3,C=THREE.Color;
  const {PI,sin,cos,abs}=Math,TAU=2*PI,south=-.047;
  let seed=334903;
  const random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const tint=(c,n=.1)=>new C(c).multiplyScalar(1-n+2*n*random());
  const mats=[];
  function material(name,roughness,metalness=0,double=false){
    const p=[],n=[],i=[],uv=[],col=[];
    const block={p,n,i,uv,col,
      vertex(v,normal,color,u=0,t=0){
        p.push(v.x,v.y,v.z);n.push(normal.x,normal.y,normal.z);
        col.push(color.r,color.g,color.b);uv.push(u,t);
        return p.length/3-1;
      },
      mesh(g,c,at,rotation=[0,0,0]){
        const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation));
        const pos=g.getAttribute('position'),norm=g.getAttribute('normal'),tex=g.getAttribute('uv');
        for(let j=0;j<(g.index?g.index.count:pos.count);j++){
          const k=g.index?g.index.getX(j):j;
          const loc=new V().fromBufferAttribute(pos,k).applyQuaternion(q).add(at);
          const up=new V().fromBufferAttribute(norm,k).applyQuaternion(q).normalize();
          i.push(this.vertex(loc,up,new C(c),tex.getX(k),tex.getY(k)));
        }
        g.dispose();
      },
      save(){
        const g=new THREE.BufferGeometry();g.setIndex(i);
        for(const [label,array,count] of [['position',p,3],['normal',n,3],['color',col,3],['uv',uv,2]])
          g.setAttribute(label,new THREE.Float32BufferAttribute(array,count));
        const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({
          name,vertexColors:true,roughness,metalness,side:double?THREE.DoubleSide:THREE.FrontSide}));
        m.name=name;hive.add(m);
      }};
    mats.push(block);return block;
  }
  const straw=material('Sun dried rye bundles',.89),reed=material('Split willow stitching',.77,0,true);
  const oak=material('Worn chestnut hive floor',.78),iron=material('Forged iron nail heads',.57,.54);
  const bee=material('Velvet honeybee stripes',.74),wing=material('Opal insect wings',.31,.15);
  function box(at,size,c,cut=.004){
    oak.mesh(new RoundedBoxGeometry(...size,1,cut),c,new V(...at));
  }
  function cord(points,radius,shade,n=12,sides=7){
    const path=new THREE.CatmullRomCurve3(points);
    reed.mesh(new THREE.TubeGeometry(path,n,radius,sides,false),shade,new V());
  }
  function pin(at,rad,rotation=[0,0,0]){
    iron.mesh(new THREE.CylinderGeometry(rad*.8,rad,.0036,8),0x494443,new V(...at),rotation);
  }
  const floor=.16;
  // Four short legs keep the reed coils clear of wet earth.
  for(const sign of [-1,1]){
    for(const side of [-1,1]){
      box([sign*.211,.0475,side*.226+south],[.084,.095,.091],tint(0x6c402a),.008);
      box([sign*.211,.02,side*.226+south],[.092,.027,.098],tint(0x583528),.004);
    }
    box([sign*.211,.105,south],[.096,.04,.549],tint(0x80502f),.006);
  }
  // The middle planks extend to make a landing lip. Each has slender latewood streaks.
  for(let j=-2;j<3;j++){
    const extension=abs(j)<2?.091:0,z=south+extension/2,h=.607+extension;
    const x=j*.122,shade=tint(0x8b542d,.16);
    box([x,.1425,z],[.121,.035,h],shade,.0045);
    for(let k=0;k<8;k++){
      const dx=(random()-.5)*.1,dz=.37*(random()-.5),width=.0007+random()*.0026;
      const length=.03+random()*.14;
      const col=shade.clone().multiplyScalar(k%3?.68:1.24);
      const ids=[[-.23,-1],[.42,-.54],[.75,.29],[.27,1],[-.52,.22],[-.62,-.46]]
      .map(([a,b])=>oak.vertex(new V(x+dx+width*a,floor+.0002,z+dz+b*length),new V(0,1,0),col,a,b));
      for(let k=2;k<ids.length;k++)oak.i.push(ids[0],ids[k],ids[k-1]);
    }
    if(abs(j)===2)for(const s of [-1,1])pin([x,.16,z+s*.238],.008);
    else pin([x,.142,z+h/2],.0063,[PI/2,0,0]);
  }

  // Even arc length spacing keeps the bundles the same thickness over the crown.
  const profile=new THREE.CatmullRomCurve3([
    [.247,.177],[.252,.271],[.247,.365],[.224,.458],
    [.187,.53],[.134,.585],[.07,.617],[.022,.627]
  ].map(([r,y])=>new V(r,y,0)));
  const count=15,step=profile.getLength()/(count-1);
  const rows=[],fringe=[-2.19,-1.53,-1.02,-.61,-.23,.07,.23,.51,.91,1.47,2.21];
  function point(row,t,a,lift=0){
    const {r,y,nx,ny,phase}=row;
    const bump=.0019*sin(3*t+phase)+.0011*cos(7*t+phase*.4)+.00075*cos(21*t-2*phase);
    const radial=(step*.605+.001*sin(9*a-t*2+phase)+lift)*cos(a);
    const along=(step*.546+lift)*sin(a);
    const R=r+nx*radial-ny*along+bump;
    const Y=y+ny*radial+nx*along+.00155*sin(4*t+phase)+.0012*cos(9*t+phase);
    return new V(sin(t)*R,Y,cos(t)*R+south);
  }
  function out(row,t,a){
    const R=cos(a)*row.nx-sin(a)*row.ny;
    return new V(R*sin(t),cos(a)*row.ny+sin(a)*row.nx,R*cos(t)).normalize();
  }
  for(let k=0;k<count;k++){
    const base=profile.getPointAt(k/(count-1)),tan=profile.getTangentAt(k/(count-1));
    const row={r:base.x,y:base.y,nx:tan.y,ny:-tan.x,phase:k*2.45};
    rows.push(row);
    const n=Math.max(18,Math.ceil(66*row.r/.25));
    const gap=k===0?.175:k===1?.135:0;
    const baseColor=tint([0xc9812f,0xe29e40,0xe5aa48,0xd48d32,0xe2a041][k%5],.057);
    let prev;
    for(let j=0;j<=n;j++){
      const t=gap+(TAU-2*gap)*j/n;
      const current=[];
      for(let m=0;m<fringe.length;m++){
        const a=fringe[m],light=[.4,.54,.82,.98,.78,1.14,.87,1.12,1.01,.72,.36][m];
        const grain=.99+.042*sin(t*12+k*3)+.041*cos(4*t-1.7*k+.9*a);
        current.push(straw.vertex(point(row,t,a),out(row,t,a),
          baseColor.clone().multiplyScalar(light*grain),j/n,m/(fringe.length-1)));
      }
      if(prev)for(let m=0;m<current.length;m++){
        const l=(m+1)%current.length;
        straw.i.push(prev[m],current[m],current[l],prev[m],current[l],prev[l]);
      }
      if(gap&&(j===0||j===n))for(let m=2;m<current.length;m++){
        if(j===0)straw.i.push(current[0],current[m],current[m-1]);
        else straw.i.push(current[0],current[m-1],current[m]);
      }
      prev=current;
    }
    // Fine longitudinal streaks along the twisted bundles, tapering at each end.
    if(k<13)for(let j=0;j<20;j++){
      const center=(j+.48)*TAU/20;
      if(k<2&&cos(center)>.95)continue;
      const a=-.65+random()*1.34,span=.055+.073*random();
      const color=baseColor.clone().multiplyScalar(j%3===0?.68:1.29);
      const ids=[[-1,0],[-.16,-.055],[1,0],[.18,.065]].map(([u,v])=>{
        const angle=center+u*span,around=a+v+.035*u;
        return straw.vertex(point(row,angle,around,.0011),out(row,angle,around),color,u,v);
      });
      straw.i.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
    }
  }
  straw.mesh(new THREE.CylinderGeometry(.015,.02,.014,12),0xb7762d,new V(0,.64,south));
  // Split willow bends over each bundle, then disappears into its neighbour.
  for(const [k,row] of rows.entries()){
    if(k===count-1)continue;
    const num=k<=8?23:k<=11?19:k<=12?12:7;
    for(let j=0;j<num;j++){
      const t0=TAU*(j+.255*k+.065*random())/num;
      if(k<2&&cos(t0)>.974)continue;
      const slip=(random()*.009+.005)/row.r;
      const width=(.004+random()*.0024)/row.r;
      const color=tint(k%3===0?0x885126:0x9e632e,.24);
      let before;
      for(let b=0;b<=5;b++){
        const a=-1.34+b*.536;
        const t=t0+slip*(b/5-.5);
        const strip=[];
        for(let f=-1;f<=1;f++){
          const v=t+width*f,n=out(row,v,a);
          const lift=f===0?.0044:.00245;
          const p=point(row,v,a,lift),tangent=new V(cos(v),0,-sin(v));
          const c=color.clone().multiplyScalar((.62+.57*cos(a))*(f===0?1.17:.9));
          strip.push(reed.vertex(p,n.addScaledVector(tangent,.44*f).normalize(),c,(f+1)/2,b/5));
        }
        if(before)for(let f=0;f<2;f++)reed.i.push(before[f],before[f+1],strip[f+1],before[f],strip[f+1],strip[f]);
        before=strip;
      }
    }
  }
  // Recessed flight entrance, bound at the edge to keep the straw from unravelling.
  const door=new THREE.Shape();door.moveTo(-.051,0);door.lineTo(.051,0);
  door.lineTo(.051,.033);door.absarc(0,.033,.051,0,PI,false);door.closePath();
  oak.mesh(new THREE.ExtrudeGeometry(door,{depth:.014,bevelEnabled:false,curveSegments:8}),0x211617,new V(0,.157,.197));
  box([0,.165,.215],[.098,.013,.052],0x694224,.003);
  for(let j=0;j<2;j++){
    const path=[],w=.044+.008*j;
    path.push(new V(-w,.16,.228));
    for(let n=0;n<=10;n++){
      const a=PI*(1-n/10);
      path.push(new V(w*cos(a),.19+w*sin(a),.228+.0015*cos(a*2)));
    }
    path.push(new V(w,.16,.228));cord(path,.0065,j?0xd79840:0x8f5028,20,7);
  }
  // Twisted willow carrying eye wrapped into the topmost course.
  for(let j=0;j<3;j++){
    const path=[];
    for(let m=0;m<=36;m++){
      const a=PI*m/36,b=a*9+TAU*j/3,r=.051+.006*cos(b);
      path.push(new V(r*cos(a),.634+(.072+.006*cos(b))*sin(a),south+.006*sin(b)));
    }
    cord(path,.00675,j===1?0xb8712c:0x87512a,36,6);
  }
  for(const s of [-1,1])for(let i=0;i<2;i++){
    reed.mesh(new THREE.TorusGeometry(.011,.0028,6,10),0x664023,new V(s*.051,.648+.006*i,south),[PI/2,0,0]);
  }

  // Two workers, at rest on the landing board.
  function worker(x,z,turn,scale){
    const base=new V(x,.168,z);
    const pose=new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),turn);
    function oval(m,c,px,py,pz,rx,ry,rz,angle=0){
      const g=new THREE.SphereGeometry(1,9,6);
      g.scale(rx*scale,ry*scale,rz*scale);
      g.rotateY(turn+angle);
      m.mesh(g,c,new V(px,py,pz).multiplyScalar(scale).applyQuaternion(pose).add(base));
    }
    const dark=0x38251e;
    oval(bee,dark,0,0,-.012,.0064,.0064,.0061);
    oval(bee,dark,0,0,-.003,.008,.008,.008);
    oval(bee,0xfbb533,0,0,.008,.0076,.0076,.012);
    for(const i of [0,1]){
      const r=i===0?.00795:.0068;
      oval(bee,dark,0,0,.008+.007*i,r,r,.0034);
    }
    for(const s of [-1,1])oval(wing,0xd1ece6,s*.009,.005,.002,.005,.0018,.011,s*.88);
  }
  worker(.018,.264,-.41,1.06);worker(-.091,.302,.53,.88);
  mats.forEach(m=>m.save());return hive;
}
