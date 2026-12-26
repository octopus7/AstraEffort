import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const Y=vec(0,1,0), Z=vec(0,0,1);
const alongZ=new THREE.Quaternion().setFromAxisAngle(vec(1,0,0),Math.PI/2);

function workshop(name) {
  const root=new THREE.Group();
  root.name=name;
  const batches=new Map();
  function surface(name,color,metalness=.48,roughness=.52){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true});
  }
  function add(m,g,p,q=null,tint=1,parent=root){
    if(g.index)g=g.toNonIndexed();
    if(!g.attributes.normal)g.computeVertexNormals();
    if(q)g.applyQuaternion(q);
    g.translate(...p);
    const v=g.attributes.position,n=g.attributes.normal,c=[];
    for(let i=0;i<v.count;i++){
      const x=v.getX(i), y=v.getY(i), z=v.getZ(i);
      const cloud=Math.sin(17*y+3*x+13*z)*Math.cos(19*x-9*y+5*z);
      const age=Math.sin(x*93+5*y-26*z)*Math.cos(17*y+z*69);
      const f=tint*(.965+.074*cloud+.044*age+.096*n.getY(i));
      c.push(f*(1+.027*age),f,f*(1-.021*age));
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    if(!batches.has(parent))batches.set(parent,new Map());
    const materials=batches.get(parent);
    if(!materials.has(m))materials.set(m,[]);
    materials.get(m).push(g);
  }
  function block(m,p,size,r=.003,q=null,parent=root){
    add(m,new RoundedBoxGeometry(...size,1,r),p,q,1,parent);
  }
  function rod(m,start,end,r,count=12,r2=r,parent=root){
    const a=vec(...start), b=vec(...end), d=b.clone().sub(a);
    const q=new THREE.Quaternion().setFromUnitVectors(Y,d.clone().normalize());
    add(m,new THREE.CylinderGeometry(r2,r,d.length(),count),[...a.lerp(b,.5)],q,1,parent);
  }
  // Build hollow fittings as revolved sections. Arc length gives V its proper
  // proportions across the bead, the fillet and the straight part of the collar.
  function turned(m,p,profile,count=32,q=null,tint=1,parent=root) {
    const curve=profile.map(([r,y])=>new THREE.Vector2(r,y));
    const geo=new THREE.LatheGeometry(curve,count);
    const v=geo.attributes.uv, acc=[0];
    for(let i=1;i<curve.length;i++)acc.push(acc[i-1]+curve[i].distanceTo(curve[i-1]));
    for(let i=0;i<v.count;i++)v.setY(i,acc[i%curve.length]/acc[acc.length-1]);
    add(m,geo,p,q,tint,parent);
  }
  function finish(){
    for(const [group,materials] of batches)for(const [mat,list] of materials){
      const mesh=new THREE.Mesh(mergeGeometries(list),mat);
      mesh.name=mat.name;
      group.add(mesh);
    }
    return root;
  }
  return {root,surface,add,rod,block,turned,finish};
}

export const view=[.44,.241,1];

// Portable permanent-way stop target. The normal aspect faces the track (+Z).
// The top spindle turns in the fixed bronze seat to withdraw the signal.
export function setState(root,active){
  const head=root.getObjectByName('Quarter-turn target spindle');
  head.rotation.y=active ? -Math.PI/2 : 0;
}

export function createProp(){
  const {root,surface,add,rod,block,turned,finish}=workshop('Permanent way · portable stop disc');
  const black=surface('Oiled blue steel',0x263a41,.58,.53),
        green=surface('Bottle green chassis enamel',0x285552,.36,.44),
        edge=surface('Polished frame edges',0x527779,.48,.46),
        red=surface('Signal vermilion enamel',0xcb3526,.16,.46),
        redEdge=surface('Weathered scarlet folds',0x9b2d1d,.31,.55),
        cream=surface('Ivory sighting border',0xecd6a5,.18,.55),
        brass=surface('Worn brass spindle and fasteners',0xd49a4d,.64,.39),
        rust=surface('Red lead undercoat',0x9e492e,.43,.61),
        oak=surface('Oiled ash legs',0xbd7940,.07,.71),
        silver=surface('Steel cotter pins',0xa7afa7,.62,.46);
  const sides=[-1,1], footRad=.395, axle=.723;
  const head=new THREE.Group();
  head.name='Quarter-turn target spindle';
  head.position.set(0,axle,0);
  root.add(head);
  const flat=(m,y,list,n=24)=>turned(m,[0,y,0],list,n);
  // Bolted spreaders, protected ash legs and broad iron feet for loose ballast.
  for(let i=0;i<3;i++){
    const a=.15+i*Math.PI*2/3+Math.PI/3, sn=Math.sin(a),cs=Math.cos(a);
    const orient=new THREE.Quaternion().setFromAxisAngle(Y,a);
    const p=(r,h,u=0)=>[sn*r+cs*u,h,cs*r-sn*u];
    const slab=(m,r,y,w,h,d,b=.005)=>block(m,p(r,y),[w,h,d],b,orient);
    const beam=(m,r,y,R,H,w,d,b=.004)=>{
      const q=orient.clone().multiply(new THREE.Quaternion().setFromAxisAngle(vec(1,0,0),Math.atan2(R-r,H-y)));
      block(m,p((r+R)/2,(y+H)/2),[w,Math.hypot(R-r,H-y),d],b,q);
    };
    slab(black,footRad,.018,.117,.036,.141,.009);
    slab(edge,footRad,.036,.105,.016,.124);
    slab(black,footRad,.059,.098,.048,.096,.006);
    for(const s of sides)rod(silver,p(footRad+s*.052,.043),p(footRad+s*.052,.051),.012,6);
    beam(oak,.39,.067,.067,.493,.066,.083,.007);
    beam(green,.4,.054,.317,.163,.076,.096,.005);
    beam(brass,.323,.153,.309,.171,.08,.1,.003);
    beam(green,.142,.395,.06,.503,.079,.101,.006);
    beam(rust,.153,.38,.139,.398,.082,.104,.003);
    beam(black,.049,.215,.257,.23,.031,.033);
    beam(black,.279,.212,.224,.284,.074,.095);
    beam(cream,.228,.279,.204,.311,.068,.087,.003);
    for(const [r,h] of [[.377,.085],[.251,.247],[.093,.46]]){
      for(const s of sides) {
        rod(black,p(r,h,s*.036),p(r,h,s*.045),.021,12);
        rod(brass,p(r,h,s*.044),p(r,h,s*.054),.014,6,.012);
      }
    }
    // Paired hinge cheeks bolted into the hub flange.
    for(const s of sides){
      block(green,p(.069,.468,s*.048),[.018,.112,.104],.006,orient);
      rod(brass,p(.076,.475,.055*s),p(.076,.475,.068*s),.019,6,.017);
    }
  }
  rod(black,[0,.145,0],[0,.702,0],.038,16);
  flat(green,.218,[[.034,-.041],[.059,-.03],[.064,-.02],[.064,.016],[.061,.023],[.037,.034]]);
  flat(brass,.208,[[.063,-.006],[.067,-.004],[.067,.005],[.063,.008]]);
  flat(green,.477,[[.035,-.071],[.073,-.043],[.086,-.025],[.086,.03],[.099,.04],
    [.099,.064],[.09,.07],[.055,.078],[.037,.08]]);
  flat(edge,.532,[[.096,-.008],[.1,-.005],[.1,.006],[.097,.009]]);
  rod(cream,[0,.548,0],[0,.69,0],.054,24,.047);
  flat(rust,.58,[[.051,-.016],[.055,-.015],[.055,.016],[.051,.016]]);
  flat(black,.678,[[.041,-.025],[.063,-.019],[.067,-.011],[.067,.019],[.063,.024],[.039,.024]]);
  flat(brass,.706,[[.034,-.011],[.057,-.011],[.061,-.005],[.061,.011],[.057,.016],[.034,.016]]);
  // Locking sleeve with a transverse tommy bar.
  rod(black,[.043,.676,0],[.09,.676,0],.022);
  rod(brass,[.088,.676,0],[.124,.676,0],.016,10);
  rod(brass,[.119,.618,0],[.119,.733,0],.008,10);
  for(const h of [.612,.727])rod(black,[.119,h,0],[.119,h+.012,0],.013);

  const CY=.58;
  const ring=(m,profile,count=64)=>turned(m,[0,CY,0],profile,count,alongZ,1,head);
  const box=(m,x,y,z,w,h,d,b=.004)=>block(m,[x,y,z],[w,h,d],b,null,head);
  const pin=(m,a,b,r,n=12,k=r)=>rod(m,a,b,r,n,k,head);
  // Continuous mast, two back saddles and a hand grip. All travel with the disc.
  pin(black,[0,-.032,0],[0,.934,0],.034,20);
  pin(green,[0,.028,0],[0,.898,0],.041,16,.037);
  pin(brass,[0,.921,0],[0,.941,0],.038,16,.031);
  for(const [h,m,r] of [[.015,edge,.051],[.053,brass,.044],[.119,cream,.042],[.149,redEdge,.043]]){
    pin(m,[0,h-.014,0],[0,h+.014,0],r,16);
  }
  for(const s of sides){
    const h=CY+s*.178;
    box(green,0,h,.047,.566,.066,.036,.009);
    box(edge,0,h-.027,.038,.5,.013,.018,.003);
    box(black,0,h,-.004,.148,.091,.093,.011);
    box(green,0,h,-.044,.154,.064,.03,.006);
    for(const t of sides){
      pin(brass,[t*.056,h,-.056],[t*.056,h,-.074],.014,6,.012);
      pin(black,[t*.223,h,.024],[t*.223,h,.07],.02);
      pin(brass,[t*.223,h,.015],[t*.223,h,.027],.014,6);
    }
  }
  // A bent handle lets a worker turn the board without touching the painted face.
  for(const h of [.267,.474]){
    pin(black,[.024,h,0],[.148,h,0],.017);
    pin(brass,[.144,h-.018,0],[.144,h+.018,0],.022);
  }
  pin(oak,[.144,.277,0],[.144,.462,0],.022,16);
  // Pressed target with turned-over edge, narrow ivory sighting border
  // and an unlettered red stop face, visible from a long way down the line.
  pin(green,[0,CY,.06],[0,CY,.08],.385,72);
  ring(black,[[.369,.06],[.376,.056],[.385,.056],[.391,.059],[.394,.065],
    [.394,.083],[.39,.09],[.383,.092],[.373,.089],[.369,.08]],72);
  ring(edge,[[.39,.085],[.391,.089],[.389,.093],[.384,.095],[.38,.095],[.378,.09]],72);
  ring(cream,[[.324,.077],[.376,.077],[.38,.081],[.38,.09],[.376,.095],
    [.334,.095],[.328,.093],[.324,.088],[.324,.077]],72);
  ring(redEdge,[[.318,.078],[.33,.078],[.332,.086],[.332,.093],[.33,.097],[.324,.099],[.315,.097]],72);
  // A gently pressed, slightly convex enamel face with a planar paint UV.
  const positions=[],normals=[],uv=[],faces=[];
  const R=.326, steps=72, rings=12;
  for(let i=0;i<=rings;i++){
    const r=R*i/rings;
    for(let j=0;j<(i===0?1:steps);j++){
      const a=Math.PI*2*j/steps, x=r*Math.cos(a),y=r*Math.sin(a);
      positions.push(x,y,.098+.009*(1-r*r/(R*R)));
      normals.push(...vec(.018*x/(R*R),.018*y/(R*R),1).normalize());
      uv.push(.5+.5*x/R,.5+.5*y/R);
      if(i>0){
        const a0=(i-1)*steps+1+j,b0=(i-1)*steps+1+(j+1)%steps;
        if(i===1)faces.push(0,a0,b0);
        else faces.push(a0-steps,a0,b0,a0-steps,b0,b0-steps);
      }
    }
  }
  const face=new THREE.BufferGeometry();
  face.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  face.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  face.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  face.setIndex(faces);
  add(red,face,[0,CY,0],null,1,head);
  for(const s of sides)for(const t of sides){
    const x=t*.223,y=CY+s*.178;
    pin(redEdge,[x,y,.099],[x,y,.103],.017,14);
    pin(brass,[x,y,.102],[x,y,.109],.011,10,.007);
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,x=.357*Math.cos(a),y=CY+.357*Math.sin(a);
    pin(black,[x,y,.094],[x,y,.098],.009,12);
    pin(brass,[x,y,.097],[x,y,.101],.006,8,.004);
    pin(black,[x,y,.054],[x,y,.063],.012,10);
  }
  return finish();
}
