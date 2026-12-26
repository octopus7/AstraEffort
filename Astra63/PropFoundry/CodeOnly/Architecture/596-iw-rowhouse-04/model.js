import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Applied rowhouse porch. Centre on a 4 m bay; the rear face meets the facade at
// local z = -1 m. Street grade is y = 0; place the door sill at y = .24 m.
// 2.40 m wide by 2.00 m deep. Rear clearance for a 1.20 by 2.30 m doorway.
export const view=[.59,.365,1];
export function createProp(){
  const root=new THREE.Group();
  root.name='Rowhouse entrance porch';
  const V=THREE.Vector3;
  const finish=(name,color,metalness=0,roughness=.65)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true});
  const frame=finish('Deep teal painted pine',0x255052,.13,.46);
  const high=finish('Worn turquoise mouldings',0x40776e,.13,.49);
  const low=finish('Deep green timber reveals',0x17393d,.08,.55);
  const bone=finish('Clotted cream oil paint',0xf2dcae,.08,.44);
  const clay=finish('Burnt sienna tile borders',0xa7543c,.02,.68);
  const cream=finish('Butterscotch quarry tile',0xe6bf88,.01,.56);
  const dark=finish('Charcoal blue encaustic tile',0x374752,.05,.57);
  const brass=finish('Oxidized brass turnings',0xc8944a,.69,.39);
  const roof=finish('Storm grey Vermont slate',0x465c71,.21,.54);
  const flashing=finish('Weathered copper flashing',0xa76342,.65,.45);
  const stone=finish('Warm granite ashlar',0x998f80,.01,.84);
  const sill=finish('Bullnose sandstone',0xc4b499,.04,.69);
  const joint=finish('Dark lime bedding mortar',0x5d5850,0,.86);

  // Work in millimetres, then flatten each assembly by finish and convert to metres.
  function group(parent,name,x=0,y=0,z=0){
    const g=new THREE.Group(); g.name=name; g.position.set(x,y,z); parent.add(g); return g;
  }
  let sequence=0;
  function piece(parent,m,geo,x=0,y=0,z=0,tint=1){
    const obj=new THREE.Mesh(geo,m);
    const k=1+.026*Math.cos(++sequence*23.45);
    const p=geo.attributes.position,col=[];
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
      const s=tint*k*(.977+.023*Math.sin(a*.022+b*.009-c*.017)+.027*Math.cos(c*.062+b*.03+a*.02));
      col.push(s,s*.994,s*.98);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function box(g,m,x,y,z,w,h,d,b=0){
    return piece(g,m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function lathe(g,m,p,n=18,x=0,z=0){
    return piece(g,m,new THREE.LatheGeometry(p.map(t=>new THREE.Vector2(...t)),n),x,0,z);
  }
  function path(pts){
    const p=new THREE.Shape();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;
  }
  function cut(g,m,p,x,y,z,d,b=0,tint=1){
    const geo=new THREE.ExtrudeGeometry(p,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:6});
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/500,uv.getY(i)/500);
    return piece(g,m,geo,x,y,z,tint);
  }
  function arc(g,m,pts,r,n=12,k=7){
    return piece(g,m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),n,r,k,false));
  }
  function roundel(g,m,x,y,z,r,d,n=14){
    const obj=lathe(g,m,[[0,0],[r,0],[r,d*.52],[r*.88,d],[0,d]],n);
    obj.position.set(x,y,z);obj.rotation.x=Math.PI/2;return obj;
  }
  function stoneCourse(g,m,y,w,d,h,z,num){
    for(let k=0;k<num;k++){
      const x=(k-(num-1)/2)*w/num;
      box(g,m,x,y,z,w/num-3,h,d,6);
    }
  }

  const base=group(root,'Granite stoop and tiled threshold');
  box(base,joint,0,90,-155,2016,180,1680);
  stoneCourse(base,stone,91,2042,1672,176,-164,5);
  stoneCourse(base,sill,198,2080,1724,60,-138,4);
  box(base,joint,0,51,844,1795,102,297);
  stoneCourse(base,stone,47,1830,310,93,842,4);
  stoneCourse(base,sill,100,1870,330,40,835,3);
  box(base,joint,0,229,-148,1910,11,1574);
  // An octagon-and-dot encaustic floor. The small tile at each corner is a separate inlay.
  const tile=path([[-57,-87],[57,-87],[87,-57],[87,57],[57,87],[-57,87],[-87,57],[-87,-57]]);
  for(let i=-4;i<=4;i++)for(let j=0;j<8;j++){
    const x=178*i,z=178*j-775;
    cut(base,cream,tile,x,239,z,7,0,.98+.047*Math.cos(i*93+j*8)).rotation.x=Math.PI/2;
    if(i<4&&j<7)box(base,dark,x+89,236,z+89,40,8,40).rotation.y=Math.PI/4;
  }
  for(const s of [-1,1]){
    box(base,clay,862*s,236,-152,122,8,1422);
    box(base,dark,812*s,239,-152,18,2,1426);
    box(base,clay,0,236,-152+747*s,1856,8,65);
    box(base,dark,0,239,-152+726*s,1854,2,16);
  }

  const posts=group(root,'Painted newels and turned porch columns');
  const rail=group(root,'Side handrails and turned balusters');
  const braces=group(root,'Pierced timber brackets and eave supports');
  // Right and left corner posts are engaged into a square dado with recessed panels.
  for(const s of [-1,1]){
    const x=s*884;
    const pier=group(posts,'Front corner post',x,0,487);
    box(pier,sill,0,270,0,256,66,256,8);
    box(pier,low,0,316,0,226,35,226,6);
    box(pier,high,0,349,0,217,39,217,6);
    box(pier,frame,0,651,0,185,580,185,7);
    for(let i=0;i<4;i++){
      const panel=group(pier,'Raised panel');panel.rotation.y=i*Math.PI/2;
      box(panel,low,0,651,92,128,463,9);
      box(panel,high,0,651,98,108,443,9);
      box(panel,frame,0,651,102,82,412,9);
      const diamond=path([[0,68],[32,0],[0,-68],[-32,0]]);
      cut(panel,high,diamond,0,651,106,7,2);
      roundel(panel,brass,0,651,114,15,8,10);
    }
    box(pier,high,0,931,0,212,35,212,5);
    box(pier,bone,0,975,0,239,59,239,9);
    box(pier,frame,0,1014,0,206,35,206,5);
    lathe(pier,high,[[0,1026],[102,1026],[103,1039],[97,1050],[90,1052],[90,1071],[97,1079],[97,1095],[85,1102],[0,1102]]);
    lathe(pier,bone,[[0,1097],[83,1097],[83,1115],[78,1121],[75,1142],[79,1162],[76,1170],[69,1177],[58,1930],[60,1966],[71,1985],[72,2014],[80,2023],[82,2040],[75,2050],[0,2050]]);
    lathe(pier,brass,[[74,1144],[81,1149],[81,1160],[75,1166]],18);
    lathe(pier,brass,[[66,1986],[75,1992],[75,2006],[67,2014]],18);
    lathe(pier,high,[[0,2042],[80,2042],[89,2053],[90,2074],[81,2090],[86,2100],[100,2113],[100,2128],[0,2128]]);
    box(pier,bone,0,2140,0,224,36,224,6);
    box(pier,frame,0,2350,0,165,399,165,6);
    box(pier,high,0,2520,0,216,45,216,5);
    // Square rear pilasters sit flat to the wall rather than crossing the facade plane.
    box(posts,frame,x,1395,-924,190,2310,144,6);
    box(posts,high,x,1375,-843,134,2146,22);
    box(posts,frame,x,1375,-831,100,2115,17);
    for(const y of [316,991,2139,2504])box(posts,y===991||y===2139?bone:high,x,y,-908,230,55,184,6);
    box(rail,frame,x,403,-228,104,90,1260,6);
    box(rail,high,x,447,-228,120,21,1263,5);
    box(rail,frame,x,902,-228,125,77,1260,5);
    box(rail,high,x,951,-228,152,38,1260,10);
    for(let j=0;j<6;j++){
      const z=j*194-715;
      lathe(rail,bone,[[34,447],[34,493],[25,501],[28,520],[39,556],[40,585],[26,614],[18,682],[20,748],[27,787],[34,795],[35,810],[25,819],[30,834],[30,875]],8,x,z);
    }
    box(braces,frame,x,2603,-192,176,142,1616,4);
    box(braces,bone,x,2544,-190,192,26,1620,4);
    box(braces,high,x,2648,-182,226,46,1636,5);
  }

  // Curved fretwork on all three open sides, with small quatrefoil piercings.
  const bracketShape=new THREE.Shape();
  bracketShape.moveTo(0,0);bracketShape.lineTo(382,0);
  bracketShape.lineTo(382,-41);bracketShape.bezierCurveTo(188,-53,55,-172,45,-365);
  bracketShape.lineTo(0,-365);bracketShape.closePath();
  const petal=new THREE.Path();
  for(let k=0;k<=32;k++){
    const a=k*Math.PI/16,r=46+10*Math.cos(4*a);
    const x=108+r*Math.sin(a),y=-108+r*Math.cos(a);
    if(k===0)petal.moveTo(x,y);else petal.lineTo(x,y);
  }
  bracketShape.holes.push(petal);
  function bracket(x,z,a){
    const g=group(braces,'Quatrefoil spandrel',x,2537,z); g.rotation.y=a;
    cut(g,bone,bracketShape,0,0,-29,58,3);
    arc(g,high,[[42,-365,0],[67,-243,0],[132,-144,0],[229,-75,0],[377,-37,0]],13,12,8);
    box(g,high,34,-350,0,75,49,95);
    box(g,high,369,-23,0,55,67,95);
    for(const d of [-1,1]){
      roundel(g,brass,33,-351,46*d,13,6,10).rotation.x=d*Math.PI/2;
      roundel(g,brass,369,-29,46*d,13,6,10).rotation.x=d*Math.PI/2;
    }
  }
  for(const s of [-1,1]) {
    bracket(811*s,487,s<0?0:Math.PI);
    bracket(884*s,415,Math.PI/2);
    bracket(884*s,-848,-Math.PI/2);
  }

  const facade=group(root,'Painted gable and carved sunburst');
  box(facade,frame,0,2600,487,1950,124,178,6);
  box(facade,high,0,2547,499,1961,30,200,4);
  box(facade,bone,0,2575,579,1945,21,28,4);
  box(facade,low,0,2635,614,2070,45,154,6);
  box(facade,bone,0,2656,652,2177,37,125,5);
  const tympanum=path([[-1080,2659],[1080,2659],[0,3118]]);
  cut(facade,frame,tympanum,0,0,544,128,3);
  cut(facade,frame,tympanum,0,0,-998,77,2);
  box(facade,frame,0,2603,-931,1939,115,130,4);
  for(let i=-5;i<=5;i++){
    const a=i*.237, k=Math.abs(Math.sin(a))*.424+Math.cos(a),r=388/k;
    const p=(d,w)=>[Math.sin(a)*d+Math.cos(a)*w,2681+Math.cos(a)*d-Math.sin(a)*w];
    cut(facade,i%2?high:bone,path([p(88,-9),p(r,-25),p(r,25),p(88,9)]),0,0,672,15,2);
  }
  const half=(r)=>{
    const sh=new THREE.Shape();
    sh.moveTo(-r,0);sh.absarc(0,0,r,Math.PI,0,true);sh.closePath();return sh;
  };
  cut(facade,low,half(144),0,2678,676,22,3);
  cut(facade,brass,half(129),0,2678,698,8,2);
  cut(facade,clay,half(111),0,2678,706,12,3);
  for(let i=-2;i<=2;i++){
    const a=i*.53;
    const leaf=path([[0,88],[13,62],[0,28],[-13,62]]);
    cut(facade,bone,leaf,0,2679,718,7,1).rotation.z=a;
  }
  box(facade,high,0,2678,692,2090,28,108,4);
  for(const s of [-1,1]){
    roundel(facade,high,884*s,2352,567,66,19);
    roundel(facade,bone,884*s,2352,585,49,9);
    roundel(facade,brass,884*s,2352,592,28,13);
  }

  const roofSet=group(root,'Lapped slate canopy and copper rain caps');
  const slope=Math.atan2(495,1170),length=Math.hypot(1170,495);
  for(const side of [-1,1]){
    const pitch=group(roofSet,'Pitched roof',0,3135,-96);
    pitch.rotation.order='YXZ';
    pitch.rotation.y=side*Math.PI/2;
    pitch.rotation.x=slope;
    box(pitch,low,0,-34,length/2,1808,68,length);
    box(pitch,high,0,-75,length-31,1808,77,79,4);
    box(pitch,bone,-side*171,-61,length/2,1275,55,length-87);
    box(pitch,frame,side*642,-56,length/2,524,56,length-83);
    for(let j=0;j<6;j++){
      const span=length/6,start=j*span,end=start+span;
      const cols=7;
      for(let k=(j%2?-1:0);k<cols;k++){
        const l=Math.max(-904,-904+(k+(j%2)*.5)*1808/cols)+2;
        const r=Math.min(904,-904+(k+1+(j%2)*.5)*1808/cols)-2;
        const lap=path([[l,start],[r,start],[r,end-15],[r-11,end-3],[l+11,end-3],[l,end-15]]);
        const obj=cut(pitch,roof,lap,0,16,0,18,1.8,.93+.16*Math.sin(k*13+j*47+side*9));
        obj.rotation.x=Math.PI/2;
        const p=obj.geometry.attributes.position;
        for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-(p.getY(i)-start)*.033);
        obj.geometry.computeVertexNormals();
      }
    }
    // A painted bargeboard stands proud of the slate and shadows the carved infill.
    box(pitch,frame,-side*873,-49,length/2,54,132,length+15,5);
    box(pitch,bone,-side*902,-54,length/2,27,71,length,4);
    box(pitch,high,-side*915,-98,length/2,20,22,length-12,4);
    const lip=group(roofSet,'Copper eaves bead',side*1171,2627,-997);lip.rotation.x=Math.PI/2;
    lathe(lip,flashing,[[0,0],[26,0],[27,1804],[0,1804]],12);
    lathe(lip,brass,[[0,1801],[29,1801],[29,1818],[25,1822],[0,1822]],12);
  }
  const ridge=group(roofSet,'Copper ridge',0,3150,-999);
  ridge.rotation.x=Math.PI/2;
  lathe(ridge,flashing,[[0,0],[40,0],[40,1826],[0,1826]],18);
  for(let i=0;i<5;i++){
    const z=i*446+15;
    lathe(ridge,brass,[[39,z],[46,z+4],[46,z+21],[39,z+26]],16);
  }
  cut(roofSet,frame,path([[-62,3115],[0,3144],[62,3115],[55,3058],[0,3017],[-55,3058]]),0,0,815,14,2);
  roundel(roofSet,bone,0,3085,828,32,8,16);
  roundel(roofSet,brass,0,3085,835,20,9,12);
  roundel(roofSet,brass,0,3150,825,43,10,20);

  const baked=new THREE.Group();baked.name=root.name;
  root.updateMatrixWorld(true);
  for(const unit of root.children){
    const batch=group(baked,unit.name), bins=new Map();
    unit.traverse(o=>{
      if(!o.isMesh)return;
      const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      geo.applyMatrix4(o.matrixWorld); geo.scale(.001,.001,.001);
      if(!bins.has(o.material))bins.set(o.material,[]);
      bins.get(o.material).push(geo);
    });
    for(const [m,all] of bins) {
      const item=new THREE.Mesh(mergeGeometries(all),m);
      item.name=m.name;batch.add(item);
    }
  }
  return baked;
}
