import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[-.53,1.55,.69];

export function createProp() {
  // The face of the gauge is drawn in millimetres in the local XY plane.
  const root=new THREE.Group(),pi=Math.PI,V=THREE.Vector3;
  root.rotation.x=-pi/2;
  root.scale.setScalar(.001);
  root.position.z=-.011;
  const material=(name,color,metalness=.69,roughness=.32)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const brass=material('Rolled cartridge brass',0xd6a456);
  const amber=material('Patinated brass recesses',0x87532c,.57,.46);
  const bright=material('Hand polished brass edges',0xf2c779,.74,.24);
  const bronze=material('Bronze thumb screws',0xb67735,.7,.34);
  const dark=material('Blued tool steel',0x283e49,.6,.31);
  const ink=material('Blackened screw slots',0x271911,.21,.48);
  const steel=material('Hardened steel contact faces',0x9babad,.77,.29);
  const enamel=material('Deep teal enamel inlay',0x175251,.42,.38);
  const ruby=material('Red index enamel',0xa82415,.24,.35);
  let seed=287;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function engraved(name,w,h,fill,scribe){
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    const g=c.getContext('2d');
    g.fillStyle=fill;g.fillRect(0,0,w,h);
    for(let i=0;i<4*h;i++){
      g.fillStyle=random()<.5?'rgba(255,224,169,.16)':'rgba(100,54,11,.12)';
      g.fillRect(random()*w,random()*h,random()*w*.42,random()*1.6+.25);
    }
    for(let i=0;i<h*2;i++){
      g.fillStyle='rgba(86,49,14,.24)';g.fillRect(random()*w,random()*h,1+random()*3,1+random()*2);
    }
    scribe(g,w,h);
    const tex=new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
    const m=material(name,0xffffff,.52,.41);
    m.map=tex;return m;
  }
  const main=engraved('Engraved millimetre graduation',3630,180,'#e5b869',(c,w,h)=>{
    c.fillStyle='#43270f';c.textAlign='center';c.font='bold 62px Georgia, serif';
    for(let i=0;i<=170;i++){
      const x=166+i*20,d=i%10===0?98:i%5===0?75:41;
      c.fillRect(x-(i%5===0?3:2),h-d,i%5===0?6:4,d);
      if(i%10===0)c.fillText(String(i/10),x,63);
    }
  });
  const reverse=engraved('Fractional inch graduation',3630,180,'#d7a75e',(c,w,h)=>{
    c.fillStyle='#462b1b';c.textAlign='center';c.font='bold 68px Georgia, serif';
    for(let i=0;i<=110;i++){
      const x=w-55-i*31.75,d=i%16===0?84:i%8===0?65:i%4===0?51:i%2===0?39:26;
      c.fillRect(x-2,0,5,d);
      if(i%16===0)c.fillText(String(i/16),x,155);
    }
  });
  const vernier=engraved('Silvered vernier scale',920,152,'#eedcb3',(c,w,h)=>{
    c.textAlign='center';c.font='bold 65px Georgia, serif';
    for(let j=0;j<=20;j++){
      const x=81+j*37.9;
      c.fillStyle=j===0?'#a72614':'#292117';
      c.fillRect(x-4,0,8,j%5===0?80:45);
      if(j%5===0)c.fillText(String(j/2),x,145);
    }
  });
  function add(g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;
  }
  const box=(m,x,y,z,w,h,d,r=.3)=>add(
    r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  const face=(m,x,y,z,w,h)=>add(new THREE.PlaneGeometry(w,h),m,x,y,z);
  function rod(m,a,b,r,s=r,n=20){
    const c=new V(...a),v=new V(...b).sub(c);c.addScaledVector(v,.5);
    const o=add(new THREE.CylinderGeometry(s,r,v.length(),n),m,c.x,c.y,c.z);
    o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o;
  }
  const disk=(m,x,y,z,r,h,n)=>rod(m,[x,y,z-h/2],[x,y,z+h/2],r,r,n);
  const ring=(m,x,y,z,r,d)=>add(new THREE.TorusGeometry(r,d,6,32),m,x,y,z);
  function screw(x,y,z,r,a){
    disk(amber,x,y,z,r*1.15,.6);
    disk(dark,x,y,z+.48,r,.76);
    disk(steel,x,y,z+.86,r*.8,.23);
    box(ink,x,y,z+1.02,r*1.33,r*.22,.13,.05).rotation.z=a;
  }
  function makePlate(m,profile,z,d,b=.38){
    const shape=Array.isArray(profile)?new THREE.Shape(profile.map(([x,y])=>new THREE.Vector2(x,y))):profile;
    return add(new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelThickness:b,
      bevelSize:b,bevelSegments:2,curveSegments:8}),m,0,0,z+b);
  }
  const rail=new THREE.Shape();
  rail.moveTo(-91,-10.3);rail.lineTo(98,-10.3);
  rail.bezierCurveTo(105,-10.3,110,-6.2,110,0);
  rail.bezierCurveTo(110,6.2,105,10.3,98,10.3);
  rail.lineTo(-91,10.3);rail.lineTo(-91,-10.3);
  const bore=new THREE.Path();bore.absarc(99,0,5.3,0,2*pi,true);
  rail.holes.push(bore);
  makePlate(brass,rail,2.1,5.9,.55);
  ring(amber,99,0,8,6.35,.85);ring(bright,99,0,8.27,5.8,.52);
  ring(bronze,99,0,2.05,6.25,.75);
  for(const [y,w] of [[-9.1,.5],[-1.8,.65],[9.45,.55]]){
    box(amber,1.5,y,8.04,179,w,.18,.06);
    box(bright,1.5,y+.49,8.05,179,.28,.2,.06);
  }
  face(main,1.5,4.2,8.08,181.5,9);
  face(reverse,1.5,-4.2,2.04,181.5,9).rotation.y=pi;
  box(amber,2,-5.55,8.06,178,4.75,.25,.12);
  box(enamel,2,-5.55,8.22,176.8,3.45,.17,.08);
  box(bright,1,-5.55,8.33,173,.38,.14,.05);
  for(const x of [-83,85])disk(brass,x,-5.55,8.4,1.18,.23);

  // Both jaws have a hollow ground throat and inset steel wear strips.
  for(const [x,s] of [[-86.5,-1],[-28.5,1]]){
    const t=n=>x+n*s;
    const toe=new THREE.Shape();
    toe.moveTo(t(.4),-6);toe.lineTo(t(.4),-15);
    toe.quadraticCurveTo(t(4.2),-17,t(1.7),-23);
    toe.lineTo(t(1.7),-57.1);toe.lineTo(t(5.3),-57.1);
    toe.lineTo(t(16.1),-30.3);toe.lineTo(t(21),-20.6);
    toe.lineTo(t(21),-6);toe.closePath();
    makePlate(brass,toe,1,8.9,.63);
    makePlate(steel,[[t(.33),-23.5],[t(1.82),-23.5],[t(1.82),-57.5],[t(.33),-57.5]],1.35,8.15,.22);
    const jaw=[[t(.36),9.3],[t(15.4),9.3],[t(13),22],[t(12.5),35],[t(9.5),34.9],[t(.36),19.6]];
    makePlate(brass,jaw,1.7,7.6,.46);
    makePlate(steel,[[t(11.8),22],[t(13.75),22],[t(13.75),35.2],[t(11.8),35.2]],1.95,7.1,.2);
    for(const z of [.89,9.9]){
      makePlate(amber,[[t(4.2),-21],[t(15.9),-21],[t(5),-47],[t(4.2),-46]],z,.25,.08);
      makePlate(bronze,[[t(5.1),-22.2],[t(14.1),-22.2],[t(5.6),-43.4]],z+.16,.22,.07);
    }
    rod(bright,[t(6.3),-23.2,10.3],[t(6.3),-36.8,10.3],.36,.2,8);
    screw(t(10.6),-17.3,9.88,1.9,s*.64);
    rod(amber,[t(4.9),19,9.33],[t(10.2),28,9.33],.36,.32,8);
  }
  // Fixed head and riveted bolster, tangent to the zero graduation.
  makePlate(brass,[[-107.4,-18],[-86.9,-18],[-86.9,16.2],[-102.3,16.2],[-107.4,8]],.3,10.3,.64);
  makePlate(bronze,[[-104.2,-12.8],[-90,-12.8],[-90,12.5],[-100,12.5],[-104.2,6]],10.53,.71,.25);
  for(const y of [-7,7]){
    screw(-97.7,y,11.2,2.75,y/10);
    screw(-97.7,y,.39,2,0);
  }
  box(bright,-90.5,0,11.26,.58,23,.32,.12);

  // Open bridge slides over the rule. The two strips meet at the reading line.
  box(amber,-3.6,.2,1.06,50.2,29.6,2.12,.75);
  box(brass,-4,-12.9,5.3,50,5.5,9.6,.68);
  box(brass,-4,13.1,5.3,50,5.7,9.6,.68);
  box(brass,-4,-8.6,10.1,50.1,16.7,3.75,.65);
  box(bronze,-4,13.1,10.1,50.1,5.85,3.9,.56);
  for(const x of [-26.1,18.1]){
    box(brass,x,5.3,10,5.9,18,3.5,.53);
    screw(x,5.6,11.7,1.86,x*.05);
    screw(x,13.1,12,1.56,x*.05);
    screw(x,-12.7,12,1.72,x*-.05);
  }
  box(amber,-4,-4.25,12.05,46.6,8.1,.42,.2);
  face(vernier,-4,-4.24,12.3,46,7.6);
  box(dark,-4,-12.7,12.1,35.3,4.1,.71,.22);
  for(let i=0;i<23;i++)
    box(bright,-19.4+i*1.4,-12.7,12.5,.64,3.45,.44,.2).rotation.z=-.27;
  makePlate(ruby,[[-21.24,-8.55],[-19.95,-10.18],[-18.68,-8.55]],12.05,.24,.07);

  // Knurl the drums with axial raised ribs, leaving smooth burnished rims.
  function drum(a,b,r,n,m){
    const xAxis=a[0]!==b[0];
    rod(m,a,b,r,r,32);
    for(let i=0;i<n;i++){
      const theta=2*pi*i/n,t=Math.cos(theta)*r,u=Math.sin(theta)*r;
      const offset=([x,y,z])=>xAxis?[x,y+t,z+u]:[x+t,y,z+u];
      rod(bright,offset(a),offset(b),.32,.32,6);
    }
    for(const [x,y,z] of [a,b]){
      const o=ring(bronze,x,y,z,r-.2,.6);
      if(xAxis)o.rotation.y=pi/2; else o.rotation.x=pi/2;
    }
  }
  rod(dark,[5,14,6],[5,22,6],2.4);
  rod(brass,[5,15,6],[5,18.3,6],4.3);
  drum([5,19.3,6],[5,24.6,6],5.65,22,bronze);
  rod(amber,[5,24.6,6],[5,25.5,6],4.75);
  rod(bright,[5,25.5,6],[5,25.8,6],3.95);
  // Fine feed screw, half nut and secondary locking shoe.
  box(bronze,47.5,-1.45,6,11.2,29.5,10,.86);
  box(brass,47.5,-1.45,11.1,10.8,29.1,2.2,.71);
  box(amber,47.5,.2,12.24,7.2,19,.45,.19);
  box(steel,47.5,0,12.51,5.2,15,.35,.15);
  for(const y of [-11.6,10.2])screw(47.5,y,12.2,1.7,.75);
  box(brass,47.5,-17.6,6,10.9,9.2,9.7,.89);
  box(brass,15,-18.5,6,10.2,8.4,9.6,.8);
  rod(dark,[12,-19,6],[58,-19,6],2.2);
  for(let x=22;x<41;x+=1.75)
    rod(steel,[x,-19,6],[x+.67,-19,6],2.47,2.66,12);
  drum([55,-19,6],[66,-19,6],5.2,21,bronze);
  rod(brass,[66,-19,6],[67,-19,6],4.9,4.3);
  rod(dark,[67,-19,6],[68.1,-19,6],2.85,2.65);
  return root;
}
