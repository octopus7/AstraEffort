import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.45,.31,1];

export function createProp() {
  // Foundry dimensions in mm. The three branch assemblies point out along local Z.
  const hydrant = new THREE.Group();
  hydrant.scale.setScalar(.001);
  const V = THREE.Vector3, tau = Math.PI * 2;
  function finish(name,color,metalness,roughness,flatShading=false) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,flatShading,vertexColors:true});
  }
  const red = finish('Vermilion baked iron enamel',0xbf392d,.31,.42);
  const wine = finish('Red oxide in the cast reveals',0x802b26,.37,.52);
  const ivory = finish('Warm porcelain bonnet paint',0xffe3ac,.21,.42);
  const iron = finish('Oiled blued iron',0x39434b,.66,.43);
  const socket = finish('Graphite joint packing',0x252b30,.32,.69);
  const brass = finish('Old yellow brass',0xc28a42,.74,.32);
  const nut = finish('Burnished wrench flats',0xe0aa57,.7,.32,true);
  const chain = finish('Blackened bronze chain',0x926741,.72,.4);
  const wear = finish('Iron under worn paint',0x8c6250,.54,.54);
  const make = (parent,geo,mat,x=0,y=0,z=0) => {
    const p=geo.getAttribute('position'), rgb=[];
    for(let i=0;i<p.count;i++) {
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
      let t=.951+.039*Math.sin(.043*a+.028*b+.007*c)+.034*Math.cos(.082*c-.059*b-.035*a);
      if(parent===hydrant) t*=.83+.17*Math.min(1,(b+y)/285);
      rgb.push(t,t*.995,t*.982);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    const mesh=new THREE.Mesh(geo,mat);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  };
  const group=(parent,angle,y=0)=>{
    const g=new THREE.Group();
    g.position.y=y; g.rotation.y=angle; parent.add(g); return g;
  };
  function turn(parent,mat,profile,n=36,x=0,z=0) {
    return make(parent,new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n),mat,x,0,z);
  }
  function band(g,m,h,r,height,b=2,n=32,x=0,z=0){
    const detail = n>=24 ? (r<65 ? 20 : r<100 ? 26 : Math.min(40,n)) : n;
    return turn(g,m,[[0,h],[r-b,h],[r,h+b],[r,h+height-b],[r-b,h+height],[0,h+height]],detail,x,z);
  }
  function fasteners(radius,y,n,rise,r,offset) {
    for(let i=0;i<n;i++){
      const a=tau*(i+offset)/n,x=radius*Math.sin(a),z=radius*Math.cos(a);
      turn(hydrant,iron,[[r+2,y-1],[r+3,y+1],[r+2,y+3],[r*.7,y+3]],9,x,z);
      band(hydrant,nut,y+2,r,rise,1.7,6,x,z).rotation.y=a;
      turn(hydrant,iron,[[r*.57,y+rise+1],[r*.57,y+rise+4],[r*.5,y+rise+5],[0,y+rise+5]],8,x,z);
    }
  }

  // Foot socket, split breakaway flange and subtly tapered cast barrel.
  turn(hydrant,iron,[[0,0],[193,0],[201,4],[201,19],[198,23],[180,25],[176,30],[171,62],[175,68],[179,69],[179,78],[168,81],[0,81]],48);
  band(hydrant,socket,77,169,7,1.2,48);
  turn(hydrant,red,[[0,83],[177,83],[181,86],[181,101],[177,105],[150,105],[144,111],[143,122],[140,127],[136,142],[130,388],[133,400],[139,406],[141,416],[141,685],[146,697],[152,699],[153,710],[148,716],[0,716]],48);
  fasteners(160,105,10,12,12,.5);
  band(hydrant,wine,132,141,9,2);
  band(hydrant,red,137,143,9,3);
  band(hydrant,wine,391,134,9,2);
  band(hydrant,red,405,144,14,4);
  for(let i=0;i<14;i++){
    if(i===0) continue;
    const g=group(hydrant,tau*i/14);
    make(g,new RoundedBoxGeometry(18,258,17,1,7),red,0,268,133).rotation.x=-.0235;
  }

  // Cast waterworks medallion set between the front flutes.
  function relief(parent,path,mat,z,d,b){
    return make(parent,new THREE.ExtrudeGeometry(path,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:6}),mat,0,0,z);
  }
  const badge=group(hydrant,0,272);
  const outline=new THREE.Shape();
  outline.moveTo(-52,50); outline.quadraticCurveTo(-21,49,0,65);
  outline.quadraticCurveTo(21,49,52,50); outline.lineTo(47,-9);
  outline.bezierCurveTo(45,-39,18,-58,0,-68);
  outline.bezierCurveTo(-18,-58,-45,-39,-47,-9);
  outline.closePath();
  relief(badge,outline,brass,124,17,2.6);
  const shield=relief(badge,outline,wine,141,3,1.5);
  shield.scale.set(.87,.89,1);
  const drop=new THREE.Shape();
  drop.moveTo(0,38); drop.bezierCurveTo(5,18,24,4,24,-11);
  drop.bezierCurveTo(24,-42,-24,-42,-24,-11);
  drop.bezierCurveTo(-24,4,-5,18,0,38);
  relief(badge,drop,ivory,145,4,1.8);
  for(const x of [-30,30])make(badge,new THREE.SphereGeometry(4,10,6),brass,x,30,146);

  // Bonnet flange, rolled edge, cream dome and exposed five-sided operating nut.
  band(hydrant,red,708,178,18,4,48);
  band(hydrant,socket,725,172,6,1.5,48);
  band(hydrant,red,729,178,18,4,48);
  fasteners(158,747,10,14,13,0);
  turn(hydrant,ivory,[[0,745],[137,745],[140,750],[139,761],[132,767],[129,780],[124,792],[115,807],[100,823],[83,835],[67,842],[57,848],[55,857],[0,857]],48);
  band(hydrant,brass,762,136,7,2);
  for(let i=0;i<10;i++){
    const g=group(hydrant,tau*(i+.5)/10);
    const arc=new THREE.CatmullRomCurve3([[0,766,129],[0,791,123],[0,818,104],[0,838,76],[0,851,53]].map(p=>new V(...p)));
    make(g,new THREE.TubeGeometry(arc,8,5.2,6,false),ivory);
  }
  band(hydrant,iron,852,62,14,3);
  band(hydrant,brass,864,52,13,3);
  band(hydrant,iron,875,40,9,2);
  band(hydrant,nut,882,34,37,4,5);

  // Each hose cap has a raised webbed face, packing ring and wrench boss.
  function branch(azimuth,y,s) {
    const neck=group(hydrant,azimuth,y);
    const axial=group(neck,0);
    axial.rotation.x=Math.PI/2;
    axial.position.z=98;
    axial.scale.setScalar(s);
    turn(axial,red,[[110,-31],[109,15],[107,33],[102,43],[91,51],[88,57],[88,74],[96,78],[97,92],[93,97],[0,97]],28);
    band(axial,wine,66,90,9,2,32);
    band(axial,brass,96,89,17,3,32);
    band(axial,socket,112,84,10,1.5,32);
    turn(axial,red,[[0,120],[89,120],[96,125],[97,134],[94,141],[90,142],[89,161],[85,167],[73,171],[58,178],[44,187],[0,188]],28);
    band(axial,brass,136,97,6,1.7,32);
    const ribSection=new THREE.Shape();
    ribSection.moveTo(-6,-9);
    for(const [x,v] of [[6,-9],[6,4],[3,8],[-3,8],[-6,4]]) ribSection.lineTo(x,v);
    ribSection.closePath();
    for(let i=0;i<8;i++) {
      const rib=group(axial,tau*(i+.5)/8);
      const shape=new THREE.ExtrudeGeometry(ribSection,{depth:51,bevelEnabled:false}).translate(0,0,-25.5);
      make(rib,shape,red,0,172,64).rotation.x=.39;
    }
    band(axial,wine,181,51,9,2,24);
    band(axial,iron,188,43,8,2,24);
    band(axial,nut,193,35,30,4,5);
    const lug=make(axial,new THREE.TorusGeometry(13,5,6,12),brass,0,154,100);
    lug.rotation.y=Math.PI/2;
    const anchor=new V(0,y-110*s,98+154*s).applyAxisAngle(new V(0,1,0),azimuth);
    return anchor;
  }
  const left=branch(-Math.PI/2,588,.85),right=branch(Math.PI/2,588,.85);
  const front=branch(0,550,1.02);

  // Alternating link planes follow each sagging keeper chain in arc length.
  function tether(from,via,end) {
    const path=new THREE.CatmullRomCurve3([from,...via,end]);
    const count=Math.round(path.getLength()/17.5);
    const link=new THREE.TorusGeometry(8,2.55,5,10);
    const p=link.attributes.position;
    for(let k=0;k<p.count;k++){
      const y=p.getY(k);
      p.setY(k,y+Math.sin(Math.atan2(y,p.getX(k)))*4.7);
    }
    for(let i=0;i<=count;i++) {
      const t=i/count;
      const center=path.getPointAt(t), direction=path.getTangentAt(t);
      const obj=make(hydrant,link.clone(),chain,...center.toArray());
      obj.quaternion.setFromUnitVectors(new V(0,1,0),direction);
      obj.rotateY(Math.PI*.5*i+.33);
    }
  }
  for(const [s,start] of [[-1,left],[1,right]]){
    const g=group(hydrant,s*1.16);
    make(g,new THREE.TorusGeometry(13,5,6,12),brass,0,417,147).rotation.y=Math.PI/2;
    tether(start,[new V(222*s,395,27),new V(188*s,359,54),new V(159*s,370,61)],new V(142*s,411,62));
  }
  const end=group(hydrant,-.72);
  make(end,new THREE.TorusGeometry(13,5,6,12),brass,0,420,147).rotation.y=Math.PI/2;
  tether(front,[new V(-9,336,250),new V(-53,287,194),new V(-90,310,155)],new V(-101,417,116));

  // Thin broken losses of paint along frequently struck iron edges.
  for(const [radius,y,phase] of [[181.4,99,1.3],[178.3,741,3.8],[144.2,412,2.2],[178.1,720,5.7]]) {
    for(let i=0;i<9;i++){
      const a=phase+.702*i+.23*Math.sin(47*i);
      const h=1+.7*Math.sin(17*i+phase),arc=.019+.061*(1+Math.sin(29*i+phase));
      const points=[];
      for(const [u,v] of [[0,0],[.32,.82],[.55,.43],[.79,.56],[1,0],[.42,-1]]){
        const r=a+u*arc;
        points.push(radius*Math.sin(r),y+v*h,radius*Math.cos(r));
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geo.setIndex([0,5,1,1,5,2,2,5,3,3,5,4]); geo.computeVertexNormals();
      make(hydrant,geo,wear);
    }
  }
  return hydrant;
}
