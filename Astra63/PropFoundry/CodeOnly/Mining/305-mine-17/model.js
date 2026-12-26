import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Pit winding drum, with an outboard spur drive at -X and band brake at +X.
export const view=[.94,.46,1];
export function createProp(){
  const root=new THREE.Group(), groups=new Map();
  root.name='Geared colliery winding drum';
  const P=(...p)=>new THREE.Vector3(...p), pi=Math.PI, tau=2*pi, both=[-1,1];
  const cy=1.242;
  function paint(name,color,metalness=.5,roughness=.45){
    const m=new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
    groups.set(m,[]);
    return m;
  }
  const red=paint('Vermilion drum casting',0xb7482e,.37);
  const lip=paint('Worn red lead paint',0xd7673c,.4);
  const green=paint('Petrol green pedestal enamel',0x23595c,.38);
  const light=paint('Sea green cast edges',0x367973,.36);
  const iron=paint('Blued iron',0x36434d,.61);
  const black=paint('Greased steel',0x252d34,.63,.39);
  const cable=paint('Galvanised winding rope',0x74838a,.72,.43);
  const steel=paint('Turned steel',0xa0a5a0,.75,.32);
  const gold=paint('Gunmetal bronze',0xb88441,.65,.38);
  const brass=paint('Polished brass',0xe3b360,.72,.3);
  const cream=paint('Cream lining paint',0xe9ce92,.29,.53);
  const beech=paint('Brake lining blocks',0x996641,.04,.75);
  const grip=paint('Varnished mahogany',0x833f2b,.055,.41);
  function add(m,g,x=0,y=0,z=0){
    if(g.index)g=g.toNonIndexed();
    g.translate(x,y,z);
    const a=g.getAttribute('position'),colors=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++){
      const u=a.getX(i),v=a.getY(i),w=a.getZ(i);
      const shade=(.74+.26*Math.min(v/.47,1))*(1+.041*Math.cos(14*u+6*v-3*w));
      const c=m===cable?shade*(.96+.082*Math.sin(u*43)+.044*Math.sin(u*16)):shade;
      colors.set([c,c,c],i*3);
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    groups.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,b=0){
    if(!b) return add(m,new THREE.BoxGeometry(w,h,d),x,y,z);
    const a=w/2-b,c=d/2-b;
    const rim=[[-a+b,-c],[a-b,-c],[a,-c+b],[a,c-b],[a-b,c],[-a+b,c],[-a,c-b],[-a,-c+b]];
    const shape=new THREE.Shape(rim.map(([i,j])=>new THREE.Vector2(i,j)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:h-2*b,bevelEnabled:true,
      bevelThickness:b,bevelSize:b,bevelSegments:1});
    add(m,g.rotateX(-pi/2),x,y-h/2+b,z);
  }
  function shaft(m,x,y,z,d,r,n=20){
    add(m,new THREE.CylinderGeometry(r,r,d,n).rotateZ(-pi/2),x,y,z);
  }
  function post(m,x,y,z,h,r,n=12){
    add(m,new THREE.CylinderGeometry(r,r,h,n),x,y,z);
  }
  function link(m,a,b,r,n=10){
    const axis=P(...b).sub(P(...a)),len=axis.length();
    const q=new THREE.Quaternion().setFromUnitVectors(P(0,1,0),axis.normalize());
    add(m,new THREE.CylinderGeometry(r,r,len,n).applyQuaternion(q),...P(...a).lerp(P(...b),.5).toArray());
  }
  // All end profiles in Z,Y, centred on their local shaft.
  function cast(m,pts,x,d,y=0,z=0,b=0){
    const shape=new THREE.Shape(pts.map(([a,h])=>new THREE.Vector2(a,h)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,
      bevelSize:b,bevelThickness:b,bevelSegments:1});
    add(m,g.translate(0,0,-d/2+b).rotateY(-pi/2),x,y,z);
  }
  function revolve(m,profile,x,y=cy,z=0,n=48){
    const g=new THREE.LatheGeometry(profile.map(([r,v])=>new THREE.Vector2(r,v)),n);
    add(m,g.rotateZ(-pi/2),x,y,z);
  }
  function ring(m,x,r0,r1,w,y=cy,z=0,n=44){
    const d=w/2;
    revolve(m,[[r0,-d],[r1,-d],[r1,d],[r0,d],[r0,-d]],x,y,z,n);
  }
  function polar(pts,angle){
    const c=Math.cos(angle),s=Math.sin(angle);
    return pts.map(([r,t])=>[r*c-t*s,r*s+t*c]);
  }
  function arc(m,x,d,r1,r2,a,b,n){
    const pts=[];
    for(let j=0;j<=n;j++) {
      const h=a+(b-a)*j/n;
      pts.push([r2*Math.cos(h),r2*Math.sin(h)]);
    }
    for(let j=n;j>=0;j--) {
      const h=a+(b-a)*j/n;
      pts.push([r1*Math.cos(h),r1*Math.sin(h)]);
    }
    cast(m,pts,x,d,cy);
  }
  function anchor(x,y,z){
    post(black,x,y+.006,z,.018,.054,10);
    post(steel,x,y+.031,z,.04,.04,6);
  }

  // Floor rails and cast A pedestals. The feet are individual bolting pads.
  for(const s of both){
    const x=1.545*s;
    box(iron,0,.108,s*.62,3.47,.135,.166,.012);
    box(steel,0,.159,s*.62,3.42,.022,.185);
    for(const t of both){
      box(iron,x,.047,.65*t,.531,.094,.585,.018);
      box(green,x,.182,.65*t,.449,.197,.481,.022);
      for(const i of both)anchor(x+.144*i,.28,.812*t);
      const leg=[[.194,1.159],[.04,1.038],[.457,.275],[.772,.275],[.681,.404],[.397,.999]];
      cast(green,leg.map(([z,y])=>[z*t,y]),x,.272,0,0,.024);
      const bead=[[.267,1.071],[.208,1.049],[.562,.291],[.656,.291]];
      cast(light,bead.map(([z,y])=>[z*t,y]),x+.143*s,.04,0,0,.004);
    }
    box(green,x,.265,0,.362,.119,1.56,.013);
    box(light,x,.33,0,.388,.058,1.604,.008);
    box(green,x,1.027,0,.354,.153,.83,.018);
    box(light,x,1.097,0,.382,.052,.933,.009);
    // Split pillow block, bronze liner, cap bolts and a screw-down oiler.
    shaft(green,x,cy,0,.371,.255,28);
    shaft(light,x+.171*s,cy,0,.068,.226,28);
    shaft(gold,x+.191*s,cy,0,.094,.189,24);
    box(green,x,cy-.035,0,.36,.116,.752,.011);
    box(light,x,cy+.043,0,.37,.073,.742,.01);
    for(const t of both) {
      const z=.306*t;
      post(iron,x,cy+.043,z,.237,.041,10);
      post(steel,x,cy+.104,z,.058,.061,6);
      post(brass,x,cy+.146,z,.024,.035,8);
    }
    post(gold,x,cy+.274,0,.083,.057);
    post(brass,x,cy+.318,0,.035,.091,16);
    post(gold,x,cy+.371,0,.085,.078,16);
    post(brass,x,cy+.427,0,.036,.094,16);
    post(iron,x,cy+.461,0,.041,.034,8);
    shaft(iron,s*1.803,cy,0,.112,.158);
    shaft(steel,s*1.871,cy,0,.047,.14,16);
    shaft(gold,s*1.905,cy,0,.044,.092,8);
    shaft(black,s*1.929,cy,0,.012,.038,6);
  }
  shaft(black,0,cy,0,3.704,.121,32);
  shaft(iron,0,cy,0,1.982,.665,56);
  // A single continuous winding, 32 turns at 56 mm pitch, both ends tucked behind.
  const wire=new THREE.Curve();
  wire.getPoint=t=>P(1.792*(t-.5),cy+.687*Math.sin(32*tau*t),-.687*Math.cos(32*tau*t));
  wire.getPointAt=wire.getPoint;
  add(cable,new THREE.TubeGeometry(wire,32*30,.0274,6,false));
  for(const s of both){
    const x=.991*s;
    box(gold,.905*s,cy,-.687,.071,.172,.082,.008);
    ring(gold,.951*s,.651,.702,.051);
    // Filleted cast flanges and broad, slightly curved spokes.
    revolve(red,[[.838,-.052],[.957,-.052],[.983,-.028],[.983,.028],[.957,.052],[.838,.052],[.838,-.052]],x);
    ring(lip,x,.818,.852,.129);
    ring(cream,x-.054*s,.901,.919,.008);
    for(let i=0;i<8;i++){
      const a=tau*i/8+.16;
      const pts=[[.168,-.085],[.279,-.083],[.528,-.106],[.75,-.082],[.846,-.123],[.846,.099],
        [.73,.033],[.557,.026],[.292,.09],[.174,.127]];
      cast(red,polar(pts,a),x,.104,cy,0,.008);
      cast(lip,polar([[.255,-.024],[.554,-.057],[.824,-.03],[.835,.014],[.546,-.01],[.255,.034]],a),x+.052*s,.025,cy);
      shaft(steel,x+.064*s,cy+.877*Math.sin(a),.877*Math.cos(a),.035,.028,6);
    }
    shaft(red,x,cy,0,.174,.276);
    shaft(lip,1.086*s,cy,0,.045,.247);
    shaft(iron,1.141*s,cy,0,.131,.198);
    shaft(gold,1.221*s,cy,0,.061,.17);
    shaft(steel,1.307*s,cy,0,.09,.141);
  }

  // Matched 48:14 spur pair. The pinion tooth faces the centre of a gap.
  const a0=-.36, pitch=.0215, sep=62*pitch;
  const py=cy+sep*Math.sin(a0),pz=sep*Math.cos(a0);
  function gear(count,y,z,offset,rim){
    const r=count*pitch,r0=r-.047,r1=r+.042;
    ring(iron,-1.139,rim,r0,.143,y,z,Math.max(count,24));
    for(let j=0;j<count;j++){
      const step=tau/count, angle=offset+j*step;
      cast(steel,polar([[r0-.006,-.034],[r0+.026,-.029],[r1,-.016],[r1,.016],
        [r0+.026,.029],[r0-.006,.034]],angle),-1.14,.144,y,z);
    }
  }
  gear(48,cy,0,a0+pi/48,.853);
  gear(14,py,pz,a0+pi,.137);
  ring(gold,-1.215,.867,.887,.024);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    shaft(gold,-1.226,cy+.93*Math.sin(a),.93*Math.cos(a),.043,.031,6);
  }
  // The driving shaft is ready to couple to the winding engine.
  shaft(black,-1.397,py,pz,1.143,.084);
  shaft(red,-1.138,py,pz,.159,.167);
  for(const x of [-1.54,-.929]){
    box(iron,x,.052,pz-.165,.341,.104,.918,.014);
    box(green,x,.149,pz,.317,.127,.515,.013);
    cast(green,[[-.218,.212],[-.093,py],[.093,py],[.218,.212]],x,.22,0,pz,.01);
    shaft(green,x,py,pz,.232,.154);
    shaft(gold,x,py,pz,.258,.117);
    box(light,x,py-.019,pz,.243,.064,.443,.008);
    for(const t of both)post(steel,x,py+.035,pz+.186*t,.073,.035,6);
  }
  shaft(iron,-1.77,py,pz,.154,.146);
  shaft(red,-1.866,py,pz,.068,.226);
  shaft(steel,-1.925,py,pz,.051,.135,16);
  for(let j=0;j<6;j++)shaft(gold,-1.913,py+.18*Math.sin(j*pi/3),pz+.18*Math.cos(j*pi/3),.041,.028,6);

  // The timber shoes face the turned brake rim. The band is open at the bottom.
  ring(iron,1.122,.888,.963,.171);
  const start=-.789,end=pi+1.045;
  for(let j=0;j<21;j++){
    const da=(end-start)/21;
    arc(beech,1.132,.164,.963,1.003,start+j*da+.012,start+(j+1)*da-.012,3);
  }
  arc(iron,1.131,.172,1.003,1.046,start,end,64);
  arc(gold,1.218,.013,1.003,1.036,start,end,64);
  for(const t of both){
    const angle=t>0?start:end;
    const z=1.022*Math.cos(angle),y=cy+1.022*Math.sin(angle);
    shaft(gold,1.137,y,z,.223,.074,12);
    shaft(steel,1.266,y,z,.049,.041,8);
    link(iron,[1.146,y,z],[1.177,.215,t*.842],.045);
    box(green,1.174,.197,t*.771,.198,.123,.464,.009);
  }
  // Pivot and long hand brake.
  box(iron,1.372,.071,1.032,.656,.142,.43,.013);
  box(green,1.404,.174,1.03,.402,.108,.33,.011);
  cast(green,[[.884,.216],[.932,.476],[1.032,.546],[1.181,.216]],1.405,.144,0,0,.013);
  shaft(gold,1.37,.431,1.019,.406,.092,16);
  shaft(steel,1.593,.431,1.019,.065,.067,8);
  link(iron,[1.191,.492,.713],[1.211,.431,1.019],.033);
  const v=P(0,.939,.344).normalize(), endPt=t=>P(1.53,.431,1.019).addScaledVector(v,t).toArray();
  link(red,endPt(0),endPt(1.011),.047,12);
  link(brass,endPt(.969),endPt(1.063),.061,12);
  link(grip,endPt(1.05),endPt(1.34),.064,12);
  link(brass,endPt(1.337),endPt(1.374),.07,12);
  for(const [m,parts] of groups){
    const mesh=new THREE.Mesh(mergeGeometries(parts),m);
    mesh.name=m.name;
    root.add(mesh);
  }
  const center=new THREE.Box3().setFromObject(root,true).getCenter(P());
  for(const mesh of root.children)mesh.geometry.translate(-center.x,0,-center.z);
  return root;
}
