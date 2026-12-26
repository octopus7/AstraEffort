import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 4 m station bay on a 1 m grid, x = -2..2 m, floor y = 0, crown y = 4 m.
// Masonry 350 mm thick with flush ends. +Z is the public side of the counter.
export const view=[.39,.215,1];

export function createProp(){
  const root=new THREE.Group(),sets=new Map(),pi=Math.PI;
  root.name='Station baggage weighing and handover window';
  const mat=(name,color,roughness=.48,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const brick=[0xa7543c,0xaa553e,0xb86044,0x974937,0xb5583c,0x9d4e38].map((c,i)=>mat('Kiln fired brick '+(i+1),c,.83));
  const mortar=mat('Warm lime pointing',0xc8ad91,.91),granite=mat('Warm granite',0x998f80,.78),
    stone=mat('Honed sandstone',0xccb292,.77),cap=mat('Sunlit stone edge',0xdec8a9,.72),
    iron=mat('Painted teal cast iron',0x255052,.42,.19),edge=mat('Faded blue green enamel',0x417474,.4,.14),
    shade=mat('Cast iron recess',0x193539,.53,.25),nickel=mat('Burnished roller steel',0xabb2aa,.33,.69),
    bronze=mat('Smoked brass',0x97612c,.43,.59),gold=mat('Polished brass',0xe4aa4e,.31,.68),
    enamel=mat('Dial enamel',0xffe6ad,.35),red=mat('Vermilion needle',0xbf351d,.39),
    oak=mat('Worn oak counter',0xaa6030,.47),lip=mat('Worn honey edge',0xd58740,.4),hide=mat('Oiled saddle leather',0xab5029,.52),
    lid=mat('Chestnut leather',0xc87537,.47),strap=mat('Bridle leather',0x572b20,.55),paper=mat('Buff claim check',0xf6d38a,.75),
    panes=[0x84b6b6,0xb7d5c6,0x6e9e9d].map((c,i)=>mat('Rippling fanlight glass '+(i+1),c,.27,.12));
  panes.forEach(m=>Object.assign(m,{transparent:true,opacity:.64,side:THREE.DoubleSide,depthWrite:false}));
  let seed=91478;
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(!g.attributes.uv){
      const {position:p,normal:n}=g.attributes,a=[];
      for(let i=0;i<p.count;i++){
        const b=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],k=b.indexOf(Math.max(...b));
        a.push(k===0?p.getZ(i):p.getX(i),k===1?p.getZ(i):p.getY(i));
      }
      g.setAttribute('uv',new THREE.Float32BufferAttribute(a,2));
    }
    if(!sets.has(m))sets.set(m,[]);sets.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,r=0,rz=0,rx=0){
    add(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rx,0,rz);
  }
  function pin(m,x,y,z,r,l,axis='z',k=12){
    add(m,new THREE.CylinderGeometry(r,r,l,k),x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0);
  }
  function bar(m,p,q,r,segments=8){
    const a=new THREE.Vector3(...p),b=new THREE.Vector3(...q),d=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(r,r,d.length(),segments);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
    add(m,g,...a.lerp(b,.5).toArray());
  }
  function arc(m,x,y,z,r,thick,a=0,span=pi,k=34){
    add(m,new THREE.TorusGeometry(r,thick,7,k,span),x,y,z,0,0,a);
  }
  function flat(m,positions){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.computeVertexNormals();add(m,g);
  }
  // A chamfered convex voussoir or brick. Front and back have matching arrises.
  function ashlar(m,P,d,b=.004){
    if(P.length<3)return;
    const A=P.reduce((sum,[x,y],j)=>sum+x*P[(j+1)%P.length][1]-y*P[(j+1)%P.length][0],0);
    if(Math.abs(A)<.00002)return;
    if(A<0)P.reverse();
    const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
    const x=xs.reduce((a,v)=>a+v)/P.length,y=ys.reduce((a,v)=>a+v)/P.length;
    const k=Math.min(b,.2*w,.2*h),a=[];
    const ring=(z,i)=>P.map(([u,v])=>[u+(x-u)*i*2/w,v+(y-v)*i*2/h,z]);
    const rings=[ring(-d,k),ring(-d+k,0),ring(d-k,0),ring(d,k)];
    for(let i=0;i<P.length;i++){
      const j=(i+1)%P.length;
      for(let l=0;l<3;l++){
        const q=rings[l],r=rings[l+1];
        a.push(...q[i],...q[j],...r[j],...q[i],...r[j],...r[i]);
      }
      if(i>0&&j>0)a.push(...rings[3][0],...rings[3][i],...rings[3][j],...rings[0][0],...rings[0][j],...rings[0][i]);
    }
    flat(m,a);
  }
  const spring=2.25,R=1.25,outer=1.5;
  const pt=(r,a)=>[r*Math.cos(a),spring+r*Math.sin(a)];
  const wall=new THREE.Shape();wall.moveTo(-1.998,0);wall.lineTo(1.998,0);wall.lineTo(1.998,4);wall.lineTo(-1.998,4);wall.closePath();
  const hole=new THREE.Path();hole.moveTo(-R,.85);hole.lineTo(-R,spring);
  for(let k=1;k<=48;k++)hole.lineTo(...pt(R,pi-k*pi/48));
  hole.lineTo(R,.85);hole.closePath();wall.holes.push(hole);
  add(mortar,new THREE.ExtrudeGeometry(wall,{depth:.329,bevelEnabled:false}),0,0,-.1645);
  // Clip the running bond to the extrados one course at a time.
  for(let j=2;j<32;j++){
    const lo=j*.125,hi=lo+.125,ya=lo+.005,yb=hi-.005;
    const edgeAt=y=>y<spring?R:Math.sqrt(Math.max(0,outer*outer-(y-spring)**2));
    const cut=lo>=.875&&lo<3.75;
    const f=lo<spring?R:edgeAt(lo),g=lo<spring?R:edgeAt(hi);
    for(let i=0;i<=16;i++){
      const x=-2+i*.25-(j%2)*.125,x1=x<=-2?-2:x+.005,x2=x>=1.75?2:x+.245;
      if(x2<=x1)continue;
      const P=[[x1,ya],[x2,ya],[x2,yb],[x1,yb]];
      let Q=P;
      if(cut){
        const s=x1+x2>0?1:-1;
        const distance=([u,v])=>s*u-(f+(g-f)*(v-lo)/.125)-.004;
        Q=[];
        for(let a=0;a<4;a++){
          const p=P[a],q=P[(a+1)%4],u=distance(p),v=distance(q);
          if(u>=0)Q.push(p);
          if(u*v<0)Q.push([p[0]+(q[0]-p[0])*u/(u-v),p[1]+(q[1]-p[1])*u/(u-v)]);
        }
      }
      ashlar(brick[Math.floor(rnd()*6)],Q,.173+.002*rnd(),.0046);
    }
  }
  // The outer arch alternates oxides. Its raised, pale central key locks the ring.
  for(let j=0;j<29;j++){
    const a=pi*j/29+.004,b=pi*(j+1)/29-.004,key=j===14;
    const ro=key?1.615:outer,ri=key?1.174:R;
    ashlar(key?stone:brick[[2,0,4,1,5][j%5]],[pt(ri,a),pt(ro,a),pt(ro,b),pt(ri,b)],key?.231:.201,.009);
  }
  for(let j=0;j<6;j++){
    const x=-2+j*2/3;
    ashlar(granite,[[x+.003,0],[x+.664,0],[x+.664,.225],[x+.003,.225]],.196,.009);
  }
  box(stone,0,.2375,0,4,.025,.411,.005);
  for(const s of [-1,1]){
    box(granite,s*1.388,2.19,0,.321,.123,.419,.009);
    box(cap,s*1.388,2.236,0,.363,.047,.449,.01);
    box(stone,s*1.388,2.146,0,.337,.031,.43,.005);
    box(iron,s*1.205,1.534,0,.112,1.219,.328,.008);
    box(edge,s*1.205,1.552,.162,.076,1.108,.021,.006);
    for(const k of [-1,1]){
      box(shade,s*1.205+.022*k,1.55,.173,.01,.89,.008);
      box(iron,s*1.205,1.526+k*.544,0,.157,.122,.366,.012);
      box(gold,s*1.205,1.526+k*.462,0,.139,.016,.342);
    }
  }
  // Two rows of hand-set fanlight glass, radiating ribs and a brass sunburst boss.
  for(let j=0;j<12;j++){
    const a=pi*j/12,b=pi*(j+1)/12;
    for(const [inner,ext] of [[.187,.861],[.861,1.224]]){
      const data=[];
      for(let k=0;k<4;k++){
        const u=a+k*(b-a)/4,v=u+(b-a)/4;
        for(const q of [pt(inner,u),pt(ext,u),pt(ext,v),pt(inner,u),pt(ext,v),pt(inner,v)])data.push(...q,0);
      }
      flat(panes[inner>.8?2:j%2],data);
    }
    if(j)bar(iron,[...pt(.13,a),.01],[...pt(1.235,a),.01],.021);
  }
  arc(iron,0,spring,0,1.216,.068,0,pi,50);
  arc(edge,0,spring,.052,1.208,.024,0,pi,50);
  arc(gold,0,spring,.045,1.151,.01,0,pi,50);
  arc(iron,0,spring,0,.861,.03,0,pi,42);
  arc(edge,0,spring,.022,.861,.014,0,pi,42);
  pin(iron,0,spring,.012,.22,.13,'z',32);
  pin(iron,0,spring,.11,.2,.082,'z',32);
  pin(bronze,0,spring,.15,.177,.026,'z',28);
  arc(gold,0,spring,.165,.153,.012,0,2*pi,28);
  pin(gold,0,spring,.177,.072,.043,'z',22);
  box(iron,0,2.205,0,2.493,.17,.207,.015);
  box(edge,0,2.269,.092,2.499,.045,.063,.009);
  box(gold,0,2.131,0,2.435,.017,.218,.004);
  // Half-height security grille, including a small arched hand-through.
  box(iron,.48,1.549,0,.076,1.179,.102,.012);
  for(let i=0;i<=6;i++){
    const x=.52+i*.1,base=i>=2&&i<=4?1.14+Math.sqrt(.187**2-(x-.82)**2):.969;
    bar(iron,[x,base,0],[x,2.143,0],.013);
    pin(bronze,x,2.038,0,.022,.057,'y',8);
    pin(gold,x,1.825,0,.02,.034,'y',8);
  }
  box(iron,.827,1.825,0,.682,.037,.043);
  arc(iron,.82,1.14,0,.187,.025,0,pi,18);
  for(const s of [-1,1])pin(iron,.82+s*.187,1.05,0,.025,.19,'y');
  // Polished stone sill and oak boards with a roller bed sunk between them.
  box(granite,0,.842,0,3.08,.123,.81,.018);
  box(stone,0,.892,0,3.14,.057,.836,.012);
  box(shade,0,.923,0,3.049,.038,.797,.007);
  for(const [x,w] of [[-1.126,.788],[.932,1.177]]){
    box(oak,x,.963,0,w,.074,.814,.011);
    box(lip,x,.976,.406,w,.031,.018,.006);
    box(lip,x,.976,-.406,w,.031,.018,.006);
  }
  for(let i=0;i<9;i++){
    const z=-.353+i*.088;
    pin(nickel,-.195,.966,z,.041,1.053,'x',14);
  }
  for(const x of [-.727,.337])box(bronze,x,.953,0,.025,.102,.817,.004);
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*1.19;
    box(iron,x,.567,t*.205,.115,.472,.087,.012);
    box(edge,x,.726,t*.281,.111,.117,.231,.01);
    bar(iron,[x,.405,t*.24],[x,.722,t*.376],.033,10);
    for(const y of [.378,.64])pin(gold,x,y,t*.255,.018,.018,'z',8);
  }
  // Dial of the platform scale and its cast swivel post.
  const x=-.987,Y=1.344,Z=.194;
  pin(iron,x,1.022,Z,.132,.057,'y',20);pin(gold,x,1.056,Z,.089,.021,'y',20);
  pin(iron,x,1.15,Z,.047,.172,'y',14);
  pin(iron,x,Y,Z,.196,.159,'z',32);
  pin(bronze,x,Y,Z+.083,.18,.027,'z',32);
  pin(enamel,x,Y,Z+.099,.161,.011,'z',32);
  arc(gold,x,Y,Z+.103,.168,.011,0,2*pi,32);
  for(let j=0;j<=24;j++){
    const a=(j-12)*pi/16;
    box(shade,x+.128*Math.sin(a),Y+.128*Math.cos(a),Z+.107,j%4?.005:.009,j%4?.017:.034,.004,0,-a);
  }
  box(red,x+.026,Y+.04,Z+.114,.013,.146,.009,0,-.576);
  pin(bronze,x,Y,Z+.12,.021,.018);
  // A brass-bound valise on the scale, with a looped claim check.
  const cx=-.191,cz=.11;
  box(hide,cx,1.208,cz,.768,.393,.405,.035);
  box(strap,cx,1.35,cz,.772,.024,.416,.009);
  box(lid,cx,1.397,cz,.778,.084,.417,.024);
  for(const s of [-1,1]){
    const u=cx+s*.245;
    box(strap,u,1.227,cz,.05,.438,.426,.015);
    for(const t of [-1,1]){
      box(bronze,u,1.313,cz+t*.218,.065,.083,.014,.006);
      box(strap,u,1.312,cz+t*.225,.043,.052,.007);
      box(gold,u,1.317,cz+t*.229,.05,.01,.007);
      box(gold,cx+s*.341,1.059,cz+t*.17,.094,.083,.083,.018);
      box(bronze,cx+s*.341,1.396,cz+t*.169,.099,.082,.087,.014);
    }
    pin(bronze,cx+.105*s,1.443,cz,.033,.027,'y',12);
    pin(gold,cx+.105*s,1.469,cz,.014,.055,'y',10);
  }
  box(strap,cx,1.501,cz,.248,.042,.056,.018);
  box(bronze,cx,1.341,cz+.214,.101,.079,.025,.008);
  pin(gold,cx,1.339,cz+.23,.024,.012);
  bar(strap,[cx+.237,1.435,cz+.213],[cx+.164,1.358,cz+.242],.005);
  box(paper,cx+.127,1.297,cz+.244,.091,.151,.008,.003,-.51);
  pin(bronze,cx+.154,1.345,cz+.25,.009,.007);
  for(const [m,geos] of sets){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
