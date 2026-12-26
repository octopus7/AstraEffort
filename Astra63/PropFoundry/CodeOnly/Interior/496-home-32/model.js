import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[-.59,.50,1];

export function createProp(){
  // A hinged charcoal iron resting on a pierced, footed trivet. Dimensions in millimetres.
  const iron=new THREE.Group();iron.name='Charcoal iron and enamelled trivet';
  iron.scale.setScalar(.001);
  const pi=Math.PI;
  const mat=(name,color,roughness,metalness)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const body=mat('Seasoned blue cast iron',0x405260,.53,.72);
  const rim=mat('Polished cast edges',0x6b7d84,.35,.76);
  const steel=mat('Burnished steel sole',0xadb1a8,.27,.8);
  const handle=mat('Blackened handle mounts',0x253844,.34,.74);
  const brass=mat('Worn brass catch',0xda9b4b,.32,.73);
  const tarnish=mat('Oxidised brass',0x916038,.42,.68);
  const black=mat('Graphite lining',0x211e21,.83,.22);
  const coal=mat('Banked charcoal',0x432f28,.89,.04);
  const green=mat('Pine green enamel',0x156859,.31,.39);
  const dark=mat('Chipped trivet edges',0x17453e,.48,.48);
  const wood=mat('Oiled cherry handle',0xb45624,.39,0);
  const end=mat('Ebonised wood rings',0x522418,.36,0);
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=256;c.height=512;
    const ctx=c.getContext('2d'),data=ctx.createImageData(256,512);
    let seed=472;
    for(let j=0;j<512;j++)for(let i=0;i<256;i++){
      seed=seed*16807%2147483647;
      const a=pi*i/128;
      const phase=13*a+.83*Math.sin(.02*j+2*a)+.41*Math.cos(3*a+.014*j);
      const value=212+11*Math.cos(phase)+10*Math.cos(2*phase)+6*Math.cos(phase*7)+16*Math.sin(a*3)+seed/2147483647*13;
      const k=4*(256*j+i);
      data.data[k]=value+14;data.data[k+1]=value;data.data[k+2]=value-11;data.data[k+3]=255;
    }
    ctx.putImageData(data,0,0);
    wood.map=new THREE.CanvasTexture(c);wood.map.colorSpace=THREE.SRGBColorSpace;
  }
  function add(g,m,x=0,y=0,z=0){
    const a=new THREE.Mesh(g,m);a.position.set(x,y,z);iron.add(a);return a;
  }
  function box(m,x,y,z,w,h,d,r=1.4){return add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z)}
  function turn(m,x,y,z,path,n=20,axis='y'){
    const a=add(new THREE.LatheGeometry(path.map(([r,t])=>new THREE.Vector2(r,t)),n),m,x,y,z);
    if(axis==='x')a.rotation.z=-pi/2;
    if(axis==='z')a.rotation.x=pi/2;
    return a;
  }
  function pin(m,x,y,z,r,length,axis='y',n=16){
    return turn(m,x,y,z,[[.01,-length/2],[r*.86,-length/2],[r,1-length/2],[r,length/2-1],[r*.86,length/2],[.01,length/2]],n,axis);
  }
  function bead(m,x,y,z,r,h,d,n=12){
    const mesh=add(new THREE.SphereGeometry(1,n,7),m,x,y,z);mesh.scale.set(r,h,d);return mesh;
  }
  function bar(m,points,r,n=18){
    const p=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));
    return add(new THREE.TubeGeometry(p,n,r,8),m);
  }
  function relief(m,shape,z,thickness,b=1.2){
    return add(new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:7}),m,0,0,z);
  }
  const width=x=>56-.00210*Math.min(0,x-42)**2;
  // Sections share a pointed toe, one continuous convex side and a rounded, square heel.
  function outline(scale=1,zscale=scale){
    const shape=new THREE.Shape();
    shape.moveTo(-119*scale,0);
    shape.quadraticCurveTo(-119*scale,3.1*zscale,-111*scale,width(-111)*zscale);
    shape.quadraticCurveTo(-34.5*scale,56*zscale,42*scale,56*zscale);
    shape.lineTo(85*scale,56*zscale);
    shape.quadraticCurveTo(107*scale,56*zscale,107*scale,34*zscale);
    shape.lineTo(107*scale,-34*zscale);
    shape.quadraticCurveTo(107*scale,-56*zscale,85*scale,-56*zscale);
    shape.lineTo(42*scale,-56*zscale);
    shape.quadraticCurveTo(-34.5*scale,-56*zscale,-111*scale,-width(-111)*zscale);
    shape.quadraticCurveTo(-119*scale,-3.1*zscale,-119*scale,0);
    return shape;
  }
  function plate(m,shape,y,h,b=1.4){
    const a=add(new THREE.ExtrudeGeometry(shape,{depth:h-b*2,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:10}),m,0,y+b,0);
    a.rotation.x=-pi/2;return a;
  }
  // Stand: pierced perimeter, integral loop, scroll supports and three turned feet.
  for(const [x,z] of [[-104,0],[90,54],[90,-54]]){
    turn(dark,x,0,z,[[.01,0],[8,0],[9.6,2],[9.6,4],[7,6],[6.5,10],[9,14],[11,15],[11,19]],16);
    turn(brass,x,0,z,[[7,5],[8.6,5.6],[8.6,7.3],[7,8]],16);
  }
  const frame=outline(1.26,1.44);
  frame.holes.push(outline(1.09,1.167));
  plate(green,frame,15,10,2);
  for(const s of [-1,1]){
    bar(green,[[97,20,s*55],[54,20,s*47],[20,20,s*21],[18,20,0]],5.1,15);
    bar(green,[[-107,20,s*12],[-81,20,s*31],[-44,20,s*35],[-23,20,s*22],
      [-34,20,s*11],[-45,20,s*17]],4.4,18);
    const edge=[];
    for(let x=-128;x<=102;x+=10)edge.push([x,19,s*(1.44*width(x/1.26)+2)]);
    bar(dark,edge,1.5,24);
    for(const x of [-43,92]){
      const z=(x===92?72:53)*s;
      bead(green,x,26,z,10,7,6);
      bead(brass,x,29.5,z,6.5,4,4.5);
    }
  }
  box(green,0,20,0,229,9,12,2);
  bar(green,[[128,20,-27],[150,20,-24],[159,20,0],[150,20,24],[128,20,27]],6.1,25);
  for(const x of [-80,73]){
    const span=x<0?79:141;
    box(green,x,22,0,14,10,span,2);
    for(const s of [-1,1])box(rim,x,27,s*(x<0?16:42),12,6,17,2);
  }
  // Copper-brazed sole and the ash lip at the bottom of the fire box.
  plate(steel,outline(1.023,1.058),30,10,2);
  plate(rim,outline(1.018,1.04),40,4,.8);
  plate(tarnish,outline(1.004,1.012),44,3,.6);
  plate(body,outline(),47,6,1.35);
  plate(black,outline(.915,.823),52,45,1);
  // Open, bevelled air passages in each curved wall. Split facets before bending,
  // so long faces and the pierced openings both track the same convex surface.
  const wall=new THREE.Shape();
  wall.moveTo(-111,51);wall.lineTo(-111,111);
  for(let i=0;i<6;i++){
    const x=-82+i*30;
    wall.lineTo(x-8.5,111);wall.lineTo(x-8.5,104);
    wall.bezierCurveTo(x-8.5,93,x+8.5,93,x+8.5,104);
    wall.lineTo(x+8.5,111);
    const h=new THREE.Path();
    h.moveTo(x-8,62);h.lineTo(x+8,62);h.lineTo(x+8,69);
    h.bezierCurveTo(x+8,80,x-8,80,x-8,69);h.lineTo(x-8,62);
    wall.holes.push(h);
  }
  wall.lineTo(85,111);wall.lineTo(85,51);
  const blank=new THREE.ExtrudeGeometry(wall,{depth:4,bevelThickness:.75,bevelSize:.8,bevelSegments:1,curveSegments:5});
  const {position,normal}=blank.attributes;
  const points=[],norms=[];
  function facet(poly){
    for(let j=2;j<poly.length;j++)for(const [x,y,z,nx,ny,nz] of [poly[0],poly[j-1],poly[j]]){
      points.push(x,y,width(x)+z-4);
      const n=new THREE.Vector3(nx+.0042*Math.min(x-42,0)*nz,ny,nz).normalize();
      norms.push(n.x,n.y,n.z);
    }
  }
  function bend(a,b,c){
    let poly=[a,b,c];
    for(let at=-95.5;at<55&&poly.length;at+=19){
      const low=[],high=[];
      for(let i=0;i<poly.length;i++){
        const u=poly[i],v=poly[(i+1)%poly.length];
        if(u[0]<=at)low.push(u);
        if(u[0]>=at)high.push(u);
        if((u[0]-at)*(v[0]-at)<0){
          const t=(at-u[0])/(v[0]-u[0]);
          const cut=u.map((value,k)=>value+(v[k]-value)*t);
          low.push(cut);high.push(cut);
        }
      }
      facet(low);poly=high;
    }
    facet(poly);
  }
  const fetchVertex=i=>[position.getX(i),position.getY(i),position.getZ(i),normal.getX(i),normal.getY(i),normal.getZ(i)];
  for(let i=0;i<position.count;i+=3)bend(fetchVertex(i),fetchVertex(i+1),fetchVertex(i+2));
  const side=new THREE.BufferGeometry();
  side.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  side.setAttribute('normal',new THREE.Float32BufferAttribute(norms,3));
  add(side,body);add(side,body).scale.z=-1;
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const x=-82+30*i;
      bead(i%2?black:coal,x,66,s*(width(x)-10),10,10,3,8);
      bead(brass,x-13,86,s*width(x-13),2.8,2.8,2,10);
    }
    const strip=[];
    for(let j=0;j<=14;j++){
      const x=-110+j*14;
      strip.push([x,91,s*(width(x)+.4)]);
    }
    bar(rim,strip,1.45,18);
  }
  const toe=new THREE.Shape();
  toe.moveTo(-119,0);toe.quadraticCurveTo(-119,3,-110,7.8);
  toe.lineTo(-109,-7.8);toe.quadraticCurveTo(-119,-3,-119,0);
  plate(body,toe,51,61,.8);
  const heel=new THREE.Shape();
  heel.moveTo(84,55);heel.quadraticCurveTo(106,55,106,34);heel.lineTo(106,-34);
  heel.quadraticCurveTo(106,-55,84,-55);
  plate(body,heel,51,61,1);
  // Back draft shutter with a rotating brass lever.
  pin(handle,107,79,0,23,4,'x',28);
  pin(rim,110,79,0,19.6,3,'x',28);
  for(let i=0;i<5;i++){
    const a=i*2*pi/5;
    pin(black,111,79+11*Math.cos(a),11*Math.sin(a),4.7,2,'x',12);
  }
  pin(brass,113,79,0,5.7,6,'x');
  bar(tarnish,[[114,79,0],[114,69,13],[115,64,24]],3.1,6);
  bead(brass,115,64,24,5,5,5);
  // Rebated lid, rear hinge knuckles and swinging front latch.
  plate(black,outline(1.001,1),111,3,.5);
  plate(rim,outline(1.02,1.043),114,6,1.7);
  plate(body,outline(.985,.974),120,6,1.6);
  plate(handle,outline(.911,.84),126,3,.8);
  plate(body,outline(.884,.78),129,3,.8);
  // Adjustable flower-pattern draft vent cast into the lid.
  pin(handle,5,132,0,24,3,'y',36);
  pin(rim,5,134,0,21,3,'y',32);
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    const vent=bead(black,5+13*Math.cos(a),135.45,13*Math.sin(a),5.6,.42,2.7,8);
    vent.rotation.y=-a;
  }
  pin(brass,5,136,0,6.8,4,'y',16);
  box(black,5,138,0,9,.45,1.3,.22).rotation.y=.62;
  for(const z of [-29,29]){
    box(handle,101,117,z,22,17,14,2);
    pin(rim,111,117,z,8,17,'z');
  }
  pin(handle,111,117,0,7.5,40,'z');
  pin(brass,111,117,0,4.4,82,'z');
  pin(tarnish,-111,92,0,12,23,'z');
  pin(brass,-111,92,0,7,29,'z');
  const catchPlate=new THREE.Shape();
  catchPlate.moveTo(-119,88);catchPlate.quadraticCurveTo(-128,94,-127,113);
  catchPlate.lineTo(-125,128);catchPlate.lineTo(-111,135);catchPlate.lineTo(-104,133);
  catchPlate.lineTo(-104,128);catchPlate.lineTo(-119,123);catchPlate.lineTo(-118,101);
  catchPlate.lineTo(-112,96);
  relief(brass,catchPlate,-6,12,1.5);
  bead(tarnish,-106,136,0,9,6.4,8.6);
  // Splayed cast standards, riveted mounting shoes, insulated wooden grip.
  for(const sign of [-1,1]){
    const x=sign*70+4;
    box(handle,x,133,0,28,7,sign<0?35:53,2.6);
    for(const s of [-1,1]){
      const z=s*(sign<0?12:21);
      pin(brass,x,137,z,4,4,'y',10);
      box(black,x,139,z,5.7,.45,1,.2).rotation.y=.5*sign;
    }
    const post=new THREE.Shape();
    post.moveTo(56,135);post.lineTo(82,135);
    post.bezierCurveTo(75,151,87,171,85,194);
    post.quadraticCurveTo(84,199,76,199);
    post.lineTo(69,198);post.lineTo(69,187);
    post.bezierCurveTo(76,174,68,150,56,135);
    const mount=relief(handle,post,-6.3,12.6,1.7);
    mount.position.x=4;mount.scale.x=sign;
    pin(brass,4+sign*78,193,0,11,19,'x');
    pin(tarnish,4+sign*88,193,0,7,6,'x',6);
    pin(rim,4+sign*91,193,0,4,4,'x');
  }
  turn(wood,4,193,0,[[12,-71],[16,-68],[17.4,-63],[17.4,-57],[15.2,-52],
    [13.6,-46],[13.6,-36],[15.3,-22],[16.3,0],[15.3,22],[13.6,36],[13.6,46],
    [15.2,52],[17.4,57],[17.4,63],[16,68],[12,71]],32,'x');
  for(const s of [-1,1]){
    pin(brass,4+69*s,193,0,16.6,6.4,'x',28);
    for(const d of [56.5,62])pin(end,4+d*s,193,0,17.7,2.5,'x',26);
  }
  return iron;
}
