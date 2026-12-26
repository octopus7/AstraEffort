import * as THREE from 'three';

// 고산철쭉 — compact alpine azalea. The root crown is at ground level.
// Closed bark, stems and anthers. Leaves and joined corollas are two-sided.
export const view=[-.365,.66,1];
const T=Math.PI*2, V=(x,y,z)=>new THREE.Vector3(x,y,z), C=c=>new THREE.Color(c);
const up=V(0,1,0), step=(p,d,s)=>p.clone().addScaledVector(d,s);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const circle=(a,b,t)=>a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t));
function frame(d){
  const a=(Math.abs(d.y)>.974?V(0,0,1):up.clone()).addScaledVector(d,Math.abs(d.y)>.974?-d.z:-d.y).normalize();
  return [a,d.clone().cross(a).normalize()];
}
function wash(draw){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  c.width=c.height=256;
  const g=c.getContext('2d');
  g.fillStyle='#fffef9';g.fillRect(0,0,256,256);
  draw(g);
  const m=new THREE.CanvasTexture(c);
  m.colorSpace=THREE.SRGBColorSpace;
  m.anisotropy=2;
  return m;
}
function leafPaint(g){
  // An arched midrib and opposite pairs of looping secondary veins.
  for(const s of [-1,1]){
    g.fillStyle=s<0?'#fffef0':'#ebf3ed';
    g.fillRect(s<0?0:128,0,128,256);
    for(let j=0;j<8;j++){
      const y=247-j*29+(s<0?0:5);
      g.beginPath();g.moveTo(128,y);
      g.bezierCurveTo(128+s*55,y-19,128+s*99,y-21,128+s*119,y-58);
      g.bezierCurveTo(128+s*89,y-23,128+s*46,y-27,128,y-5);
      g.fillStyle=j<5?'#cddbbd':'#e3e9c7';g.fill();
    }
  }
  g.beginPath();g.moveTo(116,256);g.lineTo(128,0);g.lineTo(137,256);
  g.fillStyle='#fff4ab';g.fill();
}
function petals(g){
  // Nectar guides belong on the upper lobe only.
  g.translate(128,128);
  for(let i=0;i<5;i++){
    for(let j=-2;j<=2;j++){
      g.save();g.rotate(i*T/5+j*.182);
      g.fillStyle='rgba(148,45,84,.13)';
      g.beginPath();g.moveTo(-1,-34);g.quadraticCurveTo(-2,-69,2,-116);
      g.quadraticCurveTo(2,-77,2,-33);g.fill();g.restore();
    }
  }
  for(const [x,y,r] of [[-10,44,4],[0,47,3],[12,45,4],[19,56,3],[-20,53,3],
      [-7,56,4.5],[6,59,4],[-25,67,3.2],[-15,72,3.9],[1,75,4.3],[16,70,3.3],
      [26,65,3.7],[9,87,3],[-8,86,2.5],[28,80,2.6],[-26,80,2.9]]){
    g.fillStyle='#913046';g.beginPath();g.ellipse(x,-y,r,r*1.23,x*.018,0,T);g.fill();
  }
}

function batch(name,roughness,map=null) {
  const pos=[],uv=[],color=[],wind=[],ids=[];
  function v(p,c,w,u=0,t=0){
    pos.push(p.x,p.y,p.z);
    uv.push(u,t);color.push(c.r,c.g,c.b);
    wind.push(THREE.MathUtils.clamp(w,0,1));
    return wind.length-1;
  }
  function tri(a,b,c){ ids.push(a,b,c); }
  function quad(a,b,c,d){ ids.push(a,b,c,a,c,d); }
  function link(a,b,reverse=false){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      if(reverse)quad(a[i],b[i],b[j],a[j]);
      else quad(a[i],a[j],b[j],b[i]);
    }
  }
  function mesh(){
    const geometry=new THREE.BufferGeometry();
    for(const [k,arr,size] of [['position',pos,3],['color',color,3],['uv',uv,2],['windWeight',wind,1]])
      geometry.setAttribute(k,new THREE.Float32BufferAttribute(arr,size));
    geometry.setIndex(ids);geometry.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,map,roughness,side:THREE.DoubleSide});
    const m=new THREE.Mesh(geometry,material);m.name=name;
    return m;
  }
  return {v,tri,quad,link,mesh};
}

export function createProp(){
  let seed=591;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const r=(lo,hi)=>lo+(hi-lo)*rand();
  const bark=batch('Weathered cinnamon bark and spring stems',.87);
  const leaves=batch('Waxy alpine leaf • olive midrib',.58,wash(leafPaint));
  const corolla=batch('Azalea pink • wine nectar guides',.8,wash(petals));
  const pollen=batch('Ivory filaments and saffron pollen',.67);
  const node=(p,w)=>({p,w});

  // Build the old wood with an irregular circumference, carried down every fork.
  function branch(path,widths,colors,n=6,cap=false){
    let previous,axis;
    const lobes=Array.from({length:n},()=>[r(.91,1.12),r(.73,1.23)]);
    for(let i=0;i<path.length;i++){
      const {p,w}=path[i],lo=path[Math.max(0,i-1)],hi=path[Math.min(path.length-1,i+1)];
      const d=(!w?up.clone():hi.p.clone().sub(lo.p).normalize());
      axis=axis?axis.addScaledVector(d,-axis.dot(d)).normalize():frame(d)[0];
      const side=d.clone().cross(axis);
      const ring=lobes.map(([k,light],j)=>{
        const a=T*j/n;
        const q=step(p,circle(axis,side,a),widths[i]*k);
        return bark.v(q,C(colors[i]).multiplyScalar(light),w,j/n,i/(path.length-1));
      });
      if(previous)bark.link(previous,ring);
      else if(cap)for(let k=2;k<n;k++)bark.tri(ring[0],ring[k],ring[k-1]);
      previous=ring;
    }
    for(let k=2;k<n;k++)bark.tri(previous[0],previous[k-1],previous[k]);
    return path[path.length-1];
  }

  // Broadest above the middle, slightly folded around the midrib. Tips twist down.
  function leaf(root,axis,radial,lift,len,hue){
    const dir=radial.clone().addScaledVector(axis,lift).normalize();
    const side=radial.clone().cross(axis).normalize();
    const normal=side.clone().cross(dir).normalize();
    const width=len*r(.173,.231),twist=r(-.58,.58),bow=r(.093,.238),skew=r(-.15,.15);
    const base=C(0x14463c).lerp(C(0x4d803d),hue);
    const edge=C(0x257447).lerp(C(0x98bd4c),hue);
    let prev;
    for(const [j,t] of [0,.18,.43,.70,.889,1].entries()){
      const k=[.05,.43,.831,1,.72,.05][j];
      const middle=step(root.p,dir,len*t)
        .addScaledVector(normal,bow*len*Math.sin(t*Math.PI)-len*.064*t*t)
        .addScaledVector(side,skew*len*t*t);
      const wing=circle(side,normal,twist*t*t);
      const w=root.w+(ramp(root.w)-root.w)*t;
      const tone=mix(base,edge,t*.88);
      const ids=[-1,0,1].map(s=>{
        const p=step(middle,wing,width*k*s);
        if(s)p.addScaledVector(normal,k*width*(-.27+.095*Math.sin(8*t+s)));
        const col=s?tone.clone().multiplyScalar(s===1?.94:.88):tone.clone().lerp(C(0xc3c949),.085+.043*hue);
        return leaves.v(p,col,w,.5+.486*s,t);
      });
      if(prev)for(let k=0;k<2;k++)leaves.quad(prev[k],prev[k+1],ids[k+1],ids[k]);
      prev=ids;
    }
  }
  function ramp(w){return .64+.36*w;}
  function rosette(root,d,n,size,hue,baseTilt){
    const [u,v]=frame(d),angle=rand()*T;
    for(let j=0;j<n;j++){
      const a=angle+j*2.39996+r(-.18,.18);
      const radial=circle(u,v,a);
      const lift=baseTilt+.69*j/n+r(-.17,.17)-.54*radial.y;
      leaf(root,d,radial,lift,size*r(.78,1.15),THREE.MathUtils.clamp(hue+r(-.18,.18),0,1));
    }
  }

  function anther(p,d,span,size,w){
    const offset=step(p,d,size*.77),tip=step(p,d,-size*.89);
    const a=pollen.v(offset,C(0xffc966),w,.5,1),b=pollen.v(tip,C(0xcd622d),w,.5,0);
    const axis=span.clone().addScaledVector(d,-d.dot(span)).normalize(),side=d.clone().cross(axis);
    const ring=[0,1,2].map(k=>pollen.v(step(p,circle(axis,side,T*k/3),size*.61),C(0xffa437),w,k/3,.5));
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      pollen.tri(a,ring[i],ring[j]);pollen.tri(b,ring[j],ring[i]);
    }
  }

  function bloom(root,d,size,pigment){
    const [a,b]=frame(d),twist=r(-.18,.18),len=size*r(1.04,1.21);
    const hood=[r(1.11,1.23),1,r(.88,1),r(.9,1),r(.98,1.07)];
    const pink=mix(C(0xe53054),C(0xd63e94),pigment);
    const rim=mix(C(0xff7f86),C(0xffb1d9),pigment);
    const colors=[C(0xa52254),C(0xc9265c),pink,rim];
    const wind=root.w;
    let last;
    for(let j=0;j<4;j++){
      const row=[];
      for(let i=0;i<20;i++){
        const lobe=Math.round(i/4)%5,fold=[1,.913,.04,.913][i%4],theta=i*T/20+twist;
        const flank=hood[lobe];
        const edge=(.63+.37*fold)*flank;
        const R=[.12,.265,.503+.07*fold,edge][j];
        const axial=[0,.51,.81,1+.05*Math.cos(3*theta)+.047*Math.sin(5*theta)-.048*fold][j];
        const pos=step(root.p,d,axial*len).addScaledVector(circle(a,b,theta),R*size);
        const hue=colors[j].clone();
        if(j===3)hue.lerp(pink,.49*(1-fold)+.17*Math.cos(3*theta)**2);
        if(j===2&&lobe===0)hue.lerp(C(0xffbb95),.27);
        const U=[.055,.153,.302,.476][j];
        row.push(corolla.v(pos,hue,wind+(1-wind)*axial,.5+Math.sin(i*T/20)*U,.5+Math.cos(i*T/20)*U));
      }
      if(last)corolla.link(last,row,true);
      last=row;
    }
    // The arching filaments rise from inside the funnel, pointing away from the upper lobe.
    for(let j=0;j<5;j++){
      const t=1.98+j*.595,rad=circle(a,b,t);
      const reach=r(1.06,1.34);
      const start=step(root.p,d,len*.10),base=step(root.p,d,len*.81).addScaledVector(rad,size*.102);
      const tip=step(root.p,d,len*reach).addScaledVector(rad,size*.275).addScaledVector(a,-size*.07);
      const side=circle(a,b,t+Math.PI*.5);
      let prev;
      for(const [i,p] of [start,base,tip].entries()){
        const ww=wind+(1-wind)*[.08,.75,1][i];
        const pair=[-1,1].map(s=>pollen.v(step(p,side,s*size*.021),C(i?0xffedbd:0xffba81),ww,s*.5+.5,i*.5));
        if(prev)pollen.quad(prev[0],prev[1],pair[1],pair[0]);
        prev=pair;
      }
      anther(tip,d,side,size*.098,1);
    }
  }
  function bud(root,d,l){
    const end=node(step(root.p,d,l),ramp(root.w));
    const path=[root,node(step(root.p,d,l*.32),root.w+.044),node(step(root.p,d,l*.69),root.w+.12),end];
    branch(path,[l*.144,l*.286,l*.241,l*.06],[0x77843a,0xce3857,0xf04e84,0xff9db0],5);
  }
  function truss(root,d,count,pigment){
    const [u,v]=frame(d);
    const spin=rand()*T;
    const lean=r(.72,.96);
    for(let i=0;i<count;i++){
      const direct=i===0;
      const a=spin+i*T/(count-1);
      const radial=circle(u,v,a);
      const s=direct?.19:lean+r(-.066,.06);
      const ray=radial.clone().multiplyScalar(s).addScaledVector(d,Math.sqrt(1-Math.min(1,s*s))).normalize();
      const neck=node(step(root.p,d,direct?.034:.022).addScaledVector(radial,direct?.003:.021),root.w+.137);
      branch([root,neck],[.0026,.0038],[0x738142,0xbc5b53],4);
      bloom(neck,ray.lerp(up,.095).normalize(),r(.034,.040),pigment);
    }
    if(rand()>.28){
      const rad=circle(u,v,spin+T/(count-1)*.5);
      const ray=rad.clone().addScaledVector(d,.92).normalize();
      const p=node(step(root.p,ray,.031),root.w+.105);
      branch([root,p],[.002,.003],[0x74803c,0x8d843a],4);
      bud(p,ray,r(.029,.037));
    }
  }

  function fork(parent,x,y,z,radius){
    const p=V(x,y,z),middle=mix(parent.p,p,.54);
    middle.x+=r(-.019,.019);middle.z+=r(-.015,.015);middle.y-=r(.012,.033);
    const out=node(p,parent.w+.118);
    return branch([parent,node(middle,parent.w+.064),out],[radius,radius*.847,radius*.621],
      [0x6c372f,0x864535,0x98533d],6);
  }
  function shoot(from,x,y,z,n=0){
    const tip=V(x,y,z),outward=V(x,.103,z).normalize();
    const bend=mix(from.p,tip,.54).addScaledVector(outward,.015);
    bend.y=Math.max(from.p.y+.012,bend.y-.025);
    const elbow=node(bend,from.w+.101);
    const end=node(tip,from.w+.206);
    const axis=tip.clone().sub(bend).normalize().lerp(outward,.38).normalize();
    branch([from,elbow,end],[.0069,.0048,.0033],[0x865336,0x9c6139,0x8e8741],5);
    if(n>0){
      rosette(elbow,axis,5,.083,.21,-.66);
      rosette(end,axis,8,.096,r(.28,.63),-.48);
      truss(end,axis,n,rand());
    }else{
      rosette(end,axis,7,r(.072,.097),r(.29,.92),-.24);
      if(rand()<.64)bud(end,axis,.027);
    }
  }
  const base=node(V(0,0,0),0);
  const heart=node(V(-.016,.048,.002),.054);
  const knuckle=node(V(.006,.108,-.011),.107);
  branch([base,node(V(-.009,.018,.004),.016),heart,knuckle],
    [.036,.029,.022,.016],[0x603c33,0x6c3d2c,0x78422d,0x81452c],9,true);
  // Staggered tiers, including young shoots below the main flowering canopy.
  const left=fork(heart,-.142,.14,.018,.015);
  const right=fork(heart,.138,.113,.041,.015);
  const crown=fork(knuckle,-.016,.244,-.059,.014);
  const far=fork(knuckle,.103,.155,-.121,.012);
  const west=fork(knuckle,-.128,.201,-.098,.014);
  const near=fork(heart,-.012,.129,.127,.011);
  shoot(left,-.249,.174,.094,3);
  shoot(left,-.275,.246,-.041,4);
  shoot(left,-.20,.096,-.041);
  shoot(left,-.121,.163,.159);
  shoot(right,.204,.184,.159,4);
  shoot(right,.283,.226,-.003,3);
  shoot(right,.206,.102,.095);
  shoot(right,.083,.155,.127);
  shoot(crown,.018,.379,-.084,5);
  shoot(crown,.104,.329,.038,4);
  shoot(crown,-.072,.287,.077,4);
  shoot(crown,-.109,.302,-.044);
  shoot(far,.202,.269,-.149,4);
  shoot(far,.027,.203,-.223,3);
  shoot(far,.11,.133,-.211);
  shoot(far,.231,.173,-.087);
  shoot(west,-.148,.306,-.145,4);
  shoot(west,-.179,.169,-.19);
  shoot(west,-.067,.209,-.219);
  shoot(near,.019,.206,.203,4);
  shoot(near,-.091,.103,.182);
  shoot(near,.109,.108,.193);
  shoot(near,.044,.253,.119,4);
  shoot(left,-.199,.211,.053);
  shoot(crown,.025,.282,.006);
  shoot(right,.161,.208,.09);

  const shrub=new THREE.Group();
  shrub.name='고산철쭉';
  shrub.add(bark.mesh(),leaves.mesh(),corolla.mesh(),pollen.mesh());
  return shrub;
}
