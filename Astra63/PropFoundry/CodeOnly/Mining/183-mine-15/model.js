import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.71, .51, 1];

// Colliery tipple, a 3.94 by 2.92 metre throat at the top.
// The clear mine-tub passage is along X under a slide gate.
export function createProp() {
  const group = new THREE.Group(), batches = new Map();
  function finish(name, color, roughness=.55, metalness=.23) {
    const m = new THREE.MeshStandardMaterial({name, color, roughness, metalness});
    batches.set(m, []);
    return m;
  }
  const charcoal=finish('Blackened steel',0x35383e,.6,.47),
    steel=finish('Honed steel',0x849297,.42,.62),
    bronze=finish('Burnished bronze',0xd69348,.39,.51),
    red=finish('Oxide safety paint',0xc64d29),
    rust=finish('Worn iron primer',0x8c422d),
    green=finish('Deep malachite enamel',0x21494b),
    teal=finish('Faded teal enamel',0x397071),
    pale=finish('Salt chalked paint',0x447c79),
    cream=finish('Parchment paint',0xe1c390,.68,.1),
    plank=finish('Oiled oak',0x996037,.83,.02),
    beamwood=finish('Worn heartwood',0xb67b49,.78,.04),
    grain=finish('Dark wood grain',0x754329,.79,.03);
  let seed=0x28c7;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pi=Math.PI, V=(...a)=>new THREE.Vector3(...a), Y=V(0,1,0);
  function put(mat,geo,x,y,z,q){
    if(q) geo.applyQuaternion(q);
    if(geo.index) geo=geo.toNonIndexed();
    geo.translate(x,y,z);
    batches.get(mat).push(geo);
  }
  function cube(w,h,d,r=0){
    return r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
  }
  function box(m,x,y,z,w,h,d,r=0,roll=0){
    put(m,cube(w,h,d,r).rotateZ(roll),x,y,z);
  }
  function join(m,a,b,geo){
    const A=V(...a), B=V(...b), dir=B.clone().sub(A);
    const c=A.lerp(B,.5), q=new THREE.Quaternion().setFromUnitVectors(Y, dir.normalize());
    put(m,geo,c.x,c.y,c.z,q);
  }
  function rod(m,a,b,r,n=10){
    join(m,a,b,new THREE.CylinderGeometry(r,r,V(...a).distanceTo(V(...b)),n));
  }
  function beam(m,a,b,w,d,r=0){
    join(m,a,b,cube(w,V(...a).distanceTo(V(...b)),d,r));
  }
  function shaft(m,x,y,z,r,h,n=16){
    put(m,new THREE.CylinderGeometry(r,r,h,n).rotateX(pi/2),x,y,z);
  }
  function peg(mat,x,y,z,r=.035) {shaft(mat,x,y,z,r,.048,6)}
  const sides=[-1,1];
  function rail(m,p,r,n=7){
    const path=new THREE.CatmullRomCurve3(p.map(a=>V(...a)));
    put(m,new THREE.TubeGeometry(path,p.length*3,r,n,false),0,0,0);
  }
  // Trestles with steel shoes, sawn diagonals, joint straps and hex bolts.
  for(const s of sides)for(const t of sides){
    const foot=[1.992*s,.108,1.502*t],head=[1.688*s,4.054,1.203*t];
    box(charcoal,foot[0],.063,foot[2],.577,.126,.592,.026);
    box(rust,foot[0],.246,foot[2],.429,.278,.437,.019);
    beam(beamwood,foot,head,.338,.338,.022);
    for(const h of [.362,1.027,3.418,3.839]){
      const x=(2.004-.077*h)*s, z=(1.512-.076*h)*t;
      box(h>3?green:charcoal,x,h,z,.39,.111,.395,.01);
      peg(bronze,x,h,z+.201*t,.043);
      rod(bronze,[x+.18*s,h,z],[x+.221*s,h,z],.041,6);
    }
    for(let i=0;i<5;i++) {
      const y0=.548+rand()*1.92, y1=y0+rand()*.81+.107;
      const u=rand()*.253-.12;
      beam(i%2?plank:grain,[(2.003-.077*y0)*s+u,y0,(1.682-.076*y0)*t],[(2.003-.077*y1)*s+u,y1,(1.682-.076*y1)*t],.009,.007);
    }
    // Short knee braces leave the centre accessible for maintenance.
    beam(plank,[1.838*s,2.14,t*1.314],[.453*s,3.94,t*1.201],.226,.218,.015);
    beam(plank,[1.801*s,2.56,t*1.298],[1.703*s,3.934,.285*t],.214,.223,.014);
    box(green,1.809*s,2.334,1.469*t,.372,.367,.054,.011);
    for(const q of sides)peg(steel,1.809*s+.113*q,2.334,1.497*t,.038);
    // Triangular iron straps under the posts
    box(green,1.707*s,3.793,t*1.389,.406,.461,.075,.016);
    for(const q of sides)peg(bronze,1.707*s+.119*q,3.75,t*1.43,.04);
  }
  for(const t of sides){
    box(plank,0,.593,1.474*t,4.198,.21,.194,.013);
    box(beamwood,0,3.964,1.207*t,4.138,.334,.364,.025);
    box(plank,1.699*t,3.954,0,.336,.295,2.486,.016);
    for(const s of sides){
      box(charcoal,1.936*s,.594,1.634*t,.334,.257,.103,.012);
      for(const q of sides)peg(steel,1.933*s+.1*q,.594,1.689*t,.035);
    }
    beam(plank,[1.973*t,.64,-1.553+.132*t],[-1.735*t,3.704,-1.313+.132*t],.171,.146,.011);
  }
  box(rust,.12,2.147,-1.219,.385,.322,.104,.016);
  peg(steel,.12,2.147,-1.152,.059);

  // Four sided discharge cone and plate bin. Coordinates refer to the
  // outside bends of each plate, keeping folded corners flush.
  function panel(m,a,b,c,d,inside=false){
    const geometry=new THREE.BufferGeometry();
    const vertices=inside?[a,c,b,c,a,d]:[a,b,c,c,d,a];
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices.flat(),3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,1,1,0,1,0,0],2));
    geometry.computeVertexNormals();
    put(m,geometry,0,0,0);
  }
  function rim(m,w,d,y,h,b,r=0){
    for(const t of sides){
      box(m,0,y,t*d,w*2+b,h,b,r);
      box(m,t*w,y,0,b,h,d*2-b,r);
    }
  }
  for(let face=0;face<4;face++) {
    const odd=face%2===1, side=face<2?1:-1;
    const x0=odd?.463:.614,z0=odd?.614:.463;
    const w=odd?1.447:1.979,d=odd?1.979:1.447;
    const P=(x,y,z)=>odd?[z*side,y,-x*side]:[x*side,y,z*side];
    const pan=(u,h,o=0)=>P(u*(x0+h*(w-x0)),2.448+h*1.739,z0+h*(d-z0)+o);
    const count=odd?3:4;
    for(let i=0;i<count;i++){
      const a=2*i/count-1,b=a+2/count;
      panel((i+face)%3?green:teal,pan(a,0),pan(b,0),pan(b,1),pan(a,1));
      panel((i+face)%3?teal:pale,P(a*w,4.177,d),P(b*w,4.177,d),P(b*w,5.592,d),P(a*w,5.592,d));
      panel(charcoal,P(a*(w-.046),4.177,d-.046),P(b*(w-.046),4.177,d-.046),P(b*(w-.046),5.592,d-.046),P(a*(w-.046),5.592,d-.046),true);
      // Streaks of worn paint low on the sheet
      for(let k=0;k<4;k++){
        const x=(a+.058+rand()*(b-a-.116))*w;
        const y=5.27-rand()*.439, u=.007+rand()*.023;
        const stain=k===0?rust:green;
        panel(stain,P(x,y,d+.003),P(x+.002,y+.061,d+.003),P(x+u,5.433,d+.003),P(x-.003,5.374+rand()*.073,d+.003));
      }
    }
    for(let i=0;i<=count;i++){
      const u=2*i/count-1;
      if(i===count&&odd||i===0&&odd)continue;
      beam(green,pan(u,0,.02),pan(u,.989,.02),.095,.102,.009);
      const leg=P(u*w,4.877,d+.03);
      box(green,...leg,.126,1.428,.126,.011);
      for(const y of [4.384,4.876,5.362]){
        rod(steel,P(u*w,y,d+.08),P(u*w,y,d+.121),.034,7);
      }
      for(const h of [.144,.53,.821])rod(bronze,pan(u,h,.048),pan(u,h,.102),.035,7);
    }
  }
  rim(green,1.987,1.45,4.181,.204,.178,.016);
  rim(rust,2.022,1.486,4.222,.109,.157,.013);
  rim(cream,1.98,1.448,5.262,.093,.031);
  rim(green,2.011,1.493,5.516,.221,.157,.023);
  rim(steel,2.004,1.474,5.634,.047,.194,.011);
  rim(charcoal,.648,.501,2.496,.147,.175,.021);
  // Cast throat, sliding cutoff and short lipped chute
  box(rust,0,2.358,0,1.239,.312,.912,.032);
  box(charcoal,0,2.24,0,1.524,.135,1.106,.018);
  box(steel,.273,2.172,0,1.839,.063,.914,.019);
  for(const s of sides){
    box(green,.239,2.118,s*.534,1.941,.191,.139,.017);
    for(let k=0;k<6;k++)peg(bronze,-.584+k*.331,2.118,s*.612);
    box(charcoal,.108,1.917,s*.437,1.398,.467,.081,.018,-.076);
    box(charcoal,.108+s*.647,1.924-s*.048,0,.092,.458,.868,.017,-.076);
    box(steel,.088,1.706,s*.442,1.438,.069,.111,.014,-.076);
    box(steel,.088+s*.666,1.706-s*.051,0,.11,.066,.815,.014,-.076);
  }
  // Cast handwheel linked to the cutoff rack by an extended spindle.
  const X=.757,Y0=2.011;
  shaft(steel,X,Y0,1.044,.069,1.386);
  shaft(bronze,X,Y0,1.48,.151,.293);
  shaft(charcoal,X,Y0,.69,.168,.246);
  beam(green,[1.856,1.812,1.42],[X,Y0,1.50],.143,.161,.014);
  beam(green,[1.832,2.742,1.369],[X,Y0,1.498],.139,.121,.015);
  put(red,new THREE.TorusGeometry(.509,.055,8,32),X,Y0,1.795);
  for(let j=0;j<6;j++){
    const a=j*pi/3+.16;
    rod(red,[X,Y0,1.739],[X+Math.cos(a)*.509,Y0+Math.sin(a)*.509,1.795],.034,8);
  }
  shaft(red,X,Y0,1.773,.143,.202);
  shaft(bronze,X,Y0,1.895,.094,.075,12);
  shaft(steel,X,Y0,1.946,.057,.049,6);
  shaft(bronze,X-.503,Y0-.081,1.918,.048,.268,10);
  shaft(plank,X-.503,Y0-.081,2.016,.068,.166,12);
  // Inspection ladder along the right end. Curved handholds are bolted over the lip.
  box(plank,1.92,1.117,0,.19,.173,2.852,.011);
  for(const s of sides){
    const z=-.141+s*.317;
    for(const y of [1.117,3.998,5.498]){
      box(rust,2.153,y,z,.523,.111,.137,.012);
    }
    rod(charcoal,[2.399,.266,z],[2.399,5.701,z],.044,9);
    rail(bronze,[[2.399,5.38,z],[2.399,5.949,z],[2.322,6.11,z],[2.116,6.102,z],[2.024,5.983,z],[2.024,5.6,z]],.044);
  }
  for(let i=0;i<18;i++)rod(steel,[2.399,.343+i*.298,-.488],[2.399,.343+i*.298,.207],.031,8);

  // Sharp anthracite fracture faces, interspersed with smaller slack.
  const rock=finish('Fractured anthracite',0xffffff,.43,.32);
  rock.vertexColors=true;
  const p=[],colors=[];
  function facet(a,b,c,col) {
    p.push(...a,...b,...c);
    for(let j=0;j<3;j++)colors.push(col.r,col.g,col.b);
  }
  function cobble(x,y,z,r){
    const length=r*(.75+rand()*.65),width=r*(.61+rand()*.4),height=r*(.44+rand()*.612);
    const al=rand()*pi*2, tilt=rand()*.53-.265, skew=rand()*.58-.29;
    const c=Math.cos(al), s=Math.sin(al), n=4+Math.floor(rand()*3);
    const place=(a,b,h)=>[x+a*length*c-b*width*s,y+height*(h+tilt*a+skew*b),z+b*width*c+a*length*s];
    const lo=[],hi=[],top=place(0,0,.85+rand()*.14);
    const stoneColor=new THREE.Color([0x292b32,0x1e232d,0x363942,0x232a34,0x414147][Math.floor(rand()*5)]);
    const tone=(l)=>stoneColor.clone().multiplyScalar(l*(.69+rand()*.66));
    for(let i=0;i<n;i++){
      const a=(i+rand()*.31)*pi*2/n, b=.45+rand()*.34, u=Math.cos(a),v=Math.sin(a);
      lo.push(place(u,v,-.58+rand()*.45));
      hi.push(place(u*b-.079,v*b,.53+rand()*.314));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      facet(lo[i],hi[i],hi[j],tone(1));
      facet(lo[i],hi[j],lo[j],tone(.9));
      facet(hi[j],hi[i],top,tone(1.2));
    }
  }
  const height=(x,z)=>5.474+.735*Math.max(0,1-Math.hypot((x+.291)*.514,(z+.16)*.709));
  box(charcoal,0,5.281,0,3.88,.341,2.816);
  const fines=(i,j)=>{
    const x=i*.168,z=j*.172;
    return [x,height(x,z)-.029,z];
  };
  for(let i=-11;i<11;i++)for(let j=-8;j<8;j++){
    const color=new THREE.Color(0x191f27);
    facet(fines(i,j),fines(i,j+1),fines(i+1,j),color);
    facet(fines(i+1,j+1),fines(i+1,j),fines(i,j+1),color);
  }
  for(let i=0;i<22;i++)for(let j=0;j<16;j++){
    const x=(i-10.5+rand()*.66-.33)*.167,z=(j-7.5+rand()*.66-.33)*.164;
    const r=Math.min(1.92-Math.abs(x),1.391-Math.abs(z),.171+rand()*.129);
    cobble(x,height(x,z)-.037,z,r);
  }
  for(let i=0;i<74;i++){
    const x=rand()*3.321-1.661,z=rand()*2.23-1.115;
    cobble(x,height(x,z)-.013,z,.071+rand()*.119);
  }
  const rockGeometry=new THREE.BufferGeometry();
  rockGeometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  rockGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  rockGeometry.computeVertexNormals();
  group.add(new THREE.Mesh(rockGeometry,rock));
  for(const [mat,geos] of batches){
    if(!geos.length)continue;
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  return group;
}
