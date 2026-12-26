import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.545,.373,1];

export function createProp(){
  const root=new THREE.Group(), fixed=new THREE.Group(), net=new THREE.Group();
  root.name='Stable wall haynet';fixed.name='Wall batten and forged hooks';net.name='Hanging haynet and fodder';
  const V=THREE.Vector3, pi=Math.PI, tau=2*pi;
  let seed=7141;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mix=(a,b,t)=>a+(b-a)*t;
  const finish=(name,color,roughness=.72,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const oak=finish('Weathered stable oak',0x98542d),
    grain=finish('Oak grain and bruises',0x743c26),light=finish('Worn oak edge',0xbc7941),
    iron=finish('Forged black iron',0x35474a,.53,.55),
    steel=finish('Worn iron faces',0x657474,.39,.5),
    brass=finish('Brass washers',0xba823d,.38,.64),
    paint=finish('Green enamelled hook plates',0x265553,.53,.28),
    rope=finish('Tarred hemp string',0x623c28,.87),
    cord=finish('Rubbed hemp strands',0x875532,.84),
    knot=finish('Netting knots',0x75452b,.9),
    twine=finish('Flax whipping',0xc49257,.87),
    binding=finish('Waxed green cord',0x285954,.77),
    hay=finish('Sun-dried meadow hay',0xffffff,.86),
    heart=finish('Compressed straw underlayer',0xffffff,.92);
  hay.side=THREE.DoubleSide;hay.vertexColors=heart.vertexColors=true;
  let frame=fixed;
  function place(g,m,x=0,y=0,z=0){
    const obj=new THREE.Mesh(g,m);frame.add(obj);obj.position.set(x,y,z);return obj;
  }
  const box=(m,x,y,z,w,h,d,r=0)=>place(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  const pin=(m,x,y,z,r,d,n=12)=>{
    const o=place(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z);o.rotation.x=pi/2;return o;
  };
  const tube=(m,path,r,n,sides=7,closed=false)=>{
    const c=new THREE.CatmullRomCurve3(path.map(p=>p.isVector3?p:new V(...p)),closed);
    return place(new THREE.TubeGeometry(c,n,r,sides,closed),m);
  };
  const collar=(m,a,b,r,n=8)=>{
    const p=new V(...a),q=new V(...b),l=p.distanceTo(q);
    const o=place(new THREE.CylinderGeometry(r,r,l,n),m);
    o.position.copy(p).lerp(q,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),q.sub(p).normalize());return o;
  };
  function colored(p,uv,c,index,m){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setIndex(index);g.computeVertexNormals();place(g,m);
  }
  // The back of the oak mounting rail sits against the stable wall at Z = -0.288.
  box(oak,0,.932,-.254,1.32,.181,.068,.012);
  box(light,0,1.013,-.244,1.293,.012,.048,.004);
  box(grain,0,.859,-.235,1.301,.009,.03,.003);
  for(let i=0;i<18;i++){
    const w=.07+random()*.32,y=.869+.127*random(),x=(random()-.5)*(1.267-w);
    const f=box(i%4?grain:light,x,y,-.219,w,.001+random()*.003,.002);
    f.rotation.z=(random()-.5)*.052;
    box(i%4?grain:light,-x,y,-.2875,w,.002,.0012).rotation.z=-f.rotation.z;
  }
  for(const s of [-1,1]){
    const x=.532*s;
    box(paint,x,.935,-.213,.132,.158,.021,.009);
    box(iron,x,.926,-.194,.084,.118,.026,.009);
    for(const y of [.88,.993]){
      pin(brass,x,y,-.183,.018,.017);
      pin(iron,x,y,-.172,.011,.014,6);
    }
    pin(steel,s*.623,.936,-.213,.019,.021,8);
    pin(iron,s*.623,.936,-.196,.012,.015,6);
    pin(iron,s*.623,.936,-.287,.013,.0028,10);
    for(const y of [.88,.993])pin(grain,x,y,-.287,.012,.0026,12);
    // Open, upturned hooks let a stable hand lift the loaded net off the wall.
    tube(steel,[[x,.933,-.202],[x,.918,-.157],[x,.928,-.098],[x,.959,-.07],[x,.997,-.08]],.013,12,9);
    place(new THREE.SphereGeometry(.016,10,6),iron,x,.998,-.079);
  }
  frame=net;
  // All of the separate, removable bag has its pivot on the axis between the two hooks.
  const rows=11, count=24;
  function bag(a,t,d=0){
    const f=Math.pow(Math.max(0,1-(1-t)**3.1),.53);
    const w=.065+.428*f-.029*t**3+.028*t**11;
    const r=.039+.242*f-.062*t*t;
    const sin=Math.sin(a), cos=Math.cos(a);
    const wobble=.005*Math.sin(3*a+t*6)+.003*Math.sin(5*a-t*8);
    const y=.106+.755*t-.166*Math.max(cos,0)**1.15*t**2.45
      -.014* Math.sin(2*a+.38)*Math.sin(pi*t)+.011*Math.cos(4*a+.35)*t**2;
    return new V((w+d+wobble)*sin+.009*Math.sin(5*t),
      y, .023+.031*Math.sin(pi*t)-.05*t**4+(r+d+wobble)*cos);
  }
  // An irregular, compressed core beneath the individual folded blades keeps the
  // diamond openings full even from grazing viewpoints and underneath the bag.
  const p=[],uv=[],c=[],idx=[],m=36,h=12;
  for(let j=0;j<=h+3;j++){
    for(let i=0;i<=m;i++){
      const a=tau*i/m,v=j/h;
      const q=bag(a,Math.min(v,1),-.032);
      if(j===0)q.y-=.01;
      if(j>h){
        const f=(j-h)/3;
        q.x*=1-f*.973;q.z*=1-f*.97;
        q.y=mix(q.y,.942+.026*Math.sin(2*a),Math.pow(f,.58));
      }
      const brightness=.68+.27*Math.min(v,1)+random()*.22;
      const color=new THREE.Color(0xa26d27).multiplyScalar(brightness);
      p.push(...q.toArray());uv.push(i/m,j/(h+3));c.push(...color.toArray());
      if(j&&i){
        const k=j*(m+1)+i;
        idx.push(k-m-2,k-m-1,k-1,k-1,k-m-1,k);
      }
    }
  }
  for(const row of [0,h+3]){
    const k=p.length/3;
    p.push(0,row===0?.095:.95,row===0?.023:0);uv.push(.5,.5);c.push(.34,.139,.024);
    for(let i=0;i<m;i++){
      const t=row*(m+1)+i;
      idx.push(k,row===0?t+1:t,row===0?t:t+1);
    }
  }
  colored(p,uv,c,idx,heart);

  // Creased blades carry a sunlit ridge, a darker folded edge and bleached tips.
  const bp=[],bu=[],bc=[],bi=[];
  const palette=[0xbd7e29,0xc78629,0xdb9f38,0xe4b248,0xd9a03d,0xa79637,0xedbf59,0xf2cc77,0xac7324];
  function blade(points,width,axis,pigment,shade=1){
    const base=bp.length/3, color=new THREE.Color(pigment);
    const last=points.length-1;
    for(let i=0;i<=last;i++){
      const t=i/last;
      const direction=points[Math.min(last,i+1)].clone().sub(points[Math.max(i-1,0)]).normalize();
      const normal=new V().crossVectors(axis,direction).normalize();
      const side=new V().crossVectors(direction,normal).normalize();
      const w=width*(.95-.35*t+.17*Math.sin(t*pi))*(i===last?.17:1);
      for(let j=0;j<3;j++){
        const vertex=points[i].clone().addScaledVector(side,w*(j-1)*.5).addScaledVector(normal,j===1?w*.153:0);
        const f=(.69+.41*t)*(j===0?.8:j===1?1.14:.94)*shade;
        bp.push(...vertex.toArray());bu.push(.5*j,t);bc.push(color.r*f,color.g*f,color.b*f);
        if(i>0&&j>0){
          const k=base+3*i+j;
          bi.push(k-4,k-3,k-1,k-1,k-3,k);
        }
      }
    }
  }
  for(let i=0;i<542;i++){
    const a=random()*tau, start=random()*.873;
    const rise=.116+.321*random(), yaw=(random()-.5)*1.267;
    const width=.012+.032*random(), bump=random()*.014;
    const points=[];
    for(let j=0;j<=3;j++){
      const t=j/3;
      const q=bag(a+t*yaw+.044*Math.sin(t*pi),Math.min(.999,start+t*rise),-.03+bump+.011*Math.sin(t*pi));
      if(start+t*rise>.999)q.y+=(start+t*rise-.999)*.41;
      points.push(q);
    }
    blade(points,width,new V(Math.cos(a),.09,-Math.sin(a)),palette[Math.floor(random()*palette.length)],.86+.14*start);
  }

  // The feed protrudes in loose tufts, bending over the lip instead of forming a flat cap.
  for(let i=0;i<251;i++){
    const a=tau*random(), radius=Math.sqrt(random());
    const x=.424*radius*Math.sin(a),z=.195*radius*Math.cos(a)-.018;
    const y=.769-.083*Math.max(0,Math.cos(a))*radius;
    const l=.171+.142*random()+.061*(1-radius);
    const dx=(random()-.51)*.216+.122*x+.043*Math.sin(26*x),dz=(random()-.42)*.089+z*.29;
    const curl=.018+random()*.107*radius;
    const points=[new V(x,y,z),
      new V(x+.14*dx,y+l*.377,z+dz*.23),new V(x+.5*dx,y+l*.792,z+dz*.54),
      new V(x+dx,y+l-curl,z+dz)];
    const twist=random()*tau;
    blade(points,.009+random()*.025,new V(Math.cos(twist),0,Math.sin(twist)),
      palette[1+Math.floor(random()*7)],1.11);
  }
  // A few long strands pulled out through the mesh by feeding animals.
  for(let i=0;i<61;i++){
    const a=(random()-.5)*pi*1.42,t=.191+.759*random(),s=(random()-.5)*.343;
    const q=bag(a+s,t,.029),u=bag(a+s*1.59,t,.042);
    q.y+=.024;u.y-=.032+random()*.058;
    blade([bag(a,t-.049,-.027),bag(a+s*.57,t,.002),q,u],.008+random()*.009,
      new V(Math.cos(a),.23,-Math.sin(a)),palette[1+Math.floor(random()*6)],1.05);
  }
  colored(bp,bu,bc,bi,hay);

  // Two sets of continuous crossing cords. Both visit each knot, with opposite
  // radial offsets on either side to avoid cutting through the load.
  for(let i=0;i<count;i+=2){
    for(const dir of [-1,1]){
      const path=[];
      for(let j=0;j<=rows*2;j++){
        const a=tau*(i+dir*j*.5)/count;
        path.push(bag(a,j/(rows*2),.002+dir*.0019));
      }
      tube(dir===1?rope:cord,path,.0085,rows*2,6);
    }
  }
  for(let j=1;j<=rows;j++){
    for(let i=j%2;i<count;i+=2){
      const a=tau*i/count;
      const q=bag(a,j/rows,.003);
      const o=place(new THREE.SphereGeometry(.0158,6,3),knot,...q.toArray());
      o.scale.y=1.198;o.rotation.z=.23*Math.cos(2*a+3*j);
    }
  }
  // Heavy bound selvage and the gathering knot at the bottom of the net.
  for(const k of [-1,1]){
    const top=[];
    for(let i=0;i<96;i++){
      const a=tau*i/96, q=bag(a,1,k*.007*Math.cos(a*24));
      q.y+=k*.008*Math.sin(a*24);top.push(q);
    }
    tube(k===1?binding:rope,top,.012,96,7,true);
  }
  const bottom=Array.from({length:24},(_,i)=>bag(tau*i/24,0));
  tube(rope,bottom,.014,24,7,true);
  for(let i=0;i<12;i++){
    const q=bottom[i*2];
    collar(cord,q.toArray(),[q.x*.29,.064,.023+(q.z-.023)*.29],.007);
  }
  for(let i=0;i<3;i++){
    const y=.057+i*.012;
    const o=place(new THREE.TorusGeometry(.027,.008,6,14),i===1?twine:knot,0,y,.023);
    o.rotation.x=pi/2;
  }
  for(const s of [-1,1]){
    tube(rope,[[s*.009,.067,.023],[s*.013,.043,.023],[s*.02,.019,.028],[s*.026,.009,.034]],.009,5,6);
    place(new THREE.SphereGeometry(.009,7,4),cord,.026*s,.009,.034);
    const knotPoint=bag(s*pi*.5,1);
    const x=.532*s;
    tube(cord,[knotPoint,[x-.018*s,.941,-.068],[x,.958,-.114],[x+.018*s,.911,-.129],
      [x+.005*s,.875,-.078],knotPoint],.012,17,8);
    for(let i=0;i<3;i++){
      const o=place(new THREE.TorusGeometry(.027,.008,6,12),i===1?twine:binding,
        knotPoint.x+.013*s+.004*i*s,.864+.009*i,-.031-.006*i);
      o.rotation.x=1.07;
    }
  }
  function batch(group,pivot){
    group.updateMatrixWorld(true);
    const batches=new Map();
    for(const mesh of group.children){
      const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry;
      g.applyMatrix4(mesh.matrixWorld);g.translate(-pivot.x,-pivot.y,-pivot.z);
      if(!batches.has(mesh.material))batches.set(mesh.material,[]);
      batches.get(mesh.material).push(g);
    }
    group.clear();group.position.copy(pivot);
    for(const [m,parts] of batches){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name;group.add(mesh);
    }
    root.add(group);
  }
  batch(fixed,new V());batch(net,new V(0,.946,-.105));
  return root;
}
