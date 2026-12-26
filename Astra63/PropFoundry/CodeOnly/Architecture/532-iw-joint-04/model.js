import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Factory T joint. Set origin on the grid at finished grade. Street faces +Z.
// 4 m tall, .35 m brick walls. Three flush sockets at X = ±2 and Z = -2.
// The .50 m bonded pier thickens the intersection; the granite cap stops at Y = 4.
export const view=[1.1,1.59,-1.18];

export function createProp(){
  const root=new THREE.Group();
  root.name='Bonded T junction | red brick factory';
  const batches=new Map(), pi=Math.PI;
  const noise=(n)=>{const a=Math.sin(2.1689*n+1.126)*17653.35;return a-Math.floor(a)};
  const rgb=hex=>new THREE.Color(hex);
  function material(name,metalness,roughness) {
    const m=new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true});
    batches.set(m,{p:[],n:[],uv:[],c:[]});return m;
  }
  const brick=material('Orange red wire-cut brick',.015,.85);
  const stone=material('Dressed warm granite',.065,.79);
  const mortar=material('Sand and lime pointing',0,.93);
  const iron=material('Blackened wrought iron ties',.52,.49);
  const studs=material('Waxed bronze and worn steel pins',.58,.36);
  const baseBrick=rgb(0xa7543c), granite=rgb(0x998f80), pointing=rgb(0xc7b79f);
  const anchor=rgb(0x30484b), bevel=rgb(0x496268), bolts=rgb(0xac7944);
  // Metric, planar mapping per face. The grain and weathering sit across blocks,
  // while the kiln colour is individual to each fired brick.
  function vertex(batch,x,y,z,nx,ny,nz,color,face){
    batch.p.push(x,y,z); batch.n.push(nx,ny,nz);
    const dx=face?face.x:nx, dy=face?face.y:ny, dz=face?face.z:nz;
    const vertical=Math.abs(dy)>Math.max(Math.abs(dx),Math.abs(dz));
    if(vertical) batch.uv.push(x,-z);
    else if(Math.abs(dx)>Math.abs(dz))batch.uv.push(-z*Math.sign(dx),y);
    else batch.uv.push(x*Math.sign(dz),y);
    const grain=.956+.055*Math.sin(x*23.91+z*18.44+y*11)+.031*Math.cos(y*39.18-z*31+x*9.33);
    const rain=.978+.055*Math.sin(6*x+5*z+y)-.23*Math.exp(-y*2.5);
    const l=(grain+.095*ny)*rain;
    batch.c.push(color.r*l,color.g*l,color.b*l);
  }
  function add(g,m,c,x,y,z,rotation=[0,0,0]){
    g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)));
    g.translate(x,y,z);
    const b=batches.get(m),p=g.attributes.position,n=g.attributes.normal;
    const a=new THREE.Vector3(),u=a.clone(),v=a.clone(),at=j=>g.index?g.index.getX(j):j;
    for(let j=0;j<(g.index?g.index.count:p.count);j+=3){
      a.fromBufferAttribute(p,at(j));u.fromBufferAttribute(p,at(j+1)).sub(a);
      v.fromBufferAttribute(p,at(j+2)).sub(a);u.cross(v);
      for(let t=0;t<3;t++){
        const i=at(j+t);
        vertex(b,p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),c,u);
      }
    }
    g.dispose();
  }
  function block(m,c,x,y,z,w,h,d,b=0,rotation) {
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    add(g,m,c,x,y,z,rotation);
  }
  function bolt(m,c,x,y,z,r,h,rot=[0,0,0],sides=8){
    add(new THREE.CylinderGeometry(r,r*1.03,h,sides),m,c,x,y,z,rot);
  }
  // Closed masonry units, with four chamfered arrises on each exposed face.
  // The middle depth is a stretcher or a through header depending on the course.
  function unit(x,y,z,w,h,d,alongZ,c){
    const b=batches.get(brick), points=[], cham=.0054;
    for(const [offset,cut] of [[-d/2,cham],[-d/2+cham,0],[d/2-cham,0],[d/2,cham]]){
      for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const sx=(w/2-cut)*u;
        points.push(new THREE.Vector3(x+(alongZ?offset:sx),y+(h/2-cut)*v,z+(alongZ?-sx:offset)));
      }
    }
    function face(a,b1,c1,d1){
      const u=points[a], v=points[b1], t=points[c1];
      const n=v.clone().sub(u).cross(t.clone().sub(u)).normalize();
      for(const i of [a,b1,c1,a,c1,d1]){
        const p=points[i];vertex(b,p.x,p.y,p.z,n.x,n.y,n.z,c);
      }
    }
    face(0,3,2,1);face(12,13,14,15);
    for(let j=0;j<12;j+=4)for(let k=0;k<4;k++){
      const a=j+k, b1=j+(k+1)%4;
      face(a,b1,b1+4,a+4);
    }
  }
  let counter=124;
  function clay(shadow=1){
    const j=counter++,c=baseBrick.clone();
    const change=(.811+.392*noise(j))*shadow;
    c.g*=.84+.34*noise(j+25);c.b*=.855+.3*noise(j+361);
    return c.multiplyScalar(change);
  }
  function rock(l=1){
    return granite.clone().multiplyScalar(l*(.937+.126*noise(++counter)));
  }
  // Three equal arms. Each course enters the pier on a half-brick module.
  for(const [ax,az] of [[1,0],[-1,0],[0,-1]]){
    const inZ=az!==0;
    function course(m,c,a,b,y,h,depth,edge=0) {
      const u=(a+b)*.5;
      block(m,c,u*ax,y,u*az,inZ?depth:b-a,h,inZ?b-a:depth,edge);
    }
    course(mortar,pointing,.234,1.998,2.09,3.32,.327);
    course(mortar,pointing,.315,1.998,.237,.458,.38);
    course(mortar,pointing,.312,1.999,3.874,.218,.404);
    course(stone,rock(.87),.349,2,.063,.126,.471,.012);
    for(let i=0;i<3;i++){
      const a=.33+i*.557;
      course(stone,rock(1.16),a+.004,i===2?2:a+.553,.262,.263,.414,.012);
    }
    course(stone,rock(1.36),.336,2,.447,.106,.451,.013);
    for(let j=0;j<24;j++){
      const header=j%6===5;
      const stride=header?.125:.25;
      const stagger=(j%2&&!header)?.125:0;
      for(let u=.25-stagger;u<2;u+=stride){
        const a=Math.max(.25,u), b=Math.min(u+stride,2), at=(a+b)/2;
        const w=b-a-(b===2?.005:.01);
        const m=at+(b===2?.0025:0);
        const color=clay(header?.819:1);
        unit(ax*m,.5625+j*.125,az*m,w,.116,.35,inZ,color);
      }
    }
    // Corbelled dentils, a shadow course, and a dressed double drip mould.
    course(brick,clay(.8),.265,2,3.563,.122,.366,.004);
    for(let j=0;j<7;j++){
      const p=.375+j*.25;
      unit(ax*p,3.563,az*p,.132,.119,.412,inZ,clay(1.19));
      unit(ax*p,3.6875,az*p,j===6?.25:.242,.116,.395,inZ,clay(.943));
    }
    course(stone,rock(.868),.337,2,3.783,.069,.432,.008);
    for(let j=0;j<3;j++){
      const u=.339+.554*j;
      course(stone,rock(1.312),u,j===2?2:u+.55,3.908,.184,.482,.013);
    }
  }
  // Alternating through bricks at the three-way bond. Projecting corner stones
  // below the first course keep the exposed arrises away from cart wheels.
  block(mortar,pointing,0,2.086,0,.471,3.33,.471);
  block(stone,rock(.841),0,.064,0,.712,.128,.712,.014);
  block(stone,rock(1.162),0,.261,0,.663,.266,.663,.019);
  block(stone,rock(1.382),0,.448,0,.687,.104,.687,.012);
  for(let j=0;j<24;j++){
    const alongZ=!!(j%2);
    for(const t of [-.125,.125]){
      unit(alongZ?0:t,.5625+j*.125,alongZ?t:0,.241,.116,.502,alongZ,clay(j%6===5?.834:1.05));
    }
  }
  block(brick,clay(.895),0,3.5625,0,.544,.121,.544,.008);
  block(brick,clay(1.061),0,3.6875,0,.611,.121,.611,.008);
  block(stone,rock(.944),0,3.783,0,.68,.069,.68,.009);
  block(stone,rock(1.283),0,3.888,0,.689,.144,.689,.014);
  // A recessed iron saddle anchors all three wall heads without crossing the datum.
  block(iron,anchor,0,3.966,0,.577,.025,.577,.008);
  for(const [ax,az] of [[1,0],[-1,0],[0,-1]]){
    block(iron,bevel,ax*.177,3.979,az*.177,ax?.248:.105,.016,az?.248:.105,.005);
    bolt(studs,bolts,ax*.213,3.991,az*.213,.032,.017);
  }
  bolt(iron,bevel,0,3.981,0,.078,.014,[0,0,0],12);
  bolt(studs,bolts,0,3.991,0,.042,.018,[0,0,0],6);

  // Visible tie-rod rosettes. Broad central bosses and four arms bear on several courses.
  function tie(x,y,z,normal){
    const nc=Math.cos(normal),ns=Math.sin(normal);
    function point(u,v,d){ return [x+u*nc+d*ns,y+v,z-u*ns+d*nc]; }
    const euler=[pi/2,normal,0,'YXZ'];
    for(const a of [-.73,.73]){
      block(iron,anchor,...point(0,0,.015),.485,.06,.036,.009,[0,normal,a,'YXZ']);
      for(const t of [-1,1]){
        const u=.218*Math.cos(a)*t,v=.218*Math.sin(a)*t;
        bolt(iron,anchor,...point(u,v,.021),.049,.039,euler,12);
        bolt(studs,bolts,...point(u,v,.044),.021,.019,euler,6);
      }
    }
    bolt(iron,bevel,...point(0,0,.032),.099,.048,euler,12);
    bolt(iron,anchor,...point(0,0,.065),.077,.034,euler,12);
    bolt(studs,bolts,...point(0,0,.088),.054,.04,euler,6);
    bolt(iron,bevel,...point(0,0,.115),.028,.022,euler,10);
  }
  tie(0,2.95,.251,0);
  for(const s of [-1,1]) {
    tie(1.041*s,2.95,-.175,pi);
    tie(.175*s,2.95,-1.051,s*pi/2);
  }
  for(const [material,b] of batches){
    const g=new THREE.BufferGeometry();
    for(const [name,data,size] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2],['color',b.c,3]]){
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    }
    const m=new THREE.Mesh(g,material);m.name=material.name;root.add(m);
  }
  return root;
}
