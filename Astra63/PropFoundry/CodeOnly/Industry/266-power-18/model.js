import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi=Math.PI, tau=2*pi, X=[0,0,-pi/2], Z=[pi/2,0,0];
const v=p=>new THREE.Vector3(...p);
const metal=(name,color,m=.56,r=.34)=>new THREE.MeshStandardMaterial({name,color,metalness:m,roughness:r});

export function createProp(){
  const out=new THREE.Group(), batches=new Map();
  function put(g,m,pos,rot){
    if(rot) g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(...pos).scale(.001,.001,.001);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function turn(m,pos,profile,axis=null,n=28){
    put(new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n),m,pos,axis);
  }
  function cyl(m,pos,r,h,axis=null,n=16){
    put(new THREE.CylinderGeometry(r,r,h,n),m,pos,axis);
  }
  function collar(m,pos,r,h,axis=null,n=20,b=Math.min(h*.2,r*.09)){
    const a=h*.5;
    turn(m,pos,[[0,-a],[r-b,-a],[r,b-a],[r,a-b],[r-b,a],[0,a]],axis,n);
  }
  function rim(m,pos,outer,inner,h,axis=null,n=28,b=Math.min(h*.24,(outer-inner)*.22)){
    const a=h*.5;
    turn(m,pos,[[inner,-a],[outer-b,-a],[outer,b-a],[outer,a-b],[outer-b,a],[inner,a],[inner,-a]],axis,n);
  }
  function plate(m,pos,shape,thick,b,rot){
    const g=new THREE.ExtrudeGeometry(shape,{depth:thick-2*b,bevelEnabled:b>0,bevelSegments:1,bevelThickness:b,bevelSize:b,curveSegments:4});
    put(g.translate(0,0,b-thick/2),m,pos,rot);
  }
  function slab(m,pos,w,h,d,r,b,rot){
    const a=w/2-b,c=h/2-b,s=new THREE.Shape();
    r=Math.min(a,c,r);
    s.moveTo(-a+r,-c);s.lineTo(a-r,-c);s.quadraticCurveTo(a,-c,a,r-c);
    s.lineTo(a,c-r);s.quadraticCurveTo(a,c,a-r,c);s.lineTo(r-a,c);
    s.quadraticCurveTo(-a,c,-a,c-r);s.lineTo(-a,r-c);s.quadraticCurveTo(-a,-c,r-a,-c);
    plate(m,pos,s,d,b,rot);
  }
  function lead(m,r,...pts){
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v)),pts.length*3,r,7),m,[0,0,0]);
  }

  out.name='Oil cooled distribution transformer';
  const body=metal('Slate blue tank enamel',0x42657a,.43,.37);
  const lip=metal('Worn seam enamel',0x6a8d9c,.44,.365);
  const deep=metal('Prussian blue iron',0x2b455a,.5,.435);
  const pipe=metal('Painted cooling tubes',0x507687,.44,.335);
  const iron=metal('Galvanised cover bolts',0xa4b0af,.72,.34);
  const raw=metal('Dark wrought steel',0x455359,.64,.39);
  const black=metal('Rubber and tar seals',0x292831,.1,.58);
  const brass=metal('Turned yellow brass',0xe1a94f,.72,.3);
  const old=metal('Aged bronze collars',0x9d663c,.65,.38);
  const brown=metal('Chestnut glazed porcelain',0x804032,.22,.225);
  const cream=metal('Ivory porcelain',0xf3deb0,.08,.245);
  const red=metal('Vermilion valve wheel',0xb93b24,.42,.32);
  const amber=metal('Oil in sight glass',0xe37f22,.24,.19);
  // Two mounting channels and the folded lower lip of the tank.
  for(const s of [-1,1]){
    const x=280*s;
    slab(deep,[x,9,0],171,853,18,18,3,Z);
    slab(body,[x,72,0],170,727,19,15,3,Z);
    slab(body,[x,41,0],35,717,57,8,3,Z);
    for(const t of [-1,1]){
      cyl(raw,[x,21,t*383],26,10);
      cyl(iron,[x,34,t*383],19,19,null,6);
      cyl(raw,[x,45,t*383],11,6);
    }
  }
  slab(deep,[0,97,0],939,679,40,109,7,Z);
  slab(lip,[0,120,0],919,659,25,105,4,Z);
  slab(body,[0,543,0],888,628,850,89,12,Z);
  for(const y of [185,889]){
    slab(deep,[0,y,0],899,639,24,103,4,Z);
    slab(lip,[0,y,0],902,642,9,103,2,Z);
  }
  // Thermosiphon return pipes with sweeps, swaged throats, and retaining straps.
  function radiator(i,j,offsets){
    const D=i?444:314;
    const p=(r,y,u)=>[i?i*(D+r):u,y,j?j*(D+r):u];
    const ax=i?X:Z;
    for(const u of offsets){
      const path=new THREE.CurvePath();
      const segment=(...a)=>path.add(new THREE.LineCurve3(...a.map(v)));
      const arc=(...a)=>path.add(new THREE.QuadraticBezierCurve3(...a.map(v)));
      segment(p(-8,823,u),p(62,823,u));
      arc(p(62,823,u),p(120,823,u),p(120,765,u));
      segment(p(120,765,u),p(120,306,u));
      arc(p(120,306,u),p(120,248,u),p(62,248,u));
      segment(p(62,248,u),p(-8,248,u));
      // Subdivide the bends only. Each straight run needs just two rings.
      const stops=[0,1,5,6,10,11];
      function sample(t,out,tangent){
        const u=t*11;
        const k=stops.findIndex(a=>a>=u && a>0)-1;
        const f=(u-stops[k])/(stops[k+1]-stops[k]);
        return tangent?path.curves[k].getTangent(f,out):path.curves[k].getPoint(f,out);
      }
      path.getPointAt=(t,out)=>sample(t,out,false);
      path.getTangentAt=(t,out)=>sample(t,out,true);
      put(new THREE.TubeGeometry(path,11,25,10),pipe,[0,0,0]);
      for(const y of [248,823]){
        cyl(deep,p(10,y,u),34,24,ax,10);
        cyl(lip,p(25,y,u),29,9,ax,10);
      }
    }
    const mid=(offsets[0]+offsets.at(-1))*.5,len=offsets.at(-1)-offsets[0]+60;
    slab(deep,p(144,528,mid),len,37,12,10,3,i?[0,pi/2,0]:null);
    for(const u of [offsets[0],offsets.at(-1)]){
      cyl(old,p(152,528,u),12,7,ax,10);
      cyl(iron,p(159,528,u),8.5,9,ax,6);
    }
  }
  for(const s of [-1,1]){
    radiator(s,0,[-156,-78,0,78,156]);
    radiator(0,1,[s*155,s*233,s*311].sort((a,b)=>a-b));
  }
  radiator(0,-1,[-312,-234,-156,-78,0,78,156,234,312]);
  // Oil level column. Clamping nuts, protective rails and a pair of limit indices.
  slab(deep,[0,579,322],153,455,34,55,6);
  slab(lip,[0,579,341],127,421,17,48,4);
  slab(raw,[0,579,352],96,393,14,43,3);
  slab(cream,[0,579,361],71,296,8,14,2);
  cyl(cream,[0,575,386],15,244);
  cyl(amber,[0,539,386],16,169);
  for(const s of [-1,1]){
    cyl(brass,[s*29,575,390],5.5,268,null,10);
    for(let k=0;k<4;k++)slab(raw,[s*25,510+k*45,366],13,4,3,1,.5);
    const y=575+s*143;
    cyl(old,[0,y,371],32,61,Z,16);
    cyl(brass,[0,y,406],27,17,Z,8);
    cyl(raw,[0,y,417],13,7,Z,6);
    cyl(brass,[0,y-s*24,385],24,27,null,16);
    cyl(iron,[0,579+s*180,364],10,10,Z,6);
  }
  // Tapped drain valve, spoke handwheel and hex outlet cap.
  cyl(old,[-48,257,354],42,99,Z);
  cyl(brass,[-48,257,417],30,62,Z,8);
  cyl(old,[-48,217,415],20,68);
  cyl(brass,[-48,183,415],26,24,null,6);
  cyl(raw,[-48,257,467],10,52,Z);
  put(new THREE.TorusGeometry(46,6,7,24),red,[-48,257,490]);
  for(let k=0;k<3;k++){
    const a=tau*k/3;
    put(new THREE.BoxGeometry(43,8,8),red,[-48+23*Math.cos(a),257+23*Math.sin(a),490],[0,0,a]);
  }
  cyl(red,[-48,257,490],16,19,Z);
  cyl(iron,[-48,257,502],9,10,Z,6);
  // Bolted, gasketed removable lid.
  slab(deep,[0,947,0],976,716,42,116,9,Z);
  slab(black,[0,969,0],965,705,14,114,3,Z);
  slab(lip,[0,995,0],980,720,43,115,8,Z);
  slab(body,[0,1014,0],899,643,27,99,7,Z);
  for(const s of [-1,1]){
    for(const x of [-372,-188,0,188,372])cyl(iron,[x,1024,s*325],17,18,null,6);
    for(const z of [-201,0,201])cyl(iron,[s*457,1024,z],17,18,null,6);
    // Lifting ears are solid lugs with true bores.
    const ear=new THREE.Shape();
    ear.moveTo(-65,0);ear.lineTo(-47,59);ear.absarc(0,59,47,pi,0,true);ear.lineTo(65,0);ear.closePath();
    const hole=new THREE.Path();hole.absarc(0,59,26,0,tau);ear.holes.push(hole);
    slab(deep,[386*s,1033,0],73,158,21,19,3,Z);
    plate(pipe,[386*s,1039,0],ear,36,4,[0,pi/2,0]);
  }
  // Glazed rain skirts. Tall primary and short secondary bushings.
  function bushing(x,z,high){
    const h=high?62:43, count=high?4:2, radius=high?86:63;
    cyl(black,[x,1030,z],radius+5,13);
    collar(raw,[x,1043,z],radius+9,23,null,22);
    for(const s of [-1,1])cyl(iron,[x+s*(radius-2),1059,z],10,13,null,6);
    cyl(old,[x,1064,z],radius*.76,27,null,20);
    const pos=[x,1075,z],r=radius;
    const profile=[[0,-7],[r*.57,-7],[r*.57,17]];
    for(let k=0;k<count;k++){
      const a=17+k*h;
      profile.push([r*.96,a-5],[r,a+2],[r*.99,a+8],[r*.9,a+13],[r*.55,a+h*.64],[r*.48,a+h*.77],[r*.48,a+h]);
    }
    const t=count*h+16;
    profile.push([r*.57,t+5],[r*.57,t+22],[r*.48,t+28],[0,t+28]);
    turn(high?brown:cream,pos,profile,null,24);
    const y=1075+t+27;
    collar(old,[x,y,z],r*.46,17,null,16);
    cyl(brass,[x,y+18,z],r*.29,31,null,8);
    if(high){
      // Ring lug with an open cable passage and a threaded locking screw.
      rim(brass,[x,y+54,z],32,15,31,Z,20,3);
      cyl(old,[x,y+83,z],9,19);
      cyl(iron,[x,y+94,z],14,12,null,6);
    } else {
      cyl(iron,[x,y+41,z],12,34);
      cyl(brass,[x,y+49,z],21,16,null,6);
    }
  }
  for(const s of [-1,1])bushing(s*203,-127,true);
  for(const x of [-216,0,216])bushing(x,134,false);
  collar(deep,[0,1041,-207],74,34);
  collar(old,[0,1061,-207],57,22);
  cyl(brass,[0,1080,-207],49,23,null,8);
  cyl(old,[0,1094,-207],22,8,null,6);
  for(const [mat,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=mat.name;
    out.add(mesh);
  }
  return out;
}

export const view=[.69,.51,1];
