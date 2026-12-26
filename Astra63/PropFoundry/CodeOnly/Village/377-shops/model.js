import * as THREE from 'three';

// 대장간 간판 — double sided street sign. Set x = -.7633 against a wall.
// The plaque hangs in the XY plane with its lowest carved point at floor datum.
export const view=[.41,.18,1];
export function createProp(){
  const group=new THREE.Group();
  group.name='대장간 간판';

  const Vec = THREE.Vector3, v3=(...v)=>new Vec(...v);
  const batches=[];
  const bucket=(name,roughness=.86,metalness=0)=>{
    const out={name,roughness,metalness,p:[],c:[],n:[],uv:[]};
    batches.push(out);return out;
  };
  let state = 177761;
  const rand=()=> (state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
  const r=(a,b)=>a+(b-a)*rand();
  const choice=a=>a[Math.floor(rand()*a.length)];
  const tint=(c,a=1)=> (c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(a);
  const point=(x,y,z,c)=>[x,y,z,c];
  function tri(m,a,b,c){
    const nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    const nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const len=Math.hypot(nx,ny,nz);
    if(len<1e-10)return;
    const xy=Math.abs(nz)>=Math.max(Math.abs(nx),Math.abs(ny));
    const xz=!xy&&Math.abs(ny)>=Math.abs(nx);
    for(const [x,y,z,k] of [a,b,c]){
      m.p.push(x,y,z);m.c.push(k.r,k.g,k.b);
      m.n.push(nx/len,ny/len,nz/len);
      m.uv.push(xy||xz?x:z,xz?z:y);
    }
  }
  const quad=(m,a,b,c,d)=>{tri(m,a,b,c);tri(m,a,c,d);};
  // Polygon in the XY plane, bevel on both faces. Duplicate corner normals retain the chisel cuts.
  function relief(m,poly,back,front,bevel,color,fade=.86,shine=1.12){
    let q=poly.map(([x,y])=>new THREE.Vector2(x,y));
    if(THREE.ShapeUtils.isClockWise(q)) q.reverse();
    let lo=Infinity,hi=-Infinity;
    for(const p of q){lo=Math.min(lo,p.y);hi=Math.max(hi,p.y);}
    const N=q.length, ring=[[],[],[],[]];
    const b=Math.min(bevel,(front-back)*.48);
    for(let i=0;i<N;i++){
      const pt=q[i], prev=q[(i+N-1)%N],next=q[(i+1)%N];
      const u=pt.clone().sub(prev).normalize(), v=next.clone().sub(pt).normalize();
      const k=Math.min(1.8,1/Math.max(.01,1+u.dot(v)))*b;
      const dx=-(u.y+v.y)*k, dy=(u.x+v.x)*k;
      const scale=fade+(1-fade)*(pt.y-lo)/Math.max(.00001,hi-lo);
      const put=(j,t,z,f)=>ring[j].push(point(pt.x+t*dx,pt.y+t*dy,z,tint(color,f*scale)));
      put(0,1,back,.83);put(1,0,back+b,.71);put(2,0,front-b,.79);put(3,1,front,shine);
    }
    const faces=THREE.ShapeUtils.triangulateShape(q,[]);
    for(const [i,j,k] of faces){
      tri(m,ring[3][i],ring[3][j],ring[3][k]);
      tri(m,ring[0][k],ring[0][j],ring[0][i]);
    }
    for(let j=0;j<3;j++){
      for(let i=0;i<N;i++){
        const k=(i+1)%N;
        quad(m,ring[j][i],ring[j][k],ring[j+1][k],ring[j+1][i]);
      }
    }
  }
  function rect(x,y,w,h,t=0){
    const x0=x-w*.5,x1=x+w*.5,y0=y-h*.5,y1=y+h*.5;
    if(t===0)return [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
    return [[x0+t,y0],[x1-t,y0],[x1,y0+t],[x1,y1-t],[x1-t,y1],[x0+t,y1],[x0,y1-t],[x0,y0+t]];
  }
  const ellipse=(x,y,w,h,n=12)=>Array.from({length:n},(_,i)=>[x+w*Math.cos(i*Math.PI*2/n),y+h*Math.sin(i*Math.PI*2/n)]);
  const rotate=(poly,x,y,a)=>poly.map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)]);
  function loop(m,center,major,minor,A,B,radius,color,n=14,sides=6) {
    const axis=major.clone().cross(minor).normalize();
    const ring=[];
    for(let i=0;i<n;i++){
      const t=i*2*Math.PI/n;
      const mid=center.clone().addScaledVector(major,A*Math.cos(t)).addScaledVector(minor,B*Math.sin(t));
      const normal=major.clone().multiplyScalar(B*Math.cos(t)).addScaledVector(minor,A*Math.sin(t)).normalize();
      const row=[];
      for(let j=0;j<sides;j++){
        const b=j*2*Math.PI/sides;
        const v=mid.clone().addScaledVector(normal,radius*Math.cos(b)).addScaledVector(axis,radius*Math.sin(b));
        row.push(point(v.x,v.y,v.z,tint(color,.92+.10*Math.sin(t))));
      }
      ring.push(row);
    }
    for(let i=0;i<n;i++){
      const a=ring[i], b=ring[(i+1)%n];
      for(let j=0;j<sides;j++)quad(m,a[j],b[j],b[(j+1)%sides],a[(j+1)%sides]);
    }
  }
  function finish(){
    for(const m of batches){
      if(!m.p.length)continue;
      const geom=new THREE.BufferGeometry();
      for(const [k,a,n] of [['position',m.p,3],['color',m.c,3],['normal',m.n,3],['uv',m.uv,2]]){
        geom.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
      }
      const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:m.roughness,metalness:m.metalness});
      material.name=m.name;
      const mesh=new THREE.Mesh(geom,material);mesh.name=m.name;
      group.add(mesh);
    }
    return group;
  }

  const black=bucket('Oil blackened wrought iron',.47,.69);
  const copper=bucket('Hammered bronze trim',.4,.68);
  const oak=bucket('Hand cut chestnut',.8);
  const enamel=bucket('Weathered blue green enamel',.61,.15);
  const paint=bucket('Antique ivory and cold steel inlay',.46,.39);
  const orange=bucket('Fire orange vitreous enamel',.45,.08);
  const iron=0x34383a, highlight=0x515455;
  const brass=0xd49440, burnish=0xf2b954, root=0x713e23;
  function ironSweep(path,start=.021,end=.021){
    const n=8, rings=[];
    for(let i=0;i<path.length;i++){
      const p=path[i],tang=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      const axis=v3(0,0,1).cross(tang).normalize(), row=[];
      const radius=start+(end-start)*i/(path.length-1);
      for(let j=0;j<n;j++){
        const t=(j+.5)*Math.PI*2/n;
        const v=p.clone().addScaledVector(axis,Math.cos(t)*radius);
        row.push(point(v.x,v.y,v.z+Math.sin(t)*radius,tint(iron,.88+.29*Math.cos(t))));
      }
      rings.push(row);
    }
    for(let j=0;j<n;j++){
      for(let i=1;i<rings.length;i++){
        const a=rings[i-1], b=rings[i];
        quad(black,a[j],a[(j+1)%n],b[(j+1)%n],b[j]);
      }
    }
    for(let i=1;i<n-1;i++){
      tri(black,rings[0][0],rings[0][i+1],rings[0][i]);
      const last=rings[rings.length-1];
      tri(black,last[0],last[i],last[i+1]);
    }
  }
  const curl=(x,y,a,R,turns,count=32)=>Array.from({length:count},(_,i)=>{
    const t=i/(count-1),b=a+t*turns*Math.PI*2,rad=R*(1-.84*t);
    return v3(x+rad*Math.cos(b),y+rad*Math.sin(b),0);
  });
  // Wide wall strap with peened studs and a scrolled knee brace.
  relief(black,rect(-.75,1.11,.060,.49,.016),-.106,.106,.012,iron);
  for(const y of [.928,1.102,1.285]){
    relief(black,rect(-.716,y,.028,.088,.008),-.076,.076,.008,highlight);
    for(const s of [-1,1])relief(copper,ellipse(-.75,y,.014,.014,8),s>0?.101:-.119,s>0?.119:-.101,.004,brass);
  }
  relief(black,rect(-.058,1.254,1.365,.065,.009),-.034,.034,.009,iron);
  const brace=[v3(-.72,.981,0),v3(-.673,1.024,0),v3(-.643,1.099,0),v3(-.596,1.16,0),v3(-.515,1.223,0)];
  ironSweep(brace,.024,.021);
  ironSweep(curl(-.643,1.149,-1.57,.065,-1.15),.016,.009);
  const hook=curl(.636,1.151,Math.PI/2,.105,-1.26);
  ironSweep([v3(.557,1.254,0),...hook],.028,.013);
  ironSweep([v3(-.60,1.266,0),v3(-.53,1.28,0),v3(-.434,1.322,0),v3(-.35,1.348,0),...curl(-.292,1.395,-Math.PI/2,.051,1.1)],.016,.006);
  for(const x of [-.661,-.413,.413,.584]){
    relief(copper,rect(x,1.255,.051,.095,.008),-.048,.048,.009,brass);
    for(const s of [-1,1])relief(black,rect(x+.020*s,1.255,.009,.098,.003),-.049,.049,.003,highlight);
  }
  for(const x of [-.413,.413]){
    relief(black,rect(x,1.213,.077,.076,.019),-.015,.015,.006,iron);
    for(let i=0;i<4;i++){
      const angle=i%2 ? 1.32 : -.24;
      loop(i===3?copper:black,v3(x,1.164-i*.084,0),v3(0,1,0),v3(Math.cos(angle),0,Math.sin(angle)),.061,.038,.013,i===3?brass:highlight);
    }
    relief(black,rect(x,.832,.084,.114,.018),-.046,.046,.008,iron);
  }
  // A carved crest, chamfered side ears and a shallow ogee at the foot.
  const side=[[0,.949],[.133,.933],[.229,.896],[.307,.848],[.461,.83],[.5,.812],[.515,.758],[.538,.7],[.58,.663],[.635,.643],[.649,.602],[.649,.311],[.636,.272],[.573,.25],[.522,.198],[.501,.132],[.464,.109],[.315,.098],[.195,.074],[.076,.028],[0,0]];
  const frame=side.concat(side.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  const scaled=k=>frame.map(([x,y])=>[x*k,(y-.47)*k+.47]);
  relief(oak,frame,-.056,.056,.016,root,.71);
  relief(black,scaled(.969),-.066,.066,.011,iron);
  relief(copper,scaled(.936),-.072,.072,.008,brass);
  relief(oak,scaled(.907),-.079,.079,.009,0x985224,.77);
  relief(black,scaled(.821),-.084,.084,.008,0x252726);
  relief(enamel,scaled(.796),-.089,.089,.007,0x174045,.67);
  const starts=batches.map(m=>m.p.length);
  const crest=(m,q,z,h,b,c)=>relief(m,q,z,z+h,b,c,.82);
  function rivet(x,y,R,z=.091){
    crest(black,ellipse(x,y,R,R,12),z-.01,.019,.005,0x2c2923);
    crest(copper,ellipse(x,y,.74*R,.74*R,8),z+.004,.017,.005,burnish);
  }
  for(const s of [-1,1]){
    rivet(.58*s,.457,.038,.078);
    rivet(.406*s,.792,.027,.078);
    rivet(.406*s,.159,.023,.077);
  }
  rivet(0,.868,.022,.078);
  rivet(0,.077,.019,.077);
  function fleck(x,y,w,h,z,c){
    const a=point(x-w,y,z,tint(c,.7)), b=point(x+.23*w,y+h,z,tint(c,.95));
    const d=point(x-.04*w,y-h,z,tint(c,.78)), e=point(x+w,y+h*.3,z,tint(c));
    tri(enamel,a,d,e);tri(enamel,a,e,b);
  }
  for(let i=0;i<68;i++){
    const x=r(-.359,.359),y=r(.224,.68);
    fleck(x,y,r(.012,.087),r(.0009,.0039),.0895,choice([0x30636a,0x1b5156,0x14393f]));
  }
  for(let s of [-1,1]){
    for(let i=0;i<8;i++)fleck(.56*s,r(.359,.573),r(.006,.018),r(.0007,.0016),.0797,0xde884f);
  }
  // Lifted trade emblem. A bright steel horn and striking face stand proud of the dark field.
  const anvil=[[-.453,.441],[-.425,.405],[-.367,.368],[-.303,.342],[-.242,.337],[-.215,.314],[-.159,.303],[-.132,.278],[-.126,.251],[-.142,.228],[-.18,.211],[-.196,.179],[.233,.179],[.218,.214],[.17,.229],[.157,.26],[.171,.3],[.202,.326],[.245,.343],[.315,.349],[.356,.37],[.356,.441]];
  const expand=(q,x,y,k)=>q.map(([a,b])=>[x+(a-x)*k,y+(b-y)*k]);
  crest(black,expand(anvil,0,.31,1.07),.089,.026,.006,0x1f2323);
  crest(copper,expand(anvil,0,.31,1.034),.106,.025,.005,0xdf9e42);
  crest(paint,anvil,.117,.032,.009,0xaab9b6);
  crest(paint,[[-.446,.437],[-.33,.41],[-.248,.406],[-.216,.402],[-.162,.399],[.355,.399],[.355,.451],[-.216,.451],[-.227,.442]],.144,.018,.004,0xebe6c7);
  crest(paint,[[-.21,.4],[-.194,.364],[-.104,.339],[-.081,.31],[-.068,.247],[-.007,.248],[-.015,.295],[-.004,.347],[.061,.366],[.179,.372],[.252,.4]],.148,.007,.002,0xd2d7ca);
  crest(paint,rect(.021,.198,.458,.052,.013),.137,.028,.007,0xe6dfbc);
  crest(copper,rect(.021,.172,.491,.029,.008),.112,.045,.006,brass);
  // A small bar at forging heat and three star-shaped flying sparks.
  crest(orange,rect(-.11,.469,.25,.035,.008),.111,.053,.005,0xe85c26);
  crest(orange,rect(-.149,.475,.145,.015,.005),.159,.01,.003,0xffc956);
  for(const [x,y,R,angle] of [[-.312,.56,.052,.36],[-.265,.667,.038,-.39],[-.374,.629,.019,-.17]]){
    const q=[];
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,p=R*(i%2?.28:1);
      q.push([Math.cos(a)*p*.69,Math.sin(a)*p]);
    }
    crest(orange,rotate(q,x,y,angle),.09,.036,.002,0xffaf36);
  }
  const haft=(P)=>rotate(P,-.088,.65,-.384);
  const head=(P)=>rotate(P,-.088,.65,1.187);
  const handle=[[-.099,-.034],[.207,-.029],[.351,-.039],[.408,-.031],[.424,-.012],[.419,.024],[.394,.041],[.347,.044],[.168,.03],[-.103,.038]];
  crest(black,haft(expand(handle,0,0,1.04)),.098,.021,.008,0x232829);
  crest(oak,haft(handle),.114,.032,.007,0xc97831);
  crest(copper,haft(rect(.125,.009,.224,.019,.005)),.143,.009,.003,0xecab4d);
  for(let i=0;i<4;i++)crest(i%2?oak:copper,haft(rect(.275+i*.039,.003,.036,.082,.006)),.115,.038,.005,i%2?0x91401f:0xd78934);
  const hammer=[[-.122,-.076],[-.084,-.076],[-.063,-.059],[.006,-.063],[.067,-.052],[.142,-.029],[.142,.029],[.067,.052],[.013,.064],[-.066,.061],[-.084,.076],[-.122,.076]];
  crest(black,head(expand(hammer,0,0,1.13)),.116,.037,.008,0x252b30);
  crest(paint,head(hammer),.149,.028,.007,0xb9c5bf);
  crest(paint,head(rect(-.107,0,.047,.161,.009)),.148,.039,.005,0xebe6cd);
  crest(copper,head(rect(.004,0,.058,.135,.007)),.149,.039,.005,brass);
  crest(black,ellipse(-.087,.652,.016,.016,8),.183,.009,.003,iron);
  // The same facing is legible to approaching traffic from each direction.
  for(let j=0;j<batches.length;j++){
    const m=batches[j],end=m.p.length;
    for(let i=starts[j];i<end;i+=3){
      m.p.push(-m.p[i],m.p[i+1],-m.p[i+2]);m.n.push(-m.n[i],m.n[i+1],-m.n[i+2]);
      m.c.push(m.c[i],m.c[i+1],m.c[i+2]);m.uv.push(m.uv[i*2/3],m.uv[i*2/3+1]);
    }
  }
  // Centre of the mounting and plaque bounds.
  for(const m of batches)for(let i=0;i<m.p.length;i+=3)m.p[i]+=.0167;
  return finish();
}
