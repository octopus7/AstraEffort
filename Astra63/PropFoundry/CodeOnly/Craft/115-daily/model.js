import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 빈 나무 상자. Z is the long presentation face. The open top and both hand holes
// are navigable voids. Outside size including strap pins is 0.95 x 0.51 x 0.66 m.
export const view = [0.78, 1.19, 1];

function sawnOak(rand) {
  const canvas = document.createElement('canvas');
  const w=canvas.width=1024, h=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#f2e7d3'; c.fillRect(0,0,w,h);
  const eyes=[[166,84,26,12],[689,179,36,15],[352,303,20,9],[862,413,23,10],[486,470,26,13]];
  const grain=(x,y)=>{
    let v=y+4*Math.sin(x*.008+y*.042)+1.8*Math.sin(x*.023+y*.068)+.5*Math.sin(x*.06+y*.21);
    for(const [cx,cy,rx,ry] of eyes){
      const dy=v-cy;
      v+=1.5*ry*Math.tanh(dy*.35)*Math.exp(-Math.pow((x-cx)/(rx*1.8),2)-Math.pow(dy/(ry*2.3),2));
    }
    return v;
  };
  function stroke(l,r,y,size,color,dy=0) {
    c.beginPath();
    const steps=Math.ceil((r-l)/4);
    for(let i=0;i<=steps;i++){
      const t=i/steps,x=l+t*(r-l);
      c.lineTo(x,grain(x,y)+dy-size*(.5+.13*Math.sin(x*.036+y))*Math.sin(t*Math.PI));
    }
    for(let i=steps;i>=0;i--){
      const t=i/steps,x=l+t*(r-l); c.lineTo(x,grain(x,y)+dy+.5*size*Math.sin(t*Math.PI));
    }
    c.fillStyle=color; c.fill();
  }
  for(let y=-10;y<540;y+=4+rand()*13){
    stroke(-300,1500,y,5+rand()*14,rand()<.5?'#fff9d844':'#a45d2d27');
  }
  for(let i=0;i<370;i++){
    const x=-260+rand()*1260,y=rand()*h, len=24+rand()**2*520, t=rand();
    stroke(x,x+len,y,t*3.3+.35,'#fffaddaa',1.6);
    stroke(x,x+len,y,t*2.7+.4,t>.87?'#7e431a99':'#85441b54');
  }
  c.globalAlpha=.74;
  for(const [x,y,a,b] of eyes){
    c.save();c.translate(x,y);c.rotate(-.045);
    for(let j=5;j>0;j--){
      c.beginPath();c.ellipse(j*.85,0,a*j*.2,b*j*.2,0,0,2*Math.PI);
      c.fillStyle=['','#8d4925','#b57037','#d6a25d','#b2773e','#e7bf81'][j]; c.fill();
    }
    c.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const root=new THREE.Group(); root.name='빈 나무 상자';
  let seed=115;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const batches=new Map();
  function surface(name,roughness,metalness,map=null){
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
    batches.set(m,[]);return m;
  }
  const oak=surface('Warm sawn oak and worn end grain',.76,0,sawnOak(rand));
  const steel=surface('Blued iron corner bindings',.49,.55);
  const brass=surface('Old brass peened rivets',.36,.68);
  const half=Math.PI*.5;
  function add(g,mat,tint,pos,rot=[0,0,0],grade){
    if(g.index)g=g.toNonIndexed();
    const p=g.attributes.position, cs=[],base=new THREE.Color(tint);
    for(let i=0;i<p.count;i++){
      const k=grade?grade(p.getX(i),p.getY(i),p.getZ(i),i,g.attributes.normal):1;
      cs.push(base.r*k,base.g*k,base.b*k);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)));
    g.translate(...pos);batches.get(mat).push(g);
  }
  function board(l,h,d,pos,rot,tint,handle=false,cleat=false) {
    const b=.004, x=l/2-b, y=h/2-b;
    const s=new THREE.Shape();
    s.moveTo(-x+.005,-y);
    for(let edge of [-1,1]){
      const sx=-edge, sy=edge;
      if(!cleat){
        const chip=l*(rand()-.5)*.68;
        s.lineTo(sx*(chip-.04),sy*(y-.0015*rand()));
        s.lineTo(sx*(chip-.006),sy*(y-.004*rand()));
        s.lineTo(sx*chip,sy*(y-.006*rand()));
        s.lineTo(sx*(chip+.02),sy*y);
      }
      s.lineTo(sx*(x-.005),sy*y);s.lineTo(sx*x,sy*(y-.005));
      s.lineTo(sx*x,sy*(-y+.005));s.lineTo(sx*(x-.005),-sy*y);
    }
    if(handle){
      const hole=new THREE.Path();
      hole.absarc(.085,.003,.034,-half,half,false);
      hole.absarc(-.085,.003,.034,half,3*half,false);
      hole.closePath();s.holes.push(hole);
    }
    const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelSegments:2,bevelThickness:b,bevelSize:b,curveSegments:5});
    g.translate(0,0,-d/2+b);
    const uv=g.attributes.uv, u0=.48+(rand()-.5)*(.9-l*.87),v0=.21+rand()*.58;
    const flipped=rand()>.5?1:-1;
    add(g,oak,tint,pos,rot,(a,e,f,i,n)=>{
      const end=Math.abs(n.getX(i))>.92;
      uv.setXY(i,end?.5+f*.9:u0+a*.89*flipped,v0+1.74*(e+f*.67));
      const inner=f<0 && !cleat;
      return (.87+.19*e/y+.09*Math.sin(7*a+v0))* (end?.72:1)*(inner?.78:1)*
        (Math.abs(n.getZ(i))>.02&&Math.abs(n.getZ(i))<.99?1.26:1);
    });
  }
  const honey=[0xde9149,0xdc9247,0xffb965,0xeaa055,0xe5a160,0xf8b05e];
  const rim=[0, .168, .336];
  for(let i=0;i<5;i++){
    board(.847,.108,.036,[0,.022,(i-2)*.111],[-half,0,0],honey[(i+1)%4]);
  }
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const y=rim[i]+.081;
      board(.92,.162,.038,[0,y,.297*side],[0,side===1?0:Math.PI,0],honey[i+(side===1?0:3)]);
      board(.554,.162,.036,[.442*side,y,0],[0,side*half,0],honey[5-i],i===2);
    }
    for(const z of [-1,1]){
      board(.463,.064,.067,[.391*side,.272,z*.244],[0,z===1?0:Math.PI,half],0xc57c41,false,true);
    }
  }
  // Folded L section straps. Rounded front of each pin sits in a separate washer.
  function pin(pos,axis,r=.012,ornate=true){
    const rot=axis[0]?[0,0,-half*axis[0]]:[half*axis[2],0,0];
    function tip(rad1,rad2,depth,lift,m,c){
      add(new THREE.CylinderGeometry(rad1,rad2,depth,10),m,c,pos.map((v,i)=>v+axis[i]*lift),rot);
    }
    tip(r*1.11,r*1.22,.0025,.001,steel,0x283234);
    tip(.78*r,r,.005,.004,ornate?brass:steel,ornate?0xe9b866:0x87867d);
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
    for(const y of [.076,.422]){
      const s=new THREE.Shape();
      const section=[[.319,.315],[.451,.315],[.459,.307],[.459,.183],[.466,.183],[.466,.308],[.463,.316],[.453,.322],[.319,.322]];
      section.forEach(([x,z],i)=>s[i?'lineTo':'moveTo'](sx*x,sz*z));
      s.closePath();
      const g=new THREE.ExtrudeGeometry(s,{depth:.067,bevelSegments:2,bevelSize:.0018,bevelThickness:.002});
      g.translate(0,0,-.0335);
      add(g,steel,0x546068,[0,y,0],[-half,0,0],(a,b,z)=>.84+.27*z/.034+.13*Math.cos((a+b)*42));
      for(const delta of [0,.064]){
        pin([sx*(.346+delta),y,.324*sz],[0,0,sz],.011);
        pin([sx*.468,y,(.21+delta)*sz],[sx,0,0],.011);
      }
    }
    for(const y of [.215,.284]){
      pin([.393*sx,y,.316*sz],[0,0,sz],.008,false);
      pin([.46*sx,y,.242*sz],[sx,0,0],.008,false);
    }
  }
  for(const [m,parts] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(parts),m);mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
