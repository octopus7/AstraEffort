import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Folding road gang trestle, paired painted boards and a paraffin signal lamp.
export const view=[.51,.37,1];
export function createProp(){
  const group=new THREE.Group(), batches=new Map(),pi=Math.PI;
  const mat=(name,color,metalness=.08,roughness=.62)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const paint=mat('Red lead diagonal paint',0xb82d25),
        edge=mat('Weathered oxide edge',0x913525),
        white=mat('Aged ivory oil paint',0xe6d3aa),
        pale=mat('Worn paint scuffs',0xffeac2),
        oak=mat('Golden oak end grain',0xbd773b),
        split=mat('Raw wood checks',0x86502d),
        leg=mat('Blue green timber stain',0x245b58),
        mould=mat('Sun bleached edges',0x3d7a71),
        iron=mat('Cold blackened iron',0x35454b,.49,.51),
        steel=mat('Hot rolled steel',0x647981,.49,.42),
        wear=mat('Worn hinge pins',0xa8ada4,.63,.38),
        brass=mat('Oiled brass hardware',0xd49844,.57,.34),
        copper=mat('Hammered copper reservoir',0xb66239,.53,.42),
        lens=mat('Ruby bullseye glass',0xd61913,.19,.22),
        ruby=mat('Deep red lens annuli',0x8a211d,.28,.31);
  const sides=[-1,1], angle=.292,ca=Math.cos(angle),sa=Math.sin(angle),splay=y=>.398-y*Math.tan(angle);
  let seed=294;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function add(g,m,x=0,y=0,z=0){
    if(!batches.has(m))batches.set(m,[]);
    g.translate(x,y,z);
    if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  const rect=(w,h,d,b)=>b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
  function box(m,x,y,z,w,h,d,b=0,a=0){add(rect(w,h,d,b).rotateX(a),m,x,y,z);}
  function cyl(m,x,y,z,r,h,axis='y',n=16,rt=r){
    let g=new THREE.CylinderGeometry(rt,r,h,n);
    if(axis==='z')g.rotateX(pi/2);if(axis==='x')g.rotateZ(pi/2);
    add(g,m,x,y,z);
  }
  function sidePart(m,g,s,x,y,t=0,lift=0){
    g.translate(0,lift,s*t).rotateX(-s*angle);
    add(g,m,x,y,s*splay(y));
  }
  function stud(s,x,y,t,lift,washer){
    sidePart(washer,new THREE.CylinderGeometry(.029,.029,.011,14).rotateX(pi/2),s,x,y,t,lift);
    sidePart(wear,new THREE.CylinderGeometry(.018,.018,.02,6).rotateX(pi/2),s,x,y,t+.012,lift);
  }
  function polygon(m,path,s,y,t){
    const p=new THREE.ShapeGeometry(new THREE.Shape(path.map(u=>new THREE.Vector2(...u))));
    if(s===-1)p.rotateY(pi);
    sidePart(m,p,s,0,y,t);
  }
  // Clip a diagonal brush stripe to the flat face of a rounded plank.
  function clip(points,limit,sign){
    const result=[];
    for(let i=0;i<points.length;i++){
      const [x0,y0]=points[i],[x1,y1]=points[(i+1)%points.length];
      const a=(x0-limit)*sign,b=(x1-limit)*sign;
      if(a>0)result.push([x0,y0]);
      if((a>0)!==(b>0))result.push([limit,y0+(y1-y0)*a/(a-b)]);
    }
    return result;
  }
  function stripeBoard(s,y,w,h,step){
    const xMax=w/2-.009,yMax=h/2-.006;
    sidePart(oak,rect(w,h,.047,.006),s,0,y,.069);
    sidePart(white,rect(w-.005,h-.003,.009,.004),s,0,y,.092);
    for(let i=0;i<7;i++){
      const x=(i-3)*w/8, v=(random()-.5)*h*.81;
      const mark=new THREE.ShapeGeometry(new THREE.Shape([[0,0],[.08,.003],[.202,0],[.04,-.003]].map(p=>new THREE.Vector2(...p))));
      if(s>0)mark.rotateY(pi);
      sidePart(split,mark,s,x,y,.044,v);
    }
    for(let i=-4;i<=4;i++){
      const l=step*(i-.254),r=step*(i+.254),shift=yMax*.84;
      let path=[[l-shift,-yMax],[r-shift,-yMax],[r+shift,yMax],[l+shift,yMax]];
      path=clip(clip(path,-xMax,1),xMax,-1);
      if(path.length>2)polygon(paint,path,s,y,.097);
    }
    // Chips follow the direction of the wood fibres, exposed especially at the edges.
    for(let k=0;k<38;k++){
      const x=-xMax+.015+random()*(w-.175),l=.018+.106*random();
      const v=(k%2?1:-1)*(yMax-.009)*Math.pow(random(),.39);
      const q=.0014+.004*random();
      polygon(k%4===0?oak:k%3===0?split:pale,[[x,v],[x+l*.33,v-q],[x+l,v-q*.46],[x+l*.74,v+q*.44],[x+l*.24,v+q*.7]],s,y,.0976);
    }
    for(let e of sides){
      const x=e*(w*.5-.031);
      sidePart(edge,rect(.046,h+.005,.058,.006),s,x,y,.071);
      sidePart(steel,rect(.01,h+.005,.06,.002),s,x-e*.028,y,.071);
      for(const d of sides)sidePart(brass,new THREE.CylinderGeometry(.009,.009,.01,8).rotateX(pi/2),s,x,y,.102,d*(h/2-.029));
      const cx=e*.812;
      if(h>.2){
        for(const d of sides)stud(s,cx,y,.101,d*.071,iron);
      }else stud(s,cx,y,.101,0,iron);
    }
  }
  for(const s of sides){
    stripeBoard(s,.881,2.366,.258,.423);
    stripeBoard(s,.486,2.148,.143,.378);
  }
  // Folded iron shoes at the four feet. Long paired straps articulate at their centre.
  for(const e of sides){
    const x=e*.812;
    for(const s of sides){
      sidePart(leg,rect(.115,1.137,.093,.011),s,x,.58);
      sidePart(mould,rect(.016,1.018,.009,.003),s,x-e*.037,.578,.045);
      sidePart(oak,rect(.118,.082,.097,.007),s,x,.158);
      sidePart(iron,rect(.126,.117,.104,.008),s,x,.091);
      sidePart(steel,rect(.132,.027,.112,.004),s,x,.129);
      stud(s,x,.084,.055,0,iron);
      box(iron,x,.024,s*.383,.181,.048,.175,.011);
      box(steel,x,.044,s*.383,.168,.016,.165,.006);
      sidePart(iron,rect(.13,.125,.103,.009),s,x,1.064);
      sidePart(steel,rect(.132,.023,.106,.004),s,x,1.013);
      stud(s,x,1.058,.056,0,iron);
      box(steel,x+e*(s>0?.078:.097),.292,s*.156,.021,.045,.333,.005,-s*.19);
      cyl(iron,x+e*.074,.322,s*.305,.043,.067,'x');
      cyl(brass,x+e*.119,.322,s*.305,.021,.024,'x',6);
    }
    cyl(iron,x+e*.091,.26,0,.046,.047,'x');
    cyl(wear,x+e*.123,.26,0,.023,.019,'x',6);
    for(const side of sides){
      box(iron,x+side*.068,1.068,0,.029,.091,.244,.014);
      for(const s of sides)cyl(brass,x+side*.085,1.067,s*.078,.021,.017,'x',6);
    }
    cyl(steel,x,1.112,0,.041,.208,'x');
    for(const side of sides)cyl(brass,x+side*.111,1.112,0,.032,.02,'x',8);
  }
  // The red lamp has a pressed reservoir, vented cowl, two Fresnel lenses and a wire bail.
  const x=-.812;
  box(iron,x,1.158,0,.227,.043,.232,.011);
  cyl(steel,x,1.194,0,.128,.047,'y',28);
  cyl(copper,x,1.238,0,.123,.059,'y',28,.112);
  cyl(brass,x,1.267,0,.122,.022,'y',28);
  cyl(iron,x,1.374,0,.098,.211,'y',28);
  cyl(iron,x+.075,1.261,.062,.031,.025);
  cyl(brass,x+.075,1.28,.062,.025,.017,'y',8);
  for(const s of sides){
    cyl(steel,x,1.373,s*.079,.105,.051,'z',32);
    cyl(brass,x,1.373,s*.106,.103,.019,'z',32);
    cyl(ruby,x,1.373,s*.117,.092,.019,'z',32);
    for(let k=0;k<4;k++){
      const r=.083-k*.019;
      cyl(lens,x,1.373,s*(.128+.009*k),r,.013,'z',28);
      add(new THREE.TorusGeometry(r-.002,.003,5,28),ruby,x,1.373,s*(.134+.009*k));
    }
    add(new THREE.SphereGeometry(.029,16,10).scale(1,1,.45),lens,x,1.373,s*.159);
    cyl(brass,x+s*.102,1.39,0,.009,.226);
    cyl(iron,x+s*.109,1.472,0,.032,.043,'x');
    cyl(brass,x+s*.139,1.472,0,.02,.021,'x',8);
  }
  cyl(steel,x,1.487,0,.135,.025,'y',28);
  cyl(iron,x,1.526,0,.138,.057,'y',28,.065);
  cyl(brass,x,1.559,0,.072,.016,'y',24);
  cyl(iron,x,1.584,0,.058,.043,'y',20);
  for(let j=0;j<12;j++){
    const a=j*pi/6;
    add(rect(.012,.033,.013).rotateY(a),steel,x+Math.sin(a)*.058,1.584,Math.cos(a)*.058);
  }
  cyl(steel,x,1.606,0,.084,.019,'y',24);
  cyl(iron,x,1.625,0,.081,.022,'y',24,.021);
  const arch=new THREE.CatmullRomCurve3([[-.132,1.471,0],[-.155,1.612,-.025],[-.102,1.703,-.04],[0,1.718,-.041],[.102,1.703,-.04],[.155,1.612,-.025],[.132,1.471,0]].map(v=>new THREE.Vector3(...v)));
  add(new THREE.TubeGeometry(arch,26,.008,8,false),iron,x);
  for(const [material,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos),material);
    mesh.name=material.name;group.add(mesh);
  }
  return group;
}
