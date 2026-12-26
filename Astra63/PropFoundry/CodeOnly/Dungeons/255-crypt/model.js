import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// 벽에 매인 족쇄. The flat back is the mounting plane z=0, y=0 is the
// lowest iron edge. Raise the whole set to the desired height on the wall.
export const view=[.37,.27,1.1];

export function createProp(){
  const group=new THREE.Group();
  group.name='벽에 매인 족쇄';
  const V=(...xyz)=>new THREE.Vector3(...xyz);
  const PI=Math.PI;
  const M=new THREE.Matrix4();
  const batches=new Map();
  const steel=new THREE.MeshStandardMaterial({name:'Hammered blue iron with oxide blooms',vertexColors:true,metalness:.72,roughness:.47});
  const brass=new THREE.MeshStandardMaterial({name:'Oiled bronze pins and escutcheons',vertexColors:true,metalness:.67,roughness:.36});
  const hide=new THREE.MeshStandardMaterial({name:'Cut oxhide lining',vertexColors:true,roughness:.82});
  const iron='#536173', shadow='#2f3945', edge='#91a1af', bronze='#da995b', old='#9b5a34', lining='#88492d';

  // Add a narrow polished rim to raised edges. Mottling is evaluated in
  // object space, so the same position across UV seams keeps the same patina.
  function piece(geo,mat,tint,x,y,z,rot=[0,0,0],polish=0) {
    if(geo.index)geo=geo.toNonIndexed();
    geo.clearGroups();
    const p=geo.attributes.position,n=geo.attributes.normal;
    const colors=[], base=new THREE.Color(tint), c=new THREE.Color();
    const rust=new THREE.Color('#a2512c'), light=new THREE.Color(edge);
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot));
    const loc=new THREE.Matrix4().compose(V(x,y,z),q,V(1,1,1));
    geo.applyMatrix4(loc);
    geo.applyMatrix4(M);
    const v=V();
    for(let i=0;i<p.count;i++){
      const X=p.getX(i)*170,Y=p.getY(i)*170,Z=p.getZ(i)*170;
      const mottled=.5*Math.sin(X*.69+Math.sin(Y*1.42+Z))+.28*Math.cos(Y*1.12+Z*.65)+.22*Math.cos(Y*.39-X*.77);
      const ox=Math.max(0,(mottled-.33)*1.07);
      c.copy(base);
      if(mat===steel){
        c.lerp(rust,ox*.78);
        v.fromBufferAttribute(n,i);
        const k=Math.abs(v.z);
        c.lerp(light,polish*Math.min(1,k*2.5,(1-k)*3.1));
      }
      c.multiplyScalar(1+.115*mottled+.042*Math.sin(1.3*X+1.2*Z));
      colors.push(c.r,c.g,c.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(geo);
  }
  function box(x,y,z,w,h,d,r,tint,mat=steel){
    piece(new RoundedBoxGeometry(w,h,d,1,r),mat,tint,x,y,z,undefined,.23);
  }
  function pin(x,y,z,r,d,t,mat=steel,segments=10){
    piece(new THREE.CylinderGeometry(r*.86,r,d,segments),mat,t,x,y,z,[PI/2,0,0],.15);
  }
  function torus(x,y,z,r,wire,ry,t=iron,mat=steel){
    piece(new THREE.TorusGeometry(r,wire,9,22),mat,t,x,y,z,[0,ry,0],.18);
  }
  function plaque(outline,depth,bevel,x,y,z,t,mat=steel){
    const path=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    const geo=new THREE.ExtrudeGeometry(path,{depth:depth-2*bevel,bevelThickness:bevel,
      bevelSize:bevel,bevelSegments:2,curveSegments:5});
    piece(geo,mat,t,x,y,z+bevel,undefined,.41);
  }
  const beam=.54, reach=.142;
  const top=[[0,.033],[.059,.033],[.09,.048],[.186,.048],[.21,.036],[.229,.036],[.251,.014]];
  const bottom=top.map(([x,y])=>[x,-y]).reverse();
  const half=top.concat(bottom);
  const path=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  plaque(path,.024,.004,0,beam,0,iron);
  // Riveted mounting bosses, countersunk bolts and forged wall eyes.
  for(const s of [-1,1]){
    const x=s*reach;
    for(const u of [.054,.215]){
      const a=u*s;
      pin(a,beam,.025,.017,.005,shadow,steel,14);
      pin(a,beam,.029,.013,.006,old,brass,14);
      pin(a,beam,.036,.0105,.011,edge,steel,6);
      pin(a,beam,.042,.004,.0015,iron,steel,6);
    }
    pin(x,beam,.027,.043,.011,shadow,steel,12);
    pin(x,beam,.035,.038,.011,'#6d7983',steel,12);
    pin(x,beam,.041,.028,.006,old,brass,16);
    pin(x,beam,.052,.021,.021,shadow);
    torus(x,beam,.087,.029,.010,PI/2,'#667586');
    for(const dx of [-.028,.028])for(const dy of [-.015,.015]){
      pin(x+dx,beam+dy,.041,.004,.003,bronze,brass,8);
    }
  }
  // Capsule-shaped chain links have straight sides and semicircular returns.
  // The 57 mm pitch makes the bearing surfaces of adjacent links touch.
  function link(x,y,z,ry,i){
    const pts=[];
    for(const s of [1,-1]){
      for(let j=0;j<=9;j++){
        const a=PI*j/9;
        pts.push(V(s*.02*Math.cos(a),s*(.016+.02*Math.sin(a)),0));
      }
    }
    const path=new THREE.CatmullRomCurve3(pts,true);
    piece(new THREE.TubeGeometry(path,26,.0075,9,true),steel,
      ['#647184','#7a8790','#626d79'][i%3],x,y,z,[0,ry,0],.11);
    // Scarf weld on one straight, darker than the worn ends.
    piece(new THREE.CylinderGeometry(.0081,.0087,.009,9),steel,'#475464',
      x+.02*Math.cos(ry),y,z-.02*Math.sin(ry),[0,ry,.09]);
  }
  function ring(profile,tint,mat=steel,sides=32){
    const profile2=profile.map(([r,z])=>new THREE.Vector2(r,z));
    profile2.push(profile2[0].clone());
    const g=new THREE.LatheGeometry(profile2,sides);
    g.rotateX(PI/2);
    g.scale(1,.883,1);
    piece(g,mat,tint,0,0,0,undefined,.34);
  }
  function cuff(s,cy,angle,twist) {
    const anchor=V(s*reach,cy,.087);
    M.makeTranslation(...anchor.toArray()).multiply(new THREE.Matrix4().makeRotationY(angle))
      .multiply(new THREE.Matrix4().makeRotationZ(s*.108));
    torus(0,0,0,.019,.007,twist,'#76818a');
    M.multiply(new THREE.Matrix4().makeTranslation(0,-.091,0));
    box(0,.071,0,.036,.019,.035,.004,shadow);
    // Turned edges, a recessed channel, and a softer russet leather lining.
    ring([[.066,-.029],[.077,-.029],[.082,-.024],[.082,-.020],
          [.079,-.017],[.079,.017],[.082,.020],[.082,.024],
          [.077,.029],[.066,.029],[.064,.027],[.064,-.027]],iron);
    ring([[.059,-.027],[.064,-.027],[.065,-.025],[.065,.025],
          [.064,.027],[.059,.027],[.057,.025],[.057,-.025]],lining,hide);
    for(const face of [-1,1]){
      // Fine rolled edges polished by handling.
      const a=face*.029;
      ring([[.0712,a-.0009],[.0742,a-.0009],[.0742,a+.0009],[.0712,a+.0009]],'#8b96a1');
      for(const t of [.64,1.28,1.92,2.53,3.79,4.42,5.05,5.67]){
        const x=Math.cos(t)*.0725,y=Math.sin(t)*.064;
        pin(x,y,face*.030,.0053,.0037,shadow,steel,9);
        pin(x,y,face*.032,.0039,.003,bronze,brass,8);
      }
    }
    // Three-knuckle hinge opposite the box lock.
    const hx=-s*.081;
    for(const i of [-1,0,1]){
      pin(hx,0,i*.021,.012,.019,i===0?'#78848c':shadow,steel,12);
    }
    for(const face of [-1,1])pin(hx,0,face*.033,.008,.004,bronze,brass);
    const lx=s*.082;
    box(lx,0,0,.043,.054,.071,.006,shadow);
    box(lx,0,0,.038,.047,.074,.004,'#606c79');
    for (const face of [-1,1]){
      pin(lx,0,face*.037,.018,.004,old,brass,8);
      pin(lx,0,face*.039,.015,.003,bronze,brass,8);
      pin(lx,.0035,face*.041,.0053,.0015,'#17191c',hide,12);
      box(lx,-.004,face*.041,.006,.011,.0017,.0006,'#17191c',hide);
    }
    M.identity();
  }
  for (const s of [-1,1]){
    const count=s===1?5:6;
    const angle=s===1?-.22:.33;
    for(let i=0;i<count;i++){
      const turn=(i%2)*PI/2+angle*(i+1)/count+.066*Math.sin(4*i);
      link(s*reach,beam-.0475-.057*i,.087,turn,i);
    }
    cuff(s,beam-.0475-.057*(count-1)-.0405,angle,count%2?PI/2:0);
  }
  for(const [mat,stock] of batches){
    const g=mergeGeometries(stock);
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  const low=new THREE.Box3().setFromObject(group).min.y;
  for(const mesh of group.children)mesh.geometry.translate(0,-low,0);
  return group;
}
