import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.34,.245,1];

export function createProp() {
  const sack = new THREE.Group();
  sack.name = 'Cinch-top postal canvas sack';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const {sin,cos,PI,exp}=Math;
  const TAU=2*PI, H=.776, segments=88;
  let state=122234;
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);

  // Two ink passes on woven duck, stretched with the canvas itself.
  function postalCloth() {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=2048; canvas.height=1024;
    const ctx=canvas.getContext('2d');
    const blue='#243f55', red='#a44130', linen='#ead6af';
    function fill(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    function path(points,c,w=1,closed=false) {
      ctx.beginPath();
      for (const [x,y] of points)ctx.lineTo(x,y);
      if(closed)ctx.closePath();
      if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
      else{ctx.fillStyle=c;ctx.fill()}
    }
    function ring(x,y,r,c,w=1){
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);
      if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
      else{ctx.fillStyle=c;ctx.fill()}
    }
    const wash=ctx.createLinearGradient(0,0,0,1024);
    for(const [a,c] of [[0,'#f1ddb7'],[.14,'#c6aa83'],[.23,'#e5cda0'],[.5,linen],[.81,'#d5ba92'],[.96,'#a38260'],[1,'#785b40']])wash.addColorStop(a,c);
    fill(0,0,2048,1024,wash);
    // Ticking down both side seams and a reinforced, tar-dyed foot.
    for(const x of [512,1536]){
      fill(x-61,0,122,1024,red);
      fill(x-39,0,78,1024,linen);
      fill(x-32,0,64,1024,blue);
      for(const s of [-1,1]){
        ctx.setLineDash([7,5]);
        path([[x+s*22,0],[x+s*22,1024]],'#cfbb8d',2.8);
        ctx.setLineDash([]);
      }
    }
    fill(0,908,2048,116,blue);
    fill(0,884,2048,11,red);
    fill(0,0,2048,17,blue);
    fill(0,29,2048,9,red);
    ctx.setLineDash([8,6]);for(const y of [10,919,930])path([[0,y],[2048,y]],'#bba780',2.8);ctx.setLineDash([]);
    ctx.lineCap='round';ctx.lineJoin='round';
    // Envelope with a sealing wafer and the undulating bars of a cancellation.
    ctx.save();ctx.translate(1024,587);
    for(const s of [-1,1])for(const k of [-1,0,1]){
      const pts=[];
      for(let j=0;j<=30;j++)pts.push([s*(185+j*4),k*29+sin(j*.24+s)*9]);
      path(pts,blue,11);
    }
    ring(0,0,160,red,12);ring(0,0,143,red,3.5);
    const envelope=[[-108,-64],[108,-64],[108,64],[-108,64]];
    path(envelope,blue,0,true);
    path([[-104,-60],[0,18],[104,-60]],linen,10);
    for(const s of [-1,1])path([[s*104,60],[s*28,0]],linen,8);
    ring(0,17,20,linen,0); ring(0,17,14,red,0);
    for(const s of [-1,1]){
      ring(0,s*105,9,red,0);
      for(const j of [-1,1])path([[j*23,s*105],[j*51,s*105]],blue,5);
    }
    ctx.restore();
    // A brass post horn, silhouetted on the reverse.
    for (const x of [0,2048]){
      ctx.save();ctx.translate(x,587);
      ring(0,0,158,red,9);ring(0,0,141,red,3);
      ctx.rotate(-.33);
      ring(-10,5,59,blue,20);
      path([[-104,-45],[-30,-45]],blue,15);
      path([[-104,-60],[-104,-30]],blue,11);
      path([[-22,-40],[41,-55],[102,-91],[102,22],[37,-12],[-8,-18]],blue,0,true);
      path([[102,-91],[102,22]],blue,12);
      for(const s of [-1,1]){
        path([[s*37,48],[s*36,82]],red,7);
        path([[s*36,73],[s*48,101],[s*24,101]],red,0,true);
      }
      ctx.restore();
    }
    for(let i=0;i<2700;i++) {
      const x=random()*2048,y=random()*1024,r=6+random()*28;
      const spot=ctx.createRadialGradient(x,y,0,x,y,r);
      spot.addColorStop(0,random()<.5?'rgba(139,90,47,.12)':'rgba(255,241,197,.17)');
      spot.addColorStop(1,'rgba(212,179,122,0)');
      fill(x-r,y-r,2*r,2*r,spot);
    }
    for(let i=0;i<2048;i+=4)fill(i,0,1,1024,'rgba(105,81,56,.123)');
    for(let i=0;i<1024;i+=4)fill(0,i,2048,1,'rgba(255,245,215,.195)');
    for(let i=0;i<24000;i++)fill(random()*2048,random()*1024,1+random()*4,.7+random()*2.4,random()<.46?'rgba(112,64,40,.16)':'rgba(241,217,179,.29)');
    const m=new THREE.CanvasTexture(canvas);
    m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=4;
    return m;
  }
  const material=(name,color,roughness=.86,metalness=0,opts={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...opts});
  const cloth=postalCloth();
  const linen=material('Postal service printed cotton duck',cloth?0xe7e4df:0xd3b786,.9,0,{map:cloth,vertexColors:true});
  const lining=material('Undyed canvas lining',0x9d7954,.94,0,{vertexColors:true});
  const binding=material('Indigo twill binding',0x334c60);
  const cord=material('Hemp tie',0x90532a,.84);
  const twist=material('Flax rope strand',0xc8884e);
  const bronze=material('Bronze eyelets',0xba8341,.42,.6);
  const brass=material('Seal brass',0xf1bb6d,.37,.68);
  const recess=material('Shadow inside eyelets',0x422c20);
  const seal=material('Vermilion sealing wax',0xad3725,.46);
  const store=new Map();
  function add(m,g){
    if(!store.has(m))store.set(m,[]);
    store.get(m).push(g.index?g.toNonIndexed():g);
  }
  function tube(m,points,r,n=30,k=7,loop=false){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,loop),n,r,k,loop));
  }
  function fit(m,g,p,up,axis=V(0,1,0)){
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(axis,up.clone().normalize()));
    g.translate(p.x,p.y,p.z); add(m,g);
  }
  function disc(m,p,up,r,h,edges=16){
    fit(m,new THREE.CylinderGeometry(r,r,h,edges),p,up);
  }
  function eye(m,p,up,r,w){
    fit(m,new THREE.TorusGeometry(r,w,6,16),p,up,V(0,0,1));
  }
  // Radius at a series of heights, interpolated as a smooth cubic envelope.
  const profile=[[0,.17],[.01,.212],[.039,.237],[.091,.248],[.19,.259],[.33,.252],[.43,.224],[.525,.185],[.58,.135],[.618,.095],[.64,.067],[.658,.063],[.682,.068],[.721,.102],[H,.142]];
  function radius(y) {
    let n=1;
    while (n<profile.length-1 && profile[n][0]<y)n++;
    const a=profile[n-1], b=profile[n], prev=profile[Math.max(0,n-2)], next=profile[Math.min(n+1,profile.length-1)];
    const h=b[0]-a[0], t=(y-a[0])/h;
    const left=(b[1]-prev[1])/(b[0]-prev[0]), right=(next[1]-a[1])/(next[0]-a[0]);
    return a[1]+(b[1]-a[1])*(3-2*t)*t*t+h*t*(t-1)*((t-1)*left+t*right);
  }
  const bump=(v,w)=>exp(-(v*v)/(w*w));
  function form(a,y,inset=0) {
    const t=y/H, crown=Math.max(0,(y-.661)/.115);
    const pinch=bump(y-.656,.038), shoulders=bump(y-.574,.12);
    const pressure=sin(8*a+5*t+1.2*sin(a*3))+sin(13*a-8*t)*.55;
    const gather=(.021*shoulders+.019*crown)*pressure*(1-.83*pinch)
      -.019*bump(y-.57,.082)*bump(sin(5*a+3*y),.34);
    const pleat=.013*bump(y-.084,.078)*(sin(9*a+15*t)+.46*sin(13*a-17*t))*(1-bump(y,.019));
    const plain=.01*sin(3*a+7*t)+.006*cos(5*a-3*t)+.005*sin(7*a+3*t);
    const wave=.006*sin(33*y+3*sin(3*a)+a)*bump(y-.17,.19);
    const r=radius(y)+gather+pleat+(plain+wave)*(1-pinch)-inset;
    const drift=-.032*t*t+.018*sin(6*t);
    const zScale=.765+.13*bump(y-.655,.087);
    return V(drift+r*sin(a),y+.006*sin(4*a+8*t)*sin(t*PI)**2+.018*crown**2*(sin(4*a+.42)+.49*sin(7*a)),r*cos(a)*zScale+.013*sin(t*4));
  }
  const levels=[0,.004,.01,.018,.028,.04,.053,.067,.081,.088,.093];
  for(let i=1;i<=39;i++)levels.push(.093+(.625-.093)*i/39);
  levels.push(.633,.642,.651,.66,.669,.678,.69,.702,.715,.73,.745,.759,.769,H);
  function buildSkin(rows,inner=false){
    const geo=new THREE.BufferGeometry(),xyz=[],uv=[],rgb=[],index=[];
    for(let j=0;j<rows.length;j++)for(let i=0;i<=segments;i++){
      const u=i/segments, a=(u-.5)*TAU, h=rows[j];
      const p=form(a,h,inner?.0037:0);
      xyz.push(p.x,p.y,p.z);uv.push(u,h/H);
      const shade=inner?.24+.68*((h-.655)/.121):.975-.22*bump(h-.651,.034)-.14*bump(h-.06,.073)+.03*sin(8*a+5*h/H)-.19*bump(h-.572,.085)*bump(sin(5*a+3*h),.35);
      rgb.push(shade,shade,shade);
      const id=i+j*(segments+1),b=id+1,c=id+segments+1,d=c+1;
      if(i<segments && j<rows.length-1) {
        if(!inner)index.push(id,b,c,b,d,c);else index.push(id,c,b,b,c,d);
      }
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setIndex(index);geo.computeVertexNormals();
    // Weld the shading across the wrap point without welding the UVs.
    const n=geo.getAttribute('normal');
    for(let j=0;j<rows.length;j++){
      const k=j*(segments+1);
      const normal=V(0,0,0).fromBufferAttribute(n,k).add(V(0,0,0).fromBufferAttribute(n,k+segments)).normalize();
      for(const v of [k,k+segments])n.setXYZ(v,normal.x,normal.y,normal.z);
    }
    add(inner?lining:linen,geo);
  }
  buildSkin(levels);
  buildSkin(levels.filter(h=>h>.65),true);
  const rim=(h,inset=0)=>Array.from({length:segments},(_,i)=>form(TAU*i/segments,h,inset));
  for(const [y,inner] of [[0,false],[.651,true]]){
    const ring=rim(y,inner?.0037:0);
    const pos=[],uv=[],mid=ring.reduce((p,v)=>p.add(v),V(0,0,0)).multiplyScalar(1/segments);
    for(let i=0;i<segments;i++){
      const a=ring[i],b=ring[(i+1)%segments];
      const triangle=inner?[mid,a,b]:[mid,b,a];
      for(const p of triangle){pos.push(p.x,p.y,p.z);uv.push(p.x,p.z)}
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();add(inner?recess:binding,geo);
  }
  tube(binding,rim(H,.0015),.005,segments,7,true);
  tube(binding,rim(.0875),.0033,segments,6,true);
  for (const s of [-1,1])tube(binding,levels.slice(1).map(h=>form(PI*s/2,h)),.0035,56,6);
  // Brass-lined tie holes follow the fluted mouth's changing normal.
  for(let i=0;i<8;i++){
    const a=i*TAU/8+.17, h=.713;
    const across=form(a+.035,h).sub(form(a-.035,h));
    const up=form(a,h+.003).sub(form(a,h-.003));
    const normal=across.cross(up).normalize();
    const p=form(a,h).addScaledVector(normal,.0026);
    disc(recess,p,normal,.008,.003);
    eye(bronze,p.clone().addScaledVector(normal,.001),normal,.009,.0024);
  }
  function rope(points,r,n,turns) {
    const path=new THREE.CatmullRomCurve3(points);
    add(cord,new THREE.TubeGeometry(path,n,r,7));
    const f=path.computeFrenetFrames(n*2,false);
    for(const offset of [0,PI]) {
      const strand=f.normals.map((v,i)=>{
        const t=i/(n*2),a=turns*t*TAU+offset;
        return path.getPointAt(t).addScaledVector(v,r*.86*sin(a)).addScaledVector(f.binormals[i],r*.86*cos(a));
      });
      tube(twist,strand,r*.30,n*2,4);
    }
  }
  // Two turns, a tucked knot, and sealed loose ends.
  const wrap=[];
  for(let i=0;i<=88;i++){
    const a=.69+i*TAU/44;
    wrap.push(form(a,.644+.032*i/88,-.013));
  }
  rope(wrap,.0095,104,32);
  const knot=V(.008,.656,.056);
  const relative=list=>list.map(([x,y,z])=>V(x,y,z).add(knot));
  tube(cord,relative([[-.021,-.012,0],[-.006,.018,.006],[.017,.013,-.005],[.016,-.011,.009],[-.013,-.015,.017],[-.019,.004,.015],[.006,.009,.017],[.015,-.003,.008]]),.01,36,8);
  const ends=[
    [[-.003,-.007,.013],[.002,-.043,.037],[.02,-.086,.06],[.032,-.125,.09],[.031,-.159,.106]],
    [[.007,.003,.01],[.047,-.023,.017],[.071,-.064,.043],[.083,-.096,.062],[.085,-.128,.067]]
  ];
  ends.forEach((coords,i)=>{
    const pts=relative(coords);
    rope(pts,.0076,32,9);
    const last=pts.at(-1),tip=last.clone().sub(pts.at(-2)).normalize();
    disc(bronze,last,tip,.009,.019);
    disc(brass,last.clone().addScaledVector(tip,.008),tip,.0096,.0035);
    if(i===0){
      const normal=V(.21,.33,.925).normalize();
      const center=last.clone().addScaledVector(tip,.022);
      disc(seal,center,normal,.023,.011,22);
      eye(seal,center.clone().addScaledVector(normal,.0055),normal,.018,.0028);
      disc(brass,center.clone().addScaledVector(normal,.006),normal,.008,.0025,6);
    }
  });
  for(const [m,parts] of store)sack.add(new THREE.Mesh(mergeGeometries(parts),m));
  return sack;
}
