import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// A pressed customs seal. The working plane is the face of the die, in millimetres.
// Both halves of the cut wire turn about their seats in the lead.
export const view=[.68,1.75,1];

export function setState(root,active){
  root.getObjectByName('Left cable at crimp').rotation.y=active?.91:0;
  root.getObjectByName('Right cable at crimp').rotation.y=active?-.62:0;
  root.userData.broken=Boolean(active);
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Lead cargo seal with a twisted copper loop';
  const V=(...q)=>new THREE.Vector3(...q),{PI,sin,cos}=Math,tau=2*PI;
  const assemblies=new Map();
  function group(name,x=0,y=0){
    const part=new THREE.Group();part.name=name;
    part.position.set(.001*x,0,.001*(7.1-y));root.add(part);
    assemblies.set(part,{x,y,mats:new Map()});return part;
  }
  const body=group('Stamped lead and clipped tails');
  const left=group('Left cable at crimp',-4.6,12.35),right=group('Right cable at crimp',4.6,12.35);
  function add(m,g,part=body){
    const {mats}=assemblies.get(part);
    if(!mats.has(m))mats.set(m,[]);
    mats.get(m).push(g.index?g.toNonIndexed():g);
  }
  function patina(){
    if(typeof document==='undefined')return null;
    let seed=667;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const cv=document.createElement('canvas');cv.width=cv.height=512;
    const c=cv.getContext('2d');
    c.fillStyle='#e0e4e8';c.fillRect(0,0,512,512);
    for(let i=0;i<1800;i++){
      const x=rand()*512,y=rand()*512,r=rand()**2*31+2;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,rand()<.57?'rgba(65,66,79,.18)':'rgba(255,244,222,.33)');
      g.addColorStop(1,'rgba(122,116,108,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<430;i++){
      c.strokeStyle=rand()<.45?'rgba(42,41,51,.23)':'rgba(255,250,222,.4)';
      c.lineWidth=.5+rand();const x=rand()*512,y=rand()*512;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+29*rand(),y+12*rand()-7);c.stroke();
    }
    for(let i=0;i<4200;i++){
      c.fillStyle=rand()<.45?'rgba(42,41,51,.2)':'rgba(255,255,255,.36)';
      c.fillRect(rand()*512,rand()*512,rand()*3,rand()*2);
    }
    const map=new THREE.CanvasTexture(cv);
    map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
    return map;
  }
  const mat=(name,color,metalness,roughness,opts={})=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,...opts});
  const lead=mat('Mottled grey malleable lead',0xaebbcc,.71,.42,{map:patina()});
  const field=mat('Oxidised die field',0x627288,.61,.46,{map:lead.map});
  const bright=mat('Freshly pressed lead',0xc1c9ca,.76,.32);
  const shadow=mat('Black lead in tool marks',0x333b46,.5,.54);
  const sleeve=mat('Folded lead collars',0x838f9c,.68,.39);
  const copper=mat('Annealed copper strand',0xe59150,.75,.35);
  const russet=mat('Oxidised red copper strand',0xb04a27,.64,.42);
  const end=mat('Bright cut copper',0xffc182,.72,.3);

  // A squeezed blank is a little square at the sides. The lip has flowed out
  // under the jaws but the field inside the die is circular and level.
  function rim(m,profile,n=80){
    const pos=[],index=[],uv=[];
    for(let i=0;i<profile.length;i++)for(let j=0;j<=n;j++){
      const [r,z,flow=0,wave=0]=profile[i],a=tau*j/n;
      const displacement=.38*cos(4*a+.42)+.27*sin(3*a)-.12*cos(7*a)+.15*sin(10*a)+.08*cos(15*a);
      const radius=r+flow*displacement;
      const x=radius*cos(a),y=(radius-flow*.68)*sin(a);
      const h=z+wave*(.13*sin(6*a)+.1*cos(11*a)+.075*sin(20*a));
      const k=i*(n+1)+j;
      pos.push(x,y,h);uv.push(.5+x/27,.5+(y+.36*h)/27);
      if(i&&j)index.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
    const normal=g.attributes.normal;
    for(let i=0;i<profile.length;i++){
      const k=i*(n+1),avg=V().fromBufferAttribute(normal,k).add(V().fromBufferAttribute(normal,k+n)).normalize();
      normal.setXYZ(k,...avg.toArray());normal.setXYZ(k+n,...avg.toArray());
    }
    add(m,g);
  }
  rim(lead,[[8.65,.65],[9.02,.13],[9.46,0,.12],[10.35,0,.25],[11.8,.29,1,.57],[12.3,.74,1,.67],[12.5,1.46,1,.8],[12.48,2.3,1,.8],[12.69,3.25,1,.57],[12.51,4.29,1,.86],[12.23,4.97,1,1],[11.7,5.45,1,.83],[10.6,5.7,.41,.52],[9.7,5.65,.07,.12],[9.3,5.56],[9.02,5.15],[9,4.86],[8.72,4.62]]);
  rim(field,[[0,.65],[8.99,.65],[9.04,4.57],[8.8,4.76],[0,4.76]],64);
  function ring(m,r,t,z,x=0,y=0,n=64){
    add(m,new THREE.TorusGeometry(r,t,7,n).translate(x,y,z));
  }
  ring(sleeve,9.05,.24,5.22);
  ring(bright,9.41,.18,5.55);
  ring(shadow,8.57,.25,4.77);
  ring(bright,8.33,.135,4.89);
  ring(bright,8.59,.18,.52);
  function relief(m,shape,z,height,b=0){
    const g=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:6});
    g.translate(0,0,z);
    const a=g.attributes.position,u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setXY(i,.5+a.getX(i)/26,.5+(a.getY(i)+.2*a.getZ(i))/26);
    add(m,g);
  }
  function polygon(p){return new THREE.Shape(p.map(q=>new THREE.Vector2(...q)));}
  // The anchor is kept in relief by the recessed maker's die.
  const anchor=new THREE.Shape();
  anchor.moveTo(-.43,4.12);anchor.lineTo(-.52,2.9);anchor.lineTo(-3.17,2.75);
  anchor.lineTo(-3.17,2.03);anchor.lineTo(-.56,2.03);anchor.lineTo(-.63,-3.84);
  anchor.bezierCurveTo(-2,-3.88,-3.62,-2.98,-4.09,-1.72);
  anchor.lineTo(-3.08,-1.32);anchor.lineTo(-5.32,.53);anchor.lineTo(-5.96,-2.27);
  anchor.lineTo(-5.05,-1.96);anchor.bezierCurveTo(-4.63,-4.14,-1.74,-5.06,-.77,-5.4);
  anchor.lineTo(0,-6.03);anchor.lineTo(.77,-5.4);
  anchor.bezierCurveTo(1.74,-5.06,4.63,-4.14,5.05,-1.96);
  anchor.lineTo(5.96,-2.27);anchor.lineTo(5.32,.53);anchor.lineTo(3.08,-1.32);anchor.lineTo(4.09,-1.72);
  anchor.bezierCurveTo(3.62,-2.98,2,-3.88,.63,-3.84);
  anchor.lineTo(.56,2.03);anchor.lineTo(3.17,2.03);anchor.lineTo(3.17,2.75);
  anchor.lineTo(.52,2.9);anchor.lineTo(.43,4.12);anchor.closePath();
  relief(shadow,anchor,4.735,.07,.235);relief(bright,anchor,4.88,.22,.12);
  ring(shadow,1.15,.57,4.79,0,5.08,32);ring(bright,1.13,.36,5.04,0,5.08,32);
  for(const s of [-1,1]){
    const star=polygon(Array.from({length:10},(_,i)=>{
      const t=i*PI/5,r=i%2?.51:1.04;return [s*5.36+sin(t)*r,2.92+cos(t)*r];
    }));
    relief(shadow,star,4.76,.04,.115);relief(bright,star,4.825,.13,.047);
  }
  for(let i=0;i<32;i++){
    const a=i*tau/32,x=7.52*cos(a),y=7.52*sin(a),large=i%4===0;
    add(large?bright:sleeve,new THREE.SphereGeometry(large?.31:.185,8,5).scale(1,1,.64).translate(x,y,4.76));
  }
  // The reverse die carries the two figures of the quay number.
  const two=[[-5,2.25],[-4.05,3.36],[-1.85,3.36],[-.82,2.45],[-.82,1.04],[-3.6,-2.18],[-.67,-2.18],[-.67,-3.28],[-5.09,-3.28],[-5.09,-2.21],[-1.99,1.48],[-1.99,2.04],[-2.48,2.36],[-3.63,2.36],[-4.2,1.63]];
  const seven=[[.92,3.36],[5.32,3.36],[5.32,2.24],[2.8,-3.3],[1.49,-3.3],[4.13,2.22],[.92,2.22]];
  for(const digit of [two,seven]){
    relief(bright,polygon(digit.map(([x,y])=>[-x,y])),.3,.3,.11);
  }
  for(const y of [-5,5])relief(sleeve,polygon([[-4.3,y],[-3.5,y-.26],[3.5,y-.26],[4.3,y],[3.5,y+.26],[-3.5,y+.26]]),.36,.31,.05);

  // Squashed tunnel mouths at the four wire ends.
  for(const side of [-1,1])for(const top of [-1,1]){
    const x=side*4.6,y=top*10.92;
    add(sleeve,new THREE.SphereGeometry(1,20,12).scale(2.25,1.62,2.15).translate(x,y,2.57));
    const hole=new THREE.CylinderGeometry(1.25,1.25,.92,18).scale(1,1,.91).translate(x,y+top*1.04,2.57);
    add(shadow,hole);
    add(lead,new THREE.TorusGeometry(1.28,.25,7,20).rotateX(PI/2).scale(1,1,.9).translate(x,y+top*1.48,2.57));
  }

  // Sweep the strands together along a single path, then divide the tube at
  // one shared ring so that the intact loop has matching normals at the cut.
  function cable(points,n,loop){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    const cycles=curve.getLength()/3.68;
    for(const s of [-1,1]){
      const m=s===1?copper:russet,centres=[],frames=[];
      for(let i=0;i<=n;i++){
        const t=i/n,p=curve.getPointAt(t),d=curve.getTangentAt(t);
        const h=V(-d.y,d.x,0).normalize(),b=d.clone().cross(h);
        const a=tau*t*cycles+.35;
        centres.push(p.addScaledVector(h,s*.451*cos(a)).addScaledVector(b,s*.451*sin(a)));
      }
      for(let i=0;i<=n;i++){
        const tangent=centres[Math.min(i+1,n)].clone().sub(centres[Math.max(i-1,0)]).normalize();
        const a=V(-tangent.y,tangent.x,0).normalize();
        frames.push({a,b:tangent.clone().cross(a),tangent});
      }
      const ranges=loop?[[0,n/2,left],[n/2,n,right]]:[[0,n,body]];
      for(const [lo,hi,part] of ranges){
        const verts=[],normals=[],uv=[],idx=[],k=8;
        for(let i=lo;i<=hi;i++)for(let j=0;j<=k;j++){
          const {a,b}=frames[i],normal=a.clone().multiplyScalar(cos(tau*j/k)).addScaledVector(b,sin(tau*j/k));
          const id=(i-lo)*(k+1)+j;
          verts.push(...centres[i].clone().addScaledVector(normal,.525).toArray());
          normals.push(...normal.toArray());uv.push(j/k,i/n);
          if(i>lo&&j)idx.push(id-k-2,id-k-1,id,id-k-2,id,id-1);
        }
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
        g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);add(m,g,part);
        const cut=part===right?lo:hi;
        const {a,b,tangent}=frames[cut];
        const sign=cut===lo?-1:1;
        const cap=new THREE.CircleGeometry(.525,k);
        cap.applyMatrix4(new THREE.Matrix4().makeBasis(a,b.clone().multiplyScalar(sign),tangent.clone().multiplyScalar(sign)));
        add(end,cap.translate(...centres[cut].toArray()),part);
      }
    }
  }
  cable([[-4.6,9.8,2.58],[-4.6,12.95,2.58],[-7.7,16.87,2.02],[-10.27,22.4,1.25],[-8,28.5,1.09],[-4.3,30.78,1.16],[0,31.42,1.3],[4.3,30.78,1.34],[8,28.5,1.5],[10.27,22.4,1.61],[7.7,16.87,2.02],[4.6,12.95,2.58],[4.6,9.8,2.58]],224,true);
  cable([[-4.6,-9.7,2.57],[-4.6,-12.8,2.57],[-5.6,-15.05,2.23],[-7.45,-16.31,1.73]],32,false);
  cable([[4.6,-9.7,2.57],[4.6,-12.8,2.57],[5,-15.24,2.01],[6.05,-17.17,1.24]],32,false);
  for(const [part,{x,y,mats}] of assemblies){
    for(const [material,gs] of mats){
      const merged=mergeGeometries(gs),p=merged.attributes.position,a=V(),b=V(),c=V(),index=[];
      for(let i=0;i<p.count;i+=3){
        a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
        if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-13)index.push(i,i+1,i+2);
      }
      merged.setIndex(index);
      const geometry=merged.toNonIndexed();
      geometry.translate(-x,-y,0).rotateX(-PI/2).scale(.001,.001,.001);
      const mesh=new THREE.Mesh(geometry,material);mesh.name=material.name;part.add(mesh);
    }
  }
  setState(root,false);
  return root;
}
