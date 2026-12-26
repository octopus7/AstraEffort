import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const PI=Math.PI;
function stock(w,h,d,r) {
  if (!r) return new THREE.BoxGeometry(w,h,d);
  const pos=[],norm=[],uv=[],extent=[w/2,h/2,d/2];
  r=Math.min(r,...extent.map(x=>x*.85));
  function corner(sign,axis) {
    return V(...extent.map((v,i)=>(v-(axis===i?0:r))*sign[i]));
  }
  function face(points,normal) {
    normal.normalize();
    const [a,b,c]=points;
    if (b.clone().sub(a).cross(c.clone().sub(a)).dot(normal)<0) points.reverse();
    const t=normal.toArray().map(Math.abs), dominant=t.indexOf(Math.max(...t));
    for (const index of (points.length===3?[0,1,2]:[0,1,2,0,2,3])) {
      const p=points[index],n=normal.clone();
      for(let i=0;i<3;i++) if (Math.abs(Math.abs(p.getComponent(i))-extent[i])<1e-6) {
        n.setComponent(i,n.getComponent(i)+Math.sign(p.getComponent(i))*.56);
      }
      pos.push(...p.toArray());
      norm.push(...n.normalize().toArray());
      uv.push(dominant===0?p.z:p.x,dominant===1?p.z:p.y);
    }
  }
  for(let axis=0;axis<3;axis++) for(const s of [-1,1]){
    const first=(axis+1)%3, second=(axis+2)%3;
    const signs=[0,0,0];
    signs[axis]=s;
    const n=V(...signs);
    face([[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>{
      signs[first]=a; signs[second]=b; return corner(signs,axis);
    }),n);
    for (const f of [-1,1]){
      signs[first]=f;signs[second]=-1;
      const p=corner(signs,axis),q=corner(signs,first);
      signs[second]=1;
      face([p,q,corner(signs,first),corner(signs,axis)],n.clone().setComponent(first,f));
    }
  }
  for(const x of [-1,1]) for(const y of [-1,1]) for(const z of [-1,1]){
    face([0,1,2].map(i=>corner([x,y,z],i)),V(x,y,z));
  }
  const g=new THREE.BufferGeometry();
  for(const [key,a,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2]]) g.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
  return g;
}

function workshop(seed) {
  const groups=new Map(),root=new THREE.Group();
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  let matrix=new THREE.Matrix4();
  const material=(name,color,roughness=.7,metalness=0,map=null)=>new THREE.MeshStandardMaterial({
    name,color,roughness,metalness,map,vertexColors:true
  });
  function frame(x,y,z,yaw,draw) {
    const parent=matrix;
    matrix=parent.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z));
    draw();matrix=parent;
  }
  const quaternion=rot=>rot?.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||[0,0,0])));
  function add(geo,mat,x,y,z,rot,tint=1) {
    const local=new THREE.Matrix4().makeRotationFromQuaternion(quaternion(rot)).setPosition(x,y,z);
    geo.applyMatrix4(matrix.clone().multiply(local));
    const {position:p,normal:n,uv}=geo.attributes,indices=geo.index;
    if (!groups.has(mat)) groups.set(mat,{position:[],normal:[],uv:[],color:[],index:[]});
    const batch=groups.get(mat),start=batch.position.length/3;
    for (let i=0;i<p.count;i++) {
      batch.position.push(p.getX(i),p.getY(i),p.getZ(i));
      batch.normal.push(n.getX(i),n.getY(i),n.getZ(i));
      batch.uv.push(uv?.getX(i)||0,uv?.getY(i)||0);
      const t=typeof tint==='function'?tint(p.getX(i),p.getY(i),p.getZ(i)):tint;
      if (typeof t==='number') batch.color.push(t,t,t); else batch.color.push(...t);
    }
    for (let i=0;i<(indices?.count||p.count);i++) batch.index.push(start+(indices?indices.getX(i):i));
    geo.dispose();
  }
  function box(mat,x,y,z,w,h,d,r=0,rot=null,tint=1) {
    add(stock(w,h,d,r),mat,x,y,z,rot,tint);
  }
  function rod(mat,a,b,r,sides=12,rt=r,tint=1) {
    const u=V(...a),v=V(...b),dir=v.clone().sub(u);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    const center=u.lerp(v,.5);
    add(new THREE.CylinderGeometry(rt,r,dir.length(),sides),mat,...center.toArray(),q,tint);
  }
  function strap(mat,a,b,w,d,r=.008,tint=1) {
    const u=V(...a),v=V(...b),dir=v.clone().sub(u);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    box(mat,...u.lerp(v,.5).toArray(),w,dir.length(),d,r,q,tint);
  }
  function ring(mat,x,y,z,r,t,rot=null,sides=24,profile=7) {
    add(new THREE.TorusGeometry(r,t,profile,sides),mat,x,y,z,rot);
  }
  function finish() {
    for (const [mat,part] of groups) {
      const g=new THREE.BufferGeometry();
      for (const key of ['position','normal','uv','color']) g.setAttribute(key,new THREE.Float32BufferAttribute(part[key],key==='uv'?2:3));
      g.setIndex(part.index);
      const obj=new THREE.Mesh(g,mat);
      obj.name=mat.name;root.add(obj);
    }
    return root;
  }
  return {material,random,frame,add,box,rod,strap,ring,finish};
}

// Irregular flecks in a split block, repeated in world metres.
function quarryTexture(random) {
  if (typeof document==='undefined') return null;
  const c=document.createElement('canvas');
  c.width=c.height=512;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#f0eee8';ctx.fillRect(0,0,512,512);
  for(let i=0;i<6200;i++){
    const r=1+random()**8*12,x=random()*512,y=random()*512;
    ctx.fillStyle=i%3?'rgba(94,77,60,.084)':'rgba(255,254,245,.4)';
    ctx.beginPath();ctx.ellipse(x,y,r*.85,r*.36,random()*1.2-.6,0,PI*2);ctx.fill();
  }
  for(let i=0;i<90;i++){
    const x=random()*512,y=random()*512;
    ctx.strokeStyle='rgba(89,81,59,.18)';ctx.lineWidth=.5+random();
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+7,y+1);ctx.lineTo(x+random()*24+6,y+random()*5);ctx.stroke();
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;map.repeat.set(1.15,1.15);
  return map;
}

export const view=[.91,.647,1];

// Canal side is +Z. The flight rises in -X. It fits a four metre bay
// from foot x=2 to towpath x=-2, y=2.50. Thirteen equal risers.
export function createProp(){
  const {random,material,add,box,rod,ring,finish}=workshop(43030);
  const face=quarryTexture(random);
  const sand=material('Buff freestone treads',0xd2bb99,.85,0,face);
  const limestone=material('Warm grey ashlar',0xb69c80,.88,0,face);
  const slate=material('Blue slate masonry',0x737d7d,.85,0,face);
  const tide=material('Wet river stone',0x7b8177,.64,0,face);
  const bed=material('Recessed lime pointing',0x756c60,.91,0,face);
  const sea=material('Painted quay iron',0x205957,.41,.34);
  const iron=material('Dark forged steel',0x293d47,.46,.47);
  const wear=material('Polished chain steel',0x566362,.42,.65);
  const rust=material('Oxidised edges',0x925336,.69,.31);
  const brass=material('Naval brass collars',0xd7a151,.36,.68);
  const cream=material('White lead paint',0xeedebf,.52,.22);
  const moss=material('Waterline lichen',0x6b794a,.88,0,face);
  const R=2.5/13, T=.287, thick=.096, Z=-.636;
  function wet(value,x,y,z){
    const f=Math.min(1,Math.max(0,.1+(y+.026*Math.cos(x*3.18-z))/.8));
    return [value*(.44+.56*f),value*(.62+.38*f),value*(.58+.42*f)];
  }
  // Individual stones differ in tooling, edge loss and colour.
  function block(mat,l,r,lo,hi,back,front,bevel,level=1){
    const g=stock(r-l,hi-lo,front-back,bevel),p=g.attributes.position,uv=g.attributes.uv;
    const dx=random(),dy=random(),x=(l+r)*.5,y=(lo+hi)*.5,z=(back+front)*.5;
    const chip=.005*random();
    for(let i=0;i<p.count;i++){
      uv.setXY(i,uv.getX(i)+dx,uv.getY(i)+dy);
      if(p.getX(i)>0&&p.getZ(i)>0&&p.getY(i)>0)p.setY(i,p.getY(i)-chip);
    }
    add(g,mat,x,y,z,null,(a,b,c)=>wet(level,a,b,c));
  }
  for(let i=0;i<13;i++){
    const top=(i+1)*R,right=2-i*T,left=i===12?-2:right-T-.028;
    const a=Math.max(0,top-R-thick),b=top-thick;
    const baseL=-2,baseR=right-.028;
    const half=.756+Math.min(.03,(12-i)*.004);
    // Full-depth headers with staggered joints under the overhanging nosings.
    box(bed,(baseR+baseL)/2,(a+b)/2,0,baseR-baseL-.033,b-a,2*half-.036);
    let l=baseL;
    while(l<baseR-.006){
      const len=(l===baseL&&i%2?.306:.545)+.146*random();
      const r=baseR-l<len+.21?baseR:l+len;
      const stone=i<3?tide:i===3||i===9?slate:limestone;
      block(stone,l===baseL?l:l+.003,r-.003,a===0?a:a+.002,b-.003,-half,half,.012+.004*random(),.82+random()*.31);
      l=r;
    }
    // Monolithic tread ends, with the occasional joint left away from the walking line.
    const slabs=i===12?[-.821,0,.821]:i%3===1?[-.821,-.378,.821]:
      i%3===2?[-.821,.371,.821]:[-.821,.821];
    for(let j=0;j<slabs.length-1;j++){
      const mat=i<2?tide:i<4?limestone:sand;
      block(mat,left,right,b+.001,top,slabs[j]+.002,slabs[j+1]-.002,.016+random()*.004,.91+random()*.135);
    }
    if(i>0&&i<6){
      // Damp greenery follows the toe of each riser and leaves the centre clear.
      for(const s of [-1,1]) {
        const points=[],len=.065+random()*.235;
        const v=.72-len;
        points.push([left+.015,s*v],[left+.015,s*.72]);
        for(let j=0;j<=18;j++) {
          const spread=(.022+random()*.085)*Math.sin(PI*j/18);
          points.push([left+.03+spread,s*(.72-j*len/18)]);
        }
        const patch=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));
        const g=new THREE.ExtrudeGeometry(patch,{depth:.004,bevelEnabled:false});
        add(g,moss,0,top-.001,0,[-PI/2,0,0],.77+random()*.14);
      }
    }
  }
  // On the canal elevation, strands hang from the wet lower joint.
  for(const x of [-1.866,-1.46,-.794,-.356,.05,.612,1.014,1.211]){
    const w=Math.min(.046+random()*.114,x+1.967);
    const points=[new THREE.Vector2(x-w,.483),new THREE.Vector2(x+w,.483)];
    for(let k=0;k<=18;k++){
      const u=k/18;
      points.push(new THREE.Vector2(x+w*(1-2*u),.474-(.01+random()**2*.053)*Math.sin(PI*u)));
    }
    const clump=new THREE.ExtrudeGeometry(new THREE.Shape(points),{depth:.009,bevelEnabled:false});
    add(clump,moss,0,0,.782,null,.74+random()*.18);
  }
  // Rear handrail and cast stanchions, all seated on their own treads.
  const X=i=>2-T*(i+.5), Y=i=>(i+1)*R;
  function turned(x,y,z,profile) {
    for(const [m,lo,hi,r1,r2,n=14] of profile)
      rod(m,[x,y+lo,z],[x,y+hi,z],r1,n,r2);
  }
  for(let i=0;i<13;i+=3){
    const x=X(i),y=Y(i);
    turned(x,y,Z,[
      [iron,0,.032,.096,.094],[sea,.03,.058,.088,.071],[sea,.058,.156,.062,.045],
      [brass,.155,.179,.054,.052],[sea,.174,.813,.038,.032],
      [iron,.449,.493,.048,.048],[brass,.813,.837,.045,.045],
      [sea,.837,.89,.044,.057],[iron,.889,.915,.054,.051]
    ]);
    for(const j of [-1,1])for(const k of [-1,1]){
      const a=x+j*.054,z=Z+k*.054;
      rod(brass,[a,y+.03,z],[a,y+.049,z],.012,6);
    }
  }
  function pipe(points,r,metal,samples=20) {
    const path=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z)));
    add(new THREE.TubeGeometry(path,samples,r,10,false),metal,0,0,0);
  }
  rod(sea,[X(12),Y(12)+.471,Z],[X(0),Y(0)+.471,Z],.023,10);
  rod(sea,[X(12),Y(12)+.915,Z],[X(0),Y(0)+.915,Z],.046,14);
  for(const t of [0,1]){
    const i=t?12:0,x=X(i), y=Y(i)+.915;
    const path=t?[[x,y,Z],[x-.105,y+.055,Z],[x-.235,y+.065,Z],[x-.314,y+.028,Z],[x-.34,y-.054,Z],[x-.296,y-.11,Z],[x-.23,y-.112,Z]]:
      [[x,y,Z],[x+.068,y-.066,Z],[x+.073,y-.147,Z],[x+.023,y-.201,Z],[x-.037,y-.206,Z],[x-.094,y-.164,Z]];
    pipe(path,.044,sea,20);
    add(new THREE.SphereGeometry(.049,14,9),brass,...path.at(-1));
    rod(brass,[x,y,Z],[x+(t?.076:-.076),y+(t?-.051:.051),Z],.048,14);
  }
  // Mooring bitt placed outside the pedestrian route at the upper landing.
  const bx=-1.739,by=2.5,bz=.558;
  box(iron,bx,by+.02,bz,.391,.04,.367,.018);
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=bx+a*.142,z=bz+b*.13;
    rod(brass,[x,by+.039,z],[x,by+.067,z],.023,6,.019);
  }
  turned(bx,by,bz,[
    [sea,.036,.083,.181,.143,22],[iron,.08,.32,.126,.109,22],
    [brass,.313,.332,.115,.12,22],[cream,.332,.404,.119,.142,22],
    [iron,.4,.448,.167,.169,22],[sea,.448,.467,.166,.143,22]
  ]);
  rod(iron,[bx-.23,by+.25,bz],[bx+.23,by+.25,bz],.039,14);
  for(const a of [-1,1])
    rod(brass,[bx+a*.213,by+.25,bz],[bx+a*.239,by+.25,bz],.047,14,.043);
  // A mooring chain hung clear of the tide on a pair of forged eyes.
  const anchors=[-1.639,-.229],h=5*R-thick+R*.5;
  for(const x of anchors){
    box(iron,x,h,.783,.247,.146,.044,.014);
    box(sea,x,h,.803,.207,.119,.029,.01);
    for(const j of [-1,1]) rod(brass,[x+j*.075,h,.81],[x+j*.075,h,.843],.021,6);
    rod(rust,[x,h,.802],[x,h,.875],.041,12);
    ring(iron,x,h,.885,.054,.016,[0,PI/2,0],18,7);
  }
  const curve=new THREE.CatmullRomCurve3([V(anchors[0],h-.032,.88),V(-1.305,h-.253,.887),
    V(-.945,h-.322,.885),V(-.579,h-.253,.884),V(anchors[1],h-.032,.881)]);
  const link=new THREE.Curve();
  link.getPoint=(u,p=new THREE.Vector3())=>p.set(.056*Math.cos(2*PI*u),.028*Math.sin(2*PI*u),0);
  for(let i=0;i<=18;i++){
    const u=i/18,q=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),curve.getTangentAt(u));
    q.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),PI*(i%2?.618:.118)));
    add(new THREE.TubeGeometry(link,16,.0108,7,true),i%2?wear:iron,...curve.getPointAt(u).toArray(),q);
  }
  return finish();
}

