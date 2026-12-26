import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Straight 4 m park railing. Flush rail ends at x = +/-2, centred on z = 0.
// Post soles at y = 0, upper rail at y = 1.01, 240 mm picket spacing.
export const view=[.505,.271,1];

export function createProp(){
  const railing=new THREE.Group();
  const pi=Math.PI;
  function finish(name,color,metalness=.47,roughness=.43){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true});
  }
  const foot=finish('Oxidised cast iron shoes',0x2e484d,.55,.51);
  const green=finish('Bottle green enamel',0x285551);
  const green2=finish('Sea green raised borders',0x4b8076);
  const rod=finish('Painted iron balusters',0x345f5d);
  const brass=finish('Worn bronze bindings',0xb77a42,.68,.37);
  const gilt=finish('Gilded cast details',0xe6b668,.7,.34);
  const copper=finish('Verdigris cap leaves',0x588677,.57,.46);
  function add(geo,mat,x=0,y=0,z=0){
    const pos=geo.attributes.position, normal=geo.attributes.normal;
    const colors=[];
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i)+x,v=pos.getY(i)+y,w=pos.getZ(i)+z;
      const blooms=Math.sin(17*u+43*v+9*w)*.034+.044*Math.cos(59*v-12*u);
      const wear=Math.max(normal.getY(i),0)*.13;
      const k=.98+wear+blooms-Math.max(0,.23-v)*.84;
      colors.push(k,k+.03*blooms,k-.034*wear);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const m=new THREE.Mesh(geo,mat);
    m.position.set(x,y,z);railing.add(m);return m;
  }
  function cast(x,y,w,h,d,m,r=.006,z=0){
    add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  }
  function ball(x,y,z,rx,ry,rz,mat,n=10){
    add(new THREE.SphereGeometry(1,n,5).scale(rx,ry,rz),mat,x,y,z);
  }
  function turning(x,y,profile,mat,n=10,depth=1){
    const g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    add(g.scale(1,1,depth),mat,x,y,0);
  }
  // Flat cut ends on the rolled rails allow adjacent sections to meet.
  function rail(y,width,depth,m){
    const a=width/2,b=depth/2,r=Math.min(a*.44,.008);
    const points=[[b-r,-a],[b,-a+r],[b,a-r],[b-r,a],[-b+r,a],[-b,a-r],[-b,-a+r],[-b+r,-a]];
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:4,bevelEnabled:false});
    g.rotateY(pi/2);add(g,m,-2,y,0);
  }
  // The cast spandrels and flaring leaflets share a bevelled elliptical section.
  function branch(path,depth,m,n){
    const curve=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.47);
    const xyz=[],idx=[];
    for(let i=0;i<=n;i++){
      const p=curve.getPoint(i/n), t=curve.getTangent(i/n);
      const a=.5*p.z/Math.hypot(t.x,t.y);
      for(let j=0;j<6;j++){
        const theta=2*pi*j/6, c=Math.cos(theta);
        xyz.push(p.x-t.y*a*c,p.y+t.x*a*c,depth*Math.sin(theta)*.57);
        if(i<n){
          const j0=6*i+j,j1=6*i+(j+1)%6;
          idx.push(j0,j1,j1+6,j1+6,j0+6,j0);
        }
      }
    }
    for(let i=1;i<5;i++)idx.push(0,i+1,i,6*n,i+6*n,i+6*n+1);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setIndex(idx);g.computeVertexNormals();add(g,m);
  }
  function standard(x,main){
    const r=main?1:.742,base=.212*r;
    cast(x,.023,base,.046,base,foot,.009);
    cast(x,.061,base*.88,.036,base*.88,green2);
    cast(x,.149,base*.72,.16,base*.72,green);
    cast(x,.23,base*.83,.045,base*.83,green2);
    cast(x,.263,base*.66,.022,base*.66,brass);
    cast(x,.628,base*.58,.735,base*.58,green,.011);
    for(const side of [-1,1]){
      for(const k of [-1,1]){
        add(new THREE.CylinderGeometry(.012*r,.014*r,.687,8),green2,x+side*.052*r,.622,k*.052*r);
      }
      cast(x,.624,.049*r,.565,.012,rod,.005,side*.06*r);
      for(const y of [.371,.88])ball(x,y,side*.068*r,.013*r,.022,.01,brass,8);
      ball(x,.156,side*.084*r,.02*r,.02*r,.013,brass,8);
    }
    cast(x,.97,.155*r,.054,.155*r,brass);
    cast(x,1.026,.173*r,.091,.173*r,green);
    cast(x,1.08,.211*r,.038,.211*r,green2,.009);
    cast(x,1.112,.18*r,.034,.18*r,green);
    turning(x,1.126,[[.081,0],[.079,.024],[.054,.049],[.052,.075],[.085,.102],[.089,.128],[.052,.152],[0,.159]]
      .map(([rad,h])=>[r*rad,r*h]),green,14);
    turning(x,1.126,[[.079,.087],[.093,.097],[.092,.113],[.085,.118]].map(([rad,h])=>[r*rad,r*h]),brass,14);
    if(main){
      // Pine-cone crown held in a cup of folded, weathered copper leaves.
      turning(x,1.235,[[.042,0],[.078,.053],[.074,.12],[.05,.166],[0,.218]],brass,16);
      for(let j=0;j<8;j++){
        const a=j*pi/4;
        ball(x+Math.sin(a)*.065,1.283,Math.cos(a)*.065,.026,.059,.026,copper,8);
        ball(x+Math.sin(a)*.053,1.365,Math.cos(a)*.053,.018,.045,.018,gilt,8);
      }
      ball(x,1.445,0,.013,.016,.013,gilt,8);
    }else ball(x,1.261,0,.054,.061,.054,brass,12);
  }
  rail(.145,.077,.069,green);rail(.18,.016,.084,green2);
  rail(1.007,.062,.082,green);rail(1.041,.019,.095,green2);
  rail(.978,.013,.086,rod);
  standard(-1.92,false);standard(0,true);standard(1.92,false);
  for(let i=-7;i<=7;i++){
    if(i===0)continue;
    const x=.24*i, high=i%2===0;
    turning(x,.175,[[.046,0],[.038,.042],[.024,.075],[.018,.11],[.018,.474],[.026,.511],
      [.026,.541],[.017,.585],[.017,.77],[.031,.806]],rod,8);
    turning(x,.67,[[.02,0],[.032,.007],[.032,.033],[.025,.043]],high?brass:green2,8);
    turning(x,1.046,[[.045,0],[.043,.019],[.024,.042],[.021,.067],[.032,.078],[.03,.095]],green,10);
    if(high){
      // Lily finials stand proud of a lower row of ball-ended pickets.
      for(const sign of [-1,1]) {
        branch([[x,1.116,.019],[x+.044*sign,1.143,.021],[x+.068*sign,1.188,.031],
          [x+.055*sign,1.217,.009]],.027,green2,8);
      }
      turning(x,1.119,[[.022,0],[.043,.079],[.04,.107],[0,.193]],green,8,.65);
      for(const s of [-1,1])ball(x,1.21,s*.024,.014,.05,.008,copper,8);
      turning(x,1.106,[[.026,0],[.037,.005],[.037,.028],[.022,.036]],brass,8);
    }else{
      ball(x,1.146,0,.04,.044,.04,brass);
      ball(x,1.186,0,.015,.014,.015,gilt,8);
    }
  }
  for(let i=-8;i<8;i++){
    const center=(i+.5)*.24;
    for(const side of [-1,1]){
      const end=center+side*.12;
      branch([[end,.703,.03],[end-.011*side,.794,.021],[end-.054*side,.886,.026],
        [center,.964,.036],[center,.99,.035]],.035,green2,11);
    }
    // A pendant bronze bead and cast circlet hang from the crown of each arch.
    add(new THREE.TorusGeometry(.053,.012,6,14),green,center,.806,0);
    branch([[center,.966,.027],[center,.854,.024],[center,.822,.038]],.024,green,5);
    ball(center,.811,0,.02,.027,.018,brass,8);
  }
  return railing;
}
