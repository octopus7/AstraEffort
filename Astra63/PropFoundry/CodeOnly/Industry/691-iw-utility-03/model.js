import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x,y,z) => new THREE.Vector3(x,y,z);
const tau = Math.PI*2;
const metal = (name,color,roughness=.52,metalness=.58,options={}) =>
  new THREE.MeshStandardMaterial({name,color,roughness,metalness,...options});
function group(name){
  const p=new THREE.Group();
  p.name=name;
  return p;
}
function put(parent,mat,geo,x,y,z){
  const o=new THREE.Mesh(geo,mat);
  o.position.set(x,y,z);
  parent.add(o);
  return o;
}
function block(p,m,x,y,z,w,h,d,r=0){
  const geo=r?new RoundedBoxGeometry(w,h,d,1,Math.min(w*.485,h*.485,d*.485,r)):new THREE.BoxGeometry(w,h,d);
  return put(p,m,geo,x,y,z);
}
function drum(p,m,x,y,z,r,h,axis='y',n=12,tip=1){
  const o=put(p,m,new THREE.CylinderGeometry(r*tip,r,h,n),x,y,z);
  if(axis==='z')o.rotation.x=Math.PI/2;
  if(axis==='x')o.rotation.z=-Math.PI/2;
  return o;
}
function combine(parts,name,transform){
  const models=group(name),bins=new Map();
  parts.updateMatrixWorld(true);
  parts.traverse(item=>{
    if(!item.isMesh)return;
    const g=item.geometry.index?item.geometry.toNonIndexed():item.geometry.clone();
    g.applyMatrix4(item.matrixWorld);
    if(transform)g.applyMatrix4(transform);
    if(!bins.has(item.material))bins.set(item.material,[]);
    bins.get(item.material).push(g);
  });
  for(const [mat,geos] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;
    models.add(mesh);
  }
  return models;
}

export const view=[.58,.993,1];

// A buried three-core feeder joint, placed with its foot at Y=0. The access frame
// beds into paving up to Y=.48. The hinge line is fixed on the service side (-Z).
export function setState(root,active) {
  const lid=root.getObjectByName('Hinged street cover');
  if(lid)lid.rotation.x=active?0:-Math.PI*.604;
}
function casting(parent,mat,w,d,r,h,y,z,wall=0,b=.004){
  function outline(path,W,D,R){
    const x=W/2,t=D/2;
    path.moveTo(x-R,t);path.lineTo(-x+R,t);path.quadraticCurveTo(-x,t,-x,t-R);
    path.lineTo(-x,-t+R);path.quadraticCurveTo(-x,-t,-x+R,-t);
    path.lineTo(x-R,-t);path.quadraticCurveTo(x,-t,x,-t+R);
    path.lineTo(x,t-R);path.quadraticCurveTo(x,t,x-R,t);
    path.closePath();return path;
  }
  const path=outline(new THREE.Shape(),w,d,r);
  if(wall)path.holes.push(outline(new THREE.Path(),w-2*wall,d-2*wall,Math.max(.012,r-wall*.45)));
  const g=new THREE.ExtrudeGeometry(path,{depth:h,bevelSegments:1,bevelThickness:b,bevelSize:b,curveSegments:4});
  const mesh=put(parent,mat,g,0,y-h*.5,z);
  mesh.rotation.x=-Math.PI*.5;
  return mesh;
}
function wire(parent,mat,path,r,steps=13,sides=8){
  const c=new THREE.CatmullRomCurve3(path.map(x=>V(...x)));
  return put(parent,mat,new THREE.TubeGeometry(c,steps,r,sides,false),0,0,0);
}
function rib(parent,mat,a,b,w,h,r=0){
  const dx=b[0]-a[0],dz=b[2]-a[2];
  const m=block(parent,mat,(a[0]+b[0])*.5,a[1],(a[2]+b[2])*.5,Math.hypot(dx,dz),h,w,r);
  m.rotation.y=-Math.atan2(dz,dx);
  return m;
}

// Restrained casting grain and a few chips in the old green enamel.
function enamel(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  c.width=c.height=512;
  const ctx=c.getContext('2d');
  let seed=76103;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  ctx.fillStyle='#f6f6f2';ctx.fillRect(0,0,512,512);
  for(let i=0;i<212;i++){
    const x=rand()*512,z=rand()*512,r=9+rand()*43;
    const g=ctx.createRadialGradient(x,z,0,x,z,r);
    g.addColorStop(0,i%2?'#53575019':'#fffef434');g.addColorStop(1,'#99978800');
    ctx.fillStyle=g;ctx.fillRect(x-r,z-r,r*2,r*2);
  }
  for(let i=0;i<3800;i++){
    const x=rand()*512,z=rand()*512,r=.6+rand()**4*1.86;
    ctx.fillStyle=i%4?'#464a4427':'#ffffe885';
    ctx.fillRect(x,z,r,r*.77);
  }
  for(let i=0;i<48;i++){
    const x=rand()*512,y=rand()*512,l=2+rand()*10;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+l,y+l*.35);ctx.lineTo(x+l*.29,y+1.7);
    ctx.fillStyle=i%2?'#795d4255':'#ffffce80';ctx.fill();
  }
  const map=new THREE.CanvasTexture(c);
  map.name='Weathered enamel grain';map.anisotropy=4;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
  return map;
}
export function createProp() {
  const root=group('Subsurface feeder junction');
  const tray=group('Sealed cable housing');
  const leaf=group('Street hatch and cleats');
  const map=enamel();
  const green=metal('Bottle-green cast iron',0x295f5b,.53,.48,{map});
  const raised=metal('Weathered enamel edges',0x467b72,.49,.46,{map});
  const deep=metal('Oil-darkened iron',0x263637,.57,.58);
  const alloy=metal('Lead cable armour',0x616d72,.55,.54);
  const rust=metal('Red lead sealing cement',0x944932,.69,.17);
  const brass=metal('Tarnished gunmetal',0xb47a3d,.47,.65);
  const bright=metal('Burnished brass hardware',0xe1ad55,.4,.63);
  const copper=metal('Annealed copper links',0xcc7040,.43,.67);
  const steel=metal('Ground steel',0x9fa7a3,.48,.63);
  const white=metal('Ivory porcelain',0xe9dfba,.31,.052);
  const black=metal('Pitch and hard rubber',0x292c31,.82,.068);
  const brown=metal('Phenolic terminal carriers',0x6f3428,.54,.116);
  const fabric=[
    metal('Vermilion woven sleeve',0xbd3c29,.77,.06),
    metal('Unbleached cotton sleeve',0xdab074,.79,.046),
    metal('Indigo woven sleeve',0x365a70,.74,.05)
  ];
  const ochre=metal('Ochre vitreous enamel',0xf1b64b,.41,.14);

  function slotted(p,x,y,z,r,sign=1){
    drum(p,brass,x,y,z,r*1.17,.012,'y',12);
    drum(p,bright,x,y+sign*.011,z,r,.016,'y',12,.93);
    const o=block(p,deep,x,y+sign*.019,z,1.61*r,.0028,r*.191);
    o.rotation.y=x*3.91+z*2.42;
  }
  function bolt(p,x,y,z,axis,sign,r=.019){
    const n=axis==='x'?V(sign,0,0):axis==='y'?V(0,sign,0):V(0,0,sign);
    drum(p,deep,x,y,z,r*1.39,.008,axis,10);
    drum(p,brass,x+.006*n.x,y+.006*n.y,z+.006*n.z,r*1.13,.01,axis,10);
    drum(p,steel,x+.016*n.x,y+.016*n.y,z+.016*n.z,r*.825,.018,axis,6);
  }
  // Body, bolting pads, projecting curb and gasket.
  casting(tray,deep,1.035,.71,.075,.042,.027,0,0,.006);
  casting(tray,green,1.00,.676,.065,.366,.233,0,.045,.006);
  casting(tray,raised,1.022,.692,.063,.036,.083,0,.059);
  casting(tray,deep,1.051,.727,.068,.043,.389,0,.071);
  casting(tray,green,1.084,.768,.075,.053,.438,0,.084,.008);
  casting(tray,raised,1.08,.767,.076,.012,.463,0,.03,.003);
  casting(tray,brass,1.011,.703,.055,.009,.471,0,.012,.002);
  casting(tray,black,.976,.666,.055,.013,.472,0,.015,.002);
  casting(tray,black,.912,.599,.049,.024,.061,0,0,.003);

  for(const s of [-1,1]){
    for(const t of [-1,1]){
      // The bolt holes remain clear of the cable glands.
      const x=.43*s,z=.333*t;
      drum(tray,deep,x,.031,z,.07,.05,'y',16);
      drum(tray,alloy,x,.057,.369*t,.025,.012,'y',12);
      drum(tray,black,x,.066,.369*t,.014,.007,'y',12);
      block(tray,raised,.444*s,.232,.339*t,.051,.277,.047,.008);
      block(tray,green,.339*s,.23,.342*t,.089,.294,.057,.009);
      for(const y of [.139,.314])bolt(tray,.339*s,y,.373*t,'z',t,.021);
      block(tray,raised,.502*s,.233,.256*t,.04,.278,.047,.006);
      block(tray,brass,.323*s,.439,.385*t,.072,.026,.01,.003);
    }
  }
  // Front casting with two recessed ribs. The central stud is for protective bonding.
  for(const s of [-1,1]){
    for(const y of [.154,.294])block(tray,raised,.189*s,y,.341,.19,.026,.029,.007);
    block(tray,green,.221*s,.247,.352,.048,.232,.049,.008);
  }
  drum(tray,deep,0,.223,.351,.092,.045,'z',24);
  drum(tray,brass,0,.223,.378,.075,.025,'z',20);
  drum(tray,green,0,.223,.397,.063,.024,'z',20);
  drum(tray,bright,0,.223,.415,.037,.021,'z',6);
  drum(tray,copper,0,.223,.432,.021,.034,'z',12);
  // Cored rear boss carries a bolted blanking flange for a future branch.
  drum(tray,green,0,.232,-.371,.113,.089,'z',22);
  drum(tray,rust,0,.232,-.418,.135,.016,'z',22);
  drum(tray,deep,0,.232,-.439,.141,.029,'z',22);
  drum(tray,raised,0,.232,-.453,.091,.018,'z',22);
  for(let j=0;j<6;j++){
    const a=tau*j/6;
    bolt(tray,.113*Math.sin(a),.232+.113*Math.cos(a),-.454,'z',-1,.014);
  }

  // Two armoured cables. The cut ends retain the lead sheath, pitch, cloth and
  // stranded copper layers around each of the three conductors.
  for(const s of [-1,1]){
    const y=.226;
    const barrel=(m,x,r,l,n=20)=>drum(tray,m,s*x,y,0,r,l,'x',n);
    barrel(green,.512,.148,.079);barrel(deep,.542,.164,.044);
    barrel(rust,.569,.155,.018);barrel(raised,.591,.163,.037);
    barrel(green,.622,.105,.066);barrel(brass,.668,.111,.046,10);
    barrel(alloy,.7,.086,.035);barrel(black,.764,.076,.129);
    barrel(alloy,.808,.081,.043);barrel(deep,.831,.07,.009);
    for(let i=0;i<8;i++){
      const a=tau*(i+.5)/8;
      bolt(tray,s*.611,y+.134*Math.cos(a),.134*Math.sin(a),'x',s,.016);
    }
    for(let i=0;i<3;i++){
      const a=tau*i/3,Y=y+.035*Math.cos(a),Z=.035*Math.sin(a);
      drum(tray,fabric[i],s*.837,Y,Z,.026,.015,'x',12);
      drum(tray,copper,s*.847,Y,Z,.018,.013,'x',10);
      for(let j=0;j<6;j++)drum(tray,bright,s*.855,Y+.012*Math.cos(tau*j/6),Z+.012*Math.sin(tau*j/6),.0047,.007,'x',5);
    }
    barrel(deep,.44,.105,.043);barrel(brass,.411,.085,.032);barrel(black,.389,.071,.024);
    block(tray,brown,.148*s,.153,0,.158,.166,.514,.018);
    block(tray,deep,.148*s,.101,0,.186,.049,.551,.011);
    for(const z of [-.245,.245])slotted(tray,s*.148,.238,z,.015);
  }
  // Glazed porcelain bobbins isolate the three links from the metal casting.
  for(let j=0;j<3;j++){
    const z=(j-1)*.165;
    block(tray,copper,0,.338,z,.356,.031,.063,.009);
    for(const s of [-1,1]){
      const x=.148*s;
      drum(tray,brass,x,.239,z,.057,.025,'y',12);
      drum(tray,white,x,.267,z,.057,.046,'y',14,.712);
      drum(tray,white,x,.291,z,.067,.022,'y',16,.937);
      drum(tray,white,x,.307,z,.046,.024,'y',14);
      drum(tray,brass,x,.324,z,.057,.019,'y',14);
      drum(tray,bright,x,.358,z,.05,.014,'y',12);
      slotted(tray,x,.371,z,.032);
      wire(tray,fabric[j],[[.405*s,.235,.028*(j-1)],[.357*s,.253,z*.35],[.309*s,.321,z*.813],
        [.252*s,.348,z],[.181*s,.345,z]],.021,13);
      drum(tray,brass,.209*s,.345,z,.027,.051,'x',10);
      drum(tray,copper,.179*s,.345,z,.021,.035,'x',10);
    }
  }
  // The cover and its pintle rotate as one. The two outer hinge knuckles
  // remain bolted to the frame while the central knuckle turns on the pin.
  const pivotY=.521,pivotZ=-.401,mid=.401;
  for(const s of [-1,1]){
    const x=.317*s;
    block(tray,green,x,.459,-.4,.198,.053,.096,.009);
    drum(tray,alloy,x,pivotY,pivotZ,.021,.238,'x',14);
    for(const d of [-1,1]){
      drum(tray,green,x+.077*d,pivotY,pivotZ,.044,.051,'x',16);
      drum(tray,bright,x+.111*d,pivotY,pivotZ,.029,.016,'x',12);
    }
    drum(leaf,brass,x,0,0,.045,.099,'x',16);
    block(leaf,raised,x,-.003,.062,.1,.055,.102,.012);
  }
  casting(leaf,green,1.078,.748,.074,.041,-.013,mid,0,.007);

  casting(leaf,raised,1.044,.719,.061,.011,.018,mid,.028,.005);
  casting(leaf,deep,.924,.607,.042,.009,-.042,mid,.025,.004);
  casting(leaf,raised,.851,.544,.051,.013,-.044,mid,.015,.003);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      rib(leaf,raised,[s*.116,-.062,mid+t*.097],[s*.398,-.062,mid+t*.242],.033,.052,.008);
      drum(leaf,deep,s*.349,-.066,mid+.217*t,.042,.054,'y',12);
      slotted(leaf,s*.349,-.096,mid+.217*t,.021,-1);
      // Countersunk locking dogs.
      drum(leaf,deep,.455*s,.019,mid+.271*t,.041,.013,'y',16);
      slotted(leaf,.455*s,.021,mid+.271*t,.025);
    }
    for(const z of [-.06,0,.06]){
      block(leaf,raised,.295*s,-.052,mid+z,.208,.023,.024,.005);
    }
    block(leaf,deep,.244*s,.012,mid+.292,.135,.013,.036,.006);
    block(leaf,alloy,.244*s,.022,mid+.307,.128,.017,.013,.005);
  }

  // Electrical warning cast into both faces. Opposite extrusions keep the flash
  // upright on the pavement and when the service cover has swung clear.
  for(const t of [-1,1]){
    const medallion=group('Electrical warning');
    leaf.add(medallion);
    if(t===1){medallion.scale.y=.241;medallion.position.y=.012;}
    const depth=t<0?-.061:.017;
    const radius=t<0?.185:.147;
    drum(medallion,deep,0,depth,mid,radius,.055,'y',32);
    drum(medallion,brass,0,depth+t*.028,mid,radius*.931,.018,'y',32);
    drum(medallion,t<0?white:raised,0,depth+t*.037,mid,radius*.837,.014,'y',32);
    drum(medallion,deep,0,depth+t*.045,mid,radius*.726,.011,'y',32);
    const flash=new THREE.Shape();
    const k=radius*.67;
    for(const [i,[x,y]] of [[.025,.94],[-.516,-.105],[-.104,-.105],[-.344,-.96],[.533,.154],[.107,.154],[.469,.94]].entries()){
      if(!i)flash.moveTo(x*k,y*k);else flash.lineTo(x*k,y*k);
    }
    flash.closePath();
    const geo=new THREE.ExtrudeGeometry(flash,{depth:.011,bevelSegments:1,bevelThickness:.002,bevelSize:.0025});
    const boltMark=put(medallion,t<0?ochre:bright,geo,0,depth+t*.052,mid);
    boltMark.rotation.x=-t*Math.PI/2;
  }
  // Shallow, rounded diamond tread on the walking face.
  const rows=[];
  for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++){
    const x=i*.068,z=j*.068;
    if(Math.hypot(x,z)<.177||Math.abs(x)>.376&&Math.abs(z)>.211||z>.239&&Math.abs(Math.abs(x)-.244)<.116)continue;
    const a=(i+j)%2?-.785398:.785398;
    const ring=[[-.035,0],[-.012,-.009],[.012,-.009],[.035,0],[.012,.009],[-.012,.009]];
    const pts=ring.map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),.014,mid+z+u*Math.sin(a)+v*Math.cos(a)]);
    for(let l=0;l<6;l++)rows.push(x,.027,mid+z,...pts[(l+1)%6],...pts[l]);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(rows,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(rows.filter((_,i)=>i%3!==1),2));
  g.computeVertexNormals();
  put(leaf,raised,g,0,0,0);

  const lid=combine(leaf,'Hinged street cover');
  lid.position.set(0,pivotY,pivotZ);
  root.add(combine(tray,'Buried three-phase feeder box'),lid);
  setState(root,false);
  return root;
}
