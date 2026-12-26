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

export const view=[1.22,.65,1.23];

// A slow geared sluice winch. Footprint bolts land at x=±.468, z=±.546 m.
// Drum axis y=.67. A 12 tooth pinion turns the 36 tooth bull gear.
export function createProp(){
  const {material,add,box,rod,strap,ring,finish}=workshop(17414);
  const green=material('Bottle green stove enamel',0x226360,.41,.35);
  const edge=material('Raised sea green ribbing',0x388582,.45,.32);
  const base=material('Blackened cast iron',0x293c48,.52,.47);
  const iron=material('Cold rolled steel',0x87969a,.39,.66);
  const grip=material('Turned walnut',0xa65b31,.43,.09);
  const paint=material('Vermilion wheel enamel',0xb74832,.4,.37);
  const red=material('Worn red oxide',0x7c3226,.49,.43);
  const gold=material('Brushed yellow gunmetal',0xd29748,.32,.68);
  const rim=material('Cast bell bronze',0xa77542,.44,.59);
  const rope=material('Greased steel cable',0x81766a,.53,.48);
  const porcelain=material('Ivory enamel',0xf2e0bc,.43,.15);
  const X=[0,PI/2,0], H=.67, P=.96, F=Math.sqrt(.52**2-(P-H)**2);
  function axle(m,x,y,z,l,r,n=22,r2=r){
    rod(m,[x-l*.5,y,z],[x+l*.5,y,z],r,n,r2);
  }
  function bolt(x,y,z,s,m=gold,r=.018) {
    axle(base,x,y,z,.009,r*1.33,10);
    axle(m,x+s*.01,y,z,.019,r,6);
  }
  function oilCup(x,y,z){
    const stem=(m,a,b,r0,r1)=>rod(m,[x,y+a,z],[x,y+b,z],r0,12,r1);
    stem(gold,0,.034,.016,.018);
    stem(rim,.027,.048,.019,.03);
    stem(gold,.047,.074,.03,.03);
    stem(base,.074,.078,.032,.032);
    stem(gold,.078,.088,.033,.025);
  }
  function plate(mat,path,x,y,z,thick,bevel=.005) {
    const g=new THREE.ExtrudeGeometry(path,{depth:thick-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:18});
    add(g,mat,x-thick/2+bevel,y,z,X);
  }
  // The profile is drawn in z,y as seen from the drive end.
  function profile(m,x,d,points,bevel){
    plate(m,new THREE.Shape(points.map(([z,y])=>new THREE.Vector2(-z,y))),x,0,0,d,bevel);
  }
  function brace(mat,x,y0,z0,y1,z1,size,r=.006,width=.093){
    const dy=y1-y0,dz=z1-z0;
    box(mat,x,(y0+y1)*.5,(z0+z1)*.5,width,Math.hypot(dy,dz),size,r,[Math.atan2(dz,dy),0,0]);
  }
  // Two pierced cast standards, spread feet, captive bearing caps and oil reservoirs.
  for(const s of [-1,1]){
    const x=s*.468;
    box(base,x,.027,0,.225,.054,1.236,.011);
    box(green,x,.072,0,.204,.071,1.205,.012);
    box(edge,x,.111,0,.181,.023,1.15,.007);
    for(const j of [-1,1]){
      for(const q of [-1,1]){
        const a=x+q*.059,z=j*.54;
        rod(base,[a,.116,z],[a,.136,z],.033,12);
        rod(iron,[a,.136,z],[a,.165,z],.024,6);
        rod(gold,[a,.16,z],[a,.174,z],.013,8);
      }
      box(green,x,.158,j*.392,.157,.095,.164,.013);
    }
    profile(green,x,.091,[[-.477,.15],[-.465,.23],[-.141,.711],[-.073,.749],[.07,.749],
      [.351,1.0],[.483,1.0],[.49,.85],[.457,.18],[.316,.18],[.31,.391],[.27,.46],[.163,.52],
      [.046,.537],[-.077,.52],[-.159,.476],[-.245,.372],[-.339,.15]],.013);
    // Window through the high portion of each casting.
    brace(edge,x,.19,-.438,.681,-.11,.043,.008,.134);
    brace(edge,x,.187,.415,.93,.45,.045,.008,.137);
    brace(edge,x,.596,.066,.603,.425,.049,.008,.125);
    brace(edge,x,.697,.073,.978,.395,.042,.008,.124);
    for(const k of [-1,1]){
      profile(base,x+k*.047,.011,[[.177,.652],[.362,.652],[.37,.815]],.002);
      profile(green,x+k*.053,.007,[[.207,.663],[.35,.663],[.358,.79]],.0015);
    }
    for (const [y,z,r] of [[H,0,.13],[P,F,.09]]) {
      axle(base,x,y,z,.148,r,20);
      axle(green,x,y,z,.155,r*.858,20);
      axle(gold,x,y,z,.174,r*.67,20);
      axle(base,x,y,z,.185,r*.507,18);
      box(green,x,y+r*.716,z,.108,.06,r*1.51,.011);
      for(const j of [-1,1]) rod(iron,[x,y+r*.755,z+j*r*.61],[x,y+r*.72+.045,z+j*r*.61],.016,6);
      oilCup(x,y+r*.726+.028,z);
    }
    // Drum flanges folded over the coiled cable.
    axle(base,s*.347,H,0,.051,.292,36);
    axle(green,s*.352,H,0,.052,.274,32);
    axle(base,s*.365,H,0,.046,.139,26);
    ring(iron,s*.368,H,0,.283,.012,X,36,6);
    ring(rim,s*.318,H,0,.272,.007,X,32,6);
    for(let i=0;i<8;i++) {
      const a=PI*.25*i;
      bolt(s*.379,H+Math.sin(a)*.224,Math.cos(a)*.224,s,iron,.015);
    }
    for(const z of [-.409,.411]) bolt(x+s*.074,.174,z,s);
  }
  for(const z of [-.41,.41]){
    axle(base,0,.156,z,.878,.028,12);
    for(const s of [-1,1]) axle(gold,s*.366,.156,z,.119,.038,14);
  }
  axle(iron,0,H,0,1.547,.055);
  axle(base,0,H,0,.663,.195,32);
  axle(iron,0,P,F,1.57,.033,18);
  for(const s of [-1,1]){
    axle(rim,s*.35,P,F,.052,.051,14);
    axle(gold,s*.328,P,F,.012,.055,14);
  }
  // A continuous helical lay, leaving the drum from the front tangent.
  const helical=new THREE.Curve();
  helical.getPoint=(t,v=new THREE.Vector3())=>{
    const a=2*PI*(t-1)*30, n=t*30;
    const radius=.209+.031*Math.min(1,Math.max(0,n-18.5));
    return v.set(.302-.032*Math.abs(n-19),H-radius*Math.sin(a),radius*Math.cos(a));
  };
  add(new THREE.TubeGeometry(helical,30*20,.01565,8,false),rope,0,0,0);
  rod(rope,[-.05,H,.24],[-.05,.372,.24],.01565,10);
  rod(rim,[-.05,.32,.24],[-.05,.428,.24],.029,14,.023);
  for(const y of [.335,.408]) rod(gold,[-.05,y,.24],[-.05,y+.017,.24],.033,12);
  ring(iron,-.05,.298,.24,.031,.01,null,16,6);
  const hook=new THREE.CatmullRomCurve3([[-.05,.266,.24],[-.05,.243,.24],[-.005,.185,.24],
    [-.022,.14,.24],[-.09,.133,.24],[-.114,.195,.24]].map(v=>V(...v)));
  add(new THREE.TubeGeometry(hook,15,.018,8,false),iron,0,0,0);
  rod(iron,[-.114,.194,.24],[-.106,.218,.24],.018,9,.003);
  // Spoked wheel. The cut teeth share a pitch circle with the smaller pinion.
  const pitchAngle=Math.atan2(P-H,-F);
  function cog(N,R,x,y,z,start,opening,isLarge){
    const outline=new THREE.Shape(),step=2*PI/N;
    for(let i=0;i<N;i++){
      for(const [a,h] of [[-.49,-.016],[-.31,-.016],[-.195,.002],[-.137,.019],[.137,.019],[.2,.002],[.31,-.016]]){
        const angle=start+(i+a)*step,u=(R+h)*Math.cos(angle),v=(R+h)*Math.sin(angle);
        if(!i&&a===-.49) outline.moveTo(u,v);else outline.lineTo(u,v);
      }
    }
    outline.closePath();
    const hole=new THREE.Path();
    hole.absarc(0,0,opening,0,2*PI,true);outline.holes.push(hole);
    plate(isLarge?rim:iron,outline,x,y,z,.066,.0023);
  }
  cog(36,.39,.634,H,0,pitchAngle,.327,true);
  cog(12,.13,.634,P,F,pitchAngle+PI+PI/12,.057,false);
  axle(base,.635,P,F,.085,.083,24);
  axle(gold,.684,P,F,.034,.06,16);
  // Cast wheel body with six slightly swept ribs.
  const wheel=new THREE.Shape();wheel.absarc(0,0,.345,0,2*PI);
  const hole=new THREE.Path();hole.absarc(0,0,.287,0,2*PI,true);
  wheel.holes.push(hole);plate(paint,wheel,.634,H,0,.083,.005);
  for(let i=0;i<6;i++){
    const a=i*PI/3+.15;
    function spoke(x,w,mat,t) {
      const p=[[.069,-.87],[.11,-.68],[.261,-.06],[.299,-.18],[.305,1.48],[.263,1.25],[.14,1.05],[.069,.9]];
      const shape=new THREE.Shape(p.map(([r,b])=>new THREE.Vector2(r*Math.cos(a)-b*w*Math.sin(a),r*Math.sin(a)+b*w*Math.cos(a))));
      plate(mat,shape,x,H,0,t,.005);
    }
    spoke(.634,.034,paint,.068);
    spoke(.666,.013,red,.026);
    bolt(.679,H+Math.sin(a+.067)*.313,-Math.cos(a+.067)*.313,1,gold,.015);
  }
  for(const s of [-1,1]) ring(gold,.634+s*.042,H,0,.338,.005,X,40,6);
  axle(red,.642,H,0,.11,.119,30);
  axle(paint,.683,H,0,.057,.102,28);
  axle(gold,.716,H,0,.031,.079,24);
  axle(iron,.74,H,0,.046,.055,20);
  axle(base,.77,H,0,.025,.048,6);
  axle(gold,.788,H,0,.024,.027,8);
  // Offset hand crank and glazed wooden grip.
  const gy=P+.305,gz=F+.138;
  brace(paint,.762,P,F,gy,gz,.059,.011,.044);
  axle(red,.759,P,F,.072,.054);
  axle(gold,.801,P,F,.024,.037,6);
  axle(base,.778,gy,gz,.078,.037,14);
  axle(iron,.916,gy,gz,.29,.015,12);
  axle(gold,.824,gy,gz,.026,.039,16);
  axle(grip,.879,gy,gz,.097,.033,16,.043);
  axle(grip,.98,gy,gz,.105,.043,16,.033);
  axle(gold,1.036,gy,gz,.019,.035,16,.03);
  // Opposite side brake drum with brass friction band, pawl and safety lever.
  axle(base,-.638,H,0,.136,.236,32);
  axle(rim,-.633,H,0,.093,.25,32);
  axle(green,-.689,H,0,.048,.201,32);
  ring(gold,-.713,H,0,.179,.007,X,30,6);
  axle(base,-.733,H,0,.071,.09,22);
  axle(gold,-.772,H,0,.036,.059,6);
  for(let i=0;i<6;i++){
    const a=PI/3*i;
    bolt(-.714,H+.133*Math.sin(a),.133*Math.cos(a),-1,iron,.018);
  }
  axle(green,-.636,P,F,.103,.108,24);
  axle(iron,-.692,P,F,.05,.085,20);
  axle(gold,-.735,P,F,.064,.053,6);
  axle(iron,-.594,.45,-.286,.241,.036,16);
  axle(gold,-.713,.45,-.286,.033,.057,16);
  brace(edge,-.637,.45,-.285,.65,-.231,.049,.007,.075);
  brace(base,-.665,.45,-.286,1.18,-.497,.05,.01,.046);
  rod(gold,[-.665,1.069,-.465],[-.665,1.117,-.477],.041,12);
  rod(paint,[-.665,1.116,-.477],[-.665,1.291,-.527],.04,14,.047);
  rod(porcelain,[-.665,1.29,-.527],[-.665,1.322,-.536],.047,14,.038);
  return finish();
}

