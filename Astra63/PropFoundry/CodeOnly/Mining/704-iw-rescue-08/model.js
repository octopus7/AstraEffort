import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const V=THREE.Vector3;
const headY=2.193,drumX=.529,drumY=1.049,lead=.16,core=.119,hookY=1.354;
export const view=[.717,.366,1];

// The timber poles stand on a 1.22 m radius. The winch handle, cable,
// pulley and swivel hook each have an independent working pivot.
export function setState(root,active){
  const travel=active?.557:0;
  root.getObjectByName('Rescue swivel').position.y=hookY-travel;
  root.getObjectByName('Suspended line').scale.y=1+travel/(headY-hookY);
  root.getObjectByName('Head sheave').rotation.z=travel/lead;
  root.getObjectByName('Hand winch').rotation.z=-travel/core;
}

export function createProp(){
  const mat=(name,color,metalness=.05,roughness=.68)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const wood=mat('Honey oak pole stock','#b9783e');
  const wood2=mat('Sun bleached oak grain','#d39a56');
  const darkOak=mat('Oak latewood streaks','#945226');
  const red=mat('Vermilion rescue enamel','#ae412c',.23,.44);
  const redShade=mat('Red oxide primer','#823526',.19,.58);
  const ivory=mat('Cream identification bands','#efdbab',.05,.55);
  const teal=mat('Deep green iron castings','#255052',.39,.44);
  const mint=mat('Exposed arrises of paint','#498079',.32,.49);
  const shadow=mat('Cast iron rebates','#183336',.45,.5);
  const iron=mat('Black forged chain','#394344',.59,.46);
  const steel=mat('Polished steel at bearings','#99a7a4',.68,.36);
  const brass=mat('Brass fasteners','#daa255',.64,.37);
  const bronze=mat('Brown bearing bronze','#ac6933',.59,.39);
  const rope=mat('Tarred manila cord','#b88d56');
  const flax=mat('Flax highlights','#e3c082');
  const pi=Math.PI,sides=[-1,1];
  const model=buildPart('Colliery rescue tripod');
  let target=model;
  let frame=new THREE.Matrix4();
  function add(m,g,x=0,y=0,z=0,q){
    if(q)g.applyQuaternion(q);
    g.translate(x,y,z);
    g.applyMatrix4(frame);
    target.add(m,g);
  }
  function rod(m,p,q,r,n=10,r2=r){
    const a=new V(...p).applyMatrix4(frame),b=new V(...q).applyMatrix4(frame);
    target.cap(m,a.toArray(),b.toArray(),r,n,r2);
  }
  function box(m,x,y,z,w,h,d,b=0,r=0){
    const shape=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    if(r)shape.rotateZ(r);
    add(m,shape,x,y,z);
  }
  const zpin=(m,x,y,z,t,r,n=10)=>rod(m,[x,y,z-t/2],[x,y,z+t/2],r,n);
  const ring=(m,x,y,z,r,t,n=20)=>add(m,new THREE.TorusGeometry(r,t,6,n),x,y,z);
  function bind(part,x,y,z){
    const group=part.finish();
    group.position.set(x,y,z);
    model.root.add(group);
    target=model;
  }
  function line(m,points,r,segments,n=6){
    const c=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    add(m,new THREE.TubeGeometry(c,segments,r,n));
  }
  function nut(x,y,z,s,r){
    zpin(iron,x,y,z+s*.005,.01,r*1.36);
    zpin(brass,x,y,z+s*.019,.02,r,6);
    zpin(steel,x,y,z+s*.032,.008,r*.56,8);
  }
  // Sparse tapering streaks on the four sawn faces of each pole.
  function grain(pole){
    for(let side=0;side<4;side++){
      for(let i=0;i<7;i++){
        const x=.036*Math.sin((i+1)*17+side*485+pole*3);
        const y=.41+((i*73+side*41+pole*17)%112)/100;
        const d=.188+.127*Math.cos(i*13+side);
        const g=new THREE.BufferGeometry();
        const z=.0642;
        const pts=[x,y,z,x+.004,y+d*.56,z,x+.001,y+d*2.09,z,x-.0015,y+d*.73,z];
        g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute([.5,0,1,.28,.5,1,0,.36],2));
        g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
        g.rotateY(side*pi*.5);
        add((i+side)%2?wood2:darkOak,g);
      }
    }
  }
  const rad=1.22, top=.183, crown=2.552, foot=.093;
  const length=Math.hypot(rad-top,crown-foot);
  const feet=[];
  for(let j=0;j<3;j++){
    const yaw=2*pi*j/3;
    frame.makeRotationY(yaw);
    // Wide swivelling iron shoes, with the sole serrations clear of the toe bolts.
    box(iron,rad, .021,0,.302,.042,.236,.012);
    box(teal,rad,.047,0,.258,.034,.203,.009);
    for(const s of sides){
      box(teal,rad,.084,s*.082,.146,.105,.023,.009);
      nut(rad,foot,s*.095,s,.029);
      for(const k of sides)rod(brass,[rad+.097*s,.057,k*.069],[rad+.097*s,.078,k*.069],.016,6);
    }
    zpin(shadow,rad,foot,0,.188,.055,12);
    const tilt=Math.atan2(rad-top,crown-foot);
    frame.multiply(new THREE.Matrix4().makeTranslation(rad,foot,0));
    frame.multiply(new THREE.Matrix4().makeRotationZ(tilt));
    box(wood,0,length*.5,0,.128,length-.093,.128,.011);
    grain(j);
    const jacket=(m,h,y,w,b=.006)=>box(m,0,y,0,w,h,w,b);
    jacket(teal,.271,.172,.148);
    jacket(mint,.038,.303,.158);
    jacket(shadow,.026,.327,.147);
    jacket(red,.145,.417,.138);
    jacket(ivory,.037,.51,.137);
    jacket(red,.047,.552,.136);
    jacket(red,.087,length-.597,.136);
    jacket(ivory,.036,length-.533,.137);
    jacket(red,.107,length-.462,.136);
    jacket(teal,.345,length-.185,.147,.009);
    jacket(bronze,.028,length-.364,.153,.004);
    jacket(mint,.032,length-.294,.152,.005);
    for(const s of sides){
      nut(0,.236,s*.074,s,.015);
      nut(0,length-.195,s*.074,s,.016);
    }
    const eye=new V(-.104,.226,0).applyMatrix4(frame);
    feet.push(eye);
    ring(bronze,-.104,.226,0,.041,.012,12);
    zpin(iron,0,length,0,.239,.068,12);
    for(const f of sides){
      box(redShade,-.039,length+.003,f*.092,.207,.139,.034,.011);
      nut(0,length,f*.111,f,.03);
    }
  }
  frame.identity();
  // Alternating flattened forged links follow the sag of each spread limiter.
  function chain(a,b){
    const count=21,doLink=t=>a.clone().lerp(b,t).add(new V(0,-.566*t*(1-t),0));
    for(let i=0;i<count;i++){
      const start=doLink(i/count),end=doLink((i+1)/count);
      const axis=end.clone().sub(start),half=axis.length()/2+.009;
      const u=axis.normalize(),v=new V(0,1,0).cross(u).normalize();
      v.applyAxisAngle(u,i%2?.31:pi/2+.31);
      const mid=start.clone().lerp(end,.5),positions=[],uv=[],indices=[];
      const axisOut=u.clone().cross(v);
      for(let k=0;k<=10;k++){
        const t=k*pi/5;
        const center=mid.clone().addScaledVector(u,half*Math.cos(t)).addScaledVector(v,.021*Math.sin(t));
        const normal=u.clone().multiplyScalar(.021*Math.cos(t)).addScaledVector(v,half*Math.sin(t)).normalize();
        for(let j=0;j<=4;j++){
          const alpha=j*pi*.5;
          const p=center.clone().addScaledVector(normal,.006*Math.cos(alpha)).addScaledVector(axisOut,.006*Math.sin(alpha));
          positions.push(p.x,p.y,p.z);uv.push(k/10,j/4);
          const q=k*5+j;
          if(k<10&&j<4)indices.push(q,q+5,q+6,q,q+6,q+1);
        }
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(indices);g.computeVertexNormals();
      add(iron,g);
    }
  }
  for(let i=0;i<3;i++)chain(feet[i],feet[(i+1)%3]);
  // Crown with removable hoisting eye and twin cheeks around the top sheave.
  rod(shadow,[0,2.47,0],[0,2.57,0],.174,12);
  rod(red,[0,2.567,0],[0,2.649,0],.237,12,.209);
  rod(brass,[0,2.649,0],[0,2.671,0],.21,12,.202);
  rod(teal,[0,2.671,0],[0,2.733,0],.189,12,.095);
  rod(iron,[0,2.733,0],[0,2.778,0],.08,12);
  ring(steel,0,2.838,0,.088,.022);
  for(const s of sides){
    box(teal,0,2.341,.077*s,.086,.352,.034,.011);
    box(mint,0,2.385,.096*s,.043,.188,.012,.004);
    zpin(teal,0,headY,.077*s,.037,.075,20);
    nut(0,headY,.099*s,s,.039);
    nut(0,2.45,.097*s,s,.017);
  }
  zpin(iron,0,headY,0,.19,.031);
  target=buildPart('Head sheave');
  zpin(steel,0,0,0,.075,.135,28);
  for(const s of sides){
    zpin(red,0,0,s*.035,.022,.168,32);
    ring(bronze,0,0,s*.045,.152,.011,24);
    for(let k=0;k<6;k++){
      const a=k*pi/3;
      zpin(redShade,Math.cos(a)*.107,Math.sin(a)*.107,s*.046,.013,.026,10);
      zpin(brass,Math.cos(a)*.107,Math.sin(a)*.107,s*.054,.011,.012,8);
    }
  }
  bind(target,0,headY,0);

  // The ratchet winch is attached to the first upright with two U straps.
  const poleX=y=>rad-(y-foot)*(rad-top)/(crown-foot);
  for(const s of sides){
    const y=drumY+s*.137,x=poleX(y);
    box(teal,x,y,0,.182,.082,.202,.007,Math.atan2(rad-top,crown-foot));
    box(mint,x,y,0,.194,.025,.209,.005,Math.atan2(rad-top,crown-foot));
    for(const f of sides){
      const run=x-drumX;
      box(teal,(x+drumX)/2,(y+drumY)/2,.122*f,Math.hypot(run,.137)+.072,.07,.036,.007,Math.atan2(s*.137,run));
      nut(x,y,.141*f,f,.018);
    }
  }
  for(const s of sides){
    zpin(teal,drumX,drumY,s*.124,.038,.083,16);
    zpin(brass,drumX,drumY,s*.147,.017,.059,16);
  }
  box(iron,.716,1.153,.172,.042,.184,.027,.006,-.84);
  zpin(teal,.766,1.198,.145,.064,.034,10);
  zpin(brass,.766,1.198,.191,.032,.025,8);
  target=buildPart('Hand winch');
  zpin(steel,0,0,0,.445,.031,12);
  zpin(iron,0,0,0,.193,.091,24);
  for(const s of sides){
    zpin(red,0,0,.096*s,.022,.146,24);
    ring(bronze,0,0,.11*s,.137,.011,24);
  }
  for(let k=-3;k<=3;k++)ring(k%2?rope:flax,0,0,k*.024,.115,.014,24);
  zpin(brass,0,0,-.178,.035,.042,8);
  zpin(iron,0,0,.171,.029,.118,20);
  for(let i=0;i<14;i++){
    const a=i*pi/7;
    box(iron,.122*Math.cos(a),.122*Math.sin(a),.171,.03,.04,.026,0,a+.27);
  }
  zpin(red,0,0,.191,.029,.102,20);
  ring(brass,0,0,.206,.083,.009,16);
  for(let i=0;i<5;i++)zpin(redShade,.063*Math.cos(2*pi*i/5),.063*Math.sin(2*pi*i/5),.207,.012,.012,8);
  const crank=-1.27,xx=.206*Math.cos(crank),yy=.206*Math.sin(crank);
  box(teal,xx/2,yy/2,.229,.239,.047,.037,.009,crank);
  zpin(mint,0,0,.229,.04,.051);
  nut(0,0,.249,1,.025);
  zpin(brass,xx,yy,.232,.049,.035);
  zpin(steel,xx,yy,.321,.184,.017);
  zpin(wood,xx,yy,.344,.139,.034,12);
  for(const z of [.279,.41])zpin(brass,xx,yy,z,.022,.037);
  bind(target,drumX,drumY,0);

  // Common internal tangent of the two drums. The keeper and the lower
  // block move while this taut return run stays at its true contact points.
  const dx=drumX,dy=drumY-headY;
  const theta=Math.atan2(dy,dx)+Math.acos((lead+core)/Math.hypot(dx,dy));
  const nx=Math.cos(theta),ny=Math.sin(theta);
  const start=[lead*nx,headY+lead*ny,0],end=[drumX-core*nx,drumY-core*ny,0];
  function hawser(a,b){
    rod(rope,a,b,.013,9);
    const first=new V(...a),last=new V(...b),u=last.clone().sub(first).normalize(),v=new V(-u.y,u.x,0);
    const turns=Math.round(first.distanceTo(last)*14),pts=[];
    for(let k=0;k<=turns*6;k++){
      const t=k/6*2*pi;
      const p=first.clone().lerp(last,k/(turns*6)).addScaledVector(v,.012*Math.cos(t));
      p.z+=.012*Math.sin(t);pts.push(p.toArray());
    }
    line(flax,pts,.0036,turns*6,4);
  }
  hawser(start,end);
  const wrap=[];
  for(let k=0;k<=18;k++){
    const a=theta+(pi-theta)*k/18;
    wrap.push([lead*Math.cos(a),headY+lead*Math.sin(a),0]);
  }
  line(rope,wrap,.014,20,8);
  target=buildPart('Suspended line');
  hawser([0,0,0],[0,hookY-headY,0]);
  bind(target,-lead,headY,0);
  target=buildPart('Rescue swivel');
  // A tapered splice socket with whipping, forged cheeks and a pivoting
  // safety tongue on the drop hook.
  rod(bronze,[0,-.117,0],[0,.009,0],.049,12,.026);
  for(let k=0;k<4;k++)rod(flax,[0,-k*.012,0],[0,-k*.012-.009,0],.029+.002*k);
  rod(red,[0,-.163,0],[0,-.072,0],.09,16,.049);
  rod(iron,[0,-.179,0],[0,-.154,0],.093,16);
  rod(red,[0,-.254,0],[0,-.177,0],.057,16,.089);
  rod(brass,[0,-.272,0],[0,-.249,0],.063,16);
  zpin(iron,0,-.209,0,.149,.028);
  for(const s of sides)nut(0,-.209,.071*s,s,.019);
  const path=[
    [0,-.256,0],[0,-.316,0],[-.057,-.367,0],[-.084,-.438,0],
    [-.066,-.495,0],[-.003,-.523,0],[.064,-.495,0],[.091,-.438,0],[.093,-.395,0]
  ];
  const curve=new THREE.CatmullRomCurve3(path.map(p=>new V(...p)));
  const hook=new THREE.TubeGeometry(curve,32,.029,10);
  const pos=hook.attributes.position;
  for(let i=0;i<pos.count;i++){
    const t=Math.floor(i/11)/32,c=curve.getPointAt(t),p=new V().fromBufferAttribute(pos,i);
    const scale=t<.65?1+.21*Math.sin(t*pi):1-.89*Math.pow((t-.65)/.35,1.5);
    p.sub(c).multiplyScalar(scale).add(c);
    pos.setXYZ(i,p.x,p.y,p.z);
  }
  hook.computeVertexNormals();
  add(steel,hook);
  zpin(iron,.006,-.321,0,.077,.026);
  zpin(brass,.006,-.321,0,.083,.016,8);
  rod(brass,[.008,-.321,0],[.094,-.409,0],.011,8);
  bind(target,-lead,hookY,0);
  const result=model.finish();
  setState(result,false);
  return result;
}

// Bake transforms within each rigid part. Keep each primitive's own UVs and
// weld draw calls by finish without assigning an array of materials.
function buildPart(name){
  const root=new THREE.Group(), parts=new Map();
  root.name=name;
  function add(material,geometry,x=0,y=0,z=0,quaternion){
    if(!geometry.attributes.normal)geometry.computeVertexNormals();
    if(quaternion)geometry.applyQuaternion(quaternion);
    geometry.translate(x,y,z);
    const g=geometry.index ? geometry.toNonIndexed() : geometry;
    if(!parts.has(material))parts.set(material,[]);
    parts.get(material).push(g);
  }
  function cap(m,p,q,r,n=12,rEnd=r){
    const a=new V(...p), b=new V(...q), d=b.clone().sub(a), c=a.lerp(b,.5);
    const rot=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize());
    add(m,new THREE.CylinderGeometry(rEnd,r,d.length(),n),c.x,c.y,c.z,rot);
  }
  function finish(){
    for(const [m,all] of parts){
      const geometry=new THREE.BufferGeometry();
      for(const channel of (m.vertexColors?['position','normal','uv','color']:['position','normal','uv'])){
        const size=channel==='uv'?2:3;
        const count=all.reduce((n,g)=>n+g.attributes.position.count,0);
        const array=new Float32Array(count*size);
        let offset=0;
        for(const g of all){
          const a=g.attributes[channel].array;
          array.set(a,offset);
          offset+=a.length;
        }
        geometry.setAttribute(channel,new THREE.BufferAttribute(array,size));
      }
      const mesh=new THREE.Mesh(geometry,m);
      mesh.name=m.name;
      root.add(mesh);
    }
    return root;
  }
  return {root,add,cap,finish};
}
