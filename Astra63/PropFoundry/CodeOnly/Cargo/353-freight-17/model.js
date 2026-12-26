import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.38,.18,1];

export function createProp(){
  const group=new THREE.Group(), pieces=new Map(), pi=Math.PI, Z=[pi/2,0,0];
  const material=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const red=material('Oxide red stove enamel',0xb33c29,.28,.31);
  const lit=material('Polished red lip',0xcf5433,.25,.31);
  const shade=material('Burgundy flange shadows',0x712d2a,.36,.42);
  const bronze=material('Recessed bronze',0x995529,.55,.4);
  const brass=material('Turned brass rims',0xe5a94b,.67,.29);
  const gold=material('Bright burnished edges',0xffda89,.66,.24);
  const steel=material('Forged hook steel',0x687a84,.64,.28);
  const silver=material('Satin steel',0x9ea9a7,.72,.29);
  const blue=material('Blued fittings',0x253744,.51,.39);
  const pointer=material('Carmine needle lacquer',0xc22117,.26,.3);
  const gasket=material('Compressed rubber seal',0x2c2524,.03,.72);
  const dial=material('Fired ivory register',0xffe8b9,.04,.49);
  function add(g,m,x=0,y=0,z=0,rot) {
    if(rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(x,y,z);
    if(!pieces.has(m))pieces.set(m,[]);
    pieces.get(m).push(g.index?g.toNonIndexed():g);
  }
  const center=329;
  function drum(m,profile,n=64){
    add(new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n),m,0,center,0,Z);
  }
  const cylinder=(m,x,y,z,r,h,rot=Z,n=24)=>add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,rot);
  const block=(m,x,y,z,w,h,d,r=0,rot)=>add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,rot);
  const outline=(m,points,x,y,z,d,b=1,turn=0)=>{
    const s=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    add(new THREE.ExtrudeGeometry(s,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1}),m,x,y,z-d/2,[0,0,turn]);
  };
  // The load hook has a wide forged belly and a tapered, upturned point.
  function forging(path,radii,count) {
    const curve=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...p)));
    const g=new THREE.BufferGeometry(), pos=[], idx=[], n=14;
    for(let i=0;i<=count;i++){
      const t=i/count,p=curve.getPoint(t),v=curve.getTangent(t),f=t*(path.length-1);
      const j=Math.min(radii.length-2,Math.floor(f));
      const r=THREE.MathUtils.lerp(radii[j],radii[j+1],f-j);
      for(let k=0;k<n;k++){
        const a=2*pi*k/n,dr=r*Math.cos(a);
        pos.push(p.x+dr*v.y,p.y-dr*v.x,p.z+r*.84*Math.sin(a));
        if(i===count) continue;
        const l=i*n+k,h=i*n+(k+1)%n;
        idx.push(l,l+n,h,h,l+n,h+n);
      }
    }
    for(let k=1;k<n-1;k++)idx.push(0,k,k+1,count*n,count*n+k+1,count*n+k);
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(idx);g.computeVertexNormals();
    // Unwrap from the narrow inside edge along the length of the forging.
    const expanded=g.toNonIndexed(), uv=[];
    for(let k=0;k<idx.length;k+=3){
      const seam=idx.slice(k,k+3).some(v=>v%n===n-1);
      for(let j=k;j<k+3;j++)uv.push(idx[j]%n===0&&seam?1:idx[j]%n/n,Math.floor(idx[j]/n)/count);
    }
    expanded.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    add(expanded,steel);
  }
  forging([[0,137,0],[0,107,0],[-8,92,0],[-34,73,0],[-43,49,0],[-34,24,0],[-8,14,0],[18,18,0],[36,35,0],[45,61,0],[49,67,0]],
    [11,11,13,16,17,16,14,12,9,5,.65],52);
  forging([[-15,499,0],[-18,518,0],[-40,550,0],[-40,571,0],[-26,589,0],[0,597,0],[26,589,0],[40,571,0],[40,550,0],[18,518,0],[15,499,0]],
    [11,10,11,11,11,11,11,11,11,10,11],48);
  // Spindle, swivel collar and gland under the spring case.
  cylinder(silver,0,149,0,12,64,null);
  for(const [y,r,h,m] of [[110,16,8,blue],[116,19,6,brass],[125,20,13,steel],[133,18,4,gold],[156,17,5,bronze],[165,24,14,brass],[174,27,6,blue],[179,32,9,shade]]){
    cylinder(m,0,y,0,r,h,null,y===125?8:24);
  }
  for(const f of [-1,1]) {
    outline(red,[[-42,0],[-33,19],[-23,27],[23,27],[33,19],[42,0]],0,f===1?467:191,0,57,3,f===1?0:pi);
  }
  block(shade,0,494,0,64,17,53,5);
  block(brass,0,502,0,68,7,54,3);
  block(blue,0,510,0,61,14,43,5);
  for(const f of [-1,1]){
    cylinder(bronze,0,511,f*22,10,6);
    cylinder(gold,0,511,f*26,7,5,Z,6);
    cylinder(brass,0,125,f*19,5,4,Z,8);
  }
  // Deep spun shell, rolled back, press fit front bezel and dark glass seal.
  drum(red,[[0,-51],[118,-51],[132,-48],[143,-40],[148,-30],[148,22],[152,28],[153,34],[151,39],[145,41],[0,41]]);
  drum(shade,[[147,-30],[150,-28],[150,-22],[148,-20]]);
  drum(brass,[[149,-26],[151,-25],[151,-23],[149,-22]]);
  drum(lit,[[147,17],[151,20],[153,24],[153,28],[152,29]]);
  drum(gasket,[[152,29],[154,31],[154,34],[152,35]]);
  drum(bronze,[[151,34],[155,36],[155,44],[152,49],[140,51],[132,46]]);
  drum(brass,[[154,41],[156,44],[155,48],[151,53],[147,54],[138,54],[134,51],[131,46]]);
  drum(gold,[[149,53],[148,55],[146,55],[145,54]]);
  drum(gasket,[[136,52],[134,53],[131,51],[129,44],[129,41]]);
  drum(gold,[[132,49],[131,50],[130,49],[130,46]]);
  // Fired dial artwork. Each kilogram has a division, with half-step hairlines.
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas'); canvas.width=canvas.height=1024;
    const c=canvas.getContext('2d'); c.translate(512,512);
    const color='#293139',accent='#a82f1f';
    const glaze=c.createRadialGradient(-80,-105,24,0,0,512);
    glaze.addColorStop(0,'#f2e3c6');glaze.addColorStop(.77,'#ede0b9');glaze.addColorStop(.94,'#e8ce9a');glaze.addColorStop(1,'#b09463');
    c.fillStyle=glaze;c.fillRect(-512,-512,1024,1024);
    function arc(r,width,ink,a=0,b=pi*2){
      c.beginPath(); c.arc(0,0,r,a,b); c.strokeStyle=ink; c.lineWidth=width;c.stroke();
    }
    arc(473,5,color);arc(460,2,color);arc(293,3,accent,-pi*1.23,pi*.23);
    arc(282,1.7,accent,-pi*1.23,pi*.23);arc(97,5,'#bc9160');arc(84,2,accent);
    c.textAlign='center';c.textBaseline='middle';
    for(let j=0;j<=100;j++){
      const angle=(j-50)*2.6*pi/180;
      const major=j%10===0, half=j%2===1;
      const w=major?11:half?3:6,h=major?66:half?18:36;
      c.save();c.rotate(angle);
      c.fillStyle=major?accent:color;
      c.fillRect(-w/2,-457,w,h);c.restore();
      if(major){
        c.font='bold 74px Georgia,serif'; c.fillStyle=j===100?accent:color;
        const label=angle-(j===0?.19:0);
        c.fillText(String(j/2),344*Math.sin(label),-344*Math.cos(label)+3);
      }
    }
    c.fillStyle=color;c.font='bold 76px Georgia,serif';c.fillText('kg',0,275);
    for(const f of [-1,1]){
      c.fillStyle=accent;c.beginPath();c.moveTo(f*173,288);c.lineTo(f*69,292);c.lineTo(f*69,284);c.closePath();c.fill();
    }
    dial.map=new THREE.CanvasTexture(canvas);dial.map.colorSpace=THREE.SRGBColorSpace;
    dial.map.anisotropy=4;dial.color.setHex(0xffffff);
  }
  add(new THREE.CircleGeometry(132,72),dial,0,center,42);
  function screw(x,y,z,angle,r,side=1) {
    cylinder(bronze,x,y,z,r*1.22,1.7,Z,14);
    cylinder(gold,x,y,z+side*1.4,r,2.6,Z,14);
    block(blue,x,y,z+side*2.78,r*1.5,r*.29,.34,0,[0,0,angle]);
  }
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4,x=Math.cos(a),y=Math.sin(a);
    screw(x*141.5,center+y*141.5,54,a*2.7,3.8);
    screw(x*113,center+y*113,-51.5,a*3.5,5.2,-1);
  }
  for(const s of [-1,1])screw(40*s,center-95,42.5,s*.47,4.5);
  // The unloaded hand points to zero. A ring counterbalances the long blade.
  const a=130*pi/180;
  cylinder(bronze,0,center,46,19,7);
  outline(blue,[[0,115],[7,13],[5,-13],[4,-43],[-4,-43],[-5,-13],[-7,13]],0,center,51,2,.65,a);
  outline(pointer,[[0,115],[5.6,8],[-5.6,8]],0,center,53,1,.4,a);
  add(new THREE.TorusGeometry(11,3.8,8,24),blue,53*Math.sin(a),center-53*Math.cos(a),51);
  cylinder(brass,0,center,55,14,7);
  cylinder(gold,0,center,59,11,3);
  cylinder(blue,0,center,61.5,7,3,Z,8);
  cylinder(silver,0,center,64,4.2,3,Z,12);
  // Rear spring inspection hatch and square zero adjuster.
  drum(shade,[[0,-57],[76,-57],[84,-55],[91,-51]]);
  drum(lit,[[75,-55],[78,-58],[84,-58],[88,-54]]);
  drum(brass,[[77,-57],[79,-59],[81,-59],[83,-57]]);
  drum(red,[[0,-63],[47,-63],[64,-61],[73,-57]]);
  drum(bronze,[[0,-67],[26,-67],[32,-62]],32);
  for(let j=0;j<4;j++){
    const b=j*pi/2;
    screw(55*Math.cos(b),center+55*Math.sin(b),-62,b+.21,4.5,-1);
  }
  cylinder(brass,0,center,-70,20,8,Z,8);
  cylinder(blue,0,center,-77,12.5,10,Z,4);
  cylinder(silver,0,center,-82,6,2,Z,12);
  // Remove collapsed triangles where a turned profile meets its axis or
  // two bevels meet. Keep hard edges and texture seams separate.
  function finish(geos){
    const g=mergeGeometries(geos),p=g.attributes.position,index=[];
    const a=new THREE.Vector3(),b=a.clone(),c=a.clone();
    for(let i=0;i<p.count;i+=3){
      a.fromBufferAttribute(p,i);
      b.fromBufferAttribute(p,i+1).sub(a);
      c.fromBufferAttribute(p,i+2).sub(a);
      if(b.cross(c).lengthSq()>1e-28)index.push(i,i+1,i+2);
    }
    if(index.length===p.count)return g;
    g.setIndex(index);return g.toNonIndexed();
  }
  for(const [m,geos] of pieces) group.add(new THREE.Mesh(finish(geos).scale(.001,.001,.001),m));
  const bounds=new THREE.Box3().setFromObject(group,true),mid=bounds.getCenter(new THREE.Vector3());
  for(const mesh of group.children)mesh.geometry.translate(-mid.x,-bounds.min.y,-mid.z);
  return group;
}
