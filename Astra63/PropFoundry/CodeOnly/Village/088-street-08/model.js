import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.53,.33,1];
export function createProp(){
  const root=new THREE.Group(), V=THREE.Vector3, pi=Math.PI;
  function finish(){
    // Bake the small hardware and trim into one triangle mesh per finish.
    root.updateMatrixWorld(true);
    const buckets=new Map(), prop=new THREE.Group();
    root.traverse(o=>{
      if(!o.isMesh)return;
      let geo=o.geometry;
      if(geo.index) geo=geo.toNonIndexed();
      geo.applyMatrix4(o.matrixWorld);
      if(!buckets.has(o.material))buckets.set(o.material,[]);
      buckets.get(o.material).push(geo);
    });
    for(const [m,gs] of buckets){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }
  function mat(name,color,roughness=.66,metalness=0){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness});m.name=name;return m;
  }
  function place(obj,p,x,y,z,rx=0,ry=0,rz=0){
    obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');p.add(obj);return obj;
  }
  const group=(p,...pose)=>place(new THREE.Group(),p,...pose);
  const add=(p,g,m,...pose)=>place(new THREE.Mesh(g,m),p,...pose);
  function box(p,m,w,h,d,x,y,z,r=0,...rot){
    const g=r?new RoundedBoxGeometry(w,h,d,1,Math.min(w*.48,h*.48,d*.48,r)):new THREE.BoxGeometry(w,h,d);
    return add(p,g,m,x,y,z,...rot);
  }
  function cyl(p,m,top,bottom,h,x,y,z,n=16,...rot){
    return add(p,new THREE.CylinderGeometry(top,bottom,h,n),m,x,y,z,...rot);
  }
  function dot(p,m,x,y,z,rx,ry=rx,rz=rx,n=10){
    const s=add(p,new THREE.SphereGeometry(1,n,6),m,x,y,z);
    s.scale.set(rx,ry,rz);return s;
  }
  function rod(p,m,a,b,r,R=r,n=10){
    const A=new V(...a), B=new V(...b),mid=A.clone().lerp(B,.5);
    const o=cyl(p,m,R,r,A.distanceTo(B),...mid.toArray(),n);
    o.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());
    return o;
  }
  function sweep(p,m,pts,r,n=12,sides=7){
    const path=new THREE.CatmullRomCurve3(pts.map(pt=>new V(...pt)));
    return add(p,new THREE.TubeGeometry(path,n,r,sides,false),m,0,0,0);
  }

  const green=mat('Bottle green lacquer',0x225f58,.47), sea=mat('Weathered painted reeds',0x30766a,.59),
    shade=mat('Recessed pine panels',0x173f42,.74), dark=mat('Plinth enamel',0x163437,.56,.18),
    oak=mat('Rubbed oak',0xac6433,.51), walnut=mat('Dark oak edges',0x693822,.6),
    gold=mat('Hammered brass',0xe6ac5a,.32,.68), bronze=mat('Aged brass',0xab7036,.42,.58),
    wine=mat('Madder canvas',0xb13e2e,.92), linen=mat('Oatmeal canvas',0xffe5ac,.9),
    piping=mat('Ochre selvedge',0xe2ad64,.78), paper=mat('Newsprint edges',0xe4cba4,.96),
    deckle=mat('Faded paper folds',0xffedc9,.92), ink=mat('Page shadows',0x987c66,.87),
    string=mat('Flax cord',0xb8814d,.94);

  // Three miniature engraved front pages share a grid, with individually inked columns.
  function press(i){
    const m=mat(['Marine edition','Evening edition','Sunday edition'][i],0xffffff,.92);
    if(typeof document==='undefined'){m.color.set(0xf2e1be);return m}
    const c=document.createElement('canvas'); c.width=480;c.height=620;
    const g=c.getContext('2d');
    let seed=871+i;
    function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
    const stock=['#f5e5c4','#f4d4ad','#ebdfc5'][i],black=['#333635','#652f22','#21363c'][i];
    function rect(x,y,w,h,k=black){g.fillStyle=k;g.fillRect(x,y,w,h)}
    function path(pts,col=black){
      g.fillStyle=col;g.beginPath();for(const pt of pts)g.lineTo(...pt);g.closePath();g.fill()
    }
    rect(0,0,480,620,stock);
    rect(18,18,444,3);rect(18,98,444,5);rect(18,114,444,2);
    g.fillStyle=black;g.textAlign='center';
    g.font=(i===1?'italic ':'')+'bold 67px Georgia, serif';
    g.fillText(['The Courier','Gazette','The Herald'][i],240,81,420);
    for(let j=0;j<3;j++)rect(42+160*j,106,80,4);
    for(let j=0;j<5;j++){
      const x=20+j*89;
      if(j)rect(x-5,128,1.5,470);
      for(let y=132;y<598;y+=7){
        g.globalAlpha=.64+rnd()*.22;
        rect(x,y,79-(rnd()>.85?rnd()*36:0),3.3);
      }
      g.globalAlpha=1;
      for(let y=138+32*(j%2);y<540;y+=182){
        rect(x,y-4,79,36,stock);rect(x+3,y,72,10);rect(x+11,y+15,57,6);
      }
    }
    // Cut a window for woodblock illustrations over the type.
    g.save();g.translate(i===1?17:106,129+i*33);
    rect(-3,-6,274,214,stock);rect(0,0,264,201);rect(5,5,254,191,stock);
    for(let y=12;y<194;y+=6){
      g.globalAlpha=.15+y*.002;rect(5,y,254,2)
    }
    g.globalAlpha=1;
    if(i===0){
      path([[16,147],[245,136],[212,172],[48,172]]);
      for(const [x,h] of [[76,47],[144,20],[206,58]]){
        rect(x,h,5,102+44-h);
        path([[x-4,h+5],[x-47,129],[x-5,120]]);
        path([[x+9,h+13],[x+43,119],[x+8,119]]);
        rect(x+6,h,25,7);
      }
      for(let j=0;j<18;j++)rect(10+rnd()*192,172+rnd()*20,42,2);
    }else if(i===1){
      rect(19,146,224,22);rect(36,73,77,76);rect(29,65,93,11);
      rect(45,80,28,37,stock);rect(114,98,99,50);rect(179,56,21,50);rect(172,48,34,15);
      for(let j=0;j<5;j++){
        g.beginPath(); g.arc(55+j*39,162,17,0,7);g.fill();
        rect(50+j*39,156,10,10,stock)
      }
      for(let j=0;j<6;j++)rect(157-j*26,39-j*4,29,9);
    }else{
      for(let j=0;j<10;j++){
        const x=15+23*j,h=35+rnd()*48;
        rect(x,172-h,25,h);
        for(let k=0;k<3;k++)rect(x+7,176-h+k*13,7,7,stock)
      }
      rect(103,66,44,98);path([[94,66],[125,11],[156,66]]);
      rect(113,77,24,23,stock);rect(21,180,222,5);
    }
    g.restore();
    for(let k=0;k<8000;k++){g.globalAlpha=rnd()*.12;rect(rnd()*480,rnd()*620,2,2)}
    m.map=new THREE.CanvasTexture(c);m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=4;
    return m;
  }
  const editions=[0,1,2].map(press);
  function bundle(p,x,y,z,width,height,thick,i,rx,ry=0,rz=0,tied=false){
    const a=group(p,x,y,z,rx,ry,rz);
    box(a,paper,width,height,thick,0,0,0,.007);
    for(const s of [-.27,.04,.31]){
      box(a,s===.04?ink:deckle,width+.002,height+.002,.002,0,0,s*thick)
    }
    box(a,deckle,width+.003,height+.002,.005,0,0,.5*thick,.002);
    add(a,new THREE.PlaneGeometry(width-.002,height-.003),editions[i],0,0,.5*thick+.0028);
    if(tied){
      box(a,string,width+.009,.009,thick+.011,0,.013,0);
      box(a,string,.008,height+.006,thick+.011,.014,0,0);
      dot(a,string,.014,.013,thick*.5+.007,.012,.008,.008,6)
    }
  }
  // Paneled cabinet, kick, side rails and a brass-handled till on the service side.
  for(const x of [-.733,.733])for(const z of [-.444,.231]){
    box(root,dark,.132,.135,.14,x,.0675,z,.018);
    box(root,bronze,.135,.024,.143,x,.048,z,.006)
  }
  box(root,dark,1.69,.115,.886,0,.15,-.11,.021);
  box(root,green,1.645,.64,.826,0,.53,-.11,.012);
  box(root,sea,1.686,.043,.87,0,.219,-.11,.008);
  box(root,gold,1.672,.014,.851,0,.196,-.11,.004);
  for(const s of [-1,1]){
    const end=group(root,.825*s,.512,-.11,0,s*pi/2);
    box(end,shade,.68,.464,.011,0,0,0,.005);
    for(let j=-2;j<=2;j++)box(end,j%2?sea:green,.119,.414,.015,j*.121,0,.005,.006);
    for(let j=-1;j<=1;j++){
      const door=group(root,j*.526,.52,s>0?.31:-.532,0,s>0?0:pi);
      box(door,shade,.5,.54,.028,0,0,0,.007);
      box(door,sea,.454,.48,.027,0,0,.009,.008);
      box(door,green,.405,.416,.021,0,0,.017,.012);
      if(s<0){
        box(door,shade,.349,.126,.02,0,.13,.027,.007);
        for(const x of [-.069,.069])cyl(door,gold,.022,.022,.018,x,.13,.045,10,pi/2);
        sweep(door,gold,[[-.069,.13,.05],[-.054,.105,.08],[.054,.105,.08],[.069,.13,.05]],.009,8)
      }
    }
    for(const z of [-.494,.274])box(root,sea,.094,.641,.094,s*.788,.526,z,.009);
  }
  box(root,walnut,1.79,.088,1.019,0,.868,-.095,.017);
  box(root,oak,1.824,.049,1.047,0,.923,-.095,.012);
  box(root,gold,1.8,.012,1.026,0,.885,-.095,.004);
  // Display boards turn the newspapers toward the street.
  const low=group(root,0,.679,.471,-.45);
  box(low,walnut,1.639,.517,.042,0,0,-.044,.011);
  box(low,oak,1.668,.064,.146,0,-.237,.006,.008);
  for(let i=0;i<4;i++)bundle(low,(i-1.5)*.39,.004,.012,.355,.416,.061,[1,0,2,0][i],0,0,.017*Math.sin(2*i));
  rod(low,gold,[-.816,-.101,.067],[.816,-.101,.067],.012);
  for(const x of [-.801,0,.801])rod(low,bronze,[x,-.101,-.053],[x,-.101,.076],.015);
  for(const x of [-.751,.751]){
    rod(root,bronze,[x,.32,.333],[x,.48,.563],.016);
    rod(root,bronze,[x,.59,.341],[x,.51,.531],.014)
  }
  const high=group(root,0,1.251,-.098,-.34);
  box(high,green,1.427,.615,.04,0,0,-.064,.015);
  box(high,oak,1.459,.048,.147,0,-.29,-.006,.009);
  for(let i=0;i<3;i++)bundle(high,(i-1)*.46,.006,.004,.419,.551,.089,[2,0,1][i],0,0,.026*Math.cos(i*3));
  for(const x of [-.627,.627]){
    rod(root,walnut,[x,.95,-.442],[x,1.422,-.212],.021);
    rod(high,bronze,[x,-.185,-.066],[x,-.185,.081],.011);
  }
  rod(high,gold,[-.715,-.185,.076],[.715,-.185,.076],.009);
  for(let j=0;j<3;j++)bundle(root,(j-1)*.459,1.002,.258,.393,.287,.104,j,-pi/2,.025*(j-1),0,j===1);
  // An end rack with twine-bound deliveries and turned brass stops.
  for(const s of [-1,1]){
    const rack=group(root,s*.865,.555,-.11,0,s*pi/2);
    box(rack,walnut,.731,.058,.174,0,-.215,.029,.009);
    for(const x of [-.17,.17])bundle(rack,x,.021,.04,.31,.398,.082,x*s>0?1:2,-.147,0,.015*Math.sign(x),true);
    for(const x of [-.336,.336]){
      rod(rack,bronze,[x,-.105,-.062],[x,-.105,.13],.014);
      dot(rack,gold,x,-.105,.13,.022)
    }
    rod(rack,gold,[-.34,-.105,.13],[.34,-.105,.13],.012)
  }
  // Canopy uprights, brass ferrules, scroll-braced outriggers.
  for(const s of [-1,1]){
    const frame=group(root,s*.792,0,0);
    for(const z of [-.459,.307]){
      box(frame,shade,.071,1.041,.071,0,1.458,z,.009);
      box(frame,sea,.047,.854,.077,0,1.49,z,.005);
      for(const y of [1.013,1.878,1.925]){
        box(frame,bronze,.09,.04,.09,0,y,z,.005);
        box(frame,gold,.095,.014,.095,0,y+.019,z,.003)
      }
    }
    box(frame,green,.083,.062,1.329,0,1.953,.003,.012);
    for(const d of [-1,1]){
      const z=d===1?.3:-.451;
      sweep(frame,bronze,[[0,1.69,z],[0,1.818,z+d*.08],[0,1.891,z+d*.176],[0,1.947,z+d*.284]],.019);
      sweep(frame,gold,[[0,1.851,z+d*.103],[0,1.919,z+d*.082],[0,1.906,z+d*.033]],.011,8)
    }
    rod(frame,gold,[0,1.969,-.661],[0,2.214,-.184],.019);
    sweep(frame,gold,[[0,2.214,-.184],[0,2.103,.052],[0,2.021,.293],[0,1.966,.713]],.016)
  }
  for(const [y,z] of [[2.214,-.184],[1.963,.735],[1.98,-.7]]){
    rod(root,green,[-1.033,y,z],[1.033,y,z],.022);
    for(const x of [-1.034,1.034])dot(root,gold,x,y,z,.039)
  }
  // Striped canvas with curved eaves and a bound scallop at each valance.
  const profile=[[-.726,1.999],[-.52,2.097],[-.32,2.203],[-.23,2.25],[-.18,2.265],[-.125,2.251],[.05,2.167],[.28,2.088],[.58,2.026],[.708,2.009],[.759,1.983]];
  const width=.183;
  for(let i=-5;i<=5;i++){
    const x=i*width,m=i%2===0?linen:wine;
    const shape=new THREE.Shape();
    profile.forEach(([z,y],k)=>k?shape.lineTo(-z,y):shape.moveTo(-z,y));
    for(const [z,y] of [...profile].reverse())shape.lineTo(-z,y-.019);
    shape.closePath();
    add(root,new THREE.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false}),m,x-width*.5,0,0,0,pi/2);
    for(const s of [-1,1]){
      const a=group(root,x,s>0?1.98:1.999,s>0?.755:-.722,0,s>0?0:pi);
      const points=[],hem=new THREE.Shape();
      hem.moveTo(-width/2,0);
      for(let j=0;j<=8;j++){
        const t=j/8,xx=(t-.5)*width,y=-.063-.076*Math.sin(pi*t)**.73;
        hem.lineTo(xx,y);points.push([xx,y,.011])
      }
      hem.lineTo(width/2,0);hem.closePath();
      add(a,new THREE.ExtrudeGeometry(hem,{depth:.014,bevelEnabled:false}),m,0,0,-.007);
      sweep(a,piping,points,.005,8,4)
    }
  }
  for(const x of [-1.0065,1.0065])sweep(root,piping,profile.map(([z,y])=>[x,y-.008,z]),.01,20,6);
  // Rolled editions kept under cover on the seller's counter.
  for(const x of [-.376,.315]){
    for(let j=0;j<3;j++){
      const z=j===2?-.428:-.367-j*.108,y=j===2?1.085:.995;
      cyl(root,j===1?deckle:paper,.046,.046,.402,x,y,z,12,0,0,pi/2);
      cyl(root,j===1?green:wine,.048,.048,.049,x,y,z,12,0,0,pi/2);
      for(const d of [-1,1])cyl(root,ink,.023,.023,.003,x+d*.202,y,z,10,0,0,pi/2);
    }
  }
  return finish();
}
