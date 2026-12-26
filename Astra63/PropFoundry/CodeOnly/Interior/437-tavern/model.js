import * as THREE from 'three';

// 술잔 나무쟁반 — turned stoneware on a coopered ash serving tray.
// Base on y=0, serving surface at y=.022 m. Overall span including grips .63 m.
export const view=[.42,.79,1];
const TAU=Math.PI*2;
const {cos,sin}=Math;
const cups=[[-.133,.022,.978],[-.027,-.069,1.026],[.118,.017,1]];

function timber(){
  let seed=43771;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const sheet=document.createElement('canvas');
  sheet.width=1024; sheet.height=1024;
  const c=sheet.getContext('2d');
  function board(x,y,w,h,color,knots=true){
    c.save(); c.translate(x,y); c.scale(w,h);
    c.fillStyle=color;c.fillRect(0,0,1,1);
    c.beginPath(); c.rect(0,0,1,1);c.clip();
    const a=rand()*TAU,b=rand()*TAU;
    const kx=rand()*.84+.08,ky=rand()*.56+.22;
    const flow=(t,v)=>{
      const bend=.047*sin(a+t*8+v*1.26)+.028*cos(b+t*18)+.008*sin(t*43+a);
      const dy=v-ky,du=t-kx;
      return bend+v+(knots?Math.sign(dy)*Math.exp(-dy*dy*12-du*du*204)*.127:0);
    };
    for(let i=0;i<52;i++){
      const v=rand(),start=rand()-.26,end=start+.13+rand()*.63;
      const r=(i<8?.04:.007)+rand()*(i<8?.08:.013);
      c.fillStyle=i<8?i%2?'#81321726':'#ffcf7c36':i%4?'#70230c45':'#ffde9369';
      c.beginPath();
      for(let j=0;j<=36;j++){
        const t=start+(end-start)*j/36;
        c.lineTo(t,flow(t,v));
      }
      for(let j=36;j>=0;j--){
        const t=start+(end-start)*j/36;
        c.lineTo(t,flow(t,v)+r*sin(Math.PI*j/36)*(1+.27*sin(j*.4)));
      }
      c.fill();
    }
    if(knots){
      for(let i=0;i<5;i++){
        const rx=.047*(1-i*.21),ry=.113*(1-i*.21);
        c.fillStyle=['#89331280','#efae6280','#7431189e','#ffb6556b','#6628118a'][i];
        c.beginPath();c.moveTo(kx-rx,ky);
        c.bezierCurveTo(kx-.4*rx,ky-ry*1.3,kx+.4*rx,ky-ry,kx+rx,ky);
        c.bezierCurveTo(kx+.25*rx,ky+ry,kx-.3*rx,ky+ry*1.3,kx-rx,ky);
        c.fill();
      }
    }
    c.restore();
  }
  c.fillStyle='#76361b';c.fillRect(0,0,1024,1024);
  for(let i=0;i<5;i++){
    board(0,i*128+1,1024,125,['#cb7a3d','#dc924c','#ce7c3d','#d98a43','#c77835'][i]);
    c.fillStyle='#ffc176';c.fillRect(0,i*128+1,1024,2);
    c.fillStyle='#8e3b1c';c.fillRect(0,i*128+124,1024,2);
  }
  c.save(); c.translate(512,320);c.scale(2000,2000);
  for(let i=0;i<24;i++){
    const r=.097-i*.001;
    c.strokeStyle='rgba(80,25,3,'+(.14*(1-i/24)**2)+')'; c.lineWidth=.0027;
    c.beginPath();c.roundRect(-.145-r,-.054-r,.29+r*2,.108+r*2,r);c.stroke();
  }
  for(const [x,z,s] of cups){
    const shadow=c.createRadialGradient(x,z,.031*s,x,z,.058*s);
    shadow.addColorStop(0,'#471709bb');shadow.addColorStop(.48,'#74301359');shadow.addColorStop(1,'#80210800');
    c.fillStyle=shadow;c.fillRect(x-.07,z-.07,.14,.14);
  }
  for(const [x,z,r,end] of [[.009,.064,.039,5.5],[.011,.062,.037,6.28],[-.139,-.042,.038,3.17]]){
    c.lineWidth=.0024; c.strokeStyle='#97391277';
    c.beginPath();c.arc(x,z,r,.32,end);c.stroke();
    c.strokeStyle='#ffe0974d';c.lineWidth=.00095;
    c.beginPath();c.arc(x,z,r+.002,.8,end);c.stroke();
  }
  for(const [x,z,r] of [[.046,.102,.0041],[.056,.099,.002],[.04,.095,.0015],[-.158,-.067,.004]]){
    c.fillStyle='#88261799';c.beginPath();c.arc(x,z,r,0,TAU);c.fill();
  }
  c.restore();
  board(0,644,1024,246,'#95411d',false);
  board(0,895,1024,129,'#8e4623',false);
  const map=new THREE.CanvasTexture(sheet);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=6;
  return map;
}

const paint=(hex,value=1)=>new THREE.Color(hex).multiplyScalar(value);
function batch(root,name,roughness,metalness=0,map=null){
  const pos=[],col=[],uv=[],indices=[];
  const point=(x,y,z,c,u=.5+x,v=.5-z)=>{
    pos.push(x,y,z); col.push(c.r,c.g,c.b);uv.push(u,v);return pos.length/3-1;
  };
  function join(a,b,closed=true){
    const n=Math.max(a.length,b.length);
    for(let i=0;i<n-(closed?0:1);i++){
      const k=(i+1)%n,l=a[i%a.length],r=a[k%a.length],u=b[i%b.length],v=b[k%b.length];
      if(u!==v)indices.push(l,u,v);
      if(l!==r)indices.push(l,v,r);
    }
  }
  function rows(grid,closed=true){
    for(let i=1;i<grid.length;i++)join(grid[i-1],grid[i],closed);
  }
  // Profiles sweep from the underside up the outside and down the inner wall.
  function turned(o,axis,profile,n,texture=false){
    rows(profile.map(([h,r,c,k=1],j)=>Array.from({length:r?n:1},(_,i)=>{
      const a=TAU*i/n, b=cos(a)*r,d=sin(a)*r;
      const v=axis==='y'?[b,h,d]:axis==='x'?[h,d,b]:[d,b,h];
      return point(o[0]+v[0],o[1]+v[1],o[2]+v[2],paint(c,k),texture?.5+h/.11:.5+b*6,texture?.0625+.05*cos(a):.5+d*6);
    })));
  }
  function finish(){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(indices); geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,map,metalness,roughness,vertexColors:true});
    const mesh=new THREE.Mesh(geo,mat);mesh.name=name;root.add(mesh);
  }
  return {point,rows,turned,finish};
}

export function createProp(){
  const root=new THREE.Group();root.name='술잔 나무쟁반';
  const wood=batch(root,'Oiled ash • plank bed, bent rim and turned grips',.5,.015,timber());
  const metal=batch(root,'Patinated brass • rivets and carrying loops',.348,.62);
  const glaze=batch(root,'Salt-glazed stoneware • celadon and cream slip',.247,.058);
  const wine=batch(root,'Claret • meniscus and reflections',.164,.184);
  const outline=[];
  for(let i=0;i<4;i++){
    const t=TAU*(i+.5)/4;
    for(let j=0;j<=12;j++){
      const a=TAU*(i+j/12)/4;
      outline.push([.145*Math.sign(cos(t)),.054*Math.sign(sin(t)),cos(a),sin(a)]);
    }
  }
  const perimeter=[0],loop=[...outline,outline[0]];
  for(let j=1;j<loop.length;j++){
    const p=loop[j-1],q=loop[j];
    perimeter.push(perimeter[j-1]+Math.hypot(p[0]-q[0]+.11*(p[2]-q[2]),p[1]-q[1]+.11*(p[3]-q[3])));
  }
  // A shallow foot bead stands proud of the broad sealed underside.
  const frame=(target,profile)=>target.rows(profile.map(([y,r,c,s])=>loop.map(([x,z,nx,nz],i)=>
    target.point(x+r*nx,y,z+r*nz,paint(c,s),.004+.992*perimeter[i]/perimeter.at(-1),.137+y*4.43)
  )),false);
  frame(wood,[
    [.006,.086,0xf5c89f,.63],[.005,.088,0xffffff,.78],[.001,.089,0xffffff,.85],
    [0,.091,0xffffff,.82],[0,.097,0xffffff,.78],[.0015,.1,0xffffff,.9],
    [.006,.106,0xffffff,.9],[.01,.107,0xffffff,.86],[.014,.108,0xffffff,.77],
    [.024,.111,0xffffff,.99],[.041,.114,0xffffff,1.15],[.046,.1135,0xffffff,1.18],
    [.0485,.1115,0xfff1d8,1.29],[.0495,.1075,0xfff6dd,1.46],[.0495,.104,0xfff9ee,1.25],
    [.048,.102,0xffffff,1.18],[.045,.1005,0xffffff,.98],[.026,.096,0xffffff,.74],
    [.023,.094,0xffffff,.67],[.021,.091,0xffffff,.49]
  ]);
  function plate(y,r,k,down){
    const p=(x,z)=>wood.point(x,y,z,paint(0xffffff,k),.5+x/.512,1-(.16+z)/.512);
    const edge=outline.map(([x,z,nx,nz])=>p(x+nx*r,z+nz*r));
    const centre=[p(0,0)];
    wood.rows(down?[centre,edge]:[edge,centre]);
  }
  plate(.022,.095,.86,false); plate(.006,.087,.61,true);
  frame(metal,[[.010,.106,0x7e411e],[.011,.1088,0xa36125],[.0125,.1098,0xe2a34c],
    [.016,.1108,0xc5873c],[.017,.1102,0xffcf72],[.018,.1085,0xae6e33]]);
  const gold=0xe4ad5f,dark=0x925121, brass=0xc58339;
  for(const [x,z,nx,nz] of outline){
    if(Math.abs(nx)<.68||Math.abs(nx)>.76)continue;
    const ox=x+nx*.1115,oz=z+nz*.1115;
    metal.rows([[0,.0054,dark],[.0015,.0054,brass],[.003,.0038,gold],[.0036,0,gold]].map(([d,r,c])=>
      Array.from({length:r?12:1},(_,i)=>{
        const a=-TAU*i/12;
        return metal.point(ox+d*nx-r*sin(a)*nz,.031+r*cos(a),oz+d*nz+r*sin(a)*nx,paint(c));
      })
    ));
  }
  for(const sign of [-1,1]){
    const points=[[.252,.029,.046],[.271,.03,.047],[.297,.061,.062],[.306,.07,.057],[.306,.07,.043]];
    const curve=new THREE.CatmullRomCurve3([...points,...points.slice().reverse().map(([x,y,z])=>[x,y,-z])].map(([x,y,z])=>new THREE.Vector3(sign*x,y,z)));
    const frames=curve.computeFrenetFrames(44,false);
    metal.rows(frames.normals.map((normal,j)=>{
      const p=curve.getPointAt(j/44);
      return Array.from({length:10},(_,i)=>{
        const a=TAU*i/10;
        const q=p.clone().addScaledVector(normal,.0065*cos(a)).addScaledVector(frames.binormals[j],-.0065*sin(a));
        return metal.point(q.x,q.y,q.z,paint(brass),i/10,j/44);
      });
    }));
    for(const z of [-.046,.046]){
      const tang=[[-.006,.0117,dark],[.001,.0146,dark],[.004,.0144,brass],[.007,.0094,gold],[.01,.0081,brass],[.01,.005,dark]].map(([h,r,c])=>[sign*h,r,c]);
      metal.turned([sign*.256,.029,z],'x',sign<0?tang.reverse():tang,18);
    }
    const grip=[.306*sign,.07,0];
    wood.turned(grip,'z',[[-.048,.006,0xffffff],[-.046,.0097,0xad8568],[-.042,.0112,0xffdbc7],
      [-.036,.0112,0xffe5cf],[-.032,.0095,0xffcca2],[0,.0117,0xffefdb],[.032,.0095,0xffcca2],
      [.036,.0112,0xffe5cf],[.042,.0112,0xffdbc7],[.046,.0097,0xad8568],[.048,.006,0xffffff]],16,true);
    for(const s of [-1,1]){
      const ferrule=[[.039,.01,dark],[.041,.012,gold],[.046,.012,brass],[.049,.0093,gold],[.05,.005,dark]].map(([z,r,c])=>[z*s,r,c]);
      metal.turned(grip,'z',s<0?ferrule.reverse():ferrule,18);
    }
  }
  // The glaze pools against the foot and thins over the shoulder of the bowl.
  const clay=0xad5d37,biscuit=0xd49459, ivory=0xead8ad;
  for(let j=0;j<cups.length;j++){
    const [x,z,s]=cups[j], celadon=[0x197477,0xdebd8d,0x257c74][j];
    const pool=[0x103f47,0xb18458,0x0e4a46][j];
    const lip=j===1?0x246f6d:ivory;
    const points=[
      [.0018,0,clay,.56],[.0018,.029,clay,.75],[.0004,.032,clay,.69],[0,.0365,clay,.77],
      [.002,.039,biscuit,.93],[.005,.0395,biscuit],[.0065,.039,clay],[.008,.039,celadon],
      [.010,.038,celadon],[.011,.033,celadon],[.014,.025,celadon],[.019,.019,celadon],
      [.025,.016,pool],[.029,.015,pool],[.03,.0167,lip],[.032,.0169,lip],[.0335,.0158,celadon],
      [.042,.015,celadon],[.048,.017,celadon],[.052,.021,celadon],[.056,.03,pool],
      [.063,.04,pool],[.073,.048,celadon,.83],[.084,.053,celadon],[.093,.0545,celadon,1.19],
      [.105,.055,celadon,1.22],[.114,.0543,celadon,1.08],[.115,.0542,lip],[.1164,.054,lip],
      [.1173,.0539,celadon],[.122,.0533,celadon],[.1232,.0534,lip],[.127,.0534,lip],
      [.128,.0532,celadon],[.13,.0528,celadon],[.1317,.0526,biscuit],[.1328,.0517,ivory],
      [.1333,.0504,ivory],[.1328,.049,ivory],[.1314,.048,ivory],[.128,.0478,ivory],
      [.113,.049,ivory,.86],[.092,.049,ivory,.7],[.082,.047,ivory,.64],
      [.071,.04,ivory,.51],[.063,.029,ivory,.54],[.061,0,ivory,.51]
    ];
    const n=48,base=.022;
    glaze.rows(points.map(([h,r,color,tone=1])=>Array.from({length:r?n:1},(_,i)=>{
      const a=i*TAU/n;
      const fluting=.00104*(1+cos(a*12))*.5*Math.exp(-((h-.074)**2)/.000265);
      const variation=(.98+.032*sin(7*a+j)+.036*cos(a*15+j))*(1+.045*cos(h*281));
      const ripple=h<.012?0:.00048*sin(3*a+j)+.00031*cos(6*a);
      const radius=(r+fluting)*s;
      return glaze.point(x+radius*cos(a),base+s*(h+ripple),z+radius*sin(a),paint(color,tone*variation),.5+r*cos(a)*8,.5+r*sin(a)*8);
    })));
    const level=[.114,.119,.108][j];
    const o=[x,base+level*s,z];
    wine.turned(o,'y',[[.0018,.0496*s,0x701222],[.002,.0489*s,0xf36746],[.0007,.0475*s,0xc82c35],[0,.045*s,0x9b1c31],[0,.038*s,0x861024],[0,.009*s,0x650b24],[0,0,0x5e0b20]],n);
    // Two slim, broken glints along the meniscus.
    for(const [start,len,r,thick] of [[2.36,.8,.043,.0018],[3.28,.19,.043,.0013],[5.28,.34,.042,.001]]){
      const arc=Array.from({length:2},(_,k)=>Array.from({length:13},(_,i)=>{
        const t=i/12,a=start+.28*j+t*len;
        const radius=(r+k*thick*(.065+sin(t*Math.PI)))*s;
        return wine.point(x+cos(a)*radius,o[1]+.00022,z+sin(a)*radius,paint(0xff9980));
      }));
      wine.rows(arc.reverse(),false);
    }
  }
  wood.finish(); metal.finish(); glaze.finish(); wine.finish();
  return root;
}
