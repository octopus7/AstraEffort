import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.82,.51,1];

export function createProp(){
  const hat=new THREE.Group(), batches=new Map();
  hat.name='Riveted pit cap with lamp slide';
  const V=THREE.Vector3, pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos;
  function put(g,m,p=null){
    if(p)g.translate(p.x,p.y,p.z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function mat(name,color,roughness,metalness=0,parameters={}){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,...parameters});
  }
  // Vegetable-tanned hide, unevenly darkened with oil and coal dust.
  let seed=8621;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  const hide=document.createElement('canvas');
  hide.width=1024;hide.height=512;
  const c=hide.getContext('2d');
  c.fillStyle='#e9dac7';c.fillRect(0,0,1024,512);
  for(let i=0;i<1700;i++){
    const x=random()*1024,y=random()*512,r=4+random()**2*65;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,i%4===0?'#2816182a':i%2?'#612c1417':'#fff9cc4a');
    g.addColorStop(1,'#9a563f00');c.fillStyle=g;
    c.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<1200;i++){
    const x=random()*1024,y=random()*512;
    c.strokeStyle=i%3?'#f5d3a535':'#3f1b1122';
    c.lineWidth=.4+random();c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+random()*6,y+4,x+5+random()*21,y-8+random()*16);c.stroke();
  }
  const grain=c.getImageData(0,0,1024,512);
  for(let i=0;i<grain.data.length;i+=4){
    const noise=(random()-.5)*39;
    for(let j=0;j<3;j++)grain.data[i+j]+=noise;
  }
  c.putImageData(grain,0,0);
  const texture=new THREE.CanvasTexture(hide);
  texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=4;
  const leather=(name,color,rough=.55)=>mat(name,color,rough,.02,{map:texture,bumpMap:texture,bumpScale:.34});
  const crown=[leather('Chestnut boiled leather',0x964c2c),leather('Oil tanned leather',0x88462e)];
  const lining=leather('Soot stained cotton lining',0x4a3028,.95);
  const band=leather('Burnished dark oxhide',0x603021,.42);
  const edge=leather('Waxed binding',0x422520,.46);
  const roll=leather('Russet piping',0x82442c,.41);
  const peak=leather('Weathered leather peak',0x884326,.42);
  const seam=mat('Buff waxed flax stitches',0xd49b62,.75);
  const light=mat('Worn brass rivets',0xe6ab59,.3,.74);
  const bronze=mat('Stamped brass',0xbc7a37,.39,.69);
  const plate=mat('Blued steel lamp socket',0x3a5154,.38,.57);
  const dark=mat('Eyelet interior',0x1e1b1b,.8,.09);
  const axis=new V(0,1,0),forward=new V(0,0,1);
  function facing(g,p,n,m){
    put(g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(forward,n.clone().normalize())),m,p);
  }
  function stud(p,n,r,m=light){
    facing(new THREE.SphereGeometry(r,12,6).scale(1,1,.54),p,n,m);
  }
  function thread(m,a,b,r=.47,sides=5){
    const d=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(r,r,d.length(),sides,1,true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(axis,d.normalize()));
    put(g,m,a.clone().lerp(b,.5));
  }
  function cord(m,p,r,n,s=6){
    const path=Array.from({length:n+1},(_,i)=>p(i/n));
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),n,r,s),m);
  }
  function stitches(path,n,r){
    for(let i=0;i<n;i++)thread(seam,path((i+.11)/n),path((i+.79)/n),r);
  }
  function surface(m,n,h,fn,reverse=false,uvScale=1,uvOffset=0){
    const pos=[],uv=[],idx=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/h,p=fn(u,v);
      pos.push(...p.toArray());uv.push(u*uvScale+uvOffset,v);
      if(i<n&&j<h){
        const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;
        if(reverse)idx.push(a,d,b,d,e,b);else idx.push(a,b,d,b,e,d);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
    g.computeVertexNormals();put(g,m);
  }

  // Eight individually cut gores. The back hangs lower than the front.
  function lower(a){return 11+8*cos(a)+2*cos(2*a)}
  function dome(a,t,d=0){
    const elevation=t*pi/2, s=sin(elevation), low=lower(a);
    const flute=.019*cos(8*a)*sin(pi*t)**2;
    const dents=.028*cos(5*a+.7+2*t)*sin(pi*t)**2+.012*cos(17*a-10*t)*sin(pi*t)**4;
    const rr=Math.pow(Math.max(0,cos(elevation)),.83)*(1+.034*sin(pi*t)+flute+dents);
    const x=(96*rr+d*cos(elevation))*sin(a)+1.8*s*s;
    const y=low+(138-low)*s+s*d+sin(2*pi*t)*sin(3*a+1)*1.3;
    const z=(115*rr+d*cos(elevation))*cos(a)-9*s*s;
    return new V(x,y,z);
  }
  for(let i=0;i<8;i++){
    const a=(i-.5)*pi/4;
    surface(crown[i%2],10,23,(u,v)=>dome(a+u*pi/4,v),false,.32,i*.071);
    cord(roll,u=>dome(a,u*.98,.6),1.58,21);
    stitches(u=>{
      const t=.135+.80*u;
      return dome(a+.034/(cos(t*pi*.5)**.82),t,.29);
    },24,.5);
  }
  surface(lining,48,10,(u,v)=>dome(u*tau,v,-4),true);
  const cap=dome(0,1);
  put(new THREE.SphereGeometry(11,24,8).scale(1,.45,1),band,cap);
  put(new THREE.SphereGeometry(8.8,24,8).scale(1,.44,1),roll,cap.clone().add(new V(0,1.4,0)));
  stud(cap.clone().add(new V(0,5,0)),axis,3.1);

  // A broad welted peak, rolled down over the temples.
  function brim(u,v,dy=0){
    const a=(u-.5)*2.85,base=dome(a,0);
    const f=Math.max(.001,sin(u*pi))**.7;
    return new V(base.x*(.97+.25*v*f),
      lower(a)+2.4-v*(3+f*(8+10*sin(a)**2))+dy,
      base.z-3+v*(6+58*f));
  }
  surface(peak,48,8,(u,v)=>brim(u,v),true,1.55);
  surface(band,48,5,(u,v)=>brim(u,v,-5));
  surface(edge,48,1,(u,v)=>brim(u,1,-5+v*5));
  for(const u of [0,1])surface(edge,4,1,(v,t)=>brim(u,v,-t*5),u===1);
  cord(edge,u=>brim(u,1,-2.3),3.35,54,8);
  cord(roll,u=>brim(u,.94,-.3),.92,54);
  stitches(u=>brim(.069+.862*u,.87,.25),45,.58);

  function strap(a,t,d=0){
    const p=dome(a,t*.134);
    p.x+=sin(a)*(2+d);
    p.z+=cos(a)*(2+d);
    return p;
  }
  surface(band,80,5,(u,v)=>strap(u*tau,v));
  surface(edge,80,1,(u,v)=>strap(u*tau,0,v*6-6));
  for(const t of [0,1]){
    cord(edge,u=>strap(u*tau,t),2.2,80);
    stitches(u=>strap(u*tau,t===0?.165:.84,.4),103,.57);
  }
  // Brass ventilators with dark bores above the stitched band.
  for(const side of [-1,1]){
    for(const a of [1.394,1.744,2.99]){
      const angle=a*side,p=dome(angle,.304,1), normal=dome(angle,.304,2).sub(p);
      stud(p,normal,6,edge);
      facing(new THREE.TorusGeometry(4.3,1.22,6,16),p.clone().addScaledVector(normal,2.4),normal,light);
      stud(p.clone().addScaledVector(normal,2.1),normal,3.5,dark);
    }
    const a=side*1.18,p=strap(a,.49,1),n=new V(sin(a),.13,cos(a));
    stud(p,n,9,bronze);
    facing(new THREE.TorusGeometry(7.4,.85,6,18),p.clone().addScaledVector(n,2.5),n,light);
    stud(p.clone().addScaledVector(n,4),n,3.3,light);
  }

  // Buckle and riveted keeper at the back.
  surface(peak,28,2,(u,v)=>strap(pi+u*.89-.53,.19+v*.62,2.7));
  for(const a of [pi-.29,pi+.22]){
    cord(roll,u=>strap(a,.07+.86*u,3.4),3.5,4);
  }
  for(const a of [pi-.47,pi+.30]){
    stud(strap(a,.5,3.5),new V(sin(a),0,cos(a)),3.6);
  }
  for(const t of [.12,.89])cord(light,u=>strap(pi-.167+.334*u,t,5),1.91,8);
  for(const a of [pi-.167,pi+.167])cord(light,u=>strap(a,.12+.77*u,5),1.95,4);
  thread(bronze,strap(pi-.172,.5,5),strap(pi+.11,.5,5),1.5,8);

  // Arched leather reinforcing patch supporting a folded sheet-metal lamp clip.
  function shield(scale,z,m){
    const path=new THREE.Shape();
    path.moveTo(-30,0);path.lineTo(30,0);path.quadraticCurveTo(36,0,36,6);
    path.lineTo(36,18);path.bezierCurveTo(25,24,27,52,24,59);
    path.bezierCurveTo(19,70,10,72,0,73);
    path.bezierCurveTo(-10,72,-19,70,-24,59);
    path.bezierCurveTo(-27,52,-25,24,-36,18);
    path.lineTo(-36,6);path.quadraticCurveTo(-36,0,-30,0);
    const g=new THREE.ExtrudeGeometry(path,{depth:3,bevelThickness:.8,bevelSize:1,bevelSegments:2,curveSegments:6});
    const p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)*scale,h=p.getY(i)*scale+34*(1-scale);
      p.setXYZ(i,x,34+h,p.getZ(i)+z-.085*h-.0058*h*h-.0044*x*x);
      const normal=new V(n.getX(i)/scale+.0088*x*n.getZ(i),
        n.getY(i)/scale+(.085+.0116*h)*n.getZ(i),n.getZ(i)).normalize();
      n.setXYZ(i,normal.x,normal.y,normal.z);
      uv.setXY(i,.5+x/100,h/92);
    }
    put(g,m);
  }
  shield(1,119,band);shield(.881,123,bronze);shield(.781,126,plate);
  for(const [x,h] of [[0,60],[-22,14],[22,14]]){
    const p=new V(x,34+h,129-.085*h-.0058*h*h-.0044*x*x);
    stud(p,new V(x*.01,.1+.011*h,1),3.4);
  }
  // Clear gap through the socket accepts the tang of a pit lamp.
  function bridge(h,m){
    const path=new THREE.Shape();
    path.moveTo(-13,0);path.lineTo(-13,7);path.quadraticCurveTo(-13,11,-8,11);
    path.lineTo(8,11);path.quadraticCurveTo(13,11,13,7);path.lineTo(13,0);
    path.lineTo(10,0);path.lineTo(10,6);path.quadraticCurveTo(10,8,7,8);
    path.lineTo(-7,8);path.quadraticCurveTo(-10,8,-10,6);path.lineTo(-10,0);path.closePath();
    const g=new THREE.ExtrudeGeometry(path,{depth:11,bevelThickness:.6,bevelSize:.45,bevelSegments:2,curveSegments:4});
    g.rotateX(pi/2-.47);
    put(g,m,new V(0,34+h,127-.085*h-.0058*h*h));
  }
  bridge(44,light);bridge(26,bronze);
  for(const [m,list] of batches){
    const parts=list.map(g=>g.index?g.toNonIndexed():g);
    hat.add(new THREE.Mesh(mergeGeometries(parts),m));
  }
  const box=new THREE.Box3().setFromObject(hat,true),p=box.getCenter(new V());
  for(const mesh of hat.children)mesh.geometry.translate(-p.x,-box.min.y,-p.z);
  hat.scale.setScalar(.001);
  return hat;
}
