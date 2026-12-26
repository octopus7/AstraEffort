import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Outdoor livery rail. The bar is 1.05 m from ground and passes right through
// the two mortised 220 mm oak standards. The hitching side faces +Z.
export const view=[.48,.289,1];
const freeRings=['Near hitching ring','Middle hitching ring'];
export function setState(root,active){
  // Lift the two unoccupied rings towards the street.
  for(const n of freeRings)root.getObjectByName(n).rotation.x=active?-1.18:0;
}
export function createProp(){
  const T=THREE,pi=Math.PI,H=1.05,postX=1.025;
  const rack=new T.Group();rack.name='Stable yard hitching rail';
  let seed=713,group=rack;
  const bins=new Map(),rng=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function finish(name,color,roughness=.7,metalness=0,map=null){
    return new T.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  function surface(w,h,draw){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;return map;
  }
  const timber=surface(768,1536,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#f1dfc7');g.addColorStop(.77,'#fff2df');g.addColorStop(1,'#b0a399');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<1400;i++){
      const x=rng()*w,y=rng()*h,l=44+rng()*435,k=rng()*10;
      c.strokeStyle=rng()>.39?'#3f210f26':'#fff0d755';c.lineWidth=1+rng()*3;
      c.beginPath();c.moveTo(x,y-l);
      c.bezierCurveTo(x+k,y-l*.47,x-2*k,y+l*.4,x+2,y+l);c.stroke();
    }
    for(let j=0;j<13;j++){
      const x=32+rng()*(w-64),y=120+rng()*(h-240);
      for(let k=1;k<=6;k++){
        c.beginPath();c.strokeStyle=k<3?'#50260f81':'#59270637';
        c.lineWidth=k<3?3:1.8;c.ellipse(x,y,2.4*k,2.1*k*k,.018,0,2*pi);c.stroke();
      }
    }
    for(let j=0;j<36;j++){
      const x=rng()*w,y=rng()*h;
      c.fillStyle='#4224153f';c.beginPath();c.moveTo(x,y);c.lineTo(x+1.9,y+42);
      c.lineTo(x-.5,y+92);c.lineTo(x-2,y+49);c.lineTo(x-3,y+41);c.fill();
    }
  });
  // Three strands of hemp. Tube UVs below keep the lay the same physical length
  // on both the long coils and the short loop through the iron.
  const twist=surface(256,128,(c,w,h)=>{
    c.fillStyle='#9b6943';c.fillRect(0,0,w,h);
    for(let i=-6;i<9;i++) {
      c.beginPath();c.moveTo(i*w/4,0);c.lineTo(i*w/4+w*.75,h);
      c.lineWidth=41;c.strokeStyle='#cd995e';c.stroke();
      c.lineWidth=23;c.strokeStyle='#e1b472';c.stroke();
      c.lineWidth=5;c.strokeStyle='#f3cf8d';c.stroke();
    }
    for(let i=0;i<550;i++){
      c.strokeStyle=rng()<.6?'#63452b3a':'#ffe3ba46';c.lineWidth=.8;
      const x=rng()*w,y=rng()*h;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+6,y+3.3);c.stroke();
    }
  });
  const post=finish('Oiled English oak',0xb97a46,.78,0,timber),wood=finish('Worn chestnut hitch rail',0xc38951,.68,0,timber),
    fox=finish('Split end grain',0x8e5231,.82),light=finish('Polished oak arris',0xcf945d,.64),
    pitch=finish('Tarred timber',0x513325,.8),iron=finish('Wrought iron straps',0x283b40,.46,.46),
    edge=finish('Worn steel edges',0x68777a,.4,.61),black=finish('Black oxide',0x20292a,.62,.32),
    green=finish('Deep green enamelled caps',0x255052,.49,.39),link=finish('Rubbed hitching iron',0x586569,.37,.64),
    brass=finish('Yellow brass pins',0xd7a054,.34,.7),bronze=finish('Weathered gunmetal',0x916040,.42,.58),
    rope=finish('Laid manila rope',twist?0xfff3da:0xe1b776,.91,0,twist),cord=finish('Waxed whipping twine',0x83442a,.82),
    leather=finish('Saddle leather keeper',0x8e4228,.62),tip=finish('Flax fibres',0xc9995d,.82);
  function add(m,geo,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const g=geo.index?geo.toNonIndexed():geo;
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(!bins.has(group))bins.set(group,new Map());
    const b=bins.get(group);if(!b.has(m))b.set(m,[]);
    b.get(m).push(g);
  }
  function drum(m,x,y,z,r,len,axis='z',segments=14){
    add(m,new T.CylinderGeometry(r,r,len,segments),x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0);
  }
  function torus(m,x,y,z,r,t,axis='z',segments=20,cross=7){
    add(m,new T.TorusGeometry(r,t,cross,segments),x,y,z,axis==='y'?pi/2:0,axis==='x'?pi/2:0);
  }
  function line(m,points,r,n=14,sides=7,closed=false){
    const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)),closed);
    const tube=new T.TubeGeometry(path,n,r,sides,closed);
    const uv=tube.attributes.uv,turns=Math.max(1,Math.round(path.getLength()/.112));
    for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*turns);
    add(m,tube);
  }
  // A stack of chamfered square sections, including the horizontal bedding faces.
  function shaft(m,x,layers){
    const rings=layers.map(([y,r,k])=>[
      [-r+k,r],[r-k,r],[r,r-k],[r,-r+k],[r-k,-r],[-r+k,-r],[-r,-r+k],[-r,r-k]
    ].map(([a,b])=>[a+x,y,b]));
    const positions=[],uv=[];
    const tri=(a,b,c,u,v,w)=>{positions.push(...a,...b,...c);uv.push(...u,...v,...w);};
    for(let i=1;i<rings.length;i++){
      const lower=rings[i-1],upper=rings[i];
      for(let j=0;j<8;j++){
        const k=(j+1)%8;
        const left=j*.146+x*.107,right=(j+1)*.146+x*.107,y0=lower[j][1]*.78,y1=upper[j][1]*.78;
        tri(lower[j],lower[k],upper[k],[left,y0],[right,y0],[right,y1]);
        tri(lower[j],upper[k],upper[j],[left,y0],[right,y1],[left,y1]);
      }
    }
    for(const upper of [false,true]){
      const side=rings[upper?rings.length-1:0],st=p=>[(p[0]-x)*3+.5,p[2]*3+.5];
      for(let j=1;j<7;j++){
        const a=side[0],b=side[upper?j:j+1],c=side[upper?j+1:j];
        tri(a,b,c,st(a),st(b),st(c));
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(m,g);
  }
  function ferrule(m,x,y,h,r,k=.026){
    shaft(m,x,[[y-h/2,r-.005,k],[y-h/2+.005,r,k],[y+h/2-.005,r,k],[y+h/2,r-.005,k]]);
  }
  function shoe(x,y){
    const pts=[[-.079,.084],[-.088,.04]];
    for(let j=0;j<=16;j++){
      const t=j*pi/16;pts.push([-.081*Math.cos(t),-.074*Math.sin(t)]);
    }
    pts.push([.088,.04],[.079,.084],[.052,.084],[.059,.037]);
    for(let j=16;j>=0;j--){
      const t=j*pi/16;pts.push([-.054*Math.cos(t),-.048*Math.sin(t)]);
    }
    pts.push([-.059,.037],[-.052,.084]);
    const shape=new T.Shape(pts.map(a=>new T.Vector2(...a)));
    add(iron,new T.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:true,bevelSegments:1,bevelSize:.002,bevelThickness:.002}),x,y,.105);
    for(const s of [-1,1])for(const [u,v] of [[.071,.047],[.067,-.007],[.049,-.043]]){
      drum(black,x+s*u,y+v,.122,.008,.005,'z',8);drum(edge,x+s*u,y+v,.125,.005,.006,'z',6);
    }
  }
  for(const s of [-1,1]){
    const x=s*postX;
    shaft(post,x,[[.025,.111,.023],[.33,.111,.023],[.92,.104,.021],[1.18,.106,.022],[1.257,.1,.02]]);
    // Replaceable shoes keep wet straw and horses' hooves off the end grain.
    shaft(iron,x,[[0,.112,.025],[.009,.12,.026],[.105,.12,.026],[.196,.114,.026]]);
    ferrule(green,x,.026,.034,.127);
    ferrule(edge,x,.194,.021,.12);
    ferrule(pitch,x,.214,.018,.112);
    ferrule(iron,x,.923,.043,.115);
    ferrule(bronze,x,.944,.013,.114);
    ferrule(iron,x,1.179,.046,.117);
    ferrule(edge,x,1.201,.016,.12);
    ferrule(fox,x,1.225,.031,.113);
    ferrule(light,x,1.242,.022,.112);
    ferrule(iron,x,1.264,.038,.126);
    shaft(green,x,[[1.276,.132,.025],[1.296,.132,.025],[1.35,.057,.018],[1.353,.044,.014]]);
    ferrule(bronze,x,1.292,.013,.134);
    drum(black,x,1.36,0,.045,.016,'y');
    drum(brass,x,1.372,0,.032,.017,'y',8);
    for(const y of [.121,.924,1.179])for(const f of [-1,1]){
      const radius=y<.2?.117:.115;
      drum(black,x,y,f*radius,.023,.009);
      drum(y>.2?brass:edge,x,y,f*(radius+.006),.014,.012,'z',6);
      drum(black,x+f*radius,y,0,.021,.009,'x',10);
      drum(edge,x+f*(radius+.006),y,0,.014,.014,'x',6);
    }
    shoe(x,.641);
    // Exposed tenon, end plate and flush square drift pin.
    drum(iron,s*.89,H,0,.108,.072,'x',20);
    drum(edge,s*.855,H,0,.108,.012,'x',20);
    drum(iron,s*1.145,H,0,.103,.051,'x',20);
    drum(fox,s*1.173,H,0,.089,.014,'x',20);
    drum(bronze,s*1.182,H,0,.057,.009,'x',14);
    drum(iron,s*1.194,H,0,.038,.019,'x',4);
    drum(black,x,H,.106,.036,.01,'z',12);
    drum(bronze,x,H,.119,.025,.018,'z',6);
    drum(black,x,H,-.105,.035,.011,'z',12);
    drum(edge,x,H,-.116,.024,.017,'z',6);
  }
  drum(wood,0,H,0,.091,2.341,'x',24);
  // Split saddles are through-bolted. The eyes sit in the YZ plane to capture
  // the ring while allowing it to swing about a true horizontal tangent.
  for(const [i,x] of [-.626,-.032,.562].entries()){
    drum(iron,x,H,0,.097,.062,'x',20);
    for(const d of [-1,1])drum(edge,x+d*.031,H,0,.099,.008,'x',20);
    drum(black,x,H,.094,.039,.024);
    drum(bronze,x,H,.111,.028,.019);
    drum(link,x,H,.127,.012,.039);
    drum(black,x,H,-.099,.032,.02);
    drum(edge,x,H,-.119,.021,.024,'z',6);
    torus(link,x,H,.16,.033,.009,'x',16,6);
    group=new T.Group();group.name=freeRings[i]||'Occupied ring and hanging halter line';
    group.position.set(x,H-.012,.16);rack.add(group);
    torus(link,0,-.081,0,.081,.0125,'z',26,8);
    drum(bronze,0,-.162,0,.0137,.037,'x',10);
    group=rack;
  }

  // Five hanging coils of a halter lead with a tucked bight passing through
  // the right ring. Coordinates here are local to the occupied ring pivot.
  group=rack.getObjectByName('Occupied ring and hanging halter line');
  for(const s of [-1,1]){
    line(rope,[[s*.034,-.305,-.048],[s*.026,-.231,-.034],[s*.021,-.151,-.027],
      [s*.021,-.129,0],[s*.023,-.144,.028],[s*.031,-.214,.034],[s*.022,-.292,.056]],.014,22,8);
  }
  for(let j=0;j<5;j++){
    const a=.106+.006*j,b=.722+.023*j,z=-.053+.0265*j;
    line(rope,[[-.012,-.274,z],[-a*.76,-.341,z],[-a,-.495,z-.007],
      [-a+.016,-b+.104,z-.01],[-a*.68,-b+.028,z-.014],[-.018,-b,z-.018],
      [a*.51,-b+.024,z-.012],[a-.026,-b+.131,z],[a-.017,-.467,z+.008],[a*.63,-.344,z+.004]],
      .014,40,8,true);
  }
  for(let j=0;j<3;j++){
    const y=-.238-.024*j;
    line(rope,[[0,y,-.072],[-.056,y+.008,-.051],[-.062,y+.011,.049],[0,y,.079],[.056,y-.01,.05],[.053,y-.007,-.047]],
      .0134,20,7,true);
  }
  // Tail with a leather throat and a brass swivel snap.
  line(rope,[[.018,-.257,.077],[.085,-.283,.083],[.137,-.36,.087],[.149,-.513,.051],[.138,-.59,.051]],.0135,24,8);
  drum(leather,.138,-.577,.051,.019,.078,'y',10);
  for(const y of [-.557,-.599])drum(cord,.138,y,.051,.021,.009,'y',10);
  drum(brass,.138,-.576,.072,.006,.01,'z',9);
  drum(bronze,.138,-.627,.051,.012,.032,'y',10);
  torus(brass,.138,-.65,.051,.017,.006,'z',12,5);
  line(brass,[[.139,-.666,.051],[.135,-.708,.051],[.145,-.737,.051],
    [.171,-.736,.051],[.178,-.715,.051],[.17,-.704,.051]],.0085,13,7);
  line(bronze,[[.138,-.676,.051],[.17,-.704,.051]],.005,2,7);
  line(rope,[[-.041,-.249,.058],[-.108,-.274,.03],[-.141,-.355,.024],[-.15,-.45,.024]],.013,12);
  drum(cord,-.15,-.437,.024,.014,.029,'y',10);
  for(let n=-1;n<=1;n++)line(tip,[[-.15+n*.005,-.451,.024],[-.151+n*.01,-.477,.021],[-.153+n*.012,-.493+n*.007,.028]],.0056,5,5);
  for(const [parent,parts] of bins)for(const [mat,geoms] of parts){
    const mesh=new T.Mesh(mergeGeometries(geoms),mat);mesh.name=mat.name;parent.add(mesh);
  }
  return rack;
}
