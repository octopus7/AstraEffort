import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.84,.43,1];

function ash(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=256;
  const ctx=canvas.getContext('2d');
  let seed=416;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#f9f0e3';
  ctx.fillRect(0,0,1024,256);
  for(let i=0;i<590;i++){
    const x=rand()*1190-330,y=rand()*274-11,len=rand()*760+24;
    const bend=rand()*3;
    ctx.beginPath();
    for(let k=0;k<=68;k++){
      const a=x+len*k/68;
      const b=y+3.3*Math.cos(a/96+y/74)+bend*Math.sin(a/39)+
        (y-116)*1.42*Math.exp(-(((a-405)/105)**2+((y-116)/40)**2));
      ctx.lineTo(a,b);
    }
    ctx.strokeStyle=i%5?'rgba(139,85,48,.23)':'rgba(255,252,213,.56)';
    ctx.lineWidth=rand()**3*2.3+.36;
    ctx.stroke();
  }
  for(let j=0;j<1600;j++){
    ctx.fillStyle=j%2?'rgba(102,66,39,.27)':'rgba(255,247,218,.57)';
    ctx.fillRect(rand()*1024,rand()*256,rand()*7+1,.94);
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.MirroredRepeatWrapping;tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const root=new THREE.Group(), grain=ash();
  root.name='Folding ash workshop ladder';
  const mat=(name,color,metalness=.2,roughness=.5,map=null)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const wood=(name,c)=>mat(name,c,.03,.55,grain);
  const ashA=wood('Seasoned ash stiles',0xd58a48),
    ashB=wood('Heartwood stiles',0xc37841),
    oak=wood('White oak steps',0xdf9953),
    top=wood('Edge worn oak',0xe9ac67),
    walnut=wood('Stained oak support',0x98532b),
    tenon=wood('Dark end grain',0x925228),
    worn=wood('Worn tread',0xf0b871),
    iron=mat('Blackened cast iron',0x384449,.54,.42),
    steel=mat('Gunmetal blue strap',0x506067,.52,.4),
    nickel=mat('Bright steel edges',0xaeb6b0,.68,.32),
    brass=mat('Brass nuts',0xcd8d40,.62,.34),
    oxide=mat('Red lead primer',0x9b4730,.24,.5),
    teal=mat('Dried green enamel',0x347974,.12,.54),
    mint=mat('Pale green paint flecks',0xb5d2b6,.07,.66),
    ivory=mat('Whitewash drips',0xf6dfaf,.03,.71),
    split=mat('Deep grain and nicks',0x995427,.01,.75);
  function add(g,m,x,y,z){
    const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);
    root.add(mesh);return mesh;
  }
  function pin(m,x,y,z,r,d,axis='x',n=12){
    const part=add(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z);
    if(axis==='x')part.rotation.z=-Math.PI/2;
    if(axis==='z')part.rotation.x=Math.PI/2;
    return part;
  }
  // Side rails flare both outwards and toward the ground. Shearing in
  // board space leaves square feet and horizontal mortises.
  const X=y=>.313-.051*y, Z=y=>.548-.284*y;
  let board=0;
  function block(m,x,y,z,w,h,d,r=0,s=0,a=0,vertical=false){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    const p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal;
    const v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),t=p.getY(i),l=p.getZ(i);
      if(m.map)uv.setXY(i,board*.293+(vertical?t:u)*1.16,board*.157+(vertical?u+l:t-l)*4.26);
      if(s||a){
        p.setXYZ(i,u-.051*s*t,t,l-.284*a*t);
        v.fromBufferAttribute(n,i);
        v.y+=s*.051*v.x+a*.284*v.z;
        v.normalize();n.setXYZ(i,v.x,v.y,v.z);
      }
    }
    board++;
    return add(g,m,x,y,z);
  }
  function surface(m,pts,place){
    const g=new THREE.ShapeGeometry(new THREE.Shape(pts.map(([u,v])=>new THREE.Vector2(u,v))));
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setXYZ(i,...place(p.getX(i),p.getY(i)));
    g.computeVertexNormals();
    m.side=THREE.DoubleSide;
    return add(g,m,0,0,0);
  }
  function rail(s,a,m,height,len,width,depth,inset=0){
    return block(m,s*X(height),height,a*(Z(height)+inset),width,len,depth,.005,s,a,true);
  }
  for(const s of [-1,1])for(const a of [-1,1]){
    rail(s,a,a===1?ashA:ashB,.868,1.651,.063,.108);
    rail(s,a,iron,.037,.074,.076,.122);
    rail(s,a,steel,.069,.031,.079,.124);
    rail(s,a,oxide,.107,.045,.065,.11);
    rail(s,a,iron,1.594,.147,.071,.119);
    for(const y of [.057,1.548,1.63]){
      pin(y<1?brass:nickel,s*(X(y)+.039),y,a*Z(y),.012,.012,'x',8);
    }
    // A short stained tenon sits in every mortise.
    const mortises=a===1?6:3;
    for(let j=0;j<mortises;j++){
      const y=a===1?.232+.243*j:.253+.577*j;
      block(tenon,s*(X(y)+.032),y,a*Z(y),.006,.029,.064,.003,s,a);
      pin(iron,s*(X(y)+.036),y,a*Z(y),.009,.004,'x',10);
      pin(brass,s*(X(y)+.04),y,a*Z(y),.006,.005,'x',6);
    }
    // Narrow checks and rubbed edge grain follow the rake of the wood.
    for(let j=0;j<6;j++){
      const h=.188+.2*j+.04*s, l=.068+.023*(j%4),u=(j%3-1)*.015;
      const fn=(u,y)=>[s*X(y)+u,y,a*(Z(y)+.0544)];
      surface(j%2?split:worn,[[u,h],[u+.0018,h+l*.32],[u+.0022,h+l],[u+.0034,h+l*.36]],fn);
    }
  }
  for(let j=0;j<6;j++){
    const y=.232+j*.243,z=Z(y),w=2*X(y)-.041;
    block(j%2?oak:ashA,0,y,z,w,.048,.158,.008);
    // Round nosing, heel marks and a dark anti-split cleat beneath each step.
    block(top,0,y+.001,z+.076,w-.012,.033,.012,.005);
    block(walnut,0,y-.031,z-.044,w-.023,.019,.03,.004);
    for(const s of [-1,1]){
      const x=s*(X(y)-.045);
      pin(iron,x,y+.024,z-.041,.007,.003,'y',8);
      pin(brass,x,y+.024,z+.042,.007,.003,'y',8);
      block(steel,s*(X(y)-.042),y-.043,z,.025,.042,.099,.004,s,1);
    }
    for(let i=0;i<3;i++){
      const u=(i-1)*.038+Math.sin(j*5)*.033;
      surface(i===2?split:worn,[[-.129,0],[-.023,.001],[.049,-.002],[.106,.002],[.03,.005],[-.069,.003]],(x,l)=>[x+.023*Math.cos(j+i),y+.0245,z+u+l]);
    }
  }
  // Three cross rails and a let-in diagonal brace stiffen the rear frame.
  for(let j=0;j<3;j++){
    const y=.253+j*.577;
    block(ashB,0,y,-Z(y),2*X(y)-.043,.075,.042,.007,0,-1);
  }
  for(const s of [-1,1]){
    const y=s===1?1.407:.253;
    pin(iron,s*(X(y)-.062),y,-Z(y)-.052,.019,.013,'z');
    pin(brass,s*(X(y)-.062),y,-Z(y)-.062,.012,.012,'z',6);
  }
  const rearA=new THREE.Vector3(-X(.253)+.064,.253,-Z(.253)-.034);
  const rearB=new THREE.Vector3(X(1.407)-.064,1.407,-Z(1.407)-.034);
  const axis=rearB.clone().sub(rearA),mid=rearA.clone().lerp(rearB,.5);
  const brace=block(walnut,mid.x,mid.y,mid.z,.054,axis.length()+.05,.028,.004,0,0,true);
  brace.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
  // Forged side plates, coach bolts and pivot washers.
  pin(iron,0,1.628,0,.027,.565,'x',18);
  for(const s of [-1,1]){
    const outline=[[-.16,1.677],[-.156,1.604],[-.14,1.543],[-.101,1.512],[-.054,1.528],[-.018,1.564],[.018,1.564],[.054,1.528],[.101,1.512],[.14,1.543],[.156,1.604],[.16,1.677]];
    const g=new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(v=>new THREE.Vector2(...v))),{depth:.011,bevelSize:.003,bevelThickness:.003,bevelSegments:1});
    add(g,steel,s*.268,0,0).rotation.y=s*Math.PI/2;
    for(const a of [-1,1]){
      pin(iron,s*.288,1.571,a*.103,.02,.026);
      pin(brass,s*.303,1.571,a*.103,.014,.014,'x',6);
    }
    pin(iron,s*.288,1.628,0,.052,.024,'x',20);
    pin(brass,s*.302,1.628,0,.037,.013,'x',20);
    pin(steel,s*.315,1.628,0,.023,.023,'x',6);
    pin(nickel,s*.328,1.628,0,.012,.007);
    // Paired safety chains, with alternating oval links and a shallow sag.
    const y=.859,x=s*(X(y)+.058),z=Z(y);
    for(const a of [-1,1]){
      pin(iron,x-s*.015,y,a*z,.031,.018);
      pin(brass,x-s*.004,y,a*z,.019,.017,'x',6);
      pin(steel,x+s*.007,y,a*z,.011,.023);
    }
    const path=u=>new THREE.Vector3(x,y-.081*(1-u*u),z*u);
    for(let i=0;i<17;i++){
      const u=i/8-1;
      const p=path(u);
      const tangent=path(u+.004).sub(path(u-.004)).normalize();
      const normal=new THREE.Vector3(i%2?.94:.16,.4,0);
      normal.addScaledVector(tangent,-normal.dot(tangent)).normalize();
      const ring=Array.from({length:12},(_,j)=>{
        const angle=j*Math.PI/6;
        return p.clone().addScaledVector(tangent,.026*Math.cos(angle)).addScaledVector(normal,.013*Math.sin(angle));
      });
      const curve=new THREE.CatmullRomCurve3(ring,true);
      add(new THREE.TubeGeometry(curve,12,.0045,6,true),i%2?steel:iron,0,0,0);
    }
  }
  // Overhanging two-board cap and paint from prior jobs.
  for(const a of [-1,1]){
    block(walnut,0,1.68,a*.081,.532,.049,.112,.006);
    block(top,0,1.724,a*.088,.607,.056,.174,.011);
    for(const s of [-1,1]){
      pin(steel,s*.232,1.752,a*.091,.015,.004,'y');
      pin(brass,s*.232,1.756,a*.091,.01,.005,'y',8);
      block(iron,s*.289,1.722,a*.11,.037,.046,.134,.006);
      pin(brass,s*.308,1.722,a*.105,.008,.005);
    }
  }
  for(const [s,h,m,scale] of [[-1,1.49,teal,.85],[1,1.49,mint,.43],[-1,1.027,ivory,.42],[1,.665,teal,.73],[-1,.643,teal,.38]]){
    const drops=[[-.027,0],[-.017,.009],[-.008,.002],[.012,.014],[.026,.002],[.025,-.045],[.018,-.034],[.014,-.072],[.009,-.068],[.006,-.027],[-.004,-.032],[-.009,-.119],[-.015,-.121],[-.018,-.032],[-.026,-.047]];
    surface(m,drops,(u,v)=>{const y=h+v*scale;return [s*X(y)+u,y,Z(y)+.0549]});
    for(const [u,v] of [[.011,-.098],[-.011,-.152],[.022,-.062]]){
      const y=h+v*scale;
      pin(m,s*X(y)+u,y,Z(y)+.0547,.0034,.0027,'z',7).rotation.x-=Math.atan(.284);
    }
  }
  const spill=[[-.18,.175],[-.179,.139],[-.168,.135],[-.162,.093],[-.14,.087],[-.138,.05],[-.109,.067],[-.103,.113],[-.072,.115],[-.074,.146],[-.056,.158],[-.065,.174]];
  surface(teal,spill,(x,z)=>[x,1.7526,z]);
  surface(teal,[[-.181,0],[-.063,0],[-.065,-.029],[-.078,-.022],[-.089,-.044],[-.112,-.031],[-.117,-.048],[-.141,-.046],[-.15,-.021],[-.176,-.026]],(x,y)=>[x,1.752+y,.1756]);
  for(const [x,z,r] of [[-.036,.089,.011],[-.059,.068,.006],[-.197,.084,.013],[.104,-.076,.019],[.132,-.047,.008]]){
    pin(x>0?ivory:teal,x,1.7529,z,r,.0016,'y',8);
  }
  const parts=new Map();
  for(const piece of root.children){
    const g=piece.geometry.index?piece.geometry.toNonIndexed():piece.geometry;
    piece.updateMatrix();
    if(!parts.has(piece.material))parts.set(piece.material,[]);
    parts.get(piece.material).push(g.applyMatrix4(piece.matrix));
  }
  root.clear();
  for(const [m,data] of parts)add(mergeGeometries(data,false),m,0,0,0).name=m.name;
  return root;
}
