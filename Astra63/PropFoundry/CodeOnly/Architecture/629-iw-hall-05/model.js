import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.46,.43,1];

// Station entrance canopy, dimensions in metres. Three 4 m bays across X.
// Circular span 12 m, 4 m rise above 5 m springing. Ribs at z = +/-2.
// Set y=0 on the pavement. Wall shoes bear on z=-2.45, street faces +Z.
export function createProp(){
  const canopy=new THREE.Group(), batches=new Map();
  const pi=Math.PI, R=pi/2, A=Math.atan2(6,2.5);
  const m=(name,color,metalness=.47,roughness=.37,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const iron=m('Deep teal bridge iron',0x255052);
  const shadow=m('Blue green oxide recesses',0x163538,.39,.5);
  const green=m('Worn turquoise moulding edges',0x3b7a73,.39,.38);
  const copper=m('Weathered verdigris flashing',0x4f8f83,.43,.4);
  const gold=m('Brushed pale brass',0xf3c575,.66,.29);
  const brass=m('Antique amber brass',0xc1813b,.62,.36);
  const almond=m('Warm ivory enamel',0xf4d8a3,.22,.36);
  const stone=m('Warm granite',0x998f80,.03,.75);
  const capstone=m('Dressed granite cap',0xc4b59c,.05,.68);
  const soot=m('Blackened iron fasteners',0x26292c,.46,.38);
  const terracotta=m('Vermilion clock accent',0xb84126,.21,.32);
  function art(name,w,h,paint,metal,rough){
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    paint(c.getContext('2d'),w,h);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
    return m(name,0xffffff,metal,rough,tex);
  }
  const glass=art('Pale sea green rolled glazing',256,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h*.3);
    for(const [t,v] of [[0,'#548c8c'],[.16,'#83b5b2'],[.41,'#b2d4c8'],[.8,'#87b2ab'],[1,'#518884']])g.addColorStop(t,v);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<104;i++){
      c.fillStyle=i%3?'#e1fbef13':'#32697315';
      c.fillRect(i*191%w,(i*31)%h,1+1.5*Math.sin(i),46+85*Math.sin(i*2.1));
    }
    c.strokeStyle='#143e402d';c.lineWidth=13;c.strokeRect(0,0,w,h);
  },.2,.27);
  glass.transparent=true;glass.opacity=.76;glass.depthWrite=false;glass.side=THREE.DoubleSide;
  const face=art('Ivory porcelain station dial',768,768,(c,w,h)=>{
    c.translate(w/2,h/2);
    const g=c.createRadialGradient(-46,-68,12,0,0,380);
    g.addColorStop(0,'#fff7da');g.addColorStop(.85,'#faebc6');g.addColorStop(1,'#d5aa69');
    c.fillStyle=g;c.fillRect(-384,-384,w,h);
    for(const [r,t] of [[352,5],[309,3],[197,4],[187,2]]){
      c.beginPath();c.strokeStyle='#71512e';c.lineWidth=t;c.arc(0,0,r,0,pi*2);c.stroke();
    }
    c.textAlign='center';c.textBaseline='middle';c.font='bold 76px Georgia,serif';
    const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
    for(let i=0;i<60;i++){
      c.fillStyle=i%5?'#263638':'#a5361e';
      c.fillRect(i%5?-2:-6,-348,i%5?4:12,i%5?18:36);
      if(i%5===0){c.fillStyle='#1b3030';c.fillText(roman[i/5],0,-252);}
      c.rotate(pi/30);
    }
    c.fillStyle='#ad813f';c.beginPath();c.arc(0,0,44,0,pi*2);c.fill();
  },.08,.39);
  function add(mat,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.rotateZ(rz);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(g.index?g.toNonIndexed():g);
  }
  function box(mat,x,y,z,w,h,d,b=0,rz=0){
    add(mat,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z,0,0,rz);
  }
  function disc(mat,x,y,z,r,d,rx=0,ry=0,n=20){
    add(mat,new THREE.CylinderGeometry(r,r,d,n),x,y,z,rx,ry);
  }
  function turned(mat,x,y,z,profile,n=20){
    add(mat,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),x,y,z);
  }
  function ring(mat,x,y,z,r,t,ry=0,n=20){
    add(mat,new THREE.TorusGeometry(r,t,6,n),x,y,z,0,ry);
  }
  function strut(mat,a,b,w,d,bevel=.01){
    const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),mid=p.clone().lerp(q,.5);
    const g=bevel?new RoundedBoxGeometry(w,p.distanceTo(q),d,1,bevel):new THREE.BoxGeometry(w,p.distanceTo(q),d);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),q.sub(p).normalize()));
    add(mat,g,mid.x,mid.y,mid.z);
  }
  // Sweep a rolled rectangular section along the barrel, with explicit
  // longitudinal UVs and hard seams between the facets of its bevel.
  function arch(mat,ri,ro,z,d,b=0,n=36,angle=A){
    const f=z+d/2,k=z-d/2;
    const section=b?[[ro,f-b],[ro,k+b],[ro-b,k],[ri+b,k],[ri,k+b],[ri,f-b],[ri+b,f],[ro-b,f]]
      :[[ro,f],[ro,k],[ri,k],[ri,f]];
    const pos=[],uv=[],ix=[];
    function point([r,h],t,u,v){pos.push(r*Math.sin(t),2.5+r*Math.cos(t),h);uv.push(u,v);}
    for(let j=0;j<section.length;j++){
      for(let i=0;i<=n;i++){
        const t=angle*(2*i/n-1),a=pos.length/3;
        point(section[j],t,i/n,0);point(section[(j+1)%section.length],t,i/n,1);
        if(i<n)ix.push(a,a+2,a+1,a+2,a+3,a+1);
      }
    }
    for(const s of [-1,1]){
      const a=pos.length/3;
      for(const v of section)point(v,angle*s,(v[0]-ri)/(ro-ri),(v[1]-k)/d);
      for(let i=2;i<section.length;i++){
        if(s<0)ix.push(a,a+i-1,a+i);else ix.push(a,a+i,a+i-1);
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(mat,g);
  }
  // Stone shoes, fluted columns, wall anchors and returning brackets.
  for(const s of [-1,1]){
    const x=s*6;
    box(stone,x,.105,2,.85,.21,.85,.036);
    box(capstone,x,.238,2,.79,.09,.79,.026);
    box(stone,x,.49,2,.68,.46,.68,.043);
    box(capstone,x,.733,2,.79,.13,.79,.033);
    box(shadow,x,.816,2,.7,.075,.7,.018);
    for(const a of [-1,1])for(const t of [-1,1])disc(brass,x+a*.26,.865,2+t*.26,.041,.065,0,0,6);
    turned(iron,x,0,2,[[.32,.845],[.32,.92],[.27,.97],[.245,1.1],[.23,1.44],[.195,1.53],[.178,1.62],[.159,4.14],[.19,4.26],[.22,4.35],[.26,4.48],[.32,4.61],[.33,4.73]]);
    for(let i=0;i<10;i++){
      const a=.2*pi*i,dx=Math.sin(a),dz=Math.cos(a);
      strut(green,[x+.177*dx,1.62,2+.177*dz],[x+.159*dx,4.19,2+.159*dz],.035,.033,0);
    }
    for(const [y,r,h] of [[.94,.307,.061],[1.47,.236,.065],[1.59,.207,.045],[4.22,.2,.048],[4.36,.244,.068],[4.66,.344,.066]]){
      disc(brass,x,y,2,r,h);disc(gold,x,y+h*.37,2,r+.007,.018);
    }
    box(iron,x,4.774,2,.73,.16,.73,.035);
    box(brass,x,4.87,2,.75,.053,.75,.012);
    box(iron,x,3.96,-2.375,.59,2.39,.15,.047);
    box(green,x,3.985,-2.293,.43,2.12,.067,.023);
    box(shadow,x,4.16,-2.14,.24,1.84,.28,.025);
    for(const y of [2.94,4.34,5.02])for(const dx of [-.195,.195])disc(gold,x+dx,y,-2.25,.045,.055,R,0,8);
    box(iron,x,4.99,0,.52,.264,4.68,.035);
    box(almond,x,4.91,0,.539,.062,4.66,.012);
    box(copper,x,5.16,0,.59,.112,4.76,.03);
    disc(brass,x+s*.283,5.125,0,.052,4.8,R,0,16);
    for(const t of [-1,1]){
      strut(iron,[x,3.42,t*2],[x,4.91,t*.47],.16,.145,.018);
      strut(gold,[x+s*.084,3.51,t*1.98],[x+s*.084,4.91,t*.55],.025,.055,0);
      ring(green,x,4.442,t*1.414,.356,.051,R);
      ring(brass,x,4.442,t*1.414,.302,.019,R,16);
      strut(iron,[x,3.83,t*2],[s*4.77,5.81,t*2],.165,.202,.022);
      strut(brass,[x,3.85,t*2.113],[s*4.77,5.81,t*2.113],.046,.027,0);
    }
    // Little gilded end pinnacles at the springing blocks.
    turned(green,x,5.18,2,[[.153,0],[.16,.1],[.093,.15],[.07,.36],[.046,.39],[0,.44]],16);
    turned(gold,x,5.5,2,[[.04,0],[.107,.085],[.08,.18],[0,.31]],16);
  }
  // Crowned roof ribs, brass reveal lines and open spandrels.
  for(const s of [-1,1]){
    const z=s*2;
    arch(iron,6.24,6.595,z,.32,.038,40);
    arch(green,6.52,6.654,z,.39,.018,40);
    arch(brass,6.43,6.49,z+s*.172,.042,0,40);
    arch(almond,6.237,6.31,z+s*.17,.046,0,36);
    arch(iron,5.58,5.76,z,.194,.024,40);
    arch(gold,5.63,5.694,z+s*.102,.035,0,40);
    for(let i=-12;i<=12;i++){
      const a=i*A/12.5;
      ring(s===1?almond:green,6*Math.sin(a),2.5+6*Math.cos(a),z,.249,.037,0,s===1?16:12);
    }
    for(let i=-12;i<12;i++){
      const a=(i+.5)*A/12.5;
      box(green,6*Math.sin(a),2.5+6*Math.cos(a),z,.072,.566,.122,0,-a);
      if(s===1)disc(brass,6.374*Math.sin(a),2.5+6.374*Math.cos(a),z+.166,.033,.029,R,0,8);
    }
    for(const t of [-1,1]){
      strut(iron,[6*t,5,z],[5.19*t,4.65,z],.21,.22);
      ring(brass,5.51*t,4.81,z+.12,.148,.028,0,16);
    }
  }
  arch(iron,6.36,6.62,0,.175,.02);
  arch(copper,6.59,6.685,0,.232,.018);
  for(const z of [-2.345,2.345]){
    arch(copper,6.572,6.705,z,.137,.019,40);
    arch(gold,6.623,6.669,z+Math.sign(z)*.072,.022,0,40);
  }
  const panels=18, r=6.59;
  for(let i=0;i<=panels;i++){
    const a=A*(i*2/panels-1);
    box(iron,r*Math.sin(a),2.5+r*Math.cos(a),0,.101,.131,4.74,0,-a);
    box(copper,(r+.076)*Math.sin(a),2.5+(r+.076)*Math.cos(a),0,.12,.047,4.78,.013,-a);
    if(i===panels)break;
    const b=a+A/panels;
    for(const t of [-1,1]){
      add(glass,new THREE.PlaneGeometry(2*r*Math.sin(A/panels),2.33).rotateX(-R).rotateZ(-b),
        r*Math.cos(A/panels)*Math.sin(b),2.5+r*Math.cos(A/panels)*Math.cos(b),t*1.16);
    }
  }
  // An integral keystone clock, visible on both sides of the entrance.
  const cy=7.73;
  for(const s of [-1,1]){
    strut(iron,[s*.48,cy+.32,2],[s*1.12,8.46,2],.135,.21);
    strut(almond,[s*.48,cy+.32,2.114],[s*1.12,8.46,2.114],.051,.028,0);
  }
  disc(iron,0,cy,2,.912,.42,R,0,64);
  disc(green,0,cy,2,.94,.24,R,0,64);
  for(const s of [-1,1]){
    const z=2+s*.222,ry=s===1?0:pi;
    disc(brass,0,cy,z,.843,.082,R,ry,56);
    ring(gold,0,cy,z+s*.041,.782,.055,0,48);
    add(face,new THREE.CircleGeometry(.736,64),0,cy,z+s*.046,0,ry);
    for(const [a,len,w] of [[1.03,.45,.07],[-.84,.6,.051]]){
      const h=z+s*.083;
      strut(shadow,[0,cy,h],[-s*len*Math.sin(a),cy+len*Math.cos(a),h],w,.035,.009);
    }
    disc(terracotta,0,cy,z+s*.118,.079,.05,R,ry);
    disc(gold,0,cy,z+s*.15,.037,.027,R,ry);
  }
  for(const [mat,gs] of batches){
    const g=mergeGeometries(gs);
    for(const key of ['position','normal','uv'])if(!g.attributes[key].array.every(Number.isFinite))throw Error('Non-finite '+key);
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;canopy.add(mesh);
  }
  canopy.name='Grand station entrance canopy';
  return canopy;
}
