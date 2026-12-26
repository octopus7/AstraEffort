import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.69,.31,1];
const curtains=new WeakMap();

// Pull the two entry leaves together at bedtime. The supporting frame stays in place.
export function setState(root,active){
  curtains.get(root)?.(!!active);
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Bed mosquito net on a portable brass bow frame';
  const pi=Math.PI,tau=2*pi;
  // Interior clear for a 2.00 x 1.04 metre single bed. Placement on the floor.
  const L=1.086,W=.60,H=1.855,rise=.294;
  function branch(p,name,x=0,y=0,z=0){
    const a=new THREE.Group();a.name=name;a.position.set(x,y,z);p.add(a);return a;
  }
  const frame=branch(root,'Demountable poles and roof bows');
  const fixed=branch(root,'Sewn roof, head, foot and far side');
  const alpha=(name,color,roughness,opacity,map=null)=>new THREE.MeshStandardMaterial({
    name,color,map,side:THREE.DoubleSide,roughness,transparent:true,opacity,depthWrite:false
  });
  function clothMap(){
    if(typeof document==='undefined')return null;
    const tile=document.createElement('canvas');tile.width=tile.height=256;
    const c=tile.getContext('2d');
    c.fillStyle='rgba(242,249,238,.46)';c.fillRect(0,0,256,256);
    c.strokeStyle='rgba(255,255,246,.97)';c.lineWidth=1.45;
    for(let k=-256;k<512;k+=16){
      c.beginPath();c.moveTo(k,0);c.lineTo(k+256,256);c.stroke();
      c.beginPath();c.moveTo(k,0);c.lineTo(k-256,256);c.stroke();
    }
    const mesh=new THREE.CanvasTexture(tile);mesh.colorSpace=THREE.SRGBColorSpace;
    mesh.wrapS=THREE.RepeatWrapping;mesh.wrapT=THREE.RepeatWrapping;mesh.anisotropy=4;
    return mesh;
  }
  const gauze=alpha('Cool ivory cotton mosquito gauze',0xd2dfdb,.96,.69,clothMap());
  const lace=alpha('Doubled muslin pelmet',0xd9be90,.87,.95);
  function surface(name,color,metalness,roughness,double=false){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,side:double?THREE.DoubleSide:THREE.FrontSide});
  }
  const teal=surface('Bottle green cotton tape',0x246662,.05,.63,true);
  const cream=surface('Bound ivory lawn edges',0xe2cc9f,.01,.78,true);
  const trim=surface('Old gold woven edging',0xd2a155,.14,.57,true);
  const brass=surface('Burnished brass fittings',0xc58d43,.75,.31);
  const bright=surface('Polished ferrules',0xf4c269,.72,.27);
  const antique=surface('Antique brass ribs',0x8a5833,.7,.43);
  const enamel=surface('Dark teal japanned tube',0x244847,.51,.36);
  const sash=surface('Deep turquoise silk cord',0x286664,.09,.42);
  const batches=new Map(),changes=[];
  function hard(p,geo,m,x,y,z,rx=0,rz=0){
    if(!batches.has(p))batches.set(p,new Map());
    if(!batches.get(p).has(m))batches.get(p).set(m,[]);
    if(geo.index)geo=geo.toNonIndexed();
    geo.rotateX(rx);geo.rotateZ(rz);geo.translate(x,y,z);
    batches.get(p).get(m).push(geo);
  }
  function rod(p,m,x,y,z,r,h,dir='y',segments=10){
    hard(p,new THREE.CylinderGeometry(r,r,h,segments),m,x,y,z,dir==='z'?pi/2:0,dir==='x'?pi/2:0);
  }
  function turning(p,m,x,y,z,points,n=12){
    const g=new THREE.LatheGeometry(points.map(t=>new THREE.Vector2(...t)),n);g.normalizeNormals();
    hard(p,g,m,x,y,z);
  }
  function cord(p,m,points,r,n=18,sections=6){
    const path=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));
    hard(p,new THREE.TubeGeometry(path,n,r,sections),m,0,0,0);
  }
  function ball(p,m,x,y,z,r,sx=1,sy=1,sz=1){
    hard(p,new THREE.SphereGeometry(r,12,7).scale(sx,sy,sz),m,x,y,z);
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=L*sx,z=W*sz;
    rod(frame,enamel,x,H*.5,z,.0155,H);
    turning(frame,brass,x,0,z,[[0,0],[.037,0],[.037,.012],[.031,.023],[.026,.031],[.026,.127],[.022,.143],[.015,.149]]);
    for(const y of [.037,.118,.823,H-.071,H+.022])rod(frame,bright,x,y,z,.027,.012);
    rod(frame,brass,x,H-.014,z,.026,.095);
    rod(frame,antique,x,.80,z,.022,.084);
    turning(frame,brass,x,H+.028,z,[[.026,0],[.03,.013],[.021,.031],[.017,.038],[.03,.049],[.033,.065],[.028,.081],[.012,.096],[0,.1]]);
    rod(frame,bright,x,H+.058,z,.024,.012);
  }
  for(const sign of [-1,1]){
    rod(frame,brass,0,H,sign*W,.016,L*2,'x');
    const points=[];
    for(let i=0;i<=16;i++){
      const u=(i-8)/8;
      points.push([sign*L,H+rise*(1-u*u),W*u]);
    }
    cord(frame,brass,points,.014,22,8);
    rod(frame,bright,sign*L,H+rise,0,.024,.078,'x');
    ball(frame,brass,sign*(L+.049),H+rise,0,.032);
  }
  rod(frame,antique,0,H+rise,0,.011,L*2,'x');
  // Parametric cloth in metres. Every panel gets continuous weave coordinates.
  function panel(p,name,m,nx,ny,point,su,sv,movable=false){
    const g=new THREE.BufferGeometry(),N=(nx+1)*(ny+1);
    const xyz=new THREE.BufferAttribute(new Float32Array(3*N),3);
    const uv=new THREE.BufferAttribute(new Float32Array(2*N),2);
    const faces=[];
    for(let j=0,k=0;j<=ny;j++)for(let i=0;i<=nx;i++,k++){
      uv.setXY(k,su*i/nx,sv*j/ny);
      if(i<nx&&j<ny)faces.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2);
    }
    g.setAttribute('position',xyz);g.setAttribute('uv',uv);g.setIndex(faces);
    function fit(closed){
      for(let j=0,k=0;j<=ny;j++)for(let i=0;i<=nx;i++,k++){
        const [x,y,z]=point(i/nx,j/ny,closed);xyz.setXYZ(k,x,y,z);
      }
      xyz.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
    }
    fit(false);if(movable)changes.push(fit);
    const mesh=new THREE.Mesh(g,m);mesh.name=name;
    if(m===lace)mesh.renderOrder=3;
    p.add(mesh);
    return mesh;
  }
  // Convex net roof, slightly slack between the two end hoops.
  panel(fixed,'Fine mesh roof',gauze,40,20,(u,v)=>{
    const t=2*v-1,s=Math.sin(pi*u);
    return [(2*u-1)*L,H+.009+rise*(1-t*t)-s*s*(.021+.015*Math.sin(8*pi*u))*Math.sin(pi*v)**2*Math.sin(2*pi*v)**2,t*W];
  },11.2,6.1);
  function pointOnWall(kind,sign,u,y,bump){
    return kind==='end'?[sign*(L+bump),y,(2*u-1)*W]:[(2*u-1)*L,y,sign*(W+bump)];
  }
  function upper(kind,u){
    return H+(kind==='end'?4*rise*u*(1-u):0);
  }
  function skirt(kind,sign,span){
    const end=kind==='end',waves=end?8:14,n=end?40:72;
    const side=end?(sign>0?'Foot':'Head'):'Far';
    function drape(u,v){
      const phase=u*tau*waves+.66*v*Math.sin(tau*(2*u+v*.21));
      const wrinkle=(.028*Math.sin(phase)+.009*Math.sin(2*phase+1.2))*(.55+.55*v);
      const y=upper(kind,u)*(1-v)+v*(.029+.013*Math.cos(phase))-.012*Math.sin(pi*v)*Math.sin(pi*u);
      const bulge=.009+.023*Math.sin(pi*u)+.058*Math.sin(v*pi)*Math.sin(pi*u)+wrinkle*Math.sin(pi*u)**.3;
      return pointOnWall(kind,sign,u,y,bulge);
    }
    panel(fixed,side+' veil',gauze,n,13,(u,v)=>drape(u,v*.972),span,9.15);
    panel(fixed,side+' weighted hem',cream,n,1,(u,v)=>drape(u,.978+.022*v),span,.28);
    panel(fixed,side+' hem stitching',teal,n,1,(u,v)=>drape(u,.972+.006*v),span,.04);
  }
  skirt('end',-1,6.2);skirt('end',1,6.2);skirt('long',-1,11.2);
  // Overlapping split front. Coordinates are local to the corner rings.
  for(const sign of [-1,1]){
    const leaf=branch(root,sign>0?'Foot sliding curtain':'Head sliding curtain',sign*L,H,W);
    const gather=.574;
    function cut(u,v,closed){
      const f=v<gather?Math.sin(.5*pi*v/gather)**1.42:1-.438*((v-gather)/(1-gather))**1.26;
      const caught=closed?0:f;
      const breadth=(L+.028)*(1-.892*caught);
      const phase=tau*(u*7+.055*Math.sin(v*tau+u*pi))+.1*sign;
      const wave=(.026*Math.sin(phase)+.007*Math.sin(2*phase-.41))*(1-.68*caught)*Math.min(1,u*16);
      const x=-sign*(u*breadth+.014*caught);
      const y=-v*(H-.033-.014*Math.cos(phase))-.064*(1-caught)*Math.sin(pi*u)*Math.sin(pi*v);
      const z=.009+.024*caught+(.024+.036*Math.sin(v*pi))*(1-caught)*Math.min(1,u*12)+.045*Math.sin(pi*u)*(1-caught)+wave+.011*sign*u;
      return [x,y,z];
    }
    panel(leaf,'Gathered gauze',gauze,52,22,(u,v,state)=>cut(.963*u,.972*v,state),5.65,9.15,true);
    panel(leaf,'Weighted cotton hem',cream,52,1,(u,v,state)=>cut(.963*u,.978+.022*v,state),5.65,.25,true);
    panel(leaf,'Embroidered lower seam',teal,52,1,(u,v,state)=>cut(.963*u,.972+.006*v,state),5.65,.05,true);
    panel(leaf,'Finished selvedge',cream,1,22,(u,v,state)=>cut(.973+.027*u,v,state),.18,9.15,true);
    panel(leaf,'Green seam binding',teal,1,22,(u,v,state)=>cut(.963+.01*u,v,state),.09,9.15,true);
    const knot=branch(root,sign>0?'Right tieback on ring':'Left tieback on ring',sign*L,H*(1-gather)+.02,W);
    // The oval loop swings out of the way when the bed is screened.
    const loop=new THREE.TorusGeometry(.082,.016,7,20).scale(1.13,.81,1);
    hard(knot,loop,sash,-sign*.065,0,.03,pi/2);
    for(const dy of [-.013,.013])hard(knot,new THREE.TorusGeometry(.083,.004,6,20).scale(1.13,.81,1),trim,-sign*.065,dy,.03,pi/2);
    ball(knot,sash,-sign*.081,0,.1,.033,1.14,.84,.91);
    for(const i of [-1,1]){
      const x=-sign*(.083+.027*i),y=-.147+.031*i;
      cord(knot,trim,[[-sign*.079,-.006,.101],[x,-.063,.114],[x,y,.097]],.006,6);
      turning(knot,sash,x,y,.097,[[0,-.075],[.022,-.073],[.021,-.06],[.014,-.018],[.01,0],[0,.003]],10);
      rod(knot,bright,x,y-.009,.097,.015,.017);
    }
    changes.push(closed=>{knot.rotation.y=closed?-sign*pi*.8:0});
  }
  // Scalloped pelmet protects the top seam and hides the suspension rings.
  for(const kind of ['long','end'])for(const sign of [-1,1]){
    const end=kind==='end',count=end?5:9,n=count*10;
    const pelmet=branch(root,(end?'Bow':'Side')+' valance '+(sign>0?'A':'B'));
    function scallop(u,v){
      const warp=Math.cos(tau*count*u);
      const y=upper(kind,u)+.014-v*(.155-.033*warp);
      const r=.047+.015*Math.sin(2*tau*count*u)+v*.032;
      return pointOnWall(kind,sign,u,y,r);
    }
    panel(pelmet,'Pleated ivory scallops',lace,n,3,(u,v)=>scallop(u,.156+.593*v),count,.8);
    panel(pelmet,'Deep teal galloon',teal,n,1,(u,v)=>scallop(u,.808+.192*v),count,.11);
    panel(pelmet,'Gold woven cord',trim,n,1,(u,v)=>scallop(u,.749+.059*v),count,.07);
    panel(pelmet,'Heading tape',cream,n,1,(u,v)=>scallop(u,.156*v),count,.09);
    for(let j=0;j<count;j++){
      const [x,y,z]=scallop((j+.5)/count,.52);
      ball(pelmet,brass,x,y,z,.009);
    }
  }
  for(const [parent,materials] of batches){
    for(const [m,geos] of materials){
      const object=new THREE.Mesh(mergeGeometries(geos,false),m);
      object.name=m.name;parent.add(object);
    }
  }
  curtains.set(root,closed=>{for(const adjust of changes)adjust(closed)});
  return root;
}
