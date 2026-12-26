import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 4 m along X, 4 m horizontal run at 30 degrees. Repeat at 4 m centers along X.
// The eave bears at z=+2, y=0. The upper bearing is at z=-2, y=4/sqrt(3).
// Coordinates (x,s,h) measure horizontal run uphill and height over this line.
export const view=[.78,.435,1];
const { PI,sin,cos }=Math;
const tau=2*PI;
const mix=(a,b,t)=>a+(b-a)*t;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const W=(x,s,h)=>V(x,s/Math.sqrt(3)+h,2-s);
const randomStream=seed=>()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;

// Hand-drawn lengthwise brush streaks. Modelling the reeds in overlapping
// handfuls keeps the silhouette while the finer fibers stay inside the map.
function grain(wood=false) {
  if(typeof document==='undefined') return null;
  const rand=randomStream(wood?7:316);
  const c=document.createElement('canvas');
  const width=c.width=wood?256:1024, height=c.height=wood?768:512;
  const ctx=c.getContext('2d');
  ctx.fillStyle=wood?'#b69075':'#efcd84';
  ctx.fillRect(0,0,width,height);
  ctx.lineCap='round';
  const tones=wood?['#6d442e','#926348','#debb8b','#ecc895','#75492c']:
      ['#b47938','#99602a','#fff1bb','#ffe188','#ecc464','#ffefaf'];
  for(let j=0;j<width*2.4;j++) {
    const x=rand()*width, y=rand()*(height+170)-170;
    const len=(.03+rand()*.91)*height;
    const weight=.5+rand()**2*(wood?12:4);
    const slant=(rand()-.5)*11;
    ctx.lineWidth=weight;
    ctx.strokeStyle=tones[Math.floor(tones.length*rand())];
    ctx.globalAlpha=wood?.13+rand()*.4:.25+rand()*.45;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+slant,y+len*.2,x+slant*.7,y+len*.85,x+slant*1.4,y+len);
    ctx.stroke();
  }
  for(let j=0;j<(wood?9:950);j++) {
    const x=rand()*width,y=rand()*height;
    ctx.globalAlpha=wood?.35:.57;
    ctx.beginPath();
    if(wood) ctx.ellipse(x,y,rand()*7+3,rand()*32+14,.09*(rand()-.5),0,tau);
    else {ctx.moveTo(x-1,y);ctx.lineTo(x+2,y-1);}
    ctx.lineWidth=wood?4:1.7;
    ctx.strokeStyle=wood?'#664025':'#ffe5a2';
    ctx.stroke();
  }
  const map=new THREE.CanvasTexture(c);
  map.name=wood?'Hewn oak | long grain':'Reeds | brushed stalks';
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

export function createProp() {
  const group=new THREE.Group();
  group.name='초가 경사 지붕';
  const rand=randomStream(26944);
  const between=(a,b)=>mix(a,b,rand());
  const materials=[];
  function batch(name,color,roughness,map=null) {
    const b={p:[],col:[],uv:[],ix:[],mat:new THREE.MeshStandardMaterial({
      name,color,roughness,map,vertexColors:true})};
    materials.push(b);
    return b;
  }
  const wood=batch('Weathered rafters | split chestnut',0xab6841,.74,grain(true));
  const reeds=batch('Autumn reeds | hand-laid thatch',0xdcb777,.81,grain());
  const loose=batch('Sundried straw | projecting ends',0xd79946,.84);
  const bind=batch('Oiled willow | roof battens',0x70402a,.63);
  const cord=batch('Twisted hemp | tie ropes',0xbd8144,.82);
  const cut=batch('Thatch | packed cut reeds',0xa36230,.84);
  function vertex(b,p,u,v,value) {
    b.p.push(p.x,p.y,p.z);
    b.uv.push(u,v);
    if(typeof value==='number') b.col.push(value,value,value);
    else b.col.push(...value);
  }
  function surface(b,n,m,place,shade=1,flip=false,texture=null) {
    const start=b.p.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const u=i/n,v=j/m,p=place(u,v,i,j);
      const tint=typeof shade==='function'?shade(u,v,i,j):shade;
      const uv=texture?texture(u,v,i,j):[u,v];
      vertex(b,p,uv[0],uv[1],tint);
      if(i<n && j<m) {
        const a=start+j*(n+1)+i,d=a+n+1;
        if(flip) b.ix.push(a,d,a+1,a+1,d,d+1);
        else b.ix.push(a,a+1,d,a+1,d+1,d);
      }
    }
  }
  function beam(x,s,h,width,run,depth,radius,tint) {
    const geo=new RoundedBoxGeometry(width,depth,run,1,radius);
    const position=geo.getAttribute('position'), normal=geo.getAttribute('normal');
    const offset=rand(),k=wood.p.length/3;
    for(let i=0;i<position.count;i++){
      const X=position.getX(i),Y=position.getY(i),Z=position.getZ(i);
      const end=Math.abs(run>width?normal.getZ(i):normal.getX(i))>.65;
      const u=((run>width?X:Z)+Y)*2.6+offset;
      const v=(end?Y*2:(run>width?-Z:X)*.4)+.5;
      vertex(wood,W(x+X,s-Z,h+Y),u,v,tint*(end?1.44:.97+.12*Y/depth));
      wood.ix.push(k+i);
    }
    geo.dispose();
  }
  const rafterX=[-5/3,-1,-1/3,1/3,1,5/3];
  for (const x of rafterX) beam(x,2,.078,.145,4,.156,.015,between(.89,1.23));
  for (const s of [.19,1.38,2.61,3.84]) beam(0,s,.211,4,.134,.117,.013,.76);
  for(let i=0;i<14;i++) beam((i+.5)*4/14-2,2.021,.298,4/14-.004,3.936,.069,.01,between(.63,.98));

  // Shallow undulations are periodic across X, including at the two end cuts.
  const wave=(x,s)=>.017*sin(PI*x+1.74*s)+.011*sin(1.5*PI*x-2.15*s)+.006*cos(7*PI*x+s);
  const first=(x,j)=>j*.8+(j===0?.044:.004)+(.019+.014*Math.min(1,j))*sin(2*PI*x+.87*j)
    +.014*sin(5.5*PI*x+j*1.38)+.009*cos(11*PI*x-j);
  const ripple=(x,j)=>.017*cos((17+j%2)*PI*.5*x+j*.57)+.009*sin(16.5*PI*x+2*j);
  for(let j=0;j<5;j++){
    const n=92;
    // Rounded butt ends sit proud of the previous layer. Each lap fades
    // back into the recessed bed before the following course begins.
    const profile=[
      [.066,j===0?.303:.385,.33],[.007,j===0?.361:.443,.36],
      [0,.51,.62],[.012,.587,.89],[.055,.627,1.16],
      [.164,.632,1.08],[.39,.572,.97],[.647,.526,.83],
      [.822,.475,.58],[1.02,.397,.43]
    ];
    const last=j===4?8:9;
    const border=(x,k)=>{
      const [ds,h]=profile[k];
      const s=j===4 && k===8?4:first(x,j)+ds;
      const r=ripple(x,j);
      return W(x,s,h+wave(x,s)+r);
    };
    const tone=(x,k)=>{
      const shift=.937+.09*sin(9*PI*x+1.14*j)+.065*cos(5*PI*x-3*j)+ripple(x,j)*2.7;
      const value=shift*profile[k][2]*[1.04,.97,1.01,.935,1][j];
      return [value,value*(.992+.035*sin(1.5*PI*x+j)),value*(1.05+.095*sin(3*PI*x+j))];
    };
    surface(reeds,n,last,(u,v,i,k)=>border(4*u-2,k),
      (u,v,i,k)=>tone(4*u-2,k),false,
      (u,v,i,k)=>[u*1.24+.28*j+.002*sin(9*u+k),[0,.042,.166,.226,.261,.348,.527,.725,.862,1][k]]);
    // Side cut of each course. Downward fibers run with the roof pitch.
    for(const x of [-2,2]) {
      const points=[0,1,2,3,4,5,6,7,8,9].slice(0,last+1).map(k=>border(x,k));
      const bottom=W(x,first(x,j)+.1,.336);
      const b=reeds.p.length/3;
      vertex(reeds,bottom,0,0,.48);
      for(let i=0;i<points.length;i++) {
        const p=points[i],s=2-p.z;
        vertex(reeds,p,(p.y-s/Math.sqrt(3))*.43,s+4*j,.66+.16*sin(i*.42));
        if(i) {
          if(x>0) reeds.ix.push(b,b+i+1,b+i);
          else reeds.ix.push(b,b+i,b+i+1);
        }
      }
      const end=points[last];
      vertex(reeds,W(x,2-end.z,.333),.15,1,.49);
      if(x>0) reeds.ix.push(b,b+last+2,b+last+1);
      else reeds.ix.push(b,b+last+1,b+last+2);
    }
    // Small raised flocks break up each lower edge and taper into the mat.
    for(let i=0;i<86;i++){
      const x=-1.966+(i+rand())*3.932/86;
      const y=first(x,j);
      const width=between(.008,.03), yaw=between(-.055,.055);
      const tip=Math.max(0,y-between(.004,j?.055:.025));
      const len=between(.24,.63),fall=between(.024,j?.105:.231);
      const tint=between(.64,1.16), bright=between(.88,1.21);
      const tuft=[
        [tip,.531-fall,.47],[y+.014,.602,.87],[y+.076,.646,1],
        [y+.156,.65,.91],[y+len,.658-.245*len,.02]
      ];
      surface(loose,1,4,(u,v,i,k)=>{
        const [s,h,r]=tuft[k];
        const X=Math.max(-1.999,Math.min(1.999,x+yaw*v+width*r*(u*2-1)));
        return W(X,s,h+wave(X,s)+ripple(X,j)+(u-.5)*width*.38);
      },(u,v,i,k)=>tint*[.44,.73,bright,.94,.82][k]*(.9+.11*u));
    }
  }
  // Packed reed bedding under the lapped outer coats.
  surface(cut,64,1,(u,v)=>W(4*u-2,.16,.324+.155*v), (u,v)=>.55+.31*v);
  surface(cut,92,1,(u,v)=>W(4*u-2,4,.313+.162*v+wave(u*4-2,4)*v+ripple(4*u-2,4)*v),
    (u,v)=>.64+.13*v,true);
  for(const x of [-2,2]) surface(reeds,22,1,(u,v)=>W(x,.067+u*3.933,.32+.075*v),.54,x<0,
    (u,v)=>[v*.05,u*2]);
  surface(cut,20,1,(u,v)=>W(4*u-2,.16+3.84*v,.325),.45,true);

  function tube(material,points,radius,n=7,twist=false) {
    const axes=[];
    let u=V(0,1,0);
    for(let j=0;j<points.length;j++) {
      const a=points[Math.max(j-1,0)],b=points[Math.min(j+1,points.length-1)];
      const tangent=material===bind&&(j===0||j===points.length-1)?V(1,0,0):b.clone().sub(a).normalize();
      const v=tangent.clone().cross(u).normalize();
      u=v.clone().cross(tangent);
      axes.push([u,v]);
    }
    surface(material,n,points.length-1,(s,t,i,j)=>{
      const [x,y]=axes[j];
      const a=tau*s;
      return points[j].clone().addScaledVector(x,radius*cos(a)).addScaledVector(y,radius*sin(a));
    },(s,t,i,j)=>twist?.89+.18*sin(3*tau*s+1.9*j):.87+.11*cos(3*tau*s+.4*j)+.055*sin(1.3*j));
  }
  const ties=[.193,1.792,3.377];
  const fit=(x,s)=>.65+wave(x,s)+.007*sin(2*PI*x+3*s);
  for(const s of ties) {
    const stations=Array.from({length:41},(_,i)=>{
      const x=-2+.1*i;
      return W(x,s,fit(x,s));
    });
    tube(bind,stations,.043,9);
    for(const sign of [-1,1]) {
      const x=sign*2;
      surface(wood,9,1,(u,v)=>W(x,s+.043*cos(u*tau)*v,fit(x,s)+.043*sin(u*tau)*v-.043/Math.sqrt(3)*cos(u*tau)*v),
        1.38,sign>0);
    }
  }
  for (const x of rafterX) {
    const stations=[W(x,.091,.226),W(x,.026,.254),W(x,.022,.408),W(x,.028,.578)];
    for(let j=0;j<5;j++) {
      const base=j*.8, crossed=j%2===0;
      for(const [delta,h] of [[.073,.648],[.134,.661],[.191,crossed?.716:.657],
        [.244,crossed?.702:.639],[.354,.619],[.56,.591],[.681,.586],[.735,.606],[.795,.633]]) {
        const s=base+delta+(j===0?.004:0);
        const X=x+.018*sin(tau*(delta-.19)/.8)*sin(PI*s*.5);
        stations.push(W(X,s,h+wave(X,s)));
      }
    }
    stations[stations.length-3]=W(x,3.882,.572);
    stations[stations.length-2]=W(x,3.978,.517);
    stations[stations.length-1]=W(x,3.978,.413);
    stations.push(W(x,3.941,.271));
    tube(cord,stations,.021,7,true);
    for(const s of ties) {
      for(const sign of [-1,1]) {
        const loop=Array.from({length:12},(_,j)=>{
          const a=-PI*.62+2.46*PI*j/11;
          return W(x+sign*(.029+.016*j/11),s+.054*sin(a),fit(x,s)+.054*cos(a)-.031*sin(a));
        });
        tube(cord,loop,.012,5,true);
      }
    }
  }
  for(const b of materials) {
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geom.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geom.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    geom.setIndex(b.ix);
    geom.computeVertexNormals();
    const mesh=new THREE.Mesh(geom,b.mat);
    mesh.name=b.mat.name;
    group.add(mesh);
  }
  return group;
}
