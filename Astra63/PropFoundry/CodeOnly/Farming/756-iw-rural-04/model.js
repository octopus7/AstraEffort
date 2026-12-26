import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Single-bottom horse plough. The clevis points down the furrow (-X).
// Shop dimensions are in millimetres. Share, landside and gauge wheel touch y=0.
export const view=[-.78,.47,1];

export function createProp(){
  const root=new THREE.Group(),fixed=new THREE.Group(),wheel=new THREE.Group(),clevis=new THREE.Group();
  root.name='Horse drawn walking plough';
  fixed.name='Beam, braces and mouldboard';
  wheel.name='Gauge wheel on fixed spindle';
  clevis.name='Pivoting horse hitch bow';
  root.add(fixed,wheel,clevis);
  wheel.position.set(-751,194,-12);clevis.position.set(-1094,470,-203);
  const V=THREE.Vector3,pi=Math.PI,tau=pi*2,batches=new Map();
  const vec=p=>new V(...p);
  function finish(name,color,roughness=.45,metalness=.46){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const red=finish('Oxide red machinery enamel',0xab4028,.38,.34),
    vermilion=finish('Worn raised enamel edges',0xd76836,.43,.3),
    claret=finish('Old red lead primer',0x72332b,.55,.29),
    slate=finish('Blued forged iron',0x3a4c54,.42,.7),
    oil=finish('Oiled steel pins',0x1f2b30,.37,.54),
    forged=finish('Graphite castings',0x26373b,.5,.51),
    gun=finish('Iron rubbed smooth',0x78868a,.36,.72),
    pearl=finish('Scoured cutting edges',0xc9d2ce,.27,.75),
    plate=finish('Rolled mouldboard steel',0x869da7,.39,.72),
    share=finish('Worn carbon steel share',0x596d74,.4,.68),
    yellow=finish('Old brass hardware',0xc89242,.38,.71),
    gold=finish('Ochre coach line',0xf3b64f,.4,.37),
    wood=finish('Steam bent ash',0xe49b4e,.45,0),
    grip=finish('Hand polished hickory',0xb46a32,.36,0);
  let seed=756;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function texture(isWood){
    const c=document.createElement('canvas');c.width=512;c.height=192;
    const ctx=c.getContext('2d'),data=ctx.createImageData(512,192);
    for(let y=0;y<192;y++)for(let x=0;x<512;x++){
      const t=x*tau/512, u=y+3*Math.sin(t+y*.065)+1.8*Math.cos(2*t-y*.033)+.41*Math.sin(7*t+y*.27);
      const v=isWood?225+10*Math.sin(u*.42)+6*Math.sin(u*1.96)-33*Math.pow(.5+.5*Math.cos(u*.96),7)+13*rnd():
        236+7*Math.sin(.45*y+Math.cos(t)*2)+6*Math.sin(3.9*y+.6*Math.sin(t))+8*rnd();
      data.data.set([v+3,v,v-(isWood?7:0),255],(y*512+x)*4);
    }
    ctx.putImageData(data,0,0);
    const map=new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  wood.map=grip.map=texture(true);plate.map=share.map=texture(false);
  function add(group,m,g,x=0,y=0,z=0){
    if(!batches.has(group))batches.set(group,new Map());
    const byMat=batches.get(group);
    if(!byMat.has(m))byMat.set(m,[]);
    g.translate(x,y,z);byMat.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=3,a=0,group=fixed){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    g.rotateZ(a);add(group,m,g,x,y,z);
  }
  function pin(m,x,y,z,r,l,n=16,group=fixed){
    const g=new THREE.CylinderGeometry(r,r,l,n);
    g.rotateX(pi/2);add(group,m,g,x,y,z);
  }
  function bolt(x,y,z,s=1,r=10,group=fixed){
    pin(oil,x,y,z,r*1.51,5,16,group);
    pin(yellow,x,y,z+s*3,r*1.26,5,16,group);
    pin(gun,x,y,z+s*9,r,10,6,group);
  }
  function rod(m,p,q,r,R=r,n=14){
    const a=vec(p),b=vec(q),dir=b.clone().sub(a),mid=a.clone().lerp(b,.5);
    const g=new THREE.CylinderGeometry(R,r,dir.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
    add(fixed,m,g,...mid.toArray());
  }
  function plateShape(m,poly,z,thickness,bev=2,holes=[]){
    const p=new THREE.Shape(poly.map(([x,y])=>new THREE.Vector2(x,y)));
    for(const [x,y,r] of holes){
      const h=new THREE.Path();
      h.absarc(x,y,r,0,tau,true);p.holes.push(h);
    }
    const g=new THREE.ExtrudeGeometry(p,{depth:thickness-2*bev,bevelEnabled:bev>0,
      bevelThickness:bev,bevelSize:bev,bevelSegments:1,curveSegments:9});
    g.translate(0,0,z-thickness/2+bev);
    const uv=g.getAttribute('uv');
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/300,uv.getY(i)/300);
    add(fixed,m,g);
  }
  function skin(coords,uv,index){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();return g;
  }
  // Sweep a chamfered section along the neutral axis of each bent part.
  const path=coords=>new THREE.CatmullRomCurve3(coords.map(vec));
  function section(h,w,r,u=0,v=0){
    const a=h/2,b=w/2;
    return [[a,b-r],[a-r,b],[r-a,b],[-a,b-r],[-a,r-b],[r-a,-b],[a-r,-b],[a,r-b]].map(([x,y])=>[x+u,y+v]);
  }
  function sweep(m,curve,poly,steps=20,t0=0,t1=1){
    const rows=[],length=curve.getLength(),n=poly.length;
    for(let i=0;i<=steps;i++){
      const t=t0+(t1-t0)*i/steps,p=curve.getPointAt(t);
      const dir=curve.getTangentAt(t),up=new V(-dir.y,dir.x,0).normalize();
      const side=dir.clone().cross(up);
      rows.push(poly.map(([u,v])=>p.clone().addScaledVector(up,u).addScaledVector(side,v)));
    }
    const coords=[],uv=[],idx=[];
    let l=0;
    for(let j=0;j<n;j++){
      const k=(j+1)%n,dl=rows[0][j].distanceTo(rows[0][k]);
      for(let i=0;i<=steps;i++){
        const b=coords.length/3,u=length*(t0+(t1-t0)*i/steps)/580;
        coords.push(...rows[i][j].toArray(),...rows[i][k].toArray());
        uv.push(u,l/180,u,(l+dl)/180);
        if(i<steps)idx.push(b,b+1,b+3,b,b+3,b+2);
      }
      l+=dl;
    }
    for(const k of [0,steps]){
      const base=coords.length/3;
      rows[k].forEach((v,j)=>{coords.push(...v.toArray());uv.push(poly[j][0]/180,poly[j][1]/180);});
      for(let j=1;j<n-1;j++){
        if(k)idx.push(base,base+j,base+j+1);
        else idx.push(base,base+j+1,base+j);
      }
    }
    add(fixed,m,skin(coords,uv,idx));
  }
  // One curved I-beam, deepening into the standard behind the frog.
  const beam=path([[-1055,470,-203],[-712,490,-203],[-320,516,-203],[-66,528,-203],
    [91,509,-203],[172,448,-203],[186,350,-203],[143,226,-203],[62,81,-203]]);
  sweep(red,beam,section(82,53,7),36);
  for(const k of [-1,1]){
    sweep(k>0?vermilion:claret,beam,section(15,76,4,k*38),36);
    sweep(gold,beam,section(4,2,.6,13,k*27),33,.035,.86);
  }
  // The perforated vertical hitch rack carries a loose forged bow, not a horse.
  const holes=[396,433,470,507,544].map(y=>[-1094,y,12]);
  plateShape(slate,[[-1127,380],[-1114,367],[-1073,367],[-1051,425],[-990,441],[-990,500],
    [-1051,516],[-1073,574],[-1114,574],[-1127,561]],-203,42,2,holes);
  for(const s of [-1,1]){
    block(forged,-1015,471,-203+s*35,97,78,18,5,.046);
    for(const x of [-1041,-989])bolt(x,471,-203+s*45,s,10);
  }
  pin(gun,-1094,470,-203,10,104);
  for(const s of [-1,1]){
    pin(yellow,-1094,470,-203+53*s,16,9,8);
    pin(slate,0,0,s*36,23,21,20,clevis);
  }
  const bow=path([[0,0,-36],[-61,-9,-36],[-99,-17,-28],[-113,-19,0],
    [-99,-17,28],[-61,-9,36],[0,0,36]]);
  add(clevis,gun,new THREE.TubeGeometry(bow,22,11,8,false));
  // Gauge-wheel fork with an adjustable clamp, square stop and locknuts.
  block(forged,-751,488,-152,103,102,160,8,.054);
  block(red,-751,488,-77,97,91,32,5,.054);
  plateShape(slate,[[-779,196],[-772,588],[-766,603],[-737,603],[-731,588],[-724,196]],
    -61,23,2,[[-751,578,8],[-751,550,8],[-751,420,8],[-751,393,8]]);
  pin(forged,-751,194,-61,29,30);
  pin(gun,-751,194,-8,16,143);
  pin(gun,-751,487,-154,12,243);
  bolt(-751,487,-47,1,14);bolt(-751,487,-235,-1,13);
  for(const x of [-785,-716])bolt(x,487,-61,1,8);
  function wheelRim(m,profile){
    const g=new THREE.LatheGeometry(profile.map(([r,z])=>new THREE.Vector2(r,z)),48);
    g.rotateX(pi/2);add(wheel,m,g);
  }
  wheelRim(slate,[[172,-21],[188,-21],[193,-17],[193,17],[188,21],[172,21],[168,19],[168,-19],[172,-21]]);
  wheelRim(gun,[[192,-18],[194,-16],[194,16],[192,18]]);
  wheelRim(claret,[[166,-17],[172,-21.8],[175,-21.8],[175,21.8],[172,21.8],[166,17],[166,-17]]);
  for(let i=0;i<8;i++){
    const t=i*pi/4;
    block(red,Math.cos(t)*101,Math.sin(t)*101,0,147,19,20,4,t,wheel);
    block(vermilion,Math.cos(t)*102,Math.sin(t)*102,9,131,7,4,1.5,t,wheel);
  }
  pin(red,0,0,0,42,57,28,wheel);
  for(const s of [-1,1]){
    pin(vermilion,0,0,s*28,36,10,28,wheel);
    pin(slate,0,0,s*35,29,10,20,wheel);
    pin(yellow,0,0,s*41,24,6,20,wheel);
  }
  pin(oil,-751,194,36,21,9,8);
  pin(gun,-751,194,45,16,14,6);
  // The straight knife coulter is wedged in a split iron socket.
  plateShape(gun,[[-449,557],[-410,561],[-311,140],[-363,13],[-407,251]],-166,21,2);
  plateShape(pearl,[[-399,247],[-363,13],[-349,50],[-383,251]],-166,24,1);
  block(forged,-428,510,-200,113,105,115,7,.066);
  block(slate,-428,510,-134,105,86,22,4,.066);
  for(const s of [-1,1])for(const x of [-457,-398])bolt(x,510,s===1?-121:-261,s,10);
  // Landside, long heel, frog casting and backstay for the wing.
  plateShape(slate,[[-373,2],[402,2],[423,23],[316,59],[156,66],[-106,74]],-186,41,2);
  block(gun,37,6,-186,717,12,46,3);
  plateShape(forged,[[-258,33],[297,34],[291,97],[180,170],[59,186],[-107,122]],-159,92,4);
  for(const x of [-136,16,176,249])bolt(x,49,-210,-1,12);
  rod(gun,[307,30,-188],[257,79,-161],14);
  pin(forged,225,104,-203,21,107);
  for(const s of [-1,1])bolt(225,104,-203+s*53,s,11);
  // Loft the mouldboard between four bent templates. Its double curvature
  // turns the furrow slice; the replaceable share below is a second shell.
  const cubic=points=>new THREE.CubicBezierCurve3(...points.map(vec));
  const templates=[
    cubic([[-290,41,-135],[-85,73,55],[194,55,211],[565,181,239]]),
    cubic([[-281,70,-151],[-80,96,-43],[261,106,24],[607,205,144]]),
    cubic([[-265,113,-161],[-54,272,-219],[315,271,-93],[602,330,112]]),
    cubic([[-225,143,-155],[-124,449,-139],[315,473,-34],[547,403,225]])
  ];
  const face=(u,v)=>new THREE.CubicBezierCurve3(...templates.map(q=>q.getPoint(u))).getPoint(v);
  const stay=face(.84,.36),axis=face(.841,.36).sub(stay).cross(face(.84,.361).sub(stay)).normalize();
  const back=(mm)=>stay.clone().addScaledVector(axis,-mm).toArray();
  rod(slate,[257,74,-157],back(28),15);
  rod(forged,back(6),back(23),34,28,20);
  rod(slate,back(20),back(41),25,16,18);
  const cutting=cubic([[-393,0,-164],[-204,0,4],[-19,0,158],[207,0,273]]);
  const blade=(u,v)=>cutting.getPoint(u).lerp(face(.644*u,0).add(new V(0,2,3)),v);
  function sheet(fn,m,steps,rows,d){
    const grid=[],v=[],uv=[],ix=[];
    for(let j=0;j<=rows;j++){
      grid[j]=[];
      for(let i=0;i<=steps;i++){
        const a=i/steps,b=j/rows,p=fn(a,b);
        grid[j].push(p);v.push(...p.toArray());uv.push(a,b);
        const k=i+j*(steps+1);
        if(i<steps&&j<rows)ix.push(k,k+1,k+steps+2,k,k+steps+2,k+steps+1);
      }
    }
    const g=skin(v,uv,ix),n=g.getAttribute('normal');
    const rear=[];
    for(let i=0;i<n.count;i++){
      const p=grid[Math.floor(i/(steps+1))][i%(steps+1)].clone();
      p.addScaledVector(new V().fromBufferAttribute(n,i),-d);
      p.y=Math.max(0,p.y);
      rear.push(...p.toArray());
    }
    add(fixed,m,g);add(fixed,slate,skin(rear,uv,ix.slice().reverse()));
    const rim=[];
    for(let i=0;i<steps;i++)rim.push(i);
    for(let j=0;j<rows;j++)rim.push(j*(steps+1)+steps);
    for(let i=steps;i>0;i--)rim.push(rows*(steps+1)+i);
    for(let j=rows;j>0;j--)rim.push(j*(steps+1));
    const coords=[],uvs=[],ids=[];
    rim.push(0);
    for(let i=0;i<rim.length;i++){
      const k=3*rim[i],a=2*i;
      coords.push(...v.slice(k,k+3),...rear.slice(k,k+3));
      uvs.push(i*.05,0,i*.05,.05);
      if(i)ids.push(a-2,a-1,a+1,a-2,a+1,a);
    }
    add(fixed,gun,skin(coords,uvs,ids));
  }
  sheet(face,plate,24,14,8);
  sheet(blade,share,20,4,11);
  sheet((u,v)=>blade(u,v*.19).add(new V(0,0,2)),pearl,20,1,2);
  function flushBolt(u,v,fn,r){
    const p=fn(u,v),T=fn(u+.001,v).sub(p),N=fn(u,v+.001).sub(p);
    T.cross(N).normalize();
    for(const [m,w,off,n] of [[slate,r*1.12,1,18],[gun,r*.76,3,8]]){
      const g=new THREE.CylinderGeometry(w,w,3,n);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),T));
      add(fixed,m,g,...p.clone().addScaledVector(T,off).toArray());
    }
  }
  for(const p of [[.11,.34],[.25,.64],[.53,.23],[.84,.36]])flushBolt(...p,face,11.5);
  for(const u of [.24,.53,.81])flushBolt(u,.55,blade,10);
  // Steel straps support two steam-bent ash handles splayed for the ploughman.
  const handles=[];
  for(const s of [-1,1]){
    const curve=path([[59,131,-203+s*64],[183,280,-203+s*93],[421,566,-203+s*175],
      [637,818,-203+s*238],[754,929,-203+s*262],[847,961,-203+s*277],[918,955,-203+s*288]]);
    handles.push(curve);
    sweep(wood,curve,section(64,45,9),25);
    sweep(slate,curve,section(70,51,8),5,0,.155);
    sweep(yellow,curve,section(72,53,7),2,.14,.153);
    for(const t of [.358,.657]){
      sweep(slate,curve,section(69,49,8),3,t-.021,t+.021);
      sweep(yellow,curve,section(71,51,8),1,t+.016,t+.021);
    }
    sweep(slate,curve,section(68,50,9),4,.948,1);
    sweep(yellow,curve,section(70,52,9),2,.948,.96);
    const p=curve.getPointAt(1),dir=new V(1,-.19,s*.095).normalize();
    const gripGeo=new THREE.LatheGeometry([[19,-15],[24,3],[27,14],[25,29],[22,68],[23,144],
      [26,175],[29,186],[28,198],[21,205],[0,205]].map(([h,y])=>new THREE.Vector2(h,y)),14);
    gripGeo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir));
    add(fixed,grip,gripGeo,...p.toArray());
    for(const u of [.038,.119,.358,.657]){
      const q=curve.getPointAt(u);
      bolt(q.x,q.y,q.z+s*24,s,u<.14?11:9);
    }
    const q=curve.getPointAt(.358);
    rod(slate,[-105,505,-203+s*32],q.toArray(),12);
    rod(yellow,[-108,504,-203+s*26],[-104,505,-203+s*47],19);
    rod(slate,q.toArray(),[225,104,-212+s*32],10);
  }
  for(const t of [.038,.119,.358,.657]){
    const a=handles[0].getPointAt(t),b=handles[1].getPointAt(t);
    const m=t>.55?grip:slate;
    rod(m,a.toArray(),b.toArray(),t>.55?18:13);
    for(const s of [-1,1]){
      const p=s<0?a:b;
      pin(yellow,p.x,p.y,p.z-s*29,t>.55?20:15,13);
    }
  }
  for(const [group,sets] of batches)for(const [mat,gs] of sets){
    const g=mergeGeometries(gs);
    for(const key of ['position','normal','uv']){
      const a=g.getAttribute(key);
      if(!a||a.count!==g.getAttribute('position').count||!a.array.every(Number.isFinite))throw Error(mat.name+' '+key);
    }
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;group.add(mesh);
  }
  root.scale.setScalar(.001);
  const datum=new THREE.Box3().setFromObject(root,true).min.y;
  if(Math.abs(datum)>1e-6)throw Error('Ground datum '+datum);
  return root;
}
