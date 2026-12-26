import * as THREE from 'three';

// 구운 닭고기 접시. Profiles are specified in mm, output in metres.
// Oval platter 450 × 334 mm. The unglazed foot ring rests on y = 0.
export const view=[.53,.68,1];

const {PI,sin,cos,abs,pow,min,max,sqrt}=Math;
const tau=PI*2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const tint=(c,a=1)=>new THREE.Color(c).multiplyScalar(a);
const blend=(a,b,t)=>a+(b-a)*t;
const unit=x=>max(0,min(1,x));
const Y=V(0,1,0),Z=V(0,0,1);
function seeded(seed){
  return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
}

// Broken patches of browned butter, warm speckling and three curved scores.
function skin(scored){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=768;
  const g=canvas.getContext('2d'),rand=seeded(scored?134:69);
  g.fillStyle='#f6bd74'; g.fillRect(0,0,768,768);
  for(let i=0;i<1490;i++) {
    const x=rand()*768,y=rand()*768;
    const big=i<225;
    const r=big?10+48*rand():1+8*rand();
    g.save();
    g.translate(x,y);
    g.scale(.6+1.3*rand(),1);
    g.rotate(tau*rand());
    const tone=rand()>.41?'#a8461d':'#ffe2aa';
    const spread=g.createRadialGradient(0,0,0,0,0,r);
    spread.addColorStop(0,tone);
    spread.addColorStop(.51,tone+'ad');
    spread.addColorStop(1,tone+'00');
    g.fillStyle=spread;g.globalAlpha=big?.21:.32;
    g.fillRect(-r,-r,2*r,2*r);
    g.restore();
  }
  for(let i=0;i<610;i++) {
    const x=rand()*768,y=rand()*768,r=.73+2.6*rand();
    g.fillStyle=rand()<.58?'rgba(115,55,9,.38)':'rgba(255,212,138,.5)';
    g.beginPath();g.ellipse(x,y,r*1.3,r*.89,rand()*PI,0,tau);g.fill();
  }
  if(scored){
    for(let j=0;j<3;j++) {
      const x=232+j*85,y=353+j*9;
      g.save();
      g.translate(x,y);
      g.fillStyle='rgba(255,229,155,.59)';
      g.fill(new Path2D('M0 0 C10 36 49 126 43 161 C59 115 40 66 0 0Z'));
      g.fillStyle='rgba(121,50,17,.58)';
      g.fill(new Path2D('M0 0 C25 92 43 123 43 161 C53 119 32 56 0 0Z'));
      g.fillStyle='rgba(115,43,8,.49)';
      g.fill(new Path2D('M8 23 Q43 114 44 131 Q39 77 8 23Z'));
      g.restore();
    }
  }
  const t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  t.name=scored?'Crisp roast skin with scored glaze':'Basted roast skin';
  return t;
}

export function createProp(){
  const group=new THREE.Group();
  group.name='Roast chicken on a glazed oval platter';
  const rand=seeded(438377);
  const batches=[];
  function surface(name,roughness,map=null) {
    const b={name,roughness,map,pos:[],colors:[],uv:[],index:[]};batches.push(b);return b;
  }
  const crock=surface('Cream stoneware • peacock blue slip',.29);
  const breast=surface('Honey roast • crisp scored breast',.405,skin(true));
  const roast=surface('Brown butter glaze • legs and wings',.39,skin(false));
  const bone=surface('Porcelain-white exposed chicken bone',.55);
  const leaf=surface('Fresh herbs and curled butter lettuce',.57);
  const juice=surface('Pan juices and roasted cherry tomato',.26);
  const potato=surface('Golden potatoes with caramelised edges',.48);
  function vert(b,p,c,u,v) {
    b.pos.push(.001*p.x,.001*p.y,.001*p.z);
    b.colors.push(c.r,c.g,c.b);b.uv.push(u,v);
    return b.pos.length/3-1;
  }
  function grid(b,n,m,fn,reverse=false){
    const base=b.pos.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [p,c,u=i/n,v=j/m]=fn(i/n,j/m,i,j);
      const a=vert(b,p,c,u,v),d=a-n-1;
      if(i&&j) {
        if(reverse)b.index.push(d-1,a,d,d-1,a-1,a);
        else b.index.push(d-1,d,a,d-1,a,a-1);
      }
    }
    return base;
  }
  function cap(b,base,n,center,col,rev) {
    const k=vert(b,center,col,.5,.5);
    for(let i=0;i<n;i++) {
      if(rev)b.index.push(k,base+i+1,base+i);
      else b.index.push(k,base+i,base+i+1);
    }
  }
  // Keep each hue of the painted rim cleanly separated at its edge.
  const clay='#c7bca6',cream='#d4cdb8',blue='#257980',navy='#21545c',ochre='#b77b39';
  const profile=[
    [.006,5,clay],[.438,5,clay],[.458,3.9,clay],[.464,1.1,'#b88b66'],[.473,0,'#b88b66'],
    [.526,0,'#b88b66'],[.536,1.1,clay],[.54,4,clay],[.55,5.4,clay],[.68,7.2,clay],
    [.736,9.3,clay],[.797,13.5,clay],[.904,24.2,clay],[.975,27.3,cream],
    [.992,29,navy],[1,31.4,blue],[.996,33.4,blue],[.983,34.6,blue],
    [.957,34.2,blue],[.953,34.18,cream],[.925,33.72,cream],[.915,33.2,ochre],
    [.907,33.0,cream],[.883,31.9,cream],[.872,31,blue],[.862,30.25,cream],
    [.82,26.9,cream],[.769,21.8,cream],[.717,18.8,cream],[.647,16.9,cream],[.35,16,cream],[.006,16,cream]
  ];
  for(let j=1;j<profile.length;j++){
    const [r,y]=profile[j-1],[rr,yy,c]=profile[j];
    const strip=grid(crock,72,1,(u,v)=>{
      const a=tau*u,f=blend(r,rr,v);
      return [V(225*f*cos(a),blend(y,yy,v),167*f*sin(a)),tint(c,.924+.022*cos(5*a+2*v))];
    },true);
    if(j===1)cap(crock,strip,72,V(0,y,0),tint(clay),false);
    if(j===profile.length-1)cap(crock,strip+73,72,V(0,yy,0),tint(cream),true);
  }
  function ellipse(b,center,rx,ry,rz,col,n=16,m=9) {
    const id=grid(b,n,m,(u,v)=>{
      const a=u*tau,phi=blend(.02,PI-.02,v);
      const x=cos(a)*sin(phi),y=cos(phi),z=sin(a)*sin(phi);
      return [center.clone().add(V(rx*x,ry*y,rz*z)),typeof col==='function'?col(x,y,z):tint(col,.86+y*.14)];
    });
    const c=typeof col==='function'?col(0,1,0):tint(col);
    cap(b,id,n,center.clone().add(V(0,ry,0)),c,true);
    cap(b,id+(n+1)*m,n,center.clone().add(V(0,-ry,0)),c,false);
  }
  // Shallow, smooth-walled dish recess, with jus pooled below the roast.
  const gravy=grid(juice,54,3,(u,v,i,j)=>{
    const a=u*tau;
    const f= [1,.986,.91,.63][j]*(1+.017*sin(6*a)+.023*cos(9*a));
    return [V(cos(a)*154*f,[16.01,18.8,19.8,20.1][j],sin(a)*111*f),tint(['#94401c','#bd5716','#9c3910','#68240d'][j])];
  },true);
  cap(juice,gravy+3*55,54,V(0,20.1,0),tint('#62210f'),true);

  // Swept sections follow the breast, tucked wing folds, drumsticks and shafts.
  function sweep(b,rows,up,n,steps,color,amount=0,axial=false) {
    const path=new THREE.CatmullRomCurve3(rows.map(r=>V(r[0],r[1],r[2])),false,'catmullrom',.47);
    const radii=new THREE.CatmullRomCurve3(rows.map(r=>V(r[3],r[4]??r[3],0)),false,'catmullrom',.47);
    const sections=[];
    for(let j=0;j<=steps;j++){
      const t=j/steps,o=path.getPoint(t),dir=axial?V(1,0,0):path.getTangent(t);
      const right=new THREE.Vector3().crossVectors(dir,up).normalize();
      const upper=new THREE.Vector3().crossVectors(right,dir).normalize();
      const r=radii.getPoint(t);
      sections.push([o,right,upper,max(.14,r.x),max(.14,r.y)]);
    }
    const id=grid(b,n,steps,(u,t,i,j)=>{
      const a=tau*(u-.5),y=cos(a),z=sin(a);
      const [o,right,upper,f,g]=sections[j];
      const wobble=1+amount*(.52*sin(3*a+t*7)+.49*cos(5*a-5*t)+.15*sin(a*10+2*t));
      const pt=o.clone().addScaledVector(upper,f*y*wobble).addScaledVector(right,g*z*wobble);
      if(b===breast && y>.7){
        const dip=.024*max(0,1-abs(z)*7)*(sin(PI*t)**2);
        pt.y-=dip*f;
      }
      return [pt,color(t,y,z,a),t,1-u];
    });
    cap(b,id,n,path.getPoint(0),color(0,0,0,0),true);
    cap(b,id+(n+1)*steps,n,path.getPoint(1),color(1,0,0,0),false);
    return {path,radii};
  }
  function amber(t,y,z,a) {
    const browning=unit(.46*y+.52+.12*sin(4*t*PI+a)+.04*cos(6*a));
    const sheen=unit(1.63*sin(t*PI)+.16);
    const col=tint('#c55b27').lerp(tint('#ffa449'),browning);
    return col.multiplyScalar((.64+.36*sheen)*(.614+.184*y));
  }
  const body=sweep(breast,[
    [-150,76,-4,2,2],[-146,78,-4,23,32],[-132,84,-4,46,58],[-108,88,-3,60,72],
    [-76,92,-4,70,79],[-41,94,-4,75,84],[-6,91,-4,72,80],[22,86,-2,62,73],
    [51,79,0,52,56],[70,75,0,38,41],[84,68,0,20,29],[88,67,0,1,1]
  ],Y,42,35,(t,y,z,a)=>{
    const g=amber(t,y,z,a);
    const caramel=unit((y-.48)*1.25+.07*cos(4*a+t*7))*unit(1.8*sin(PI*t));
    return g.lerp(tint('#b14b1d'),caramel*.57);
  },.027,true);
  for(const s of [-1,1]) {
    // A pair of curled wings rests against the breast.
    sweep(roast,[
      [-97,98,50*s,6],[-115,85,58*s,17,20],[-126,68,66*s,18,21],
      [-110,53,75*s,16,19],[-82,54,82*s,13,16],[-61,66,82*s,10,9],
      [-58,79,78*s,6],[-63,89,73*s,1]
    ],Z,18,20,(t,y,z,a)=>amber(t,z,y,a).multiplyScalar(.87+.13*sin(PI*t)),.036);
    const far=s===-1;
    const dx=far?-7:3,dy=far?9:0,zz=far?-62:64;
    sweep(roast,[
      [-24,64,46*s,5],[-15,68,52*s,27,25],[3,70,63*s,43,35],[30,71,70*s,50,42],
      [57,79,72*s,47,40],[79,89,72*s,37,32],[97+dx*.6,104+dy*.56,68*s,24,24],
      [112+dx,115+dy,zz,16,18],[121+dx,121+dy,zz,14,15],[127+dx,124+dy,zz,8,9]
    ],Y,24,25,(t,y,z,a)=>amber(t,y,z,a).multiplyScalar(.87+.14*sin(PI*t)-.28*unit((t-.78)*6)),.044);
    const at=(x,y,z=0)=>[x+dx,y+dy,zz+s*z];
    sweep(bone,[
      [...at(119,118),8.3],[...at(127,125),6.3],[...at(140,134,-2),5.8],
      [...at(145,138,-3),8.1],[...at(149,141,-3),6.5]
    ],Y,14,9,(t,y)=>tint('#eed9b7',.75+.1*t+.06*y),.018);
    for(const k of [-1,1]){
      ellipse(bone,V(...at(148+k*1.25,140-k*2.68,-3+k*4.3)),8.59,8.24,7.81,'#e6d4af',14,9);
    }
  }

  const tomatoes=[[-130,37,78,17.4],[140,37,47,17.5],[112,36,-76,15.8]];
  const potatoes=[
    [-83,35,101,-.39,21,13.5,15.3],[-40,32,103,.09,22,11,16],
    [85,35.5,94,.53,20.5,14,14],[113,36.5,75,2.17,18,15,11.6],
    [-161,35.5,17,1.12,22,14,15],[41,35.5,-102,-.46,21,14,15],
    [142,36,-23,1.24,21,14.5,16]
  ];
  const under=[...tomatoes,...potatoes.map(([x,y,z,a,r])=>[x,y,z,r])];
  // Curled butter lettuce. Compress each rib beneath the food it supports.
  for(const deg of [3,20,39,55,69,83,97,112,125,144,164,185,202,223,247,270,283,304,325,344]){
    const a=deg*PI/180;
    const reach=.98+.098*rand(),lift=11+rand()*16,width=20+rand()*11;
    const twist=rand()*tau;
    const axis=V(167*cos(a),0,120*sin(a)),tangent=V(-sin(a),0,cos(a));
    const lime=tint(rand()<.47?'#86a42e':'#6d9a31');
    const root=tint('#315728');
    function tissue(u,t) {
      const curl=.03*sin(8*u+twist)*t*t+.016*cos(t*18+u*3+twist);
      const w=width*pow(max(.01,sin(PI*.978*t)),.52);
      const origin=axis.clone().multiplyScalar(blend(.525,reach,t)+curl).addScaledVector(tangent,u*w+5*sin(3*t+twist));
      let factor=1;
      for(const [x,,z,r] of under){
        const s=unit((Math.hypot(origin.x-x,origin.z-z)/r-.99)*1.81);
        factor=min(factor,s*s*(3-2*s));
      }
      const height=22.38+max(0,Math.hypot(origin.x/225,origin.z/167)-.738)*72;
      origin.y=height+factor*(lift*t*t+t*abs(u)*4+sin(8*u+twist+t*3)*t*3.9+4*t*(1-abs(u)));
      return origin;
    }
    grid(leaf,12,12,(v,t)=>{
      const u=2*v-1;
      const shade=root.clone().lerp(lime,unit(.025+t*.942-.083*sin(9*u+twist)));
      if(abs(u)<.02)shade.lerp(tint('#b8ce51'),.42);
      return [tissue(u,t),shade];
    });
  }
  function sliver(a,d,w,shade,arch=2.2) {
    const along=d.clone().sub(a),across=Y.clone().cross(along).normalize();
    grid(leaf,2,4,(u,v)=>{
      const unitWidth=max(.021,sin(PI*v)),t=2*u-1;
      const p=a.clone().lerp(d,v).addScaledVector(across,w*t*unitWidth);
      p.y+=(arch-.44*w*abs(t))*unitWidth;
      return [p,tint(shade,.56+.32*v+(u===.5?.29:0))];
    });
  }
  // Cherry tomatoes have glossy skin and little star-shaped caps.
  function tomato(x,y,z,r) {
    ellipse(juice,V(x,y,z),r,r*.90,r*.978,(u,v,q)=>
      tint('#c31b10').lerp(tint('#fa4412'),unit(.52+.52*v+.091*sin(q*6))).multiplyScalar(.83+.2*v),16,11);
    const t=rand()*tau;
    for(let j=0;j<5;j++) {
      const a=t+j*tau/5;
      sliver(V(x,y+.93*r,z),V(x+.72*r*cos(a),y+.716*r,z+.72*r*sin(a)),r*.188,'#50761b',1.06);
    }
    sweep(leaf,[[x,y+r*.85,z,1.62],[x+1,y+r,z,1.28],[x-1,y+r+2.52,z+1,1.1]],Z,6,3,()=>tint('#5d781e'));
  }
  for(const row of tomatoes)tomato(...row);

  // Warm, roughly cut wedges with a thin caramelised skin.
  function wedge(x,y,z,a,r,h,w){
    const f=cos(a),g=sin(a),phase=rand()*tau;
    const rows=[[.565,-1,'#8e451f'],[.91,-.6,'#bf5515'],[1,.082,'#de7d1a'],[.874,.71,'#e9942c'],[.736,.874,'#e2a546'],[.512,.937,'#f7c360']];
    const n=9;
    const idx=grid(potato,n,rows.length-1,(u,t,i,j)=>{
      const [scale,l,hex]=rows[j];
      const theta=tau*u;
      const k=scale*(1+.081*cos(3*theta+phase)+.047*sin(4*theta-phase));
      const xx=r*k*cos(theta),zz=w*k*sin(theta);
      return [V(x+f*xx-g*zz,y+h*(l+.084*sin(theta+phase)),z+g*xx+f*zz),tint(hex,.835+.106*cos(theta*3+phase))];
    },true);
    cap(potato,idx,n,V(x,y-h,z),tint('#974110'),false);
    cap(potato,idx+(n+1)*(rows.length-1),n,V(x,y+h,z),tint('#f7c868',.92),true);
  }
  for(const row of potatoes)wedge(...row);

  // A small rosemary sprig is laid along the actual breast contour.
  function contour(t,a,lift) {
    const origin=body.path.getPoint(t),r=body.radii.getPoint(t);
    const f=1+.027*(.52*sin(3*a+t*7)+.49*cos(5*a-5*t)+.15*sin(a*10+2*t));
    const groove=.024*max(0,1-abs(sin(a))*7)*sin(PI*t)**2;
    return origin.add(V(0,(f*cos(a)-groove)*r.x+lift,f*sin(a)*r.y));
  }
  const twig=[];
  for(let i=0;i<=10;i++){
    const t=i/10;
    const x=.295+.19*t,z=.066+.521*t+.044*sin(t*PI);
    const p=contour(x,z,1.27);
    twig.push([p.x,p.y,p.z,1.24-.66*t]);
    if(i===0 || i===10)continue;
    for(const s of [-1,1]){
      const d=contour(x+.027+s*.019,z+.096-s*.15,2.7+rand());
      sliver(p,d,1.67+.67*rand(),s===1?'#658723':'#417222',1.65);
    }
  }
  sweep(leaf,twig,Y,6,14,()=>tint('#8f832c'));

  for(const b of batches){
    if(!b.pos.length)continue;
    const geo=new THREE.BufferGeometry();
    for(const [name,data,n] of [['position',b.pos,3],['color',b.colors,3],['uv',b.uv,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    geo.setIndex(b.index);geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,vertexColors:true,map:b.map,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geo,mat);mesh.name=b.name;
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  }
  return group;
}
