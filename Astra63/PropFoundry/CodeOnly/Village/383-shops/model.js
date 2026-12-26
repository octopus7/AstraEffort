import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// 목공소 간판. Double sided hanging sign, with the fixing plate on the
// negative X end of the projecting oak beam. y=0 at the lower shield point.
export const view=[.30,.22,1.18];

export function createProp(){
  const group=new THREE.Group();
  group.name='목공소 간판';
  const PI=Math.PI;
  let seed=3723785;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const V=(...p)=>new THREE.Vector3(...p);
  // Long broken brush marks bend around three knots in each length of oak.
  function grain(){
    const canvas=document.createElement('canvas');
    canvas.width=768; canvas.height=384;
    const c=canvas.getContext('2d');
    c.fillStyle='#faf1dc';c.fillRect(0,0,768,384);
    const knots=[[112,237],[512,70],[645,310],[342,160]];
    function contour(x,y){
      let t=y+3.7*Math.sin(x*.019+y*.03)+Math.sin(x*.035-y*.042);
      for(const [kx,ky] of knots){
        const v=y-ky,u=x-kx;
        t+=32*v/Math.max(7,Math.abs(v))*Math.exp(-u*u/4600-v*v/550);
      }
      return t;
    }
    for(let i=0;i<620;i++){
      const u=rand()*906-140,y=rand()*400-8,r=38+rand()*268;
      const w=rand()**2*3.5+.5;
      c.fillStyle=rand()<.47?'#fffef791':rand()<.5?'#5d321823':'#54270d12';
      c.beginPath();
      for(let j=0;j<=32;j++){
        const x=u+r*j/32;
        c.lineTo(x,contour(x,y));
      }
      for(let j=32;j>=0;j--){
        const x=u+r*j/32;
        c.lineTo(x,contour(x,y)+w*Math.sin(j*PI/32));
      }
      c.fill();
    }
    for(const [x,y] of knots)for(let i=4;i>0;i--){
      c.beginPath();c.ellipse(x,y,i*6,i*2.8,.06,0,PI*2);
      c.lineWidth=1.7;c.strokeStyle='#4c260e37';c.stroke();
      if(i===1){c.fillStyle='#501f1054';c.fill();}
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.name='Brush painted oak fibres';
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    return tex;
  }
  const paint=new THREE.MeshStandardMaterial({name:'Scumbled oak and worn sea green paint',map:grain(),vertexColors:true,roughness:.76});
  const steel=new THREE.MeshStandardMaterial({name:'Raised steel tools and wrought suspension',vertexColors:true,metalness:.64,roughness:.39});
  const brass=new THREE.MeshStandardMaterial({name:'Brushed brass hardware',vertexColors:true,metalness:.58,roughness:.37});
  const batches=new Map(), M=new THREE.Matrix4();
  const dk='#63341f', oak='#b36331', gold='#efa751', bronze='#b36b28', iron='#394454', slate='#607288', silver='#c1d4d9';
  function put(geo,material,tint,x=0,y=0,z=0,rot=[0,0,0],wear=.12){
    if(geo.index)geo=geo.toNonIndexed();
    geo.clearGroups();
    const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
    const tint0=new THREE.Color(tint),light=new THREE.Color(material===paint?'#ffce83':'#e8effc'),col=tint0.clone();
    const ca=[],u=rand(),v=rand();
    for(let i=0;i<p.count;i++){
      const a=p.getX(i), b=p.getY(i), d=p.getZ(i);
      const nz=Math.abs(n.getZ(i));
      uv.setXY(i,u+1.06*(Math.abs(n.getX(i))>.85?d:a),v+2.15*(Math.abs(n.getY(i))>.85?d:b));
      const edge=Math.min(nz*1.6,(1-nz)*3.2,1);
      const wave=Math.sin(a*18+Math.sin(b*16)+d*5);
      col.copy(tint0).lerp(light,wear*edge).multiplyScalar(1+.047*wave+Math.min(.13,b*.29));
      ca.push(col.r,col.g,col.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(ca,3));
    geo.rotateX(rot[0]);geo.rotateY(rot[1]);geo.rotateZ(rot[2]);
    geo.translate(x,y,z);
    geo.applyMatrix4(M);
    if(!batches.has(material))batches.set(material,[]);
    batches.get(material).push(geo);
  }
  function box(x,y,z,w,h,d,r,t,mat=paint,angle=0){
    put(new RoundedBoxGeometry(w,h,d,1,r),mat,t,x,y,z,[0,0,angle]);
  }
  function poly(path,depth,z,bevel,t,mat=paint,hole=null,wear=.16){
    const pts=a=>a.map(p=>new THREE.Vector2(...p));
    const shape=new THREE.Shape(pts(path));
    if(hole)shape.holes.push(new THREE.Path(pts(hole)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelThickness:bevel,
      bevelSize:bevel,bevelSegments:1,curveSegments:4});
    put(geo,mat,t,0,0,z+bevel,undefined,wear);
  }
  function pin(x,y,z,r,h,t,mat=brass,sides=10){
    put(new THREE.CylinderGeometry(r*.82,r,h,sides),mat,t,x,y,z,[PI/2,0,0]);
  }
  function eye(x,y,z,r,w,a){
    put(new THREE.TorusGeometry(r,w,8,20),steel,'#56677b',x,y,z,[0,a,0]);
  }
  const board=.329;
  M.makeTranslation(0,board,0);
  const right=[[0,.286],[.287,.286],[.339,.27],[.35,.23],[.411,.201],[.465,.198],[.495,.145],
    [.495,-.12],[.461,-.169],[.417,-.169],[.371,-.201],[.351,-.237],[.18,-.272],[0,-.319]];
  const outline=right.concat(right.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  const scale=(sx,sy=sx)=>outline.map(([x,y])=>[x*sx,y*sy]);
  poly(outline,.073,-.0365,.010,dk);
  // Clip the inset to four separate planks, leaving the joints deep green.
  function clip(path,h,s){
    const a=[];
    for(let i=0;i<path.length;i++){
      const p=path[i],q=path[(i+1)%path.length];
      if((p[1]-h)*s>=0)a.push(p);
      if((q[1]-h)*(p[1]-h)<0)a.push([p[0]+(q[0]-p[0])*(h-p[1])/(q[1]-p[1]),h]);
    }
    return a;
  }
  for(const side of [0,PI]){
    M.makeTranslation(0,board,0).multiply(new THREE.Matrix4().makeRotationY(side));
    const base=M.clone();
    poly(scale(.988,.979),.027,.029,.006,oak);
    poly(scale(.951,.904),.012,.052,.003,'#eda744');
    poly(scale(.923,.864),.012,.06,.003,'#11383c',paint,null,.02);
    for(let i=0;i<4;i++){
      const path=clip(clip(scale(.902,.823),-.281+i*.139,1),-.281+(i+1)*.139-.007,-1);
      poly(path,.008,.071,.0016,['#16656a','#1a7978','#1c7678','#208684'][i],paint,null,.025);
    }
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        pin(.402*s,.096*t,.082,.019,.009,iron,steel,8);
        pin(.402*s,.096*t,.089,.013,.011,gold,brass,6);
      }
    }
    // Low-relief claw hammer, set behind the saw.
    M.multiply(new THREE.Matrix4().makeTranslation(.006,-.012,0)).multiply(new THREE.Matrix4().makeRotationZ(-.601));
    poly([[-.234,.034],[-.063,.024],[.154,.026],[.276,.038],[.299,.024],
          [.294,-.031],[.268,-.039],[.14,-.03],[-.066,-.024],[-.236,-.032]],
      .026,.078,.004,'#f3bd66');
    poly([[.117,.025],[.275,.035],[.298,.024],[.293,-.029],[.265,-.038],[.119,-.027]],
      .015,.10,.003,'#9d4523');
    for(const x of [.121,.242,.267])box(x,0,.117,.011,.067,.009,.002,gold,brass);
    const head=[[-.284,.123],[-.194,.123],[-.194,.087],[-.209,.077],[-.207,.05],[-.187,.039],
      [-.188,-.018],[-.199,-.055],[-.225,-.089],[-.268,-.121],[-.282,-.122],
      [-.254,-.074],[-.252,-.045],[-.26,-.025],[-.282,.002],[-.283,.041],
      [-.27,.052],[-.269,.078],[-.284,.086]];
    poly(head,.036,.079,.005,'#849bac',steel);
    box(-.239,.103,.116,.102,.039,.013,.004,silver,steel);
    pin(-.235,.018,.117,.022,.01,iron,steel,10);
    pin(-.235,.018,.124,.013,.01,gold,brass);
    // Tapered saw blade with individually cut teeth and a raised back.
    M.copy(base).multiply(new THREE.Matrix4().makeTranslation(.013,.013,0)).multiply(new THREE.Matrix4().makeRotationZ(.443));
    const blade=[[-.215,.071],[.345,.045],[.353,.034],[.353,-.016]];
    for(let i=0;i<=16;i++){
      const x=.339-.032*i,y=-.016-i*.003;
      blade.push([x,y-.017],[x-.013,y-.001]);
    }
    blade.push([-.216,-.063]);
    poly(blade,.023,.118,.0023,silver,steel);
    poly([[-.19,.071],[.344,.045],[.344,.03],[-.189,.053]],.011,.137,.002,'#6d869d',steel);
    const handle=[[-.146,.087],[-.215,.105],[-.287,.095],[-.327,.071],[-.361,.015],
      [-.375,-.062],[-.359,-.082],[-.285,-.076],[-.265,-.089],[-.207,-.093],[-.18,-.061],[-.195,-.022]];
    const hole=[[-.237,.047],[-.262,.061],[-.29,.048],[-.309,.017],[-.323,-.027],
      [-.304,-.037],[-.276,-.034],[-.251,.002]];
    poly(handle,.042,.118,.006,'#a9491f',paint,hole);
    for(const [x,y] of [[-.19,.062],[-.223,.019],[-.225,-.054]]){
      pin(x,y,.16,.014,.006,dk,steel);
      pin(x,y,.165,.01,.006,gold);
    }
  }
  M.identity();
  // A through-bolted projecting oak arm, cleats, wall shoe and hanging eyes.
  box(-.588,.787,0,.046,.279,.178,.013,iron,steel);
  box(-.544,.817,0,.062,.169,.153,.009,slate,steel);
  box(-.004,.829,0,1.14,.095,.108,.013,'#9e4e24');
  box(-.442,.746,0,.307,.046,.074,.007,oak,paint,.473);
  for(const x of [-.509,-.292,.292,.531]){
    const hanger=Math.abs(x)<.4;
    box(x,.829,0,hanger?.055:.063,.111,.123,.007,iron,steel);
    for (const s of [-1,1]){
      pin(x,.829,s*.064,.018,.01,bronze);
      pin(x,.829,s*.071,.011,.011,gold,brass,6);
    }
    if(hanger){
      eye(x,.76,0,.032,.009,PI/2);
      eye(x,.708,0,.039,.009,.09);
      eye(x,.652,0,.034,.009,PI/2);
      box(x,.609,0,.044,.077,.084,.006,iron,steel);
      for(const s of [-1,1])pin(x,.594,s*.051,.013,.025,gold);
    }
  }
  for(const y of [.688,.898])for(const z of [-.052,.052]){
    put(new THREE.CylinderGeometry(.012,.016,.012,6),steel,'#98a0a9',-.561,y,z,[0,0,-PI/2]);
  }
  for(const [mat,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  const low=new THREE.Box3().setFromObject(group).min.y;
  for(const o of group.children)o.geometry.translate(0,-low,0);
  return group;
}
