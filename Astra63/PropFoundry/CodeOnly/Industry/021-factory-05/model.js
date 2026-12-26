import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.72,.64,1];

export function createProp(){
  const g = new THREE.Group(), pi=Math.PI, TAU=pi*2, V=THREE.Vector3;
  const mat=(name,color,metalness=.55,roughness=.45,more={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...more});
  const iron=mat('Blued forged iron',0x40555b,.64), edge=mat('Burnished steel',0x839094,.71,.36);
  const shade=mat('Recessed blackened steel',0x243136), head=mat('Hammered rivets',0x9b9690,.66);
  const bronze=mat('Bronze trunnion bushings',0xc38a43,.7,.33), green=mat('Deep green gearbox enamel',0x22605c,.48);
  const wheel=mat('Oxblood handwheel enamel',0xb2492e,.45,.35), wood=mat('Turned beech',0xc58342,.07);
  const shell=mat('Red oxide painted plate',0xad5237,.36,.59,{vertexColors:true});
  const clay=mat('Heat scorched refractory',0xe6bb8c,.03,.9,{vertexColors:true});
  const melt=mat('Molten iron',0xffffff,.1,.33,{vertexColors:true,emissive:0xff4a04,emissiveIntensity:.44});
  const slag=mat('Dark surface dross',0x783421,.26,.83,{emissive:0x732000});
  const mesh=(geo,m,x=0,y=0,z=0)=>{
    const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); g.add(o); return o;
  };
  function box(m,x,y,z,w,h,d,b=.006){return mesh(new RoundedBoxGeometry(w,h,d,1,b),m,x,y,z)}
  function pin(m,x,y,z,r,len,axis='x',n=24,end=r){
    const o=mesh(new THREE.CylinderGeometry(end,r,len,n),m,x,y,z);
    if(axis==='x')o.rotation.z=-pi/2;
    if(axis==='z')o.rotation.x=pi/2;
    return o;
  }
  function torus(m,x,y,z,r,t,axis='x',n=40){
    const o=mesh(new THREE.TorusGeometry(r,t,8,n),m,x,y,z);
    if(axis==='x')o.rotation.y=pi/2;
    if(axis==='y')o.rotation.x=pi/2;
    return o;
  }
  function plate(m,shape,depth,z=0){
    return mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelThickness:.005,bevelSize:.005,bevelSegments:2,curveSegments:16}),m,0,0,z-depth/2);
  }
  // Ring sections are traced outside up, then in over the pouring lip.
  const seg=96;
  function skin(m,sections){
    const xyz=[],idx=[],colors=[];
    sections.forEach(([r,y,flare=0,tone=1],j)=>{
      for(let i=0;i<seg;i++){
        const a=i*TAU/seg;
        const spout=Math.pow(Math.max(0,Math.cos(a+.86)),26);
        const R=r+.235*flare*spout;
        const w= .44+.29*Math.sin(5*a+1.4*j)+.16*Math.sin(17*a+j*.25)+.09*Math.sin(i*77+j*111);
        const grime=m===clay?.38:.17, v=tone*(1+grime*w)*(.94+.06*Math.cos(i*i*2.46+j*.32));
        xyz.push(R*Math.sin(a),y-(.037+Math.cos(a+.86)*.009)*flare*spout,R*Math.cos(a));
        colors.push(v,v*(1+.035*w),v*(1+.065*w));
        if(j){
          const k=(j-1)*seg+i, l=(j-1)*seg+(i+1)%seg;
          idx.push(k,l,k+seg,l,l+seg,k+seg);
        }
      }
    });
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(idx); geo.computeVertexNormals(); mesh(geo,m);
  }
  pin(shade,0,.036,0,.325,.072,'y',56,.348);
  skin(shell,[[.337,.05,0,.47],[.349,.098,0,.72],[.36,.18],[.378,.31],[.396,.44,0,.82],
    [.412,.557,0,.6],[.428,.67],[.442,.767,.06,.87],[.451,.813,.25,.68],[.46,.89,.77,.48]]);
  skin(iron,[[.334,.017],[.355,.033],[.364,.109],[.354,.118]]);
  torus(edge,0,.037,0,.355,.008,'y',56);
  skin(iron,[[.393,.441],[.408,.443],[.426,.596],[.421,.605]]);
  for(const [r,y] of [[.409,.451],[.425,.596]])torus(edge,0,y,0,r,.007,'y',64);
  skin(iron,[[.442,.775,.073],[.456,.785,.1],[.476,.889,.86],[.468,.91,1]]);
  skin(edge,[[.465,.883,.85],[.485,.89,.89],[.484,.913,1],[.473,.922,1],[.436,.922,1]]);
  skin(clay,[[.463,.916,1,.44],[.453,.937,1,.92],[.405,.938,.97,.92],[.394,.923,.89,.65],
    [.385,.889,.61,.34],[.38,.842,.15,.22],[.374,.785,0,.56],[.37,.75,0,.9]]);
  for(let i=0;i<20;i++){
    const a=(i+.5)*TAU/20;
    for(const [r,y] of [[.359,.078],[.417,.524],[.467,.84]]){
      if(y>.8&&Math.cos(a+.86)>.86)continue;
      const cap=mesh(new THREE.SphereGeometry(y===.524?.019:.014,9,6),head,r*Math.sin(a),y,r*Math.cos(a));
      cap.rotation.y=a; cap.scale.z=.64;
    }
  }
  // A glowing pour with rolling convection bands and floating rafts of scale.
  const points=[0,.832,0], cols=[1,.68,.09], indices=[];
  const N=80, rows=19;
  for(let j=1;j<=rows;j++)for(let i=0;i<N;i++){
    const a=i*TAU/N, t=j/rows, r=t*.41;
    const x=r*Math.sin(a), z=r*Math.cos(a);
    const f=Math.sin(24*x+3*Math.cos(14*z+8*x)+8*t)+.7*Math.sin(41*z+19*x+6*t);
    const value=Math.max(.02,.51-.44*t*t+.25*f);
    points.push(x,.832+f*.0017,z); cols.push(1,value,.025+value**3*.24);
    const k=(j-1)*N+i+1,l=(j-1)*N+(i+1)%N+1;
    if(j===1)indices.push(0,k,l);
    else indices.push(k-N,k,l,l,l-N,k-N);
  }
  const surface=new THREE.BufferGeometry();
  surface.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  surface.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  surface.setIndex(indices);surface.computeVertexNormals();mesh(surface,melt);
  for(let i=0;i<14;i++){
    const a=i*2.39,r=.315+.037*Math.sin(i*12.1);
    const flake=mesh(new THREE.DodecahedronGeometry(.027+.013*Math.sin(i*3.91)),slag,r*Math.sin(a),.832,r*Math.cos(a));
    flake.scale.set(1.8,.21,.58);flake.rotation.y=a;
  }
  // One continuous bent lifting strap, shoulder plates and oval hoist eye.
  const bail=new THREE.Shape();
  bail.moveTo(-.578,.516);bail.lineTo(-.578,1.214);
  bail.bezierCurveTo(-.578,1.45,-.226,1.566,0,1.566);
  bail.bezierCurveTo(.226,1.566,.578,1.45,.578,1.214);
  bail.lineTo(.578,.516);bail.lineTo(.522,.516);bail.lineTo(.522,1.214);
  bail.bezierCurveTo(.522,1.407,.2,1.51,0,1.51);
  bail.bezierCurveTo(-.2,1.51,-.522,1.407,-.522,1.214);
  bail.lineTo(-.522,.516);bail.closePath(); plate(iron,bail,.097);
  const eye=new THREE.Shape(), hole=new THREE.Path();
  eye.absellipse(0,1.65,.111,.137,0,TAU,false);
  hole.absellipse(0,1.663,.064,.082,0,TAU,true);
  eye.holes.push(hole);plate(edge,eye,.059);
  box(iron,0,1.54,0,.227,.092,.136,.018);
  for(const x of [-.078,.078])pin(bronze,x,1.54,0,.019,.15,'z',8);
  for(const s of [-1,1]){
    box(iron,s*.416,.521,0,.066,.244,.236,.025);
    for(const y of [.431,.613])for(const z of [-.084,.084])pin(head,s*.452,y,z,.017,.018,'x',6);
    pin(shade,s*.465,.522,0,.112,.061);
    pin(edge,s*.502,.522,0,.069,.092);
    pin(iron,s*.551,.522,0,.102,.085);
    pin(bronze,s*.597,.522,0,.075,.021);
    pin(shade,s*.619,.522,0,.052,.034,'x',8);
    pin(edge,s*.639,.522,0,.029,.015);
    box(iron,s*.553,.677,0,.074,.209,.116,.011);
    for(const y of [.653,.738])pin(head,s*.553,y,0,.014,.13,'z',10);
  }
  // The small worm housing offsets the crank from the ladle's main axle.
  pin(green,.671,.522,0,.145,.101,'x',36);
  pin(edge,.721,.522,0,.138,.016,'x',36);
  pin(green,.734,.522,0,.118,.015,'x',36);
  box(green,.679,.653,0,.141,.132,.218,.026);
  for(let i=0;i<7;i++) {
    const a=(i+.5)*TAU/7;
    pin(bronze,.743,.522+.099*Math.cos(a),.099*Math.sin(a),.012,.015,'x',6);
  }
  pin(bronze,.756,.645,0,.064,.044);pin(shade,.795,.645,0,.036,.092);
  pin(wheel,.843,.645,0,.055,.066);pin(bronze,.88,.645,0,.032,.024,'x',6);
  torus(wheel,.845,.645,0,.239,.019,'x',52);
  for(let i=0;i<5;i++){
    const a=i*TAU/5-.48;
    const spoke=box(wheel,.844,.645+.135*Math.cos(a),.135*Math.sin(a),.022,.202,.028);
    spoke.rotation.x=a;
  }
  const yy=.645+.239*Math.cos(-.48),zz=.239*Math.sin(-.48);
  pin(bronze,.861,yy,zz,.024,.053);
  pin(wood,.946,yy,zz,.021,.122,'x',18,.028);
  pin(bronze,1.01,yy,zz,.025,.012);
  const centre=new THREE.Box3().setFromObject(g,true).getCenter(new V());
  const batches=new Map();
  for(const o of [...g.children]){
    o.position.x-=centre.x;o.position.z-=centre.z;o.updateMatrix();
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    geo.applyMatrix4(o.matrix);geo.deleteAttribute('uv');
    if(!o.material.vertexColors)geo.deleteAttribute('color');
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(geo);g.remove(o);
  }
  for(const [m,list] of batches)mesh(mergeGeometries(list),m);
  return g;
}
