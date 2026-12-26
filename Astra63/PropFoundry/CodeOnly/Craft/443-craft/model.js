import * as THREE from 'three';

// 공구 상자. An open joiner's caddy, 54 cm long. Base centred at floor level.
export const view=[.54,.49,1];
const V=(...args)=>new THREE.Vector3(...args);
const tau=2*Math.PI;
const {sin,cos}=Math;

function brushed(painted){
  if(typeof document==='undefined')return null;
  const tile=document.createElement('canvas');
  tile.width=1024;tile.height=256;
  const g=tile.getContext('2d');
  g.fillStyle=painted?'#247d7c':'#f9ebd0';g.fillRect(0,0,1024,256);
  for(let j=0;j<130;j++){
    g.beginPath();
    for(let x=0;x<1030;x+=5){
      const d=Math.hypot((x-189)*.37,j*2-75);
      const knot=Math.sign(j*2-75)*29*Math.exp(-d/28);
      const y=j*2+3*sin(.011*x+j*.05)+1.6*cos(.032*x+j*.17)+.79*sin(.06*x-j)+knot;
      g.lineTo(x,y);
    }
    g.strokeStyle=painted?(j%3===0?'rgba(177,219,172,.135)':'rgba(5,43,45,.133)'):
      j%5===1?'rgba(139,71,32,.38)':'rgba(143,82,33,.22)';
    g.lineWidth=.5+1.9*(1+sin(j*19))*.5;g.stroke();
  }
  for(let i=1;i<5;i++){
    g.beginPath();g.ellipse(189,74,12*i,6*i,.03,0,tau);
    g.strokeStyle=painted?'rgba(4,45,45,.21)':'rgba(97,40,16,.42)';g.lineWidth=2;g.stroke();
  }
  if(painted){
    for(let i=0;i<89;i++){
      const x=512+501*sin(i*35.71),y=i%3===1?254-14*(1+cos(i)):8*(1+.86*sin(i*9));
      const w=3+45*(.5+.5*cos(i*12.42))**6,h=2+3*(1+sin(i*47.13));
      g.beginPath();g.moveTo(x-w,y);g.lineTo(x-w*.2,y+h*.3);
      g.lineTo(x+.14*w,y+h*.85);g.lineTo(x+w,y-1);g.lineTo(x+.23*w,y-.41*h);
      g.fillStyle=i%3?'rgba(196,136,72,.8)':'rgba(237,195,119,.8)';g.fill();
    }
  }
  const map=new THREE.CanvasTexture(tile);
  map.name=painted?'Flaking blue-green paint':'Fine ash grain';
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function createProp(){
  // Dimensions below are specified in millimetres, converted on assembly.
  const box=new THREE.Group();box.name='공구 상자';
  const mats=[];
  function surface(name,rough,metal=0,map=null){
    const m={name,rough,metal,map,p:[],c:[],uv:[],idx:[]};mats.push(m);return m;
  }
  const paint=surface('Chipped blue spruce enamel',.79,0,brushed(true));
  const oak=surface('Oiled ash and red oak',.69,0,brushed(false));
  const hide=surface('Russet bridle leather',.77);
  const metal=surface('Forged tool steel',.48,.72);
  const bronze=surface('Brass pins and ferrules',.39,.72);
  const enamel=paint.map?0xffffff:0x297d7b;
  const bright=0xd49b46,dull=0x977043,iron=0x455363,steel=0x98acb6;

  function vertex(m,p,h,l,u,v){
    const c=new THREE.Color(h).multiplyScalar(l);
    const k=m.p.length/3;
    m.p.push(.001*p.x,.001*p.y,.001*p.z);
    m.c.push(c.r,c.g,c.b);m.uv.push(u,v);return k;
  }
  function axes(a,b,hint=[0,0,1]){
    const p=V(...a),dir=V(...b).sub(p),len=dir.length(),t=dir.clone().normalize();
    const x=V().crossVectors(t,V(...hint));
    if(x.lengthSq()<.01)x.crossVectors(t,V(0,1,0));
    x.normalize();
    const z=x.clone().cross(t);
    return (v,u,w)=>p.clone().addScaledVector(t,v*len).addScaledVector(x,u).addScaledVector(z,w);
  }
  function shell(m,h,n,rows,fn,cap=true){
    for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++){
      const [p,u,v,l]=fn(rows[j],i%n,i/n,j);
      const a=vertex(m,p,h,l,u,v);
      if(j+1<rows.length&&i<n)m.idx.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);
    }
    if(!cap)return;
    for(const j of [0,rows.length-1]){
      const first=m.p.length/3;
      for(let i=0;i<n;i++){
        const [p,u,v,l]=fn(rows[j],i,i/n,j);
        vertex(m,p,h,l*.85,.52+.21*cos(tau*i/n),.45+.24*sin(tau*i/n));
      }
      for(let i=1;i<n-1;i++)m.idx.push(first,first+i+(j===0?1:0),first+i+(j===0?0:1));
    }
  }
  function timber(m,h,a,b,w,d,r=2,offset=0,hint){
    const f=axes(a,b,hint),len=V(...a).distanceTo(V(...b)),z=d*.5,x=w*.5;
    const bevel=Math.min(r,x*.56,z*.56,len*.32);
    const k=bevel/len,e=bevel;
    const ring=[[-x+e,z],[-x+1.4*e,z],[x-1.4*e,z],[x-e,z],[x,z-e],[x,-z+e],[x-e,-z],[x-1.4*e,-z],[-x+1.4*e,-z],[-x+e,-z],[-x,-z+e],[-x,z-e]];
    shell(m,h,12,[[0,.92,.72],[k,1,1.08],[1-k,1,1],[1,.92,.83]],([v,s,l],i)=>{
      const [u,a]=ring[i];
      const light=l*[.77,1.02,1,.82,.76,.79,.89,1.05,.93,.78,.88,.83][i];
      return [f(v,s*u,s*a),v+offset,.5+u/w,light];
    });
  }
  function plank(m,h,x,y,z,w,height,d,r,o){
    timber(m,h,[x-w/2,y,z],[x+w/2,y,z],height,d,r,o);
  }
  function lathe(m,h,a,b,profile,n=12){
    const f=axes(a,b);
    shell(m,h,n,profile,([t,r,l=1],i,u)=>[f(t,r*sin(tau*u),r*cos(tau*u)),t,u,l*(.94+.065*cos(u*tau))]);
  }
  function rod(m,h,a,b,r,n=12){
    const d=Math.min(.24,.14*r/V(...a).distanceTo(V(...b)));
    lathe(m,h,a,b,[[0,r*.87,.68],[d,r,1.09],[1-d,r,1],[1,r*.87,1.24]],n);
  }
  function rivet(a,dir,r,h=bright){
    const b=V(...a).addScaledVector(V(...dir),.51*r).toArray();
    lathe(bronze,h,a,b,[[0,r],[.4,r],[.86,r*.74],[1,.36*r]],9);
  }
  // Silhouette-cut components with a rounded over edge.
  function cut(m,h,shape,base,thickness,bevel,rot=0,uv=(x,y)=>[x/210,y/82]){
    const geo=new THREE.ExtrudeGeometry(shape,{depth:thickness-2*bevel,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel,curveSegments:6});
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)+bevel-thickness/2;
      const point=V(base[0]+cos(rot)*x+sin(rot)*z,base[1]+y,base[2]-sin(rot)*x+cos(rot)*z);
      const [u,v]=uv(x,y);
      const l=(Math.abs(z)<thickness*.43?.78:1)*(.82+.26*Math.min(1,point.y/210));
      m.idx.push(vertex(m,point,h,l,u,v));
    }
    geo.dispose();
  }
  function path(pts,hole=false){
    const f=hole?new THREE.Path():new THREE.Shape();
    pts.forEach(([x,y],i)=>i?f.lineTo(x,y):f.moveTo(x,y));f.closePath();return f;
  }

  // Twin arched cheeks take the tenons of the carrying bar.
  plank(oak,0x965025,0,13,0,532,20,224,3,.06);
  plank(oak,0x89522e,0,61,0,480,82,8,1.6,.38);
  const cheek=new THREE.Shape();
  cheek.moveTo(-109,14);cheek.lineTo(109,14);cheek.lineTo(109,140);
  cheek.bezierCurveTo(105,183,70,183,51,233);
  cheek.bezierCurveTo(35,274,26,281,0,281);
  cheek.bezierCurveTo(-26,281,-35,274,-51,233);
  cheek.bezierCurveTo(-70,183,-105,183,-109,140);
  cheek.closePath();
  for(const s of [-1,1]){
    cut(paint,enamel,cheek,[s*257,0,0],19,3,Math.PI/2,(x,y)=>[.08+y/374,.5+x/226]);
    rod(metal,iron,[s*265,244,0],[s*272,244,0],26,16);
    rod(bronze,bright,[s*271,244,0],[s*276,244,0],20,16);
    rod(oak,0xb27439,[s*275,244,0],[s*278,244,0],14,14);
    for(const f of [-1,1]){
      rivet([s*267,153,70*f],[s,0,0],5);
      // Blackened wraparound corner guards and brass clinch nails.
      plank(metal,iron,s*244,76,124*f,48,137,7,2);
      plank(metal,iron,s*268,76,101*f,7,137,45,2);
      plank(metal,0x35414d,s*245,10,102*f,55,20,53,2);
      for(const y of [22,67,126]){
        rivet([s*241,y,127*f],[0,0,f],6);
        rivet([s*271,y,93*f],[s,0,0],5.3);
      }
    }
  }
  for(const f of [-1,1]){
    for(let i=0;i<2;i++){
      plank(paint,enamel,0,52+62*i,114*f,528,61,16,2.3,(i+f)*.241);
    }
    plank(oak,0xd6974e,0,148,114*f,532,10,20,1.8,(f+.8)*.29);
    for(const x of [-200,200])rivet([x,115,121.7*f],[0,0,f],4.2,dull);
  }
  // Carrying grip with a tight spiral of saddle leather between ferrules.
  rod(oak,0xc68a45,[-251,244,0],[251,244,0],15.6,16);
  lathe(hide,0x844126,[-93,244,0],[93,244,0],[[0,17],[.049,21],[.19,19.5],[.56,18.3],[.81,19.5],[.951,21],[1,17]],18);
  for(const s of [-1,1]){
    rod(bronze,bright,[s*87,244,0],[s*99,244,0],21.7,16);
    rod(metal,iron,[s*221,244,0],[s*250,244,0],18,16);
  }
  shell(hide,0xbb6837,4,Array.from({length:145},(_,i)=>i/144),(t,i,u)=>{
    const a=t*tau*9,r=19.45+2.5*(2*t-1)**2;
    return [V(-85+170*t+1.7*sin(u*tau),244+(r+1.24*cos(u*tau))*sin(a),(r+1.24*cos(u*tau))*cos(a)),t,u,.88];
  });

  // A folding rule rides outside the tray in two short leather keepers.
  for(let j=0;j<3;j++){
    plank(oak,j===2?0xffc453:0xe5a442,0,82,129+6*j,261,29,6,1.3,.32);
    for(const s of [-1,1])plank(bronze,dull,s*123,82,129+6*j,17,29.6,6.6,1);
  }
  for(const x of [-122,122])rivet([x,82,144],[0,0,1],5);
  for(let i=-22;i<=22;i++){
    const h=i%10===0?14:i%2===0?10:5;
    const x=i*5;
    const p=[[x-.6,96-h],[x+.6,96-h],[x+.6,95],[x-.6,95]];
    for(const j of [0,1,2,0,2,3])metal.idx.push(vertex(metal,V(...p[j],144.2),0x513320,1,.5,.5));
  }
  for(const s of [-1,1]){
    const x=s*84;
    const keeper=[[40,121],[46,125],[56,125],[62,146],[67,151],[96,151],[102,147],[111,125],[120,125],[125,121]];
    shell(hide,0x91421e,8,keeper,([y,z],i,u,j)=>{
      const edge=[[-10,2],[-8,3],[8,3],[10,2],[10,-2],[8,-3],[-8,-3],[-10,-2]][i];
      return [V(x+edge[0],y,z+edge[1]),u,y/125,j%2?.9:1.09];
    });
    for(const y of [49,117])rivet([x,y,127.5],[0,0,1],4.9);
  }

  // Tray contents: forged claw hammer, turned chisels and short panel saw.
  const hammerA=[-74,29,50],hammerB=[-169,229,57];
  lathe(oak,0xd9984b,hammerA,hammerB,[[0,15],[.09,16],[.51,12],[.8,11],[.92,13],[1,12]],12);
  timber(metal,iron,[-202,205,57],[-144,221,57],42,33,4);
  lathe(metal,steel,[-235,196,57],[-196,207,57],[[0,20],[.1,22],[.35,21],[.48,16],[.89,13],[1,17]],12);
  for(const f of [-1,1]){
    const claw=new THREE.Shape();
    claw.moveTo(-153,236);claw.bezierCurveTo(-123,245,-105,236,-83,207);
    claw.lineTo(-86,205);claw.bezierCurveTo(-115,222,-126,226,-152,207);claw.closePath();
    cut(metal,0x768895,claw,[0,0,57+f*8.8],13.7,1.3);
  }
  rivet([-172,214,73],[0,0,1],7,dull);
  // Bored support rail and the low heel cleats keep tools upright in transit.
  plank(oak,0x935325,-64,102,-56,192,18,107,2.6,.18);
  for(const x of [-153,25])plank(oak,0x754626,x,58,-56,14,74,104,2.2,.06);
  plank(oak,0x93542d,-79,32,54,61,21,99,2,.05);
  for(const x of [-102,-55])plank(oak,0xb16f39,x,54,54,13,28,98,2,.27);
  for(const f of [-1,1]){
    plank(oak,0x89532d,94,66,58+f*10,92,89,15,2,.03);
  }
  for(let i=0;i<3;i++){
    const x=-139+63*i,y=197+18*sin(i*4.81);
    const start=[x+25,29,-63],end=[x,y,-57];
    rod(metal,steel,start,[x+.55,y-4,-57],6,8);
    const xx=x+25*(1-82/(y-29));
    rod(metal,iron,[xx,110,-60],[xx,113,-60],11,10);
    rod(bronze,dull,[xx,112,-60],[xx,114,-60],8.8,10);
    lathe(oak,[0xc57d30,0xa74423,0xdb9343][i],start,end,[[.58,10],[.62,13],[.72,11],[.89,17],[.97,16],[1,12]]);
    lathe(bronze,bright,start,end,[[.55,11],[.59,13],[.65,13],[.66,11]]);
  }
  const teeth=[[-54,117],[128,191],[169,125]];
  for(let i=0;i<=19;i++){
    const x=160-i*10.4,y=115-i*4.18;
    teeth.push([x,y],[x-1,y-7]);
  }
  teeth.push([-54,29]);
  cut(metal,steel,path(teeth),[0,0,58],4,.31);
  const handle=new THREE.Shape();
  handle.moveTo(117,137);handle.lineTo(101,194);
  handle.quadraticCurveTo(103,218,126,225);
  handle.lineTo(198,251);handle.quadraticCurveTo(218,257,225,242);
  handle.lineTo(218,216);handle.lineTo(202,208);
  handle.quadraticCurveTo(199,179,222,151);
  handle.lineTo(209,141);handle.lineTo(170,135);handle.lineTo(149,148);handle.closePath();
  const grip=new THREE.Path();
  grip.moveTo(140,190);grip.quadraticCurveTo(156,224,183,218);
  grip.quadraticCurveTo(194,211,183,187);grip.quadraticCurveTo(172,164,159,166);
  grip.quadraticCurveTo(144,171,140,190);grip.closePath();handle.holes.push(grip);
  cut(oak,0xb64826,handle,[0,0,58],28,3.1);
  for(const f of [-1,1])for(const [x,y] of [[121,187],[132,160],[196,229]]){
    rivet([x,y,58+14*f],[0,0,f],6);
  }
  for(const {name,p,c,uv,idx,rough,metal,map} of mats){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:rough,metalness:metal,map}));
    mesh.name=name;box.add(mesh);
  }
  return box;
}
