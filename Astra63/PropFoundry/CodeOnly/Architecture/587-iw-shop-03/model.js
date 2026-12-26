import * as THREE from 'three';

// 4 m straight shop bay, flush X ends at ±2. Street is +Z. Floor datum Y=0,
// residential header at 3 m. The 1.20 x 2.30 m opening is recessed 1.07 m
// behind the display glass. Overall depth 1.523 m including fittings. Sill
// foot below datum extends 108 mm into the floor.
export const view=[.39,.292,1];

export function createProp(){
  const pi=Math.PI, V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const root=new THREE.Group();
  let group=root, frame=new THREE.Matrix4();
  const buckets=new Map();
  function local(x,y,z,yaw,fn){
    const old=frame;
    frame=old.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z));
    fn();frame=old;
  }
  function material(name,color,roughness=.68,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function piece(geo,mat,x=0,y=0,z=0){
    if(!buckets.has(group))buckets.set(group,new Map());
    const draws=buckets.get(group);
    if(!draws.has(mat))draws.set(mat,{pos:[],nor:[],uv:[]});
    const {pos,nor,uv}=draws.get(mat);
    geo.translate(x,y,z).applyMatrix4(frame);
    const a=geo.attributes;
    for(let i=0;i<(geo.index?.count??a.position.count);i++){
      const j=geo.index?geo.index.getX(i):i;
      pos.push(a.position.getX(j),a.position.getY(j),a.position.getZ(j));
      nor.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j));
      uv.push(a.uv.getX(j),a.uv.getY(j));
    }
    geo.dispose();
  }
  function finish(){
    for(const [target,draws] of buckets) for(const [mat,b] of draws){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
      geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.nor,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      const mesh=new THREE.Mesh(geo,mat);mesh.name=mat.name;target.add(mesh);
    }
    return root;
  }
  function block(mat,x,y,z,w,h,d,bevel=0,angle=0){
    let g;
    if(!bevel)g=new THREE.BoxGeometry(w,h,d);
    else{
      const b=Math.min(bevel,Math.min(w,h,d)*.45);
      const q=w/2-b,p=h/2-b;
      const s=new THREE.Shape([[-q,-p],[q,-p],[q,p],[-q,p]].map(v=>new THREE.Vector2(...v)));
      g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:1});
      g.translate(0,0,b-d/2);
      const {position:P,normal:N,uv:U}=g.attributes;
      for(let i=0;i<P.count;i++){
        let u=P.getX(i)/w,v=P.getY(i)/h;
        if(Math.abs(N.getZ(i))<.5){
          if(Math.abs(N.getY(i))>.5)v=P.getZ(i)/d;
          else u=P.getZ(i)/d;
        }
        U.setXY(i,u+.5,v+.5);
      }
    }
    if(angle)g.rotateZ(angle);
    piece(g,mat,x,y,z);
  }
  function bar(mat,a,b,r,n=8,R=r){
    const v=V(...b).sub(V(...a)),m=V(...a).lerp(V(...b),.5);
    const g=new THREE.CylinderGeometry(R,r,v.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
    piece(g,mat,m.x,m.y,m.z);
  }
  function disk(mat,x,y,z,r,d,n=16){
    piece(new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2),mat,x,y,z);
  }
  function sweep(mat,points,r,n=12,s=7){
    const path=new THREE.CatmullRomCurve3(points.map(v=>V(...v)));
    piece(new THREE.TubeGeometry(path,n,r,s,false),mat);
  }
  function cut(mat,points,z,d,b=0){
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,
      bevelThickness:b,bevelSize:b,bevelSegments:1});
    piece(g,mat,0,0,z+b);
  }
  function surface(mat,w,h,draw){
    if(typeof document==='undefined')return mat;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const tex=new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    mat.map=tex;mat.color.set(0xffffff);return mat;
  }
  root.name='Splayed shop vestibule';
  const green=material('Deep teal joinery',0x255052,.53),
        pine=material('Green painted mouldings',0x396664,.57),
        dark=material('Rebated shadow green',0x14393b,.6),
        black=material('Patinated iron',0x202f35,.46,.46),
        stone=material('Warm granite',0x998f80,.89),light=material('Honed sill stone',0xbead92,.86),
        gold=material('Burnished brass',0xd4a451,.34,.71),spark=material('Polished brass highlights',0xffd485,.29,.6),
        ivory=material('Old ivory enamel',0xead3a3,.61),ochre=material('Shaded cream paint',0xc6a66d,.65),
        wood=material('Red oak door',0x904631,.52),edge=material('Oak moulding',0xb46543,.56),
        brown=material('Dark red oak',0x5d2f25,.56),
        amber=material('Amber cathedral glass',0xe8ad5a,.23,.22),
        aqua=material('Turquoise cathedral glass',0x4f998f,.21,.29),
        cloud=material('Opalescent glass',0xc0d5bf,.26,.18);
  // Slightly worn, brush-laid finish with small chips in the enamel.
  let seed=587;
  const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function brushed(m,warm){
    const paint='#'+m.color.getHexString();
    surface(m,256,512,(ctx,w,h)=>{
      ctx.fillStyle=paint;ctx.fillRect(0,0,w,h);
      for(let i=0;i<365;i++){
        const x=rnd()*w,y=rnd()*h,r=rnd()*w*.021;
        ctx.strokeStyle=i%2?'#130f0820':'#f2cd9a12';
        ctx.globalAlpha=warm?.83:.38;
        ctx.lineWidth=.4+rnd()*1.62;ctx.beginPath();ctx.moveTo(x,y-129);
        ctx.bezierCurveTo(x+r,y-42,x-r,y+36,x,y+127);ctx.stroke();
      }
      ctx.globalAlpha=.42;
      for(let j=0;j<48;j++){
        ctx.fillStyle=j%3?'#a7885e':'#443331';
        ctx.fillRect(j%2?rnd()*3:w-rnd()*3,rnd()*h,1+rnd()*2,1+rnd()*5);
      }
    });
  }
  brushed(green,false);brushed(wood,true);brushed(pine,false);
  // Gentle hand-painted reflections on the plate glass. The lines around
  // the edges are reverse-gilded on the inside of the panes.
  function glass(name,offset,trim){
    return surface(material(name,0x396670,.22,.18),512,768,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w*.27,h);
      for(const [y,col] of [[0,'#224451'],[.17,'#416879'],[.57,'#63868a'],[.64,'#55767d'],[.87,'#304e5b'],[1,'#203946']])g.addColorStop(y,col);
      c.fillStyle=g;c.fillRect(0,0,w,h);
      const glow=c.createLinearGradient(0,0,w,0);
      glow.addColorStop(0,'#e2b86500');glow.addColorStop(.49,'#e2bc711e');glow.addColorStop(1,'#17283122');
      c.fillStyle=glow;c.fillRect(0,0,w,h);
      for(const [x,size,alpha] of [[54,119,.07],[192,33,.085],[457,68,.061],[541,12,.09],[762,157,.051]]){
        c.fillStyle='rgba(240,255,242,'+alpha+')';c.beginPath();
        c.moveTo(x+offset,0);c.lineTo(x+offset+size,0);
        c.lineTo(x+offset+size-478,h);c.lineTo(x+offset-478,h);c.fill();
      }
      for(let j=0;j<4;j++){
        c.fillStyle='rgba(22,44,51,.077)';c.fillRect(j*144-28+offset*.17,279,14,489);
      }
      const shade=c.createLinearGradient(0,0,0,h);
      shade.addColorStop(0,'#0c26365c');shade.addColorStop(.135,'#081f2600');
      shade.addColorStop(.846,'#0a212800');shade.addColorStop(1,'#0b253363');
      c.fillStyle=shade;c.fillRect(0,0,w,h);
      if(trim){
        c.strokeStyle='#efc57dc7';c.lineWidth=3;
        c.strokeRect(39,28,w-78,h-56);
        for(const i of [0,1])for(const j of [0,1]){
          c.save();c.translate(w*i,h*j);c.scale(1-i*2,1-j*2);
          c.beginPath();c.moveTo(39,76);c.lineTo(76,76);c.lineTo(76,28);c.stroke();
          c.beginPath();c.arc(57,52,6,0,pi*2);c.stroke();c.restore();
        }
      }
    });
  }
  const plate=glass('Polished shop glass',31,true),side=glass('Splayed return glazing',212,true),
    doorPane=glass('Bevelled door glass',113,true);
  const mosaic=surface(material('Quarry tile mosaic',0xb68662,.83),768,512,(c,w,h)=>{
    c.fillStyle='#96836e';c.fillRect(0,0,w,h);
    for(let j=0;j<9;j++)for(let i=0;i<13;i++){
      const x=64*i,y=64*j;
      c.fillStyle=(i+j)%3===0?'#d2b78f':'#c7ac85';
      c.beginPath();c.moveTo(x+14,y+1);c.lineTo(x+50,y+1);c.lineTo(x+63,y+14);
      c.lineTo(x+63,y+50);c.lineTo(x+50,y+63);c.lineTo(x+14,y+63);
      c.lineTo(x+1,y+50);c.lineTo(x+1,y+14);c.fill();
      c.fillStyle=(i+j)%2===0?'#294449':'#883b2d';
      c.beginPath();c.moveTo(x-13,y);c.lineTo(x,y-13);c.lineTo(x+13,y);c.lineTo(x,y+13);c.fill();
    }
  });
  function slab(mat,profile,y,h){
    const shape=new THREE.Shape(profile.map(([x,z])=>new THREE.Vector2(x,-z)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}).rotateX(-pi/2);
    const {position:P,uv:U}=g.attributes;
    for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/2.205+.5,P.getZ(i)/1.47+.5);
    piece(g,mat,0,y,0);
  }
  function surround(m,x,y,z,w,h,t,d){
    for(const i of [-1,1]){
      block(m,x,y+(h-t)*.5*i,z,w,t,d);
      block(m,x+(w-t)*.5*i,y,z,t,h-2*t,d);
    }
  }
  // Angled display returns reach continuously from the street to both jambs.
  const outer=1.099, inner=.665,front=.482,back=-.588;
  const mouth=[[-outer,front],[outer,front],[inner,back],[-inner,back]];
  for(const s of [-1,1]) {
    block(stone,s*1.548,-.054,.478,.904,.108,.28,.004);
    block(dark,s*1.548,-.089,.616,.904,.019,.021,.002);
  }
  slab(stone,mouth,-.101,.093);slab(mosaic,mouth,-.009,.009);
  block(stone,0,-.052,.558,2.233,.104,.164,.006);
  block(light,0,-.009,.532,2.207,.017,.093,.003);
  block(gold,0,.003,.474,2.154,.009,.018);
  block(stone,0,-.054,-.644,1.486,.108,.152,.006);
  block(gold,0,.007,-.528,1.21,.015,.083,.005);
  slab(ochre,mouth,2.303,.036);
  slab(ivory,[[-1.002,.41],[1.002,.41],[.631,-.508],[-.631,-.508]],2.294,.013);
  for(let j=-4;j<=4;j++)block(ochre,j*.143,2.291,-.045,.009,.012,.894);
  function windowBay(x0,z0,x1,z1,mat){
    const w=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z0-z1,x1-x0);
    local((x0+x1)/2,0,(z0+z1)/2,a,()=>{
      block(stone,0,.045,0,w+.009,.09,.245,.005);
      block(green,0,.281,0,w,.382,.157);
      block(dark,0,.263,.08,w-.094,.257,.019,.003);
      block(pine,0,.263,.097,w-.166,.181,.022,.006);
      surround(gold,0,.263,.112,w-.15,.207,.009,.011);
      block(green,0,.263,.11,w-.202,.147,.012);
      block(black,0,.107,.044,w,.033,.178);
      block(pine,0,.436,0,w,.059,.19,.008);
      block(ochre,0,.48,0,w+.005,.031,.211,.004);
      block(green,0,.518,0,w+.024,.061,.24,.009);
      block(mat,0,1.405,0,w-.018,1.717,.035);
      surround(dark,0,1.404,.01,w,1.793,.046,.085);
      surround(gold,0,1.405,.033,w-.074,1.686,.014,.026);
      block(dark,0,2.258,0,w,.093,.164,.005);
      block(pine,0,2.252,.069,w,.037,.078,.005);
      for(const s of [-1,1]){
        block(green,s*(w/2-.029),1.393,0,.066,1.757,.124,.005);
        block(pine,s*(w/2-.068),1.393,.056,.021,1.748,.027,.004);
      }
      surround(pine,0,.265,-.081,w-.116,.229,.029,.031);
      block(ochre,0,.482,-.095,w,.042,.077,.006);
    });
  }
  windowBay(-1.889,front,-outer,front,plate);
  windowBay(-outer,front,-inner,back,side);
  windowBay(inner,back,outer,front,side);
  windowBay(outer,front,1.889,front,plate);
  for(const s of [-1,1]){
    const x=s*outer;
    block(green,x,.294,front,.164,.419,.207,.013);
    block(pine,x,.502,front,.174,.158,.213,.009);
    block(stone,x,.048,front,.187,.096,.248,.009);
    bar(green,[x,.47,front],[x,2.296,front],.066,12);
    bar(gold,[x,.562,front+.064],[x,2.214,front+.064],.007,6);
    for(let j of [.52,.597,2.181,2.239]){
      bar(j===.597||j===2.181?gold:pine,[x,j,front],[x,j+.037,front],.076,12);
    }
    block(dark,s*.661,1.144,back,.122,2.288,.188,.011);
    block(pine,s*.662,1.147,back+.097,.121,2.294,.051,.006);
    block(gold,s*.622,1.156,back+.126,.014,2.262,.009);
  }
  block(green,0,2.352,back,1.442,.1,.21,.009);
  block(pine,0,2.318,back+.072,1.442,.045,.104,.006);
  block(gold,0,2.334,back+.13,1.302,.012,.013);
  slab(green,[[-outer-.064,front-.121],[outer+.064,front-.121],[inner+.076,back-.114],[-inner-.076,back-.114]],2.336,.066);
  // Pilasters and scrolled end brackets carry the fascia.
  for(const s of [-1,1]){
    const x=s*1.878;
    block(green,x,1.51,.455,.244,2.858,.25);
    block(stone,x,.101,.477,.244,.202,.296,.006);
    block(dark,x,.346,.478,.242,.338,.276,.007);
    block(pine,x,.355,.61,.194,.278,.043,.008);
    block(ochre,x,.536,.476,.24,.048,.317,.007);
    block(green,x,.584,.482,.242,.055,.325,.006);
    block(pine,x,1.431,.588,.192,1.646,.048,.009);
    for(let j=-1;j<=1;j++)block(dark,x+.052*j,1.432,.616,.023,1.503,.012,.004);
    for(const y of [2.221,2.305,2.567,2.876]){
      block(y===2.305?ochre:pine,x,y,.503,.242,.057,.324,.005);
    }
    block(dark,x,2.716,.548,.24,.335,.255,.012);
    block(green,x,2.726,.677,.189,.296,.043,.008);
    disk(gold,x,2.746,.703,.071,.024,16);disk(dark,x,2.746,.718,.05,.02,16);
    disk(spark,x,2.746,.734,.024,.02,10);
    block(dark,x,2.448,.627,.164,.227,.104,.015);
    disk(pine,x,2.452,.681,.065,.038,20);
    disk(gold,x,2.452,.704,.042,.014,18);
    block(black,x,.116,.619,.215,.032,.037,.005);
  }

  // Leaded fanlights use individual enamelled lozenges and a copper bead.
  block(dark,0,2.293,.477,3.633,.078,.256,.006);
  block(ochre,0,2.323,.558,3.562,.016,.093);
  block(cloud,0,2.453,.467,3.531,.241,.052);
  for(let j=0;j<12;j++) {
    const x=(j-5.5)*.292;
    block(green,x-.146,2.45,.471,.025,.254,.132,.002);
    if(j===11)block(green,x+.146,2.45,.471,.025,.254,.132,.002);
    const gem=(mat,w,h,z)=>cut(mat,[[x-w,2.451],[x,2.451-h],[x+w,2.451],[x,2.451+h]],z,.011);
    gem(dark,.135,.115,.491);
    gem(j%3===1?aqua:amber,.117,.1,.503);
    gem(ivory,.053,.05,.515);
    gem(j%3===1?amber:aqua,.029,.027,.527);
    for(const s of [-1,1])block(ochre,x,2.451+s*.097,.511,.266,.015,.021);
    gem(dark,.135,.115,.428);gem(j%3===1?aqua:amber,.115,.099,.417);
  }
  block(dark,0,2.603,.48,3.613,.09,.266,.006);
  block(pine,0,2.575,.558,3.59,.041,.154,.005);
  block(gold,0,2.601,.619,3.574,.017,.06,.003);
  block(green,0,2.763,.462,3.63,.266,.234,.006);
  block(dark,0,2.755,.584,3.53,.242,.041,.004);
  surround(pine,0,2.753,.605,3.504,.226,.025,.024);
  surround(gold,0,2.753,.616,3.427,.151,.01,.011);
  surround(pine,0,2.755,.338,3.481,.18,.026,.029);
  // Small gilded corner leaves leave the shopkeeper's fascia unlettered.
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const x=s*(1.571-j*.103),y=2.754;
      cut(j===1?spark:gold,[[x-.041,y],[x,y-.036],[x+.041,y],[x,y+.036]],.617,.01);
    }
  }
  block(green,0,2.902,.49,4,.058,.311,.006);
  block(ochre,0,2.932,.506,4,.022,.345,.003);
  block(pine,0,2.958,.508,4,.035,.377,.004);
  block(black,0,2.988,.5347,4,.024,.4534,.004);
  block(gold,0,2.972,.727,3.98,.014,.039,.002);

  // Full-size framed oak leaf. The hinge line sits at the street side of the stile.
  const hinge=new THREE.Group();hinge.name='Oak entrance leaf';
  hinge.position.set(-.6,0,back+.051);root.add(hinge);group=hinge;
  local(.6,0,-.051,0,()=>{
    const w=1.182;
    for(let s of [-1,1]){
      block(wood,s*.526,1.158,0,.13,2.266,.088,.006);
      block(edge,s*.469,1.167,.045,.021,2.231,.023,.004);
    }
    block(wood,0,.423,0,.936,.797,.083,.004);
    block(wood,0,2.215,0,.931,.15,.085,.005);
    block(doorPane,0,1.477,0,.934,1.361,.028);
    for(const s of [-1,1]){
      surround(brown,0,1.474,s*.031,.946,1.362,.046,.05);
      surround(edge,0,1.474,s*.047,.936,1.357,.026,.042);
      surround(gold,0,1.474,s*.04,.867,1.29,.012,.02);
      block(edge,0,.801,s*.044,1.02,.075,.044,.008);
      for(let j of [-1,1]){
        const x=j*.224;
        block(brown,x,.415,s*.045,.402,.456,.014,.005);
        block(wood,x,.415,s*.054,.354,.403,.024,.01);
        surround(edge,x,.415,s*.066,.381,.436,.025,.029);
      }
      block(gold,0,.101,s*.05,w-.05,.119,.018,.005);
      for(let j of [-1,1]) disk(brown,j*.525,.102,s*.061,.011,.007,8);
    }
    block(gold,0,.705,.054,.33,.076,.022,.008);
    block(black,0,.711,.067,.283,.025,.009,.004);
    block(spark,0,.735,.075,.303,.012,.023,.003);
    block(gold,.527,1.168,.057,.08,.377,.02,.006);
    for(const s of [-1,1]){
      const x=.524;
      for(let j of [-1,1]){
        disk(brown,x,1.187+j*.108,s*.069,.033,.038);
        disk(spark,x,1.187+j*.108,s*.094,.024,.029);
      }
      sweep(gold,[[x,1.079,s*.088],[x,1.101,s*.149],[x,1.185,s*.156],[x,1.273,s*.149],[x,1.295,s*.088]],.016,12,9);
    }
    disk(black,.526,1.034,.071,.013,.012,10);
    for(let y of [.265,1.178,2.072]){
      bar(gold,[-.597,y-.079,.055],[-.597,y+.079,.055],.019,10);
      block(gold,-.559,y,.05,.061,.044,.015,.003);
    }
  });
  return finish();
}

export function setState(root,active){
  root.getObjectByName('Oak entrance leaf').rotation.y=active?-1.37:0;
}
