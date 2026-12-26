import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.92,.61,1];

export function createProp() {
  const group = new THREE.Group(), batches = new Map();
  group.name = 'Belt driven mine jaw crusher';
  const V = (x,y,z)=>new THREE.Vector3(x,y,z), pi = Math.PI, U=V(0,1,0);
  let seed=1899;
  function rand(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296 }
  function mat(name,color,metalness=.38,roughness=.49){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const green=mat('Mineral green iron casting',0x27625e),
    rib=mat('Polished green raised ribs',0x40827a),
    recess=mat('Oil stained iron',0x1f3439,.49),
    steel=mat('Brushed manganese steel',0x89979c,.68,.35),
    metal=mat('Dark mill steel',0x52616a,.67),
    oxide=mat('Vermilion flywheel enamel',0xb84226),
    ochre=mat('Burnished wheel fillet',0xf3b969,.52),
    feed=mat('Oxide hopper iron',0x9f422c,.34,.59),
    edge=mat('Worn red lead paint',0xcd6640),
    patina=mat('Scoured hopper lining',0x635144,.5,.63),
    brass=mat('Oiled brass',0xdf9c44,.73,.32),
    oak=mat('Quarter sawn oak skids',0x88502e,.02,.8),
    grain=mat('Split oak latewood',0x623622,.02,.83),
    stones=[mat('Steel gray galena',0x48505b,.21,.83),mat('Cool host rock',0x6c7378,.17,.83),mat('Bluish slate',0x424857,.1,.8),mat('Oxidized copper ore',0x567775,.15,.83)],
    pyrite=mat('Fresh pyrite',0xd79947,.64);
  function add(g,m,p,q){
    if(g.index)g=g.toNonIndexed();
    if(!g.attributes.normal)g.computeVertexNormals();
    g.deleteAttribute('uv');
    if(q) g.applyQuaternion(q);
    if(p) g.translate(...p);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  const turn=(axis,a)=>new THREE.Quaternion().setFromAxisAngle(axis,a);
  const X=V(1,0,0),Z=V(0,0,1);
  function box(m,x,y,z,w,h,d,b=.012,q){
    add(b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),m,[x,y,z],q);
  }
  function post(m,a,b,r,n=12,r2=r){
    const d=V(...b).sub(V(...a)), l=d.length();
    add(new THREE.CylinderGeometry(r2,r,l,n),m,a.map((v,i)=>(v+b[i])/2),new THREE.Quaternion().setFromUnitVectors(U,d.normalize()));
  }
  function beam(m,a,b,w,d,r=.006){
    const v=V(...b).sub(V(...a));
    box(m,...a.map((x,i)=>(x+b[i])/2),w,v.length(),d,r,new THREE.Quaternion().setFromUnitVectors(U,v.normalize()));
  }
  function plate(m,points,x,depth,bevel=.012){
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel});
    add(g.rotateY(-pi/2),m,[x+depth/2,0,0]);
  }
  function quad(m,a,b,c,d) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
    add(g,m);
  }
  function nut(m,p,normal,r){
    const at=s=>p.map((v,i)=>v+normal[i]*r*s);
    post(recess,p,at(.22),r*1.24,10);
    post(m,at(.2),at(.82),r,6);
  }
  function ore(x,y,z,r) {
    const g=new THREE.DodecahedronGeometry(r,0);
    const v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const a=v.getX(i), b=v.getY(i), c=v.getZ(i);
      const k=.88+.19*Math.cos((a*3+b*7+c*5)/r);
      v.setXYZ(i,k*a+.17*b,k*b*.85,k*c*.9);
    }
    g.computeVertexNormals();
    add(g,stones[Math.floor(rand()*4)],[x,y,z],turn(U,rand()*pi));
    if(rand()<.46) add(new THREE.OctahedronGeometry(.31*r).scale(1,.59,.76),pyrite,[x+.14*r,y+.65*r,z],turn(U,rand()*pi));
  }

  // Paired anchoring skids and detachable flanged sole plates.
  for(const s of [-1,1]){
    const x=.665*s;
    box(oak,x,.09,0,.264,.18,2.08,.021);
    for(let j=0;j<7;j++){
      const z=(rand()-.5)*1.31, y=.029+rand()*.12;
      box(grain,.797*s,y,z,.002,.003+rand()*.004,.09+rand()*.58,0,turn(X,rand()*.024));
    }
    for(const f of [-1,1]){
      box(metal,x,.195,.866*f,.295,.045,.257,.008);
      box(green,x,.247,.82*f,.306,.069,.29);
      nut(steel,[x,.281,.911*f],[0,1,0],.049);
      box(metal,x,.09,.969*f,.272,.177,.048,.004);
    }
    box(green,x,.29,0,.238,.13,1.68,.023);
    // Battered cheeks flare into the feet, leaving the discharge throat open.
    plate(green,[[-.84,.335],[.849,.335],[.73,.675],[.79,1.52],[.716,1.617],[-.51,1.617],[-.777,1.382],[-.72,.62]],x,.166,.023);
    plate(recess,[[-.69,.441],[.696,.441],[.594,.68],[.642,1.424],[-.45,1.424],[-.615,1.266],[-.584,.66]],s*.773,.012);
    plate(green,[[-.654,.475],[.659,.475],[.563,.686],[.61,1.391],[-.433,1.391],[-.58,1.254],[-.548,.666]],s*.788,.018);
    for(const f of [-1,1]){
      beam(rib,[.785*s,.398,.732*f],[.785*s,1.113,.27*f],.07,.092);
      nut(steel,[.814*s,.502,.558*f],[s,0,0],.04);
    }
    box(rib,.693*s,1.56,.118,.279,.13,1.33,.021);
    box(rib,.668*s,.364,.015,.32,.071,1.776,.013);
    for(const z of [-.46,.153,.651])nut(steel,[.831*s,1.559,z],[s,0,0],.038);
    post(recess,[.744*s,1.148,.392],[.822*s,1.148,.392],.154,20);
    post(metal,[.8*s,1.148,.392],[.849*s,1.148,.392],.122,20);
    nut(brass,[.849*s,1.148,.392],[s,0,0],.066);
    // Cast backstop feet.
    for(const z of [-.718,.724]){
      box(green,.64*s,.51,z,.272,.277,.187,.027);
      nut(steel,[.64*s,.538,z+Math.sign(z)*.092],[0,0,Math.sign(z)],.04);
    }
  }
  box(recess,0,.51,-.682,1.32,.231,.182);
  box(green,0,1.078,-.658,1.235,.83,.144,.026);
  for(const y of [.819,1.321])box(rib,0,y,-.749,1.31,.104,.071);
  for(const x of [-.424,.424]){
    post(metal,[x,.822,-.718],[x,.822,-.96],.09);
    nut(brass,[x,.822,-.96],[0,0,-1],.069);
    nut(steel,[x,1.321,-.784],[0,0,-1],.05);
  }
  // Fixed and rocking jaws, both with replaceable fluted liners.
  for(const f of [-1,1]){
    const z=.237+f*.264;
    box(f>0?green:metal,0,1.148,z,1.19,.9,.166,.018,turn(X,.333*f));
    for(let i=-6;i<=6;i++){
      beam(steel,[i*.084,.72,.237+f*.045],[i*.084,1.622,.237+f*.356],.053,.053,.007);
    }
  }
  for(const x of [-.506,-.264,0,.264,.506]){
    plate(rib,[[.48,.801],[.601,.785],[.794,1.489],[.673,1.547]],x,.055,.009);
  }
  for(const [y,z] of [[.836,.57],[1.462,.763]]){
    box(green,0,y,z,1.31,.152,.115,.015);
    for(const x of [-.518,-.259,0,.259,.518])nut(steel,[x,y,z+.057],[0,0,1],.035);
  }

  // Gravity discharge lip with replaceable wear bars.
  const down=turn(X,.273);
  box(metal,0,.343,.739,1.132,.065,1.359,.014,down);
  box(steel,0,.376,.747,1.069,.016,1.378,.004,down);
  box(recess,0,.176,1.389,1.16,.085,.081,.01,down);
  for(const s of [-1,1]){
    box(green,.557*s,.434,.761,.071,.234,1.39,.013,down);
    box(rib,.557*s,.546,.792,.079,.035,1.394,.006,down);
    for(let j=0;j<3;j++)nut(steel,[.592*s,.406-.062*j,.887+.224*j],[s,0,0],.023);
  }
  for(let j=0;j<13;j++){
    const x=Math.sin(j*30.53)*.469, z=.789+.27*Math.cos(j*2);
    box(metal,x,.385-(z-.747)*.28,z,.004+j%3*.002,.001,.06+j%5*.079,0,down);
  }
  for(let j=0;j<21;j++){
    const z=.51+rand()*.83,r=.039+rand()*.065;
    ore((rand()-.5)*.842,.384-(z-.745)*.28+r*.53,z,r);
  }

  // The tapered four-sided infeed is made of nested steel sheets and angles.
  function corners(t,margin=0) {
    const w=.577+.254*t+margin, d=.396+.337*t+margin, y=1.606+.601*t;
    return [[-w,y,.188+d],[w,y,.188+d],[w,y,.188-d],[-w,y,.188-d]];
  }
  function collar(m,t0,t1,outside,inside){
    const a=corners(t0,outside),b=corners(t1,outside),c=corners(t1,inside),d=corners(t0,inside);
    for(let i=0;i<4;i++){
      const k=(i+1)%4;
      quad(m,a[i],a[k],b[k],b[i]);
      quad(m,d[k],d[i],c[i],c[k]);
      quad(m,b[i],b[k],c[k],c[i]);
      quad(m,d[i],d[k],a[k],a[i]);
    }
  }
  collar(feed,0,1,.009,-.013);
  collar(patina,0,1,-.013,-.03);
  collar(metal,-.022,.048,.073,-.038);
  collar(oxide,.091,.185,.032,.003);
  collar(edge,.864,.99,.04,.007);
  collar(steel,.986,1.021,.054,-.05);
  collar(patina,.926,.984,-.023,-.042);
  for(let i=0;i<4;i++){
    const k=(i+1)%4;
    const a=corners(.929,.035),b=corners(.929,.063);
    for(let j=0;j<7;j++){
      const t=(.5+j)/7;
      const along=arr=>arr[i].map((u,l)=>u*(1-t)+arr[k][l]*t);
      post(metal,along(a),along(b),.021,8,.017);
    }
    beam(edge,corners(.137,.012)[i],corners(.878,.013)[i],.061,.06,.007);
  }
  for(let j=0;j<33;j++){
    const x=(rand()-.5)*.802,z=.183+(rand()-.5)*.443;
    ore(x,1.65+.132*rand()-.13*Math.abs(x),z,.096+.107*rand());
  }
  for(let j=-1;j<=1;j++)for(let k=-2;k<=2;k++){
    const x=.214*k+.021*rand(),z=.179+.242*j+.032*rand();
    ore(x,1.944+.14*rand()-.14*Math.abs(x),z,.158+.091*rand());
  }
  ore(-.086,2.127,.127,.236);
  ore(.199,2.062,.017,.178);
  // Streaks worn through the lining by sliding rock.
  for(let j=0;j<30;j++){
    const i=j%4,k=(i+1)%4, f=rand()*.85+.076,t=.49+.35*rand();
    function at(v,u){
      const edges=corners(v,-.031);
      return edges[i].map((a,l)=>a+(edges[k][l]-a)*u);
    }
    quad(metal,at(t,f),at(t+.02,f-.008),at(t+.13,f-.003),at(t+.19,f+.001));
  }

  // Eccentric shaft runs through two split bearing blocks.
  const cy=1.21,cz=-.352;
  const shaft=(m,x0,x1,r,n=28)=>post(m,[x0,cy,cz],[x1,cy,cz],r,n);
  shaft(steel,-1.38,1.291,.098);
  function ring(m,x,inner,outer,depth,b=.006,n=48){
    const h=depth*.5;
    const profile=[[outer-b,-h],[outer,-h+b],[outer,h-b],[outer-b,h],[inner+b,h],[inner,h-b],[inner,-h+b],[inner+b,-h],[outer-b,-h]];
    add(new THREE.LatheGeometry(profile.map(u=>new THREE.Vector2(...u)),n).rotateZ(-pi/2),m,[x,cy,cz]);
  }
  for(const s of [-1,1]){
    const center=s*1.064;
    shaft(green,s*.729,s*.886,.244);
    shaft(brass,s*.882,s*.926,.164);
    box(rib,.809*s,cy,cz,.214,.062,.598,.011);
    post(brass,[.809*s,1.417,cz],[.809*s,1.568,cz],.039);
    post(brass,[.809*s,1.538,cz],[.809*s,1.61,cz],.064,14,.055);
    // Six swept spokes with generous roots and an eccentric balancing web.
    for(let i=0;i<6;i++){
      const t=i*pi/3+.217;
      const point=(r,a)=>[cz+r*Math.cos(t+a),cy+r*Math.sin(t+a)];
      plate(oxide,[point(.168,-.401),point(.374,-.024),point(.566,.013),point(.665,-.022),
        point(.665,.213),point(.532,.173),point(.386,.172),point(.159,.37)],center,.095,.014);
      if(i===4){
        const web=[];
        for(let j=0;j<=9;j++)web.push(point(.65,j*pi/27+.063));
        for(let j=9;j>=0;j--)web.push(point(.526,j*pi/27+.063));
        plate(oxide,web,center,.079,.009);
      }
    }
    ring(oxide,center,.63,.759,.167,.014);
    ring(steel,center,.747,.793,.196,.008);
    ring(ochre,center+s*.084,.684,.699,.01,.002);
    shaft(oxide,center-.129,center+.129,.223);
    shaft(edge,center+s*.12,center+s*.145,.178);
    shaft(recess,center+s*.142,center+s*.158,.123);
    shaft(brass,center+s*.155,center+s*.189,.118,8);
    shaft(steel,center+s*.189,center+s*.227,.075,8);
    if(s<0){
      shaft(metal,-1.237,-1.38,.303,32);
      ring(steel,-1.321,.287,.324,.172,.007,32);
      shaft(brass,-1.38,-1.421,.113,8);
    }
  }
  for(const [material,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos),material);
    mesh.name=material.name;
    group.add(mesh);
  }
  return group;
}
