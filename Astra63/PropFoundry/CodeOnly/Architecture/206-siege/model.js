import * as THREE from 'three';

// Castle gate sentry shelter. Place the back eave 1.3 m out from the gate wall.
// Clear front entry 1.06 m wide, floor +0.105 m. +Z faces approaching traffic.
export const view=[.53,.29,1];

export function createProp(){
  const scene=new THREE.Group();
  scene.name='성문 경비 초소';
  const V=THREE.Vector3,C=THREE.Color;
  const {PI,sin,cos}=Math;
  let seed=206012;
  const rand=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const variation=(key,n=.13)=>new C(key).multiplyScalar(1-n+2*n*rand());
  const list=[];
  function finish(name,roughness,metalness=0,extra={}){
    const bucket={xyz:[],rgb:[],n:[],uv:[],name,roughness,metalness,extra};
    list.push(bucket);return bucket;
  }
  const oak=finish('Aged gatehouse oak',.78),iron=finish('Hammered iron and blackened straps',.49,.63),
    clay=finish('Oxide red pantiles',.83), lime=finish('Warm limestone masonry and lime render',.96),
    brass=finish('Rubbed brass shield edging and pins',.44,.65), livery=finish('Mineral blue shield and linen stripe',.6),
    light=finish('Oil lamp amber glass',.35,.1,{emissive:0xff7820,emissiveIntensity:1.1});
  const brick=[0x928e82,0xaaa594,0x9c9588,0xb2ac9e,0xa29f92];
  const beamColor=0x734328, beamLight=0xae7040, dark=0x452c23,steel=0x373639,gold=0xe5ae55;
  const xyz=new V(),norm=new V();
  function emit(bucket,g,p,c,r){
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...r));
    const position=g.getAttribute('position'),normal=g.getAttribute('normal'),uv=g.getAttribute('uv');
    const color=new C(c),index=g.index;
    for(let j=0;j<(index?index.count:position.count);j++){
      const k=index?index.getX(j):j;
      xyz.fromBufferAttribute(position,k).applyQuaternion(q).add(p);
      norm.fromBufferAttribute(normal,k).applyQuaternion(q);
      const tone=.961+Math.min(1,xyz.y/3.4)*.08;
      bucket.xyz.push(xyz.x,xyz.y,xyz.z);bucket.n.push(norm.x,norm.y,norm.z);
      bucket.uv.push(uv.getX(k),uv.getY(k));
      bucket.rgb.push(color.r*tone,color.g*tone,color.b*tone);
    }
    g.dispose();
  }
  const none=[0,0,0];
  // Three planes meet at each hewn corner. The edge faces share gently
  // biased normals with the broad sides, 44 triangles per beveled block.
  function box(bucket,c,x,y,z,w,h,d,b=.012,r=none,grain=false){
    if(b===0){emit(bucket,new THREE.BoxGeometry(w,h,d),new V(x,y,z),c,r);return}
    const dims=[w/2,h/2,d/2],center=new V(x,y,z),color=new C(c);
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...r));
    b=Math.min(b,...dims.map(n=>.9*n));
    const verts=[];
    for(let j=0;j<8;j++){
      const s=[j&1?1:-1,j&2?1:-1,j&4?1:-1];
      for(let a=0;a<3;a++){
        const v=dims.map((n,i)=>(n-(i===a?0:b))*s[i]);
        const n=s.map((m,i)=>m*(i===a?1:.115));
        const uv=[v[(a+1)%3],v[(a+2)%3]];
        const tint=.99+.042*s[1]+.022*s[0];
        verts.push({p:new V(...v).applyQuaternion(q).add(center),n:new V(...n).normalize().applyQuaternion(q),
          uv,tint});
      }
    }
    function face(...ids){
      const vs=ids.map(i=>verts[i]);
      const dir=vs[1].p.clone().sub(vs[0].p).cross(vs[2].p.clone().sub(vs[0].p));
      if(dir.dot(vs[0].p.clone().sub(center))<0)vs.reverse();
      for(let i=2;i<vs.length;i++)for(const item of [vs[0],vs[i-1],vs[i]]){
        const {p,n,uv,tint}=item;
        bucket.xyz.push(p.x,p.y,p.z);bucket.n.push(n.x,n.y,n.z);
        bucket.rgb.push(color.r*tint,color.g*tint,color.b*tint);bucket.uv.push(...uv);
      }
    }
    for(let j=0;j<8;j++)face(j*3,j*3+1,j*3+2);
    for(let a=0;a<3;a++){
      const f=(a+1)%3,g=(a+2)%3,A=1<<a,F=1<<f,G=1<<g;
      for(const j of [0,A])face(3*j+a,3*(j+F)+a,3*(j+F+G)+a,3*(j+G)+a);
      for(const j of [0,F,G,F+G])face(3*j+f,3*j+g,3*(j+A)+g,3*(j+A)+f);
    }
    if(!grain)return;
    // A few directional dry-brush marks are inset from every outer bevel.
    const long=dims.indexOf(Math.max(...dims));
    for(const a of [0,1,2])if(a!==long){
      const u=3-a-long;
      for(const side of [-1,1])for(let j=0;j<3;j++){
        const at=(rand()-.5)*dims[long],length=(.13+.31*rand())*dims[long];
        const width=dims[u]*(rand()*.069+.065),offset=(2*rand()-1)*.64*dims[u];
        const coords=[[-1,0],[-.24,.75],[.45,.44],[1,-.22],[.11,-.5]];
        const material=color.clone().multiplyScalar(j===0?1.34:.61);
        const positions=coords.map(([s,t])=>{
          const v=[0,0,0];v[long]=at+length*s;v[u]=offset+t*width;v[a]=side*(dims[a]+.0006);
          return new V(...v).applyQuaternion(q).add(center);
        });
        const n=new V().setComponent(a,side).applyQuaternion(q);
        if(positions[1].clone().sub(positions[0]).cross(positions[2].clone().sub(positions[0])).dot(n)<0)positions.reverse();
        for(let l=2;l<5;l++)for(const k of [0,l-1,l]){
          const p=positions[k];
          bucket.xyz.push(p.x,p.y,p.z);bucket.n.push(n.x,n.y,n.z);
          bucket.rgb.push(material.r,material.g,material.b);bucket.uv.push(...coords[k]);
        }
      }
    }
  }
  const timber=(c,x,y,z,w,h,d,b=.014,r=none)=>box(oak,c,x,y,z,w,h,d,b,r,true);
  function slab(material,color,points,depth,x,y,z,bevel=.008,angle=0){
    const s=new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(s,{depth:depth-2*bevel,bevelEnabled:bevel>0,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,steps:1});
    g.translate(0,0,-.5*(depth-2*bevel));
    emit(material,g,new V(x,y,z),color,[0,angle,0]);
  }
  function cyl(material,c,x,y,z,top,base,h,axis=none,n=10){
    emit(material,new THREE.CylinderGeometry(top,base,h,n),new V(x,y,z),c,axis);
  }
  const front=[PI/2,0,0],right=[0,0,-PI/2];
  function bolt(x,y,z,r=.023,ax=front,mat=iron,c=0x746556){
    cyl(mat,c,x,y,z,r*.74,r,r*.72,ax,8);
  }
  // The little stone threshold continues as a flagged interior.
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    box(lime,variation(brick[(2*i+j)%5]),(i-1.5)*.535,.0525,(j-1)*.625+.025,.532,.105,.618,.013);
  }
  box(lime,0xaca898,0,.057,.984,1.18,.114,.22,.018);
  for(const side of [-1,1]){
    for(const rear of [-1,1]){
      const x=.933*side,z=.779*rear;
      box(lime,0x867f73,x,.164,z,.388,.322,.374,.022);
      box(lime,0xa7a08e,x,.371,z,.413,.101,.397,.017);
      timber(variation(beamColor),x,1.342,z,.218,1.88,.218,.018);
      box(iron,steel,x,.49,z,.246,.15,.245,.009);
      box(iron,0x58504a,x,.566,z,.252,.028,.254,.005);
      box(iron,steel,x,2.114,z,.239,.102,.239,.009);
      for(const y of [.492,2.114]){
        bolt(x,y,z+.126*rear,.025,[rear*PI/2,0,0]);
        bolt(x+.126*side,y,z,.025,[0,0,-side*PI/2]);
      }
    }
    // Short returns protect the sentry, with an open approach on +Z.
    box(lime,0x655e53,.933*side,.503,0,.19,.787,1.487,0);
    box(lime,0x655e53,.702*side,.503,.77,.26,.787,.18,0);
    for(let row=0;row<3;row++){
      const y=.242+row*.271;
      const spans=row===1?[.357,.611,.39]:[.656,.702];
      let z=-.679;
      for(const length of spans){
        box(lime,variation(brick[Math.floor(5*rand())],.08),.933*side,y,z+.5*length,
          .228,.266,length-.007,.017);z+=length;
      }
      box(lime,variation(brick[(row+2)%5]),.69*side,y,.779,.31,.266,.234,.016);
    }
    timber(beamLight,.933*side,.968,0,.302,.121,1.395);
    timber(0x905633,.732*side,.968,.779,.45,.117,.31);
    timber(beamColor,.933*side,2.307,0,.208,.177,2.16);
    for(const direction of [-1,1]){
      const points=[[0,0],[0,-.538],[.084,-.531],[.113,-.409],[.177,-.293],
        [.26,-.203],[.355,-.143],[.47,-.106],[.55,-.1],[.565,0]];
      slab(oak,0x864e29,points.map(([a,b])=>[a*(-side),b]),.14,.833*side,2.232,.779*direction);
      slab(oak,0x864e29,points.map(([a,b])=>[a*direction,b]),.152,.933*side,2.229,.677*direction,.01,PI/2);
    }
    timber(0x8d552e,.933*side,1.153,0,.114,.071,1.36,.009);
    for(const z of [-.43,.43])box(oak,beamColor,.933*side,1.078,z,.088,.145,.08,.008);
  }
  box(lime,0x5b5147,0,.52,-.779,1.761,.8,.199,0);
  for(let i=0;i<3;i++){
    const n=i===1?2:3;
    for(let j=0;j<n;j++)box(lime,variation(brick[(i+2*j)%5]),((j+.5)/n-.5)*1.674,
      .242+i*.271,-.779,1.674/n-.005,.266,.226,.017);
  }
  timber(beamLight,0,.969,-.779,1.695,.124,.289);
  for(let j=-4;j<=4;j++){
    const h=(Math.abs(j)===2?.481:1.198);
    box(oak,variation(0x956339,.22),j*.182,1.024+h/2,-.799,.179,h,.086,.008,none,true);
    if(h<1)box(oak,variation(0x93623e),j*.182,2.096,-.799,.179,.251,.086,.007);
  }
  for(const y of [1.5,1.977])timber(beamColor,0,y,-.865,1.68,.083,.064,.007);
  timber(0x65412b,0,1.625,-.861,.108,1.214,.107);
  const pitch=Math.atan2(.889,1.36),cs=cos(pitch),sn=sin(pitch),peak=3.29;
  for(const side of [-1,1]){
    timber(0x764629,0,2.319,.779*side,2.424,.211,.242,.019);
    slab(lime,0xdbc592,[[-1.124,0],[1.124,0],[0,.739]],.125,0,2.414,.779*side);
    timber(0x714327,0,2.746,.779*side,.14,.705,.193);
    for(const dir of [-1,1]){
      timber(0x8d562d,dir*.61,2.833,.779*side,1.567,.14,.186,.011,[0,0,-dir*pitch]);
      box(iron,steel,dir*.933,2.319,.779*side,.147,.227,.261,.007);
      for(const dy of [-.058,.058])bolt(dir*.933,2.319+dy,.918*side,.021,[side*PI/2,0,0]);
    }
  }
  // Interlocking clay channels follow the slope. The courses overlap by 52 mm.
  const tileColors=[0xa6462b,0xb75734,0xc7663d,0x96412c,0xb74c2e,0xb35839];
  const tileW=.256;
  for(const dir of [-1,1]){
    const roof=[0,0,-dir*pitch];
    box(oak,dark,.675*dir,peak-.526,0,1.655,.104,2.32,.014,roof);
    timber(0x623423,1.275*dir,2.355,0,.14,.151,2.409);
    for(let j=0;j<6;j++){
      for(let i=0;i<9;i++){
        const v=j*.263+.138,alt=.018+.016*rand();
        const off=(i-4)*tileW;
        const poly=[[-.125,.003],[-.092,.014],[-.077,.039],[-.063,.061],
          [-.031,.063],[-.016,.027],[.013,.014],[.073,.009],[.127,.014],
          [.127,-.02],[.036,-.03],[-.125,-.022]];
        const shape=new THREE.Shape(poly.map(([u,h])=>new THREE.Vector2(u,h)));
        const geom=new THREE.ExtrudeGeometry(shape,{depth:.303,bevelSegments:1,bevelThickness:.006,bevelSize:.004,steps:1});
        // Transform the extrusion's +Z downslope, its +Y away from the roof.
        geom.translate(0,0,-.1515);
        geom.rotateY(dir*PI/2);geom.rotateZ(-dir*pitch+.106*dir);
        emit(clay,geom,new V(dir*(cs*v+sn*alt),peak-sn*v+cs*alt,off),
          variation(tileColors[Math.floor(rand()*6)],.055),none);
      }
    }
    for(const face of [-1,1]){
      timber(0x723d26,.672*dir,peak-.442,1.199*face,1.754,.167,.122,.016,roof);
      box(oak,0xb77841,.676*dir,peak-.48,1.262*face,1.698,.04,.019,.005,roof);
      for(const u of [.24,1.34])bolt(dir*(cs*u+.012),peak-sn*u+.013,face*1.271,.023,[face*PI/2,0,0]);
    }
  }
  for(let k=-4;k<=4;k++){
    cyl(clay,variation(0xa94127),0,peak+.04,k*.286,.115,.126,.293,front,10);
    cyl(clay,0xbd5d33,0,peak+.04,k*.286-.124,.134,.134,.032,front,10);
  }
  for(const side of [-1,1]){
    cyl(clay,0xc05b32,0,peak+.04,side*1.295,.129,.129,.032,front,10);
    cyl(clay,0x89321f,0,peak+.04,side*1.312,.09,.09,.007,front,10);
    bolt(0,peak+.04,side*1.315,.042,[side*PI/2,0,0],iron,0x625048);
    for(const dir of [-1,1]){
      box(iron,steel,dir*.933,2.307,1.075*side,.222,.192,.047,.007);
      bolt(dir*.933,2.307,1.104*side,.029,[side*PI/2,0,0]);
    }
  }
  // Modest two-colour guard livery above the entrance.
  box(oak,dark,0,2.601,.89,.119,.544,.111);
  const shield=[[-.253,.213],[0,.268],[.253,.213],[.234,-.044],[.202,-.14],[.129,-.22],[0,-.313],[-.129,-.22],[-.202,-.14],[-.234,-.044]];
  slab(oak,dark,shield,.083,0,2.619,.969,.013);
  slab(brass,gold,shield,.043,0,2.619,1.014,.009);
  slab(livery,0x245263,shield.map(([x,y])=>[x*.869,y*.872]),.02,0,2.619,1.038,.004);
  slab(livery,0xedcf80,[[-.123,.202],[-.05,.218],[-.05,-.229],[-.123,-.165]],.007,0,2.619,1.051,.001);
  for(const [x,y] of [[-.225,.187],[.225,.187],[.196,-.064],[-.196,-.064],[0,-.274]])bolt(x,2.619+y,1.041,.014,front,brass,0xe1bb77);
  // Working lantern hung below the lintel, with flared soot cap and four stays.
  const lx=-.728,lz=1.041;
  box(iron,steel,lx,2.243,.95,.046,.042,.31,.008);
  cyl(iron,steel,lx,2.158,lz,.014,.014,.167);
  emit(iron,new THREE.TorusGeometry(.046,.01,6,12),new V(lx,2.066,lz),steel,none);
  cyl(iron,steel,lx,1.968,lz,.041,.154,.121,[0,PI/4,0],4);
  cyl(brass,gold,lx,1.91,lz,.159,.157,.026,[0,PI/4,0],4);
  cyl(light,0xffc765,lx,1.787,lz,.124,.093,.225,[0,PI/4,0],4);
  cyl(iron,steel,lx,1.657,lz,.115,.103,.048,[0,PI/4,0],4);
  for(const i of [-1,1])for(const j of [-1,1]){
    box(iron,steel,lx+i*.079,1.788,lz+j*.079,.015,.24,.015,.003,[j*.093,0,-i*.093]);
  }
  for(const {xyz,n,rgb,uv,name,roughness,metalness,extra} of list){
    const g=new THREE.BufferGeometry();
    for(const [key,data,size] of [['position',xyz,3],['normal',n,3],['color',rgb,3],['uv',uv,2]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    }
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,...extra});
    const mesh=new THREE.Mesh(g,mat);mesh.name=name;scene.add(mesh);
  }
  return scene;
}
