import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.585,.565,1];

// Fire-heated crate brand. The stamp is removable at the two iron clevises.
// Heating changes the iron temper and die colour, never the geometry or pose.
export function setState(root,active){
  const heated=Boolean(active);
  root.traverse(o=>{
    const finish=o.material?.userData?.temper;
    if(!finish)return;
    o.material.color.setHex(heated?finish.heated:finish.cold);
    o.material.emissive.setHex(heated?finish.glow:0);
  });
  root.userData.heated=heated;
}

export function createProp(){
  const root=new THREE.Group(),iron=new THREE.Group(),die=new THREE.Group(),stem=new THREE.Group();
  root.name='Harbour warehouse crate brand';iron.name='Branding iron';
  die.name='Removable anchor stamp';stem.name='Ash handle and forged shank';
  root.add(iron);iron.add(die,stem);
  const pi=Math.PI,tau=2*pi;
  // All measurements below are in millimetres. The raised die prints toward +Z.
  const batches=new Map([[die,new Map()],[stem,new Map()]]);
  function surface(name,color,metalness,roughness,vertexColors=false){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors});
  }
  function heated(mat,hot,emissive){
    mat.userData.temper={cold:mat.color.getHex(),heated:hot,glow:emissive};return mat;
  }
  const steel=surface('Oiled forged steel',0x5d6f73,.74,.32);
  const blued=surface('Blued shank',0x30414a,.67,.37);
  const bevel=surface('Honed steel highlights',0xabb9b8,.76,.29);
  const bronze=surface('Browned gunmetal fittings',0x8f4d2c,.67,.41);
  const brass=surface('Amber brass ferrules',0xd99a49,.74,.29);
  const light=surface('Rim of polished brass',0xf1c779,.73,.25);
  const groove=surface('Burnt turning lines',0x381e14,.04,.52);
  const wood=surface('Oiled and flame figured ash',0xb86432,.07,.36,true);
  const heat=heated(surface('Heat stained cast iron',0x435056,.64,.42,true),0x763528,0x240601);
  const soot=heated(surface('Blackened die bed',0x2f393c,.52,.48),0x672e23,0x3e0802);
  const copper=heated(surface('Copper coloured casting scale',0x9c5938,.71,.39),0xc85d2d,0x651405);
  const print=heated(surface('Burnished relief contact face',0xe1a459,.69,.32),0xffaa50,0xb52b05);
  function put(g,m,group=stem){
    const geo=g.index?g.toNonIndexed():g;geo.clearGroups();
    const b=batches.get(group);
    if(!b.has(m))b.set(m,[]);b.get(m).push(geo);
  }
  function press(s,z,t,b,m,group=die,n=5){
    const geo=new THREE.ExtrudeGeometry(s,{depth:t-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,
      bevelSegments:b>=1.5?3:1,curveSegments:n});
    geo.translate(0,0,z+b);
    const a=geo.attributes.position,uv=geo.attributes.uv,normal=geo.attributes.normal,c=[];
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),d=a.getZ(i);
      if(Math.abs(normal.getZ(i))>.5)uv.setXY(i,(x+68)/136,(y+40)/80);
      else uv.setXY(i,(x+y+108)/216,(d-z)/t);
      if(m===heat){
        const v=.84+.11*Math.sin(.1*x+.117*y)+.09*Math.cos(d*.37-x*.22);
        c.push(v*1.14,v,1.12*v);
      }
    }
    if(m===heat)geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    put(geo,m,group);
  }
  function shape(points,hole=false){
    const s=hole?new THREE.Path():new THREE.Shape();s.moveTo(...points[0]);
    for(let j=1;j<points.length;j++)s.lineTo(...points[j]);s.closePath();return s;
  }
  function oct(x,y,b,hole=false){
    return shape([[-x+b,-y],[x-b,-y],[x,-y+b],[x,y-b],[x-b,y],[-x+b,y],[-x,y-b],[-x,-y+b]],hole);
  }
  function tube(points,r,m,group=stem,sections=24){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    put(new THREE.TubeGeometry(path,sections,r,8,false),m,group);
  }
  function disk(x,y,z,r,t,m,dir='z',group=stem,N=20){
    const geo=new THREE.CylinderGeometry(r,r,t,N);
    if(dir==='z')geo.rotateX(pi/2);
    if(dir==='x')geo.rotateZ(-pi/2);
    geo.translate(x,y,z);put(geo,m,group);
  }
  // Scale at the nose and the thin bronze shoe wrapped around its backing block.
  press(oct(62,35.5,8),-21,18,2.45,heat);
  press(oct(64.2,37.3,9),-8.2,3.7,1.15,copper);
  press(oct(62.7,35.9,8),-5.1,5.1,1.45,soot);
  press(oct(56,29,6),-23.65,4.1,1.15,soot);
  const edge=oct(59,32.25,7.33);edge.holes.push(oct(55.15,28.42,5.49,true));
  // All the high points share one plane. A burn leaves an octagonal cartouche,
  // two compass stars and the anchor of the port in the middle.
  function letter(s){
    press(s,-.45,7.86,.55,copper,die,6);press(s,7.17,1.4,.28,print,die,6);
  }
  letter(edge);
  const anchor=new THREE.Shape();
  anchor.moveTo(-3.1,13);anchor.lineTo(-3.1,8.8);anchor.lineTo(-14,8.8);anchor.lineTo(-14,4.1);
  anchor.lineTo(-3.1,4.1);anchor.lineTo(-3.1,-13.9);
  anchor.bezierCurveTo(-8,-13,-14,-10.3,-16.8,-6.4);
  anchor.lineTo(-13.4,-5.3);anchor.lineTo(-23.8,.1);anchor.lineTo(-23.3,-11.8);anchor.lineTo(-20.4,-10.1);
  anchor.bezierCurveTo(-15.5,-16.5,-8.8,-19.7,-4.4,-20);
  anchor.lineTo(0,-24.5);anchor.lineTo(4.4,-20);
  anchor.bezierCurveTo(8.8,-19.7,15.5,-16.5,20.4,-10.1);
  anchor.lineTo(23.3,-11.8);anchor.lineTo(23.8,.1);anchor.lineTo(13.4,-5.3);
  anchor.lineTo(16.8,-6.4);anchor.bezierCurveTo(14,-10.3,8,-13,3.1,-13.9);
  anchor.lineTo(3.1,4.1);anchor.lineTo(14,4.1);anchor.lineTo(14,8.8);anchor.lineTo(3.1,8.8);
  anchor.lineTo(3.1,13);anchor.bezierCurveTo(10.4,16,7.4,24.8,0,24.8);
  anchor.bezierCurveTo(-7.4,24.8,-10.4,16,-3.1,13);anchor.closePath();
  const eye=new THREE.Path();eye.absarc(0,18.65,3.43,0,tau,false);anchor.holes.push(eye);
  letter(anchor);
  for(const side of [-1,1]){
    const star=[];
    for(let i=0;i<8;i++){
      const t=i*pi/4,r=i%2?4.68:10.4;
      star.push([39*side+r*Math.sin(t),1.38*r*Math.cos(t)]);
    }
    letter(shape(star));
    for(const y of [-20.3,20.3]){
      const stop=new THREE.Shape();stop.absarc(39*side,y,2.6,0,tau,false);letter(stop);
    }
    // Forged cheeks and pins; the pin heads clear the burning surface.
    for(const sideY of [-1,1]){
      const x=side*42;
      const ear=shape([[x-11,sideY*5],[x+11,sideY*5],[x+11,sideY*12],[x-11,sideY*12]]);
      press(ear,-42,22,1.35,heat);
      disk(x,sideY*14,-32,6,2.8,bronze,'y',die);
      disk(x,sideY*16,-32,4.4,2,bevel,'y',die,6);
    }
    disk(side*42,0,-32,3.7,32,steel,'y',die);
  }
  // The open spring fork conducts less heat up the shank than a solid socket.
  for(const sign of [-1,1]){
    const profile=new THREE.Shape();
    profile.moveTo(sign*49,-28);profile.lineTo(sign*49,-47);
    profile.bezierCurveTo(sign*48,-76,sign*12,-71,sign*8,-100);
    profile.lineTo(sign*1,-100);profile.lineTo(sign*1,-83);
    profile.bezierCurveTo(sign*6,-63,sign*38,-64,sign*38,-47);
    profile.lineTo(sign*38,-28);profile.closePath();
    const g=new THREE.ExtrudeGeometry(profile,{depth:7.4,bevelSize:1.35,bevelThickness:1.3,bevelSegments:2,curveSegments:8});
    g.translate(0,0,-3.7);g.rotateX(pi/2);
    const uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)+54)/108,(uv.getY(j)+110)/118);
    put(g,steel);
    tube([[sign*43.6,5,-39],[sign*42.7,5,-53],[sign*35,5,-62],
      [sign*19.5,5,-69.5],[sign*8,5,-83]],.88,blued);
  }
  function turn(profile,m,n=28){
    const heights=[];
    for(let i=0;i<profile.length;i++){
      const [x,r]=profile[i];
      if(i&&m===wood){
        const [x0,r0]=profile[i-1],steps=Math.ceil((x-x0)/5.5);
        for(let j=1;j<steps;j++)heights.push(new THREE.Vector2(r0+(r-r0)*j/steps,x0+(x-x0)*j/steps));
      }
      heights.push(new THREE.Vector2(r,x));
    }
    const g=new THREE.LatheGeometry(heights,n);
    if(m===wood){
      const colors=[];
      for(let k=0;k<=n;k++){
        for(const p of heights){
          const a=tau*k/n,u=p.y;
          const angle=a+.044*Math.sin(u*.076+.83*Math.cos(a*2))+.038*Math.cos(.036*u+a*4);
          const grain=Math.cos(angle*13+Math.sin(angle*5));
          const v=.89+.12*Math.sin(3*angle-u*.014)+.131*grain+.064*Math.cos(21*angle);
          const age=.94+.06*Math.cos((u-344)*.065);
          colors.push(v*age,v*v*age,.88*v*v*age);
        }
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    g.rotateX(-pi/2);put(g,m);
  }
  function collar(y,r,h,m,n=24){
    const b=Math.min(h*.3,.76);
    turn([[y,0],[y,r-b],[y+b,r],[y+h-b,r],[y+h,r-b],[y+h,0]],m,n);
  }
  turn([[83,0],[83,8.5],[87,12],[96,12],[100,11],[107,7],[131,7],[135,8.3],[139,8.3],[139,0]],blued);
  collar(87,12.5,3.2,bevel);collar(94,12.6,3.5,bronze);collar(134,9,4,steel);
  // A short twist in the square hot-forged shaft.
  const verts=[],indices=[],uv=[];
  const section=[[-4.4,-6.2],[4.4,-6.2],[6.2,-4.4],[6.2,4.4],[4.4,6.2],[-4.4,6.2],[-6.2,4.4],[-6.2,-4.4]];
  for(let j=0;j<8;j++){
    const start=verts.length/3;
    for(let i=0;i<=44;i++){
      const k=i/44,t=k*pi*1.5,z=-138-86*k;
      for(let f=0;f<2;f++){
        const [x,y]=section[(j+f)%8];
        verts.push(x*Math.cos(t)-y*Math.sin(t),y*Math.cos(t)+x*Math.sin(t),z);uv.push((j+f)/8,k);
      }
      const a=start+2*i;
      if(i<44)indices.push(a,a+2,a+1,a+1,a+2,a+3);
    }
  }
  const twist=new THREE.BufferGeometry();
  twist.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));twist.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  twist.setIndex(indices);twist.computeVertexNormals();put(twist,steel);
  collar(222,9.2,5,steel);
  turn([[226,0],[226,7.2],[245,7.2],[249,10.5],[253,10.5],[254,12.1],[258,12.1],[258,0]],blued);
  // Graduated ferrule, a coved waist and a generous rounded palm swell.
  turn([[254,0],[254,12.7],[257,14.4],[270,15.4],[274,16.2],[274,0]],brass);
  collar(256,15.3,3,light);collar(263,15.22,1.78,bronze);collar(270,16.7,3.85,light);
  turn([[272,0],[272,14],[274,16],[277,17.6],[281,18.1],[285,17.8],[292,15.6],
    [301,14.7],[315,15.8],[342,20.5],[359,22.7],[378,23.6],[392,23.15],[403,21.4],
    [410,18.3],[414,17.6],[418,18.6],[421,18.6],[424,16.9],[426,12],[426,0]],wood,48);
  for(const [y,r,h] of [[279,18.53,1.45],[283,18.35,1.72],[297,15.5,1.62],
    [404,21.48,1.79],[411,18.64,1.65],[419,18.99,1.38]])collar(y,r,h,groove,36);
  collar(280.4,18.64,2.5,brass,36);collar(425.45,13.42,2.85,brass);
  collar(428,8.2,2.66,bronze);collar(430,5.05,5.43,brass);
  const loop=new THREE.TorusGeometry(13,2.8,9,32);
  loop.rotateX(pi/2);loop.rotateZ(-.74);loop.translate(0,0,-446.65);put(loop,brass);
  for(const [group,collection] of batches){
    for(const [mat,geometries] of collection){
      const geometry=mergeGeometries(geometries,false);
      const mesh=new THREE.Mesh(geometry,mat);mesh.name=mat.name;group.add(mesh);
    }
  }
  // Rest the lower rear corner of the plate and the grip on the same tabletop.
  iron.scale.setScalar(.001);
  let lo=-.07,hi=0;
  for(let i=0;i<14;i++){
    const mid=(lo+hi)/2;iron.rotation.x=mid;iron.updateMatrixWorld(true);
    const headY=new THREE.Box3().setFromObject(die,true).min.y;
    const gripY=new THREE.Box3().setFromObject(stem,true).min.y;
    if(gripY<headY)lo=mid;else hi=mid;
  }
  const bounds=new THREE.Box3().setFromObject(iron,true),center=bounds.getCenter(new THREE.Vector3());
  iron.position.set(-center.x,-bounds.min.y,-center.z);
  setState(root,false);
  return root;
}
