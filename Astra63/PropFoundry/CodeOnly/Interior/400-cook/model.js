import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const {sin,cos,PI}=Math, TAU=2*PI;
const mix=(a,b,f)=>a+(b-a)*f;
const sat=(t)=>Math.max(0,Math.min(1,t));
const shade=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),sat(t));

function assembly(name,seed){
  const group=new THREE.Group();
  group.name=name;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bins=[];
  function paint(name,roughness,metalness=0,map=null) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true,side:THREE.DoubleSide});
    const b={mat,pos:[],uv:[],col:[],idx:[]};
    bins.push(b);
    return b;
  }
  function dot(b,p,c,u,v){
    const i=b.pos.length/3, t=c.isColor?c:new THREE.Color(c);
    b.pos.push(p.x,p.y,p.z); b.col.push(t.r,t.g,t.b); b.uv.push(u,v);
    return i;
  }
  function sheet(b,n,m,point,tint,flip=false) {
    const off=b.pos.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++){
      const u=i/n, v=j/m, p=point(u,v,i,j);
      dot(b,p,typeof tint==='function'?tint(u,v,p,i,j):tint,u,v);
      if(i && j){
        const a=off+(n+1)*(j-1)+i-1, d=a+n+2;
        if(flip) b.idx.push(a,d,a+1,a,d-1,d);
        else b.idx.push(a,a+1,d,a,d,d-1);
      }
    }
  }
  function finish(){
    for(const b of bins) {
      if(!b.idx.length) continue;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      g.setIndex(b.idx); g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,b.mat);
      mesh.name=b.mat.name;
      group.add(mesh);
    }
    return group;
  }
  return {random,paint,dot,sheet,finish};
}

// 말린 고기 건조대 • oak trestles, split belly strips and a trussed joint.
// All four feet rest on Y=0. Front along +Z, rail along X. No floor supplied.
export const view=[.412,.295,1];
function painted(name,w,h,draw) {
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  draw(canvas.getContext('2d'));
  const map=new THREE.CanvasTexture(canvas);
  map.name=name; map.anisotropy=4; map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

function oakGrain(random){
  return painted('Pole oak • long fibres and branch eyes',256,512,c=>{
    c.fillStyle='#fff4de'; c.fillRect(0,0,256,512);
    c.lineCap='round';
    for(let i=0;i<440;i++){
      const x=random()*256, y=random()*580-78, dy=12+random()*177;
      const a=random()*TAU;
      c.beginPath();
      for(let j=0;j<=12;j++){
        const t=j/12;
        c.lineTo(x+sin(y*.05+t*6+a)*1.8+sin(t*1.5+a)*3,t*dy+y);
      }
      c.strokeStyle=random()<.14?'#ffffff':'#692b1a';
      c.lineWidth=.5+random()*(i<100?5:1.7); c.globalAlpha=.06+random()*.23;
      c.stroke();
    }
    for(const [x,y] of [[70,152],[191,405],[136,272]]){
      for(let i=4;i>0;i--){
        c.beginPath(); c.ellipse(x,y,3.1*i,6.4*i,.082,0,TAU);
        c.lineWidth=2; c.strokeStyle='#653818'; c.globalAlpha=.62-.11*i; c.stroke();
        if(i===1){c.fillStyle='#5e2414';c.fill();}
      }
    }
  });
}

// Each face gets different, tapering seams of fat. Texture V follows the
// long grain of the cut. The atlas is painted afresh once per assembly.
function cutsAtlas(random){
  return painted('Cured cuts • marbling, pale rind and roasted edge',1024,1280,c=>{
    for(let k=0;k<5;k++){
      c.save();
      c.translate((k%2)*512,Math.floor(k/2)*426);
      c.beginPath();c.rect(0,0,512,426);c.clip();
      const base=['#a83625','#9a281d','#b44332','#a73520','#902c20'][k];
      const g=c.createLinearGradient(0,0,0,426);
      g.addColorStop(0,'#713023'); g.addColorStop(.21,base);g.addColorStop(.62,base);
      g.addColorStop(.87,['#c74c34','#b6482a','#b83820','#942c1b','#bc3f2a'][k]);g.addColorStop(1,'#70281e');
      c.fillStyle=g; c.fillRect(0,0,512,426);
      function ribbon(x0,x1,y0,y1,w,phase,fill,taper=1) {
        c.fillStyle=fill;c.beginPath();
        const wiggle=Math.min(.045,w*.85);
        for(const s of [-1,1])for(let i=0;i<=42;i++){
          const t=s===1?1-i/42:i/42;
          const wobble=wiggle*(.27*sin(14*t+phase)+.13*cos(t*34-phase)+.73*cos(t*5.5+phase));
          const thick=w*(1+.19*sin(24*t+phase)+.15*sin(15*t-phase))*(1-taper+taper*Math.pow(sin(PI*t),.67));
          c.lineTo(512*(mix(x0,x1,t)+wobble+s*thick*.5),426*mix(y0,y1,t));
        }
        c.closePath();c.fill();
      }
      const fat=k===0||k===2||k===4?.625:.373;
      const lean=fat>.5?-1:1, shift=.018*(k+1);
      ribbon(fat,fat+lean*.018,-.02,1.05,k===4?.169:.114,3+k,'#c77346',.21);
      ribbon(fat,fat+lean*.018,-.02,1.05,k===4?.125:.089,3+k,'#eab57a',.29);
      ribbon(fat,fat+lean*.005,.21,.93,.024,3+k,'#ffe9bb',.2);
      const layers=k===4?1:3;
      for(let j=0;j<layers;j++){
        const x=fat+lean*(.076+j*.074+shift*.37);
        const end=x+lean*(.12-.031*j);
        const y0=.043+.16*j+.048*random(),y1=.85+.071*random()+j*.039;
        ribbon(x,end,y0,y1,.039-j*.008,j+k,'#db7554');
        ribbon(x,end,y0,y1,.023-j*.006,j+k,'#edb981');
        if(!j)ribbon(x+lean*.086,end-lean*.08,.55,.92,.014,k+2,'#efab73');
      }
      for(let j=0;j<5;j++){
        const x=(j<2?.084:.695)+random()*.132;
        ribbon(x,x+.05,.08,.98,.014+random()*.021,j+k,'#e9a576',.84);
      }
      for(let j=0;j<1130;j++){
        c.lineWidth=.5+random()*4;c.globalAlpha=.035+.17*random();
        c.strokeStyle=random()>.39?'#5e201c':'#ffd798';
        const x=512*random(), y=445*random()-25,r=random()*32;
        c.beginPath();c.moveTo(x,y);
        c.quadraticCurveTo(x+sin(y*.071)*3,y+r*.52,x+cos(x*.04+y)*5,y+r);
        c.stroke();
      }
      c.restore();
    }
  });
}

export function createProp(){
  const {random,paint,dot,sheet,finish}=assembly('말린 고기 건조대',240024);
  const oak=paint('Hewn oak trestles',.83,0,oakGrain(random));
  const endgrain=paint('Cut wood and pegs',.81);
  const rope=paint('Flax lashings',.92);
  const iron=paint('Bent black iron hooks',.41,.58);
  const meat=paint('Dry cured meat',.69,0,cutsAtlas(random));

  const up=V(0,1,0);
  function pole(a,b,base,tip,tint,bow=V(0,0,0),feet=false) {
    const axis=b.clone().sub(a).normalize();
    const e=axis.clone().cross(Math.abs(axis.y)>.9?V(1,0,0):up).normalize();
    const f=e.clone().cross(axis);
    const N=11,l=a.distanceTo(b),d=.009/l,phase=random()*TAU;
    const lines=[0,d,2*d,.17,.39,.57,.69,.82,1-2*d,1-d,1];
    const radial=u=>e.clone().multiplyScalar(cos(u*TAU)).addScaledVector(f,sin(u*TAU));
    function sample(u,t,s){
      const wobble=1+.045*cos(3*u*TAU+phase+t)+.034*sin(5*u*TAU+t*4+phase)+.047*sin(t*TAU);
      const p=a.clone().lerp(b,t).addScaledVector(bow,sin(PI*t)).addScaledVector(radial(u),mix(base,tip,t)*wobble*s);
      if(feet && t<=2*d)p.y=t*l;
      return p;
    }
    sheet(oak,N,lines.length-1,(u,v,i,j)=>{
      const k=Math.min(j,lines.length-1-j);
      return sample(u,lines[j],k===0?.856:k===1?.975:1);
    },(u,v,p,i,j)=>{
      const light=.81+.117*sin(3*u*TAU+phase)+.13*sin(7*u*TAU+phase+v);
      return new THREE.Color(tint).multiplyScalar(light*(j===0||j===10?1.37:1)*(feet?.69+.46*sat(v*4):1));
    });
    for(const t of [0,1]) {
      const radii=[.86,.726,.67,.458,.417,.211,.176,.014];
      sheet(endgrain,N,radii.length-1,(u,v,i,j)=>sample(u,t,radii[j]),(u,v,p,i,j)=>
        [0x9a582e,0xe0a863,0xb57a3e,0xeab578,0xbb783e,0xe9b374,0xae6a34,0xd59b61][j],!t);
    }
  }
  // Parallel transport avoids twisted or folded cord at the compound bends.
  function cord(path,n,r,b=rope,m=5,dyed=false) {
    const frames=[];
    let e;
    for(let i=0;i<=n;i++){
      const t=i/n,p=path(t),d=path(Math.min(1,t+.002)).sub(path(Math.max(0,t-.002))).normalize();
      if(!e)e=d.clone().cross(Math.abs(d.y)<.85?up:V(1,0,0));
      e.addScaledVector(d,-d.dot(e)).normalize();
      frames.push([p,e.clone(),e.clone().cross(d)]);
    }
    sheet(b,m,n,(u,v,i,j)=>{
      const [p,x,y]=frames[j], a=TAU*u+(dyed?.27*j:0);
      return p.clone().addScaledVector(x,cos(a)*r).addScaledVector(y,sin(a)*r);
    },(u,v,p,i,j)=>{
      if(b===iron)return shade(0x282936,0x6f6b61,.12+.73*sin(PI*u)+.1*cos(12*v));
      return shade(dyed?0x8a4c21:0xae682c,dyed?0xe2ad60:0xffda94,
        .59+.32*sin(TAU*u+j*1.49)+.07*cos(j*3));
    });
    for(const i of [0,n]){
      const [p,x,y]=frames[i], start=b.pos.length/3;
      for(let j=0;j<m;j++){
        const a=j*TAU/m;
        dot(b,p.clone().addScaledVector(x,cos(a)*r).addScaledVector(y,sin(a)*r),
          b===iron?0x665945:0xc98435,cos(a)*.5+.5,sin(a)*.5+.5);
      }
      for(let j=1;j<m-1;j++) b.idx.push(start,start+j,start+j+1);
    }
  }
  function curve(points,segments,r,b=rope,m=5,dyed=false) {
    const path=new THREE.CatmullRomCurve3(points);
    cord(t=>path.getPointAt(t),segments,r,b,m,dyed);
  }
  function pin(p,n) {
    const e=up.clone().cross(n).normalize(), f=n.clone().cross(e);
    sheet(iron,8,3,(u,v)=>p.clone().addScaledVector(e,.024*cos(TAU*u)*(1-.987*v*v))
      .addScaledVector(f,.024*sin(TAU*u)*(1-.987*v*v)).addScaledVector(n,.019*v-.004),
      (u,v)=>shade(0x291d1b,0x988670,v));
  }
  // The two legs cross alongside one another. Lash them at the crotch
  // before wrapping the rail down into the V.
  const leg=(s,k,y)=>V(s*((k===1?.84:.948)-.078*y),y,k*(.473-.37*y));
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      pole(leg(s,k,0),leg(s,k,1.785+.025*random()),.067,.048,
        k===1?0xb97038:0x8e572e,V(.009*s,0,.008*k),true);
    }
    const center=s*.801;
    cord(t=>{
      const a=TAU*4.65*t, y=1.205+.151*t;
      return V(center+.132*sin(a),y,(.077+.018*cos(t*TAU))*cos(a)-.027*s*sin(a));
    },52,.017,rope,6,true);
    for(const j of [-1,1]) {
      const x=center+.023*j;
      curve([V(x-.01,1.221,-.026),V(x-.026,1.32,-.069),V(x-.034,1.515,-.07),V(x-.029,1.603,-.066),
        V(x-.027,1.654,-.006),V(x-.018,1.636,.051),V(x-.01,1.582,.079),V(x+.012,1.392,.055),
        V(x+.028,1.274,.104),V(x+.028,1.192,.06),V(x-.01,1.221,-.026)],31,.014,rope,6,true);
    }
    const joint=V(center,1.265,.103);
    curve([joint,V(center+.028,1.305,.121),V(center-.026,1.306,.123),V(center-.042,1.259,.112),
      V(center+.012,1.232,.112),V(center+s*.049,1.167,.129)],12,.015,rope,5,true);
    // A low transverse brace and two wrought fasteners on each trestle.
    pole(V(s*1.005,.397,-.462),V(s*.86,.389,.461),.051,.046,0x995a31,V(0,-.01,0));
    for(const k of [-1,1]){
      const p=leg(s,k,.39);
      pin(V(s*(k===1?.925:1.035),.386,p.z),V(s,0,.151).normalize());
    }
  }
  pole(V(-1.041,.281,-.467),V(1.051,.283,-.467),.047,.045,0x855131,V(0,.013,-.006));
  for(const s of [-1,1]) pin(V(.923*s,.282,-.514),V(0,0,-1));
  const railY=x=>1.581-.017*cos(PI*x/2.12);
  pole(V(-1.071,1.581,0),V(1.067,1.581,0),.061,.056,0xb8753f,V(0,-.017,0));

  // Each strip has its own outline and twist. The broad sides are slightly
  // squared on the belly cuts, round on the joint, with a pinched tied neck.
  const items=[
    [-.585,.628,.222,.104,-.15],[-.319,.442,.151,.076,.218],
    [-.064,.535,.245,.096,.08],[.182,.713,.155,.075,-.24],[.475,.554,.292,.201,.12]
  ];
  const outline=[
    [.32,.74,.93,.99,.96,.81,.64,.54,.60,.47,.19],
    [.29,.7,.86,.74,.96,.97,.81,.66,.76,.53,.27],
    [.31,.74,.94,1,.92,.99,.91,.73,.76,.66,.19],
    [.18,.59,.87,.96,.83,.77,.95,.64,.72,.48,.24],
    [.22,.62,.92,1,.92,.64,.41,.31,.37,.29,.16]
  ];
  const knots=[0,.035,.116,.281,.493,.686,.812,.879,.944,.979,1];
  function profile(k,v){
    let i=0;
    while(i<9 && v>knots[i+1])i++;
    return mix(outline[k][i],outline[k][i+1],(v-knots[i])/(knots[i+1]-knots[i]));
  }
  function sliced(k,u,v,offset=0) {
    const [x,bottom,w,thick,twist]=items[k], a=(u-.5)*TAU;
    const rolled=k===4;
    const center=x+(rolled?.008:.021)*sin((1-v)*(7-k*.43)+k*2)*sin(PI*v)+.024*(1-v)*cos(k*4);
    const slit=twist+.185*cos(3*v+k), f=profile(k,v);
    const square=r=>Math.sign(r)*Math.pow(Math.abs(r),rolled?.91:.55);
    const pulse=1+.026*sin(7*a+13*v+k)+.028*cos(3*a+23*v-k);
    const dx=(w*.5*f*pulse+offset)*square(sin(a));
    const dz=(thick*.5*Math.pow(f,.86)*pulse+offset)*square(cos(a));
    const y=mix(bottom,1.327+.017*cos(k*1.8),v)+Math.pow(1-v,4)*(.008*sin(a+k)+.003*cos(a*2)+dx*.21*cos(k*3));
    return V(center+dx*cos(slit)+dz*sin(slit),y,-dx*sin(slit)+dz*cos(slit)+.025*sin(4*v+k)*sin(PI*v));
  }

  for(let k=0;k<items.length;k++) {
    const [x]=items[k], y=railY(x);
    const n=20, fv=meat.pos.length/3;
    const heights=[0,.035,.072,.116,.205,.281,.4,.493,.58,.686,.75,.812,.852,.879,.902,.944,.979,1];
    sheet(meat,n,heights.length-1,(u,v,i,j)=>sliced(k,u,heights[j]),(u,v,p,i,j)=>{
      const t=heights[j];
      const darken=.85-.28*Math.pow(1-t,7)-.24*Math.pow(t,8)+.065*sin(26*u+k+13*t);
      return new THREE.Color(meat.mat.map?0xffffff:0xaf4230).multiplyScalar(darken);
    });
    for(let j=0;j<heights.length;j++)for(let i=0;i<=n;i++){
      const index=2*(fv+j*(n+1)+i);
      meat.uv[index]=(512*(k%2)+3+506*i/n)/1024;
      meat.uv[index+1]=1-(426*Math.floor(k/2)+3+420*(1-heights[j]))/1280;
    }
    for(const t of [0,1]){
      const p=V(0,0,0);
      for(let i=0;i<n;i++)p.add(sliced(k,i/n,t));
      p.divideScalar(n);
      const start=meat.pos.length/3;
      const du=(k%2+.5)*.5,dv=1-(Math.floor(k/2)+.5)/3;
      for(let i=0;i<n;i++)dot(meat,sliced(k,i/n,t),0xa38476,du,dv);
      const mid=dot(meat,p,0xdca284,du,dv);
      for(let i=0;i<n;i++){
        const j=start+i,l=start+(i+1)%n;
        if(t)meat.idx.push(j,l,mid);
        else meat.idx.push(l,j,mid);
      }
    }
    // Open S hook, twin strands up from the constrictor knot.
    curve([[0,-.078,-.027],[0,-.077,.035],[0,-.047,.071],[0,.007,.08],
      [0,.061,.045],[0,.078,.003],[0,.074,-.057],[0,.041,-.103],[0,-.024,-.148],
      [0,-.055,-.165],[0,-.081,-.143],[0,-.077,-.119]].map(([,z,h])=>V(x,y+h,z)),
      25,.0108,iron,7);
    const L=sliced(k,.272,.88,.008),R=sliced(k,.728,.88,.008);
    curve([L,V(L.x-.003,1.317,L.z),V(x-.017,y-.151,-.036),V(x,y-.148,-.05),
      V(x+.019,y-.157,-.039),V(R.x+.003,1.317,R.z),R],16,.0077);
    cord(t=>sliced(k,t*2.69,.864+.04*t,.0065),42,.0093);
    const knot=sliced(k,.498,.877,.012);
    curve([knot,knot.clone().add(V(.013,.017,.002)),knot.clone().add(V(.023,-.005,.003)),
      knot.clone().add(V(.009,-.016,.01)),knot.clone().add(V(-.017,-.045,.022))],8,.0082);
    if(k===4) {
      for(const h of [.281,.493,.686]){
        cord(t=>sliced(k,t,h+.004*sin(TAU*t),.0032),20,.0064);
      }
      for(const a of [.337,.646]){
        cord(t=>sliced(k,a+.041*sin(t*PI),.281+.594*t,.0033),22,.0056);
      }
    }
  }
  return finish();
}
