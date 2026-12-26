import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[1.08,.69,1];

// The baker's loading position leaves one flap up. The alternate state closes it
// for delivery. Both leaves have their own pivot on the central hardwood rail.
export function setState(root,active){
  root.getObjectByName('Right willow lid').rotation.z=active?0:.92;
  root.getObjectByName('Left willow lid').rotation.z=0;
  root.updateMatrixWorld(true);
}

export function createProp(){
  const V=THREE.Vector3, TAU=Math.PI*2;
  const root=new THREE.Group();
  root.name='Baker’s split-lid delivery hamper';
  root.scale.setScalar(.001);
  function material(name,color,metalness=0,roughness=.68){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  }
  const willow=material('Honey willow weavers',0xcb8a48);
  const blond=material('Peeled yellow willow',0xe4af67);
  const stakes=material('Chestnut upright canes',0x96562c);
  const cane=material('Steamed oak rim',0xaf682e,.02,.54);
  const under=material('Umber weave shadows',0x63391f);
  const leather=material('Oxblood saddle leather',0x79382a,.08,.49);
  const hide=material('Burnished leather binding',0x9d4830,.09,.41);
  const brass=material('Aged brass fittings',0xdba357,.7,.36);
  const iron=material('Oiled iron hinge pins',0x4c4441,.56,.48);
  const cloth=material('Gingham linen',0xfff4d7,.02,.82);
  cloth.side=THREE.DoubleSide;
  const thread=material('Flax thread',0xe9c591);
  const loaf=material('Golden brown baked crust',0xe6973b,.02,.77);
  const score=material('Flour dust in the scores',0xf6ca82,0,.83);
  function group(g,name,x=0,y=0,z=0){
    const v=new THREE.Group();v.name=name;v.position.set(x,y,z);g.add(v);return v;
  }
  let seq=0;
  function add(g,m,geo,x=0,y=0,z=0,k=1){
    const ob=new THREE.Mesh(geo,m);g.add(ob);ob.position.set(x,y,z);
    const p=geo.attributes.position;
    if(!geo.attributes.color){
      const c=[], v=.95+.068*Math.sin(++seq*29.72);
      for(let i=0;i<p.count;i++){
        const a=p.getX(i), b=p.getY(i), z=p.getZ(i);
        const s=v*k*(.98+.04*Math.sin(.078*a+.047*b-.032*z)+.021*Math.cos(.17*b+.32*z));
        c.push(s,s*.978,s*.96);
      }
      geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    }
    return ob;
  }
  const box=(g,m,x,y,z,w,h,d,r=0)=>add(g,m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z);
  function rivet(g,m,x,y,z,r,axis='z'){
    const ob=add(g,m,new THREE.SphereGeometry(r,10,6),x,y,z);
    ob.scale[axis]=.48;return ob;
  }
  function tube(g,m,pts,r,n=12,k=7){
    return add(g,m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n,r,k,false));
  }
  function flat(g,m,shape,y,d,b){
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:5});
    const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/450,uv.getY(i)/450);
    geo.rotateX(-Math.PI/2);return add(g,m,geo,0,y,0);
  }
  function geom(pos,uv,indices,colors){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(colors)geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);geo.computeVertexNormals();return geo;
  }
  // Sections are centre, first radius vector, second radius vector. Flattened
  // reeds weave over and under the stakes instead of crossing in a single plane.
  function sweep(g,m,sections,sides=6,k=1) {
    const pos=[],uv=[],indices=[];
    const [p,a,b]=sections[0];
    const flip=new V().crossVectors(a,b).dot(sections[1][0].clone().sub(p))<0;
    for(let j=0;j<sections.length;j++){
      const [o,u,v]=sections[j];
      for(let i=0;i<=sides;i++){
        const t=i*TAU/sides;
        pos.push(...o.clone().addScaledVector(u,Math.cos(t)).addScaledVector(v,Math.sin(t)).toArray());
        uv.push(i/sides,j/(sections.length-1));
        if(j===0||i===0)continue;
        const A=j*(sides+1)+i,B=A-1,C=B-sides-1,D=C+1;
        if(!flip)indices.push(C,D,A,C,A,B);else indices.push(C,A,D,C,B,A);
      }
    }
    const geo=geom(pos,uv,indices);
    // Average the two copies of the seam normal while retaining the UV cut.
    const normal=geo.attributes.normal;
    for(let j=0;j<sections.length;j++){
      const i=j*(sides+1);
      const avg=new V().fromBufferAttribute(normal,i).add(new V().fromBufferAttribute(normal,i+sides)).normalize();
      normal.setXYZ(i,...avg.toArray());normal.setXYZ(i+sides,...avg.toArray());
    }
    return add(g,m,geo,0,0,0,k);
  }
  // Exactly 54 equally spaced crossings around a rounded, tapering rectangle.
  function perimeter(t,h,extra=0){
    const f=(t%54+54)%54,signX=f<=27?1:-1,signZ=f<=13.5||f>=40.5?1:-1;
    const q=Math.min(f,Math.abs(27-f),54-f);
    let x,z,nx,nz;
    if(q<=7){x=236*q/7;z=190;nx=0;nz=1;}
    else if(q<=10){
      const a=(q-7)*Math.PI/6;
      nx=Math.sin(a);nz=Math.cos(a);x=236+66*nx;z=124+66*nz;
    } else {x=302;z=124*(13.5-q)/3.5;nx=1;nz=0;}
    const tHeight=Math.min(1,h/250);
    const outward=new V(nx*signX,0,nz*signZ);
    const pos=new V(x*signX*(.87+.13*tHeight),h,z*signZ*(.84+.16*tHeight));
    pos.addScaledVector(outward,extra);
    return [pos,outward];
  }
  const basket=group(root,'Woven basket shell');
  function welt(h,r,m,extra=0){
    const path=[];
    for(let i=0;i<=54;i++){
      const [p,n]=perimeter(i,h,extra);
      path.push([p,n.multiplyScalar(r),new V(0,r,0)]);
    }
    sweep(basket,m,path,8);
  }
  const footprint=new THREE.Shape();
  footprint.moveTo(-201,-155);footprint.lineTo(201,-155);footprint.quadraticCurveTo(260,-155,260,-97);
  footprint.lineTo(260,97);footprint.quadraticCurveTo(260,155,201,155);footprint.lineTo(-201,155);
  footprint.quadraticCurveTo(-260,155,-260,97);footprint.lineTo(-260,-97);footprint.quadraticCurveTo(-260,-155,-201,-155);
  flat(basket,under,footprint,5,9,3);
  for(let i=-4;i<=4;i++) box(basket,i%2?willow:cane,0,5,i*32,Math.abs(i)===4?460:506,9,29);
  welt(10,10,cane);
  for(let j=0;j<12;j++){
    const sections=[];
    for(let i=0;i<=108;i++){
      const f=i*.5,y=23+j*20+.85*Math.sin(f*1.8+j*.74);
      const offset=5*Math.cos((f+j)*Math.PI);
      const [p,n]=perimeter(f,y,offset);
      sections.push([p,n.multiplyScalar(5.4),new V(0,12.1,0)]);
    }
    sweep(basket,j===2||j===10?blond:willow,sections,6,.79+.017*j);
  }
  for(let i=0;i<54;i++){
    const sections=[];
    for(let j=-1;j<=12;j++){
      const y=j<0?11:j===12?254:23+j*20;
      const [p,n]=perimeter(i,y,-5.1*Math.cos(Math.PI*(j+i)));
      const tangent=new V(n.z,0,-n.x);
      sections.push([p,n.multiplyScalar(5.4),tangent.multiplyScalar(10.2)]);
    }
    sweep(basket,stakes,sections,5);
  }
  welt(255,10,under);welt(263,11.5,cane);
  welt(251,5.7,blond,8);
  for(let i=0;i<18;i++){
    const [p,n]=perimeter(i*3,258);
    const binding=add(basket,stakes,new THREE.TorusGeometry(13.5,3.2,5,8),p.x,p.y,p.z);
    binding.rotation.y=Math.atan2(-n.z,n.x);
    binding.scale.y=1.18;
  }

  // Red and ivory linen is tucked along the inside, with one corner at the lip.
  const lining=group(root,'Linen and morning bread');
  const redCheck=[[1,.96,.94],[.87,.41,.35],[.61,.085,.064]];
  function gingham(nx,ny,fn){
    const pos=[],uv=[],ind=[],color=[];
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const base=pos.length/3;
      const c=redCheck[(i%2)+(j%2)];
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
        const u=(i+a)/nx,v=(j+b)/ny;
        pos.push(...fn(u,v));uv.push(u,v);color.push(...c);
      }
      ind.push(base,base+1,base+2,base,base+2,base+3);
    }
    add(lining,cloth,geom(pos,uv,ind,color));
  }
  gingham(54,10,(u,v)=>perimeter(u*54,11+246*v,-16-1.75*Math.sin(v*10+u*31)).at(0).toArray());
  box(lining,cloth,0,84,0,494,143,299,18);
  gingham(13,8,(u,v)=>{
    const wave=Math.sin(u*16+.3);
    const x=35+198*u+6*Math.sin(4*v);
    if(v<.25)return [x,250+v*94,153+v*112];
    if(v<.38)return [x,277+wave*1.5,181+229*(v-.25)];
    return [x,277-(v-.38)*(121+30*Math.sin(3.15*u)+14*wave),211+wave*4-7*(v-.38)];
  });
  // Lenticular loaves with diagonal, split flour scores following the crust.
  function baguette(z,y,length,rad,phase){
    const g=group(lining,'Crusty batard',0,y,z);
    g.rotation.y=.024*Math.sin(phase);
    const p=(u,a)=>{
      const w=Math.max(.01,1-u*u)**.35*(1+.018*Math.sin(u*11+phase+a));
      const x=u*length,dy=w*rad*Math.cos(a),dz=w*rad*Math.sin(a);
      const t=x-dz*.53, cut=Math.max(0,Math.cos(TAU*(t+phase*2)/89))**3;
      const dip=Math.max(0,Math.cos(a))**3*cut;
      return [x,dy*(.96-.09*dip),dz];
    };
    const points=[],uv=[],ind=[],color=[];
    for(let j=0;j<=32;j++)for(let i=0;i<=14;i++){
      const u=j/16-1,a=i*TAU/14;
      points.push(...p(u,a));uv.push(i/14,j/32);
      const s=.91-.29*Math.abs(u)**3-.26*Math.max(0,-Math.cos(a))+.066*Math.sin(u*27+a*3+phase);
      color.push(s,s*(.56+.12*Math.cos(a)+.15*Math.sin(25*u-4*Math.sin(a))),s*.46);
      if(i&&j){
        const A=j*15+i;ind.push(A-16,A-15,A,A-16,A,A-1);
      }
    }
    add(g,loaf,geom(points,uv,ind,color));
    for(let k=-2;k<=2;k++){
      const cuts=[];
      for(let j=0;j<=10;j++){
        const a=(j/10-.5)*2.05;
        const u=(89*k-2*phase+Math.sin(a)*rad*.53)/length;
        const q=new V(...p(u,a));
        const w=.45+7.6*Math.sin(Math.PI*j/10)**.6;
        cuts.push([q,new V(w,-.45*w,0),new V(0,.6+w*.57,0)]);
      }
      sweep(g,score,cuts,6);
    }
  }
  baguette(-105,207,254,51,1);
  baguette(0,211,271,53,4);
  baguette(105,203,247,52,6);

  // The lids have independent local pivot axes and shallow woven panels.
  const hardware=group(root,'Handle, hinge bar and buckles');
  box(hardware,cane,0,276,0,42,26,373,6);
  const leaves=[];
  for(const side of [-1,1]){
    const mount=group(root,side<0?'Left lid support':'Right lid support',side*19,283,0);
    if(side<0)mount.rotation.y=Math.PI;
    const g=group(mount,side<0?'Left willow lid':'Right willow lid');
    leaves.push(g);
    const outline=new THREE.Shape();
    outline.moveTo(0,-179);outline.lineTo(218,-179);
    outline.quadraticCurveTo(281,-179,281,-119);outline.lineTo(281,119);
    outline.quadraticCurveTo(281,179,218,179);outline.lineTo(0,179);outline.closePath();
    flat(g,under,outline,-4,6,3);
    // Close-spaced split ash splints keep the food clear of the rough weave.
    for(let j=0;j<12;j++){
      const z=(j-5.5)*26;
      const len=246-.018*Math.max(0,Math.abs(z)-112)**2;
      box(g,j%3===0?cane:willow,10+len*.5,-8,z,len,5,24);
    }
    for(const x of [39,228]){
      box(g,stakes,x,-12,0,19,5,311,2);
      for(const z of [-133,133])rivet(g,brass,x,-15,z,4.8,'y');
    }
    // Infill reeds run across the short direction, caught under longitudinal splints.
    for(let j=0;j<17;j++){
      const z=18.7*(j-8);
      const end=265-Math.max(0,Math.abs(z)-114)**2*.013;
      const arr=[];
      for(let i=0;i<=11;i++){
        const x=i===11?end:8+23.8*i;
        arr.push([new V(x,6+2.4*Math.cos((i+j)*Math.PI),z),new V(0,4.8,0),new V(0,0,11.8)]);
      }
      sweep(g,j%4===0?blond:willow,arr,5);
    }
    for(let i=0;i<11;i++){
      const arr=[],x=8+i*23.8;
      for(let j=0;j<17;j++){
        const z=18.7*(j-8);
        arr.push([new V(x,6-2.4*Math.cos((i+j)*Math.PI),z),new V(0,3.6,0),new V(7,0,0)]);
      }
      sweep(g,cane,arr,5);
    }
    for(const z of [-1,1]){
      tube(g,cane,[[1,4,173],[158,4,174],[224,4,173],[253,4,164],[272,4,143],[277,4,115],[277,4,0]].map(([x,y,v])=>new V(x,y,v*z)),11,15,8);
      box(g,blond,119,8,z*161,230,9,9,3);
      const pin=add(g,iron,new THREE.CylinderGeometry(7,7,64,12),0,5,z*113);
      pin.rotation.x=Math.PI/2;
      box(g,leather,26,12,113*z,55,8,36,4);
      rivet(g,brass,39,17,113*z,6,'y');
    }
    box(g,cane,5,4,0,19,19,351,4);
    // Leather hasp bridges the oak edge. It rotates with the leaf.
    box(g,leather,249,16,0,86,8,36,4);
    box(g,hide,295,-23,0,9,86,36,4);
    for(const z of [-12,12])for(let j=0;j<6;j++)box(g,thread,218+j*12,20.2,z,6,1,1);
    rivet(g,brass,225,21,0,6,'y');rivet(g,brass,262,21,0,6,'y');
    for(const s of [-1,1]){
      box(g,brass,301,-42,20*s,6,29,5,2);
      box(g,brass,301,-42+13*s,0,6,5,43,2);
    }
    rivet(g,brass,301,-44,0,6,'x');
  }

  // Three ropes of steamed cane twist beneath a stitched hide carrying grip.
  const handlePath=new THREE.CatmullRomCurve3([
    [0,220,199],[0,313,198],[0,406,172],[0,476,105],[0,493,0],
    [0,476,-105],[0,406,-172],[0,313,-198],[0,220,-199]
  ].map(t=>new V(...t)));
  for(let k=0;k<3;k++){
    const pts=[];
    for(let j=0;j<=116;j++){
      const t=j/116,p=handlePath.getPointAt(t),d=handlePath.getTangentAt(t);
      const a=TAU*(k/3+t*8.4);
      p.x+=8.25*Math.sin(a);p.y+=8.25*d.z*Math.cos(a);p.z-=8.25*d.y*Math.cos(a);
      pts.push(p);
    }
    tube(hardware,[cane,blond,willow][k],pts,8.2,116,6);
  }
  function grip(a,b,r,m,n){
    const arr=[];
    for(let i=0;i<=n;i++){
      const t=a+(b-a)*i/n,d=handlePath.getTangentAt(t);
      arr.push([handlePath.getPointAt(t),new V(r,0,0),new V(0,d.z,-d.y).multiplyScalar(r)]);
    }
    sweep(hardware,m,arr,12);
  }
  grip(.398,.602,20,leather,16);
  for(const t of [.397,.595]){
    grip(t,t+.008,21.5,brass,2);
    const v=handlePath.getPointAt(t+.004),d=handlePath.getTangentAt(t+.004);
    const cap=add(hardware,brass,new THREE.CylinderGeometry(21,21,7,12),...v.toArray());
    cap.quaternion.setFromUnitVectors(new V(0,1,0),d);
  }
  for(let i=0;i<12;i++){
    const v=handlePath.getPointAt(.412+i*.016);
    box(hardware,thread,20,v.y,v.z,1.6,2,7);
  }
  for(const d of [-1,1]){
    const clamp=group(hardware,'Handle anchorage',0,0,201*d);
    if(d===-1)clamp.rotation.y=Math.PI;
    box(clamp,leather,0,241,9,53,90,15,6);
    box(clamp,hide,0,279,1,51,17,40,6);
    rivet(clamp,brass,0,257,17,10);rivet(clamp,brass,0,218,17,10);
    for(const x of [-21,21])box(clamp,thread,x,236,16,1.8,57,1.4);
  }

  // Batch only within fixed assemblies, preserving the two working hinge pivots.
  for(const unit of [basket,lining,hardware,...leaves]){
    unit.updateMatrixWorld(true);
    const inv=unit.matrixWorld.clone().invert(),bins=new Map();
    unit.traverse(o=>{
      if(!o.isMesh)return;
      const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
      if(!bins.has(o.material))bins.set(o.material,[]);
      bins.get(o.material).push(geo);
    });
    unit.clear();
    for(const [m,parts] of bins){
      const out=new THREE.Mesh(mergeGeometries(parts),m);out.name=m.name;unit.add(out);
    }
  }
  setState(root,false);
  return root;
}
