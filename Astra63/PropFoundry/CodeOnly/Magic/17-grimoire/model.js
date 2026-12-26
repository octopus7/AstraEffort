import * as THREE from 'three';
import { manuscript, tooling } from './illumination.js';

const PI=Math.PI, TAU=2*PI, {sin,cos,abs,pow,exp}=Math;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const angle=.158;
export const view = [.365,1.57,1];

function child(parent,name) {
  const g=new THREE.Group();
  g.name=name; parent.add(g); return g;
}

function mesh(parent,geo,mat,x=0,y=0,z=0) {
  const m=new THREE.Mesh(geo,mat);
  m.position.set(x,y,z); m.name=mat.name;
  parent.add(m); return m;
}
function material(name,color,roughness=.65,metalness=0,options={}) {
  return new THREE.MeshStandardMaterial({name,color,roughness,metalness,...options});
}

function grid(parent,nu,nv,point,mat,reverse=false,shade=null,flipU=false) {
  const pos=[],uv=[],faces=[],col=[];
  for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) {
    const u=i/nu,v=j/nv,p=point(u,v,i,j);
    pos.push(p.x,p.y,p.z);
    uv.push(flipU?1-u:u,1-v);
    if (shade) {
      const tint=shade(u,v,i,j);
      col.push(tint.r,tint.g,tint.b);
    }
    if(i<nu&&j<nv) {
      const a=j*(nu+1)+i,b=a+1,c=b+nu,d=c+1;
      if(reverse) faces.push(a,c,b,b,c,d);
      else faces.push(a,b,c,b,d,c);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  if(shade) geometry.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  geometry.setIndex(faces); geometry.computeVertexNormals();
  return mesh(parent,geometry,mat);
}

// Cut metalwork from a drawn profile on the XZ plane.
function plate(g,profile,y,d,b,mat) {
  const outline=new THREE.Shape(profile.map(([x,z])=>new THREE.Vector2(x,-z)));
  const geo=new THREE.ExtrudeGeometry(outline,{
    depth:d,steps:1,bevelEnabled:b>0,bevelSegments:2,bevelThickness:b,bevelSize:b,curveSegments:2
  });
  geo.rotateX(-PI/2);
  return mesh(g,geo,mat,0,y,0);
}
function cyl(g,p,q,r,m,n=16) {
  const delta=q.clone().sub(p), mid=q.clone().add(p).multiplyScalar(.5);
  const o=mesh(g,new THREE.CylinderGeometry(r,r,delta.length(),n),m,mid.x,mid.y,mid.z);
  o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());
  return o;
}
function cab(g,x,y,z,w,h,d,m) {
  const o=mesh(g,new THREE.SphereGeometry(1,10,6),m,x,y,z);
  o.scale.set(w,h,d); return o;
}
function rail(g,pts,r,m,n=20) {
  return mesh(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n,r,6,false),m);
}
function ring(g,x,y,z,r,t,m,n=24) {
  return mesh(g,new THREE.TorusGeometry(r,t,6,n),m,x,y,z);
}

function jewel(g,p,w,d,h,M,flipped=false) {
  const mount=child(g,'Rose-cut garnet in a chased bezel');
  mount.position.copy(p);
  if(flipped) mount.rotation.x=PI;
  const rim=ring(mount,0,.035,0,1,.118,M.light,12);
  rim.scale.set(w,d,Math.min(w,d)); rim.rotation.x=-PI/2;
  cab(mount,0,0,0,w*1.09,.15,d*1.09,M.bronze);
  const layer=[[1,0],[.91,.34],[.5,.88],[.28,1]];
  const gem=grid(mount,10,3,(u,v,i,j)=>{
    const [r,y]=layer[j],a=u*TAU+(j%2)*PI/10;
    return V(w*r*cos(a),h*y,d*r*sin(a));
  },M.ruby,true,(u,v,i,j)=>new THREE.Color(
    ['#701332','#e21342','#ff3450','#ff6574'][j]
  ).multiplyScalar(.82+.28*sin(4*PI*u+v*7)));
  gem.geometry=gem.geometry.toNonIndexed();
  gem.geometry.computeVertexNormals();
  const table=Array.from({length:10},(_,i)=>[w*.28*cos((i+.5)*TAU/10),d*.28*sin((i+.5)*TAU/10)]);
  plate(mount,table,h-.014,.014,0,M.crystal);
}

function cover(g,s,M) {
  const board=child(g,s===1?'Lower board':'Upper board');
  if(s<0) board.rotation.y=PI;
  board.rotateZ(angle);
  function boardProfile(margin) {
    const a=1.21+margin,b=24.78-margin,c=16.53-margin;
    return [[a,-c+.5],[a+.5,-c],[b-.88,-c],[b,-c+.88],[b,c-.88],[b-.88,c],[a+.5,c],[a,c-.5]];
  }
  plate(board,boardProfile(0),-.97,1.03,.225,M.hide);
  plate(board,boardProfile(-.195),-.505,.082,.06,M.bronze);
  plate(board,boardProfile(.09),.28,.045,.08,M.inner);
  plate(board,boardProfile(.29),-1.234,.043,.055,M.bronze);
  plate(board,boardProfile(.48),-1.305,.069,.055,M.hide);

  const goldStamp=material('Gilded wyvern binding',0xffffff,.55,.15,{map:tooling(s<0)});
  grid(board,1,1,(u,v)=>V(2.13+21.86*u,-1.369,31.42*(v-.5)),goldStamp);
  for(const k of [-1,1]) {
    // Each corner shoe wraps around both sides of the board.
    const shoe=[[17.76,16.56],[19.8,15.54],[21.02,15.54],[22.74,13.67],[23.58,13.36],[23.65,11.91],[24.81,9.94],[24.84,15.72],[23.93,16.56]]
      .map(([x,z])=>[x,k*z]);
    plate(board,shoe,-1.22,1.54,.17,M.gold);
    for(const y of [-1.455,.555]) {
      const up = y>0?1:-1;
      plate(board,[[22.36,k*15.41],[23.52,k*14.18],[24.23,k*15.45],[23.61,k*16.03]],y-.05,.1,.05,M.bronze);
      cab(board,23.46,y+.05*up,k*15.24,.44,.18,.45,M.light);
      cab(board,20.16,y-.05*up,k*16.06,.19,.13,.19,M.light);
      cab(board,24.25,y-.05*up,k*12.33,.19,.13,.19,M.light);
    }
    const edge=child(board,'Hammered gilt corner rim');
    edge.position.set(23.98,-.37,k*15.66);
    cyl(edge,V(-4.68,0,k*1.066),V(.1,0,k*1.066),.11,M.light,8);
    cyl(edge,V(1.015,0,-4.18*k),V(1.015,0,0),.11,M.light,8);
    // Hinge tabs on the short edges of the cover.
    plate(board,[[1.32,k*14.95],[3.31,k*15.35],[5.72,k*16.55],[1.49,k*16.55]],-1.15,1.42,.112,M.gold);
    cab(board,2.96,.42,k*16.03,.2,.12,.2,M.light);
  }

  function latchPlate(points) {
    return points.concat(points.slice(1,-1).reverse().map(([x,z])=>[x,-z]));
  }
  const receiver =latchPlate([[15.64,0],[18.73,1.25],[20.1,2.56],[22.1,1.96],[24.23,1.96],[24.65,0]]);
  plate(board,receiver,-1.73,.32,.105,M.gold);
  plate(board,latchPlate([[16.88,0],[20.23,1.88],[22.94,1.35],[23.73,0]]),-1.86,.13,.055,M.bronze);
  plate(board,latchPlate([[17.53,0],[20.19,1.27],[22.49,0]]),-1.99,.15,.07,M.gold);
  jewel(board,V(20.18,-2.05,0),.65,.62,.34,M,true);

  const pivot=child(board,'Open hinged claw clasp');
  pivot.position.set(25,-.37,0);
  for(const [a,b,r,m] of [[-2.36,2.36,.58,M.bronze],[-1.31,1.31,.645,M.gold],[-2.3,-1.53,.69,M.gold],[1.53,2.3,.69,M.gold]]) {
    cyl(pivot,V(0,0,a),V(0,0,b),r,m);
  }
  for(const k of [-1,1]) {
    for(const z of [1.35,2.36]) ring(pivot,0,0,k*z,.58,.098,M.light,14);
    cab(pivot,0,0,k*2.42,.37,.37,.18,M.light);
  }
  pivot.rotation.z=s>0?.43:.69;
  pivot.scale.set(1.09,1,1.08);
  const catchOutline=latchPlate([[-.1,0],[.15,1.12],[1.17,1.25],[2.28,2.22],[3.71,2.58],[5.44,1.36],[6.15,1.15],[6.98,0]]);
  plate(pivot,catchOutline,-.32,.56,.13,M.gold);
  plate(pivot,latchPlate([[.76,0],[1.9,1.03],[3.58,2.02],[5.3,.93],[6.29,0]]),.36,.095,.072,M.bronze);
  plate(pivot,latchPlate([[1.2,0],[3.55,1.59],[5.99,0]]),.51,.14,.044,M.light);
  plate(pivot,latchPlate([[1.88,0],[3.6,1.22],[5.32,0]]),.685,.07,.05,M.dark);
  jewel(pivot,V(3.64,.788,0),1.02,.812,.56,M);
  plate(pivot,latchPlate([[.95,0],[3.59,1.89],[5.88,0]]),-.58,.143,.047,M.bronze);
  plate(pivot,latchPlate([[1.52,0],[3.59,1.44],[5.38,0]]),-.73,.147,.047,M.gold);
  jewel(pivot,V(3.55,-.794,0),.55,.52,.27,M,true);
  for(const k of [-1,1]) {
    rail(pivot,[V(.91,.39,.88*k),V(2.27,.4,1.84*k),V(3.61,.42,2.23*k),V(5.42,.4,1.11*k)],.088,M.light,11);
    cab(pivot,3.56,.52,k*1.81,.24,.16,.25,M.light);
  }
  cab(pivot,6.04,.43,0,.29,.18,.28,M.light);
  plate(pivot,latchPlate([[5.94,0],[6.36,.69],[6.99,0]]),-.99,.7,.14,M.bronze);
}

function binding(g,M) {
  const spine=child(g,'Raised leather spine with ribbed brass bands');
  cyl(spine,V(0,.16,-16.42),V(0,.16,16.42),2.68,M.hide,32);
  for(const z of [-14.85,-8.32,0,8.32,14.85]) {
    cyl(spine,V(0,.16,z-.78),V(0,.16,z+.78),2.775,M.inner,24);
    for(const k of [-1,1]) ring(spine,0,.16,z+.75*k,2.74,.14,M.gold);
    ring(spine,0,.16,z,2.808,.154,M.bronze);
    cab(spine,0,-2.75,z,.49,.2,.51,M.light);
  }
  for(const s of [-1,1]) {
    const cap=child(spine,'Garnet headband cap');
    if(s<0) cap.rotation.y=PI;
    cyl(cap,V(0,.16,16.12),V(0,.16,16.67),2.77,M.gold,32);
    cyl(cap,V(0,.16,16.67),V(0,.16,16.74),2.39,M.dark,32);
    ring(cap,0,.16,16.65,2.57,.204,M.light,28);
    ring(cap,0,.16,16.72,1.94,.08,M.gold,28);
    const star=child(cap,'Compass boss');
    star.position.set(0,.16,16.77); star.rotation.x=PI/2;
    const points=Array.from({length:16},(_,i)=>{
      const r=i%2?.98:i%4?1.6:2.16;
      return [r*cos(i*PI/8),r*sin(i*PI/8)];
    });
    plate(star,points,0,.12,.08,M.gold);
    jewel(star,V(0,.22,0),.81,.92,.4,M);
  }
}

function pageBlock(book,s,M) {
  const pages=child(book,s>0?'Recto gatherings':'Verso gatherings');
  const height=(u,v)=>{
    const t=v*2-1;
    return 4.26 + 3.75*(1-exp(-u*10))-3.47*u + .25*sin(6*u+.5*s)
      -.37*exp(-u*27)+.15*t*t+.16*sin(t*4+2*u)*u;
  };
  function stack(u,v,t,edge=0) {
    const x=(.04+(1-t)*.32)+(22.94+.29*t+.19*sin(t*PI)+edge)*u;
    const z=(v-.5)*(30.9+.28*t+edge*1.36)+.04*sin(u*9+s);
    const y=.45+x*Math.tan(angle)+height(u,v)*t+.054*sin(u*12+6*v+5*t);
    return V(s*x,y,z);
  }
  const sheafColor=(u,v)=>new THREE.Color('#f1c886').multiplyScalar(.84+.1*sin(u*5+v*6));
  grid(pages,23,14,(u,v)=>stack(u,v,0),M.edge,s<0,sheafColor);
  grid(pages,28,16,(u,v)=>stack(u,v,1),M.edge,s>0,sheafColor);
  const slices=19;
  const bands=[0];
  for(let i=1;i<slices;i++) bands.push((i+.21*sin(i*9.2+s))/slices);
  bands.push(1);
  function ends(t,j) {
    if(j===0||j===slices*2) return [t,0];
    const n=Math.round(j/2);
    const e=.126*sin(n*2+s)+.045*sin(n*23);
    return [bands[n]-(j%2?.011:0),e-(j%2?0:.135)];
  }
  for(const e of [0,1,2,3]) {
    const horizontal=e<2;
    grid(pages,horizontal?23:11,slices*2,(a,t,i,j)=>{
      const [b,d]=ends(t,j);
      const waviness=d+.034*sin(a*15+b*8)+.025*cos(a*7-j);
      return horizontal?stack(a,e,b,waviness):stack(e-2,a,b,waviness);
    },M.edge,(e===0||e===3)===(s>0),(a,t,i,j)=>{
      const b= .62+.115*sin(j*4+s)+.065*cos(a*6+t*3);
      return new THREE.Color(j%2?'#fad495':'#b86f37')
        .multiplyScalar(b*(.62+.38*Math.min(1,t*4))*(horizontal?.52+.48*Math.min(a*7,1):.94));
    });
  }
  const written=material(s>0?'Vellum · eclipse binding':'Vellum · blood wyvern',0xffffff,.81,0,{
    map:manuscript(s),vertexColors:true
  });
  const underside=material('Vellum · ink showing through the turned corner',0xd4a672,.88,0,{
    map:written.map,side:THREE.BackSide
  });
  // Cylindrical turning at the tips keeps the painted binding lines continuous.
  function leaf(k,u,v) {
    const a=k/5;
    const p=stack(u,v,1);
    p.x+=s*u*(.17*sin(k*2.3+s)+.23*a+.1*sin(v*7)*a);
    p.z+=(2*v-1)*(.135*cos(k+s)+.36*a)+.056*cos(5*u-k);
    p.y+=a*(.4+.57*u+.73*sin(PI*u)+.21*sin(u*7+4*v+s))+.055;
    for(const corner of [-1,1]) {
      const deep=s===corner;
      const amount=deep?(s===1?6.65:7.32):8.25;
      const radius=(deep?(s===1?2.32:2.27):12.7)/(a*a*a);
      const dx=.73,dz=Math.sqrt(1-dx*dx);
      const distance=amount-(1-u)*23*dx-(corner>0?1-v:v)*31*dz;
      if(distance<=0) continue;
      const shift=radius*sin(distance/radius)-distance;
      p.x+=shift*s*dx; p.z+=shift*corner*dz;
      p.y+=radius*(1-cos(distance/radius));
    }
    return p;
  }
  for(let k=1;k<=5;k++) {
    const top=k===5;
    const shade=(u,v)=>new THREE.Color(top?'#ffffff':k%2?'#ffdf9e':'#e9b46d')
      .multiplyScalar((.39+.61*(1-exp(-u*16)))*(top?.70+.05*sin(u*PI-v):.51+k*.04));
    const ply=grid(pages,top?56:26,top?48:22,(u,v)=>leaf(k,u,v),top?written:M.edge,s>0,shade,s<0);
    if(top) mesh(pages,ply.geometry,underside);
    for(const edge of [0,1,2]) grid(pages,top?44:19,1,(u,v)=>{
      const p=edge<2?leaf(k,u,edge):leaf(k,1,u);
      p.y-=v*(top?.073:.052);
      return p;
    },M.cut,(edge!==0)===(s>0));
  }
}

function bookmark(g,scarlet,M) {
  const ribbon=child(g,scarlet?'Crimson silk bookmark':'Peacock silk bookmark');
  const points=scarlet?
    [[-4.54,5.57,13.8],[-4.69,5.74,15.84],[-4.74,5.33,16.94],[-5.16,3.52,17.79],[-6.31,1.52,18.76],[-7.06,.67,20.15],[-8.52,.73,22.67],[-10.61,-.28,24.42]]:
    [[5.5,4.84,13.66],[5.56,4.91,15.91],[5.6,4.48,16.95],[6.23,2.32,17.66],[6.97,.95,18.69],[8.13,.76,20.17],[9.5,1.08,21.86]];
  const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
  const w=scarlet?1.31:1.01;
  function silk(u,v,offset=0) {
    const k=2*u-1;
    const t=v-pow(v,14)*(1-abs(k))*.075;
    const tangent=curve.getTangentAt(t);
    const ax=V(1,0,0).addScaledVector(tangent,-tangent.x).normalize();
    ax.applyAxisAngle(tangent,.06+.38*sin(8*t)*t*(scarlet?1:-1));
    const normal=tangent.clone().cross(ax).normalize();
    return curve.getPointAt(t).addScaledVector(ax,k*w).addScaledVector(normal,
      offset+(.075*cos(k*PI)+.037*sin(k*TAU+t*6)));
  }
  grid(ribbon,12,38,(u,v)=>silk(u,v),scarlet?M.silk:M.teal,true,(u,v)=>{
    const brightness=.66+.19*cos(u*5*PI+v*4)+.19*sin(9*v);
    return new THREE.Color('#ffffff').multiplyScalar(brightness);
  });
  for(const face of [-1,1]) {
    for(const side of [0,1]) {
      grid(ribbon,1,38,(u,v)=>silk(.073+.81*side+.036*u,v,.018*face),M.thread,true);
    }
    grid(ribbon,16,1,(u,v)=>silk(u,.926+.025*v,.022*face),M.thread,true);
    grid(ribbon,8,6,(u,v)=>silk(.5+(u-.5)*.48*(1-abs(2*v-1)*.97),.732+v*.138,.02*face),M.thread,true);
  }
}

export function createProp() {
  const g=new THREE.Group();
  g.name='The bound eclipse';
  g.scale.setScalar(.01); // Working units are centimetres.
  const double={side:THREE.DoubleSide}, tint={...double,vertexColors:true};
  const M={
    hide:material('Eggplant leather · burnished edges',0x36172d,.51),
    inner:material('Aubergine calfskin lining',0x733650,.58),
    bronze:material('Aged bronze · chased recesses',0x985123,.45,.54),
    gold:material('Old gold · hammered fittings',0xe8a440,.33,.63),
    light:material('Pale gold · polished ridges',0xffdc85,.279,.62),
    dark:material('Oxidised bronze inlay',0x482633,.42,.36),
    ruby:material('Pigeon-blood garnet · facets',0xffffff,.18,.245,{vertexColors:true,emissive:0x30020b}),
    crystal:material('Garnet · polished tables',0xff5360,.15,.29),
    edge:material('Aged parchment · gathered sections',0xffffff,.87,0,tint),
    cut:material('Ochre vellum · cut edges',0xb67037,.85,0,double),
    silk:material('Crimson bookmark · silk satin',0xcb163a,.41,.05,tint),
    teal:material('Peacock bookmark · silk satin',0x16ada8,.375,.06,tint),
    thread:material('Gold thread embroidery',0xffc763,.405,.39,double)
  };
  binding(g,M);
  for(const s of [-1,1]) {
    cover(g,s,M);
    pageBlock(g,s,M);
  }
  bookmark(g,true,M); bookmark(g,false,M);
  return g;
}
